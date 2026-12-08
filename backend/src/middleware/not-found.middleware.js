'use strict';

const AppError = require('../utils/app-error');

function notFound(req, res, next) {
  next(AppError.notFound(`Route ${req.method} ${req.path} not found`));
}

module.exports = notFound;
