import { test, expect } from "@playwright/test";

// Q3.2: log in as student1, create a loan, see it appear in the list.
test("student1 logs in, creates a loan and sees it in the list", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/dashboard");

  await expect(page.getByRole("heading", { name: "Your loans" })).toBeVisible();
  await expect(page.getByText("Loading your loans...")).toBeHidden();
  const items = page.getByTestId("booking-item");
  const before = await items.count();

  const select = page.locator("#resourceId");
  await select.selectOption({ index: 1 });        // first real equipment option
  await page.getByLabel("Quantity").fill("1");
  await page.getByRole("button", { name: "Borrow" }).click();

  await expect(items).toHaveCount(before + 1);     // optimistic row, then the server's row
  await expect(items.first()).toContainText("1 unit");
});
