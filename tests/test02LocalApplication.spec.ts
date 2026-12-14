import { expect, test } from "@playwright/test";

// for code compilation - npx eslint .
// To run via terminal
// npx playwright test tests/test02LocalApplication.spec.ts --project=specs --no-deps
test("Login logout test", async ({ page }) => {
    const LoginTab = page.locator('#navLogin');
    const UserNametxt = page.locator('#loginUsername');
    const Passwordtxt = page.locator('#loginPassword');
    const LoginBtn = page.locator('#btnLogin');
    const LoggedInUserInfo = page.locator('#navUserName');
    const OpenUiPracticeTab = page.getByRole("link", { name: 'Open UI Practice' });
    await page.goto("file:///C:/LocalWebApp/playwright-practice-app/index.html");
    await page.locator('#navLogin').click();
    await LoginTab.click();
    await UserNametxt.fill('admin');
    await Passwordtxt.fill('admin123');
    await LoginBtn.click();
    await LoggedInUserInfo.waitFor({ state: 'visible', timeout: 5000 });
    await expect(LoggedInUserInfo).toBeVisible();
    await OpenUiPracticeTab.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);
    await expect(LoggedInUserInfo).toHaveText('Admin User');
    const texts = await LoggedInUserInfo.innerText();
    if (texts === "Admin User") {
        console.log("User has been logged in successfully.");
    }

});