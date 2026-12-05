import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly productLaunchBtn: Locator;
  readonly usernameTxt: Locator;
  readonly passwordTxt: Locator;
  readonly languageDdl: Locator;
  readonly loginBtn: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productLaunchBtn = page.locator('[data-id="primary-l-label"]');
    this.usernameTxt = page.locator('#txtUserName');
    this.passwordTxt = page.locator('#txtPassword');
    this.languageDdl = page.locator('#ddlLanguage');
    this.loginBtn = page.locator('#btnLogin');
    this.errorMessage = page.locator('#lblErrorMessage'); // TODO: replace with the real error element
  }

  // Opens the site and clicks through to the login form
  async open() {
    await this.page.goto('/?ssoredirect=no');
    await this.productLaunchBtn.waitFor({ state: 'visible', timeout: 120000 });
    await this.productLaunchBtn.click();
    await this.usernameTxt.waitFor({ state: 'visible', timeout: 60000 });
  }

  async login(username: string, password: string, language = 'en-US#English') {
    await this.usernameTxt.fill(username);
    await this.passwordTxt.fill(password);
    await this.languageDdl.selectOption(language);
    await this.loginBtn.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}