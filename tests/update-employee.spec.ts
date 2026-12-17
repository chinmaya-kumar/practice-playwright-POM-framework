import { test } from "../fixtures/fixtures";
import { UpdateEmployee } from "../test-data/Employee";

const UpdateEmployeeData: UpdateEmployee = {
    employeeID: 'Auto-Emp-01',
    FirstName: 'John',
    LastName: 'Smith',
    EmploymentStatus: 'Active',
    Gender: '1001'
}

test.describe('Update Employee', { tag: ['@smoke', '@regression'] }, () => {
    test('update employee', async ({ employeePage }) => {
        await employeePage.navigateToEmployeeListScreen();
        await employeePage.filterEmployeeID(UpdateEmployeeData.employeeID);
        await employeePage.clickEmployeeRecordInEmployeeListScreen(UpdateEmployeeData.employeeID);
        await employeePage.updateEmployee(UpdateEmployeeData);
    })
});