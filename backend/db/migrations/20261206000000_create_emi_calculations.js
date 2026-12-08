'use strict';

const { LOAN_LIMITS } = require('../../src/config/loan-limits');

exports.up = async function up(knex) {
  await knex.schema.createTable('emi_calculations', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.decimal('principal', 14, 2).notNullable();
    table.decimal('annual_interest_rate', 7, 4).notNullable();
    table.integer('tenure_months').notNullable();
    table.decimal('monthly_emi', 14, 2).notNullable();
    table.decimal('total_interest', 16, 2).notNullable();
    table.decimal('total_payment', 16, 2).notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  await knex.raw(`
    ALTER TABLE emi_calculations
      ADD CONSTRAINT chk_principal_range
        CHECK (principal > 0 AND principal <= ${LOAN_LIMITS.PRINCIPAL_MAX}),
      ADD CONSTRAINT chk_interest_rate_range
        CHECK (annual_interest_rate >= ${LOAN_LIMITS.INTEREST_RATE_MIN}
               AND annual_interest_rate <= ${LOAN_LIMITS.INTEREST_RATE_MAX}),
      ADD CONSTRAINT chk_tenure_range
        CHECK (tenure_months BETWEEN ${LOAN_LIMITS.TENURE_MONTHS_MIN} AND ${LOAN_LIMITS.TENURE_MONTHS_MAX}),
      ADD CONSTRAINT chk_amounts_non_negative
        CHECK (monthly_emi > 0 AND total_interest >= 0 AND total_payment > 0),
      ADD CONSTRAINT chk_totals_consistent
        CHECK (total_payment = principal + total_interest)
  `);

  await knex.raw(
    'CREATE INDEX idx_emi_calculations_created_at ON emi_calculations (created_at DESC, id DESC)',
  );
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('emi_calculations');
};
