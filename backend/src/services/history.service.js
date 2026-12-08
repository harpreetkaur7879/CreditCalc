'use strict';

const emiRepository = require('../repositories/emi.repository');
const { toCalculationDto } = require('./calculation.mapper');
const AppError = require('../utils/app-error');

async function listCalculations({ page, limit }) {
  const offset = (page - 1) * limit;
  const { rows, total } = await emiRepository.findPage({ limit, offset });

  return {
    items: rows.map((row) => toCalculationDto(row)),
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: offset + rows.length < total,
    },
  };
}

async function getCalculationById(id) {
  const row = await emiRepository.findById(id);
  if (!row) {
    throw AppError.notFound('Calculation not found');
  }
  return toCalculationDto(row);
}

module.exports = { listCalculations, getCalculationById };
