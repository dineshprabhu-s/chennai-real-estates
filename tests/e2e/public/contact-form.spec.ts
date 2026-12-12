import { expect, test } from "@playwright/test";

import { deleteTestLeads } from "../support/broker";
import { E2E_PHONE, runId } from "../support/test-data";

test.afterEach(async () => {
  await deleteTestLeads();
});

test("an empty enquiry is rejected field by field", async ({ page }) => {
  await page.goto("/contact");

  const submit = page.getByRole("button", { name: "Send enquiry" });
  // The form stays disabled until it hydrates.
  await expect(submit).toBeEnabled();
  await submit.click();

  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Please check the highlighted fields and try again." }),
  ).toContainText("Please check the highlighted fields and try again.");
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByLabel("Phone number")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
});

test("a valid enquiry is sent", async ({ page }) => {
  await page.goto("/contact");

  await expect(page.getByRole("button", { name: "Send enquiry" })).toBeEnabled();

  await page.getByLabel("Your name").fill("E2E Contact");
  await page.getByLabel("Phone number").fill(E2E_PHONE);
  await page
    .getByLabel("What are you looking for?")
    .fill(`${runId()} enquiry created by the Playwright suite.`);
  await page.getByRole("button", { name: "Send enquiry" }).click();

  await expect(page.getByText("Enquiry sent")).toBeVisible();
});
