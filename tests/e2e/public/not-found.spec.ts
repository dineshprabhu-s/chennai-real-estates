import { expect, test } from "@playwright/test";

const missingPages = [
  { path: "/areas/not-a-real-locality", label: "area" },
  { path: "/properties/not-a-real-property", label: "property" },
];

for (const missing of missingPages) {
  test(`an unknown ${missing.label} slug shows the not-found page`, async ({
    page,
  }) => {
    const response = await page.goto(missing.path);

    await expect(
      page.getByRole("heading", { name: "This page is not on our list" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Browse areas" }),
    ).toBeVisible();

    // The record is checked before any loading boundary, so a missing slug
    // keeps its real HTTP status.
    expect(response?.status()).toBe(404);
  });
}
