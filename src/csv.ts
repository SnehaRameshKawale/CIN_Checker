import type { Row } from './batch';

const COLUMNS = ['Entity', 'Listing', 'State', 'Year', 'Type', 'Industry code', 'Registration no.'];

/** Quote every cell, and stop spreadsheets from running pasted text as a formula. */
const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function toCsv(rows: Row[]): string {
  const head = ['Line', 'Number', 'Status', 'Problems', ...COLUMNS];
  const body = rows.map((r) => [
    String(r.line),
    r.valid ? r.id : r.input,
    r.valid ? 'Valid format' : 'Invalid',
    r.errors.join(' '),
    ...COLUMNS.map((c) => r.fields.find((f) => f.label === c)?.value ?? ''),
  ]);
  return [head, ...body].map((line) => line.map(cell).join(',')).join('\r\n');
}
