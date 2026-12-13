const FORMULA_PREFIX_RE = /^[\t\r\n ]*[=+\-@]/;

/**
 * Neutralize CSV / Excel formula injection (OWASP) and quote every cell safely.
 */
export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const safe = FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportCsv(
  filename: string,
  headers: string[],
  rows: unknown[][],
): void {
  const csv = [
    headers.map((h) => sanitizeCsvCell(h)).join(','),
    ...rows.map((r) => r.map((v) => sanitizeCsvCell(v)).join(',')),
  ].join('\n');
  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
