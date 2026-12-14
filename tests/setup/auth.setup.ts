// tests/setup/auth.setup.ts
import fs from 'fs';
import { test as setup, expect } from '../../fixtures/fixtures';
import { ENV, STORAGE_STATE } from '../../config/env.config';
import { logger } from '../../utils/logger';

const SESSION_MAX_AGE_MIN = 15;   // set this below your app's session timeout

function isSessionFresh(): boolean {
  if (!fs.existsSync(STORAGE_STATE)) return false;
  const ageMin = (Date.now() - fs.statSync(STORAGE_STATE).mtimeMs) / 60000;
  return ageMin < SESSION_MAX_AGE_MIN;
}
// Skips the whole file before any browser is launched
setup.skip(isSessionFresh(), 'Saved session is still fresh - reusing it');

setup('login and save storage state', async ({ page, loginPage, homePage }) => {
 
  logger.info(`Logging in to ${ENV.baseUrl} on ${ENV.browser}`);
  await loginPage.open();
  await loginPage.login(ENV.username, ENV.password);
  await expect(homePage.homePageWidgetCard).toBeVisible({ timeout: 120000 });
  await page.context().storageState({ path: STORAGE_STATE });
});