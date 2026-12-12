import { ArrowRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import {
  howItWorksIntro,
  howItWorksSteps,
} from "@/modules/site/how-it-works";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How Chennai Real Estates helps you browse properties, contact the broker, and arrange a site visit.",
};

export default function HowItWorksPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeader
        eyebrow="How it works"
        title="Less scrolling. More useful conversations."
        description={howItWorksIntro}
        actions={
          <Button asChild>
            <Link href={siteConfig.links.areas}>
              Browse areas
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <ol className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {howItWorksSteps.map((step, index) => (
          <li key={step.title}>
            <Card className="h-full gap-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                  <step.icon aria-hidden="true" className="size-5" />
                </span>
                <span className="font-display text-2xl leading-none text-primary/35">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {step.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </Card>
          </li>
        ))}
      </ol>

      <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-border bg-muted/40 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            <MapPin aria-hidden="true" className="size-3.5" />
            Start with a locality
          </p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Pick an area to see the available properties there, then contact the
            broker about the listings that fit your search.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button asChild>
            <Link href={siteConfig.links.areas}>
              Browse areas
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={siteConfig.links.contact}>Contact us</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
