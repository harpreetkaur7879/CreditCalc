'use strict';

const env = require('./config/env');
const { createApp } = require('./app');
const { checkDatabaseConnection, closeDatabase } = require('./config/database');

async function start() {
  try {
    await checkDatabaseConnection();
  } catch (error) {
    console.error(
      'Could not connect to PostgreSQL. Check DATABASE_URL and that the database is running.',
    );
    console.error(error.message);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`CreditCalc API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down…`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start();
