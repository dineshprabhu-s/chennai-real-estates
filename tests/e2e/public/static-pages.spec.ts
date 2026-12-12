import { expect, test } from "@playwright/test";

const pages = [
  {
    path: "/",
    heading: "Find Your Next Home in Chennai",
    extraHeading: "A shortlist worth a closer look",
  },
  {
    path: "/how-it-works",
    heading: "Less scrolling. More useful conversations.",
  },
  {
    path: "/contact",
    heading: "Start with a straightforward conversation",
  },
];

for (const entry of pages) {
  test(`${entry.path} renders its content`, async ({ page }) => {
    await page.goto(entry.path);

    await expect(
      page.getByRole("heading", { level: 1, name: entry.heading }),
    ).toBeVisible();

    if ("extraHeading" in entry) {
      await expect(
        page.getByRole("heading", { level: 2, name: entry.extraHeading }),
      ).toBeVisible();
    }
  });
}

test("the contact page shows an enquiry form", async ({ page }) => {
  await page.goto("/contact");

  await expect(page.getByLabel("Your name")).toBeVisible();
  await expect(page.getByLabel("Phone number")).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("What are you looking for?")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Send enquiry" }),
  ).toBeVisible();
});
