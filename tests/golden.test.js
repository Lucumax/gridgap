// Golden numbers from spec v2, section 5. Run with: node --test
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const G = require('../src/engine.js');

const DATA_PATH = path.join(__dirname, '..', 'data', 'dominion-gs5-2027.json');
const freshData = () => JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

// Assert an exact rational equals an expected dollar amount to within $0.01.
function money(actual, expected, msg) {
  const got = G.usd(actual);
  assert.ok(Math.abs(got - expected) <= 0.01 + 1e-9, `${msg || ''} expected ${expected}, got ${got} (${G.fmtUSD(actual)})`);
}

function withFields(overrides) {
  const d = freshData();
  for (const [k, v] of Object.entries(overrides)) d.fields[k].value = v;
  return d;
}

const DEFAULT = () => G.computeAll(freshData(), {});
const P = () => G.dealParams(freshData());

// ------------------------------------------------------------ F: filed rates
test('F1: 30-day period at full demand = $940,600.00', () => {
  const p = P();
  const b = G.billMonth({ params: p, A: G.q(100000), C: G.q(100000), Rch: G.q(0), days: 30 });
  money(b.D, 940600.0);
});

test('F2: 30-day, measured 50,000 kW, no prior summer peak = $622,110.00', () => {
  const p = P();
  const b = G.billMonth({ params: p, A: G.q(50000), C: G.q(100000), Rch: G.q(0), days: 30 });
  money(b.D, 622110.0);
  assert.equal(G.toNum(b.BT), 85000);
  assert.equal(G.toNum(b.BG), 60000);
});

test('F3: 30-day, measured 50,000 kW after a 100,000 kW summer peak = $728,550.00; F3 - F2 = $106,440.00', () => {
  const p = P();
  const periods = G.buildPeriods('2027-01-01', 13, 'calendar');
  const measured = Array.from({ length: 12 }, () => G.q(100000)).concat([G.q(50000)]);
  const rch = G.ratchet(periods, measured, 13, p);
  assert.equal(G.toNum(rch), 75000, 'ratchet for month 13 is 75% of the Jun-Sep 2027 peak');
  const b3 = G.billMonth({ params: p, A: G.q(50000), C: G.q(100000), Rch: rch, days: 30 });
  const b2 = G.billMonth({ params: p, A: G.q(50000), C: G.q(100000), Rch: G.q(0), days: 30 });
  money(b3.D, 728550.0);
  money(G.sub(b3.D, b2.D), 106440.0);
});

test('F4: floor per MW over 365 days = $75,690.05; full-load equivalent $114,439.67', () => {
  const r = DEFAULT();
  money(r.front.floorPerMW_365d, 75690.05);
  money(r.front.fullPerMW_365d, 114439.67);
});

test('F5: calendar proration, Jan 2027, Feb 2027, CY2027 and CY2027 floor', () => {
  const r = DEFAULT();
  const s0 = r.runs.S0;
  assert.equal(s0.rows[0].days, 31);
  assert.equal(s0.rows[1].days, 28);
  money(s0.rows[0].D, 971953.33);
  money(s0.rows[1].D, 877893.33);
  money(G.billedInYear(s0, 2027), 11443966.67);
  const p = r.params;
  const floor2027 = s0.rows.slice(0, 12).reduce((acc, row) => G.add(acc, G.minCharge(p, row.C, row.days)), G.q(0));
  money(floor2027, 7569005.0);
});

test('F6: S0 full load over 14 calendar years (5,114 days) = $160,340,946.67', () => {
  const r = DEFAULT();
  assert.equal(r.runs.S0.totals.days, 5114);
  money(r.summaries.S0.billed, 160340946.67);
  money(r.summaries.S0.revenueDifference, 0);
  assert.equal(r.summaries.S0.exit.status, 'not triggered');
});

test('F7: S1 half load from month 13: billed, difference, CY2028, ratchet uplift Jan-Aug 2028', () => {
  const r = DEFAULT();
  const s1 = r.summaries.S1;
  money(s1.billed, 110789691.67);
  money(s1.revenueDifference, 49551255.0);
  money(G.billedInYear(r.runs.S1, 2028), 8455454.0);
  const up = G.ratchetUplift(r.params, r.runs.S1);
  money(up.value, 865712.0);
  assert.equal(up.days, 244);
  assert.equal(up.first, 'Jan 2028');
  assert.equal(up.last, 'Aug 2028');
  assert.equal(s1.exit.status, 'not triggered');
  // Spec 5.1 check on the ratchet window
  const rows = r.runs.S1.rows;
  assert.equal(G.toNum(rows[12].Rch), 75000, 'Jan 2028');
  assert.equal(G.toNum(rows[19].Rch), 75000, 'Aug 2028');
  assert.equal(G.toNum(rows[20].Rch), 37500, 'Sep 2028');
  assert.equal(G.toNum(rows[20].BG), 60000, 'Sep 2028 floor binds');
  // Transmission line does not move: the 85,000 kW floor binds from month 13
  rows.slice(12).forEach((row) => assert.equal(G.toNum(row.BT), 85000));
});

test('F8 (spec as written): notice at signing with half load from month 13 is refused under XXVII.E.3.c', () => {
  const r = G.computeAll(freshData(), { reductionEnabled: true, noticeMonth: 1 });
  assert.ok(r.refusals.S1b, 'S1b must be refused');
  assert.match(r.refusals.S1b, /XXVII\.E\.3\.c/);
  assert.match(r.refusals.S1b, /100,000 kW/);
  // The spec's arithmetic for that case (reduction from month 37) is still reproducible on paper:
  // 106,049,018.00 - 96,026,220.33 = 10,022,797.67. Recorded in docs/review-log.md.
});

test('F8 (re-derived): notice served in month 13, reduction from month 49', () => {
  const r = G.computeAll(freshData(), { reductionEnabled: true, noticeMonth: 13 });
  assert.equal(r.refusals.S1b, undefined);
  const s = r.summaries.S1b;
  money(s.billed, 97367352.0);
  money(s.revenueDifference, 62973594.67);
  money(s.exit.value, 8681666.0);
  assert.match(s.exit.label, /interpretation/);
  money(r.runs.S1b.totals.minOrig, 106049018.0);
  const row49 = r.runs.S1b.rows[48];
  assert.equal(row49.label, 'Jan 2031');
  assert.equal(G.toNum(row49.C), 80000);
  assert.equal(G.toNum(row49.BT), 68000);
  assert.equal(G.toNum(row49.BG), 50000);
});

test('F9: S2 termination after month 60: paid, difference, exit obligation', () => {
  const r = DEFAULT();
  const s2 = r.summaries.S2;
  assert.equal(r.runs.S2.totals.days, 1826);
  money(s2.billed, 57251186.67);
  money(s2.revenueDifference, 103089760.0);
  money(s2.exit.value, 68183256.0);
});

test('F10: S2 collateral at exit and unsecured exit obligation, both presets', () => {
  const r = DEFAULT();
  const nq = r.s2Presets.nonqualifying, ql = r.s2Presets.qualifying;
  money(nq.collateral.requirement, 150000000.0);
  money(nq.collateral.value, 96428571.43);
  money(nq.unsecured.value, 0.0);
  money(ql.collateral.value, 28928571.43);
  money(ql.unsecured.value, 39254684.57);
});

test('F11: transmission-only floor (front page)', () => {
  const r = DEFAULT();
  money(r.front.floorT_30d, 196350.0);
  money(r.front.floorT_365d, 2388925.0);
  money(r.front.floorT_term, 33471130.0);
  money(r.front.fullT_term, 39377800.0);
  money(r.summaries.S2.transmission.remainingFloorAfterExit, 21519960.0);
  assert.equal(r.front.termDays, 5114);
});

test('Front page residual is always UNDETERMINED text, never a number', () => {
  for (const settings of [{}, { reductionEnabled: true, noticeMonth: 13 }, { mx: 12, preset: 'qualifying' }]) {
    const r = G.computeAll(freshData(), settings);
    for (const s of Object.values(r.summaries)) {
      assert.match(s.residual, /UNDETERMINED/);
      assert.equal(typeof s.residual, 'string');
    }
  }
});

// ------------------------------------------------------------ G: regression fixtures
const FIXTURE_FIELDS = {
  'rate.transmission_demand_usd_per_kw_30d': 4.0,
  'rate.onpeak_generation_usd_per_kw_30d': 5.0
};
const fixture = (settings) => G.computeAll(withFields(FIXTURE_FIELDS), Object.assign({ mode: 'fixture' }, settings));

test('G1: full load, fixture mode', () => {
  const r = fixture({});
  money(r.summaries.S0.billed, 151200000);
  money(r.summaries.S0.revenueDifference, 0);
  money(r.runs.S0.totals.minOrig, 107520000);
});

test('G2: measured 50 MW throughout, no reduction', () => {
  const r = fixture({ mu: 1, u: '0.5' });
  money(r.summaries.S1.billed, 107520000);
  money(r.summaries.S1.revenueDifference, 43680000);
  assert.equal(r.summaries.S1.exit.status, 'not triggered');
});

test('G3 (corrected): measured 50 MW throughout, 20% reduction from month 37', () => {
  const r = fixture({ mu: 1, u: '0.5', reductionEnabled: true, noticeMonth: 1 });
  assert.equal(r.refusals.S1b, undefined);
  const s = r.summaries.S1b;
  money(s.billed, 91944000);
  money(s.revenueDifference, 59256000);
  money(s.exit.value, 15576000);
  money(r.runs.S1b.rows[36].D, 522000);
});

// G4 in the spec also shows "unsecured $0 (exit fee paid)". That is definitional (a paid fee leaves
// nothing unsecured) and the engine has no paid-exit switch; G4 covers the difference and the fee only.
test('G4: terminate after month 60, revenue difference and exit obligation (paid-exit $0 is definitional, not computed)', () => {
  const r = fixture({ mx: 60 });
  money(r.summaries.S2.billed, 54000000);
  money(r.summaries.S2.revenueDifference, 97200000);
  money(r.summaries.S2.exit.value, 69120000);
});

test('G5: as G4, qualifying credit (70% exemption)', () => {
  const r = fixture({ mx: 60, preset: 'qualifying' });
  money(r.summaries.S2.revenueDifference, 97200000);
  money(r.summaries.S2.exit.value, 69120000);
  money(r.summaries.S2.collateral.value, 28928571.43);
  money(r.summaries.S2.unsecured.value, 40191428.57);
});

test('G6: as G4, no exemption', () => {
  const r = fixture({ mx: 60, preset: 'nonqualifying' });
  money(r.summaries.S2.revenueDifference, 97200000);
  money(r.summaries.S2.exit.value, 69120000);
  money(r.summaries.S2.collateral.value, 96428571.43);
  money(r.summaries.S2.unsecured.value, 0);
});

// ------------------------------------------------------------ validation (acceptance criteria 3 and 4)
test('Data: every field has a type; every filed field has a source and page; both collateral sources present', () => {
  const d = freshData();
  assert.doesNotThrow(() => G.validateDeal(d));
  for (const [k, f] of Object.entries(d.fields)) {
    assert.ok(f.type, `${k} has a type`);
    if (f.type === 'filed') assert.ok(f.source && f.page, `${k} has source and page`);
  }
  assert.equal(d.fields.collateral_usd_per_mva.source, 'tariff-261030057');
  assert.equal(d.fields.collateral_usd_per_mva.page, '4');
  assert.equal(d.fields.collateral_usd_per_mw_order.source, 'order-251140150');
  assert.equal(d.fields.collateral_usd_per_mw_order.page, '25');
});

test('Data: filed pages match spec section 1', () => {
  const d = freshData();
  const expected = {
    'rate.transmission_demand_usd_per_kw_30d': '168', 'rate.onpeak_generation_usd_per_kw_30d': '167',
    'rate.pjm_capacity_usd_per_kw_30d': '167', 'min_pct.transmission': '169', 'min_pct.generation': '170',
    'ratchet.summer_pct': '169', 'proration_divisor_days': '171', 'collateral_usd_per_mva': '4',
    'collateral_release_per_year': '6', 'contract_term_months': '6', 'reduction.free_pct': '7',
    'reduction.notice_months': '7', 'exit_fee_rule': '8', 'min_contract_exit_fee_rule': '8',
    'exit_fee_ratemaking_treatment': '24', 'onpeak_hours': '168'
  };
  for (const [k, page] of Object.entries(expected)) assert.equal(d.fields[k].page, page, k);
});

test('validateDeal throws a readable error on a missing type', () => {
  const d = freshData();
  delete d.fields['min_pct.transmission'].type;
  assert.throws(() => G.validateDeal(d), /min_pct\.transmission" has no type/);
});

test('validateDeal throws a readable error on a filed field with no page', () => {
  const d = freshData();
  d.fields['rate.transmission_demand_usd_per_kw_30d'].page = null;
  assert.throws(() => G.validateDeal(d), /rate\.transmission_demand_usd_per_kw_30d" has no page cite/);
});

test('Ramp bounds from tariff p. 6 are enforced', () => {
  assert.throws(() => G.dealParams(withFields({ ramp_schedule: [0.1, 1] })), /at least 20%/);
  assert.throws(() => G.dealParams(withFields({ ramp_schedule: [0.2, 0.4, 0.6, 0.8, 0.9, 1] })), /four years/);
  assert.doesNotThrow(() => G.computeAll(withFields({ ramp_schedule: [0.25, 0.5, 0.75, 1] }), {}));
});

test('Only unity power factor is implemented (kW/kVA basis at other power factors is not in the record)', () => {
  assert.throws(() => G.computeAll(withFields({ power_factor: 0.9 }), {}), /unity power factor/);
  const r = G.computeAll(freshData(), {});
  assert.equal(G.toNum(r.params.kva), 100000, '100,000 kW = 100,000 kVA at unity');
});

test('Applicability: below 25 MW and ESA starts before 1 Jan 2027 are refused', () => {
  assert.throws(() => G.computeAll(withFields({ contracted_demand_kw: 20000 }), {}), /below 25 MW/);
  assert.throws(() => G.computeAll(withFields({ esa_start_date: '2026-06-01' }), {}), /before 1 Jan 2027/);
  assert.throws(() => G.computeAll(withFields({ esa_start_date: '2027-13-01' }), {}), /valid month/);
});

test('A 20% reduction combined with a load ramp is refused', () => {
  const r = G.computeAll(withFields({ ramp_schedule: [0.2, 0.4, 0.6, 0.8, 1] }), { reductionEnabled: true, noticeMonth: 1 });
  assert.match(r.refusals.S1b, /not combined with a load ramp/);
});

test('S1b is refused when the reduced contract would fall below 25 MW (tariff p. 165, I.D.2)', () => {
  const r = G.computeAll(withFields({ contracted_demand_kw: 30000 }), { reductionEnabled: true, noticeMonth: 13 });
  assert.match(r.refusals.S1b, /below 25 MW/);
});

test('With a ramp, S1 measured demand is u x C_1, the month-1 contracted demand (spec 4.2)', () => {
  const r = G.computeAll(withFields({ ramp_schedule: [0.25, 0.5, 0.75, 1] }), {});
  assert.equal(G.toNum(r.runs.S1.rows[12].A), 12500);
  assert.equal(G.toNum(r.runs.S1.rows[167].A), 12500);
});

test('A refused scenario still carries UNDETERMINED in the evidence file', async () => {
  const data = freshData();
  const r = G.computeAll(data, { reductionEnabled: true, noticeMonth: 1 });
  const ev = await G.buildEvidence(data, r, '2026-12-17T00:00:00Z');
  assert.ok(ev.results.S1b.refused);
  assert.equal(ev.results.S1b.residual_infrastructure_cost_and_allocation, 'UNDETERMINED');
});

test('Scenario months must be whole numbers in range', () => {
  assert.match(G.computeAll(freshData(), { mx: true }).refusals.S2, /whole number/);
  assert.match(G.computeAll(freshData(), { mx: 60.5 }).refusals.S2, /whole number/);
  assert.match(G.computeAll(freshData(), { mx: 168 }).refusals.S2, /whole number from 1 to 167/);
  assert.match(G.computeAll(freshData(), { mu: 0 }).refusals.S1, /whole number/);
  assert.match(G.computeAll(freshData(), { reductionEnabled: true, noticeMonth: 2.5 }).refusals.S1b, /whole number/);
});

test('Ratchet uplift is reported by component', () => {
  const r = DEFAULT();
  const up = G.ratchetUplift(r.params, r.runs.S1);
  money(up.generation, 865712.0);
  money(up.transmission, 0);
  // With an edited 70% transmission floor, the 75,000 kW ratchet also lifts transmission.
  const r2 = G.computeAll(withFields({ 'min_pct.transmission': 0.7 }), {});
  const up2 = G.ratchetUplift(r2.params, r2.runs.S1);
  money(up2.transmission, (75000 - 70000) * 2.31 * 244 / 30);
});

test('GS-5 consent and continued-eligibility conditions are recorded from tariff p. 165', () => {
  const d = freshData();
  assert.equal(d.fields['gs5.reduction_consent'].page, '165');
  assert.equal(d.fields['gs5.continued_eligibility'].page, '165');
});

// ------------------------------------------------------------ evidence and hashing
test('sha256 matches node:crypto and the evidence hash covers the inputs', async () => {
  const text = G.canonicalJSON({ b: 1, a: [1, 2, { z: 'x', y: null }] });
  assert.equal(text, '{"a":[1,2,{"y":null,"z":"x"}],"b":1}');
  const want = crypto.createHash('sha256').update(text, 'utf8').digest('hex');
  assert.equal(await G.sha256(text), want);

  const data = freshData();
  const r = G.computeAll(data, {});
  const ev = await G.buildEvidence(data, r, '2026-12-17T00:00:00Z');
  const recomputed = crypto.createHash('sha256').update(G.canonicalJSON(ev.inputs), 'utf8').digest('hex');
  assert.equal(ev.inputs_sha256, recomputed);
  for (const k of ['engine_version', 'generated_at', 'inputs', 'inputs_sha256', 'scenarios', 'results', 'limits', 'sources']) {
    assert.ok(k in ev, `evidence has ${k}`);
  }
  assert.equal(ev.results.S0.monthly.length, 168);
  assert.equal(ev.results.S2.residual_infrastructure_cost_and_allocation, 'UNDETERMINED');
  assert.equal(ev.results.S2.contractual_exit_obligation.usd, 68183256);
});

test('data/dominion-gs5-2027.js carries exactly the JSON file', () => {
  const js = fs.readFileSync(path.join(__dirname, '..', 'data', 'dominion-gs5-2027.js'), 'utf8');
  const m = /^[\s\S]*?=\s*(\{[\s\S]*\});\s*$/.exec(js);
  assert.ok(m, 'data js has the expected shape');
  assert.deepEqual(JSON.parse(m[1]), freshData());
});
