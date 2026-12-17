import { FrameLocator, Locator, Page, test } from "@playwright/test";
import { BasePage } from "./BasePage";
import { NewEmployee, UpdateEmployee } from "../test-data/Employee";

export class EmployeePage extends BasePage {
    readonly iframe: FrameLocator;
    readonly fancyFrame: FrameLocator;
    readonly fancyFancyFrame: FrameLocator;
    readonly EmployeeListSOAFilterIcon: Locator;
    readonly LeftMenuSetup: Locator;
    readonly LeftMenuEnterpriseSetup: Locator;
    readonly LeftMenuEmployees: Locator;
    readonly EmployeeIDFilterTxt: Locator;
    readonly EmployeeRecordCheckBox: Locator;
    readonly EmployeeAddBtn: Locator;
    readonly EmployeeType: Locator;
    readonly EmployeeIDTxt: Locator;
    readonly EmployeeFirstName: Locator;
    readonly EmployeeLastName: Locator;
    readonly EmploymentStatusCmb: Locator;
    readonly LocationPickList: Locator;
    readonly SelectLevelCmb: Locator;
    readonly SelectLocationListBox: Locator;
    readonly MoveLocationToRight: Locator;
    readonly LocationPickListSelectBtn: Locator;
    readonly GenderCmb: Locator;
    readonly EmployeeSaveBtn: Locator;
    readonly EmployeeListRows: Locator;

    constructor(page: Page) {
        super(page);
        this.iframe = page.frameLocator('#iframeComponent');
        this.fancyFrame = this.iframe.frameLocator('#fancybox-frame');
        this.fancyFancyFrame = this.fancyFrame.frameLocator('#fancybox-frame');
        this.EmployeeListSOAFilterIcon = this.iframe.locator('#btnToggleFilterBartblEmployeeList');
        this.LeftMenuSetup = page.locator('.oi-i-cog.oi-fw+span', { hasText: 'Setup' });
        this.LeftMenuEnterpriseSetup = page.locator('ul.sidebar-nav a[id^="shell_nav-link"]', { hasText: 'Enterprise Setup' });
        this.LeftMenuEmployees = page.locator('ul.sidebar-nav a[id^="shell_nav-link"]', { hasText: 'Employees' });
        this.EmployeeIDFilterTxt = this.iframe.locator('#fltrtblEmployeeListEmployeeId input').filter({ visible: true });
        this.EmployeeRecordCheckBox = this.iframe.locator('input[id^=chktblEmployeeListID]');
        this.EmployeeAddBtn = this.iframe.locator('#btnAdd');
        this.EmployeeType = this.fancyFrame.locator('#EMPLOYEE_TYPE');
        this.EmployeeIDTxt = this.fancyFrame.locator('#EMPLOYEE_ID');
        this.EmployeeFirstName = this.fancyFrame.locator('#FIRST_NAME');
        this.EmployeeLastName = this.fancyFrame.locator('#LAST_NAME');
        this.EmploymentStatusCmb = this.fancyFrame.locator('#EMPLOYMENT_STATUS');
        this.LocationPickList = this.fancyFrame.locator('#LocationPicklist');
        this.SelectLevelCmb = this.fancyFancyFrame.locator('#Row_RootDropDownList').filter({ visible: true }).nth(1);
        this.SelectLocationListBox = this.fancyFancyFrame.locator('#LocationListbox1').nth(0);
        this.MoveLocationToRight = this.fancyFancyFrame.locator('#spMoveSelectedRight').first();
        this.LocationPickListSelectBtn = this.fancyFancyFrame.locator('#btnSelect');
        this.GenderCmb = this.fancyFrame.locator('#Gender');
        this.EmployeeSaveBtn = this.fancyFrame.locator('#Btn_Save');
        this.EmployeeListRows = this.iframe.locator("#tblEmployeeList tbody tr");
    }

    employeeFirstNameLink(empID: string): Locator {
        const exactId = new RegExp(`^\\s*${empID.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
        return this.EmployeeListRows.filter({ has: this.iframe.locator('td:nth-child(2)', { hasText: exactId }) })
            .locator('a[id^="lnktblEmployeeListFirstName"]');
    }

    async navigateToEmployeeListScreen(): Promise<void> {
        await test.step('Navigate to Setup > Enterprise Setup > Employees', async () => {
            await this.click(this.LeftMenuSetup, 'Setup menu');
            await this.click(this.LeftMenuEnterpriseSetup, 'Enterprise Setup menu');
            await this.click(this.LeftMenuEmployees, 'Employees menu');
            await this.verifyVisible(this.EmployeeListSOAFilterIcon, 'Employee list filter icon', 30000);
        });
    }

    async filterEmployeeID(id: string): Promise<boolean> {
        return await test.step(`Filter employee "${id}" in Employee list`, async () => {
            await this.verifyVisible(this.EmployeeListSOAFilterIcon, 'Employee list filter icon', 5000);
            await this.click(this.EmployeeListSOAFilterIcon, 'Employee list filter icon');
            await this.fill(this.EmployeeIDFilterTxt, id, 'Employee ID filter');
            await this.EmployeeIDFilterTxt.dispatchEvent('keyup');
            await this.waitForPageSettle(5);

            const exists = await this.isVisible(this.EmployeeRecordCheckBox.first(), 'Employee record row');
            await this.log(`Employee "${id}" ${exists ? 'already exists' : 'not found'}`, exists ? 'WARN' : 'INFO');
            return exists;
        });
    }

    async createEmployee(employee: NewEmployee): Promise<void> {
        await test.step(`Create employee "${employee.employeeID}"`, async () => {
            await this.attach('Employee test data', employee);

            await this.click(this.EmployeeAddBtn, 'Employee Add button');
            await this.selectOption(this.EmployeeType, { label: employee.employeeType }, 'Employee Type', { blur: true });
            await this.page.waitForLoadState('domcontentloaded');
            await this.verifyText(this.EmployeeType.locator('option:checked'), employee.employeeType, 'Employee Type selected option');

            await this.fill(this.EmployeeIDTxt, employee.employeeID, 'Employee ID');
            await this.fill(this.EmployeeFirstName, employee.FirstName, 'First Name');
            await this.fill(this.EmployeeLastName, employee.LastName, 'Last Name');
            await this.selectOption(this.EmploymentStatusCmb, { label: employee.EmploymentStatus }, 'Employment Status', { blur: true });

            await test.step(`Pick location "${employee.Location}"`, async () => {
                await this.click(this.LocationPickList, 'Location picklist');
                await this.selectOption(this.SelectLevelCmb, { label: employee.EnterpriseCategory }, 'Select Level');
                await this.selectOption(this.SelectLocationListBox, { label: employee.Location }, 'Location list');
                await this.click(this.MoveLocationToRight, 'Move location to right');
                await this.click(this.LocationPickListSelectBtn, 'Location picklist Select button');
                await this.waitForPageSettle(5);
            });

            await this.click(this.EmployeeIDTxt, 'Employee ID (to close picklist focus)');
            await this.click(this.EmployeeSaveBtn, 'Employee Save button');
            await this.waitForPageSettle(5);
            await this.screenshot('After saving employee');
            await this.log(`Employee "${employee.employeeID}" saved`, 'PASS');
        });
    }

    async clickEmployeeRecordInEmployeeListScreen(empID: string): Promise<void> {
        await test.step(`Open employee "${empID}" from Employee list`, async () => {
            const firstNameLink = this.employeeFirstNameLink(empID);

            // Row may be on another DataTables page — filter by Employee ID if it isn't on screen.
            if (!(await this.isVisible(firstNameLink, `First Name link for "${empID}"`))) {
                const found = await this.filterEmployeeID(empID);
                if (!found) {
                    throw new Error(`Employee "${empID}" not found in Employee list`);
                }
            }

            await this.verifyVisible(firstNameLink, `First Name link for "${empID}"`, 10000);
            await this.click(firstNameLink, `First Name link for "${empID}"`);

            // Link opens the Add/Edit Employee modal (fancybox).
            await this.verifyVisible(this.EmployeeIDTxt, 'Employee ID field in edit popup', 30000);
            await this.screenshot(`Employee "${empID}" opened`);
            await this.log(`Employee "${empID}" opened from Employee list`, 'PASS');
        });
    }

    async updateEmployee(data: UpdateEmployee): Promise<void> {
        await test.step(`Update employee "${data.employeeID}"`, async () => {
            await this.attach('Employee test data', data);
            await this.fill(this.EmployeeFirstName, data.FirstName, 'First Name');
            await this.fill(this.EmployeeLastName, data.LastName, 'Last Name');
            await this.selectOption(this.GenderCmb, { value: data.Gender }, 'Employee Gender', { blur: true });
            await this.selectOption(this.EmploymentStatusCmb, { label: data.EmploymentStatus }, 'Employment Status', { blur: true });
            await this.click(this.EmployeeSaveBtn, 'Employee Save button');
            await this.waitForPageSettle(5);
            await this.screenshot('After saving employee');
            await this.log(`Employee "${data.employeeID}" updated`, 'PASS');
        });
    }

}