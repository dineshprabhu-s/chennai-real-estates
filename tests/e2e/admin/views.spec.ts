import { expect, test } from "@playwright/test";

interface AdminView {
  path: string;
  heading: string;
  tableCaption: string;
  emptyHeading: string;
  /** Accessible name of the read-only filter that must be present. */
  filter: string;
  navLabel: string;
}

const views: AdminView[] = [
  {
    path: "/admin/areas",
    heading: "Area management",
    tableCaption: "Area management",
    emptyHeading: "No areas yet",
    filter: "Search areas",
    navLabel: "Areas",
  },
  {
    path: "/admin/leads",
    heading: "Customer enquiries",
    tableCaption: "Customer enquiries",
    emptyHeading: "No enquiries match these filters",
    filter: "Search",
    navLabel: "Enquiries",
  },
  {
    path: "/admin/customers",
    heading: "Customer directory",
    tableCaption: "Customers",
    emptyHeading: "No customers match these filters",
    filter: "Search",
    navLabel: "Customers",
  },
  {
    path: "/admin/deals",
    heading: "Closed deals",
    tableCaption: "Closed deals",
    emptyHeading: "No deals match these filters",
    filter: "Search",
    navLabel: "Deals",
  },
];

for (const view of views) {
  test(`${view.heading} renders for the signed-in broker`, async ({ page }) => {
    await page.goto(view.path);

    await expect(
      page.getByRole("heading", { level: 1, name: view.heading }),
    ).toBeVisible();
    await expect(page.getByLabel(view.filter).first()).toBeVisible();

    // Seeded rows produce a table; an empty filter result produces the
    // documented empty state. Either is a valid rendering of the view.
    const table = page.getByRole("table", { name: view.tableCaption });
    const empty = page.getByText(view.emptyHeading, { exact: true });
    await expect(table.or(empty)).toBeVisible();

    const navigation = page
      .getByRole("navigation", { name: "Admin sections" })
      .first();
    await expect(
      navigation.getByRole("link", { name: view.navLabel, exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });
}

test("the sidebar keeps the broker priority order", async ({ page }) => {
  await page.goto("/admin/dashboard");

  const navigation = page
    .getByRole("navigation", { name: "Admin sections" })
    .first();

  await expect(navigation.getByRole("link")).toHaveText([
    "Dashboard",
    "Add Property",
    "Properties",
    "Enquiries",
    "Customers",
    "Deals",
    "Areas",
  ]);
});
