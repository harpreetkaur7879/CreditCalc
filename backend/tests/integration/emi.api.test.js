'use strict';

const request = require('supertest');
const { createApp } = require('../../src/app');
const emiRepository = require('../../src/repositories/emi.repository');
const database = require('../../src/config/database');
const { db, resetDatabase, closeDatabase } = require('../helpers/db');

const app = createApp();
const CALCULATE = '/api/v1/emi/calculate';
const HISTORY = '/api/v1/emi/history';
const validLoan = { principal: 500000, annualInterestRate: 10.5, tenure: 5, tenureUnit: 'YEARS' };

const calculate = (body) => request(app).post(CALCULATE).send(body);

beforeEach(resetDatabase);
afterEach(() => jest.restoreAllMocks());
afterAll(closeDatabase);

describe('POST /api/v1/emi/calculate', () => {
  test('201 – calculates EMI and persists the result', async () => {
    const res = await calculate(validLoan);

    expect(res.status).toBe(201);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toEqual({
      success: true,
      message: 'EMI calculated successfully',
      data: {
        id: expect.stringMatching(/^[0-9a-f-]{36}$/),
        principal: 500000,
        annualInterestRate: 10.5,
        monthlyInterestRate: 0.00875,
        tenureMonths: 60,
        monthlyEmi: 10746.95,
        totalInterest: 144817.01,
        totalPayment: 644817.01,
        createdAt: expect.any(String),
      },
    });

    const row = await db('emi_calculations').where({ id: res.body.data.id }).first();
    expect(row).toMatchObject({
      principal: '500000.00',
      annual_interest_rate: '10.5000',
      tenure_months: 60,
      monthly_emi: '10746.95',
      total_interest: '144817.01',
      total_payment: '644817.01',
    });
  });

  test('201 – zero-interest loan in months', async () => {
    const res = await calculate({
      principal: 120000,
      annualInterestRate: 0,
      tenure: 12,
      tenureUnit: 'MONTHS',
    });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      monthlyEmi: 10000,
      totalInterest: 0,
      totalPayment: 120000,
    });
  });

  test('400 – missing fields are each reported', async () => {
    const res = await calculate({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.field).sort()).toEqual(
      ['annualInterestRate', 'principal', 'tenure', 'tenureUnit'].sort(),
    );
  });

  test.each([
    [{ ...validLoan, principal: -500000 }, 'principal'],
    [{ ...validLoan, principal: '500000' }, 'principal'],
    [{ ...validLoan, annualInterestRate: -2 }, 'annualInterestRate'],
    [{ ...validLoan, tenure: 0 }, 'tenure'],
    [{ ...validLoan, tenure: 40 }, 'tenure'],
    [{ ...validLoan, tenureUnit: 'WEEKS' }, 'tenureUnit'],
  ])('400 – invalid input %p', async (body, field) => {
    const res = await calculate(body);
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field)).toContain(field);
  });

  test('400 – numeric overflow in JSON (1e400 parses to Infinity)', async () => {
    const res = await request(app)
      .post(CALCULATE)
      .set('Content-Type', 'application/json')
      .send('{"principal":1e400,"annualInterestRate":10.5,"tenure":5,"tenureUnit":"YEARS"}');
    expect(res.status).toBe(400);
    expect(res.body.error.details[0]).toEqual({
      field: 'principal',
      message: 'principal must be a finite number',
    });
  });

  test('400 – extra fields are rejected (mass assignment)', async () => {
    const res = await calculate({ ...validLoan, monthlyEmi: 1, id: 'abc' });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].message).toMatch(/Unknown field/);
  });

  test('400 – malformed JSON', async () => {
    const res = await request(app)
      .post(CALCULATE)
      .set('Content-Type', 'application/json')
      .send('{"principal": 500000,');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  test('400 – JSON array instead of object', async () => {
    const res = await calculate([validLoan]);
    expect(res.status).toBe(400);
    expect(res.body.error.details[0]).toEqual({
      field: 'body',
      message: 'Request body must be a JSON object',
    });
  });

  test('415 – non-JSON content type', async () => {
    const res = await request(app).post(CALCULATE).type('form').send('principal=500000');
    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  test('413 – oversized body', async () => {
    const res = await calculate({ ...validLoan, padding: 'x'.repeat(20_000) });
    expect(res.status).toBe(413);
  });

  test('nothing is stored when validation fails', async () => {
    await calculate({ ...validLoan, principal: -1 });
    const [{ count }] = await db('emi_calculations').count({ count: '*' });
    expect(Number(count)).toBe(0);
  });

  test('500 – unexpected errors return a generic message without internals', async () => {
    jest
      .spyOn(emiRepository, 'create')
      .mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.5:5432 password=secret'));

    const res = await calculate(validLoan);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_SERVER_ERROR');
    expect(JSON.stringify(res.body)).not.toMatch(/ECONNREFUSED|secret|stack|at /);
    expect(res.body.message).toContain(res.headers['x-request-id']);
  });
});

describe('GET /api/v1/emi/history', () => {
  async function seed(count) {
    const ids = [];
    for (let i = 1; i <= count; i += 1) {

      const res = await calculate({
        principal: i * 10000,
        annualInterestRate: 9,
        tenure: 12,
        tenureUnit: 'MONTHS',
      });
      ids.push(res.body.data.id);
    }
    return ids;
  }

  test('returns an empty first page when there is no history', async () => {
    const res = await request(app).get(HISTORY);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      items: [],
      pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0, hasNextPage: false },
    });
  });

  test('returns newest first', async () => {
    const ids = await seed(3);
    const res = await request(app).get(HISTORY);
    expect(res.body.data.items.map((item) => item.id)).toEqual([...ids].reverse());
    expect(res.body.data.items[0]).toMatchObject({ principal: 30000, tenureMonths: 12 });
  });

  test('paginates with page and limit', async () => {
    const ids = await seed(5);
    const newestFirst = [...ids].reverse();

    const page1 = await request(app).get(HISTORY).query({ page: 1, limit: 2 });
    const page3 = await request(app).get(HISTORY).query({ page: 3, limit: 2 });

    expect(page1.body.data.items.map((i) => i.id)).toEqual(newestFirst.slice(0, 2));
    expect(page1.body.data.pagination).toEqual({
      page: 1,
      limit: 2,
      totalItems: 5,
      totalPages: 3,
      hasNextPage: true,
    });
    expect(page3.body.data.items.map((i) => i.id)).toEqual(newestFirst.slice(4));
    expect(page3.body.data.pagination.hasNextPage).toBe(false);
  });

  test('does not expose internal columns', async () => {
    await seed(1);
    const res = await request(app).get(HISTORY);
    expect(Object.keys(res.body.data.items[0]).sort()).toEqual(
      [
        'annualInterestRate',
        'createdAt',
        'id',
        'monthlyEmi',
        'monthlyInterestRate',
        'principal',
        'tenureMonths',
        'totalInterest',
        'totalPayment',
      ].sort(),
    );
  });

  test.each([{ limit: 500 }, { limit: 0 }, { page: -1 }, { page: 'abc' }])(
    '400 – unsafe pagination %p',
    async (query) => {
      const res = await request(app).get(HISTORY).query(query);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    },
  );
});

describe('GET /api/v1/emi/history/:id', () => {
  test('200 – returns a single calculation', async () => {
    const created = await calculate(validLoan);
    const res = await request(app).get(`${HISTORY}/${created.body.data.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(created.body.data);
  });

  test('404 – unknown id', async () => {
    const res = await request(app).get(`${HISTORY}/3f1c8a52-9d7e-4b8a-9a43-0e6c1b2f7d11`);
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      message: 'Calculation not found',
      error: { code: 'NOT_FOUND' },
    });
  });

  test('400 – invalid id format', async () => {
    const res = await request(app).get(`${HISTORY}/not-a-uuid`);
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('id');
  });
});

describe('GET /api/v1/health', () => {
  test('200 – reports API and database up', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ status: 'ok', api: 'up', database: 'up' });
    expect(new Date(res.body.data.timestamp).toString()).not.toBe('Invalid Date');
    expect(JSON.stringify(res.body)).not.toMatch(/postgres|password|localhost/i);
  });

  test('503 – reports database down without leaking details', async () => {
    jest
      .spyOn(database, 'checkDatabaseConnection')
      .mockRejectedValue(new Error('db host unreachable'));
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body.data).toMatchObject({ status: 'degraded', api: 'up', database: 'down' });
    expect(JSON.stringify(res.body)).not.toMatch(/unreachable/);
  });
});

describe('Cross-cutting behaviour', () => {
  test('404 – unknown route uses the standard error envelope', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, error: { code: 'NOT_FOUND' } });
  });

  test('security headers are set and X-Powered-By is removed', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  test('CORS allows only configured origins', async () => {
    const allowed = await request(app).get('/api/v1/health').set('Origin', 'http://localhost:5173');
    const blocked = await request(app).get('/api/v1/health').set('Origin', 'https://evil.example');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('429 – calculation endpoint is rate limited', async () => {
    const limitedApp = createApp({ rateLimitCalculateMax: 2 });
    const send = () => request(limitedApp).post(CALCULATE).send(validLoan);

    expect((await send()).status).toBe(201);
    expect((await send()).status).toBe(201);
    const third = await send();
    expect(third.status).toBe(429);
    expect(third.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });
});

describe('Database constraints (defence in depth)', () => {
  const row = {
    principal: '1000.00',
    annual_interest_rate: '10',
    tenure_months: 12,
    monthly_emi: '87.92',
    total_interest: '55.04',
    total_payment: '1055.04',
  };

  test('accepts a consistent row', async () => {
    await expect(db('emi_calculations').insert(row)).resolves.toBeDefined();
  });

  test.each([
    ['negative principal', { principal: '-1.00' }, 'chk_principal_range'],
    ['rate above 100%', { annual_interest_rate: '150' }, 'chk_interest_rate_range'],
    ['tenure above 360', { tenure_months: 400 }, 'chk_tenure_range'],
    ['totals that do not add up', { total_payment: '9999.99' }, 'chk_totals_consistent'],
  ])('rejects %s', async (_label, override, constraint) => {
    await expect(db('emi_calculations').insert({ ...row, ...override })).rejects.toMatchObject({
      code: '23514',
      constraint,
    });
  });
});
