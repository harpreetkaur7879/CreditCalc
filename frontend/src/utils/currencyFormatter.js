const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value) {
  const number = Number(value);
  return Number.isFinite(number) ? inrFormatter.format(number) : '—';
}

export function formatINRWhole(value) {
  const number = Number(value);
  return Number.isFinite(number) ? inrWholeFormatter.format(number) : '—';
}

export function amountInWords(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return '';
  const trim = (n) => Number(n.toFixed(2)).toString();
  if (number >= 1e7) return `${trim(number / 1e7)} crore`;
  if (number >= 1e5) return `${trim(number / 1e5)} lakh`;
  if (number >= 1e3) return `${trim(number / 1e3)} thousand`;
  return '';
}

export function formatTenure(months) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? 'month' : 'months'}`);
  return `${parts.join(' ')} (${months} ${months === 1 ? 'month' : 'months'})`;
}

export function formatDateTime(iso) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(iso),
  );
}
