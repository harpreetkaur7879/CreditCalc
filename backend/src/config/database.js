'use strict';

const knex = require('knex');
const knexConfig = require('../../knexfile');
const env = require('./env');

const db = knex(knexConfig[env.NODE_ENV]);

async function checkDatabaseConnection() {
  await db.raw('SELECT 1');
}

async function closeDatabase() {
  await db.destroy();
}

module.exports = { db, checkDatabaseConnection, closeDatabase };
