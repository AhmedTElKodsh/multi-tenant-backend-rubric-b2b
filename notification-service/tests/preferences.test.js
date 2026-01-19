const request = require('supertest');
const app = require('../src/index'); // Assume we export app

describe('Preferences API', () => {
  test('GET /api/preferences/:userId', async () => {
    const response = await request(app).get('/api/preferences/user123');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('categories');
  });

  test('PUT /api/preferences/:userId', async () => {
    const response = await request(app)
      .put('/api/preferences/user123')
      .send({ categories: { transactional: ['push', 'email'] } });
    expect(response.status).toBe(200);
  });
});