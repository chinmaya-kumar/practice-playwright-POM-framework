import { test } from '../fixtures/fixtures'
import { NewEmployee } from '../test-data/Employee';
/*
To Remove old allure report
npx rimraf allure-results allure-report
npx playwright test tests/create-employee.spec.ts --project=specs
OR
npx playwright test --project=specs
OR
npm run suite:smoke
npm run suite:regression

$env:HEADLESS="true"; npx playwright test tests/create-employee.spec.ts --project=specs
npx allure generate ./allure-results
npx allure open ./allure-report
npx allure generate ./allure-results produces one self-contained allure-report/index.html
*/

const NewEmployeeData: NewEmployee = {
    employeeType: 'Employee',
    employeeID: 'Auto-Emp-01',
    FirstName: 'John',
    LastName: 'Smith',
    EmploymentStatus: 'Active',
    Gender: 'Male',
    EnterpriseCategory: 'Automation Category',
    Location: 'Automation Location1'
}

test.describe('Create Employee', { tag: ['@smoke', '@regression'] }, () => {
    test('create employee', async ({ employeePage }) => {
        await employeePage.navigateToEmployeeListScreen();
        const isEmployeeRecordExist = await employeePage.filterEmployeeID(NewEmployeeData.employeeID);
        if (!isEmployeeRecordExist) {
            await employeePage.createEmployee(NewEmployeeData);
        }
    })
});