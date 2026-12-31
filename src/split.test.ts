import { describe, expect, it } from 'vitest';
import { parseBatch } from './batch';

const ids = (s: string) => parseBatch(s, 2026).rows.map((r) => r.id);
const L = 'L17110MH1973PLC019786';
const BAD = 'U72900XX2015PTC123456';

describe('separating numbers', () => {
  it.each([
    [`AAB-1234 ${BAD}`, ['AAB-1234', BAD]],
    [`AAB-1234${BAD}`, ['AAB-1234', BAD]],
    [`${BAD}AAB-1234`, [BAD, 'AAB-1234']],
    [`${L}${L}`, [L, L]],
    ['AAB-1234AAC-5678', ['AAB-1234', 'AAC-5678']],
    ['AAB1234 AAC5678', ['AAB-1234', 'AAC-5678']],
    [`CIN: ${L} and LLPIN: AAB-1234`, [L, 'AAB-1234']],
    ['L17110 MH 1973 PLC 019786 AAB 1234', [L, 'AAB-1234']],
  ])('%s', (text, expected) => {
    expect(ids(text)).toEqual(expected);
  });

  it.each([
    'L17110MH1973PLC0197866', 'X17110MH1973PLC019786', 'L17110 MH 1973 ABC 019786',
    'AAB-12345', '27AAPFU0939F1ZV',
  ])('keeps one mistyped entry whole: %s', (text) => {
    expect(ids(text)).toHaveLength(1);
  });

  it('labels the kind even when invalid', () => {
    expect(parseBatch(`AAB-0000 ${BAD}`).rows.map((r) => r.kind)).toEqual(['llp', 'company']);
  });
});
