import { test, expect } from '@playwright/test';

test('GET /user/{username} - get the created user', async ({ request }) => {
  const response = await request.get('https://petstore.swagger.io/v2/user/testuser_12345', {
    headers: {
      accept: 'application/json',
    },
  });

  const body = await response.json();
  console.log(response.status(), body);

  // Assertions - check the user matches what we created in the POST test
  expect(response.status()).toBe(200);
  expect(body.id).toBe(12345);
  expect(body.username).toBe('testuser_12345');
  expect(body.firstName).toBe('Test');
  expect(body.lastName).toBe('User');
  expect(body.email).toBe('testuser@example.com');
  expect(body.phone).toBe('9876543210');
  expect(body.userStatus).toBe(1);
});