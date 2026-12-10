import { test, expect } from '@playwright/test'

test("Test - 01", async( { page }) => {
    test.setTimeout(120000);
    await page.goto("https://automationlive.quality.pmapconnect.com/?ssoredirect=no", { timeout: 120000 });
    const productLunchBtn = page.locator('[data-id = primary-l-label]');
    await productLunchBtn.waitFor({state: 'visible', timeout: 120000 });
    await productLunchBtn.click();
    const LoginNameTxt = page.locator('#txtUserName');
    const PasswordTxt = page.locator('#txtPassword');
    const SelectLanguage = page.locator('#ddlLanguage');
    const LoginBtn = page.locator('#btnLogin');
    await LoginNameTxt.waitFor({ state: 'visible' , timeout: 60000 });
    await LoginNameTxt.fill('satishb');
    await PasswordTxt.fill('Passw2rd');
    await SelectLanguage.selectOption({ label: 'Chinese - (中文)' });
    const languageOptions = await SelectLanguage.locator('option').allTextContents();
    await expect(SelectLanguage.locator('option')).toHaveCount(40);
    console.log("Language Counts: => "+languageOptions.length);
    if((languageOptions).includes("Chinese - (中文)")) {
        console.log("Chinese Language option exist.");
    }
    await SelectLanguage.selectOption("en-US#English");
    await LoginBtn.click();
    await page.waitForLoadState('domcontentloaded');
    const HomeWidgetCard = page.locator('.card #mcp-widget-title').nth(1);
    await HomeWidgetCard.waitFor({state: 'visible', timeout: 120000 });
    await expect(HomeWidgetCard).toBeVisible();
    const HoomeViewDropDown = page.locator('#mcp-view-viewName-button');
    await expect(HoomeViewDropDown).toBeVisible({ timeout: 10000 });
    await expect(HoomeViewDropDown).toBeAttached();

});