"use client";

import {
  BadgeCheck,
  CalendarCheck,
  Clock,
  Handshake,
  Pencil,
  RotateCcw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { loadBrokerDealPage } from "./actions";
import { ActionFeedback } from "@/components/admin/action-feedback";
import { DealPaymentBadge } from "@/components/admin/badges";
import { AdminDataTable, type AdminTableColumn } from "@/components/admin/data-table";
import { ManageDealDialog } from "@/components/admin/manage-deal-dialog";
import { StatCard } from "@/components/admin/stat-card";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { formatDealMoney, paiseToDecimal, parseDealMoney } from "@/lib/deal-money";
import {
  dealPaymentStatusOptions,
  dealSortOptions,
} from "@/modules/deals/constants";
import type {
  Deal,
  DealPage,
  DealPaymentStatus,
  DealSort,
  DealStats,
} from "@/types/deal";

interface AdminDealsClientProps {
  initialPage: DealPage;
  stats: DealStats;
  initialDeal: Deal | null;
}

const filterLabelClass =
  "text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase";

function formatAmount(value: string): string {
  return parseDealMoney(value) === null ? "—" : formatDealMoney(value);
}

function balanceOf(deal: Deal): string {
  const due = parseDealMoney(deal.brokerageDue);
  const received = parseDealMoney(deal.brokerageReceived);
  return due !== null && received !== null
    ? formatDealMoney(paiseToDecimal(due - received))
    : "—";
}

export function AdminDealsClient({
  initialPage,
  stats: initialStats,
  initialDeal,
}: AdminDealsClientProps) {
  const [data, setData] = useState(initialPage);
  const [stats, setStats] = useState(initialStats);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<DealPaymentStatus | "all">("all");
  const [sort, setSort] = useState<DealSort>("recent");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(initialDeal);
  const skipInitial = useRef(true);
  const deals = data.deals;
  const hasFilters = query.trim().length > 0 || status !== "all" || sort !== "recent";
  const totalPages = Math.max(1, Math.ceil(data.matchingTotal / data.pageSize));

  useEffect(() => {
    if (skipInitial.current) {
      skipInitial.current = false;
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const result = await loadBrokerDealPage({ page, query, status, sort });
        if (cancelled) return;
        if (result.ok) setData(result.data);
        else setLoadError(result.message);
      } catch {
        if (!cancelled) setLoadError("Unable to load deals. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [page, query, status, sort, revision]);

  function clearFilters() {
    setLoading(true);
    setQuery("");
    setStatus("all");
    setSort("recent");
    setPage(1);
  }

  function handleSaved(deal: Deal, nextStats: DealStats, message: string) {
    setStats(nextStats);
    setFeedback(message);
    setSelectedDeal(null);
    setLoading(true);
    setRevision((value) => value + 1);
  }

  const columns: Array<AdminTableColumn<Deal>> = [
    {
      id: "deal",
      header: "Deal",
      headerClassName: "pl-5",
      className: "pl-5 align-top whitespace-nowrap",
      cell: (deal) => (
        <div>
          <Link
            href={`/admin/leads?lead=${encodeURIComponent(deal.leadId)}`}
            className="font-mono text-xs font-semibold text-foreground hover:text-primary"
          >
            {deal.id}
          </Link>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Open enquiry</p>
        </div>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      className: "align-top",
      cell: (deal) => deal.customerName,
    },
    {
      id: "property",
      header: "Property",
      className: "min-w-52 align-top",
      cell: (deal) => (
        <div>
          <p className="font-medium text-foreground">{deal.propertyTitle}</p>
          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
            {deal.propertyId}
          </p>
        </div>
      ),
    },
    {
      id: "closing",
      header: "Closing date",
      className: "align-top whitespace-nowrap text-muted-foreground",
      cell: (deal) => deal.closingDate,
    },
    {
      id: "value",
      header: "Deal value",
      className: "align-top whitespace-nowrap font-medium",
      cell: (deal) => formatAmount(deal.dealValue),
    },
    {
      id: "due",
      header: "Brokerage due",
      className: "align-top whitespace-nowrap text-muted-foreground",
      cell: (deal) => formatAmount(deal.brokerageDue),
    },
    {
      id: "received",
      header: "Received",
      className: "align-top whitespace-nowrap text-muted-foreground",
      cell: (deal) => formatAmount(deal.brokerageReceived),
    },
    {
      id: "balance",
      header: "Balance",
      className: "align-top whitespace-nowrap font-medium",
      cell: (deal) => balanceOf(deal),
    },
    {
      id: "payment",
      header: "Payment",
      className: "align-top",
      cell: (deal) => <DealPaymentBadge status={deal.paymentStatus} />,
    },
    {
      id: "actions",
      header: "Actions",
      headerClassName: "pr-5 text-right sticky right-0 z-10 bg-card",
      className: "pr-5 text-right align-top sticky right-0 bg-card whitespace-nowrap",
      cell: (deal) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setFeedback(null);
            setSelectedDeal(deal);
          }}
        >
          <Pencil aria-hidden="true" />
          Manage
        </Button>
      ),
    },
  ];

  return (
    <div className="mt-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Deals closed"
          value={stats.totalDeals}
          description="Recorded closed deals."
          icon={Handshake}
        />
        <StatCard
          label="Revenue this month"
          value={formatDealMoney(stats.monthReceived)}
          description="Brokerage received on deals closed this month."
          icon={CalendarCheck}
        />
        <StatCard
          label="Total brokerage received"
          value={formatDealMoney(stats.lifetimeReceived)}
          description="Cumulative brokerage received."
          icon={BadgeCheck}
        />
        <StatCard
          label="Pending brokerage"
          value={formatDealMoney(stats.pendingBrokerage)}
          description={`${stats.pendingDeals} deals with a balance due.`}
          icon={Clock}
        />
      </div>

      <ActionFeedback message={feedback} className="mt-4" />

      <div className="mt-4 rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{deals.length}</span>{" "}
            of <span className="font-semibold text-foreground">{data.matchingTotal}</span>{" "}
            matching {data.matchingTotal === 1 ? "deal" : "deals"} ·{" "}
            {data.total} total
          </p>
          <p className="text-xs text-muted-foreground">
            {loading ? "Loading deals…" : "Amounts are the broker's fee, not the sale price"}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2 sm:col-span-2">
            <label htmlFor="deal-search" className={filterLabelClass}>
              Search
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="deal-search"
                type="search"
                maxLength={100}
                value={query}
                onChange={(event) => {
                  setLoading(true);
                  setPage(1);
                  setQuery(event.target.value);
                }}
                placeholder="Search deal, customer, property, lead or receipt"
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="deal-status" className={filterLabelClass}>
              Payment status
            </label>
            <NativeSelect
              id="deal-status"
              value={status}
              onChange={(event) => {
                setLoading(true);
                setPage(1);
                setStatus(event.target.value as DealPaymentStatus | "all");
              }}
            >
              {dealPaymentStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </div>

          <div className="space-y-2">
            <label htmlFor="deal-sort" className={filterLabelClass}>
              Sort
            </label>
            <NativeSelect
              id="deal-sort"
              value={sort}
              onChange={(event) => {
                setLoading(true);
                setPage(1);
                setSort(event.target.value as DealSort);
              }}
            >
              {dealSortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            <RotateCcw aria-hidden="true" />
            Clear filters
          </Button>
        </div>
      </div>

      {loadError ? (
        <div role="alert" className="mt-4 text-sm text-destructive">
          {loadError}{" "}
          <button
            type="button"
            className="underline"
            onClick={() => setRevision((value) => value + 1)}
          >
            Retry
          </button>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm" aria-label="Deal pages">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading || page <= 1}
          onClick={() => {
            setLoading(true);
            setPage((value) => Math.max(1, value - 1));
          }}
        >
          Previous
        </Button>
        <span>
          Page {data.page} of {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading || data.page >= totalPages}
          onClick={() => {
            setLoading(true);
            setPage((value) => value + 1);
          }}
        >
          Next
        </Button>
      </div>

      {!loading && !loadError && deals.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={Search}
          title="No deals match these filters"
          description="Try a different deal, customer, property or receipt reference, or clear the filters. Deals appear here after an enquiry is converted."
          action={
            <Button type="button" variant="outline" onClick={clearFilters}>
              <RotateCcw aria-hidden="true" />
              Clear filters
            </Button>
          }
        />
      ) : !loadError ? (
        <AdminDataTable
          className="mt-4"
          caption="Closed deals"
          rows={deals}
          columns={columns}
          getRowKey={(deal) => deal.id}
        />
      ) : null}

      {selectedDeal ? (
        <ManageDealDialog
          key={selectedDeal.id}
          deal={selectedDeal}
          onClose={() => setSelectedDeal(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
