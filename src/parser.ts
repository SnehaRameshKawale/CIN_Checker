import { COMPANY_TYPES, NEW_2026_CODES, STATE_CODES } from './codes';

export interface Field { label: string; value: string }

export interface Result {
  input: string;            // as pasted
  id: string;               // after tidying
  kind: 'company' | 'llp' | 'unknown';
  valid: boolean;
  errors: string[];
  notes: string[];          // things worth knowing that do not make it invalid
  fields: Field[];          // only filled when valid
}

const FIRST_YEAR = 1850;

/** Forgive harmless copy-paste noise: case, spaces, dashes, quotes, labels, invisible characters. */
export function tidy(raw: string): string {
  return raw
    .normalize('NFKC')                                  // full-width characters become normal ones
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
    .toUpperCase()
    .replace(/^\s*(?:\d{1,5}[.)]\s+|[•*\-–]\s+)/, '')   // "1. " or "• "
    .replace(/^\s*(?:CIN|LLPIN)\s*(?:NO\.?|NUMBER)?\s*[:#=\-]\s*/, '')
    .replace(/["'`“”‘’()\[\]<>]/g, '')
    .replace(/[.:]+\s*$/, '')
    .replace(/[\s\-‐-―]+/g, '');
}

const show = (chars: string) => `"${chars}"`;
const range = (from: number, to: number) => (from === to ? `Character ${from}` : `Characters ${from}-${to}`);

/** Check that positions from..to (1-based) are all digits or all letters. */
function segment(id: string, from: number, to: number, type: 'digit' | 'letter', name: string): string | null {
  const part = id.slice(from - 1, to);
  const ok = type === 'digit' ? /^\d+$/ : /^[A-Z]+$/;
  if (ok.test(part)) return null;
  let message = `${range(from, to)} (${name}) must be ${type}s, found ${show(part)}.`;
  if (type === 'digit' && /[OI]/.test(part)) message += ' Check for letter O typed as zero, or I as one.';
  if (type === 'letter' && /[01]/.test(part)) message += ' Check for zero typed as letter O, or one as I.';
  return message;
}

/** Recognise other Indian identifiers that people paste by mistake. */
function lookalike(id: string): string | null {
  if (/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]{3}$/.test(id)) return 'This looks like a GSTIN.';
  if (/^[A-Z]{5}\d{4}[A-Z]$/.test(id)) return 'This looks like a PAN.';
  if (/^F\d{5}$/.test(id)) return 'This looks like a foreign company registration number (FCRN).';
  if (/^\d{8}$/.test(id)) return 'This looks like a director number (DIN).';
  return null;
}

function cinErrors(id: string, currentYear: number): string[] {
  const errors: string[] = [];
  const add = (e: string | null) => { if (e) errors.push(e); };

  if (!/^[LU]/.test(id)) add(`Character 1 must be L (listed) or U (unlisted), found ${show(id[0])}.`);
  add(segment(id, 2, 6, 'digit', 'industry code'));

  const state = id.slice(6, 8);
  add(segment(id, 7, 8, 'letter', 'state code')
    ?? (STATE_CODES[state] ? null : `Characters 7-8: ${show(state)} is not a known state code.`));

  const year = id.slice(8, 12);
  add(segment(id, 9, 12, 'digit', 'year')
    ?? (Number(year) < FIRST_YEAR || Number(year) > currentYear
      ? `Characters 9-12: year ${year} must be between ${FIRST_YEAR} and ${currentYear}.` : null));

  const type = id.slice(12, 15);
  add(segment(id, 13, 15, 'letter', 'company type')
    ?? (COMPANY_TYPES[type] ? null : `Characters 13-15: ${show(type)} is not a known company type.`));

  add(segment(id, 16, 21, 'digit', 'registration number')
    ?? (id.slice(15) === '000000' ? 'Characters 16-21: registration number cannot be 000000.' : null));
  return errors;
}

function decode(raw: string, currentYear = new Date().getFullYear()): Result {
  const id = tidy(raw);
  const result: Result = { input: raw.trim(), id, kind: 'unknown', valid: false, errors: [], notes: [], fields: [] };

  const fail = (...errors: string[]) => { result.errors = errors; return result; };

  if (!id) return fail('There is no number on this line.');
  const other = lookalike(id);
  if (other) return fail(`${other} It is not a CIN or LLPIN.`);
  const bad = [...new Set(id.match(/[^A-Z0-9]/g) ?? [])];
  if (bad.length) return fail(`Contains characters that are not allowed: ${bad.map(show).join(', ')}.`);

  // LLPIN: 3 letters then 4 digits
  if (id.length <= 8 && /^[A-Z]{2}/.test(id)) {
    result.kind = 'llp';
    if (id.length !== 7) return fail(`An LLPIN has 3 letters and 4 digits (AAA-1234). This has ${id.length} characters.`);
    const errors = [
      segment(id, 1, 3, 'letter', 'prefix'),
      segment(id, 4, 7, 'digit', 'serial number'),
    ].filter((e): e is string => e !== null);
    if (!errors.length && id.endsWith('0000')) errors.push('Characters 4-7: serial number cannot be 0000.');
    if (errors.length) return fail(...errors);
    result.id = `${id.slice(0, 3)}-${id.slice(3)}`;
    result.valid = true;
    result.fields = [
      { label: 'Entity', value: 'LLP' },
      { label: 'Listing', value: 'Not applicable to LLPs' },
      { label: 'State', value: 'Not part of an LLPIN' },
      { label: 'Year', value: 'Not part of an LLPIN' },
      { label: 'Type', value: 'Limited Liability Partnership' },
    ];
    return result;
  }

  if (id.length !== 21) {
    if (id.length < 12) return fail(`This has ${id.length} characters. A CIN has 21, and an LLPIN looks like AAA-1234.`);
    result.kind = 'company';
    const diff = Math.abs(21 - id.length);
    return fail(`A CIN has 21 characters. This has ${id.length}, so ${diff} ${diff === 1 ? 'is' : 'are'} ${id.length < 21 ? 'missing' : 'extra'}.`);
  }

  result.kind = 'company';
  const errors = cinErrors(id, currentYear);
  if (errors.length) return fail(...errors);

  const listed = id[0] === 'L';
  const state = id.slice(6, 8);
  const year = id.slice(8, 12);
  const type = id.slice(12, 15);
  result.valid = true;
  result.fields = [
    { label: 'Entity', value: 'Company' },
    { label: 'Listing', value: listed ? 'Listed' : 'Unlisted' },
    { label: 'State', value: `${STATE_CODES[state]} (${state})` },
    { label: 'Year', value: year },
    { label: 'Type', value: COMPANY_TYPES[type] },
    { label: 'Industry code', value: id.slice(1, 6) },
    { label: 'Registration no.', value: id.slice(15) },
  ];
  if (listed && ['PTC', 'OPC', 'ULT', 'GAT'].includes(type))
    result.notes.push('Unusual: a private company marked as listed. Please double-check.');
  if (NEW_2026_CODES.includes(state) && Number(year) < 2026)
    result.notes.push(`Unusual: code ${state} was introduced in 2026, but the year is ${year}. Please double-check.`);
  return result;
}

export function parse(raw: string, currentYear = new Date().getFullYear()): Result {
  const result = decode(raw, currentYear);
  // Compare the final form, so a correctly typed AAA-1234 is not reported as changed.
  if (result.valid && result.id !== raw.trim()) result.notes.unshift('We tidied the spacing, case or punctuation.');
  return result;
}
