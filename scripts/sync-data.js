// Writes data/dominion-gs5-2027.js from data/dominion-gs5-2027.json so the page
// opens from disk (browsers block fetch() of local JSON files).
// Run after editing the JSON: node scripts/sync-data.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', 'data');
const json = JSON.parse(fs.readFileSync(path.join(dir, 'dominion-gs5-2027.json'), 'utf8'));
const out = '// Generated from dominion-gs5-2027.json by scripts/sync-data.js. Do not edit by hand.\n' +
  'globalThis.GRIDGAP_DATA = ' + JSON.stringify(json, null, 2) + ';\n';
fs.writeFileSync(path.join(dir, 'dominion-gs5-2027.js'), out);
console.log('wrote data/dominion-gs5-2027.js');
