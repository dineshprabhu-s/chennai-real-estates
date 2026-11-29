import "server-only";

import { requireBroker } from "@/lib/auth/broker";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BrokerDealRow } from "@/lib/supabase/database.types";
import type { Deal } from "@/types/deal";

export async function getBrokerDealStats() {
  await requireBroker();
  const client = await createSupabaseServerClient();
  const { data, error } = await client.rpc("get_broker_deal_stats").single();
  if (error || !data) throw new Error("Unable to load deal statistics");
  return data as { total_deals: number; lifetime_received: string; month_received: string; pending_brokerage: string; pending_deals: number };
}

export async function getRecentBrokerDeals(limit = 5): Promise<Deal[]> {
  await requireBroker();
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new TypeError("Invalid deal limit");
  const client = await createSupabaseServerClient();
  const { data, error } = await client.from("deals")
    .select("id,lead_id,customer_id,property_id,deal_value,brokerage_due,brokerage_received,payment_status,closing_date,customers(name),properties(title)")
    .order("closing_date", { ascending: false }).order("id", { ascending: false }).limit(limit);
  if (error) throw new Error("Unable to load recent deals");
  return (data as unknown as BrokerDealRow[]).map((row) => ({
    id: row.id, leadId: row.lead_id, customerId: row.customer_id, propertyId: row.property_id,
    customerName: row.customers?.name ?? "Customer unavailable", propertyTitle: row.properties?.title ?? "Property unavailable",
    dealValue: String(row.deal_value), brokerageDue: String(row.brokerage_due), brokerageReceived: String(row.brokerage_received),
    paymentStatus: row.payment_status, closingDate: row.closing_date,
  }));
}
