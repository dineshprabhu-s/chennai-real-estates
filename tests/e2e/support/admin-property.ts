import { expect, type Page } from "@playwright/test";

import type { PropertyDraft } from "./test-data";

const SAVED_FEEDBACK = /Saved: [A-Z]{2,}-\d+/;

function savedStatus(page: Page) {
  return page.getByRole("status").filter({ hasText: "Saved:" });
}

async function readSavedId(page: Page): Promise<string> {
  const status = savedStatus(page);
  await expect(status).toHaveText(SAVED_FEEDBACK);

  const feedback = await status.innerText();
  const id = /([A-Z]{2,}-\d+)/.exec(feedback)?.[1];

  if (!id) {
    throw new Error(`Could not read the property ID from "${feedback}"`);
  }

  return id;
}

async function fillNewProperty(page: Page, draft: PropertyDraft): Promise<void> {
  await page.goto("/admin/properties/new");

  await page.getByLabel("Property title").fill(draft.title);
  await page
    .getByLabel("Short summary")
    .fill(`Automated end-to-end listing for ${draft.areaName}.`);
  await page
    .getByLabel("Private broker description")
    .fill(
      `Created by the Playwright suite to verify the broker workflow for ${draft.areaName}.`,
    );
  await page
    .getByLabel("Public description")
    .fill(
      `This listing exists only for automated verification in ${draft.areaName}.`,
    );
  await page.getByLabel("Sale price (INR)").fill(draft.price);
  await page
    .getByRole("combobox", { name: "Locality", exact: true })
    .selectOption(draft.areaSlug);
  await page.getByLabel("Locality display name").fill(draft.areaName);
}

/** Creates a property through the broker form without publishing it. */
export async function createPropertyDraft(
  page: Page,
  draft: PropertyDraft,
): Promise<string> {
  await fillNewProperty(page, draft);

  await page.getByRole("button", { name: "Save as Draft" }).click();

  return readSavedId(page);
}

/** Publishes an existing draft from its edit page. */
export async function publishProperty(page: Page, id: string): Promise<void> {
  await page.goto(`/admin/properties/${id}/edit`);
  await page.getByRole("button", { name: "Publish Listing" }).click();

  await readSavedId(page);
}

/** Creates a property and publishes it in one go. */
export async function createPublishedProperty(
  page: Page,
  draft: PropertyDraft,
): Promise<string> {
  const id = await createPropertyDraft(page, draft);
  await publishProperty(page, id);

  return id;
}

interface PropertyChanges {
  title: string;
  price: string;
}

/** Finds the property in the broker list and saves an edit. */
export async function editPropertyFromList(
  page: Page,
  id: string,
  changes: PropertyChanges,
): Promise<void> {
  await page.goto("/admin/properties");
  await page.getByLabel("Search").fill(id);
  await page.getByRole("link", { name: `Edit ${id}` }).click();

  await expect(page).toHaveURL(new RegExp(`/admin/properties/${id}/edit$`));
  await page.getByLabel("Property title").fill(changes.title);
  await page.getByLabel("Sale price (INR)").fill(changes.price);
  await page.getByRole("button", { name: "Save changes" }).click();

  await readSavedId(page);
}

/** Opens the public area page and follows the listing to its detail page. */
export async function openPublicProperty(
  page: Page,
  areaSlug: string,
  title: string,
): Promise<void> {
  await page.goto(`/areas/${areaSlug}`);

  const link = page.getByRole("link", { name: `View details for ${title}` });
  await expect(link).toBeVisible();
  await link.click();

  await expect(page).toHaveURL(/\/properties\/[a-z0-9-]+$/);
}
