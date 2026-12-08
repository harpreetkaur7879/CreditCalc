'use strict';

const emiRepository = require('../repositories/emi.repository');
const { calculateEmi, toTenureMonths } = require('./emi.calculator');
const { toCalculationDto } = require('./calculation.mapper');

async function calculateAndSave({ principal, annualInterestRate, tenure, tenureUnit }) {
  const tenureMonths = toTenureMonths(tenure, tenureUnit);
  const result = calculateEmi({ principal, annualInterestRate, tenureMonths });

  const saved = await emiRepository.create(result);

  return toCalculationDto(saved, { monthlyInterestRate: result.monthlyInterestRate });
}

module.exports = { calculateAndSave };
