'use strict';

const { calculateEmi, toTenureMonths, exactEmi } = require('../../src/services/emi.calculator');
const { FinDecimal } = require('../../src/utils/money.util');
const AppError = require('../../src/utils/app-error');

function floatEmi(principal, annualRate, months) {
  if (annualRate === 0) return principal / months;
  const r = annualRate / 1200;
  const growth = (1 + r) ** months;
  return (principal * r * growth) / (growth - 1);
}

const calc = (principal, annualInterestRate, tenureMonths) =>
  calculateEmi({ principal, annualInterestRate, tenureMonths });

function expectInternallyConsistent(result) {
  const total = new FinDecimal(result.principal).plus(result.totalInterest);
  expect(total.toFixed(2)).toBe(result.totalPayment);
  expect(new FinDecimal(result.totalInterest).isNegative()).toBe(false);
  for (const key of ['monthlyEmi', 'totalInterest', 'totalPayment']) {
    expect(result[key]).toMatch(/^\d+\.\d{2}$/);
  }
}

describe('calculateEmi – standard reducing-balance formula', () => {
  test('₹5,00,000 at 10.5% for 60 months', () => {
    const result = calc(500000, 10.5, 60);
    expect(result).toEqual({
      principal: '500000.00',
      annualInterestRate: '10.5',
      monthlyInterestRate: '0.00875',
      tenureMonths: 60,
      monthlyEmi: '10746.95',
      totalInterest: '144817.01',
      totalPayment: '644817.01',
    });
    expectInternallyConsistent(result);
  });

  test.each([

    [100000, 12, 12, '8884.88'],
    [1000000, 8.5, 240, '8678.23'],
    [250000, 0.5, 360, '747.97'],
  ])('₹%d at %d%% for %d months → EMI %s', (principal, rate, months, expectedEmi) => {
    const result = calc(principal, rate, months);
    expect(result.monthlyEmi).toBe(expectedEmi);
    expectInternallyConsistent(result);
  });

  test('matches an independent floating-point implementation to within 1 paisa', () => {
    const cases = [
      [500000, 10.5, 60],
      [123456.78, 13.3333, 47],
      [99999999.99, 99.9999, 359],
      [1, 0.0001, 1],
    ];
    for (const [p, r, n] of cases) {
      const result = calc(p, r, n);
      expect(Math.abs(Number(result.monthlyEmi) - floatEmi(p, r, n))).toBeLessThanOrEqual(0.01);
    }
  });
});

describe('calculateEmi – edge cases', () => {
  test('zero interest: EMI = principal / months and total interest is exactly 0', () => {
    const result = calc(120000, 0, 12);
    expect(result.monthlyEmi).toBe('10000.00');
    expect(result.totalInterest).toBe('0.00');
    expect(result.totalPayment).toBe('120000.00');
    expect(result.monthlyInterestRate).toBe('0');
  });

  test('zero interest with a non-terminating division does not lose or invent a paisa', () => {
    const result = calc(100000, 0, 3);
    expect(result.monthlyEmi).toBe('33333.33');
    expect(result.totalPayment).toBe('100000.00');
    expect(result.totalInterest).toBe('0.00');
  });

  test('minimum tenure (1 month): EMI = principal × (1 + R)', () => {
    const result = calc(1000, 12, 1);
    expect(result.monthlyEmi).toBe('1010.00');
    expect(result.totalInterest).toBe('10.00');
  });

  test('maximum tenure (360 months)', () => {
    const result = calc(5000000, 8.75, 360);
    expect(result.tenureMonths).toBe(360);
    expect(Math.abs(Number(result.monthlyEmi) - floatEmi(5000000, 8.75, 360))).toBeLessThan(0.01);
    expectInternallyConsistent(result);
  });

  test('small loan amount (₹1)', () => {
    const result = calc(1, 10, 12);
    expect(result.monthlyEmi).toBe('0.09');
    expectInternallyConsistent(result);
  });

  test('largest permitted loan at the highest rate and tenure stays finite and consistent', () => {
    const result = calc(100000000, 100, 360);
    expect(result.monthlyEmi).toBe('8333333.33');
    expect(result.totalPayment).toBe('3000000000.00');
    expectInternallyConsistent(result);
  });

  test('decimal interest rate (7.35%)', () => {
    const result = calc(750000, 7.35, 84);
    expect(Math.abs(Number(result.monthlyEmi) - floatEmi(750000, 7.35, 84))).toBeLessThan(0.01);
    expectInternallyConsistent(result);
  });
});

describe('calculateEmi – precision and rounding policy', () => {
  test('rounds half up exactly where binary floating point would not', () => {

    const result = calc(1234, 9, 1);
    expect(result.monthlyEmi).toBe('1243.26');

    expect(Math.round(floatEmi(1234, 9, 1) * 100) / 100).toBe(1243.25);
  });

  test('intermediate values are not rounded (EMI keeps full precision before final rounding)', () => {
    const monthlyRate = new FinDecimal(10.5).dividedBy(1200);
    const exact = exactEmi(500000, monthlyRate, 60);
    expect(exact.decimalPlaces()).toBeGreaterThan(10);
    expect(exact.toDecimalPlaces(2).toFixed(2)).toBe('10746.95');
  });

  test('handles amounts like 0.1 + 0.2 without floating-point drift', () => {
    const result = calc(0.3, 0, 3);
    expect(result.monthlyEmi).toBe('0.10');
    expect(result.totalPayment).toBe('0.30');
  });

  test('is deterministic', () => {
    expect(calc(654321.09, 11.11, 77)).toEqual(calc(654321.09, 11.11, 77));
  });
});

describe('calculateEmi – defensive validation', () => {
  test.each([
    ['negative principal', -1, 10, 12],
    ['zero principal', 0, 10, 12],
    ['principal above ₹10 crore', 100000000.01, 10, 12],
    ['negative interest rate', 100000, -0.5, 12],
    ['interest rate above 100%', 100000, 100.01, 12],
    ['zero tenure', 100000, 10, 0],
    ['tenure above 360 months', 100000, 10, 361],
    ['fractional tenure', 100000, 10, 12.5],
    ['NaN principal', NaN, 10, 12],
    ['Infinity principal', Infinity, 10, 12],
    ['Infinity rate', 100000, Infinity, 12],
    ['string principal', '100000', 10, 12],
    ['null rate', 100000, null, 12],
    ['undefined tenure', 100000, 10, undefined],
  ])('rejects %s', (_label, principal, rate, months) => {
    expect(() => calc(principal, rate, months)).toThrow(AppError);
  });
});

describe('toTenureMonths', () => {
  test('converts years to months', () => {
    expect(toTenureMonths(5, 'YEARS')).toBe(60);
  });

  test('keeps months as months', () => {
    expect(toTenureMonths(18, 'MONTHS')).toBe(18);
  });

  test.each(['DAYS', 'years', '', undefined, null])('rejects invalid unit %p', (unit) => {
    expect(() => toTenureMonths(5, unit)).toThrow(/tenureUnit/);
  });

  test.each([0, -1, 1.5, NaN, Infinity])('rejects invalid tenure %p', (tenure) => {
    expect(() => toTenureMonths(tenure, 'MONTHS')).toThrow(AppError);
  });
});
