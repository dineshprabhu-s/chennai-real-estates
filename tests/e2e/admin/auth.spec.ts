import { expect, test } from "@playwright/test";

import { requireEnv } from "../support/env";

test.use({ storageState: { cookies: [], origins: [] } });

test("signed-out visitors are redirected to the login page", async ({
  page,
}) => {
  await page.goto("/admin/dashboard");

  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/admin/login" &&
      url.searchParams.get("next") === "/admin/dashboard",
  );
  await expect(
    page.getByRole("heading", { name: "Broker sign in" }),
  ).toBeVisible();
});

test("the admin root also requires a session", async ({ page }) => {
  await page.goto("/admin");

  await expect(page).toHaveURL(
    (url) => url.pathname === "/admin/login",
  );
});

test("a wrong password is rejected generically", async ({ page }) => {
  await page.goto("/admin/login");

  await page.getByLabel("Email address").fill(requireEnv("TEST_BROKER_EMAIL"));
  await page.getByLabel("Password").fill("not-the-right-password");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(
    page.getByRole("alert").filter({ hasText: "Email or password is incorrect." }),
  ).toHaveText("Email or password is incorrect.");
  await expect(page).toHaveURL((url) => url.pathname === "/admin/login");
});

test("valid credentials open the dashboard", async ({ page }) => {
  await page.goto("/admin/login");

  await page.getByLabel("Email address").fill(requireEnv("TEST_BROKER_EMAIL"));
  await page
    .getByLabel("Password")
    .fill(requireEnv("TEST_BROKER_PASSWORD"));
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL((url) => url.pathname === "/admin/dashboard");
  await expect(
    page.getByRole("heading", { name: "Broker dashboard" }),
  ).toBeVisible();
});
