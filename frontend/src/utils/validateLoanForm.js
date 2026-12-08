import { LOAN_LIMITS, TENURE_UNITS } from '../config/loanLimits';

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';
const decimals = (value) => (String(value).split('.')[1] || '').length;

export function validateLoanForm(form) {
  const errors = {};
  const principal = Number(form.principal);
  const rate = Number(form.annualInterestRate);
  const tenure = Number(form.tenure);

  if (isBlank(form.principal)) errors.principal = 'Enter the loan amount.';
  else if (!Number.isFinite(principal)) errors.principal = 'Loan amount must be a number.';
  else if (principal <= 0) errors.principal = 'Loan amount must be greater than ₹0.';
  else if (principal > LOAN_LIMITS.PRINCIPAL_MAX) errors.principal = 'Loan amount cannot exceed ₹10 crore.';
  else if (decimals(form.principal) > 2) errors.principal = 'Use at most 2 decimal places (paise).';

  if (isBlank(form.annualInterestRate)) errors.annualInterestRate = 'Enter the interest rate.';
  else if (!Number.isFinite(rate)) errors.annualInterestRate = 'Interest rate must be a number.';
  else if (rate < LOAN_LIMITS.INTEREST_RATE_MIN) errors.annualInterestRate = 'Interest rate cannot be negative.';
  else if (rate > LOAN_LIMITS.INTEREST_RATE_MAX) errors.annualInterestRate = 'Interest rate cannot exceed 100%.';
  else if (decimals(form.annualInterestRate) > 4) errors.annualInterestRate = 'Use at most 4 decimal places.';

  const unitIsValid = Object.values(TENURE_UNITS).includes(form.tenureUnit);
  if (!unitIsValid) errors.tenureUnit = 'Choose months or years.';

  if (isBlank(form.tenure)) errors.tenure = 'Enter the loan tenure.';
  else if (!Number.isInteger(tenure) || tenure <= 0) errors.tenure = 'Tenure must be a whole number above 0.';
  else if (unitIsValid) {
    const months = form.tenureUnit === TENURE_UNITS.YEARS ? tenure * 12 : tenure;
    if (months > LOAN_LIMITS.TENURE_MONTHS_MAX) errors.tenure = 'Tenure cannot exceed 30 years (360 months).';
  }

  if (Object.keys(errors).length > 0) return { errors, payload: null };

  return {
    errors,
    payload: { principal, annualInterestRate: rate, tenure, tenureUnit: form.tenureUnit },
  };
}
