'use strict';

const database = require('../config/database');
const asyncHandler = require('../utils/async-handler');

const DB_TIMEOUT_MS = 2000;

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

const health = asyncHandler(async (req, res) => {
  let databaseStatus = 'up';
  try {
    await withTimeout(database.checkDatabaseConnection(), DB_TIMEOUT_MS);
  } catch {
    databaseStatus = 'down';
  }

  const healthy = databaseStatus === 'up';
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    message: healthy ? 'Service is healthy' : 'Service is degraded',
    data: {
      status: healthy ? 'ok' : 'degraded',
      api: 'up',
      database: databaseStatus,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

module.exports = { health };
