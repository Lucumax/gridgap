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
    perMW: ['rT', 'minT', 'pro']
  };

  function url(key) { var c = CITE[key]; return FILED.sources[c[0]].url + '#page=' + c[1]; }
  function pageTag(keys) {
    var seen = {}, groups = {};
    keys.forEach(function (k) {
      var c = CITE[k]; var id = c[0] + ':' + c[1];
      if (seen[id]) return; seen[id] = 1;
      (groups[c[0]] = groups[c[0]] || []).push(k);
    });
    return '<span class="pg">' + Object.keys(groups).map(function (src) {
      return ABBR[src] + ' ' + groups[src].sort(function (a, b) { return CITE[a][1] - CITE[b][1]; }).map(function (k) {
        return '<a href="' + esc(url(k)) + '" target="_blank" rel="noopener" title="' + esc(CITE[k][2]) + '">' + CITE[k][1] + '</a>';
      }).join(',');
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
  var QUESTION_PLAIN = 'Dominion proposes that qualifying Large-Load Customers of 100 MW or more contribute toward direct-connect transmission facilities, net of a credit for "expected transmission revenues" calculated over 14 years at an 85% minimum to align with GS-5 (PUR-2026-00131, a pending proposal, N p. 2; comments due 12 Jan 2027, N p. 8). As a benchmark for that credit: under the accepted GS-5 rates, what is the GS-5 transmission floor worth in dollars, how do billed charges move if the customer runs at half its contracted load or leaves in year 5, and precisely what remains unknown?';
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

  var OUTPUT_IDS = ['answers', 'tbl-scenarios', 'tbl-transmission', 'tbl-monthly', 'exhibit'];
  function clearOutputs() {
    OUTPUT_IDS.forEach(function (id) { $(id).innerHTML = ''; });
    $('answers').innerHTML = '<article class="card unknown"><h3>No results</h3><p>Fix the input named in the red banner above. Nothing is shown while any input is invalid, so no stale number stays on screen.</p></article>';
    state.result = null; state.hash = null;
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
    renderFront();
    renderScenarios();
    renderMonthly();
    renderLimits();
    renderProvenance();
    renderExhibit();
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
    $('question').innerHTML = '<b>Default benchmark question.</b> Dominion proposes that qualifying Large-Load Customers of 100 MW or more contribute toward direct-connect transmission facilities, net of a credit for &ldquo;expected transmission revenues&rdquo; calculated over 14 years at an 85% minimum to align with GS-5 (PUR-2026-00131, a pending proposal' +
      pageTag(['ciac']) + '; comments due 12 Jan 2027' + pageTag(['due']) + '). As a benchmark for that credit: under the accepted GS-5 rates, what is the GS-5 transmission floor worth in dollars, how do billed charges move if the customer runs at half its contracted load or leaves in year 5, and precisely what remains unknown?';
    $('deal-line').textContent = 'Deal shown: ' + dealLine(r) + ' ' + activeRun(r);
    $('kicker').innerHTML = 'Virginia Electric and Power Company (Dominion Energy Virginia), Schedule GS-5. Accepted tariff Doc. Con. Cen. 261030057, accepted for filing 14 Oct 2026' + pageTag(['acc']) + ', effective for usage on and after 1 Jan 2027.';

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

    // 4. unknown
    cards.push('<article class="card unknown"><h3>4. Unknown, shown as text, never as a number</h3>' +
      '<p><span class="undetermined">' + esc(G.RESIDUAL_TEXT) + '</span></p><ul>' +
      G.UNKNOWNS.map(function (u, i) { return '<li>' + esc(u) + (i === 2 ? pageTag(['fn97']) : '') + '</li>'; }).join('') + '</ul></article>');
    $('answers').innerHTML = cards.join('');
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
      notes.push('USER-EDITED INPUTS: ' + editedKeys.map(function (k) { return k + ' = ' + fields[k].value + ' replaces the filed ' + fields[k].filed_value + ' (' + ABBR[fields[k].filed_source] + ' p. ' + fields[k].filed_page + ')'; }).join('; ') +
        '. Footnotes 1-3 describe the filed values; the numbers above use the edited ones.');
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
      var cite = f.page && f.source !== 'user' ? ABBR[f.source] + ' p. ' + esc(f.page) : (f.filed_page ? 'edited; filed ' + ABBR[f.filed_source] + ' p. ' + esc(f.filed_page) : '');
      return '<tr><td>' + esc(k) + '</td><td>' + esc(val) + '</td><td>' + f.type.replace('_', ' ') + '</td><td>' + cite + '</td></tr>';
    });
    var half = Math.ceil(inRows.length / 2);
    var inTable = function (list) { return '<table class="ex-in"><thead><tr><th>Input</th><th>Value</th><th>Type</th><th>Cite</th></tr></thead><tbody>' + list.join('') + '</tbody></table>'; };
    var f = r.front;
    var nq = r.s2Presets ? r.s2Presets.nonqualifying : null;
    $('exhibit').innerHTML =
      '<div class="ex-title"><div><div class="ex-k">gridgap exhibit</div><h1>GS-5 transmission floor and contractual obligations</h1>' +
      '<div class="ex-meta">' + esc(fields.utility.value) + '. Schedule GS-5 and Terms and Conditions XXVII. Tariff Doc. Con. Cen. 261030057, accepted for filing 14 Oct 2026 (T p. 1), effective 1 Jan 2027. Final Order Doc. Con. Cen. 251140150, Case No. PUR-2025-00058.</div></div>' +
      '<div class="ex-stamp">' + (state.edited && state.edited.length ? '<b>USER-EDITED INPUTS</b><br>' : '') + 'engine v' + G.ENGINE_VERSION + '<br>' + esc(state.generatedAt) + '</div></div>' +
      '<p class="ex-q"><b>Default benchmark question.</b> ' + esc(QUESTION_PLAIN) + '</p>' +
      '<p class="ex-deal"><b>Deal.</b> ' + esc(dealLine(r)) + ' <b>' + esc(activeRun(r)) + '</b></p>' +
      '<p class="ex-front"><b>Transmission floor</b><sup>1</sup>: ' + $$(f.floorT_30d) + ' per 30 days; ' + $$(f.floorT_365d) + ' per 365 days' + (p.ramp.length ? ' (both at full contracted demand, after the ramp)' : '') + '; <b>' + $$(f.floorT_term) + '</b> over the term (' + r.runs.S0.totals.days + ' days). Full-load transmission over the term: ' + $$(f.fullT_term) + '.' +
      (nq ? ' Remaining transmission floor after month ' + s.mx + ': ' + $$(nq.transmission.remainingFloorAfterExit) + '.' : '') + '</p>' +
      '<table class="ex-sc"><thead><tr><th>Scenario</th><th>Billed<sup>1</sup></th><th>1. Revenue difference vs full load<sup>1</sup></th><th>2. Contractual exit obligation<sup>2</sup></th><th>3. Available collateral<sup>3</sup></th><th>4. Unsecured exit obligation<sup>2,3</sup></th><th>5. Residual cost and allocation<sup>4</sup></th><th>Transmission floor<sup>1</sup></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (r.s2Presets ? (function () { var other = s.preset === 'qualifying' ? r.s2Presets.nonqualifying : r.s2Presets.qualifying; return '<p class="ex-cav"><b>S2 under the other credit preset</b> (' + other.collateral.preset + (other.collateral.preset === 'qualifying' ? ', 70% exemption' : ', no exemption') + '): collateral held ' + G.fmtUSD(other.collateral.value) + '; unsecured exit obligation ' + G.fmtUSD(other.unsecured.value) + ', assuming collateral is collectible.</p>'; })() : '') +
      (r.summaries.S1b ? '<p class="ex-cav"><b>Interpretation.</b> ' + esc(r.summaries.S1b.exit.caveat) + '</p>' : '') +
      '<p class="ex-und"><b>' + esc(G.RESIDUAL_TEXT) + '</b> Needed to determine it: incremental cost of the connecting and network facilities; alternative use of the capacity; any CIAC actually paid; treatment of exit-fee receipts (O p. 24, fn. 97); the signed ESA.</p>' +
      '<div class="ex-cols"><div>' + inTable(inRows.slice(0, half)) + '</div><div>' + inTable(inRows.slice(half)) + '</div></div>' +
      '<div class="ex-limits"><b>Limits.</b> ' + limitsFor().map(esc).join(' ') + '</div>' +
      '<ol class="ex-notes">' + notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '<div class="ex-foot">Inputs SHA-256: <span id="ex-hash">' + esc(state.hash || 'computing') + '</span>. Abridged values are given in full in the evidence JSON, whose inputs_sha256 is this hash. Page numbers are PDF pages. T = tariff 261030057; O = order 251140150. Prototype; not legal or financial advice.</div>';
  }

  /** Hash the inputs of the current snapshot; resolves to the hex digest. */
  function updateHash() {
    var inputs = G.evidenceInputs(state.data, state.result.settings);
    var stamp = state.generatedAt;
    var setHash = function (h) {
      if (stamp !== state.generatedAt) return;
      state.hash = h;
      var el = $('ex-hash'); if (el) el.textContent = h;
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
    $('foot').innerHTML = 'Engine v' + G.ENGINE_VERSION + '. Inputs SHA-256: <code>' + esc(state.hash || 'computing') + '</code>. Computed ' + esc(state.generatedAt || '') +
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
    var el = $('ex-hash');
    if (el && !state.hash) el.textContent = 'still computing: use the Print exhibit button for a hashed exhibit';
  }
  document.addEventListener('DOMContentLoaded', function () {
    try { G.validateDeal(FILED); } catch (e) { $('banner-error').textContent = e.message; $('banner-error').hidden = false; return; }
    fillForm();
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
