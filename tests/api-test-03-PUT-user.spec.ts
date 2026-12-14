import { test, expect } from '@playwright/test';

test('PUT /user/{username} - update the user', async ({ request }) => {
  const response = await request.put('https://petstore.swagger.io/v2/user/testuser_12345', {
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/json',
    },
    data: {
      id: 12345,
      username: 'testuser_12345',
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@test.com',
      password: 'Pwd123',
      phone: '9152533305',
      userStatus: 0,
    },
  });

  const body = await response.json();
  console.log(response.status(), body);

  // Assertions
  expect(response.status()).toBe(200);
  expect(body.code).toBe(200);
  expect(body.type).toBe('unknown');
  expect(body.message).toBeTruthy(); // Petstore returns the user's id here
});