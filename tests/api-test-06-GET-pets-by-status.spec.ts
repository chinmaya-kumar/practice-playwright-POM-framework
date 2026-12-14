import { test, expect } from '@playwright/test';

test('GET /pet/findByStatus - get all available pets', async ({ request }) => {
  const response = await request.get('https://petstore.swagger.io/v2/pet/findByStatus', {
    headers: {
      accept: 'application/json',
    },
    params: {
      status: 'pending', // other values: 'pending', 'sold', 'available'
    },
  });

  expect(response.status()).toBe(200);

  const pets = await response.json();
//   console.log('Number of available pets:', pets.length);
  console.log('Number of pending pets:', pets.length);

  // Assertions
  expect(Array.isArray(pets)).toBe(true);
  expect(pets.length).toBeGreaterThan(0);

  for (const pet of pets) {
    // expect(pet.status).toBe('available');
    expect(pet.status).toBe('pending');
  }

//   console.table(pets.map((pet: any) => ({ id: pet.id, name: pet.name, status: pet.status })));
  console.table(pets.map((pet: any) => ({ id: pet.id, name: pet.name, status: pet.status })));

//   for (const pet of pets) {
//     expect(pet.status).toBe('available');
//   }

  for (const pet of pets) {
    expect(pet.status).toBe('pending');
  }

});