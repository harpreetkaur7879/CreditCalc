'use strict';

const { sendError } = require('../utils/response.util');
const AppError = require('../utils/app-error');
const env = require('../config/env');

function errorHandler(err, req, res, next) {

  if (err.type === 'entity.parse.failed') {
    return sendError(res, {
      statusCode: 400,
      code: 'INVALID_JSON',
      message: 'Request body contains invalid JSON',
    });
  }

  if (err.type === 'entity.too.large') {
    return sendError(res, {
      statusCode: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body is too large',
    });
  }

  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details,
    });
  }

  if (!env.isTest) {

    console.error(`[${req.id}] Unhandled error:`, err);
  }

  return sendError(res, {
    statusCode: 500,
    code: 'INTERNAL_SERVER_ERROR',

    message: `An unexpected error occurred. Reference: ${req.id}`,
  });
}

module.exports = errorHandler;
