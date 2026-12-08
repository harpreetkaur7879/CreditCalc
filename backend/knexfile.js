'use strict';

/**
 * Knex configuration for each environment.
 * Used by the application (src/config/database.js) and by the Knex CLI for migrations.
 */
const path = require('path');
const env = require('./src/config/env');

const base = {
  client: 'pg',
  connection: env.DATABASE_URL,
  pool: { min: env.DB_POOL_MIN, max: env.DB_POOL_MAX },
  migrations: {
    directory: path.join(__dirname, 'db', 'migrations'),
    tableName: 'knex_migrations',
  },
};

module.exports = {
  development: base,
  test: { ...base, pool: { min: 0, max: 5 } },
  production: base,
};
