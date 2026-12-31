import { parse, tidy } from './parser';

// Shapes are deliberately loose (any state or type letters), so wrong codes still get separated.
const SHAPE = /[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}|(?<![A-Z])[A-Z]{3}[-‐-―]?\d{4}(?!\d)/gi;
const LLPIN_WORD = /^[A-Z]{3}[-‐-―]?\d{4}$/i;
const FILLER = /^(?:cin|llpin|no\.?|number|and|&|[:#=\-–•*]+|\d{1,5}[.)])[:#]?$/i;
const MAX_PARTS = 8; // most pieces one spaced-out number is typed in

/** Cut apart numbers that were typed with nothing between them. */
function unglue(word: string): string[] {
  const found = [...word.matchAll(SHAPE)];
  if (!found.length) return [word];
  const pieces: string[] = [];
  let end = 0;
  for (const m of found) {
    pieces.push(word.slice(end, m.index), m[0]);
    end = m.index + m[0].length;
  }
  pieces.push(word.slice(end));
  const parts = pieces.filter((p) => /[a-z0-9]/i.test(p));
  const leftover = word.length - found.reduce((sum, m) => sum + m[0].length, 0);
  // One match plus a few stray characters is a typo in one number, not two numbers.
  return found.length > 1 || leftover >= 7 ? parts : [word];
}

/** Split a stretch of text into the individual numbers in it. */
export function splitEntries(text: string): string[] {
  const whole = text.trim();
  if (!whole) return [];
  if (parse(whole).valid) return [whole];

  const words = whole.split(/\s+/);
  const joined = tidy(whole);
  // A single mistyped CIN written with spaces stays in one piece, so it gets one clear error.
  if (/^[LU]\d/.test(joined) && joined.length >= 18 && joined.length <= 23
      && !words.some((w) => LLPIN_WORD.test(w))) return [whole];

  const out: string[] = [];
  for (let i = 0; i < words.length;) {
    let next = i + 1;
    let match = '';
    // Longest run of words that together make one valid number.
    for (let j = Math.min(words.length, i + MAX_PARTS); j > i; j--) {
      const candidate = words.slice(i, j).join(' ');
      if (parse(candidate).valid) { match = candidate; next = j; break; }
    }
    if (match) out.push(match);
    else if (!FILLER.test(words[i])) out.push(...unglue(words[i]));
    i = next;
  }
  return out.length ? out : [whole];
}
