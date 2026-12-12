import { expect, test } from "@playwright/test";

test("a property card opens its detail page", async ({ page }) => {
  await page.goto("/areas");

  // Follow the first published locality, then the first listing in it.
  await page
    .getByRole("link")
    .filter({ has: page.getByRole("heading", { level: 3 }) })
    .first()
    .click();
  await expect(page).toHaveURL((url) => url.pathname.startsWith("/areas/"));

  const listing = page.getByRole("link", { name: /^View details for / }).first();
  await expect(listing).toBeVisible();
  await listing.click();

  await expect(page).toHaveURL(/\/properties\/[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeVisible();
});
