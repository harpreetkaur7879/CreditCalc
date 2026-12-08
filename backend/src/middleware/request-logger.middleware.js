'use strict';

const crypto = require('crypto');
const morgan = require('morgan');
const env = require('../config/env');

function requestId(req, res, next) {
  req.id = crypto.randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
}

morgan.token('id', (req) => req.id);

morgan.token('path', (req) => req.originalUrl.split('?')[0]);

const accessLog = morgan(':id :method :path :status :res[content-length] - :response-time ms', {
  skip: () => env.isTest,
});

module.exports = { requestId, accessLog };
