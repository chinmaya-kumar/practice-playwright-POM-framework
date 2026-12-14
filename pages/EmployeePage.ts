import { test, FrameLocator, Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class EmployeePage extends BasePage {
    readonly iframe: FrameLocator;
    readonly EmployeeListSOAFilterIcon: Locator;
    readonly LeftMenuSetup: Locator;
    readonly LeftMenuEnterpriseSetup: Locator;
    readonly LeftMenuEmployees: Locator;

    constructor(page: Page) {
        super(page);
        this.iframe = page.frameLocator('#iframeComponent');
        this.EmployeeListSOAFilterIcon = this.iframe.locator('#btnToggleFilterBartblEmployeeList');
        this.LeftMenuSetup = page.locator('.oi-i-cog.oi-fw+span', { hasText: 'Setup' });
        this.LeftMenuEnterpriseSetup = page.locator('ul.sidebar-nav a[id^="shell_nav-link"]', { hasText: 'Enterprise Setup' });
        this.LeftMenuEmployees = page.locator('ul.sidebar-nav a[id^="shell_nav-link"]', { hasText: 'Employees' });
    }

    async navigateToEmployeeListScreen(): Promise<void> {
        await test.step('Navigate to Setup > Enterprise Setup > Employees', async () => {
            await this.click(this.LeftMenuSetup, 'Setup menu');
            await this.click(this.LeftMenuEnterpriseSetup, 'Enterprise Setup menu');
            await this.click(this.LeftMenuEmployees, 'Employees menu');
        });
        await this.verifyVisible(this.EmployeeListSOAFilterIcon, 'Employee list filter icon', 30000);
    }
    async filterEmployeeID(): Promise<void> {
        await test.step('Filter the employee record in Employee list', async () => {
            await expect(this.EmployeeListSOAFilterIcon).toBeVisible();
            await this.verifyVisible(this.EmployeeListSOAFilterIcon, 'Visibility of Employee List filter icon.', 5000);
            await this.click(this.EmployeeListSOAFilterIcon, 'Employee list filter icon');
        });
    }
}