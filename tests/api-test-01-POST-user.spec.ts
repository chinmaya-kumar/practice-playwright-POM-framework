import { test, expect } from '@playwright/test';

// https://petstore.swagger.io/
test('POST /user - create a user', async ({ request }) => {
  const response = await request.post('https://petstore.swagger.io/v2/user', {
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/json',
    },
    data: {
      id: 12345,
      username: 'testuser_12345',
      firstName: 'Test',
      lastName: 'User',
      email: 'testuser@example.com',
      password: 'Secret@123',
      phone: '9876543210',
      userStatus: 1,
    },
  });

  // Print the response so you can see what came back
  const body = await response.json();
  console.log(response.status(), body);

  // Assertions
  expect(response.status()).toBe(200);
  expect(body.code).toBe(200);
  expect(body.type).toBe('unknown');
  expect(body.message).toBe('12345'); // Petstore returns the id as the message
});