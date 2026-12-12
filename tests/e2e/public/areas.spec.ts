import { expect, test } from "@playwright/test";

const localities = ["Madipakkam", "Keelkattalai", "Pallikaranai", "Velachery"];

test("lists the published localities", async ({ page }) => {
  await page.goto("/areas");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Find the neighbourhood that fits your day",
    }),
  ).toBeVisible();

  for (const locality of localities) {
    await expect(
      page.getByRole("heading", { level: 3, name: locality, exact: true }),
    ).toBeVisible();
  }
});

test("search narrows the locality list", async ({ page }) => {
  await page.goto("/areas");

  // A PIN code is unique to one locality, unlike a name that neighbours
  // mention in their descriptions.
  await page.getByLabel("Search localities").fill("600042");
  await page.getByRole("button", { name: "Search areas" }).click();

  await expect(page).toHaveURL(
    (url) => url.pathname === "/areas" && url.searchParams.get("q") === "600042",
  );
  await expect(
    page.getByRole("heading", { level: 3, name: "Velachery", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 3, name: "Madipakkam", exact: true }),
  ).toHaveCount(0);
});

test("opening a locality shows only its own listings", async ({ page }) => {
  await page.goto("/areas");

  await page
    .getByRole("link")
    .filter({
      has: page.getByRole("heading", {
        level: 3,
        name: "Madipakkam",
        exact: true,
      }),
    })
    .click();

  await expect(page).toHaveURL((url) => url.pathname === "/areas/madipakkam");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Properties in Madipakkam",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "Available in Madipakkam" }),
  ).toBeVisible();
});
