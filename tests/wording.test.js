// Wording discipline (spec v2, section 6). Greps every text file in the repository,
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
  [/\bgaps?\b/i, 'gap'],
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
  [/—|&mdash;|&#8212;|&#x2014;/i, 'em dash']
];

// The only exemption: the CSS layout property ("gap: 8px", "row-gap: 4px") as a real
// declaration inside a CSS rule body, in a .css file or an HTML <style> element. The
// declaration value may not contain quotes, so a CSS string such as content: "a gap: b"
// is still scanned. Exempted text is blanked character for character, so line numbers
// and the rest of each line (including prose after </style>) are still checked.
// Strings are matched first and returned unchanged, so a declaration can never start inside one.
const CSS_DECL = /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(^|[;{\s])((?:row-|column-)?gap\s*:\s*[^;}"'\n]*)(?=[;}])/gi;
const blank = (str) => str.replace(/[^\n]/g, ' ');

function stripCssDeclarations(css) {
  // Only inside rule bodies: { ... }
  return css.replace(/\{[^{}]*\}/g, (body) => body.replace(CSS_DECL, (m, str, pre, decl) => str !== undefined ? str : pre + blank(decl)));
}

function exemptCss(name, text) {
  if (/\.css$/i.test(name)) return stripCssDeclarations(text);
  if (/\.html$/i.test(name)) {
    return text.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, open, css, close) => open + stripCssDeclarations(css) + close);
  }
  return text;
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (TEXT.test(e.name) && path.resolve(p) !== SELF) out.push(p);
  }
  return out;
}

function scan(name, text) {
  const hits = [];
  const original = text.split(/\r?\n/);
  exemptCss(name, text).split(/\r?\n/).forEach((checked, i) => {
    const line = original[i] || '';
    for (const [re, label] of BANNED) {
      if (re.test(checked)) hits.push(`${name}:${i + 1} uses "${label}": ${line.trim().slice(0, 120)}`);
    }
  });
  return hits;
}

test('No banned wording anywhere in the repository (spec section 6)', () => {
  const hits = [];
  for (const file of walk(ROOT, [])) hits.push(...scan(path.relative(ROOT, file), fs.readFileSync(file, 'utf8')));
  assert.deepEqual(hits, [], 'Banned wording found:\n' + hits.join('\n'));
});

test('The scanner catches banned prose, including outside CSS, and exempts only one CSS layout declaration', () => {
  assert.equal(scan('a.md', 'Gap: the residual').length, 1, 'a prose heading with a colon is still caught');
  assert.equal(scan('a.md', 'there is a gap here').length, 1);
  assert.equal(scan('a.css', '.x { display: flex; gap: 8px; }').length, 0);
  assert.equal(scan('a.html', '<style>\n.x { row-gap: 4px; }\n</style>\n<p>gap: in prose</p>').length, 1);
  assert.equal(scan('a.md', 'the repository is called gridgap').length, 0);
  assert.equal(scan('a.md', 'an em dash — here').length, 1);
  assert.equal(scan('a.html', '<p>an entity &mdash; here</p>').length, 1);
  assert.equal(scan('a.html', '<style>.x { gap: 4px; }</style><p>a gap in prose</p>').length, 1, 'prose after </style> on the same line');
  assert.equal(scan('a.css', '.x::after { content: "a gap: b"; }').length, 1, 'a CSS string is not a declaration');
  assert.equal(scan('a.css', 'gap: 4px;').length, 1, 'outside a rule body');
  assert.ok(scan('a.css', '.x::after { content: "a gap: maybe; b"; gap: 2px; }').length >= 1, 'a CSS string with a semicolon is still scanned');
  assert.equal(scan('a.md', '.x { gap: 4px; }').length, 1, 'only CSS files and style elements are exempt');
});
