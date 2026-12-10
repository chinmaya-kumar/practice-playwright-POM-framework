import { test, expect } from '../fixtures/fixtures';
// import { readTestData } from '../utils/dataReader';

// const data = readTestData().home;

test.describe('Home page', { tag: ['@smoke', '@regression'] }, () => {
  test('shows products', async ({ homePage }) => {
    test.setTimeout(120000);
    await homePage.open();
    await expect(homePage.homePageWidgetCard).toBeVisible();
  });
});