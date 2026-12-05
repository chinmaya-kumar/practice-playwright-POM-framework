import { test as setup, expect } from '../../fixtures/fixtures';
import { ENV, STORAGE_STATE } from '../../config/env.config';
import { logger } from '../../utils/logger';

setup('login and save storage state', async ({ page, loginPage, homePage }) => {
  logger.info(`Logging in to ${ENV.baseUrl} on ${ENV.browser}`);
  await loginPage.open();
  await loginPage.login(ENV.username, ENV.password);
  await expect(homePage.homePageWidgetCard).toBeVisible();
  await page.context().storageState({ path: STORAGE_STATE });
  logger.info('Storage state saved');
});