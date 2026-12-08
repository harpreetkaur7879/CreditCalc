'use strict';

const express = require('express');
const historyController = require('../controllers/history.controller');
const { validate } = require('../middleware/validation.middleware');
const { historyQuerySchema, calculationIdSchema } = require('../validators/emi.validator');

const router = express.Router();

router.get('/', validate(historyQuerySchema, 'query'), historyController.list);
router.get('/:id', validate(calculationIdSchema, 'params'), historyController.getById);

module.exports = router;
