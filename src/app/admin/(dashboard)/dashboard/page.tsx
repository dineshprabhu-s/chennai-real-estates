import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Handshake,
  Inbox,
  MapPin,
  Plus,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminPropertyStatusBadge,
  LeadStatusBadge,
} from "@/components/admin/badges";
import { StatCard } from "@/components/admin/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireBroker } from "@/lib/auth/broker";
import { formatDate, formatPrice } from "@/lib/format";
import { formatDealMoney } from "@/lib/deal-money";
import { getBrokerDealStats, getRecentBrokerDeals } from "@/lib/supabase/queries/broker-deals";
import {
  getBrokerLeadStats,
  getBrokerPropertyOptions,
  getRecentBrokerLeads,
} from "@/lib/supabase/queries/broker-leads";
import { leadSourceLabels } from "@/modules/leads/constants";
import { listingTypeLabels } from "@/modules/properties/constants";
import {
  getBrokerPropertyStats,
  getRecentBrokerProperties,
} from "@/lib/supabase/queries/broker-dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
};

// Session-guarded admin pages are allowed to block during navigation.
export const instant = false;

const quickActions = [
  {
    label: "Add new property",
    description: "Prepare a listing with pricing, verification, and images.",
    href: "/admin/properties/new",
    icon: Plus,
  },
  {
    label: "View all properties",
    description: "Search and filter property listings.",
    href: "/admin/properties",
    icon: Building2,
  },
  {
    label: "View new enquiries",
    description: "Open enquiries that are awaiting a first response.",
    href: "/admin/leads?status=new",
    icon: Inbox,
  },
  {
    label: "Manage deals",
    description: "Review closed deals, balances, and later brokerage receipts.",
    href: "/admin/deals",
    icon: Handshake,
  },
  {
    label: "Manage areas",
    description: "Manage localities and their mapped listings.",
    href: "/admin/areas",
    icon: MapPin,
  },
];

export default async function AdminDashboardPage() {
  await requireBroker();

  const [
    propertyStats,
    leadStats,
    recentProperties,
    recentLeads,
    leadProperties,
    dealStats,
    recentDeals,
  ] = await Promise.all([
    getBrokerPropertyStats(),
    getBrokerLeadStats(),
    getRecentBrokerProperties(5),
    getRecentBrokerLeads(5),
    getBrokerPropertyOptions(),
    getBrokerDealStats(),
    getRecentBrokerDeals(),
  ]);

  const leadPropertyById = new Map(
    leadProperties.map((property) => [property.id, property]),
  );

  return (
    <div>
      <AdminPageHeader
        breadcrumbs={[{ label: "Dashboard" }]}
        eyebrow="Overview"
        title="Broker dashboard"
        description="A live summary of the property catalogue and customer enquiries."
        actions={
          <Button asChild>
            <Link href="/admin/properties/new">
              <Plus aria-hidden="true" />
              Add Property
            </Link>
          </Button>
        }
      />



      <section aria-labelledby="financial-stats-heading" className="mt-8">
        <h2 id="financial-stats-heading" className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">Financial summary</h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Deals closed" value={dealStats.totalDeals} description="Recorded closed deals." icon={Handshake} />
          <StatCard label="Revenue this month" value={formatDealMoney(dealStats.monthReceived)} description="Received on deals closed this month; later receipts remain attributed to their closing month." icon={CalendarCheck} />
          <StatCard label="Total brokerage received" value={formatDealMoney(dealStats.lifetimeReceived)} description="Cumulative brokerage received." icon={BadgeCheck} />
          <StatCard label="Pending brokerage" value={formatDealMoney(dealStats.pendingBrokerage)} description={`${dealStats.pendingDeals} deals with a balance due.`} icon={Clock} />
        </div>
      </section>
      <section aria-labelledby="recent-deals-heading" className="mt-8">
        <Card className="gap-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <h2 id="recent-deals-heading" className="text-base font-semibold">Recent deals</h2>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/deals">View all</Link>
            </Button>
          </div>
          <Table><TableHeader><TableRow><TableHead>Deal</TableHead><TableHead>Customer</TableHead><TableHead>Property</TableHead><TableHead>Closing date</TableHead><TableHead>Deal value</TableHead><TableHead>Brokerage received</TableHead><TableHead>Payment</TableHead></TableRow></TableHeader>
            <TableBody>{recentDeals.length === 0 ? <TableRow><TableCell colSpan={7}>No deals recorded yet.</TableCell></TableRow> : recentDeals.map((deal) => <TableRow key={deal.id}><TableCell><Link href={`/admin/deals?deal=${encodeURIComponent(deal.id)}`}>{deal.id}</Link></TableCell><TableCell>{deal.customerName}</TableCell><TableCell>{deal.propertyTitle}</TableCell><TableCell>{deal.closingDate}</TableCell><TableCell>{formatDealMoney(deal.dealValue)}</TableCell><TableCell>{formatDealMoney(deal.brokerageReceived)}</TableCell><TableCell>{deal.paymentStatus}</TableCell></TableRow>)}</TableBody>
          </Table>
        </Card>
      </section>

      <section aria-labelledby="property-stats-heading" className="mt-8">
        <h2
          id="property-stats-heading"
          className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase"
        >
          Property catalogue
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total properties"
            value={propertyStats.total}
            description="All records, including drafts."
            icon={Building2}
          />
          <StatCard
            label="Available"
            value={propertyStats.available}
            description="Properties listed as available."
            icon={CheckCircle2}
          />
          <StatCard
            label="Under negotiation"
            value={propertyStats.underOffer}
            description="Properties currently under offer or negotiation."
            icon={Handshake}
          />
          <StatCard
            label="Closed"
            value={propertyStats.closed}
            description="Properties marked closed."
            icon={BadgeCheck}
          />
        </div>
      </section>

      <section aria-labelledby="lead-stats-heading" className="mt-8">
        <h2
          id="lead-stats-heading"
          className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase"
        >
          Enquiries
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="New enquiries"
            value={leadStats.new}
            description="Enquiries awaiting a first response."
            icon={Inbox}
          />
          <StatCard
            label="Pending enquiries"
            value={leadStats.pending}
            description="Open enquiries across new, contacted, and visit-scheduled."
            icon={Clock}
          />
          <StatCard
            label="Scheduled visits"
            value={leadStats.scheduledVisits}
            description="Visit scheduling is separate from property availability."
            icon={CalendarCheck}
          />
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="gap-0 overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Recent properties
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Most recently updated listings
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/properties">View all</Link>
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">ID</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Locality</TableHead>
                <TableHead>Transaction</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="sticky right-0 z-10 bg-card pr-5 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentProperties.length === 0 ? <TableRow><TableCell colSpan={7} className="px-5 py-6">No properties yet.</TableCell></TableRow> : null}
              {recentProperties.map((property) => (
                <TableRow key={property.id}>
                  <TableCell className="pl-5 align-top font-mono text-xs font-semibold whitespace-nowrap">
                    {property.id}
                  </TableCell>
                  <TableCell className="min-w-56 align-top">
                    <Link
                      href={`/admin/properties/${encodeURIComponent(property.id)}/edit`}
                      className="font-medium text-foreground transition-colors hover:text-primary"
                    >
                      {property.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Updated {formatDate(property.updatedAt)}
                    </p>
                  </TableCell>
                  <TableCell className="align-top whitespace-nowrap text-muted-foreground">
                    {property.locality}
                  </TableCell>
                  <TableCell className="align-top whitespace-nowrap text-muted-foreground">
                    {listingTypeLabels[property.listingType]}
                  </TableCell>
                  <TableCell className="align-top font-medium whitespace-nowrap">
                    {formatPrice(property.price, property.listingType)}
                  </TableCell>
                  <TableCell className="align-top">
                    <AdminPropertyStatusBadge status={property.status} />
                  </TableCell>
                  <TableCell className="sticky right-0 bg-card pr-5 text-right align-top">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/admin/properties/${encodeURIComponent(property.id)}/edit`}>
                        Edit
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <Card className="gap-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                Recent enquiries
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Latest enquiries across demo and live records
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/leads">View all</Link>
            </Button>
          </div>

          <ul className="divide-y divide-border">
            {recentLeads.length === 0 ? (
              <li className="px-5 py-6 text-sm text-muted-foreground">
                No enquiries yet.
              </li>
            ) : null}
            {recentLeads.map((lead) => {
              const property = lead.propertyId
                ? leadPropertyById.get(lead.propertyId)
                : undefined;

              return (
                <li key={lead.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {lead.name}
                        </p>
                        {lead.isDemo ? (
                          <Badge variant="outline">Demo</Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {lead.phone}
                      </p>
                    </div>
                    <LeadStatusBadge status={lead.status} />
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {property ? property.title : "General enquiry"}
                    {property ? ` · ${property.id}` : ""}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-muted-foreground">
                      {formatDate(lead.createdAt)}
                      {lead.source
                        ? ` · ${leadSourceLabels[lead.source]}`
                        : ""}
                    </p>
                    <Button asChild variant="link" size="sm" className="h-auto p-0">
                      <Link href={`/admin/leads?lead=${lead.id}`}>
                        View enquiry
                      </Link>
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <section aria-labelledby="quick-actions-heading" className="mt-8">
        <h2
          id="quick-actions-heading"
          className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase"
        >
          Quick actions
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-[3px] focus-visible:ring-ring/25 focus-visible:outline-none"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                <action.icon aria-hidden="true" className="size-4" />
              </span>
              <p className="mt-3 text-sm font-semibold text-foreground">
                {action.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {action.description}
              </p>
            </Link>
          ))}
        </div>
      </section>


    </div>
  );
}
