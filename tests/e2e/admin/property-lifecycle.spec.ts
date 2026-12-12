import { expect, test } from "@playwright/test";

import {
  createPropertyDraft,
  editPropertyFromList,
  openPublicProperty,
  publishProperty,
} from "../support/admin-property";
import { deletePropertyIds } from "../support/broker";
import { runId, type PropertyDraft } from "../support/test-data";

const createdIds: string[] = [];

test.afterEach(async () => {
  await deletePropertyIds(createdIds.splice(0, createdIds.length));
});

test("a draft is published, edited and visible on the public site", async ({
  page,
}) => {
  const prefix = runId();
  const draft: PropertyDraft = {
    title: `${prefix} draft listing`,
    areaSlug: "madipakkam",
    areaName: "Madipakkam",
    price: "8500000",
  };

  const id = await createPropertyDraft(page, draft);
  createdIds.push(id);

  // A draft is internal, so the public area page must not list it.
  await page.goto("/areas/madipakkam");
  await expect(
    page.getByRole("link", { name: `View details for ${draft.title}` }),
  ).toHaveCount(0);

  // The broker list can find it by ID.
  await page.goto("/admin/properties");
  await page.getByLabel("Search").fill(id);
  await expect(
    page.getByRole("link", { name: draft.title, exact: true }),
  ).toBeVisible();

  await publishProperty(page, id);

  await openPublicProperty(page, "madipakkam", draft.title);
  await expect(
    page.getByRole("heading", { level: 1, name: draft.title }),
  ).toBeVisible();

  const edited = {
    title: `${prefix} published listing`,
    price: "9100000",
  };

  await editPropertyFromList(page, id, edited);

  await openPublicProperty(page, "madipakkam", edited.title);
  await expect(
    page.getByRole("heading", { level: 1, name: edited.title }),
  ).toBeVisible();
  await expect(page.getByText(/₹91,00,000/).first()).toBeVisible();
});
