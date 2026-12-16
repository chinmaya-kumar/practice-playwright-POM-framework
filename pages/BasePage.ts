import { Page, Locator, FrameLocator, test, expect } from '@playwright/test';

export type LogLevel = 'INFO' | 'PASS' | 'WARN' | 'ERROR';

const ICON: Record<LogLevel, string> = {
  INFO: 'ℹ️',
  PASS: '✅',
  WARN: '⚠️',
  ERROR: '❌',
};

type SelectArg = string | { label?: string; value?: string; index?: number };
type ElementState = 'visible' | 'hidden' | 'attached' | 'detached';

export class BasePage {
  constructor(protected readonly page: Page) { }

  // ═════════════════════════════ LOGGING CORE ═════════════════════════════

  /** HH:mm:ss.SSS timestamp for console lines */
  private ts(): string {
    return new Date().toISOString().substring(11, 23);
  }

  /** Console-only line (always shown in terminal / CI log) */
  private console(level: LogLevel, message: string): void {
    const line = `[${this.ts()}] [${level}] ${message}`;
    if (level === 'ERROR') console.error(line);
    else if (level === 'WARN') console.warn(line);
    else console.log(line);
  }

  /**
   * Single wrapper used by every action helper.
   * - Prints to the console
   * - Creates a step in the Playwright HTML report AND Allure (allure-playwright maps test.step → Allure step)
   * - box: true → on failure the error points at the line in your page/test, not inside BasePage
   */
  protected async step<T>(title: string, body: () => Promise<T>): Promise<T> {
    this.console('INFO', title);
    return test.step(title, body, { box: true });
  }

  /**
   * Free-form log message. Public so tests can call it too.
   * Shows as a (bodiless) step in Allure + Playwright HTML, and as a line in the console.
   */
  async log(message: string, level: LogLevel = 'INFO'): Promise<void> {
    this.console(level, message);
    await test.step(`${ICON[level]} ${message}`, async () => { });
  }

  /** Attach text / an object (as JSON) to the report — e.g. test data, API responses */
  async attach(name: string, data: unknown): Promise<void> {
    const isText = typeof data === 'string';
    await test.info().attach(name, {
      body: isText ? (data as string) : JSON.stringify(data, null, 2),
      contentType: isText ? 'text/plain' : 'application/json',
    });
    this.console('INFO', `Attached "${name}"`);
  }

  /** Attach a screenshot to the report at any point (not just on failure) */
  async screenshot(name: string): Promise<void> {
    await this.step(`Capture screenshot "${name}"`, async () => {
      const body = await this.page.screenshot({ fullPage: true });
      await test.info().attach(name, { body, contentType: 'image/png' });
    });
  }

  // ═════════════════════════════ NAVIGATION ═════════════════════════════

  async navigate(path = '/') {
    await this.step(`Navigate to "${path}"`, async () => {
      await this.page.goto(path);
    });
  }

  async reload() {
    await this.step('Reload page', async () => {
      await this.page.reload();
    });
  }

  async goBack() {
    await this.step('Browser back', async () => {
      await this.page.goBack();
    });
  }

  async goForward() {
    await this.step('Browser forward', async () => {
      await this.page.goForward();
    });
  }

  async waitForUrl(url: string | RegExp, timeout?: number) {
    await this.step(`Wait for URL to match "${url}"`, async () => {
      await this.page.waitForURL(url, { timeout });
    });
  }

  async waitForNetworkIdle(timeout?: number) {
    await this.step('Wait for network to be idle', async () => {
      await this.page.waitForLoadState('networkidle', { timeout });
    });
  }

  // ═════════════════════════════ CLICKS / MOUSE ═════════════════════════════

  protected async click(locator: Locator, name: string) {
    await this.step(`Click "${name}"  →  ${locator}`, async () => {
      await locator.click();
    });
  }

  protected async doubleClick(locator: Locator, name: string) {
    await this.step(`Double-click "${name}"  →  ${locator}`, async () => {
      await locator.dblclick();
    });
  }

  protected async rightClick(locator: Locator, name: string) {
    await this.step(`Right-click "${name}"  →  ${locator}`, async () => {
      await locator.click({ button: 'right' });
    });
  }

  /** Click ignoring actionability checks (element covered by overlay, etc.). Use sparingly. */
  protected async forceClick(locator: Locator, name: string) {
    await this.step(`Force-click "${name}"  →  ${locator}`, async () => {
      await locator.click({ force: true });
    });
  }

  /** Click through JavaScript — last resort when the normal click is intercepted */
  protected async jsClick(locator: Locator, name: string) {
    await this.step(`JS-click "${name}"  →  ${locator}`, async () => {
      await locator.evaluate((el: HTMLElement) => el.click());
    });
  }

  /** Ctrl/Shift + click (multi-select in grids, open link in new tab, …) */
  protected async clickWithModifier(locator: Locator, modifier: 'Control' | 'Shift' | 'Alt' | 'ControlOrMeta', name: string) {
    await this.step(`${modifier}+Click "${name}"  →  ${locator}`, async () => {
      await locator.click({ modifiers: [modifier] });
    });
  }

  /** Click the first item in a list whose text contains `text` (menus, list items, grid rows) */
  protected async clickByText(items: Locator, text: string | RegExp, name: string) {
    await this.step(`Click "${text}" in "${name}"`, async () => {
      await items.filter({ hasText: text }).first().click();
    });
  }

  protected async hover(locator: Locator, name: string) {
    await this.step(`Hover over "${name}"  →  ${locator}`, async () => {
      await locator.hover();
    });
  }

  /** Hover a menu, then click a sub-menu item that appears */
  protected async hoverAndClick(menu: Locator, item: Locator, menuName: string, itemName: string) {
    await this.step(`Hover "${menuName}" and click "${itemName}"`, async () => {
      await menu.hover();
      await item.click();
    });
  }

  protected async dragAndDrop(source: Locator, target: Locator, sourceName: string, targetName: string) {
    await this.step(`Drag "${sourceName}" to "${targetName}"`, async () => {
      await source.dragTo(target);
    });
  }

  protected async scrollIntoView(locator: Locator, name: string) {
    await this.step(`Scroll "${name}" into view`, async () => {
      await locator.scrollIntoViewIfNeeded();
    });
  }

  protected async focus(locator: Locator, name: string) {
    await this.step(`Focus "${name}"`, async () => {
      await locator.focus();
    });
  }

  // ═════════════════════════════ TEXT INPUTS ═════════════════════════════

  protected async fill(locator: Locator, value: string, name: string, options: { mask?: boolean } = {}) {
    const shown = options.mask ? '******' : value;
    await this.step(`Enter "${shown}" in "${name}"  →  ${locator}`, async () => {
      await locator.fill(value);
    });
  }

  /** Type key by key — for inputs with key listeners (autocomplete, masks, search-as-you-type) */
  protected async typeSlowly(locator: Locator, value: string, name: string, options: { delay?: number; mask?: boolean } = {}) {
    const shown = options.mask ? '******' : value;
    await this.step(`Type "${shown}" key-by-key in "${name}"  →  ${locator}`, async () => {
      await locator.pressSequentially(value, { delay: options.delay ?? 50 });
    });
  }

  protected async clear(locator: Locator, name: string) {
    await this.step(`Clear "${name}"  →  ${locator}`, async () => {
      await locator.clear();
    });
  }

  /** Clear, fill, then Tab out — triggers change/blur validation that some apps need */
  protected async fillAndTab(locator: Locator, value: string, name: string) {
    await this.step(`Enter "${value}" in "${name}" and Tab out`, async () => {
      await locator.fill(value);
      await locator.press('Tab');
    });
  }

  /** Press a key on an element: 'Enter', 'Tab', 'Escape', 'ArrowDown', 'Control+A', … */
  protected async pressKey(locator: Locator, key: string, name: string) {
    await this.step(`Press "${key}" on "${name}"`, async () => {
      await locator.press(key);
    });
  }

  /** Press a key on the page, not a specific element (global shortcuts, Escape to close modal) */
  protected async pressPageKey(key: string) {
    await this.step(`Press "${key}" on page`, async () => {
      await this.page.keyboard.press(key);
    });
  }

  // ═════════════════════════════ CHECKBOX / RADIO / TOGGLE ═════════════════════════════

  protected async check(locator: Locator, name: string) {
    await this.step(`Check "${name}"  →  ${locator}`, async () => {
      await locator.check();
    });
  }

  protected async uncheck(locator: Locator, name: string) {
    await this.step(`Uncheck "${name}"  →  ${locator}`, async () => {
      await locator.uncheck();
    });
  }

  /** Set a checkbox/toggle to a known state — no-op if already in that state */
  protected async setChecked(locator: Locator, checked: boolean, name: string) {
    await this.step(`Set "${name}" to ${checked ? 'checked' : 'unchecked'}`, async () => {
      await locator.setChecked(checked);
    });
  }

  /** Radio button: pick the one from a group whose label matches */
  protected async selectRadio(page: Page | FrameLocator, label: string, name: string) {
    await this.step(`Select radio "${label}" in "${name}"`, async () => {
      await page.getByRole('radio', { name: label }).check();
    });
  }

  // ═════════════════════════════ DROPDOWNS ═════════════════════════════

  /**
   * Native <select>: by value (string) or by { label } / { value } / { index }.
   * blur: true → focus + select + blur, for dropdowns that only react on change/blur.
   */
  protected async selectOption(locator: Locator, option: SelectArg, name: string, options: { blur?: boolean } = {}) {
    const shown =
      typeof option === 'string' ? option
        : option.label ?? option.value ?? `#${option.index}`;
    await this.step(`Select "${shown}" in "${name}"  →  ${locator}`, async () => {
      if (options.blur) await locator.focus();
      await locator.selectOption(option);
      if (options.blur) await locator.blur();
    });
  }

  /** Native <select>: select by position, starting from 0 (0 = first option) */
  protected async selectByIndex(locator: Locator, index: number, name: string) {
    await this.selectOption(locator, { index }, name);
  }

  /** Native <select multiple>: select several options by label */
  protected async selectMultiple(locator: Locator, labels: string[], name: string) {
    await this.step(`Select [${labels.join(', ')}] in "${name}"`, async () => {
      await locator.selectOption(labels.map(label => ({ label })));
    });
  }

  /**
   * Custom dropdown (div/ul based — Kendo, Select2, MUI, Angular Material, …):
   * click the trigger, then click the option with the given text.
   * `options` = locator matching ALL option items, e.g. page.locator('ul.k-list li') or page.getByRole('option')
   */
  protected async selectCustomDropdown(trigger: Locator, options: Locator, optionText: string | RegExp, name: string) {
    await this.step(`Select "${optionText}" in custom dropdown "${name}"`, async () => {
      await trigger.click();
      const option = options.filter({ hasText: optionText }).first();
      await option.waitFor({ state: 'visible' });
      await option.click();
    });
  }

  /** Autocomplete / type-ahead: type text, wait for suggestions, click the matching one */
  protected async selectAutocomplete(input: Locator, typeText: string, suggestions: Locator, pickText: string | RegExp, name: string) {
    await this.step(`Type "${typeText}" in "${name}" and pick "${pickText}"`, async () => {
      await input.clear();
      await input.pressSequentially(typeText, { delay: 50 });
      const item = suggestions.filter({ hasText: pickText }).first();
      await item.waitFor({ state: 'visible' });
      await item.click();
    });
  }

  // ═════════════════════════════ FILES ═════════════════════════════

  /** Upload to an <input type="file"> (works even if the input is hidden) */
  protected async uploadFile(input: Locator, filePaths: string | string[], name: string) {
    const files = Array.isArray(filePaths) ? filePaths : [filePaths];
    await this.step(`Upload [${files.join(', ')}] to "${name}"`, async () => {
      await input.setInputFiles(files);
    });
  }

  /** Upload when there is no reachable <input> — click the button that opens the OS file chooser */
  protected async uploadViaChooser(button: Locator, filePaths: string | string[], name: string) {
    const files = Array.isArray(filePaths) ? filePaths : [filePaths];
    await this.step(`Upload [${files.join(', ')}] via "${name}"`, async () => {
      const chooserPromise = this.page.waitForEvent('filechooser');
      await button.click();
      const chooser = await chooserPromise;
      await chooser.setFiles(files);
    });
  }

  /** Click something that triggers a download; saves it to the test output folder and returns the path */
  protected async download(trigger: Locator, name: string): Promise<string> {
    return this.step(`Download file via "${name}"`, async () => {
      const downloadPromise = this.page.waitForEvent('download');
      await trigger.click();
      const download = await downloadPromise;
      const path = test.info().outputPath(download.suggestedFilename());
      await download.saveAs(path);
      await test.info().attach(download.suggestedFilename(), { path });
      this.console('INFO', `Downloaded to ${path}`);
      return path;
    });
  }

  // ═════════════════════════════ DIALOGS / TABS / FRAMES ═════════════════════════════

  /**
   * Browser alert/confirm/prompt: register the handler, click the trigger, return the dialog message.
   * Pass promptText to type into a prompt() before accepting.
   */
  protected async handleDialog(trigger: Locator, action: 'accept' | 'dismiss', name: string, promptText?: string): Promise<string> {
    return this.step(`Click "${name}" and ${action} the browser dialog`, async () => {
      let message = '';
      this.page.once('dialog', async dialog => {
        message = dialog.message();
        if (action === 'accept') await dialog.accept(promptText);
        else await dialog.dismiss();
      });
      await trigger.click();
      await expect.poll(() => message, { timeout: 5000 }).not.toBe('');
      this.console('INFO', `Dialog message: "${message}"`);
      return message;
    });
  }

  /** Click something that opens a new tab/window; returns the new Page */
  protected async clickAndSwitchToNewTab(trigger: Locator, name: string): Promise<Page> {
    return this.step(`Click "${name}" and switch to new tab`, async () => {
      const popupPromise = this.page.waitForEvent('popup');
      await trigger.click();
      const popup = await popupPromise;
      await popup.waitForLoadState();
      this.console('INFO', `New tab opened: ${popup.url()}`);
      return popup;
    });
  }

  /** Shortcut to get an iframe by selector */
  protected frame(selector: string): FrameLocator {
    return this.page.frameLocator(selector);
  }

  // ═════════════════════════════ GETTERS (read values) ═════════════════════════════

  protected async getText(locator: Locator, name: string): Promise<string> {
    return this.step(`Get text of "${name}"`, async () => {
      const text = (await locator.innerText()).trim();
      this.console('INFO', `"${name}" text = "${text}"`);
      return text;
    });
  }

  /** All texts of a list of elements (table column, dropdown options, list items) */
  protected async getAllTexts(locator: Locator, name: string): Promise<string[]> {
    return this.step(`Get all texts of "${name}"`, async () => {
      const texts = (await locator.allInnerTexts()).map(t => t.trim());
      this.console('INFO', `"${name}" texts = [${texts.join(', ')}]`);
      return texts;
    });
  }

  protected async getValue(locator: Locator, name: string): Promise<string> {
    return this.step(`Get value of "${name}"`, async () => {
      const value = await locator.inputValue();
      this.console('INFO', `"${name}" value = "${value}"`);
      return value;
    });
  }

  protected async getAttribute(locator: Locator, attribute: string, name: string): Promise<string | null> {
    return this.step(`Get attribute "${attribute}" of "${name}"`, async () => {
      const value = await locator.getAttribute(attribute);
      this.console('INFO', `"${name}" [${attribute}] = "${value}"`);
      return value;
    });
  }

  /** Text of the currently selected option in a native <select> */
  protected async getSelectedOptionText(select: Locator, name: string): Promise<string> {
    return this.getText(select.locator('option:checked'), `${name} (selected option)`);
  }

  protected async getCount(locator: Locator, name: string): Promise<number> {
    return this.step(`Count "${name}"`, async () => {
      const count = await locator.count();
      this.console('INFO', `"${name}" count = ${count}`);
      return count;
    });
  }

  /** Returns true/false instead of failing — for "does it exist?" checks */
  protected async isVisible(locator: Locator, name: string, timeout = 10000): Promise<boolean> {
    return this.step(`Check if "${name}" is visible (≤ ${timeout / 1000}s)`, async () => {
      return locator.waitFor({ state: 'visible', timeout }).then(() => true).catch(() => false);
    });
  }

  protected async isChecked(locator: Locator, name: string): Promise<boolean> {
    return this.step(`Check if "${name}" is checked`, async () => locator.isChecked());
  }

  protected async isEnabled(locator: Locator, name: string): Promise<boolean> {
    return this.step(`Check if "${name}" is enabled`, async () => locator.isEnabled());
  }

  // ═════════════════════════════ TABLES ═════════════════════════════

  /** Row of a table/grid that contains the given text (e.g. an employee ID) */
  protected getRowByText(table: Locator, text: string | RegExp): Locator {
    return table.locator('tr').filter({ hasText: text });
  }

  /** Click an element (edit icon, checkbox, link) inside the row that contains `rowText` */
  protected async clickInRow(table: Locator, rowText: string | RegExp, inside: string, name: string) {
    await this.step(`Click "${name}" in row containing "${rowText}"`, async () => {
      await this.getRowByText(table, rowText).first().locator(inside).click();
    });
  }

  // ═════════════════════════════ WAITS ═════════════════════════════

  /** Wait for an element state — e.g. spinner 'hidden', row 'visible' (better than fixed waits) */
  protected async waitForState(locator: Locator, state: ElementState, name: string, timeout = 30000) {
    await this.step(`Wait for "${name}" to be ${state}`, async () => {
      await locator.waitFor({ state, timeout });
    });
  }

  /** Wait for a loading spinner/overlay to appear (briefly) and then disappear */
  protected async waitForSpinner(spinner: Locator, timeout = 30000) {
    await this.step('Wait for loading spinner to disappear', async () => {
      await spinner.waitFor({ state: 'visible', timeout: 2000 }).catch(() => { });
      await spinner.waitFor({ state: 'hidden', timeout });
    });
  }

  protected async waitForPageSettle(seconds: number) {
    await this.step(`Wait for ${seconds} seconds`, async () => {
      await this.page.waitForTimeout(seconds * 1000);
    });
  }

  // ═════════════════════════════ ASSERTIONS ═════════════════════════════

  protected async verifyVisible(locator: Locator, name: string, timeout?: number) {
    await this.step(`Verify "${name}" is visible  →  ${locator}`, async () => {
      await expect(locator).toBeVisible({ timeout });
    });
  }

  protected async verifyHidden(locator: Locator, name: string, timeout?: number) {
    await this.step(`Verify "${name}" is hidden`, async () => {
      await expect(locator).toBeHidden({ timeout });
    });
  }

  protected async verifyText(locator: Locator, expected: string | RegExp, name: string) {
    await this.step(`Verify "${name}" has text "${expected}"`, async () => {
      await expect(locator).toHaveText(expected);
    });
  }

  protected async verifyContainsText(locator: Locator, expected: string, name: string) {
    await this.step(`Verify "${name}" contains "${expected}"`, async () => {
      await expect(locator).toContainText(expected);
    });
  }

  protected async verifyValue(locator: Locator, expected: string | RegExp, name: string) {
    await this.step(`Verify "${name}" value is "${expected}"`, async () => {
      await expect(locator).toHaveValue(expected);
    });
  }

  protected async verifySelectedOption(select: Locator, expectedLabel: string, name: string) {
    await this.step(`Verify "${name}" selected option is "${expectedLabel}"`, async () => {
      await expect(select.locator('option:checked')).toHaveText(expectedLabel);
    });
  }

  protected async verifyChecked(locator: Locator, name: string, checked = true) {
    await this.step(`Verify "${name}" is ${checked ? 'checked' : 'unchecked'}`, async () => {
      await expect(locator).toBeChecked({ checked });
    });
  }

  protected async verifyEnabled(locator: Locator, name: string) {
    await this.step(`Verify "${name}" is enabled`, async () => {
      await expect(locator).toBeEnabled();
    });
  }

  protected async verifyDisabled(locator: Locator, name: string) {
    await this.step(`Verify "${name}" is disabled`, async () => {
      await expect(locator).toBeDisabled();
    });
  }

  protected async verifyAttribute(locator: Locator, attribute: string, expected: string | RegExp, name: string) {
    await this.step(`Verify "${name}" [${attribute}] = "${expected}"`, async () => {
      await expect(locator).toHaveAttribute(attribute, expected);
    });
  }

  protected async verifyCount(locator: Locator, expected: number, name: string) {
    await this.step(`Verify "${name}" count is ${expected}`, async () => {
      await expect(locator).toHaveCount(expected);
    });
  }

  async verifyUrl(expected: string | RegExp) {
    await this.step(`Verify URL matches "${expected}"`, async () => {
      await expect(this.page).toHaveURL(expected);
    });
  }

  async verifyTitle(expected: string | RegExp) {
    await this.step(`Verify page title is "${expected}"`, async () => {
      await expect(this.page).toHaveTitle(expected);
    });
  }

  /** Soft assertion — records the failure in the report but lets the test continue */
  protected async softVerifyText(locator: Locator, expected: string | RegExp, name: string) {
    await this.step(`Soft-verify "${name}" has text "${expected}"`, async () => {
      await expect.soft(locator).toHaveText(expected);
    });
  }
}