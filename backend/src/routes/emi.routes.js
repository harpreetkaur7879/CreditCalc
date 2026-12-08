'use strict';

const express = require('express');
const emiController = require('../controllers/emi.controller');
const { validate, requireJson } = require('../middleware/validation.middleware');
const { calculateEmiSchema } = require('../validators/emi.validator');

function buildEmiRouter({ calculateLimiter }) {
  const router = express.Router();

  router.post(
    '/calculate',
    calculateLimiter,
    requireJson,
    validate(calculateEmiSchema, 'body'),
    emiController.calculate,
  );

  return router;
}

module.exports = buildEmiRouter;
