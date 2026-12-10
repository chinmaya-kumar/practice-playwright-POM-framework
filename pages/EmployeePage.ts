import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class EmployeePage extends BasePage {
    readonly iframe: Locator;
    readonly EmployeeListSOAFilterIcon: Locator;

    constructor(page: Page) {
        super(page);
        this.iframe = page.locator('#iframeComponent');
        this.EmployeeListSOAFilterIcon = this.iframe.locator('#btnToggleFilterBartblEmployeeList');
    }

    async filterEmployeeID(): Promise<void> {
        await this.EmployeeListSOAFilterIcon.click();
    }
}