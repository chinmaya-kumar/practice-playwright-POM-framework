import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly homePageWidgetCard: Locator;


  constructor(page: Page) {
    super(page);
    this.homePageWidgetCard = page.locator('.card #mcp-widget-title').first(); // first widget's title bar

  }

  async open() {
    await this.navigate('/home');
  }
}