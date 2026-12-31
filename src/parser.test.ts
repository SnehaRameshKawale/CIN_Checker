import { describe, expect, it } from 'vitest';
import { parse } from './parser';
import { parseBatch } from './batch';
import { toCsv } from './csv';

const p = (s: string) => parse(s, 2026);
const value = (s: string, label: string) => p(s).fields.find((f) => f.label === label)?.value;

describe('valid numbers', () => {
  it('decodes a listed public company', () => {
    const id = 'L17110MH1973PLC019786';
    expect(p(id).valid).toBe(true);
    expect(value(id, 'Listing')).toBe('Listed');
    expect(value(id, 'State')).toBe('Maharashtra (MH)');
    expect(value(id, 'Year')).toBe('1973');
    expect(value(id, 'Type')).toBe('Public limited company');
  });

  it.each(['DC', 'MR', 'ME', 'UW', 'WR', 'PN', 'TZ', 'TG', 'TS', 'OR', 'OD', 'UR', 'UT'])('accepts code %s', (code) => {
    expect(p(`U72900${code}2026PTC123456`).valid).toBe(true);
  });

  it.each(['AAB-1234', 'aab1234', 'AAB – 1234', 'LLPIN: AAB-1234'])('reads the LLPIN %s', (raw) => {
    expect(p(raw)).toMatchObject({ valid: true, kind: 'llp', id: 'AAB-1234' });
  });

  it.each([
    'l17110mh1973plc019786', ' L17110 MH 1973 PLC 019786 ', '"L17110MH1973PLC019786"',
    '1. L17110MH1973PLC019786', 'CIN: L17110MH1973PLC019786', 'L17110MH1973PLC019786.',
    'L17110MH1973PLC019786\u200B', 'Ｌ17110MH1973PLC019786',
  ])('tidies %j', (raw) => {
    expect(p(raw)).toMatchObject({ valid: true, id: 'L17110MH1973PLC019786' });
  });
});

it('does not claim to have tidied clean input', () => {
  expect(p('AAB-1234').notes).toEqual([]);
  expect(p('L17110MH1973PLC019786').notes).toEqual([]);
});

describe('invalid numbers say what is wrong', () => {
  it.each([
    ['X17110MH1973PLC019786', 'Character 1'],
    ['L1711AMH1973PLC019786', 'industry code'],
    ['L17110XX1973PLC019786', 'not a known state code'],
    ['L17110MH1700PLC019786', 'year 1700'],
    ['L17110MH2027PLC019786', 'year 2027'],
    ['L17110MH1973ABC019786', 'not a known company type'],
    ['L17110MH1973PLC000000', '000000'],
    ['L17110MH1973PLC01978', '1 is missing'],
    ['L17110MH1973PLC0197866', '1 is extra'],
    ['L17110MH1973PLC01978#', 'not allowed'],
    ['AAB-0000', '0000'],
    ['AA-1234', 'This has 6'],
    ['AAPFU0939F', 'PAN'],
    ['27AAPFU0939F1ZV', 'GSTIN'],
    ['01234567', 'DIN'],
    ['hello', 'characters'],
    ['---', 'no number'],
  ])('%s', (raw, expected) => {
    const r = p(raw);
    expect(r.valid).toBe(false);
    expect(r.errors.join(' ')).toContain(expected);
  });

  it('reports every bad part at once', () => {
    expect(p('X1711OXX1973PLC019786').errors).toHaveLength(3);
  });
});

describe('batches', () => {
  it('handles blanks, separators, Windows line ends and repeats', () => {
    const { rows } = parseBatch('AAB-1234\r\n\r\naab1234, AAC-0001\tbad', 2026);
    expect(rows.map((r) => r.line)).toEqual([1, 3, 3, 3]);
    expect(rows[1].duplicateOf).toBe(1);
    expect(rows.map((r) => r.valid)).toEqual([true, true, true, false]);
  });

  it('caps very long lists and says how many were left out', () => {
    const { rows, skipped } = parseBatch('AAB-1234\n'.repeat(10005), 2026);
    expect(rows).toHaveLength(10000);
    expect(skipped).toBe(5);
  });

  it('keeps spreadsheet formulas harmless in CSV', () => {
    expect(toCsv(parseBatch('=HACK()').rows)).toContain(`"'=HACK()"`);
  });
});
