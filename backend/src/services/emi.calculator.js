'use strict';

const { LOAN_LIMITS, TENURE_UNITS } = require('../config/loan-limits');
const { FinDecimal, roundMoney } = require('../utils/money.util');
const AppError = require('../utils/app-error');

const MONTHS_PER_YEAR = 12;

function assertFiniteNumber(value, field) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw AppError.badRequest(`${field} must be a finite number`);
  }
}

function toTenureMonths(tenure, tenureUnit) {
  assertFiniteNumber(tenure, 'tenure');
  if (!Number.isInteger(tenure) || tenure <= 0) {
    throw AppError.badRequest('tenure must be a positive whole number');
  }
  if (tenureUnit === TENURE_UNITS.MONTHS) return tenure;
  if (tenureUnit === TENURE_UNITS.YEARS) return tenure * MONTHS_PER_YEAR;
  throw AppError.badRequest(`tenureUnit must be one of ${Object.values(TENURE_UNITS).join(', ')}`);
}

function assertValidLoan({ principal, annualInterestRate, tenureMonths }) {
  assertFiniteNumber(principal, 'principal');
  assertFiniteNumber(annualInterestRate, 'annualInterestRate');
  assertFiniteNumber(tenureMonths, 'tenureMonths');

  if (principal <= LOAN_LIMITS.PRINCIPAL_MIN_EXCLUSIVE || principal > LOAN_LIMITS.PRINCIPAL_MAX) {
    throw AppError.badRequest(
      `principal must be greater than ${LOAN_LIMITS.PRINCIPAL_MIN_EXCLUSIVE} and at most ${LOAN_LIMITS.PRINCIPAL_MAX}`,
    );
  }
  if (
    annualInterestRate < LOAN_LIMITS.INTEREST_RATE_MIN ||
    annualInterestRate > LOAN_LIMITS.INTEREST_RATE_MAX
  ) {
    throw AppError.badRequest(
      `annualInterestRate must be between ${LOAN_LIMITS.INTEREST_RATE_MIN} and ${LOAN_LIMITS.INTEREST_RATE_MAX}`,
    );
  }
  if (
    !Number.isInteger(tenureMonths) ||
    tenureMonths < LOAN_LIMITS.TENURE_MONTHS_MIN ||
    tenureMonths > LOAN_LIMITS.TENURE_MONTHS_MAX
  ) {
    throw AppError.badRequest(
      `tenureMonths must be a whole number between ${LOAN_LIMITS.TENURE_MONTHS_MIN} and ${LOAN_LIMITS.TENURE_MONTHS_MAX}`,
    );
  }
}

function exactEmi(principal, monthlyRate, tenureMonths) {
  const P = new FinDecimal(principal);
  const N = tenureMonths;

  if (monthlyRate.isZero()) {
    return P.dividedBy(N);
  }

  const growth = monthlyRate.plus(1).pow(N);
  return P.times(monthlyRate).times(growth).dividedBy(growth.minus(1));
}

function calculateEmi(loan) {
  assertValidLoan(loan);
  const { principal, annualInterestRate, tenureMonths } = loan;

  const monthlyRate = new FinDecimal(annualInterestRate).dividedBy(MONTHS_PER_YEAR).dividedBy(100);
  const emi = exactEmi(principal, monthlyRate, tenureMonths);

  const principalMoney = roundMoney(principal);
  const totalPayment = roundMoney(emi.times(tenureMonths));
  const totalInterest = totalPayment.minus(principalMoney);

  return {
    principal: principalMoney.toFixed(2),
    annualInterestRate: new FinDecimal(annualInterestRate).toString(),
    monthlyInterestRate: monthlyRate.toSignificantDigits(12).toString(),
    tenureMonths,
    monthlyEmi: roundMoney(emi).toFixed(2),
    totalInterest: totalInterest.toFixed(2),
    totalPayment: totalPayment.toFixed(2),
  };
}

module.exports = { calculateEmi, toTenureMonths, exactEmi, MONTHS_PER_YEAR };
