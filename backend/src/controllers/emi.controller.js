'use strict';

const emiService = require('../services/emi.service');
const { sendSuccess } = require('../utils/response.util');
const asyncHandler = require('../utils/async-handler');

const calculate = asyncHandler(async (req, res) => {
  const calculation = await emiService.calculateAndSave(req.validated.body);
  sendSuccess(res, { statusCode: 201, message: 'EMI calculated successfully', data: calculation });
});

module.exports = { calculate };
