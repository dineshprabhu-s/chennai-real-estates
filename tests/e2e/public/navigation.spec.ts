import { expect, test, type Page } from "@playwright/test";

/**
 * The primary navigation is a desktop link row and a mobile dialog, so the
 * helper opens the menu only when the compact layout is active.
 */
async function primaryNavigation(page: Page) {
  const openMenu = page.getByRole("button", { name: "Open navigation menu" });

  if (await openMenu.isVisible()) {
    await openMenu.click();
    const dialog = page.getByRole("dialog", { name: "Site navigation" });
    await expect(dialog).toBeVisible();
    return dialog.getByRole("navigation", { name: "Mobile primary" });
  }

  return page.getByRole("navigation", { name: "Primary" });
}

const destinations = [
  {
    label: "Home",
    path: "/",
    heading: "Find Your Next Home in Chennai",
  },
  {
    label: "Areas",
    path: "/areas",
    heading: "Find the neighbourhood that fits your day",
  },
  {
    label: "How it works",
    path: "/how-it-works",
    heading: "Less scrolling. More useful conversations.",
  },
  {
    label: "Contact",
    path: "/contact",
    heading: "Start with a straightforward conversation",
  },
];

test("header shows Home, Areas, How it works and Contact", async ({ page }) => {
  await page.goto("/");

  const navigation = await primaryNavigation(page);
  await expect(navigation.getByRole("link")).toHaveText([
    "Home",
    "Areas",
    "How it works",
    "Contact",
  ]);
});

for (const destination of destinations) {
  test(`${destination.label} in the header opens ${destination.path}`, async ({
    page,
  }) => {
    await page.goto("/");

    const navigation = await primaryNavigation(page);
    await navigation
      .getByRole("link", { name: destination.label, exact: true })
      .click();

    await expect(page).toHaveURL((url) => url.pathname === destination.path);
    await expect(
      page.getByRole("heading", { level: 1, name: destination.heading }),
    ).toBeVisible();
  });
}
