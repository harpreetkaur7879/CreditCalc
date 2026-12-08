'use strict';

jest.mock('../../src/repositories/emi.repository');

const emiRepository = require('../../src/repositories/emi.repository');
const emiService = require('../../src/services/emi.service');

describe('emiService.calculateAndSave', () => {
  beforeEach(() => {
    emiRepository.create.mockImplementation(async (record) => ({
      id: '3f1c8a52-9d7e-4b8a-9a43-0e6c1b2f7d11',
      principal: record.principal,
      annual_interest_rate: record.annualInterestRate,
      tenure_months: record.tenureMonths,
      monthly_emi: record.monthlyEmi,
      total_interest: record.totalInterest,
      total_payment: record.totalPayment,
      created_at: new Date('2026-12-06T10:00:00Z'),
    }));
  });

  afterEach(() => jest.resetAllMocks());

  test('converts years to months, persists decimal strings and returns numbers', async () => {
    const result = await emiService.calculateAndSave({
      principal: 500000,
      annualInterestRate: 10.5,
      tenure: 5,
      tenureUnit: 'YEARS',
    });

    expect(emiRepository.create).toHaveBeenCalledTimes(1);
    expect(emiRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        principal: '500000.00',
        tenureMonths: 60,
        monthlyEmi: '10746.95',
        totalInterest: '144817.01',
        totalPayment: '644817.01',
      }),
    );
    expect(result).toEqual({
      id: '3f1c8a52-9d7e-4b8a-9a43-0e6c1b2f7d11',
      principal: 500000,
      annualInterestRate: 10.5,
      monthlyInterestRate: 0.00875,
      tenureMonths: 60,
      monthlyEmi: 10746.95,
      totalInterest: 144817.01,
      totalPayment: 644817.01,
      createdAt: '2026-12-06T10:00:00.000Z',
    });
  });

  test('does not persist anything when the input is invalid', async () => {
    await expect(
      emiService.calculateAndSave({
        principal: -1,
        annualInterestRate: 10,
        tenure: 1,
        tenureUnit: 'MONTHS',
      }),
    ).rejects.toThrow('principal');
    expect(emiRepository.create).not.toHaveBeenCalled();
  });
});
