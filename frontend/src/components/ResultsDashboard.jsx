import { formatINR, formatTenure } from '../utils/currencyFormatter';
import ResultCard from './ResultCard';
import ErrorMessage from './ErrorMessage';
import LoadingSpinner from './LoadingSpinner';

function EmptyState() {
  return (
    <div className="empty">
      <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
        <rect x="6" y="8" width="36" height="32" rx="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M14 30l7-7 5 5 8-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <p className="empty__title">Your EMI breakdown will appear here</p>
      <p className="empty__body">Enter the loan amount, interest rate and tenure, then select Calculate EMI.</p>
    </div>
  );
}

export default function ResultsDashboard({ result, status, error }) {
  return (
    <section className="card results" aria-labelledby="results-title" aria-live="polite">
      <div className="card__header">
        <h2 className="card__title" id="results-title">
          EMI breakdown
        </h2>
        <p className="card__subtitle">Calculated on the server using the reducing-balance method.</p>
      </div>

      {status === 'loading' && (
        <div className="results__loading">
          <LoadingSpinner label="Calculating EMI" /> <span>Calculating…</span>
        </div>
      )}

      {status === 'error' && error && <ErrorMessage title="Could not calculate EMI" message={error} />}

      {status !== 'loading' && !result && !error && <EmptyState />}

      {status !== 'loading' && result && (
        <>
          <div className="emi-hero">
            <p className="emi-hero__label">Monthly EMI</p>
            <p className="emi-hero__value">{formatINR(result.monthlyEmi)}</p>
            <p className="emi-hero__meta">
              for {formatTenure(result.tenureMonths)} at {result.annualInterestRate}% p.a.
            </p>
          </div>

          <SplitBar principal={result.principal} interest={result.totalInterest} />

          <div className="result-grid">
            <ResultCard label="Principal amount" value={formatINR(result.principal)} tone="principal" />
            <ResultCard label="Total interest payable" value={formatINR(result.totalInterest)} tone="interest" />
            <ResultCard label="Total amount payable" value={formatINR(result.totalPayment)} tone="total" />
            <ResultCard label="Loan tenure" value={`${result.tenureMonths} months`} />
            <ResultCard label="Annual interest rate" value={`${result.annualInterestRate}%`} />
            <ResultCard label="Monthly interest rate" value={`${(result.monthlyInterestRate * 100).toFixed(4)}%`} />
          </div>

          <p className="results__footnote">
            Amounts are rounded to the nearest paisa. Total amount payable = principal + total interest.
            Lenders usually adjust the final instalment by a few paise for rounding.
          </p>
        </>
      )}
    </section>
  );
}

function SplitBar({ principal, interest }) {
  const total = principal + interest;
  const principalShare = total > 0 ? (principal / total) * 100 : 100;
  return (
    <div className="split">
      <div className="split__bar" role="img" aria-label={`Principal ${principalShare.toFixed(1)}%, interest ${(100 - principalShare).toFixed(1)}%`}>
        <span className="split__principal" style={{ width: `${principalShare}%` }} />
        <span className="split__interest" style={{ width: `${100 - principalShare}%` }} />
      </div>
      <div className="split__legend">
        <span>
          <i className="dot dot--principal" /> Principal {principalShare.toFixed(1)}%
        </span>
        <span>
          <i className="dot dot--interest" /> Interest {(100 - principalShare).toFixed(1)}%
        </span>
      </div>
    </div>
  );
}
