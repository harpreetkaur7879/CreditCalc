'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const env = require('./config/env');
const buildEmiRouter = require('./routes/emi.routes');
const historyRoutes = require('./routes/history.routes');
const healthRoutes = require('./routes/health.routes');
const { buildLimiter } = require('./middleware/rate-limit.middleware');
const { requestId, accessLog } = require('./middleware/request-logger.middleware');
const notFound = require('./middleware/not-found.middleware');
const errorHandler = require('./middleware/error.middleware');

function createApp(overrides = {}) {
  const config = {
    corsOrigins: env.CORS_ORIGINS,
    rateLimitWindowMs: env.RATE_LIMIT_WINDOW_MS,
    rateLimitCalculateMax: env.RATE_LIMIT_CALCULATE_MAX,
    rateLimitGlobalMax: env.RATE_LIMIT_GLOBAL_MAX,
    ...overrides,
  };

  const app = express();

  app.set('trust proxy', env.TRUST_PROXY);
  app.disable('x-powered-by');

  app.use(requestId);
  app.use(accessLog);
  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigins,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
      exposedHeaders: ['X-Request-Id'],
    }),
  );
  app.use(express.json({ limit: '10kb', strict: true }));

  const globalLimiter = buildLimiter({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitGlobalMax,
  });
  const calculateLimiter = buildLimiter({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitCalculateMax,
  });

  const api = express.Router();
  api.use('/health', healthRoutes);
  api.use('/emi/history', historyRoutes);
  api.use('/emi', buildEmiRouter({ calculateLimiter }));

  app.use('/api/v1', globalLimiter, api);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
