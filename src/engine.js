/*
 * gridgap engine. One engine for the page and the tests.
 *
 * Loads as a classic browser script (sets globalThis.GridGap) so index.html
 * opens from disk with no server and no build step, and as a CommonJS module
 * for `node --test`.
 *
 * Money is exact: every amount is a rational number held as two BigInts and
 * rounded to cents only at display. Formulas follow spec v2, section 4.2-4.4.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  root.GridGap = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ENGINE_VERSION = '0.1.0';
  var FIELD_TYPES = ['filed', 'interpretation', 'assumed', 'user_input'];
  var RESIDUAL_TEXT = 'Residual infrastructure cost and allocation: UNDETERMINED in the record as of 17 Dec 2026.';

  // ---------------------------------------------------------------- rationals
  function gcd(a, b) {
    if (a < 0n) a = -a;
    if (b < 0n) b = -b;
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }
  function q(n, d) {
    if (d === undefined) d = 1n;
    if (typeof n !== 'bigint') n = BigInt(n);
    if (typeof d !== 'bigint') d = BigInt(d);
    if (d === 0n) throw new Error('division by zero');
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d);
    if (g > 1n) { n = n / g; d = d / g; }
    return { n: n, d: d };
  }
  var ZERO = q(0n);
  function add(a, b) { return q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return q(a.n * b.n, a.d * b.d); }
  function div(a, b) { return q(a.n * b.d, a.d * b.n); }
  function cmp(a, b) { var x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; }
  function max() {
    var best = arguments[0];
    for (var i = 1; i < arguments.length; i++) if (cmp(arguments[i], best) > 0) best = arguments[i];
    return best;
  }
  function sum(list) { return list.reduce(add, ZERO); }

  /** Exact rational from a decimal number or string ("0.85", 2.31, "1/14", "1e-3"). */
  function dec(x) {
    if (x && typeof x === 'object' && typeof x.n === 'bigint') return x;
    var s = String(x).trim();
    if (s.indexOf('/') > 0) {
      var parts = s.split('/');
      return div(dec(parts[0]), dec(parts[1]));
    }
    var m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
    if (!m || (m[2] === '' && (m[3] === undefined || m[3] === ''))) throw new Error('not a number: ' + s);
    var frac = m[3] || '';
    var n = BigInt((m[2] || '0') + frac);
    var d = 10n ** BigInt(frac.length);
    var e = m[4] ? parseInt(m[4], 10) : 0;
    if (e > 0) n = n * 10n ** BigInt(e);
    if (e < 0) d = d * 10n ** BigInt(-e);
    if (m[1] === '-') n = -n;
    return q(n, d);
  }

  /** Round half away from zero to integer cents (BigInt). */
  function toCents(r) {
    var neg = r.n < 0n;
    var n = neg ? -r.n : r.n;
    var c = (n * 200n + r.d) / (2n * r.d);
    return neg ? -c : c;
  }
  /** Dollars rounded to cents, as a JS number (for JSON and display). */
  function usd(r) { return Number(toCents(r)) / 100; }
  function fmtUSD(r) {
    var c = toCents(r);
    var neg = c < 0n;
    if (neg) c = -c;
    var whole = (c / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var cents = (c % 100n).toString().padStart(2, '0');
    return (neg ? '-$' : '$') + whole + '.' + cents;
  }
  function toNum(r) { return Number(r.n) / Number(r.d); }
  function fmtKW(r) {
    var v = toNum(r);
    var s = Number.isInteger(v) ? v.toString() : v.toFixed(3).replace(/0+$/, '');
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // ---------------------------------------------------------------- validation
  /**
   * Throws a readable error if any field lacks `type`, has an unknown type,
   * or is `filed` without `source` and `page`.
   */
  function validateDeal(data) {
    if (!data || typeof data !== 'object' || !data.fields) throw new Error('Deal data has no "fields" object.');
    var errors = [];
    Object.keys(data.fields).forEach(function (key) {
      var f = data.fields[key];
      if (!f || typeof f !== 'object' || !('value' in f)) { errors.push('Field "' + key + '" has no value.'); return; }
      if (!f.type) { errors.push('Field "' + key + '" has no type (expected one of ' + FIELD_TYPES.join(', ') + ').'); return; }
      if (FIELD_TYPES.indexOf(f.type) < 0) { errors.push('Field "' + key + '" has unknown type "' + f.type + '".'); return; }
      if (f.type === 'filed') {
        if (!f.source) errors.push('Filed field "' + key + '" has no source document.');
        if (f.page === null || f.page === undefined || f.page === '') errors.push('Filed field "' + key + '" has no page cite.');
        if (f.source && data.sources && !data.sources[f.source]) errors.push('Filed field "' + key + '" cites unknown source "' + f.source + '".');
      }
    });
    var required = ['contracted_demand_kw', 'power_factor', 'contract_term_months', 'min_pct.transmission', 'min_pct.generation',
      'rate.transmission_demand_usd_per_kw_30d', 'rate.onpeak_generation_usd_per_kw_30d', 'ratchet.summer_pct', 'ratchet.months',
      'ratchet.lookback_months', 'proration_divisor_days', 'collateral_usd_per_mva', 'collateral_exemption_pct',
      'collateral_release_per_year', 'reduction.free_pct', 'reduction.notice_months', 'esa_start_date', 'ramp_schedule', 'voltage_class'];
    required.forEach(function (k) { if (data.fields[k] === undefined) errors.push('Required field "' + k + '" is missing.'); });
    if (errors.length) throw new Error('Deal data failed validation:\n- ' + errors.join('\n- '));
    return true;
  }

  // ---------------------------------------------------------------- deal
  /** Turn validated data fields into exact numeric parameters. */
  function dealParams(data) {
    validateDeal(data);
    var f = function (k) { return data.fields[k].value; };
    if (f('voltage_class') !== 'transmission') throw new Error('Only transmission voltage (69 kV or above) is implemented in this version.');
    var pf = dec(f('power_factor'));
    // The tariff states minimums on kVA capacity (p. 4, XXVII.C) but bills demand in kW (p. 169, VI).
    // How an ESA converts between them at a non-unity power factor is not in the record, so only
    // unity is implemented: 1 MW = 1 MVA.
    if (cmp(pf, q(1)) !== 0) throw new Error('Only unity power factor (1.00) is implemented: the kW/kVA basis of the minimums at other power factors depends on ESA terms not in the record.');
    var C = dec(f('contracted_demand_kw'));
    if (cmp(C, q(25000)) < 0) throw new Error('Contracted demand below 25 MW is outside this prototype: it models customers whose contracted demand makes them High Load Customers (tariff p. 3, XXVII.A also admits customers by measured demand, which is not modelled).');
    if (cmp(C, q(10000000)) > 0) throw new Error('Contracted demand above 10,000 MW is outside the range this prototype checks.');
    var startM = /^(\d{4})-(\d{2})-01$/.exec(String(f('esa_start_date')));
    if (!startM || Number(startM[2]) < 1 || Number(startM[2]) > 12) throw new Error('ESA start date must be the first day of a valid month, YYYY-MM-01.');
    if (String(f('esa_start_date')) < '2027-01-01') throw new Error('ESA start before 1 Jan 2027: the accepted sheets are effective for usage on and after 1 Jan 2027 and the collateral and term rules apply to ESAs signed from then (tariff pp. 4, 6).');
    var term = Number(f('contract_term_months'));
    var ramp = (f('ramp_schedule') || []).map(dec);
    validateRamp(ramp);
    var release = dec(f('collateral_release_per_year'));
    return {
      start: String(f('esa_start_date')),
      C: C,
      pf: pf,
      kva: div(C, pf),
      term: term,
      ramp: ramp,
      minT: dec(f('min_pct.transmission')),
      minG: dec(f('min_pct.generation')),
      pT: dec(f('rate.transmission_demand_usd_per_kw_30d')),
      pG: dec(f('rate.onpeak_generation_usd_per_kw_30d')),
      rPct: dec(f('ratchet.summer_pct')),
      rMonths: f('ratchet.months').slice(),
      rLook: Number(f('ratchet.lookback_months')),
      divisor: dec(f('proration_divisor_days')),
      collPerMVA: dec(f('collateral_usd_per_mva')),
      exemption: dec(f('collateral_exemption_pct')),
      releaseYears: Number(div(q(1), release).n / div(q(1), release).d),
      reductionPct: dec(f('reduction.free_pct')),
      noticeMonths: Number(f('reduction.notice_months'))
    };
  }

  function validateRamp(ramp) {
    if (!ramp.length) return;
    var one = q(1);
    var steps = ramp.length;
    if (cmp(ramp[steps - 1], one) !== 0) throw new Error('A ramp schedule must end at 100% of contracted demand.');
    if (steps - 1 > 4) throw new Error('The filed load ramp may not exceed four years (tariff p. 6, XXVII.E.1).');
    var prev = ZERO;
    var minStep = dec('0.2');
    for (var i = 0; i < steps; i++) {
      if (cmp(ramp[i], one) > 0) throw new Error('Ramp values must be at most 100%.');
      if (cmp(sub(ramp[i], prev), minStep) < 0) throw new Error('Each ramp year must add at least 20% (tariff p. 6, XXVII.E.1).');
      prev = ramp[i];
    }
  }

  // ---------------------------------------------------------------- periods
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /**
   * Billing periods: calendar months from the ESA start, each with its actual
   * day count. mode "fixture" keeps the calendar labels but sets every period
   * to exactly 30 days.
   */
  function buildPeriods(startISO, n, mode) {
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(String(startISO));
    if (!m) throw new Error('ESA start date must look like YYYY-MM-01.');
    if (m[3] && m[3] !== '01') throw new Error('ESA start date must be the first day of a month.');
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10);
    if (mo < 1 || mo > 12) throw new Error('ESA start month must be between 01 and 12.');
    if (!Number.isInteger(n) || n < 1) throw new Error('Number of billing periods must be a positive whole number.');
    var out = [];
    for (var i = 0; i < n; i++) {
      var yy = y + Math.floor((mo - 1 + i) / 12);
      var mm = ((mo - 1 + i) % 12) + 1;
      out.push({ m: i + 1, year: yy, month: mm, label: MONTHS[mm - 1] + ' ' + yy, days: mode === 'fixture' ? 30 : daysInMonth(yy, mm) });
    }
    return out;
  }

  /**
   * Summer ratchet for billing month m (1-based): pct times the highest measured
   * on-peak demand in June-September billing months among the preceding
   * `lookback` billing months. Months before the ESA start do not exist.
   */
  function ratchet(periods, measured, m, p) {
    var best = null;
    for (var j = Math.max(1, m - p.rLook); j <= m - 1; j++) {
      var per = periods[j - 1];
      if (p.rMonths.indexOf(per.month) < 0) continue;
      var a = measured[j - 1];
      if (a && (best === null || cmp(a, best) > 0)) best = a;
    }
    return best === null ? ZERO : mul(p.rPct, best);
  }

  /** One billing month: determinants and the two modelled demand charges. */
  function billMonth(args) {
    var p = args.params;
    var days = q(args.days);
    var prorate = div(days, p.divisor);
    var floorT = mul(p.minT, args.C);
    var floorG = mul(p.minG, args.C);
    var BT = max(args.A, args.Rch, floorT);
    var BG = max(args.A, args.Rch, floorG);
    var T = mul(mul(p.pT, BT), prorate);
    var G = mul(mul(p.pG, BG), prorate);
    return {
      BT: BT, BG: BG, T: T, G: G, D: add(T, G),
      floorT$: mul(mul(p.pT, floorT), prorate),
      min$: minCharge(p, args.C, args.days)
    };
  }

  /** Minimum charges for capacity C over `days`: (minT x pT + minG x pG) x C x days / 30. */
  function minCharge(p, C, days) {
    return mul(mul(add(mul(p.minT, p.pT), mul(p.minG, p.pG)), C), div(q(days), p.divisor));
  }

  /** Contracted demand in month m after ramp. */
  function rampedC(p, m) {
    if (!p.ramp.length) return p.C;
    var yi = Math.min(Math.floor((m - 1) / 12), p.ramp.length - 1);
    return mul(p.C, p.ramp[yi]);
  }

  // ---------------------------------------------------------------- scenarios
  /**
   * scenario = {id, kind: 'S0'|'S1'|'S2', mode, mu, u, reduction: {enabled, noticeMonth}, mx}
   * Returns monthly rows and exact totals. Throws a readable error when the
   * 20% reduction would breach XXVII.E.3.c.
   */
  function runScenario(p, sc) {
    var periods = buildPeriods(p.start, p.term, sc.mode);
    var n = p.term;
    var origC = [], C = [], A = [];
    var reduction = null;
    var intIn = function (v, lo, hi, label) {
      if (typeof v !== 'number' || !Number.isInteger(v) || v < lo || v > hi) throw new Error(label + ' must be a whole number from ' + lo + ' to ' + hi + '.');
    };
    if (sc.kind === 'S1' && sc.reduction && sc.reduction.enabled) {
      var nm = sc.reduction.noticeMonth;
      intIn(nm, 1, n, 'Reduction notice month');
      if (p.ramp.length) throw new Error('The 20% reduction is not combined with a load ramp in this version: the tariff does not say which capacity a reduction during the ramp applies to.');
      var eff = nm + p.noticeMonths;
      if (eff > n) throw new Error('A notice served in month ' + nm + ' takes effect in month ' + eff + ', after the ' + n + '-month term; the reduction never applies.');
      reduction = { noticeMonth: nm, effectiveMonth: eff };
    }
    if (sc.kind === 'S1') {
      intIn(sc.mu, 1, n, 'Underutilization start month');
      var u = dec(sc.u);
      if (cmp(u, ZERO) < 0 || cmp(u, q(1)) > 0) throw new Error('Utilization must be between 0% and 100%.');
    }
    if (sc.kind === 'S2') intIn(sc.mx, 1, n - 1, 'Termination month');

    for (var m = 1; m <= n; m++) {
      var c0 = rampedC(p, m);
      origC.push(c0);
      var c = c0;
      if (reduction && m >= reduction.effectiveMonth) c = mul(c0, sub(q(1), p.reductionPct));
      C.push(c);
      var a = c0;
      // Spec 4.2: A_m = u x C_1, the contracted demand in month 1 (after any ramp).
      if (sc.kind === 'S1' && m >= sc.mu) a = mul(dec(sc.u), rampedC(p, 1));
      A.push(a);
    }

    if (reduction) {
      var reducedC = mul(p.C, sub(q(1), p.reductionPct));
      if (cmp(reducedC, q(25000)) < 0) throw new Error('Reduction refused in this model: contracted demand after the reduction (' + fmtKW(reducedC) + ' kW) would be below 25 MW, and GS-5 then stops applying (tariff p. 165, I.D.2).');
      var maxA = ZERO;
      for (var k = reduction.noticeMonth; k < reduction.effectiveMonth; k++) maxA = max(maxA, A[k - 1]);
      if (cmp(reducedC, maxA) < 0) {
        throw new Error('Reduction refused under tariff p. 7, XXVII.E.3.c: contract capacity after reduction (' + fmtKW(reducedC) +
          ' kW) would be less than the maximum measured demand over the 36-month notice period, months ' +
          reduction.noticeMonth + '-' + (reduction.effectiveMonth - 1) + ' (' + fmtKW(maxA) + ' kW, taking the scenario\'s measured on-peak demand as the maximum measured demand). Serve notice later or lower measured demand.');
      }
    }

    var servedThrough = sc.kind === 'S2' ? sc.mx : n;
    var rows = [];
    var tot = { D: ZERO, T: ZERO, G: ZERO, floorT: ZERO, minOrig: ZERO, exitE: ZERO, exitT: ZERO, days: 0 };
    for (m = 1; m <= n; m++) {
      var per = periods[m - 1];
      if (m > servedThrough) {
        var mc = minCharge(p, C[m - 1], per.days);
        var tf = mul(mul(mul(p.minT, C[m - 1]), p.pT), div(q(per.days), p.divisor));
        tot.exitE = add(tot.exitE, mc);
        tot.exitT = add(tot.exitT, tf);
        rows.push({ m: m, label: per.label, days: per.days, served: false, C: C[m - 1], A: ZERO, Rch: ZERO, BT: ZERO, BG: ZERO, T: ZERO, G: ZERO, D: ZERO, floorT$: tf, min$: mc });
        continue;
      }
      var rch = ratchet(periods, A, m, p);
      var b = billMonth({ params: p, A: A[m - 1], C: C[m - 1], Rch: rch, days: per.days });
      tot.D = add(tot.D, b.D); tot.T = add(tot.T, b.T); tot.G = add(tot.G, b.G);
      tot.floorT = add(tot.floorT, b.floorT$);
      tot.minOrig = add(tot.minOrig, minCharge(p, origC[m - 1], per.days));
      tot.days += per.days;
      rows.push({ m: m, label: per.label, days: per.days, served: true, C: C[m - 1], A: A[m - 1], Rch: rch, BT: b.BT, BG: b.BG, T: b.T, G: b.G, D: b.D, floorT$: b.floorT$, min$: b.min$ });
    }
    return { scenario: sc, periods: periods, rows: rows, totals: tot, reduction: reduction, servedThrough: servedThrough };
  }

  /** Collateral held after termination at the end of month mx. */
  function collateralAt(p, mx, preset) {
    var mva = div(p.kva, q(1000));
    var req = mul(p.collPerMVA, mva);
    var keep = preset === 'qualifying' ? sub(q(1), p.exemption) : q(1);
    var yearsLeft = Math.max(0, p.releaseYears - Math.floor(mx / 12));
    return { requirement: req, held: mul(mul(req, keep), q(yearsLeft, p.releaseYears)), yearsReleased: Math.floor(mx / 12) };
  }

  /**
   * The five outputs per scenario (spec 4.4) plus the transmission-only line.
   * `base` is the S0 run for the same deal.
   */
  function summarise(p, run, base, preset) {
    var sc = run.scenario;
    var out = {
      id: sc.id, kind: sc.kind, label: sc.label,
      billed: run.totals.D,
      revenueDifference: sub(base.totals.D, run.totals.D),
      exit: { status: 'not triggered', value: null, label: null },
      collateral: { status: 'not applicable', value: null, preset: preset },
      unsecured: { status: 'not applicable', value: null },
      residual: RESIDUAL_TEXT,
      transmission: { floor: run.totals.floorT, billed: run.totals.T, remainingFloorAfterExit: null }
    };
    if (sc.kind === 'S2') {
      var E = run.totals.exitE;
      var K = collateralAt(p, sc.mx, preset);
      out.exit = { status: 'value', value: E, label: 'filed rule (tariff p. 8, XXVII.E.4, first paragraph), two modelled components only; ESA terms and capacity reassignment not modelled' };
      out.collateral = { status: 'value', value: K.held, preset: preset, requirement: K.requirement, yearsReleased: K.yearsReleased };
      var U = sub(E, K.held);
      out.unsecured = { status: 'value', value: cmp(U, ZERO) > 0 ? U : ZERO };
      out.transmission.remainingFloorAfterExit = run.totals.exitT;
    } else if (run.reduction) {
      var fee = sub(run.totals.minOrig, run.totals.D);
      out.exit = {
        status: 'value', value: cmp(fee, ZERO) > 0 ? fee : ZERO,
        label: 'interpretation (tariff p. 8, XXVII.E.4, second paragraph), projected as if service ends when the 14-year term expires',
        caveat: "The clause defines the fee as the difference between nominal demand-charge payments and original-demand minimum charges; this tool reads 'payments' as all demand charges billed under the two modelled components, and assumes they are paid. Another reading is possible: crediting only the minimum charges of the reduced capacity gives a larger fee; counting PJM capacity charges as payments gives a smaller one."
      };
      out.collateral = { status: 'not modelled', value: null, preset: preset, note: 'No termination is modelled; the fee is computed at the end of the term.' };
      out.unsecured = { status: 'not modelled', value: null };
    }
    return out;
  }

  // ---------------------------------------------------------------- defaults
  var DEFAULT_SCENARIOS = {
    mu: 13, u: '0.5', reductionEnabled: false, noticeMonth: 13, mx: 60, preset: 'nonqualifying', mode: 'calendar'
  };

  function scenarioList(s) {
    return [
      { id: 'S0', kind: 'S0', label: 'Full load', mode: s.mode },
      { id: 'S1', kind: 'S1', label: 'Underutilization', mode: s.mode, mu: s.mu, u: s.u, reduction: { enabled: false } },
      s.reductionEnabled ? { id: 'S1b', kind: 'S1', label: 'Underutilization with 20% reduction', mode: s.mode, mu: s.mu, u: s.u, reduction: { enabled: true, noticeMonth: s.noticeMonth } } : null,
      { id: 'S2', kind: 'S2', label: 'Termination', mode: s.mode, mx: s.mx }
    ].filter(Boolean);
  }

  /**
   * Run every scenario for a deal. Returns runs, summaries, the transmission
   * front-page figures, and any per-scenario refusal messages.
   */
  function computeAll(data, s) {
    s = Object.assign({}, DEFAULT_SCENARIOS, s || {});
    var p = dealParams(data);
    var list = scenarioList(s);
    var base = runScenario(p, list[0]);
    var runs = {}, summaries = {}, refusals = {};
    list.forEach(function (sc) {
      try {
        var r = sc.kind === 'S0' ? base : runScenario(p, sc);
        runs[sc.id] = r;
        summaries[sc.id] = summarise(p, r, base, s.preset);
      } catch (e) { refusals[sc.id] = e.message; }
    });
    var bothPresets = null;
    if (runs.S2) {
      bothPresets = {
        nonqualifying: summarise(p, runs.S2, base, 'nonqualifying'),
        qualifying: summarise(p, runs.S2, base, 'qualifying')
      };
    }
    var floorT30 = mul(mul(p.minT, p.C), p.pT);
    var front = {
      floorT_30d: floorT30,
      floorT_365d: mul(floorT30, div(q(365), p.divisor)),
      floorT_term: base.totals.floorT,
      fullT_term: base.totals.T,
      termDays: base.totals.days,
      floorPerMW_365d: mul(mul(add(mul(p.minT, p.pT), mul(p.minG, p.pG)), q(1000)), div(q(365), p.divisor)),
      fullPerMW_365d: mul(mul(add(p.pT, p.pG), q(1000)), div(q(365), p.divisor))
    };
    return { params: p, settings: s, scenarios: list, runs: runs, summaries: summaries, refusals: refusals, s2Presets: bothPresets, front: front };
  }

  /**
   * Ratchet uplift: charges billed above max(measured, floor) because of the summer
   * ratchet, by component (transmission and generation).
   */
  function ratchetUplift(p, run) {
    var t = ZERO, g = ZERO, days = 0, first = null, last = null;
    run.rows.forEach(function (r) {
      if (!r.served) return;
      var pr = div(q(r.days), p.divisor);
      var upT = sub(r.BT, max(r.A, mul(p.minT, r.C)));
      var upG = sub(r.BG, max(r.A, mul(p.minG, r.C)));
      var hit = false;
      if (cmp(upT, ZERO) > 0) { t = add(t, mul(mul(p.pT, upT), pr)); hit = true; }
      if (cmp(upG, ZERO) > 0) { g = add(g, mul(mul(p.pG, upG), pr)); hit = true; }
      if (hit) { days += r.days; if (!first) first = r.label; last = r.label; }
    });
    return { value: add(t, g), transmission: t, generation: g, days: days, first: first, last: last };
  }

  /** Billed demand charges in one calendar year. */
  function billedInYear(run, year) {
    return sum(run.rows.filter(function (r) { return r.served && r.label.slice(-4) === String(year); }).map(function (r) { return r.D; }));
  }

  // ---------------------------------------------------------------- evidence
  function canonicalJSON(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canonicalJSON).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; })
      .map(function (k) { return JSON.stringify(k) + ':' + canonicalJSON(v[k]); }).join(',') + '}';
  }

  /** SHA-256 hex of a UTF-8 string via the Web Crypto API. */
  function sha256(text) {
    var c = (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
    if (!c || !c.subtle) return Promise.reject(new Error('Web Crypto API is not available in this context.'));
    var bytes = new TextEncoder().encode(text);
    return c.subtle.digest('SHA-256', bytes).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  var LIMITS = [
    'Two base demand components only: transmission demand and on-peak generation demand. Not included: PJM capacity, off-peak generation demand, kWh charges, rkVA, the basic customer charge, riders.',
    'Rates held constant at 1 Jan 2027 levels.',
    'Unity power factor only: 1 MW = 1 MVA. The tariff states minimums and collateral on kVA capacity; other power factors depend on ESA terms not in the record.',
    'Assumes the customer stays on GS-5 throughout: contracted demand of 25 MW or more and the load-factor condition of tariff p. 165, I.D, which this tool does not test.',
    'A contract reduction needs the Company\'s express written consent (tariff p. 165, I.C); S1b assumes it is given. The reduction check takes the scenario\'s measured on-peak demand as the maximum measured demand in all hours.',
    'The exit obligation and collateral cover the two modelled components under the tariff only; ESA terms and capacity reassignment are not modelled.',
    'Nominal, undiscounted dollars.',
    'Contractual floors and billed revenue only. These are not costs.',
    'No ESA or construction-letter terms are modelled; none were available.',
    'The minimum contract exit fee arithmetic (tariff p. 8, XXVII.E.4, second paragraph) is an interpretation.',
    'The summer ratchet uses only the scenario\'s own measured history after the ESA start.',
    'Transmission voltage only; distribution demand is not billed at 69 kV and above.',
    'Collateral is assumed collectible in full when computing the unsecured exit obligation.',
    'Not legal or financial advice.',
    'Symmetric by construction: a scenario in which the customer pays every dollar of its obligations reads exactly like one in which it does not.'
  ];

  var UNKNOWNS = [
    'The connection cost itself (no project cost is in the record used here).',
    'Whether the proposed credit would be applied to floor revenue or to expected actual revenue.',
    'Whether exit-fee receipts offset anything: the Final Order defers their ratemaking treatment (order p. 24, fn. 97).',
    'The signed ESA and construction-letter terms for any project.',
    'Who bears any residual: neither the order nor the tariff says.'
  ];

  /** Plain-number view of a summary for JSON. */
  function summaryToJSON(sm) {
    var v = function (x) { return x === null || x === undefined ? null : usd(x); };
    return {
      id: sm.id, label: sm.label,
      demand_charges_billed_usd: v(sm.billed),
      demand_charge_revenue_difference_vs_full_load_usd: v(sm.revenueDifference),
      contractual_exit_obligation: { status: sm.exit.status, usd: v(sm.exit.value), label: sm.exit.label, caveat: sm.exit.caveat || null },
      available_collateral: { status: sm.collateral.status, usd: v(sm.collateral.value), preset: sm.collateral.preset },
      unsecured_exit_obligation: { status: sm.unsecured.status, usd: v(sm.unsecured.value), assumes: 'collateral is collectible' },
      residual_infrastructure_cost_and_allocation: 'UNDETERMINED',
      transmission_only: {
        floor_usd: v(sm.transmission.floor), billed_usd: v(sm.transmission.billed),
        remaining_floor_after_exit_usd: v(sm.transmission.remainingFloorAfterExit)
      }
    };
  }

  function rowToJSON(r) {
    return {
      m: r.m, period: r.label, days: r.days, served: r.served,
      contracted_kw: toNum(r.C), measured_kw: toNum(r.A), ratchet_kw: toNum(r.Rch),
      transmission_billing_kw: toNum(r.BT), generation_billing_kw: toNum(r.BG),
      transmission_usd: usd(r.T), generation_usd: usd(r.G), demand_charges_usd: usd(r.D),
      transmission_floor_usd: usd(r.floorT$), minimum_charges_usd: usd(r.min$)
    };
  }

  function evidenceInputs(data, settings) {
    return { deal: data, scenario_settings: settings };
  }

  /** Build the evidence object (spec 4.5). Returns a Promise. */
  function buildEvidence(data, result, generatedAt) {
    var inputs = evidenceInputs(data, result.settings);
    return sha256(canonicalJSON(inputs)).then(function (hash) {
      var results = {};
      result.scenarios.forEach(function (sc) {
        if (result.refusals[sc.id]) { results[sc.id] = { refused: result.refusals[sc.id], residual_infrastructure_cost_and_allocation: 'UNDETERMINED' }; return; }
        var o = summaryToJSON(result.summaries[sc.id]);
        o.monthly = result.runs[sc.id].rows.map(rowToJSON);
        results[sc.id] = o;
      });
      var sources = [];
      Object.keys(data.fields).forEach(function (k) {
        var f = data.fields[k];
        if (f.type === 'filed' || (f.source && f.page)) {
          var src = data.sources[f.source];
          sources.push({ field: k, doc: src ? src.doc : f.source, page: f.page, section: f.section || null, url: src ? src.url + '#page=' + String(f.page).split('-')[0] : null });
        }
      });
      return {
        engine_version: ENGINE_VERSION,
        generated_at: generatedAt,
        inputs: inputs,
        inputs_sha256: hash,
        scenarios: result.scenarios,
        results: results,
        limits: LIMITS.slice(),
        unknowns: UNKNOWNS.slice(),
        sources: sources
      };
    });
  }

  return {
    ENGINE_VERSION: ENGINE_VERSION,
    RESIDUAL_TEXT: RESIDUAL_TEXT,
    LIMITS: LIMITS,
    UNKNOWNS: UNKNOWNS,
    DEFAULT_SCENARIOS: DEFAULT_SCENARIOS,
    // exact arithmetic
    q: q, dec: dec, add: add, sub: sub, mul: mul, div: div, cmp: cmp, toCents: toCents, usd: usd, fmtUSD: fmtUSD, fmtKW: fmtKW, toNum: toNum,
    // spec API
    validateDeal: validateDeal, dealParams: dealParams, buildPeriods: buildPeriods, ratchet: ratchet, billMonth: billMonth,
    minCharge: minCharge, runScenario: runScenario, summarise: summarise, collateralAt: collateralAt,
    computeAll: computeAll, ratchetUplift: ratchetUplift, billedInYear: billedInYear,
    canonicalJSON: canonicalJSON, sha256: sha256, buildEvidence: buildEvidence, evidenceInputs: evidenceInputs,
    summaryToJSON: summaryToJSON
  };
});
