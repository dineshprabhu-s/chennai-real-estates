import {
  ArrowRight,
  Check,
  ChevronRight,
  MapPin,
  RotateCcw,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Container } from "@/components/common/container";
import { Notice } from "@/components/common/notice";
import { PageHeader } from "@/components/common/page-header";
import { PropertyFiltersForm } from "@/components/property/property-filters";
import { PropertyGrid } from "@/components/property/property-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { getPublicAreaBySlug } from "@/lib/supabase/queries/areas";
import { getPublicPropertiesByArea } from "@/lib/supabase/queries/properties";
import {
  countActivePropertyFilters,
  filterProperties,
  parsePropertyFilters,
  type PropertySearchParams,
} from "@/modules/properties/filters";

export const instant = false;

interface AreaPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<PropertySearchParams>;
}

export async function generateMetadata({
  params,
}: AreaPageProps): Promise<Metadata> {
  const { slug } = await params;
  const area = await getPublicAreaBySlug(slug);

  if (!area) {
    return { title: "Area not found" };
  }

  return {
    title: `Properties in ${area.name}`,
    description: area.summary,
    openGraph: {
      title: `Properties in ${area.name}, Chennai`,
      description: area.summary,
      url: `/areas/${area.slug}`,
    },
  };
}

export default async function AreaDetailPage({
  params,
  searchParams,
}: AreaPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const area = await getPublicAreaBySlug(slug);

  if (!area) {
    notFound();
  }

  const areaHref = `/areas/${area.slug}`;
  // The route already scopes listings to this area, so a stray `areaSlug`
  // parameter must not filter them out.
  const filters = { ...parsePropertyFilters(query), areaSlug: null };
  const allProperties = await getPublicPropertiesByArea(area.slug);
  const properties = filterProperties(allProperties, filters);
  const activeFilterCount = countActivePropertyFilters(filters);

  return (
    <Container className="py-10 sm:py-14">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link
              href="/"
              className="rounded-sm outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/25"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li>
            <Link
              href="/areas"
              className="rounded-sm outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/25"
            >
              Areas
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="font-medium text-foreground">
            {area.name}
          </li>
        </ol>
      </nav>

      <div className="mt-7">
        <PageHeader
          eyebrow="Area guide"
          title={`Properties in ${area.name}`}
          description={area.description}
          actions={
            <Button asChild>
              <Link href={siteConfig.links.contact}>
                Ask about {area.name}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Badge variant="outline">
          <MapPin aria-hidden="true" />
          {area.pincode}
        </Badge>
        <Badge variant="secondary">
          {allProperties.length}{" "}
          {allProperties.length === 1 ? "property" : "properties"}
        </Badge>
        <Badge variant="outline">Chennai, Tamil Nadu</Badge>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="gap-4 p-6">
          <h2 className="text-base font-semibold text-foreground">
            Why consider {area.name}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {area.summary}
          </p>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {area.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2.5 text-sm text-muted-foreground"
              >
                <Check
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                {highlight}
              </li>
            ))}
          </ul>
        </Card>

        <Notice>
          Verify schools, transport, property details, and approval status
          independently before making a decision.
        </Notice>
      </div>

      <section aria-labelledby="area-listings" className="mt-14">
        <div className="border-b border-border pb-5">
          <h2
            id="area-listings"
            className="font-display text-3xl tracking-tight text-foreground"
          >
            Available in {area.name}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {properties.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {allProperties.length}
            </span>{" "}
            {allProperties.length === 1 ? "property" : "properties"}
            {activeFilterCount > 0
              ? ` · ${activeFilterCount} ${
                  activeFilterCount === 1 ? "filter" : "filters"
                } applied`
              : " · all current listings"}
          </p>
        </div>

        <PropertyFiltersForm
          areas={[]}
          filters={filters}
          action={areaHref}
          clearHref={areaHref}
          className="mt-8"
        />

        <PropertyGrid
          className="mt-8"
          properties={properties}
          emptyTitle={
            activeFilterCount > 0
              ? "No properties match these filters"
              : `No available properties in ${area.name} yet`
          }
          emptyDescription={
            activeFilterCount > 0
              ? "Try a broader transaction type, configuration, or price range."
              : "New listings will appear here once they are published. Browse other areas in the meantime."
          }
          emptyAction={
            activeFilterCount > 0 ? (
              <Button asChild variant="outline">
                <Link href={areaHref}>
                  <RotateCcw aria-hidden="true" />
                  Clear filters
                </Link>
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href="/areas">Browse all areas</Link>
              </Button>
            )
          }
        />
      </section>
    </Container>
  );
}
