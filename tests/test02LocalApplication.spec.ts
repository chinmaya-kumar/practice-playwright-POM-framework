import { test } from "@playwright/test";

// for code compilation - npx eslint .
// To run via terminal
// npx playwright test tests/test02LocalApplication.spec.ts --project=specs --no-deps
test("Local application test", async({ page })=> {
    await page.goto("file:///C:/LocalWebApp/playwright-practice-app/index.html");
    await page.locator('#navLogin').click();
    await page.waitForTimeout(4000);
});