import { parse, type Result } from './parser';
import { splitEntries } from './split';

export const MAX_ENTRIES = 10000;

export interface Row extends Result { line: number; duplicateOf?: number }

/** Lines, commas, semicolons, tabs and spaces separate numbers. Stuck-together ones are cut apart. */
export function parseBatch(text: string, currentYear?: number): { rows: Row[]; skipped: number } {
  const entries: { raw: string; line: number }[] = [];
  text.split(/\r\n|\r|\n/).forEach((content, i) => {
    for (const raw of content.split(/[,;\t|]/)) {
      for (const entry of splitEntries(raw)) entries.push({ raw: entry, line: i + 1 });
    }
  });

  const seen = new Map<string, number>();
  const rows = entries.slice(0, MAX_ENTRIES).map(({ raw, line }) => {
    const row: Row = { ...parse(raw, currentYear), line };
    const first = seen.get(row.id);
    if (first !== undefined) row.duplicateOf = first;
    else seen.set(row.id, line);
    return row;
  });
  return { rows, skipped: Math.max(0, entries.length - MAX_ENTRIES) };
}
