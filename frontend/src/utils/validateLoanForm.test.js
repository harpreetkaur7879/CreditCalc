import { describe, expect, test } from 'vitest';
import { validateLoanForm } from './validateLoanForm';
import { formatINR, formatTenure, amountInWords } from './currencyFormatter';

const valid = { principal: '500000', annualInterestRate: '10.5', tenure: '5', tenureUnit: 'YEARS' };

describe('validateLoanForm', () => {
  test('returns a typed payload for valid input', () => {
    expect(validateLoanForm(valid)).toEqual({
      errors: {},
      payload: { principal: 500000, annualInterestRate: 10.5, tenure: 5, tenureUnit: 'YEARS' },
    });
  });

  test.each([
    [{ principal: '' }, 'principal'],
    [{ principal: '-1' }, 'principal'],
    [{ principal: '100000001' }, 'principal'],
    [{ annualInterestRate: '-0.1' }, 'annualInterestRate'],
    [{ annualInterestRate: '101' }, 'annualInterestRate'],
    [{ tenure: '0' }, 'tenure'],
    [{ tenure: '2.5' }, 'tenure'],
    [{ tenure: '31' }, 'tenure'],
    [{ tenureUnit: 'DAYS' }, 'tenureUnit'],
  ])('flags %p', (override, field) => {
    const { errors, payload } = validateLoanForm({ ...valid, ...override });
    expect(payload).toBeNull();
    expect(errors[field]).toBeTruthy();
  });
});

describe('currency formatting', () => {
  test('uses Indian digit grouping', () => {
    expect(formatINR(500000)).toBe('₹5,00,000.00');
    expect(formatINR(12345678.9)).toBe('₹1,23,45,678.90');
  });

  test('handles non-numeric values safely', () => {
    expect(formatINR(undefined)).toBe('—');
  });

  test('describes tenure and amounts', () => {
    expect(formatTenure(60)).toBe('5 years (60 months)');
    expect(formatTenure(13)).toBe('1 year 1 month (13 months)');
    expect(amountInWords(2500000)).toBe('25 lakh');
    expect(amountInWords(25000000)).toBe('2.5 crore');
  });
});
