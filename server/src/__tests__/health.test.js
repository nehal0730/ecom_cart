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

describe('Health endpoint', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
  });
});
