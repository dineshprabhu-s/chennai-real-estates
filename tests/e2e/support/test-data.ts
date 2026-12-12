/**
 * Data created by the end-to-end suite is prefixed so a cleanup sweep can find
 * it, and so a human browsing staging can tell it apart from real records.
 */
export const E2E_PREFIX = "E2E";

/** Dedicated enquiry number. Every enquiry created by tests uses this value. */
export const E2E_PHONE = "9000000042";

/** Unique suffix per run so repeated runs never collide on titles or slugs. */
export function runId(): string {
  return `${E2E_PREFIX} ${Date.now().toString(36)}`;
}

export interface PropertyDraft {
  title: string;
  areaSlug: "madipakkam" | "keelkattalai" | "pallikaranai" | "velachery";
  areaName: string;
  price: string;
}
