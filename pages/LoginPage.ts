import { Page, Locator, test } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly productLaunchBtn: Locator;
  readonly usernameTxt: Locator;
  readonly passwordTxt: Locator;
  readonly languageDdl: Locator;
  readonly loginBtn: Locator;
  readonly errorMessage: Locator;
  readonly homePageWidgetCard: Locator;

  constructor(page: Page) {
    super(page);
    this.productLaunchBtn = page.locator('[data-id="primary-l-label"]');
    this.usernameTxt = page.locator('#txtUserName');
    this.passwordTxt = page.locator('#txtPassword');
    this.languageDdl = page.locator('#ddlLanguage');
    this.loginBtn = page.locator('#btnLogin');
    this.homePageWidgetCard = page.locator('.card #mcp-widget-title').first();
    this.errorMessage = page.locator('#lblErrorMessage'); // TODO: replace with the real error element
  }

  // Opens the site and clicks through to the login form
  async open(): Promise<void> {
    await test.step('Open the login page', async () => {
      await this.navigate('/?ssoredirect=no');
      await this.verifyVisible(this.productLaunchBtn, 'Product launch button', 120000);
      await this.click(this.productLaunchBtn, 'Product launch button');
      await this.verifyVisible(this.usernameTxt, 'Username field', 60000);
    });
  }

  async login(username: string, password: string, language = 'en-US#English'): Promise<void> {
    await test.step('Enter login credentials', async () => {
      await this.fill(this.usernameTxt, username, 'Username');
      await this.fill(this.passwordTxt, password, 'Password', { mask: true });
      await this.selectOption(this.languageDdl, language, 'Language');
    });

    await test.step('Submit login and verify home page', async () => {
      await this.click(this.loginBtn, 'Login button');
      await this.verifyVisible(this.homePageWidgetCard, 'Home page widget card', 120000);
    });
  }
}