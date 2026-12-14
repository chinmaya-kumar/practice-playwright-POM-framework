import { test, expect } from '@playwright/test';

test('GET /pet/{petId} - get a pet by id', async ({ request }) => {
    const response = await request.get('https://petstore.swagger.io/v2/pet/212', {
        headers: {
            accept: 'application/json',
            api_key: 'special-key',
        },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    console.log(JSON.stringify(body, null, 2));

    console.table([{ id: body.id, name: body.name, status: body.status }]);
    console.table(body.tags);       // columns: id, name
    console.table(body.photoUrls);  // index and value

    // Simple fields
    expect(body.id).toBe(212);
    expect(body.name).toBe('doggie');
    expect(body.status).toBe('pending');

    // Nested object
    expect(body.category.id).toBe(909);
    expect(body.category.name).toBe('dzp7s3Zn');

    // Arrays
    expect(body.photoUrls).toHaveLength(6);
    expect(body.photoUrls).toContain('UeAB');
    expect(body.tags).toHaveLength(6);
    expect(body.tags[0]).toEqual({ id: 267, name: 'q47' });
});