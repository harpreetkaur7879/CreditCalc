'use strict';

const { db } = require('../config/database');

const TABLE = 'emi_calculations';

const PUBLIC_COLUMNS = [
  'id',
  'principal',
  'annual_interest_rate',
  'tenure_months',
  'monthly_emi',
  'total_interest',
  'total_payment',
  'created_at',
];

async function create(record) {
  const [row] = await db(TABLE)
    .insert({
      principal: record.principal,
      annual_interest_rate: record.annualInterestRate,
      tenure_months: record.tenureMonths,
      monthly_emi: record.monthlyEmi,
      total_interest: record.totalInterest,
      total_payment: record.totalPayment,
    })
    .returning(PUBLIC_COLUMNS);
  return row;
}

async function findById(id) {
  const row = await db(TABLE).select(PUBLIC_COLUMNS).where({ id }).first();
  return row || null;
}

async function findPage({ limit, offset }) {
  return db.transaction(
    async (trx) => {
      const rows = await trx(TABLE)
        .select(PUBLIC_COLUMNS)
        .orderBy([
          { column: 'created_at', order: 'desc' },
          { column: 'id', order: 'desc' },
        ])
        .limit(limit)
        .offset(offset);

      const [{ count }] = await trx(TABLE).count({ count: '*' });
      return { rows, total: Number(count) };
    },
    { isolationLevel: 'repeatable read', readOnly: true },
  );
}

module.exports = { create, findById, findPage };
