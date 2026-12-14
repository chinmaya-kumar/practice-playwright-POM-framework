import { Page, Locator, test, expect } from '@playwright/test';

export class BasePage {
  constructor(protected readonly page: Page) { }

  async navigate(path = '/') {
    await test.step(`Navigate to "${path}"`, async () => {
      await this.page.goto(path);
    });
  }

  protected async click(locator: Locator, name: string) {
    await test.step(`Click "${name}"  →  ${locator}`, async () => {
      await locator.click();
    });
  }

  protected async fill(locator: Locator, value: string, name: string, options: { mask?: boolean } = {}) {
    const shown = options.mask ? '******' : value;
    await test.step(`Enter "${shown}" in "${name}"  →  ${locator}`, async () => {
      await locator.fill(value);
    });
  }

  protected async selectOption(locator: Locator, value: string, name: string) {
    await test.step(`Select "${value}" in "${name}"  →  ${locator}`, async () => {
      await locator.selectOption(value);
    });
  }

  /** Select by position, starting from 0 (0 = first option) */
  protected async selectByIndex(locator: Locator, index: number, name: string) {
    await test.step(`Select option #${index} (by index) in "${name}"  →  ${locator}`, async () => {
      await locator.selectOption({ index });
    });
  }

  protected async verifyVisible(locator: Locator, name: string, timeout?: number) {
    await test.step(`Verify "${name}" is visible  →  ${locator}`, async () => {
      await expect(locator).toBeVisible({ timeout });
    });
  }
}