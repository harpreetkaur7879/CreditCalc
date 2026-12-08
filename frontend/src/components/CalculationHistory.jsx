import { formatDateTime, formatINR } from '../utils/currencyFormatter';
import ErrorMessage from './ErrorMessage';
import LoadingSpinner from './LoadingSpinner';

export default function CalculationHistory({ items, pagination, page, isLoading, error, onPageChange, onRetry }) {
  const totalPages = pagination?.totalPages ?? 0;

  return (
    <section className="card history" aria-labelledby="history-title">
      <div className="card__header card__header--row">
        <div>
          <h2 className="card__title" id="history-title">
            Recent calculations
          </h2>
          <p className="card__subtitle">
            Demo history of synthetic examples, shared by everyone using this instance. Do not enter real customer data.
          </p>
        </div>
        {isLoading && <LoadingSpinner size="sm" label="Loading history" />}
      </div>

      {error && <ErrorMessage title="Could not load history" message={error} onRetry={onRetry} />}

      {!error && items.length === 0 && !isLoading && <p className="history__empty">No calculations yet.</p>}

      {items.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col" className="num">Loan amount</th>
                <th scope="col" className="num">Rate</th>
                <th scope="col" className="num">Tenure</th>
                <th scope="col" className="num">Monthly EMI</th>
                <th scope="col" className="num">Total interest</th>
                <th scope="col" className="num">Total payable</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td data-label="Date">{formatDateTime(item.createdAt)}</td>
                  <td data-label="Loan amount" className="num">{formatINR(item.principal)}</td>
                  <td data-label="Rate" className="num">{item.annualInterestRate}%</td>
                  <td data-label="Tenure" className="num">{item.tenureMonths} mo</td>
                  <td data-label="Monthly EMI" className="num strong">{formatINR(item.monthlyEmi)}</td>
                  <td data-label="Total interest" className="num">{formatINR(item.totalInterest)}</td>
                  <td data-label="Total payable" className="num">{formatINR(item.totalPayment)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <nav className="pager" aria-label="History pages">
          <button
            type="button"
            className="button button--ghost button--sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1 || isLoading}
          >
            ← Newer
          </button>
          <span className="pager__status">
            Page {page} of {totalPages} · {pagination.totalItems} total
          </span>
          <button
            type="button"
            className="button button--ghost button--sm"
            onClick={() => onPageChange(page + 1)}
            disabled={!pagination.hasNextPage || isLoading}
          >
            Older →
          </button>
        </nav>
      )}
    </section>
  );
}
