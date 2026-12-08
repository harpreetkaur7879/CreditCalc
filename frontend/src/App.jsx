import { useState } from 'react';
import Header from './components/Header';
import LoanForm from './components/LoanForm';
import ResultsDashboard from './components/ResultsDashboard';
import CalculationHistory from './components/CalculationHistory';
import { useEmiCalculator } from './hooks/useEmiCalculator';
import { useCalculationHistory } from './hooks/useCalculationHistory';
import { DEFAULT_FORM } from './config/loanLimits';

export default function App() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const history = useCalculationHistory();
  const emi = useEmiCalculator({ onSuccess: history.refresh });

  const handleChange = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    emi.clearFieldError(name);
  };

  const handleReset = () => {
    setForm(DEFAULT_FORM);
    emi.reset();
  };

  return (
    <>
      <Header />
      <main className="container main">
        <section className="intro">
          <h1>Plan your loan with confidence</h1>
          <p>
            Calculate your monthly instalment (EMI), total interest and total repayment for any loan amount, interest
            rate and tenure. Every result is calculated and validated by the CreditCalc API.
          </p>
        </section>

        <div className="layout">
          <LoanForm
            values={form}
            fieldErrors={emi.fieldErrors}
            isLoading={emi.isLoading}
            onChange={handleChange}
            onSubmit={() => emi.calculate(form)}
            onReset={handleReset}
          />
          <ResultsDashboard result={emi.result} status={emi.status} error={emi.error} />
        </div>

        <CalculationHistory
          items={history.items}
          pagination={history.pagination}
          page={history.page}
          isLoading={history.isLoading}
          error={history.error}
          onPageChange={history.goToPage}
          onRetry={history.refresh}
        />
      </main>
    </>
  );
}
