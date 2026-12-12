import "server-only";

import { requireBroker } from "@/lib/auth/broker";
import type { BrokerDealRow } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Deal,
  DealPage,
  DealPageFilters,
  DealPaymentStatus,
  DealSort,
  DealStats,
} from "@/types/deal";

export const BROKER_DEAL_PAGE_SIZE = 25;

const dealColumns =
  "id,lead_id,customer_id,property_id,deal_value,brokerage_due,brokerage_received,payment_status,closing_date,receipt_number,notes,customers(name),properties(title)";

const paymentStatuses: Array<DealPaymentStatus | "all"> = [
  "all",
  "paid",
  "partially-paid",
  "pending",
];

const dealSorts: DealSort[] = ["recent", "oldest", "value-high", "received-high"];

/** Quote PostgREST operands and escape LIKE metacharacters. */
function searchPattern(keyword: string): string {
  const literal = keyword.replace(/[\\%_]/g, "\\$&").replace(/"/g, '\\"');
  return `"%${literal}%"`;
}

function mapDealRow(row: BrokerDealRow): Deal {
  return {
    id: row.id,
    leadId: row.lead_id,
    customerId: row.customer_id,
    propertyId: row.property_id,
    customerName: row.customers?.name ?? "Customer unavailable",
    propertyTitle: row.properties?.title ?? "Property unavailable",
    dealValue: String(row.deal_value),
    brokerageDue: String(row.brokerage_due),
    brokerageReceived: String(row.brokerage_received),
    paymentStatus: row.payment_status,
    closingDate: row.closing_date,
    receiptNumber: row.receipt_number,
    notes: row.notes,
  };
}

export async function getBrokerDealStats(): Promise<DealStats> {
  await requireBroker();
  const client = await createSupabaseServerClient();
  const { data, error } = await client.rpc("get_broker_deal_stats").single();
  if (error || !data) throw new Error("Unable to load deal statistics");
  const stats = data as {
    total_deals: number;
    lifetime_received: string;
    month_received: string;
    pending_brokerage: string;
    pending_deals: number;
  };
  return {
    totalDeals: stats.total_deals,
    lifetimeReceived: stats.lifetime_received,
    monthReceived: stats.month_received,
    pendingBrokerage: stats.pending_brokerage,
    pendingDeals: stats.pending_deals,
  };
}

export async function getRecentBrokerDeals(limit = 5): Promise<Deal[]> {
  await requireBroker();
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new TypeError("Invalid deal limit");
  const client = await createSupabaseServerClient();
  const { data, error } = await client.from("deals")
    .select(dealColumns)
    .order("closing_date", { ascending: false }).order("id", { ascending: false }).limit(limit);
  if (error) throw new Error("Unable to load recent deals");
  return (data as unknown as BrokerDealRow[]).map(mapDealRow);
}

/**
 * Server-side deal ledger. Search, status filtering, sorting and pagination
 * are evaluated by PostgREST under broker RLS.
 */
export async function getBrokerDealPage(
  filters: DealPageFilters,
): Promise<DealPage> {
  await requireBroker();

  if (!paymentStatuses.includes(filters.status)) throw new Error("Invalid deal status");
  if (!dealSorts.includes(filters.sort)) throw new Error("Invalid deal sort");
  if (typeof filters.query !== "string") throw new Error("Invalid deal search");

  const page = Number.isSafeInteger(filters.page) && filters.page > 0 ? filters.page : 1;
  const offset = (page - 1) * BROKER_DEAL_PAGE_SIZE;
  if (!Number.isSafeInteger(offset)) throw new Error("Invalid deal page");

  const client = await createSupabaseServerClient();
  const keyword = filters.query.trim().slice(0, 100);

  let query = client.from("deals").select(dealColumns, { count: "exact" });

  if (filters.status !== "all") query = query.eq("payment_status", filters.status);

  if (keyword) {
    const pattern = searchPattern(keyword);
    query = query.or(
      [
        "id",
        "lead_id",
        "property_id",
        "receipt_number",
        "customers.name",
        "properties.title",
      ]
        .map((field) => `${field}.ilike.${pattern}`)
        .join(","),
    );
  }

  switch (filters.sort) {
    case "oldest":
      query = query.order("closing_date", { ascending: true }).order("id", { ascending: true });
      break;
    case "value-high":
      query = query.order("deal_value", { ascending: false }).order("id", { ascending: false });
      break;
    case "received-high":
      query = query
        .order("brokerage_received", { ascending: false })
        .order("closing_date", { ascending: false })
        .order("id", { ascending: false });
      break;
    default:
      query = query
        .order("closing_date", { ascending: false })
        .order("id", { ascending: false });
  }

  const [result, totalResult] = await Promise.all([
    query.range(offset, offset + BROKER_DEAL_PAGE_SIZE - 1),
    client.from("deals").select("id", { count: "exact", head: true }),
  ]);

  if (result.error || typeof result.count !== "number" || !result.data) {
    throw new Error("Failed to fetch broker deal page");
  }
  if (totalResult.error || typeof totalResult.count !== "number") {
    throw new Error("Failed to count broker deals");
  }

  return {
    deals: (result.data as unknown as BrokerDealRow[]).map(mapDealRow),
    page,
    pageSize: BROKER_DEAL_PAGE_SIZE,
    matchingTotal: result.count,
    total: totalResult.count,
  };
}

/** One deal ledger row. Returns null only when the deal does not exist. */
export async function getBrokerDealById(id: string): Promise<Deal | null> {
  await requireBroker();
  const dealId = typeof id === "string" ? id.trim() : "";
  if (!/^DEAL-[0-9]+$/.test(dealId) || dealId.length > 64) {
    throw new TypeError("id must be a deal identifier");
  }

  const client = await createSupabaseServerClient();
  const { data, error } = await client
    .from("deals")
    .select(dealColumns)
    .eq("id", dealId)
    .maybeSingle();

  if (error) throw new Error("Failed to fetch broker deal by ID");
  if (data === null) return null;
  return mapDealRow(data as unknown as BrokerDealRow);
}
