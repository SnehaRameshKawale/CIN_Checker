import './style.css';
import { MAX_ENTRIES, parseBatch, type Row } from './batch';
import { toCsv } from './csv';

const SAMPLE = `L17110MH1973PLC019786
L85110KA1981PLC013115
U72900DC2026PTC123456
AAB-1234 U74999MH2000PTC123456
AAC-0002U72200KA2010PTC054321
l17110 mh1973 plc019786
U72900XX2015PTC123456
U729OOMH2015PTC123456`;

const KINDS = { company: 'CIN · Company', llp: 'LLPIN · LLP', unknown: 'Not recognised' };
const PAGE = 100;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const input = $<HTMLTextAreaElement>('input');

let rows: Row[] = [];
let skipped = 0;
let filter: 'all' | 'valid' | 'invalid' = 'all';
let shown = PAGE;

// All user text goes in through textContent, never innerHTML.
function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function card(row: Row) {
  const item = el('li', `card ${row.valid ? 'ok' : 'bad'}`);
  const head = el('div', 'card-head');
  const number = row.valid ? row.id : row.input.length > 60 ? `${row.input.slice(0, 60)}…` : row.input;
  const tags = el('div', 'tags');
  tags.append(el('span', 'kind', KINDS[row.kind]), el('span', 'badge', row.valid ? '✓ Valid format' : '✕ Invalid'));
  head.append(el('code', 'number', number), tags);
  const where = row.duplicateOf ? `Line ${row.line} · repeat of line ${row.duplicateOf}` : `Line ${row.line}`;
  item.append(head, el('p', 'line', where));

  if (row.valid) {
    const list = el('dl', 'fields');
    for (const f of row.fields) {
      const pair = el('div');
      pair.append(el('dt', '', f.label), el('dd', '', f.value));
      list.append(pair);
    }
    item.append(list);
  } else {
    const list = el('ul', 'errors');
    for (const e of row.errors) list.append(el('li', '', e));
    item.append(list);
  }
  for (const note of row.notes) item.append(el('p', 'note', note));
  return item;
}

function render() {
  const valid = rows.filter((r) => r.valid).length;
  const counts = { all: rows.length, valid, invalid: rows.length - valid };
  $('empty').hidden = rows.length > 0;
  $('output').hidden = rows.length === 0;

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-filter]')) {
    const key = button.dataset.filter as keyof typeof counts;
    button.setAttribute('aria-pressed', String(key === filter));
    button.querySelector('b')!.textContent = String(counts[key]);
  }

  const visible = rows.filter((r) => filter === 'all' || r.valid === (filter === 'valid'));
  $('list').replaceChildren(...visible.slice(0, shown).map(card));
  $('none').hidden = visible.length > 0;
  $('more').hidden = visible.length <= shown;
  $('more').textContent = `Show more (${visible.length - shown} left)`;
  $('limit').hidden = skipped === 0;
  $('limit').textContent = `Only the first ${MAX_ENTRIES.toLocaleString('en-IN')} entries were checked. ${skipped.toLocaleString('en-IN')} were left out.`;
}

function check() {
  ({ rows, skipped } = parseBatch(input.value));
  shown = PAGE;
  if (!rows.length) filter = 'all';
  render();
}

let timer: number | undefined;
input.addEventListener('input', () => {
  clearTimeout(timer);
  timer = window.setTimeout(check, 250);
});
$('sample').addEventListener('click', () => { input.value = SAMPLE; check(); });
$('clear').addEventListener('click', () => { input.value = ''; check(); input.focus(); });
$('more').addEventListener('click', () => { shown += PAGE; render(); });
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-filter]')) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter as typeof filter;
    shown = PAGE;
    render();
  });
}
$('download').addEventListener('click', () => {
  const blob = new Blob(['\uFEFF' + toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const link = el('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'cin-results.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

check();
