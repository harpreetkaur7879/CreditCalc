'use strict';

const AppError = require('../utils/app-error');

function formatZodIssues(issues) {
  return issues.map((issue) => {
    if (issue.code === 'unrecognized_keys') {
      return {
        field: issue.keys.join(', '),
        message: `Unknown field(s): ${issue.keys.join(', ')}`,
      };
    }
    if (issue.path.length === 0 && issue.code === 'invalid_type') {
      return { field: 'body', message: 'Request body must be a JSON object' };
    }
    return { field: issue.path.join('.') || 'body', message: issue.message };
  });
}

const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(AppError.badRequest('Invalid request', formatZodIssues(result.error.issues)));
    }
    req.validated = { ...req.validated, [source]: result.data };
    return next();
  };

function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return next(
      new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json'),
    );
  }
  return next();
}

module.exports = { validate, requireJson, formatZodIssues };
