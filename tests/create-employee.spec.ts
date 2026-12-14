import { test } from '../fixtures/fixtures'
/*
To Remove old allure report
npx rimraf allure-results allure-report
npx playwright test tests/create-employee.spec.ts --project=specs
OR
npx playwright test --project=specs
OR
$env:HEADLESS="true"; npx playwright test tests/create-employee.spec.ts --project=specs
npx allure generate ./allure-results
npx allure open ./allure-report
npx allure generate ./allure-results produces one self-contained allure-report/index.html
*/

test.describe('Create Employee', { tag: ['@smoke','@regression']},() => {
    test('create employee', async({ employeePage }) => {
        await employeePage.navigateToEmployeeListScreen();
        await employeePage.filterEmployeeID();
    })
});