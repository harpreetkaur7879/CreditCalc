import { useCallback, useRef, useState } from 'react';
import { emiApi } from '../services/emiApi';
import { validateLoanForm } from '../utils/validateLoanForm';

export function useEmiCalculator({ onSuccess } = {}) {
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const inFlight = useRef(false);

  const calculate = useCallback(
    async (form) => {
      if (inFlight.current) return;

      const { errors, payload } = validateLoanForm(form);
      if (!payload) {
        setFieldErrors(errors);
        setResult(null);
        setError(null);
        setStatus('error');
        return;
      }

      inFlight.current = true;
      setStatus('loading');
      setError(null);
      setFieldErrors({});

      try {
        const data = await emiApi.calculate(payload);
        setResult(data);
        setStatus('success');
        onSuccess?.(data);
      } catch (err) {
        setResult(null);
        setFieldErrors(err.fieldErrors ?? {});
        setError(err.message);
        setStatus('error');
      } finally {
        inFlight.current = false;
      }
    },
    [onSuccess],
  );

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setFieldErrors({});
    setStatus('idle');
  }, []);

  const clearFieldError = useCallback((field) => {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  return { result, status, error, fieldErrors, calculate, reset, clearFieldError, isLoading: status === 'loading' };
}
