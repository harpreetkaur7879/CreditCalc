'use strict';

const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/response.util');

function buildLimiter({ windowMs, max }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) =>
      sendError(res, {
        statusCode: 429,
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
      }),
  });
}

module.exports = { buildLimiter };
