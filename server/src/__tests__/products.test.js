import request from 'supertest';
import app, { startServer } from '../../src/server.js';

let server;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  server = await startServer();
});

afterAll(async () => {
  if (server && server.close) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe('Products endpoint', () => {
  it('GET /api/products returns products array', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
