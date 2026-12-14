import { test, expect } from '@playwright/test';

test('DELETE /user/{username} - delete the user', async ({ request }) => {
  const response = await request.delete('https://petstore.swagger.io/v2/user/testuser_12345', {
    headers: {
      accept: 'application/json',
    },
  });

  console.log(response.status());

  // Check the status first: if the user doesn't exist, Petstore returns 404 with an empty body
  expect(response.status()).toBe(200);

  const body = await response.json();
  console.log(body);

  // Assertions
  expect(body.code).toBe(200);
  expect(body.type).toBe('unknown');
  expect(body.message).toBe('testuser_12345'); // Petstore returns the deleted username
});