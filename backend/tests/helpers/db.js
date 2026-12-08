'use strict';

const { db } = require('../../src/config/database');

async function resetDatabase() {
  await db.raw('TRUNCATE TABLE emi_calculations');
}

async function closeDatabase() {
  await db.destroy();
}

module.exports = { db, resetDatabase, closeDatabase };
