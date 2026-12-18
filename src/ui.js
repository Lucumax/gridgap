/* gridgap page controller. Classic script; reads globalThis.GRIDGAP_DATA and globalThis.GridGap. */
(function () {
  'use strict';
  var G = globalThis.GridGap;
  var FILED = JSON.parse(JSON.stringify(globalThis.GRIDGAP_DATA));
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var T = 'tariff-261030057', O = 'order-251140150', N = 'notice-PUR-2026-00131';
  var ABBR = {}; ABBR[T] = 'T'; ABBR[O] = 'O'; ABBR[N] = 'N';
  // Cite keys: [source, page, what]
  var CITE = {
    acc: [T, 1, 'SCC acceptance letter, 14 Oct 2026'],
    rT: [T, 168, 'GS-5 II.B.3.c: transmission demand $2.310/kW, transmission voltage'],
    rG: [T, 167, 'GS-5 II.B.1.a.3: on-peak generation demand $7.096/kW, transmission voltage'],
    minT: [T, 169, 'GS-5 VI.A.3: transmission billing demand at least 85% of contracted demand'],
    minG: [T, 170, 'GS-5 VI.B.1.c: on-peak generation billing demand at least 60% of contracted demand'],
    rch: [T, 169, 'GS-5 VI.A.2 and VI.B.1.b: 75% summer ratchet'],
    pro: [T, 171, 'GS-5 VII: charges multiplied by actual days and divided by 30'],
    term: [T, 6, 'XXVII.E.1: 14-year initial contract term'],
    kva: [T, 4, 'XXVII.C: minimums on kVA capacity of the normal facilities'],
    coll: [T, 4, 'XXVII.D.1: $1.5 million per MVA; 70% exemption for qualifying credit'],
    rel: [T, 6, 'XXVII.D.6: 1/14 of the requirement released each contract year'],
    red: [T, 7, 'XXVII.E.3: one-time 20% reduction on 36 months notice; measured-demand constraint'],
    exit: [T, 8, 'XXVII.E.4: exit fee = remaining minimum charges at rates in effect at termination'],
    minfee: [T, 8, 'XXVII.E.4, second paragraph: minimum contract exit fee after a 20% reduction'],
    volt: [T, 169, 'GS-5 IV.A: distribution demand billed only below 69 kV'],
    fn97: [O, 24, 'Final Order fn. 97: exit-fee ratemaking treatment deferred to future biennial reviews'],
    ordColl: [O, 25, 'Final Order: collateral $1.5 million/MW'],
    ciac: [N, 2, 'PUR-2026-00131: proposed 100 MW threshold and 14-year, 85% transmission revenue credit'],
    due: [N, 8, 'PUR-2026-00131 Ordering Paragraph 8: comments due 12 Jan 2027']
  };
  // Editable filed inputs each figure depends on, so an edited-run warning appears on every
  // figure an edit changes (and only those). A figure with no declared list depends on all.
  var F_RT = 'rate.transmission_demand_usd_per_kw_30d', F_RG = 'rate.onpeak_generation_usd_per_kw_30d',
    F_MT = 'min_pct.transmission', F_MG = 'min_pct.generation', F_CO = 'collateral_usd_per_mva';
  var DEMAND = [F_RT, F_RG, F_MT, F_MG], ALL_EDITABLE = DEMAND.concat([F_CO]);
  var DEPS = {
    floorT: [F_RT, F_MT], fullT: [F_RT], perMW: [F_RT, F_MT], remT: [F_RT, F_MT],
    billed: DEMAND, diff: DEMAND, ratchet: DEMAND, exit: DEMAND, minfee: DEMAND,
    coll: [F_CO], unsec: ALL_EDITABLE
  };
  var SETS = {
    floorT: ['rT', 'minT', 'pro', 'term'],
    fullT: ['rT', 'pro', 'term'],
    billed: ['rT', 'rG', 'minT', 'minG', 'rch', 'pro'],
    diff: ['rT', 'rG', 'minT', 'minG', 'rch', 'pro'],
    ratchet: ['rch', 'rG', 'pro'],
    exit: ['exit', 'rT', 'rG', 'minT', 'minG', 'pro'],
    minfee: ['minfee', 'rT', 'rG', 'minT', 'minG', 'pro'],
    coll: ['coll', 'rel', 'kva'],
    unsec: ['exit', 'coll', 'rel'],
    remT: ['exit', 'rT', 'minT', 'pro'],
    perMW: ['rT', 'minT', 'pro'],
    floor30: ['minT', 'minG', 'rT', 'rG', 'pro'],
    full30: ['rT', 'rG', 'pro'],
    floorAll: ['minT', 'minG', 'rT', 'rG', 'pro', 'term'],
    total: ['exit', 'rT', 'rG', 'minT', 'minG', 'pro']
  };
  DEPS.floor30 = DEMAND; DEPS.full30 = [F_RT, F_RG]; DEPS.floorAll = DEMAND; DEPS.total = DEMAND;

  function url(key) { var c = CITE[key]; return FILED.sources[c[0]].url + '#page=' + c[1]; }
  function pageTag(keys) {
    var seen = {}, groups = {};
    keys.forEach(function (k) {
      var c = CITE[k]; var id = c[0] + ':' + c[1];
      if (seen[id]) return; seen[id] = 1;
      (groups[c[0]] = groups[c[0]] || []).push(k);
    });
    return '<span class="pg">' + Object.keys(groups).map(function (src) {
      var ks = groups[src].sort(function (a, b) { return CITE[a][1] - CITE[b][1]; });
      var runs = [];
      ks.forEach(function (k) { var last = runs[runs.length - 1]; if (last && CITE[k][1] === CITE[last[last.length - 1]][1] + 1) last.push(k); else runs.push([k]); });
      return ABBR[src] + ' ' + runs.map(function (run) {
        var a = CITE[run[0]][1], b = CITE[run[run.length - 1]][1];
        return '<a href="' + esc(url(run[0])) + '" target="_blank" rel="noopener" title="' + esc(run.map(function (k) { return 'p. ' + CITE[k][1] + ': ' + CITE[k][2]; }).join('\n')) + '">' + (a === b ? a : a + '-' + b) + '</a>';
      }).join(', ');
    }).join('; ') + '</span>';
  }
  function titleOf(keys, deps) {
    var used = (state.edited || []).filter(function (f) { return (deps || ALL_EDITABLE).indexOf(f) >= 0; });
    var pre = used.length ? 'Computed with USER-EDITED inputs (' + used.join(', ') + '); the linked pages hold the filed values, not the ones used.\n' : '';
    return pre + keys.map(function (k) { var c = CITE[k]; return ABBR[c[0]] + ' p. ' + c[1] + ': ' + c[2]; }).join('\n');
  }
  /** Percentage with up to 6 decimals, never rounded to 0% for a nonzero value. */
  function fmtPct(r) {
    var v = G.toNum(G.mul(G.dec(r), G.q(100)));
    var s = v.toFixed(6).replace(/\.?0+$/, '');
    if (s === '0' && v !== 0) s = v.toPrecision(3);
    return s + '%';
  }
  /** Limits text for the active run: the constant-rates line says so when rates are edited. */
  function limitsFor() {
    return G.LIMITS.map(function (l) {
      var ed = state.edited || [];
      var rates = ed.filter(function (k) { return /^rate\./.test(k); }), other = ed.filter(function (k) { return !/^rate\./.test(k); });
      if (/^Rates held constant/.test(l) && (rates.length || other.length)) {
        return (rates.length ? 'Rates held constant at the values entered. USER-EDITED rates differ from the filed 1 Jan 2027 values: ' + rates.join(', ') + '.' : l) +
          (other.length ? ' USER-EDITED filed values other than rates: ' + other.join(', ') + '.' : '');
      }
      return l;
    });
  }
  /** One line naming the active run, so customised results are never read as the default question. */
  function activeRun(r) {
    var s = r.settings, p = r.params;
    var c1 = p.ramp.length ? G.mul(p.C, p.ramp[0]) : p.C;
    var parts = ['S1 measured demand ' + fmtPct(s.u) + ' of month-1 contracted demand (' + kw(G.mul(G.dec(s.u), c1)) + ' kW) from month ' + s.mu];
    if (s.reductionEnabled) parts.push('S1b 20% reduction notice in month ' + s.noticeMonth);
    parts.push('S2 service ends after month ' + s.mx);
    parts.push('credit preset ' + s.preset);
    parts.push(state.edited && state.edited.length ? 'USER-EDITED filed values: ' + state.edited.join(', ') : 'all filed values as accepted');
    return 'Active run: ' + parts.join('; ') + '.';
  }
  /** A number that links to its first filed source, followed by every page it rests on. */
  function n(text, set, opts) {
    var keys = typeof set === 'string' ? SETS[set] : set;
    var a = '<a class="num" href="' + esc(url(keys[0])) + '" target="_blank" rel="noopener" title="' + esc(titleOf(keys, typeof set === 'string' ? DEPS[set] : (opts && opts.deps))) + '">' + esc(text) + '</a>';
    return (opts && opts.noTag) ? a : a + pageTag(keys);
  }
  var $$ = function (r) { return G.fmtUSD(r); };
  var kw = function (r) { return G.fmtKW(r); };

  // ---------------------------------------------------------------- state
  var state = { data: null, settings: null, result: null, hash: null, generatedAt: null };

  /** Read a numeric input; blank or non-numeric input is an error, never a silent zero. */
  function need(id, label, opts) {
    var raw = String($(id).value).trim();
    if (raw === '') throw new Error(label + ' is blank.');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(raw)) throw new Error(label + ' is not a plain number: "' + raw + '".');
    var v = Number(raw);
    if (opts && opts.integer && !Number.isInteger(v)) throw new Error(label + ' must be a whole number of months.');
    if (opts && opts.min !== undefined && v < opts.min) throw new Error(label + ' must be at least ' + opts.min + '.');
    if (opts && opts.max !== undefined && v > opts.max) throw new Error(label + ' must be at most ' + opts.max + '.');
    var dp = (raw.split('.')[1] || '').length;
    if (dp > 6) throw new Error(label + ' has more than 6 decimal places.');
    return raw;
  }

  /**
   * Put an edited filed value into the working data. If it differs exactly from the filed
   * value, the field becomes user_input and keeps the filed value, source and page beside it,
   * so the evidence file and exhibit never present an edited number as filed.
   */
  function setFiled(f, key, raw, scale) {
    var filed = FILED.fields[key];
    var v = G.div(G.dec(raw), G.q(scale));
    if (G.cmp(v, G.dec(filed.value)) === 0) return;
    f[key] = {
      value: G.toNum(v), unit: filed.unit, type: 'user_input', source: 'user', page: null, section: null, quote: null,
      note: 'USER-EDITED: replaces the filed value ' + filed.value + ' (' + ABBR[filed.source] + ' p. ' + filed.page + ', ' + filed.section + ').',
      filed_value: filed.value, filed_source: filed.source, filed_page: filed.page
    };
  }
  var pct = function (raw) { return G.toNum(G.div(G.dec(raw), G.q(100))); };

  function readForm() {
    var d = JSON.parse(JSON.stringify(FILED));
    var f = d.fields;
    f.contracted_demand_kw.value = G.toNum(G.mul(G.dec(need('in-mw', 'Contracted demand (MW)', { min: 25, max: 10000 })), G.q(1000)));
    var st = $('in-start').value; if (!st) throw new Error('ESA start month is blank.');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(st)) throw new Error('ESA start month must look like 2027-01.');
    f.esa_start_date.value = st + '-01';
    var ramp = $('in-ramp').value.trim();
    var rampParts = ramp.split(/[,\s]+/).filter(Boolean);
    if (ramp && !rampParts.length) throw new Error('Load ramp has no percentages. Leave it blank for 100% at connection.');
    f.ramp_schedule.value = rampParts.map(function (x) {
      if (!/^\d+(\.\d{1,6})?$/.test(x) || Number(x) > 100) throw new Error('Load ramp entries must be percentages from 0 to 100 with at most 6 decimals, e.g. 25, 50, 75, 100.');
      return pct(x);
    });
    setFiled(f, 'rate.transmission_demand_usd_per_kw_30d', need('in-pT', 'Transmission demand rate', { min: 0, max: 1000 }), 1);
    setFiled(f, 'rate.onpeak_generation_usd_per_kw_30d', need('in-pG', 'On-peak generation demand rate', { min: 0, max: 1000 }), 1);
    setFiled(f, 'min_pct.transmission', need('in-minT', 'Transmission minimum', { min: 0, max: 100 }), 100);
    setFiled(f, 'min_pct.generation', need('in-minG', 'Generation minimum', { min: 0, max: 100 }), 100);
    setFiled(f, 'collateral_usd_per_mva', need('in-coll', 'Collateral per MVA', { min: 0, max: 100000000 }), 1);
    f.credit_preset.value = $('in-preset').value;
    var s = {
      mu: Number(need('in-mu', 'Underutilization start month', { integer: true, min: 1, max: 168 })),
      u: String(pct(need('in-u', 'Measured demand after underutilization starts', { min: 0, max: 100 }))),
      reductionEnabled: $('in-red').checked,
      noticeMonth: $('in-red').checked ? Number(need('in-notice', 'Reduction notice month', { integer: true, min: 1, max: 132 })) : G.DEFAULT_SCENARIOS.noticeMonth,
      mx: Number(need('in-mx', 'Termination month', { integer: true, min: 1, max: 167 })), preset: $('in-preset').value, mode: $('in-mode').value
    };
    return { data: d, settings: s };
  }

  var OUTPUT_IDS = ['answers', 'tbl-scenarios', 'tbl-transmission', 'tbl-monthly', 'exhibit', 'facts', 'chart', 'tot', 'legend', 'tbl-provenance', 'open-list', 'residual', 'sel-month-sc', 'chart-note'];
  function clearOutputs() {
    OUTPUT_IDS.forEach(function (id) { $(id).innerHTML = ''; });
    $('answers').innerHTML = '<article class="card"><h3>No results</h3><p>Fix the input named in the red banner above. Nothing is shown while any input is invalid, so no stale number stays on screen.</p></article>';
    $('tot').textContent = 'No results: fix the input named in the red banner. Nothing is shown while any input is invalid.';
    $('headline').textContent = 'No figures while an input is invalid.';
    $('deal-line').textContent = 'No case is shown while an input is invalid.';
    $('tab-full').textContent = 'Full load'; $('tab-half').textContent = 'Lower load'; $('tab-leave').textContent = 'Leaves early';
    $('chart-sub').textContent = 'No chart while an input is invalid.';
    $('limits').innerHTML = '';
    state.result = null; state.hash = null; state.hero = null; state.generatedAt = null; state.snapshot = null; state.renderId = (state.renderId || 0) + 1;
    renderFoot();
  }

  function fillForm() {
    var f = FILED.fields, s = G.DEFAULT_SCENARIOS;
    $('in-mw').value = f.contracted_demand_kw.value / 1000;
    $('in-pf').value = f.power_factor.value;
    $('in-start').value = f.esa_start_date.value.slice(0, 7);
    $('in-ramp').value = (f.ramp_schedule.value || []).map(function (x) { return x * 100; }).join(', ');
    $('in-pT').value = f['rate.transmission_demand_usd_per_kw_30d'].value.toFixed(3);
    $('in-pG').value = f['rate.onpeak_generation_usd_per_kw_30d'].value.toFixed(3);
    $('in-minT').value = Math.round(f['min_pct.transmission'].value * 100);
    $('in-minG').value = Math.round(f['min_pct.generation'].value * 100);
    $('in-coll').value = f.collateral_usd_per_mva.value;
    $('in-preset').value = f.credit_preset.value;
    $('in-mu').value = s.mu; $('in-u').value = Number(s.u) * 100;
    $('in-red').checked = s.reductionEnabled; $('in-notice').value = s.noticeMonth;
    $('in-mx').value = s.mx; $('in-mode').value = s.mode;
  }

  var FILED_INPUTS = [
    ['in-pT', 'rate.transmission_demand_usd_per_kw_30d', 1], ['in-pG', 'rate.onpeak_generation_usd_per_kw_30d', 1],
    ['in-minT', 'min_pct.transmission', 100], ['in-minG', 'min_pct.generation', 100], ['in-coll', 'collateral_usd_per_mva', 1]
  ];
  function editedFiled() {
    var out = [];
    FILED_INPUTS.forEach(function (x) {
      var el = $(x[0]);
      var raw = String(el.value).trim();
      var same = false;
      try { same = raw !== '' && G.cmp(G.div(G.dec(raw), G.q(x[2])), G.dec(FILED.fields[x[1]].value)) === 0; } catch (e) { same = false; }
      el.classList.toggle('edited', !same);
      if (!same) out.push(x[1]);
    });
    return out;
  }

  // ---------------------------------------------------------------- render
  function render() {
    state.renderedRev = state.formRev;
    var err = $('banner-error');
    var form;
    var edited = editedFiled();
    $('banner-edited').hidden = edited.length === 0;
    state.edited = edited;
    try {
      form = readForm();
      state.result = G.computeAll(form.data, form.settings);
      state.data = form.data; state.settings = state.result.settings;
      err.hidden = true;
    } catch (e) {
      err.textContent = 'Cannot compute with these inputs. ' + e.message;
      err.hidden = false;
      clearOutputs();
      state.hashPromise = Promise.reject(e);
      state.hashPromise.catch(function () {});
      return;
    }
    state.generatedAt = new Date().toISOString();
    state.hash = null;
    state.renderId = (state.renderId || 0) + 1;
    state.snapshot = { id: state.renderId, data: state.data, result: state.result };
    try {
      renderFront();
      renderHero();
      renderScenarios();
      renderMonthly();
      renderLimits();
      renderProvenance();
      renderExhibit();
    } catch (e) {
      err.textContent = 'Cannot display results for these inputs. ' + e.message;
      err.hidden = false;
      clearOutputs();
      state.hashPromise = Promise.reject(e);
      state.hashPromise.catch(function () {});
      return;
    }
    updateHash();
  }

  function dealLine(r) {
    var p = r.params, d = state.data.fields;
    var mw = G.toNum(p.C) / 1000, mva = G.toNum(p.kva) / 1000;
    var ramp = p.ramp.length ? 'ramp ' + p.ramp.map(function (x) { return Math.round(G.toNum(x) * 100) + '%'; }).join('/') + ' by contract year' : 'no ramp (100% at connection)';
    return fmtNum(mw) + ' MW contracted demand, ' + fmtNum(mva) + ' MVA at power factor ' + d.power_factor.value +
      ', transmission voltage (69 kV or above), ESA starting ' + monthLabel(p.start) + ', ' + ramp +
      ', two base demand components only, nominal and undiscounted, rates held constant.' +
      (r.settings.mode === 'fixture' ? ' Billing periods: 168 fixture periods of 30 days.' : ' Billing periods: calendar months with actual days.');
  }
  function fmtNum(x) { return (Math.round(x * 1000) / 1000).toLocaleString('en-US'); }
  function monthLabel(iso) { var b = G.buildPeriods(iso, 1, 'calendar')[0]; return b.label; }

  function renderFront() {
    var r = state.result, p = r.params, f = r.front, s = r.settings;
    var mw = G.div(p.C, G.q(1000));
    $('deal-line').textContent = 'Deal shown: ' + dealLine(r) + ' ' + activeRun(r);

    var cards = [];
    var ramped = p.ramp.length > 0;
    // 1. transmission floor
    cards.push('<article class="card"><h3>1. Transmission floor (benchmark)</h3>' +
      '<div class="lead">' + n($$(f.floorT_term), 'floorT') + '</div>' +
      '<p>over the 14-year term (' + r.runs.S0.totals.days.toLocaleString('en-US') + ' billing days at ' + (ramped ? fmtPct(p.minT) + ' of contracted demand in each month, following the ramp' : kw(G.mul(p.minT, p.C)) + ' kW') + ').</p>' +
      '<p>' + n($$(f.floorT_30d), 'floorT') + ' per 30 days; ' + n($$(f.floorT_365d), 'floorT') + ' per 365 days (' +
      n($$(G.div(f.floorT_365d, mw)), 'perMW') + ' per MW)' + (ramped ? ' at full contracted demand, after the ramp' : '') + '.</p>' +
      '<p>Full-load transmission revenue over the same term: ' + n($$(f.fullT_term), 'fullT') + '.</p></article>');

    // 2. underutilization
    var s0 = r.summaries.S0, s1 = r.summaries.S1, run1 = r.runs.S1;
    var uPct = fmtPct(s.u).replace('%', '');
    var c2 = '<article class="card"><h3>2. At ' + uPct + '% of ' + (ramped ? 'month-1 ' : '') + 'contracted demand from month ' + s.mu + '</h3>';
    if (s1) {
      var binds = run1.rows.filter(function (row) { return row.m >= s.mu; }).every(function (row) { return G.cmp(row.BT, G.mul(p.minT, row.C)) === 0; });
      var up = G.ratchetUplift(p, run1);
      var dir = G.cmp(s1.billed, s0.billed);
      var move = dir < 0 ? 'fall from ' : dir > 0 ? 'rise from ' : 'stay at ';
      c2 += '<div class="lead">' + n($$(s1.revenueDifference), 'diff') + '</div>' +
        '<p>demand-charge revenue difference versus full load (full load minus this scenario). Total billed demand charges ' + move + n($$(s0.billed), 'billed') + (dir === 0 ? '' : ' to ' + n($$(s1.billed), 'billed')) + '.</p>' +
        (binds ? (function () {
            var aRow = run1.rows[s.mu - 1], fl = G.mul(p.minT, aRow.C), rel = G.cmp(fl, aRow.A);
            return '<p>Transmission is billed at its floor (' + (ramped ? fmtPct(p.minT) + ' of contracted demand' : kw(fl) + ' kW') + ') in every month from month ' + s.mu + ', ' +
              (rel > 0 ? 'above' : 'equal to') + ' measured demand of ' + kw(aRow.A) + ' kW in month ' + s.mu + '.</p>';
          })()
          : '<p>Transmission billed over the term: ' + n($$(s1.transmission.billed), 'billed') + ', against a floor of ' + n($$(s1.transmission.floor), 'floorT') + '.</p>') +
        (G.cmp(up.value, G.q(0)) > 0
          ? '<p>The summer ratchet keeps ' + n($$(up.value), 'ratchet') + ' of demand charges billed in ' + up.first + ' to ' + up.last + ' (' + up.days + ' days; generation ' + n($$(up.generation), ['rch', 'rG', 'pro'], { deps: [F_RG, F_MG] }) + ', transmission ' + n($$(up.transmission), ['rch', 'rT', 'pro'], { deps: [F_RT, F_MT] }) + '). It is in the billed total, so it reduces the revenue difference by that amount.</p>'
          : '<p>The summer ratchet does not lift any bill above the higher of measured demand and the floor in this scenario.</p>');
    } else {
      c2 += '<p>' + esc(r.refusals.S1 || 'Not computed.') + '</p>';
    }
    cards.push(c2 + '</article>');

    // 3. termination
    var c3 = '<article class="card"><h3>3. Service ends after month ' + s.mx + '</h3>';
    if (r.s2Presets) {
      var nq = r.s2Presets.nonqualifying, ql = r.s2Presets.qualifying;
      c3 += '<div class="lead">' + n($$(nq.exit.value), 'exit') + '</div>' +
        '<p>contractual exit obligation, both components (remaining minimum charges, months ' + (s.mx + 1) + '-' + p.term + ').</p>' +
        '<p>Remaining transmission floor: ' + n($$(nq.transmission.remainingFloorAfterExit), 'remT') + '.</p>' +
        '<p>Collateral then held: ' + n($$(nq.collateral.value), 'coll') + ' (no exemption) or ' + n($$(ql.collateral.value), 'coll') + ' (70% exemption), after ' + nq.collateral.yearsReleased + ' annual releases of 1/14.</p>' +
        '<p>Unsecured exit obligation, assuming collateral is collectible: ' + n($$(nq.unsecured.value), 'unsec') + ' or ' + n($$(ql.unsecured.value), 'unsec') + '.</p>';
    } else {
      c3 += '<p>' + esc(r.refusals.S2 || 'Not computed.') + '</p>';
    }
    cards.push(c3 + '</article>');

    $('answers').innerHTML = cards.join('');
    // what the record leaves open: text, never a number
    $('residual').textContent = G.RESIDUAL_TEXT;
    $('open-list').innerHTML = G.UNKNOWNS.map(function (u, i) { return '<li>' + esc(u) + (i === 2 ? pageTag(['fn97']) : '') + '</li>'; }).join('') +
      '<li>Whether Dominion’s proposal in PUR-2026-00131 is approved: pending' + pageTag(['ciac', 'due']) + '.</li>';
  }

  // ---------------------------------------------------------------- hero: headline, paths, chart, key figures
  var VIEWS = ['full', 'half', 'leave'];
  var ui = { view: 'leave', det: null, theme: 'auto' };
  var fmtM = function (r) { return globalThis.GridGapChart.money(G.toNum(r) / 1e6); };
  /** Whole dollars without ".00"; cents kept when there are any. */
  var dollars = function (r) { var s = $$(r); return /\.00$/.test(s) ? s.slice(0, -3) : s; };
  var pctOf = function (r) { return fmtPct(r).replace(/%$/, ''); };
  function yearsPhrase(m) { return m % 12 === 0 ? (m / 12) + (m === 12 ? ' year' : ' years') : m + (m === 1 ? ' month' : ' months'); }
  function afterPhrase(m) { return m % 12 === 0 ? 'after year ' + (m / 12) : 'after month ' + m; }
  function link(text, set) { return n(text, set, { noTag: true }); }
  function srcLink(text, key) { return '<a href="' + esc(url(key)) + '" target="_blank" rel="noopener" title="' + esc(titleOf([key], [])) + '">' + esc(text) + '</a>'; }
  function calcChip(deps) {
    var used = (state.edited || []).filter(function (f) { return deps.indexOf(f) >= 0; });
    return used.length ? '<span class="chip warn">computed with edited inputs</span>' : '<span class="chip">computed from filed tariff</span>';
  }
  var GLOSS = {
    demand: 'Monthly charges per kW of billing demand for transmission service and on-peak generation, under Schedule GS-5 (tariff pp. 167-168).',
    floor: 'For the two modelled demand charges: billing demand cannot fall below the filed 85% (transmission) or 60% (on-peak generation) of the month’s contracted demand, and charges are prorated by the days in the month (tariff pp. 169-171). Applies while the customer stays on GS-5.',
    exit: 'If service ends early, the exit fee is the minimum charges for the terminated capacity over the rest of the 14-year term, at the rates in effect at termination (tariff p. 8, XXVII.E.4). Modelled here with rates held constant.',
    coll: 'Security the customer posts: $1.5 million per MVA of contracted capacity, released 1/14 a year (tariff pp. 4, 6).',
    exempt: 'A customer with qualifying credit posts 30% of the collateral requirement instead of 100% (tariff p. 4, XXVII.D.1).',
    min85: 'The notice’s phrase for the revenue basis of the proposed credit (PUR-2026-00131, notice p. 2).'
  };
  var gl = function (text, key) { return '<span class="u" tabindex="0" role="note" aria-label="' + esc(text + ': ' + GLOSS[key]) + '" data-def="' + esc(GLOSS[key]) + '">' + esc(text) + '</span>'; };

  function cumul(run, f, upto) {
    var a = G.q(0), pts = [[0, 0]], ex = [a];
    run.rows.forEach(function (row) {
      if (upto !== undefined && row.m > upto) return;
      a = G.add(a, f(row)); pts.push([row.m, G.toNum(a) / 1e6]); ex.push(a);
    });
    return { pts: pts, exact: ex };
  }
  function halfLabel(s) { return G.cmp(G.dec(s.u), G.q(1, 2)) === 0 ? 'Half load' : fmtPct(s.u) + ' load'; }
  function leaveLabel(s) { return 'Full load for ' + yearsPhrase(s.mx) + ', then leaves'; }

  /** Everything the hero, the chart and the exhibit need, computed once per render. */
  function heroData() {
    var r = state.result, p = r.params, s = r.settings, S0 = r.runs.S0;
    var div30 = Number(p.divisor.n) / Number(p.divisor.d);
    var h = { r: r, p: p, s: s };
    h.full = cumul(S0, function (row) { return row.D; });
    h.floor = cumul(S0, function (row) { return G.minCharge(p, row.C, row.days); });
    h.trans = cumul(S0, function (row) { return row.floorT$; });
    h.floor30 = G.minCharge(p, p.C, div30);
    h.full30 = G.mul(G.add(p.pT, p.pG), p.C);
    h.share = G.cmp(h.full30, G.q(0)) === 0 ? null : Math.round(G.toNum(G.div(h.floor30, h.full30)) * 100);
    h.fullEnd = h.full.exact[h.full.exact.length - 1];
    h.floorEnd = h.floor.exact[h.floor.exact.length - 1];
    h.transEnd = h.trans.exact[h.trans.exact.length - 1];
    if (r.runs.S1) {
      h.half = cumul(r.runs.S1, function (row) { return row.D; });
      h.halfEnd = h.half.exact[h.half.exact.length - 1];
      h.up = G.ratchetUplift(p, r.runs.S1);
      var lab = function (l) { return r.runs.S1.rows.filter(function (row) { return row.label === l; })[0].m; };
      h.ratchet = G.cmp(h.up.value, G.q(0)) > 0 ? { m1: lab(h.up.first), m2: lab(h.up.last), up: h.up } : null;
    }
    if (r.runs.S2) {
      h.paid = cumul(r.runs.S2, function (row) { return row.D; }, s.mx);
      h.paidEnd = h.paid.exact[h.paid.exact.length - 1];
      h.exitE = r.summaries.S2.exit.value;
      h.total = G.add(h.paidEnd, h.exitE);
      h.floorAtMx = h.floor.exact[s.mx];
      h.equal = G.cmp(h.exitE, G.sub(h.floorEnd, h.floorAtMx)) === 0;
    }
    return h;
  }

  function chartModel(h, view) {
    var p = h.p, s = h.s;
    var y = Number(p.start.slice(0, 4)), mi = Number(p.start.slice(5, 7)) - 1;
    var minT = pctOf(p.minT);
    var model = {
      term: p.term, startYear: y, startMonthIdx: mi, startLabel: monthLabel(p.start), view: view,
      full: h.full.pts, floor: h.floor.pts, trans: h.trans.pts, scen: null,
      names: { full: 'Full load', floor: ['Contract floor', ''], trans: ['Transmission floor', '(' + minT + '% minimum)'], scen: '', bracket: ['Floor still to accrue', afterPhrase(s.mx)],
        floorAtMx: 'Floor by ' + (s.mx % 12 === 0 ? 'year ' + s.mx / 12 : 'month ' + s.mx) + ':',
        short: { full: 'Full load', floor: 'Floor', trans: 'Trans. floor', scen: view === 'half' ? halfLabel(s) : 'Leaves' } }
    };
    var M = function (x) { return G.toNum(x) / 1e6; };
    var parts = ['Cumulative demand charges over ' + yearsPhrase(p.term) + ': full load ' + fmtM(h.fullEnd) + ', contract floor ' + fmtM(h.floorEnd) + ', transmission floor ' + fmtM(h.transEnd)];
    if (view === 'half' && h.half) {
      model.scen = h.half.pts;
      model.names.scen = [halfLabel(s) + ' from month ' + s.mu, ''];
      model.half = { ratchet: h.ratchet ? {
        m1: h.ratchet.m1, m2: h.ratchet.m2,
        text: ['Summer ratchet keeps', dollars(h.up.value) + ' more billed,', (h.up.first.slice(-4) === h.up.last.slice(-4) ? h.up.first.replace(/ \d{4}$/, '') : h.up.first) + ' to ' + h.up.last],
        short: ['Ratchet', dollars(h.up.value)]
      } : null };
      parts.push(halfLabel(s).toLowerCase() + ' from month ' + s.mu + ' ' + fmtM(h.halfEnd) + (h.ratchet ? '; the summer ratchet keeps ' + dollars(h.up.value) + ' more billed from ' + h.up.first + ' to ' + h.up.last : ''));
    }
    if (view === 'leave' && h.paid) {
      model.scen = h.paid.pts;
      model.names.scen = ['Leaves ' + afterPhrase(s.mx), ''];
      model.leave = {
        mx: s.mx, paid: M(h.paidEnd), exitFee: M(h.exitE), total: M(h.total), floorAtMx: M(h.floorAtMx), floorEnd: M(h.floorEnd), equal: h.equal,
        endLabel: s.mx % 12 === 0 ? 'End of year ' + s.mx / 12 : 'End of month ' + s.mx,
        paidNote: ['billed at full load,', s.mx % 12 === 0 ? (s.mx === 12 ? 'year 1' : 'years 1 to ' + s.mx / 12) : (s.mx === 1 ? 'month 1' : 'months 1 to ' + s.mx)]
      };
      parts.push('leaves ' + afterPhrase(s.mx) + ': ' + fmtM(h.paidEnd) + ' billed plus a ' + fmtM(h.exitE) + ' exit fee, ' + fmtM(h.total) + ' in all; the contract floor reaches ' + fmtM(h.floorAtMx) + ' by then, and the floor still to accrue after that is ' + fmtM(G.sub(h.floorEnd, h.floorAtMx)) + (h.equal ? ', equal to the exit fee' : ''));
    }
    model.summary = parts.join('; ') + '.';
    return model;
  }

  function renderHero() {
    var h = state.hero = heroData(), r = h.r, p = h.p, s = h.s;
    var mw = fmtNum(G.toNum(p.C) / 1000);
    $('headline').innerHTML = 'Under Dominion’s GS-5 contract terms, a ' + esc(mw) + ' MW customer’s ' + gl('demand charges', 'demand') + ' are at least <b>' +
      link(dollars(h.floor30), 'floor30') + '</b> per 30 days' + (h.share === null ? ' (the full-load amount is $0 with these rates)' : ', ' + h.share + '% of the ' + link(dollars(h.full30), 'full30') + ' full-load amount') +
      (p.ramp.length ? ', once the load ramp ends' : '') + ((state.edited || []).some(function (f) { return DEMAND.indexOf(f) >= 0; }) ? ' <span class="chip warn">computed with edited inputs</span>' : '') + '. <span class="long">Who pays any remaining cost of the grid connection is not settled in the record.</span><span class="short">Who pays the rest of the connection cost is not settled in the record.</span>';
    var hc = $('headline').cloneNode(true);
    Array.prototype.forEach.call(hc.querySelectorAll('.short, .chip'), function (el) { el.remove(); });
    state.headlineText = hc.textContent.replace(/\s+/g, ' ').replace(/ \./g, '.').trim();
    // tabs
    var hl = halfLabel(s);
    $('tab-full').innerHTML = 'Full load';
    $('tab-half').innerHTML = '<span class="long">' + esc(hl) + ' from month ' + s.mu + '</span><span class="short">' + esc(hl) + '</span>';
    $('tab-leave').innerHTML = '<span class="long">' + esc(leaveLabel(s)) + '</span><span class="short">Leaves ' + esc(afterPhrase(s.mx)) + '</span>';
    renderView();
  }

  function renderView() {
    var h = state.hero; if (!h) return;
    var r = h.r, s = h.s, v = ui.view;
    VIEWS.forEach(function (k) {
      var b = $('tab-' + k), on = k === v;
      b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
    });
    $('chart').setAttribute('aria-labelledby', 'tab-' + v);
    var edited = (state.edited || []).some(function (f) { return DEMAND.indexOf(f) >= 0; });
    $('chart-sub').textContent = 'Transmission and on-peak generation demand charges only, rates held constant' + (edited ? ' at the values entered. Totals computed by gridgap with edited inputs, not the filed values.' : ' at 2027 levels. Totals computed by gridgap from the filed tariff.');
    var tot;
    if (v === 'full') {
      tot = 'Full load for all ' + yearsPhrase(h.p.term) + ': <b>' + link(fmtM(h.fullEnd), 'billed') + '</b>. At the ' + gl('floor', 'floor') + ' instead: ' + link(fmtM(h.floorEnd), 'floorAll') + '.';
    } else if (v === 'half') {
      tot = !h.half ? esc('Not computed: ' + (r.refusals.S1 || 'this path is refused for these inputs.')) :
        esc(halfLabel(s) + (h.p.ramp.length ? ' of month-1 contracted demand' : '') + ' from month ' + s.mu) + ': <b>' + link(fmtM(h.halfEnd), 'billed') + '</b>, ' + link(fmtM(r.summaries.S1.revenueDifference), 'diff') + ' less than full load (' + link(fmtM(h.fullEnd), 'billed') + ').' +
        (h.ratchet ? ' The summer ratchet keeps ' + n(dollars(h.up.value), 'ratchet', { noTag: true }) + ' billed in ' + esc(h.up.first) + ' to ' + esc(h.up.last) + '.' : '');
    } else {
      tot = !h.paid ? esc('Not computed: ' + (r.refusals.S2 || 'this path is refused for these inputs.')) :
        esc(leaveLabel(s)) + ': <b>' + link(fmtM(h.total), 'total') + '</b> (' + link(fmtM(h.paidEnd), 'billed') + ' billed, then a ' + link(fmtM(h.exitE), 'exit') + ' ' + gl('exit fee', 'exit') + '). Stays at full load: ' + link(fmtM(h.fullEnd), 'billed') + '. Stays at the ' + gl('floor', 'floor') + ': ' + link(fmtM(h.floorEnd), 'floorAll') + '.';
    }
    if ((state.edited || []).some(function (f) { return DEMAND.indexOf(f) >= 0; })) tot += ' <span class="chip warn">computed with edited inputs</span>';
    $('tot').innerHTML = tot;
    var leg = ['<span><i class="sw full"></i>Full load</span>'];
    if (v === 'half' && h.half) leg.push('<span><i class="sw scen"></i>' + esc(halfLabel(s) + ' from month ' + s.mu) + '</span>');
    if (v === 'leave' && h.paid) leg.push('<span><i class="sw scen"></i>' + esc(leaveLabel(s)) + '</span>');
    leg.push('<span><i class="sw floor"></i>Contract floor</span><span><i class="sw trans"></i>Transmission floor (' + pctOf(h.p.minT) + '% minimum)</span>');
    if (v === 'leave' && h.paid) leg.push('<span><i class="sw brk"></i>' + (h.equal ? 'Exit fee = floor still to accrue' : 'Exit fee; floor still to accrue') + '</span>');
    if (v === 'half' && h.ratchet) leg.push('<span><i class="sw brk"></i>Summer ratchet</span>');
    $('legend').innerHTML = leg.join('');
    renderFacts(h);
    drawChart();
  }

  function drawChart() {
    var el = $('chart');
    if (!state.hero) { el.innerHTML = ''; return; }
    var W = Math.max(280, Math.floor(el.clientWidth || 900));
    var narrow = W < 600;
    // fill the space left above the fold, within a readable range
    var top = el.getBoundingClientRect().top + (window.scrollY || 0);
    var H = narrow ? 380 : Math.round(Math.max(330, Math.min(600, W * 0.64, window.innerHeight - top - 12)));
    var note = $('chart-note');
    if (note) note.textContent = '';
    el.innerHTML = globalThis.GridGapChart.svg(chartModel(state.hero, ui.view), { W: W, H: H, narrow: narrow });
    var dr = globalThis.GridGapChart.dropped();
    if (note && dr.length) note.textContent = 'Not labelled on the chart for lack of room: ' + dr.join('; ') + '.';
  }

  function renderFacts(h) {
    var r = h.r, p = h.p, s = h.s;
    if (!ui.det) ui.det = { coll: window.innerWidth > 860 && window.innerHeight >= 820, word: window.innerWidth > 860 && window.innerHeight >= 820 };
    var det = function (k, label, body) { return '<details data-k="' + k + '"' + (ui.det[k] ? ' open' : '') + '><summary>' + label + '</summary><div class="det">' + body + '</div></details>'; };
    var out = [];
    out.push('<div class="fact"><div class="big">' + (h.share === null ? 'n/a' : link(h.share + '%', 'floor30')) + '</div><p>The ' + gl('floor', 'floor') + ': ' + pctOf(p.minT) + '% of the full-load transmission charge and ' + pctOf(p.minG) +
      '% of the full-load on-peak generation charge, ' + link(dollars(h.floor30), 'floor30') + ' of ' + link(dollars(h.full30), 'full30') + ' per 30 days at full contracted demand. Lower use cannot bring these two charges below it. Over ' + yearsPhrase(p.term) + ' the floor adds up to ' + link(fmtM(h.floorEnd), 'floorAll') + '; its transmission part alone is ' + link(fmtM(r.front.floorT_term), 'floorT') + '.</p>' +
      '<div class="src">' + srcLink('Tariff pp. 169-170', 'minT') + calcChip(DEMAND) + '</div></div>');
    if (r.s2Presets) {
      var nq = r.s2Presets.nonqualifying, ql = r.s2Presets.qualifying, zero = G.q(0);
      var exPct = pctOf(p.exemption);
      var covers = G.cmp(nq.unsecured.value, zero) === 0 ? 'covers the whole fee if collectible.' : 'leaves ' + link(fmtM(nq.unsecured.value), 'unsec') + ' of the fee unsecured.';
      var qcov = G.cmp(ql.unsecured.value, zero) === 0 ? link(fmtM(ql.collateral.value), 'coll') + ' is held, which still covers the fee if collectible.' : 'only ' + link(fmtM(ql.collateral.value), 'coll') + ' is held, leaving ' + link(fmtM(ql.unsecured.value), 'unsec') + ' of the fee unsecured.';
      var other = ui.view !== 'leave';
      var mva = fmtNum(G.toNum(p.kva) / 1000), left = p.releaseYears - nq.collateral.yearsReleased;
      var perMVA = '$' + +(G.toNum(p.collPerMVA) / 1e6).toFixed(4) + 'M';
      out.push('<div class="fact' + (other ? ' other' : '') + '">' + (other ? '<p class="if">Leaving path only <button type="button" class="linkbtn" data-view="leave">Show it</button></p>' : '') + '<div class="big">' + link(fmtM(h.exitE), 'exit') + '</div><p>' + gl('Exit fee', 'exit') + ' if service ends ' + esc(afterPhrase(s.mx)) + '. ' +
        gl('Collateral', 'coll') + ' held then, ' + link(fmtM(nq.collateral.value), 'coll') + ', ' + covers + ' With the ' + exPct + '% ' + gl('exemption', 'exempt') + ', ' + qcov + '</p>' +
        det('coll', 'Details', esc(perMVA) + ' per MVA of contracted capacity: ' + esc(mva) + ' MVA = ' + esc(fmtM(nq.collateral.requirement).replace(/.00M$/, 'M')) + '. It is released 1/' + p.releaseYears + ' a year, so ' + left + '/' + p.releaseYears + ' remains ' + esc(afterPhrase(s.mx)) + ': ' + esc(fmtM(nq.collateral.value)) +
          '. With the exemption, ' + pctOf(G.sub(G.q(1), p.exemption)) + '% of that is held: ' + esc(fmtM(ql.collateral.value)) + '. The exemption applies if the customer (i) keeps a credit rating of at least BBB- from S&amp;P and Baa3 from Moody’s (both); (ii) provides a parental guaranty from its ultimate parent or a corporate affiliate that meets the rating or liquidity test, in a form the Company approves; or (iii) keeps liquidity, calculated in a commercially reasonable manner at the Company’s discretion and evidenced by quarterly financial statements and certification, above 10 times the requirement (tariff pp. 4-5).') +
        '<div class="src">' + srcLink('Tariff pp. 4, 6, 8', 'coll') + calcChip(ALL_EDITABLE) + '</div></div>');
    } else {
      out.push('<div class="fact"><div class="big">Not computed</div><p>' + esc(r.refusals.S2 || 'The early-exit path is refused for these inputs.') + '</p></div>');
    }
    out.push('<div class="fact"><div class="big">Not settled</div><p>Who pays any remaining connection cost is not settled in the record. Dominion’s pending proposal would calculate a credit using an ' + gl('85% minimum transmission revenue', 'min85') +
      ' over 14 years. For this customer, the GS-5 transmission floor over the term is ' + link(fmtM(r.front.floorT_term), 'floorT') + '. The notice describes a prospective proposal for qualifying direct-connect facilities of 100 MW or more, for construction letters executed after Dominion’s compliance filing under the Commission’s final order in this case, with exceptions, and gives no project-specific credit amount.</p>' +
      det('word', 'Show wording', 'Notice p. 2: “' + esc(FILED.fields['ciac.credit_basis'].quote) + '.”') +
      '<div class="src">' + srcLink('Proposal: Case PUR-2026-00131, p. 2', 'ciac') + '<span class="chip">not settled in the record</span>' + ((state.edited || []).some(function (f) { return f === F_RT || f === F_MT; }) ? '<span class="chip warn">transmission floor computed with edited inputs</span>' : '') + '</div></div>');
    $('facts').innerHTML = out.join('');
  }

  function outCell(o, set) {
    if (o.status === 'value') return n($$(o.value), set, { noTag: true }) + (o.label ? '<span class="lbl">' + esc(o.label) + '</span>' : '');
    return '<span class="lbl" style="font-size:12px">' + esc(o.status) + '</span>';
  }

  function renderScenarios() {
    var r = state.result;
    var head = '<thead><tr><th>Scenario</th><th>Demand charges billed' + pageTag(SETS.billed) + '</th><th>1. Revenue difference vs full load' + pageTag(SETS.diff) +
      '</th><th>2. Contractual exit obligation' + pageTag(['exit', 'minfee']) + '</th><th>3. Available collateral' + pageTag(SETS.coll) +
      '</th><th>4. Unsecured exit obligation' + pageTag(SETS.unsec) + '</th><th class="text">5. Residual infrastructure cost and allocation</th></tr></thead>';
    var rows = r.scenarios.map(function (sc) {
      if (r.refusals[sc.id]) return '<tr class="refused"><td><strong>' + sc.id + '</strong> ' + esc(sc.label) + '</td><td colspan="5" class="text">Refused: ' + esc(r.refusals[sc.id]) + '</td><td class="text"><span class="undetermined">UNDETERMINED</span></td></tr>';
      var sm = r.summaries[sc.id];
      return '<tr><td><strong>' + sc.id + '</strong> ' + esc(sc.label) + '<span class="lbl">' + esc(scenarioDesc(sc, r)) + '</span></td>' +
        '<td>' + n($$(sm.billed), 'billed', { noTag: true }) + '</td>' +
        '<td>' + n($$(sm.revenueDifference), 'diff', { noTag: true }) + '</td>' +
        '<td>' + outCell(sm.exit, sm.exit.label && /interpretation/.test(sm.exit.label) ? 'minfee' : 'exit') + (sm.exit.caveat ? '<span class="lbl">' + esc(sm.exit.caveat) + '</span>' : '') + '</td>' +
        '<td>' + outCell(sm.collateral, 'coll') + (sm.collateral.status === 'value' ? '<span class="lbl">' + esc(sm.collateral.preset) + (sm.collateral.preset === 'qualifying' ? ': 70% exemption' : ': no exemption') + '</span>' : '') + '</td>' +
        '<td>' + outCell(sm.unsecured, 'unsec') + '</td>' +
        '<td class="text"><span class="undetermined">UNDETERMINED</span></td></tr>';
    }).join('');
    $('tbl-scenarios').innerHTML = head + '<tbody>' + rows + '</tbody>';

    var th = '<thead><tr><th>Scenario</th><th>Transmission floor, months served' + pageTag(SETS.floorT) + '</th><th>Transmission billed' + pageTag(SETS.fullT) + '</th><th>Remaining transmission floor after exit' + pageTag(SETS.remT) + '</th></tr></thead>';
    var tr = r.scenarios.filter(function (sc) { return !r.refusals[sc.id]; }).map(function (sc) {
      var t = r.summaries[sc.id].transmission;
      return '<tr><td><strong>' + sc.id + '</strong> ' + esc(sc.label) + '</td><td>' + n($$(t.floor), 'floorT', { noTag: true }) + '</td><td>' + n($$(t.billed), 'fullT', { noTag: true }) +
        '</td><td>' + (t.remainingFloorAfterExit ? n($$(t.remainingFloorAfterExit), 'remT', { noTag: true }) : '<span class="lbl">not applicable</span>') + '</td></tr>';
    }).join('');
    $('tbl-transmission').innerHTML = th + '<tbody>' + tr + '</tbody>';
  }

  function scenarioDesc(sc, r) {
    var s = r.settings;
    if (sc.kind === 'S0') return 'measured demand = contracted demand every month';
    if (sc.kind === 'S2') return 'full load through month ' + s.mx + ', then service ends';
    var base = 'measured ' + fmtPct(s.u) + ' of month-1 contracted demand from month ' + s.mu;
    if (sc.reduction && sc.reduction.enabled) return base + '; 20% reduction notice in month ' + sc.reduction.noticeMonth + ', effective month ' + (sc.reduction.noticeMonth + r.params.noticeMonths);
    return base;
  }

  function renderMonthly() {
    var r = state.result, sel = $('sel-month-sc');
    var prev = sel.value;
    var ids = r.scenarios.filter(function (sc) { return r.runs[sc.id]; }).map(function (sc) { return sc.id; });
    sel.innerHTML = ids.map(function (id) { return '<option value="' + id + '">' + id + ' ' + esc(r.summaries[id].label) + '</option>'; }).join('');
    sel.value = ids.indexOf(prev) >= 0 ? prev : ids[0];
    var run = r.runs[sel.value];
    $('monthly-note').textContent = 'kW columns are billing determinants; dollar columns are prorated by days / 30.';
    var head = '<thead><tr><th>m</th><th>Period</th><th>Days' + pageTag(['pro']) + '</th><th>Contracted kW</th><th>Measured kW</th><th>Ratchet kW' + pageTag(['rch']) +
      '</th><th>Transmission billing kW' + pageTag(['minT']) + '</th><th>Generation billing kW' + pageTag(['minG']) + '</th><th>Transmission $' + pageTag(['rT']) +
      '</th><th>Generation $' + pageTag(['rG']) + '</th><th>Demand charges $</th><th>Minimum charges $' + pageTag(['exit']) + '</th></tr></thead>';
    var body = run.rows.map(function (row) {
      var MDEPS = { pro: [], rch: [], minT: [F_MT], minG: [F_MG], rT: [F_RT, F_MT], rG: [F_RG, F_MG], exit: DEMAND, sum: DEMAND };
      var a = function (text, k, depKey) { return '<a href="' + esc(url(k)) + '" target="_blank" rel="noopener" title="' + esc(titleOf([k], MDEPS[depKey || k])) + '">' + text + '</a>'; };
      if (!row.served) {
        return '<tr class="not-served"><td>' + row.m + '</td><td class="text">' + row.label + '</td><td>' + row.days + '</td><td>' + kw(row.C) + '</td><td colspan="7" class="text">not served; remaining minimum charge counts toward the exit obligation</td><td>' + a($$(row.min$), 'exit') + '</td></tr>';
      }
      return '<tr><td>' + row.m + '</td><td class="text">' + row.label + '</td><td>' + a(row.days, 'pro') + '</td><td>' + kw(row.C) + '</td><td>' + kw(row.A) + '</td><td>' + a(kw(row.Rch), 'rch') +
        '</td><td>' + a(kw(row.BT), 'minT') + '</td><td>' + a(kw(row.BG), 'minG') + '</td><td>' + a($$(row.T), 'rT') + '</td><td>' + a($$(row.G), 'rG') +
        '</td><td>' + a($$(row.D), 'pro', 'sum') + '</td><td>' + a($$(row.min$), 'exit') + '</td></tr>';
    }).join('');
    $('tbl-monthly').innerHTML = head + '<tbody>' + body + '</tbody>';
  }

  function renderLimits() {
    $('limits').innerHTML = limitsFor().map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
  }

  function fieldValue(f) {
    var v = f.value;
    if (Array.isArray(v)) return v.length ? v.join(', ') : 'none';
    if (typeof v === 'number') return v.toLocaleString('en-US', { maximumFractionDigits: 6 });
    return String(v);
  }
  function fieldCite(f) {
    if (f.filed_page) return 'edited; filed <a href="' + esc(state.data.sources[f.filed_source].url + '#page=' + f.filed_page) + '" target="_blank" rel="noopener">' + ABBR[f.filed_source] + ' p. ' + esc(f.filed_page) + '</a>';
    if (!f.page || !f.source || f.source === 'user') return '';
    var src = state.data.sources[f.source];
    var first = String(f.page).split('-')[0];
    return '<a href="' + esc(src.url + '#page=' + first) + '" target="_blank" rel="noopener">' + ABBR[f.source] + ' p. ' + esc(f.page) + '</a>';
  }

  function renderProvenance() {
    var fields = state.data.fields;
    var head = '<thead><tr><th>Field</th><th class="text">Value</th><th class="text">Unit</th><th class="text">Type</th><th class="text">Source, page</th><th class="text">Section and quote</th></tr></thead>';
    var body = Object.keys(fields).map(function (k) {
      var f = fields[k];
      var edited = (state.edited || []).indexOf(k) >= 0;
      return '<tr><td><code>' + esc(k) + '</code></td><td class="text">' + esc(fieldValue(f)) + (edited ? ' <span class="pill interpretation">edited</span>' : '') + '</td><td class="text">' + esc(f.unit || '') +
        '</td><td class="text"><span class="pill ' + f.type + '">' + f.type.replace('_', ' ') + '</span></td><td class="text">' + fieldCite(f) +
        '</td><td class="text">' + esc(f.section || '') + (f.quote ? '<span class="lbl">&ldquo;' + esc(f.quote) + '&rdquo;</span>' : '') + (f.note ? '<span class="lbl">' + esc(f.note) + '</span>' : '') + '</td></tr>';
    }).join('');
    $('tbl-provenance').innerHTML = head + '<tbody>' + body + '</tbody>';
  }

  // ---------------------------------------------------------------- exhibit (print)
  function renderExhibit() {
    if (!state.result) return;
    var r = state.result, p = r.params, fields = state.data.fields, s = r.settings;
    var notes = [
      'Demand charges: tariff pp. 167-168 (GS-5 II.B.1.a.3 $7.096/kW, II.B.3.c $2.310/kW), billing determinants pp. 169-170 (VI.A, VI.B.1: highest of measured, 75% summer ratchet, 85% / 60% of contracted demand), proration p. 171 (VII).',
      'Exit obligation: tariff p. 8, XXVII.E.4 first paragraph (remaining minimum charges at rates in effect at the time of termination or reduction), two modelled components only; ESA terms and capacity reassignment not modelled. S1b uses the second paragraph, projected as if service ends when the term expires; the arithmetic is an interpretation.',
      'Collateral: tariff p. 4, XXVII.D.1 ($1.5 million per MVA; 70% exemption for qualifying credit) and p. 6, XXVII.D.6 (1/14 released each contract year). Final Order p. 25 states $1.5 million/MW; the accepted tariff governs.',
      'Residual infrastructure cost and allocation: neither the Final Order nor the tariff assigns it; exit-fee ratemaking treatment is deferred (order p. 24, fn. 97).',
      'Question source: Order for Notice and Comment, PUR-2026-00131, pp. 2 and 8 (Doc. Con. Cen. 261180167). The question is fixed; the deal and scenario settings shown are editable.'
    ];
    var editedKeys = Object.keys(fields).filter(function (k) { return fields[k].filed_value !== undefined; });
    if (editedKeys.length) {
      notes.push('USER-EDITED INPUTS (' + editedKeys.length + '): ' + editedKeys.join(', ') + '. The input tables show each edited value with its filed page; the evidence JSON keeps the filed value beside it. Footnotes 1-3 describe the filed values.');
    }
    var rows = r.scenarios.map(function (sc) {
      if (r.refusals[sc.id]) return '<tr><td>' + sc.id + ' ' + esc(sc.label) + '</td><td colspan="5">Refused: ' + esc(r.refusals[sc.id]) + '</td><td>UNDETERMINED</td><td></td></tr>';
      var sm = r.summaries[sc.id];
      var v = function (o) { return o.status === 'value' ? $$(o.value) + (o.label && /interpretation/.test(o.label) ? ' (interp.)' : '') : o.status; };
      return '<tr><td><b>' + sc.id + '</b> ' + esc(sc.label) + '<br><small>' + esc(scenarioDesc(sc, r)) + '</small></td><td>' + $$(sm.billed) + '</td><td>' + $$(sm.revenueDifference) + '</td><td>' + v(sm.exit) +
        '</td><td>' + v(sm.collateral) + (sm.collateral.status === 'value' ? '<br><small>' + sm.collateral.preset + '</small>' : '') + '</td><td>' + v(sm.unsecured) + '</td><td>UNDETERMINED</td><td>' + $$(sm.transmission.floor) + '<br><small>billed ' + $$(sm.transmission.billed) + '</small></td></tr>';
    }).join('');
    var keys = ['contracted_demand_kw', 'power_factor', 'voltage_class', 'esa_start_date', 'ramp_schedule', 'contract_term_months', 'rate.transmission_demand_usd_per_kw_30d', 'rate.onpeak_generation_usd_per_kw_30d',
      'min_pct.transmission', 'min_pct.generation', 'ratchet.summer_pct', 'ratchet.months', 'ratchet.lookback_months', 'proration_divisor_days', 'collateral_usd_per_mva', 'collateral_usd_per_mw_order', 'collateral_exemption_pct',
      'collateral_release_per_year', 'credit_preset', 'reduction.free_pct', 'reduction.notice_months', 'exit_fee_rule', 'min_contract_exit_fee_arithmetic', 'rate_escalation', 'discount_rate'];
    var inRows = keys.map(function (k) {
      var f = fields[k];
      var val = fieldValue(f);
      if (val.length > 34) val = val.slice(0, 32) + '... (abridged)';
      var cite = f.page && f.source !== 'user' ? ABBR[f.source] + ' p. ' + esc(f.page) : (f.filed_page ? 'edited, ' + ABBR[f.filed_source] + ' p. ' + esc(f.filed_page) : '');
      return '<tr><td>' + esc(k) + '</td><td>' + esc(val) + '</td><td>' + f.type.replace('_', ' ') + '</td><td>' + cite + '</td></tr>';
    });
    var half = Math.ceil(inRows.length / 2);
    var inTable = function (list) { return '<table class="ex-in"><thead><tr><th>Input</th><th>Value</th><th>Type</th><th>Cite</th></tr></thead><tbody>' + list.join('') + '</tbody></table>'; };
    var f = r.front;
    var nq = r.s2Presets ? r.s2Presets.nonqualifying : null;
    // edited inputs and the reduction path add rows and notes: a compact layout keeps the exhibit on one page
    var extra = ((state.edited || []).length > 0 ? 1 : 0) + (r.summaries.S1b ? 1 : 0) + (G.toNum(r.summaries.S0.billed) >= 1e9 ? 1 : 0), dense = extra > 0;
    $('exhibit').className = 'exhibit' + (dense ? ' dense' : '');
    $('exhibit').innerHTML =
      '<div class="ex-title"><div><div class="ex-k">gridgap exhibit · GS-5 demand charges, floors and exit obligations</div><h1>' + esc(state.headlineText || '') + '</h1>' +
      '<div class="ex-meta">' + esc(fields.utility.value) + '. Schedule GS-5 and Terms and Conditions XXVII. Tariff Doc. Con. Cen. 261030057, accepted for filing 14 Oct 2026 (T p. 1), effective 1 Jan 2027. Final Order Doc. Con. Cen. 251140150, Case No. PUR-2025-00058.</div></div>' +
      '<div class="ex-stamp">' + (state.edited && state.edited.length ? '<b>USER-EDITED INPUTS</b><br>' : '') + 'engine v' + G.ENGINE_VERSION + '<br>' + esc(state.generatedAt) + '<br>SHA-256 <span id="ex-hash-top">' + (state.hash && /^[0-9a-f]{64}$/.test(state.hash) ? state.hash.slice(0, 32) + '<br>' + state.hash.slice(32) : 'computing') + '</span></div></div>' +
      '<p class="ex-q"><b>Question.</b> Under the accepted GS-5 rates, what does the contract bill at full load, at reduced load, and on early exit, as a benchmark for the transmission-revenue credit Dominion proposes in PUR-2026-00131 (pending; N pp. 2, 8), and what does the record leave open?</p>' +
      '<p class="ex-deal"><b>Deal.</b> ' + esc(dealLine(r)) + ' <b>' + esc(activeRun(r)) + '</b></p>' +
      '<p class="ex-front"><b>Transmission floor</b><sup>1</sup>: ' + $$(f.floorT_30d) + ' per 30 days; ' + $$(f.floorT_365d) + ' per 365 days' + (p.ramp.length ? ' (both at full contracted demand, after the ramp)' : '') + '; <b>' + $$(f.floorT_term) + '</b> over the term (' + r.runs.S0.totals.days + ' days). Full-load transmission over the term: ' + $$(f.fullT_term) + '.' +
      (nq ? ' Remaining transmission floor after month ' + s.mx + ': ' + $$(nq.transmission.remainingFloorAfterExit) + '.' : '') + '</p>' +
      (state.hero && state.hero.paid ? '<div class="ex-chart"><div class="ex-ct">Demand charges owed over the 14-year contract, cumulative: ' + esc(leaveLabel(s)) + '</div>' + globalThis.GridGapChart.svg(chartModel(state.hero, 'leave'), { W: 980 + 200 * extra, H: dense ? 244 : 236, narrow: false, fs: dense ? 14 : 13 }) + (function () { var d = globalThis.GridGapChart.dropped(); return d.length ? '<div class="ex-ct">Not labelled on the chart for lack of room: ' + esc(d.join('; ')) + '.</div>' : ''; })() + '</div>' : '') +
      '<table class="ex-sc"><thead><tr><th>Scenario</th><th>Billed<sup>1</sup></th><th>1. Revenue difference vs full load<sup>1</sup></th><th>2. Contractual exit obligation<sup>2</sup></th><th>3. Available collateral<sup>3</sup></th><th>4. Unsecured exit obligation<sup>2,3</sup></th><th>5. Residual cost and allocation<sup>4</sup></th><th>Transmission floor<sup>1</sup></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (r.s2Presets ? (function () { var other = s.preset === 'qualifying' ? r.s2Presets.nonqualifying : r.s2Presets.qualifying; return '<p class="ex-cav"><b>S2 under the other credit preset</b> (' + other.collateral.preset + (other.collateral.preset === 'qualifying' ? ', 70% exemption' : ', no exemption') + '): collateral held ' + G.fmtUSD(other.collateral.value) + '; unsecured exit obligation ' + G.fmtUSD(other.unsecured.value) + ', assuming collateral is collectible.</p>'; })() : '') +
      (r.summaries.S1b ? '<p class="ex-cav"><b>Interpretation.</b> ' + esc(r.summaries.S1b.exit.caveat) + '</p>' : '') +
      '<p class="ex-und"><b>' + esc(G.RESIDUAL_TEXT) + '</b> Needed to determine it: incremental cost of the connecting and network facilities; alternative use of the capacity; any CIAC actually paid; treatment of exit-fee receipts (O p. 24, fn. 97); the signed ESA.</p>' +
      '<div class="ex-cols"><div>' + inTable(inRows.slice(0, half)) + '</div><div>' + inTable(inRows.slice(half)) + '</div></div>' +
      '<div class="ex-limits"><b>Limits.</b> ' + limitsFor().map(esc).join(' ') + '</div>' +
      '<ol class="ex-notes">' + notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '<div class="ex-foot">Inputs SHA-256: <span id="ex-hash">' + esc(state.hash || 'computing') + '</span>. Abridged values are given in full in the evidence JSON, whose inputs_sha256 is this hash. Page numbers are PDF pages. T = tariff 261030057; O = order 251140150. Prototype; not legal or financial advice.</div>';
    var exLen = $('exhibit').textContent.length;
    $('exhibit').classList.add('dense');
    if (exLen > 8300) $('exhibit').classList.add('dense2');
  }

  /** Hash the inputs of the current snapshot; resolves to the hex digest. */
  function updateHash() {
    var inputs = G.evidenceInputs(state.data, state.result.settings);
    var stamp = state.generatedAt;
    var setHash = function (h) {
      if (stamp !== state.generatedAt) return;
      state.hash = h;
      var el = $('ex-hash'); if (el) el.textContent = h;
      var el2 = $('ex-hash-top'); if (el2) { if (/^[0-9a-f]{64}$/.test(h)) el2.innerHTML = h.slice(0, 32) + '<br>' + h.slice(32); else el2.textContent = h; }
      renderFoot();
    };
    state.hashPromise = G.sha256(G.canonicalJSON(inputs)).then(function (h) { setHash(h); return h; }, function (e) {
      setHash('unavailable (' + e.message + ')');
      throw e;
    });
    state.hashPromise.catch(function () {});
    renderFoot();
  }

  /**
   * Apply any pending edit now and wait for that snapshot's hash. If another render
   * replaced the snapshot while the hash was computing, start again on the newer one,
   * so print and download always use one validated snapshot with its own hash.
   */
  function flush() {
    if (timer || state.renderedRev !== state.formRev) { clearTimeout(timer); timer = null; render(); }
    if (!state.result) return Promise.reject(new Error('Fix the inputs first: ' + $('banner-error').textContent));
    var snap = state.snapshot;
    return state.hashPromise.then(function (hash) {
      if (state.renderId !== snap.id || timer || state.renderedRev !== state.formRev) return flush();
      return { snap: snap, hash: hash };
    });
  }
  function showError(msg) { var err = $('banner-error'); err.textContent = msg; err.hidden = false; }

  function renderFoot() {
    $('foot').innerHTML = 'Engine v' + G.ENGINE_VERSION + '. Inputs SHA-256: <code>' + esc(state.result ? (state.hash || 'computing') : 'none: inputs are invalid') + '</code>. ' + (state.generatedAt ? 'Computed ' + esc(state.generatedAt) : 'Nothing computed') +
      '. Code MIT; original data and annotations CC BY 4.0; SCC documents keep their own status and are linked, not copied. Not legal or financial advice.';
  }

  function download() {
    flush().then(function (got) {
      return G.buildEvidence(got.snap.data, got.snap.result, new Date().toISOString()).then(function (ev) {
        if (ev.inputs_sha256 !== got.hash) throw new Error('evidence hash does not match the exhibit hash; try again.');
        return ev;
      });
    }).then(function (ev) {
      var blob = new Blob([JSON.stringify(ev, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'gridgap-evidence-' + ev.inputs_sha256.slice(0, 12) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }).catch(function (e) { showError('Could not build the evidence file: ' + e.message); });
  }

  // ---------------------------------------------------------------- wire up
  var timer = null;
  function schedule() { state.formRev = (state.formRev || 0) + 1; clearTimeout(timer); timer = setTimeout(function () { timer = null; render(); }, 120); }
  /** Browser print (Ctrl+P): apply any pending edit synchronously; the hash may still be computing. */
  function onNativePrint() {
    if (timer) { clearTimeout(timer); timer = null; render(); }
    renderExhibit();
    if (!state.hash || !/^[0-9a-f]{64}$/.test(state.hash)) {
      $('exhibit').innerHTML = '<p class="ex-head">The exhibit is not ready: its SHA-256 hash is still being computed or the inputs are invalid. Close this dialog and use the Print exhibit button, which waits for the hash.</p>';
    }
  }
  var THEMES = ['auto', 'light', 'dark'];
  function applyTheme(t) {
    ui.theme = t;
    var root = document.documentElement;
    if (t === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
    var b = $('btn-theme');
    b.textContent = 'Theme: ' + (t === 'auto' ? 'System' : t.charAt(0).toUpperCase() + t.slice(1));
    b.setAttribute('aria-label', t === 'auto' ? 'Colour theme: follows the system. Press to change.' : 'Colour theme: ' + t + '. Press to change.');
    try { if (t === 'auto') localStorage.removeItem('gridgap-theme'); else localStorage.setItem('gridgap-theme', t); } catch (e) { /* storage unavailable: theme lasts this visit only */ }
  }
  function setView(v, focus) {
    if (VIEWS.indexOf(v) < 0) return;
    ui.view = v;
    try { history.replaceState(null, '', '#' + v); } catch (e) { /* file:// or sandboxed: no URL state */ }
    renderView();
    if (focus) $('tab-' + v).focus();
  }
  function wireHero() {
    var h = (location.hash || '').replace('#', '');
    if (VIEWS.indexOf(h) >= 0) ui.view = h;
    var saved = document.documentElement.getAttribute('data-theme');
    applyTheme(saved === 'light' || saved === 'dark' ? saved : 'auto');
    $('btn-theme').addEventListener('click', function () { applyTheme(THEMES[(THEMES.indexOf(ui.theme) + 1) % THEMES.length]); });
    $('due').href = url('due');
    $('due').title = titleOf(['due'], []);
    VIEWS.forEach(function (k) { $('tab-' + k).addEventListener('click', function () { setView(k); }); });
    $('tabs').addEventListener('keydown', function (e) {
      var i = VIEWS.indexOf(ui.view);
      if (e.key === 'ArrowRight') { e.preventDefault(); setView(VIEWS[(i + 1) % VIEWS.length], true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setView(VIEWS[(i + VIEWS.length - 1) % VIEWS.length], true); }
      else if (e.key === 'Home') { e.preventDefault(); setView(VIEWS[0], true); }
      else if (e.key === 'End') { e.preventDefault(); setView(VIEWS[VIEWS.length - 1], true); }
    });
    $('facts').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-view]'); if (b) setView(b.getAttribute('data-view'), true); });
    $('btn-print-2').addEventListener('click', function () { $('btn-print').click(); });
    $('btn-download-2').addEventListener('click', function () { $('btn-download').click(); });
    $('facts').addEventListener('toggle', function (e) { var k = e.target && e.target.getAttribute && e.target.getAttribute('data-k'); if (k && ui.det) ui.det[k] = e.target.open; }, true);
    var lastW = 0, rt = null;
    var lastH = window.innerHeight;
    var onResize = function () { var w = $('chart').clientWidth; if (w === lastW && window.innerHeight === lastH) return; lastW = w; lastH = window.innerHeight; clearTimeout(rt); rt = setTimeout(drawChart, 60); };
    if (typeof ResizeObserver === 'function') new ResizeObserver(onResize).observe($('chart'));
    window.addEventListener('resize', onResize);
  }
  document.addEventListener('DOMContentLoaded', function () {
    try { G.validateDeal(FILED); } catch (e) { $('banner-error').textContent = e.message; $('banner-error').hidden = false; return; }
    fillForm();
    wireHero();
    $('form').addEventListener('input', schedule);
    $('form').addEventListener('change', schedule);
    $('sel-month-sc').addEventListener('change', renderMonthly);
    $('btn-reset').addEventListener('click', function () { fillForm(); state.formRev = (state.formRev || 0) + 1; render(); });
    $('btn-print').addEventListener('click', function () {
      flush().then(function (got) {
        if (state.renderId !== got.snap.id || !state.result || state.hash !== got.hash) throw new Error('inputs changed while the hash was computing; press Print exhibit again.');
        renderExhibit(); window.print();
      })
        .catch(function (e) { showError('Cannot print the exhibit: ' + e.message); });
    });
    $('btn-download').addEventListener('click', download);
    window.addEventListener('beforeprint', onNativePrint);
    render();
  });
})();
