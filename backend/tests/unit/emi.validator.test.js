'use strict';

const {
  calculateEmiSchema,
  historyQuerySchema,
  calculationIdSchema,
} = require('../../src/validators/emi.validator');

const valid = { principal: 500000, annualInterestRate: 10.5, tenure: 5, tenureUnit: 'YEARS' };

const messagesFor = (input) => {
  const result = calculateEmiSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('calculateEmiSchema', () => {
  test('accepts a valid request', () => {
    expect(calculateEmiSchema.parse(valid)).toEqual(valid);
  });

  test('accepts boundary values', () => {
    expect(
      messagesFor({ principal: 0.01, annualInterestRate: 0, tenure: 1, tenureUnit: 'MONTHS' }),
    ).toEqual([]);
    expect(
      messagesFor({
        principal: 100000000,
        annualInterestRate: 100,
        tenure: 30,
        tenureUnit: 'YEARS',
      }),
    ).toEqual([]);
    expect(messagesFor({ ...valid, tenure: 360, tenureUnit: 'MONTHS' })).toEqual([]);
  });

  test.each([
    [{ ...valid, principal: undefined }, 'principal is required'],
    [{ ...valid, principal: -100 }, 'principal must be greater than 0'],
    [{ ...valid, principal: 0 }, 'principal must be greater than 0'],
    [{ ...valid, principal: 100000001 }, 'principal must not exceed'],
    [{ ...valid, principal: '500000' }, 'principal must be a number'],
    [{ ...valid, principal: null }, 'principal must be a number'],
    [{ ...valid, principal: 100.123 }, 'at most 2 decimal places'],
    [{ ...valid, annualInterestRate: -1 }, 'annualInterestRate cannot be negative'],
    [{ ...valid, annualInterestRate: 100.5 }, 'must not exceed 100%'],
    [{ ...valid, annualInterestRate: 10.12345 }, 'at most 4 decimal places'],
    [{ ...valid, tenure: 0 }, 'tenure must be greater than 0'],
    [{ ...valid, tenure: 2.5 }, 'tenure must be a whole number'],
    [{ ...valid, tenure: 31, tenureUnit: 'YEARS' }, 'must not exceed 360 months'],
    [{ ...valid, tenure: 361, tenureUnit: 'MONTHS' }, 'must not exceed 360 months'],
    [{ ...valid, tenureUnit: 'DAYS' }, 'tenureUnit must be either MONTHS or YEARS'],
    [{ ...valid, tenureUnit: 'years' }, 'tenureUnit must be either MONTHS or YEARS'],
    [{ ...valid, principal: Infinity }, 'principal must be a finite number'],
    [{ ...valid, principal: NaN }, 'principal must be a finite number'],
  ])('rejects %p', (input, expected) => {
    expect(messagesFor(input).join(' | ')).toContain(expected);
  });

  test('rejects unknown fields (mass-assignment protection)', () => {
    expect(messagesFor({ ...valid, monthlyEmi: 1, id: 'x' }).join()).toMatch(/Unrecognized key/);
  });

  test('rejects non-object bodies', () => {
    expect(calculateEmiSchema.safeParse([valid]).success).toBe(false);
    expect(calculateEmiSchema.safeParse('text').success).toBe(false);
  });
});

describe('historyQuerySchema', () => {
  test('applies defaults', () => {
    expect(historyQuerySchema.parse({})).toEqual({ page: 1, limit: 10 });
  });

  test('coerces query-string numbers', () => {
    expect(historyQuerySchema.parse({ page: '2', limit: '25' })).toEqual({ page: 2, limit: 25 });
  });

  test.each([
    { limit: '51' },
    { limit: '0' },
    { page: '0' },
    { page: 'abc' },
    { page: '1.5' },
    { sort: 'x' },
  ])('rejects %p', (query) => {
    expect(historyQuerySchema.safeParse(query).success).toBe(false);
  });
});

describe('calculationIdSchema', () => {
  test('accepts a UUID', () => {
    expect(
      calculationIdSchema.safeParse({ id: '3f1c8a52-9d7e-4b8a-9a43-0e6c1b2f7d11' }).success,
    ).toBe(true);
  });

  test.each(['123', "1' OR '1'='1", ''])('rejects %p', (id) => {
    expect(calculationIdSchema.safeParse({ id }).success).toBe(false);
  });
});
