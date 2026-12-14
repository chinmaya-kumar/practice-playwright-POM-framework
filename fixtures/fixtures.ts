import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { EmployeePage } from '../pages/EmployeePage';

type PageFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  employeePage: EmployeePage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await page.goto('/home');            // open app, already logged in
    await use(new HomePage(page));
  },
  employeePage: async({ page }, use) => {
    await page.goto('/home');            // open app, already logged in
    await use(new EmployeePage(page));
  }

});

export { expect };