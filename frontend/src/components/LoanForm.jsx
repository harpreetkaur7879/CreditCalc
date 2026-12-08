import { TENURE_UNITS } from '../config/loanLimits';
import { amountInWords, formatINRWhole } from '../utils/currencyFormatter';
import LoadingSpinner from './LoadingSpinner';

function Field({ id, label, error, hint, prefix, suffix, children }) {
  return (
    <div className={`field ${error ? 'field--invalid' : ''}`}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">
        {prefix && <span className="field__affix field__affix--prefix">{prefix}</span>}
        {children}
        {suffix && <span className="field__affix field__affix--suffix">{suffix}</span>}
      </div>
      {error ? (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      ) : (
        hint && <p className="field__hint">{hint}</p>
      )}
    </div>
  );
}

export default function LoanForm({ values, fieldErrors, isLoading, onChange, onSubmit, onReset }) {
  const handleChange = (event) => onChange(event.target.name, event.target.value);
  const describedBy = (name) => (fieldErrors[name] ? `${name}-error` : undefined);

  const principalNumber = Number(values.principal);
  const principalHint =
    values.principal && Number.isFinite(principalNumber) && principalNumber > 0
      ? `${formatINRWhole(principalNumber)}${amountInWords(principalNumber) ? ` · ${amountInWords(principalNumber)}` : ''}`
      : 'Up to ₹10 crore';

  return (
    <form
      className="card form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="card__header">
        <h2 className="card__title">Loan details</h2>
        <p className="card__subtitle">Enter the loan terms to calculate your monthly instalment.</p>
      </div>

      <Field id="principal" label="Loan amount" prefix="₹" error={fieldErrors.principal} hint={principalHint}>
        <input
          id="principal"
          name="principal"
          type="number"
          inputMode="decimal"
          min="1"
          step="any"
          value={values.principal}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.principal)}
          aria-describedby={describedBy('principal')}
          autoComplete="off"
        />
      </Field>

      <Field
        id="annualInterestRate"
        label="Annual interest rate"
        suffix="% p.a."
        error={fieldErrors.annualInterestRate}
        hint="0% to 100% per annum"
      >
        <input
          id="annualInterestRate"
          name="annualInterestRate"
          type="number"
          inputMode="decimal"
          min="0"
          max="100"
          step="any"
          value={values.annualInterestRate}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.annualInterestRate)}
          aria-describedby={describedBy('annualInterestRate')}
          autoComplete="off"
        />
      </Field>

      <div className={`field ${fieldErrors.tenure || fieldErrors.tenureUnit ? 'field--invalid' : ''}`}>
        <label className="field__label" htmlFor="tenure">
          Loan tenure
        </label>
        <div className="tenure">
          <div className="field__control tenure__input">
            <input
              id="tenure"
              name="tenure"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={values.tenure}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.tenure)}
              aria-describedby={describedBy('tenure')}
              autoComplete="off"
            />
          </div>
          <div className="segmented" role="radiogroup" aria-label="Tenure unit">
            {[TENURE_UNITS.YEARS, TENURE_UNITS.MONTHS].map((unit) => (
              <label key={unit} className={`segmented__option ${values.tenureUnit === unit ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="tenureUnit"
                  value={unit}
                  checked={values.tenureUnit === unit}
                  onChange={handleChange}
                />
                {unit === TENURE_UNITS.YEARS ? 'Years' : 'Months'}
              </label>
            ))}
          </div>
        </div>
        {fieldErrors.tenure || fieldErrors.tenureUnit ? (
          <p className="field__error" id="tenure-error">
            {fieldErrors.tenure || fieldErrors.tenureUnit}
          </p>
        ) : (
          <p className="field__hint">1 month to 30 years</p>
        )}
      </div>

      <div className="form__actions">
        <button type="submit" className="button button--primary" disabled={isLoading} aria-busy={isLoading}>
          {isLoading ? (
            <>
              <LoadingSpinner size="sm" label="Calculating" /> Calculating…
            </>
          ) : (
            'Calculate EMI'
          )}
        </button>
        <button type="button" className="button button--ghost" onClick={onReset} disabled={isLoading}>
          Reset
        </button>
      </div>
    </form>
  );
}
