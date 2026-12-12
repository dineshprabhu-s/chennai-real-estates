import { expect, test as setup } from "@playwright/test";

import { requireEnv } from "../support/env";

const authFile = "playwright/.auth/broker.json";

/**
 * Signs in through the real login form once, then reuses the Supabase session
 * cookies for every admin spec. Credentials come from `.env.test.local`.
 */
setup("authenticate as the test broker", async ({ page }) => {
  const email = requireEnv("TEST_BROKER_EMAIL");
  const password = requireEnv("TEST_BROKER_PASSWORD");

  await page.goto("/admin/login");
  await expect(
    page.getByRole("heading", { name: "Broker sign in" }),
  ).toBeVisible();

  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Broker dashboard" }),
  ).toBeVisible();

  await page.context().storageState({ path: authFile });
});
