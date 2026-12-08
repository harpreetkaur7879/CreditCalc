'use strict';

module.exports = async function globalSetup() {
  process.env.NODE_ENV = 'test';
  const env = require('../../src/config/env');

  const dbName = new URL(env.DATABASE_URL).pathname.replace('/', '');
  if (!dbName.includes('test')) {
    throw new Error(
      `Refusing to run tests against "${dbName}". Use a database whose name contains "test".`,
    );
  }

  const knex = require('knex');
  const config = require('../../knexfile').test;
  const db = knex(config);
  try {
    await db.migrate.latest();
  } finally {
    await db.destroy();
  }
};
