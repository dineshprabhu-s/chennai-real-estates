import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Notice } from "@/components/common/notice";
import { requireBroker } from "@/lib/auth/broker";
import {
  getBrokerDealById,
  getBrokerDealPage,
  getBrokerDealStats,
} from "@/lib/supabase/queries/broker-deals";

import { AdminDealsClient } from "./admin-deals-client";

export const metadata: Metadata = {
  title: "Deals",
};

// Session-guarded admin pages are allowed to block during navigation.
export const instant = false;

interface AdminDealsPageProps {
  searchParams: Promise<{ deal?: string | string[] }>;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminDealsPage({ searchParams }: AdminDealsPageProps) {
  await requireBroker();

  const params = await searchParams;
  const requestedDealId = firstValue(params.deal);

  const [initialPage, stats] = await Promise.all([
    getBrokerDealPage({ page: 1, query: "", status: "all", sort: "recent" }),
    getBrokerDealStats(),
  ]);

  let initialDeal =
    requestedDealId !== undefined
      ? initialPage.deals.find((deal) => deal.id === requestedDealId) ?? null
      : null;

  if (requestedDealId && !initialDeal) {
    try {
      initialDeal = await getBrokerDealById(requestedDealId);
    } catch {
      initialDeal = null;
    }
  }

  return (
    <div>
      <AdminPageHeader
        breadcrumbs={[{ label: "Deals" }]}
        eyebrow="Deals"
        title="Closed deals"
        description="Review recorded deals, payment status and outstanding brokerage, and update later receipts."
      />

      <Notice className="mt-6">
        Deals are created when an enquiry is converted. This section edits the
        financial ledger only; the linked enquiry, customer and property stay
        unchanged.
      </Notice>

      <AdminDealsClient
        initialPage={initialPage}
        stats={stats}
        initialDeal={initialDeal}
      />
    </div>
  );
}
