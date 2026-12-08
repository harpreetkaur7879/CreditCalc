export const LOAN_LIMITS = Object.freeze({
  PRINCIPAL_MAX: 100_000_000,
  INTEREST_RATE_MIN: 0,
  INTEREST_RATE_MAX: 100,
  TENURE_MONTHS_MIN: 1,
  TENURE_MONTHS_MAX: 360,
});

export const TENURE_UNITS = Object.freeze({ MONTHS: 'MONTHS', YEARS: 'YEARS' });

export const DEFAULT_FORM = Object.freeze({
  principal: '500000',
  annualInterestRate: '10.5',
  tenure: '5',
  tenureUnit: TENURE_UNITS.YEARS,
});
