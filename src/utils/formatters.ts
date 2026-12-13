export function formatPKR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'Not Disclosed';
  }
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export function formatTuitionRange(
  minPKR: number | null,
  maxPKR: number | null,
  currency?: string,
  origMin?: number | null,
  origMax?: number | null
): string {
  if (minPKR === null) return 'Not Disclosed';
  const pkrText =
    maxPKR && maxPKR !== minPKR
      ? `PKR ${(minPKR / 1000).toFixed(0)}k – ${(maxPKR / 1000).toFixed(0)}k / yr`
      : `PKR ${(minPKR / 1000).toFixed(0)}k / yr`;
  if (currency && currency !== 'PKR' && origMin !== null && origMin !== undefined) {
    const origText =
      origMax && origMax !== origMin
        ? `${currency} ${origMin.toLocaleString()}–${origMax.toLocaleString()}`
        : `${currency} ${origMin.toLocaleString()}`;
    return `${pkrText} (${origText})`;
  }
  return pkrText;
}

export function formatDeadline(isoDate: string | null): string {
  if (!isoDate) return 'Not Disclosed';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Not Disclosed';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function daysUntil(isoDate: string | null): number | null {
  if (!isoDate) return null;
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatPercent(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val)) {
    return 'Not Disclosed';
  }
  return `${val.toFixed(1).replace(/\.0$/, '')}%`;
}

export function formatCount(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val)) {
    return 'Not Disclosed';
  }
  return val.toLocaleString('en-US');
}
