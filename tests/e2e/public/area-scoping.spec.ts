import { expect, test } from "@playwright/test";

import {
  createPublishedProperty,
  openPublicProperty,
} from "../support/admin-property";
import { deletePropertyIds } from "../support/broker";
import { runId, type PropertyDraft } from "../support/test-data";

const createdIds: string[] = [];

test.afterEach(async () => {
  await deletePropertyIds(createdIds.splice(0, createdIds.length));
});

test("an area page lists only the listings that belong to it", async ({
  page,
}) => {
  const prefix = runId();

  const madipakkam: PropertyDraft = {
    title: `${prefix} Madipakkam flat`,
    areaSlug: "madipakkam",
    areaName: "Madipakkam",
    price: "8500000",
  };
  const velachery: PropertyDraft = {
    title: `${prefix} Velachery flat`,
    areaSlug: "velachery",
    areaName: "Velachery",
    price: "7200000",
  };

  createdIds.push(await createPublishedProperty(page, madipakkam));
  createdIds.push(await createPublishedProperty(page, velachery));

  await page.goto("/areas/madipakkam");
  await expect(
    page.getByRole("link", { name: `View details for ${madipakkam.title}` }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: `View details for ${velachery.title}` }),
  ).toHaveCount(0);

  await page.goto("/areas/velachery");
  await expect(
    page.getByRole("link", { name: `View details for ${velachery.title}` }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: `View details for ${madipakkam.title}` }),
  ).toHaveCount(0);

  await openPublicProperty(page, "velachery", velachery.title);
  await expect(
    page.getByRole("heading", { level: 1, name: velachery.title }),
  ).toBeVisible();
});
