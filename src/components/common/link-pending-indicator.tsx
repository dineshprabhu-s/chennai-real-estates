"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface LinkPendingIndicatorProps {
  className?: string;
  /**
   * An icon rendered while the link is idle. When the surrounding link starts
   * navigating, the icon fades out and a spinner takes its fixed-size place.
   * Omit it to render a spinner that only appears while pending.
   */
  children?: ReactNode;
}

/**
 * In-place pending feedback for a link. Must be rendered inside the
 * `<Link>` it describes, because `useLinkStatus` reads the nearest link.
 *
 * The wrapper always reserves the same size, so the indicator never shifts the
 * card layout. Detail routes intentionally have no `loading.tsx` (that would
 * stream a 200 before `notFound()` can answer), so this is the feedback that
 * makes the click feel handled while the server renders the next page.
 */
export function LinkPendingIndicator({
  className,
  children,
}: LinkPendingIndicatorProps) {
  const { pending } = useLinkStatus();
  const swapsIcon = children != null;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-4 shrink-0 items-center justify-center transition-opacity duration-150",
        !swapsIcon && (pending ? "opacity-100" : "opacity-0"),
        className,
      )}
    >
      {swapsIcon ? (
        <span
          className={cn(
            "inline-flex transition-opacity duration-150",
            pending && "opacity-0",
          )}
        >
          {children}
        </span>
      ) : null}
      <span
        className={cn(
          "absolute inset-0 m-auto size-full rounded-full border-2 border-current border-t-transparent",
          pending ? "animate-spin" : "opacity-0",
        )}
      />
    </span>
  );
}
