'use strict';

const Decimal = require('decimal.js');

const FinDecimal = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

const MONEY_DECIMALS = 2;

function roundMoney(value) {
  return new FinDecimal(value).toDecimalPlaces(MONEY_DECIMALS, FinDecimal.ROUND_HALF_UP);
}

function toNumber(value) {
  return new FinDecimal(value).toNumber();
}

function decimalPlaces(value) {
  return new FinDecimal(String(value)).decimalPlaces();
}

module.exports = { FinDecimal, roundMoney, toNumber, decimalPlaces, MONEY_DECIMALS };
