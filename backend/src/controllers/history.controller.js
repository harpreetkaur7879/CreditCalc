'use strict';

const historyService = require('../services/history.service');
const { sendSuccess } = require('../utils/response.util');
const asyncHandler = require('../utils/async-handler');

const list = asyncHandler(async (req, res) => {
  const result = await historyService.listCalculations(req.validated.query);
  sendSuccess(res, { message: 'Calculation history retrieved successfully', data: result });
});

const getById = asyncHandler(async (req, res) => {
  const calculation = await historyService.getCalculationById(req.validated.params.id);
  sendSuccess(res, { message: 'Calculation retrieved successfully', data: calculation });
});

module.exports = { list, getById };
