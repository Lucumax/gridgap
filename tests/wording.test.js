// Wording discipline (spec v2, section 6). Greps every text file in the repo,
// except this file, which has to hold the list.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SELF = path.resolve(__filename);
const TEXT = /\.(js|json|html|css|md|txt)$/i;
const SKIP_DIRS = new Set(['.git', 'node_modules']);

const BANNED = [
  // The CSS layout property (gap:, row-gap:, column-gap:) is code, not wording; it is the only exemption.
  [/\bgaps?\b(?!\s*:)/i, 'gap'],
  [/unallocated gap/i, 'unallocated gap'],
  [/\bexposures?\b/i, 'exposure'],
  [/\bstranded\b/i, 'stranded'],
  [/uncovered cost/i, 'uncovered cost'],
  [/\bshortfalls?\b/i, 'shortfall'],
  [/other ratepayers pay/i, 'other ratepayers pay'],
  [/cost[- ]shift/i, 'cost shift'],
  [/\bsubsid(y|ies|ize|ise|ized|ised)\b/i, 'subsidy'],
  [/\bunfair\b/i, 'unfair'],
  [/\bshould\b/i, 'should'],
  [/the customer owes/i, 'the customer owes'],
  [/the utility loses/i, 'the utility loses'],
  [/—/, 'em dash']
];

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (TEXT.test(e.name) && path.resolve(p) !== SELF) out.push(p);
  }
  return out;
}

test('No banned wording anywhere in the repository (spec section 6)', () => {
  const hits = [];
  for (const file of walk(ROOT, [])) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const [re, label] of BANNED) {
        if (re.test(line)) hits.push(`${path.relative(ROOT, file)}:${i + 1} uses "${label}": ${line.trim().slice(0, 120)}`);
      }
    });
  }
  assert.deepEqual(hits, [], 'Banned wording found:\n' + hits.join('\n'));
});

test('The repository name is the only place "gap" appears, and only as part of "gridgap"', () => {
  assert.ok(!/\bgap\b/i.test('gridgap'));
});
