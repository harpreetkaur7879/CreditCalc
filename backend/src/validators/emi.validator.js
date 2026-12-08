'use strict';

const { z } = require('zod');
const { LOAN_LIMITS, TENURE_UNITS, PAGINATION } = require('../config/loan-limits');
const { decimalPlaces } = require('../utils/money.util');

const requiredNumber = (field) =>
  z.number({
    error: (issue) => {
      if (issue.input === undefined) return `${field} is required`;
      if (typeof issue.input === 'number') return `${field} must be a finite number`;
      return `${field} must be a number`;
    },
  });

const maxDecimals = (places) => (value) => decimalPlaces(value) <= places;

const calculateEmiSchema = z
  .strictObject({
    principal: requiredNumber('principal')
      .gt(LOAN_LIMITS.PRINCIPAL_MIN_EXCLUSIVE, { message: 'principal must be greater than 0' })
      .max(LOAN_LIMITS.PRINCIPAL_MAX, {
        message: `principal must not exceed ${LOAN_LIMITS.PRINCIPAL_MAX} (₹10 crore)`,
      })
      .refine(maxDecimals(LOAN_LIMITS.PRINCIPAL_MAX_DECIMALS), {
        message: `principal can have at most ${LOAN_LIMITS.PRINCIPAL_MAX_DECIMALS} decimal places`,
      }),

    annualInterestRate: requiredNumber('annualInterestRate')
      .min(LOAN_LIMITS.INTEREST_RATE_MIN, { message: 'annualInterestRate cannot be negative' })
      .max(LOAN_LIMITS.INTEREST_RATE_MAX, {
        message: `annualInterestRate must not exceed ${LOAN_LIMITS.INTEREST_RATE_MAX}%`,
      })
      .refine(maxDecimals(LOAN_LIMITS.INTEREST_RATE_MAX_DECIMALS), {
        message: `annualInterestRate can have at most ${LOAN_LIMITS.INTEREST_RATE_MAX_DECIMALS} decimal places`,
      }),

    tenure: requiredNumber('tenure')
      .int({ message: 'tenure must be a whole number' })
      .positive({ message: 'tenure must be greater than 0' }),

    tenureUnit: z.enum([TENURE_UNITS.MONTHS, TENURE_UNITS.YEARS], {
      error: 'tenureUnit must be either MONTHS or YEARS',
    }),
  })
  .superRefine((input, ctx) => {

    const months = input.tenureUnit === TENURE_UNITS.YEARS ? input.tenure * 12 : input.tenure;
    if (months > LOAN_LIMITS.TENURE_MONTHS_MAX) {
      ctx.addIssue({
        code: 'custom',
        path: ['tenure'],
        message: `tenure must not exceed ${LOAN_LIMITS.TENURE_MONTHS_MAX} months (${
          LOAN_LIMITS.TENURE_MONTHS_MAX / 12
        } years)`,
      });
    }
  });

const historyQuerySchema = z.strictObject({
  page: z.coerce
    .number({ error: 'page must be a number' })
    .int({ message: 'page must be a whole number' })
    .min(1, { message: 'page must be at least 1' })
    .max(100_000, { message: 'page is too large' })
    .default(PAGINATION.DEFAULT_PAGE),
  limit: z.coerce
    .number({ error: 'limit must be a number' })
    .int({ message: 'limit must be a whole number' })
    .min(1, { message: 'limit must be at least 1' })
    .max(PAGINATION.MAX_LIMIT, { message: `limit must not exceed ${PAGINATION.MAX_LIMIT}` })
    .default(PAGINATION.DEFAULT_LIMIT),
});

const calculationIdSchema = z.strictObject({
  id: z.uuid({ message: 'id must be a valid UUID' }),
});

module.exports = { calculateEmiSchema, historyQuerySchema, calculationIdSchema };
