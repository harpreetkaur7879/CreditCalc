'use strict';

const { FinDecimal, toNumber } = require('../utils/money.util');

function toCalculationDto(row, extra = {}) {
  const monthlyInterestRate =
    extra.monthlyInterestRate ??
    new FinDecimal(row.annual_interest_rate).dividedBy(1200).toSignificantDigits(12).toString();

  return {
    id: row.id,
    principal: toNumber(row.principal),
    annualInterestRate: toNumber(row.annual_interest_rate),
    monthlyInterestRate: toNumber(monthlyInterestRate),
    tenureMonths: Number(row.tenure_months),
    monthlyEmi: toNumber(row.monthly_emi),
    totalInterest: toNumber(row.total_interest),
    totalPayment: toNumber(row.total_payment),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

module.exports = { toCalculationDto };
