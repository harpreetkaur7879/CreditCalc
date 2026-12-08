const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const REQUEST_TIMEOUT_MS = 10_000;
const UNREACHABLE_MESSAGE =
  'Unable to reach the CreditCalc server. Please check that the backend is running and try again.';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', fieldErrors = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new DOMException('Timeout', 'TimeoutError')), REQUEST_TIMEOUT_MS);
  signal?.addEventListener('abort', () => controller.abort(signal.reason));

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    const timedOut = controller.signal.reason?.name === 'TimeoutError';
    throw new ApiError(
      timedOut
        ? 'The server took too long to respond. Please try again.'
        : UNREACHABLE_MESSAGE,
    );
  } finally {
    clearTimeout(timeout);
  }

  const json = await response.json().catch(() => null);

  if (!json && response.status >= 500) {
    throw new ApiError(UNREACHABLE_MESSAGE, { status: response.status, code: 'SERVICE_UNAVAILABLE' });
  }

  if (!response.ok || !json?.success) {
    const fieldErrors = {};
    for (const detail of json?.error?.details ?? []) {
      if (detail.field && !fieldErrors[detail.field]) fieldErrors[detail.field] = detail.message;
    }
    throw new ApiError(json?.message || `Request failed with status ${response.status}`, {
      status: response.status,
      code: json?.error?.code || 'HTTP_ERROR',
      fieldErrors,
    });
  }

  return json.data;
}

export const emiApi = {
  calculate: (payload, options) => request('/emi/calculate', { method: 'POST', body: payload, ...options }),
  getHistory: ({ page = 1, limit = 5 } = {}, options) =>
    request(`/emi/history?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`, options),
};
