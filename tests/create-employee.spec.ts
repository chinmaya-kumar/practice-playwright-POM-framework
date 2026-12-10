import { test } from '../fixtures/fixtures'

test.describe('Create Employee', { tag: ['@smoke','@regression']},() => {
    test('create employee', async({ employeePage }) => {
        await employeePage.filterEmployeeID();
    })
});