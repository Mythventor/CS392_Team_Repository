import { test, expect } from "@playwright/test";
import { deleteItems, mockPhotoUpload, readItem, SAM, seedItem, signInOn } from "./helpers.mjs";

// Acceptance tests by Angela Wan. All data stays in the local Firebase emulators.
const ITEM_ID = "e2e-angela-desk-lamp";
const TITLE = "Angela acceptance desk lamp";
const PHOTO = "https://res.cloudinary.com/e2e-test/image/upload/v1/e2e/photo.png";

test.beforeEach(async ({ page }) => {
  await seedItem(ITEM_ID, { title: TITLE, price: 25, photoURL: PHOTO });
  await mockPhotoUpload(page);
  await signInOn(page, SAM);
});

test.afterEach(async () => {
  await deleteItems(ITEM_ID);
});

test("a seller edits a listing and buyers see the saved price and description", async ({ page, browser }) => {
  // Given: Sam owns an available desk lamp listed for $25.
  await page.goto(`/items/${ITEM_ID}`);
  await expect(page.getByRole("heading", { name: TITLE, exact: true })).toBeVisible();

  // When: Sam edits the price and description without replacing the existing photo.
  await page.getByRole("link", { name: "Edit listing", exact: true }).click();
  await page.getByLabel("Price in dollars").fill("15");
  await page.getByLabel("Description").fill("Adjustable desk lamp, bulb included. Pickup at Norris.");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.getByText("Your listing has been saved.")).toBeVisible();

  // Then: a separate visitor sees the updated listing on Browse and after reloading its details.
  const visitor = await browser.newContext();
  try {
    const buyer = await visitor.newPage();
    await mockPhotoUpload(buyer);
    await buyer.goto(`/browse?q=${encodeURIComponent(TITLE)}`);
    const card = buyer.locator("article", { hasText: TITLE });
    await expect(card).toBeVisible();
    await expect(card).toContainText("$15");
    await card.getByRole("link").click();
    await buyer.reload();
    await expect(buyer.getByRole("heading", { name: TITLE, exact: true })).toBeVisible();
    await expect(buyer.locator(".listing-price")).toHaveText("$15");
    await expect(buyer.getByText("Adjustable desk lamp, bulb included. Pickup at Norris.", { exact: true })).toBeVisible();
    await expect(buyer.getByRole("img", { name: TITLE, exact: true })).toHaveAttribute("src", PHOTO);
    expect(await readItem(ITEM_ID)).toMatchObject({ price: 15, photoURL: PHOTO, ownerId: SAM.uid });
  } finally {
    await visitor.close();
  }
});

test("a seller confirms archiving a listing and it disappears from public Browse", async ({ page, browser }) => {
  // Given: Sam's available desk lamp appears in public Browse.
  const visitor = await browser.newContext();
  try {
    const buyer = await visitor.newPage();
    await mockPhotoUpload(buyer);
    await buyer.goto(`/browse?q=${encodeURIComponent(TITLE)}`);
    const card = buyer.locator("article", { hasText: TITLE });
    await expect(card).toBeVisible();

    // When: Sam archives the lamp from My listings and confirms the action.
    await page.goto("/my-listings");
    const listing = page.locator("section.managed-listing", { hasText: TITLE });
    await listing.getByRole("button", { name: "Archive", exact: true }).click();
    await expect(listing.getByText(`Archive “${TITLE}”? It will disappear from browse. Its record will be kept.`)).toBeVisible();
    await listing.getByRole("button", { name: "Confirm archive", exact: true }).click();

    // Then: the record remains archived for Sam and is absent from public Browse, even after reload.
    await expect(page.getByText("Listing archived. It no longer appears in browse.")).toBeVisible();
    await expect(listing.getByText("Archived", { exact: true })).toBeVisible();
    await expect(card).toHaveCount(0);
    await buyer.reload();
    await expect(buyer.getByRole("heading", { name: "No items match" })).toBeVisible();
    await expect(card).toHaveCount(0);
    expect(await readItem(ITEM_ID)).toMatchObject({ title: TITLE, archived: true, status: "unavailable", ownerId: SAM.uid });
  } finally {
    await visitor.close();
  }
});
