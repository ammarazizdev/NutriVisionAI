import request from 'supertest';
import {describe, expect, it} from 'vitest';
import {createApp} from '../app.js';
import {useTestDb} from './db.js';

useTestDb();
const app = createApp();

describe('app foundation', () => {
  it('GET /api/health/live → 200', async () => {
    const res = await request(app).get('/api/health/live');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({status: 'ok'});
  });

  it('GET /api/health reports dependency checks', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.checks.mongo).toBe(true);
    // Redis is not connected in this test process → degraded with 503.
    expect(res.body.checks.redis).toBe(false);
    expect(res.status).toBe(503);
  });

  it('unknown routes return a structured 404 with request id', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
    expect(res.body.error.requestId).toBe(res.headers['x-request-id']);
  });

  it('malformed JSON returns 400 INVALID_JSON', async () => {
    const res = await request(app)
      .post('/api/nope')
      .set('content-type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('sets security headers and hides x-powered-by', async () => {
    const res = await request(app).get('/api/health/live');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('propagates a caller-supplied request id', async () => {
    const res = await request(app).get('/api/health/live').set('x-request-id', 'abc-123');
    expect(res.headers['x-request-id']).toBe('abc-123');
  });
});
