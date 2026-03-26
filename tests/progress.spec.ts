import { test, expect } from "@playwright/test";

test.describe("Progress bar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem("i18nextLng", "ru");
      localStorage.removeItem("my-game-storage");
    });
    await page.reload();
    await expect(
      page.getByRole("link", { name: /Начать игру|Играть сейчас|Start game/i }).first(),
    ).toBeVisible();
  });

  test("updates width according to current step", async ({ page }) => {
    const bar = page.locator("header").locator("div.h-full.bg-primary").first();

    await page.getByRole("link", { name: /Начать игру|Играть сейчас|Start game/i }).first().click({ force: true });
    await bar.waitFor({ state: "attached", timeout: 5000 });
    const before = await bar.evaluate((el) => (el as HTMLElement).style.width);
    expect(before === "0%" || before === "").toBeTruthy();

    for (const name of ["P1", "P2"]) {
      await page.getByPlaceholder(/Имя/i).fill(name);
      await page.getByRole("button", { name: /Добавить игрока/i }).click();
      await page.waitForTimeout(300);
    }
    await page.getByRole("button", { name: /Начать игру/i }).click();
    await page.waitForTimeout(1200);

    await bar.waitFor({ state: "visible", timeout: 5000 });
    const width1 = await bar.evaluate((el) => (el as HTMLElement).style.width);
    expect(width1).toContain("25");
  });
});
