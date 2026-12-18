/* gridgap chart: cumulative demand charges over the contract term, as an SVG string.
   Pure: takes a plain model (dollar values in millions, already computed by the engine)
   and a layout, returns markup. Classic script: sets globalThis.GridGapChart; also CommonJS. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  root.GridGapChart = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /** $M value as "$57.25M", or "$1.23B" from 1,000 million. */
  function money(v) {
    if (Math.abs(v) >= 1000) return '$' + (v / 1000).toFixed(2) + 'B';
    return '$' + v.toFixed(2) + 'M';
  }
  function tickMoney(v) {
    if (v === 0) return '$0';
    if (v >= 1000) return '$' + +(v / 1000).toFixed(2) + 'B';
    return '$' + +v.toFixed(2) + 'M';
  }

  /** Axis maximum and step: about four gridlines, top a little above the largest value. */
  function niceScale(maxVal) {
    var target = Math.max(maxVal, 1e-9);
    var mag = Math.pow(10, Math.floor(Math.log10(target)));
    var step = mag;
    [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10].some(function (k) { step = k * mag; return target / step <= 4; });
    var half = step / 2;
    var top = Math.ceil((maxVal * 1.04) / half) * half;
    if (!(top > 0)) { top = 1; step = 1; }
    return { max: top, step: step };
  }

  /** Spread label blocks vertically so none overlap; keeps each as close to its anchor as it can. */
  function spread(items, minY, maxY) {
    items.sort(function (a, b) { return a.want - b.want; });
    var prev = minY;
    items.forEach(function (it) { it.top = Math.max(it.want - it.h / 2, prev); prev = it.top + it.h + it.pad; });
    var limit = maxY;
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      if (it.top + it.h > limit) it.top = limit - it.h;
      limit = it.top - it.pad;
    }
    return items;
  }

  function yearTicks(model, narrow) {
    var out = [];
    var sy = model.startYear, si = model.startMonthIdx;
    var lastYear = sy + Math.floor((si + model.term) / 12);
    for (var yr = sy; yr <= lastYear; yr++) {
      var m = (yr - sy) * 12 - si;
      if (m < 0 || m > model.term) continue;
      out.push({ yr: yr, m: m });
    }
    if (si !== 0) out.unshift({ yr: model.startLabel, m: 0 });
    var step = narrow ? 5 : 2;
    var base = out.filter(function (t) { return typeof t.yr === 'number'; })[0].yr;
    var minSep = narrow ? 30 : 12;
    var keep = out.filter(function (t, i) { return i === 0 || (typeof t.yr === 'number' && (t.yr - base) % step === 0 && t.m - out[0].m >= minSep); });
    var last = out[out.length - 1];
    if (keep[keep.length - 1] !== last) {
      var spanYears = (last.m - keep[keep.length - 1].m) / 12;
      if (spanYears >= (narrow ? 3 : 1.5)) keep.push(last); else keep[keep.length - 1] = last;
    }
    return keep;
  }

  /**
   * model: { term, startYear, startMonthIdx, startLabel, view: 'full'|'half'|'leave',
   *   full, floor, trans: [[month, $M]] cumulative from [0, 0],
   *   scen: [[month, $M]] (half: whole term; leave: months 0..mx),
   *   names: { full, scen, floor, trans, bracket }, minTPct,
   *   leave: { mx, paid, exitFee, total, floorAtMx, floorEnd, equal, endLabel, paidNote },
   *   half: { total, diff, ratchet: { m1, m2, text } | null } }
   * o: { W, H, narrow, fs }
   */
  var dropped = [];
  function svg(model, o) {
    dropped = [];
    var narrow = !!o.narrow, fs = o.fs || (narrow ? 12 : 15);
    var lh = Math.round(fs * 1.25);
    var W = o.W, H = o.H;
    var L = narrow ? 46 : 66, R = narrow ? 96 : 250, T = model.view === 'leave' ? 34 : 14, B = 50;
    var pw = W - L - R, ph = H - T - B;
    var term = model.term, view = model.view;
    var full = model.full, floor = model.floor, trans = model.trans, scen = model.scen || null;
    var lv = model.leave, hf = model.half;
    var endOf = function (pts) { return pts[pts.length - 1][1]; };
    var maxVal = Math.max(endOf(full), lv && view === 'leave' ? lv.total : 0, scen ? endOf(scen) : 0);
    var sc = niceScale(maxVal);
    var X = function (m) { return L + (m / term) * pw; };
    var Y = function (v) { return T + ph - (v / sc.max) * ph; };
    var path = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '); };
    var parts = [];

    // grid and axes
    for (var v = 0; v <= sc.max + 1e-9; v += sc.step) {
      parts.push('<line x1="' + L + '" x2="' + (L + pw) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" class="c-grid"/>' +
        '<text x="' + (L - 8) + '" y="' + (Y(v) + fs / 3).toFixed(1) + '" class="c-tick" text-anchor="end">' + tickMoney(v) + '</text>');
    }
    yearTicks(model, narrow).forEach(function (t) {
      parts.push('<line x1="' + X(t.m).toFixed(1) + '" x2="' + X(t.m).toFixed(1) + '" y1="' + (T + ph) + '" y2="' + (T + ph + 6) + '" class="c-axis"/>' +
        '<text x="' + X(t.m).toFixed(1) + '" y="' + (T + ph + 8 + fs) + '" class="c-tick" text-anchor="middle">' + esc(t.yr) + '</text>');
    });
    var months = [[0, 'month 1'], [term, 'month ' + term]];
    if (view === 'leave' && lv) {
      var room = narrow ? 70 : 90;
      if (X(lv.mx) - X(0) > room && X(term) - X(lv.mx) > room) months.push([lv.mx, 'month ' + lv.mx]);
    }
    months.forEach(function (mm) {
      parts.push('<text x="' + X(mm[0]).toFixed(1) + '" y="' + (T + ph + 12 + 2 * fs) + '" class="c-tick c-small" text-anchor="middle">' + esc(mm[1]) + '</text>');
    });

    // series
    parts.push('<path d="' + path(full) + '" class="c-full"/>');
    parts.push('<path d="' + path(floor) + '" class="c-floor"/>');
    parts.push('<path d="' + path(trans) + '" class="c-trans"/>');

    var rightX = X(term) + (view === 'leave' ? 28 : 10);
    var labels = [];
    var addLabel = function (want, lines, cls, anchorY) { labels.push({ want: want, lines: lines, cls: cls, anchorY: anchorY, h: lines.length * lh, pad: narrow ? 7 : 8 }); };

    if (view === 'full') {
      parts.push('<path d="' + path(full) + '" class="c-scen"/>');
    }
    if (view === 'half' && scen) {
      parts.push('<path d="' + path(scen) + '" class="c-scen"/>');
      if (hf && hf.ratchet) {
        var r1 = hf.ratchet.m1, r2 = hf.ratchet.m2;
        var seg = scen.filter(function (p) { return p[0] >= r1 - 1 && p[0] <= r2; });
        parts.push('<path d="' + path(seg) + '" class="c-ratchet"/>');
        var rc = seg[Math.floor(seg.length / 2)];
        parts.push('<circle cx="' + X(rc[0]).toFixed(1) + '" cy="' + Y(rc[1]).toFixed(1) + '" r="' + (narrow ? 11 : 14) + '" class="c-ring"/>');
        var mid = seg[Math.floor(seg.length / 2)];
        var ax = X(mid[0]), ay = Y(mid[1]);
        // label above the full-load line, as low as it can sit without crossing it; short leader to the segment
        var tl = narrow ? hf.ratchet.short : hf.ratchet.text;
        var tx = Math.max(L + 6, ax - 20);
        var textW = Math.max.apply(null, tl.map(function (t) { return t.length; })) * fs * 0.56;
        var mEnd = Math.min(term, ((tx + textW - L) / pw) * term);
        var fullAt = full[Math.min(full.length - 1, Math.ceil(mEnd))][1];
        var ty = Math.max(T + tl.length * lh, Math.min(ay - 30, Y(fullAt) - 10));
        parts.push('<line x1="' + ax.toFixed(1) + '" y1="' + (ay - 5).toFixed(1) + '" x2="' + tx.toFixed(1) + '" y2="' + (ty + 4).toFixed(1) + '" class="c-leader c-brkc"/>');
        tl.forEach(function (line, i) { parts.push('<text x="' + (tx + 4).toFixed(1) + '" y="' + (ty - (tl.length - 1 - i) * lh).toFixed(1) + '" class="c-lab c-brk-t' + (i === 0 ? ' c-b' : '') + '">' + esc(line) + '</text>'); });
      }
    }
    if (view === 'leave' && lv && scen) {
      parts.push('<line x1="' + X(lv.mx).toFixed(1) + '" x2="' + X(lv.mx).toFixed(1) + '" y1="' + T + '" y2="' + (T + ph) + '" class="c-guide"/>' +
        (function () {
          var w = lv.endLabel.length * fs * 0.56, x = X(lv.mx), a = 'middle';
          if (x - w / 2 < L + 2) { a = 'start'; x = Math.max(L + 2, x + 4); } else if (x + w / 2 > W - 2) { a = 'end'; x = x - 4; }
          return '<text x="' + x.toFixed(1) + '" y="' + (T - 10) + '" class="c-tick" text-anchor="' + a + '">' + esc(lv.endLabel) + '</text>';
        })());
      parts.push('<path d="' + path(scen) + ' L' + X(lv.mx).toFixed(1) + ',' + Y(lv.total).toFixed(1) + ' L' + X(term).toFixed(1) + ',' + Y(lv.total).toFixed(1) + '" class="c-scen"/>');
      parts.push('<circle cx="' + X(lv.mx).toFixed(1) + '" cy="' + Y(lv.floorAtMx).toFixed(1) + '" r="5" class="c-dot"/><circle cx="' + X(term).toFixed(1) + '" cy="' + Y(lv.floorEnd).toFixed(1) + '" r="5" class="c-dot"/>');
      var bx = X(lv.mx) - 14, bx2 = X(term) + 14;
      parts.push('<line x1="' + X(lv.mx).toFixed(1) + '" x2="' + bx2.toFixed(1) + '" y1="' + Y(lv.floorAtMx).toFixed(1) + '" y2="' + Y(lv.floorAtMx).toFixed(1) + '" class="c-dotguide"/>');
      var br = function (x, y1, y2, d) { return '<path d="M' + (x + 7 * d).toFixed(1) + ',' + Y(y1).toFixed(1) + ' H' + x.toFixed(1) + ' V' + Y(y2).toFixed(1) + ' H' + (x + 7 * d).toFixed(1) + '" class="c-bracket"/>'; };
      parts.push(br(bx, lv.paid, lv.total, 1) + br(bx2, lv.floorAtMx, lv.floorEnd, -1));
      // Annotations are placed in priority order; each is skipped if its box would overlap one already
      // placed, the axis zone, or the right-hand label column. Nothing is drawn on top of anything else.
      var boxes = [[0, T + ph + 2, W, H]];
      var boxOf = function (x, y, anchor, text) {
        var w = String(text).length * fs * 0.56;
        var x0 = anchor === 'end' ? x - w : x;
        return [x0 - 2, y - fs, x0 + w + 2, y + 4];
      };
      var hits = function (b) { return b[0] < L - 4 || b[2] > X(term) + 8 || boxes.some(function (o) { return b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]; }); };
      var putGroup = function (items) {
        var bs = items.map(function (it) { return boxOf(it.x, it.y, it.a, it.t); });
        if (bs.some(hits)) return false;
        bs.forEach(function (b) { boxes.push(b); });
        items.forEach(function (it) { parts.push('<text x="' + it.x.toFixed(1) + '" y="' + it.y.toFixed(1) + '" class="c-lab ' + it.c + '" text-anchor="' + it.a + '">' + esc(it.t) + '</text>'); });
        return true;
      };
      // 1. exit fee: above the horizontal, left of its bracket, else right of the drop line
      var exY = Y(lv.total) - 8;
      var exA = { x: bx - 8, a: 'end' };
      var exItems = function (o) { return [{ x: o.x, y: exY - lh, a: o.a, t: 'Exit fee', c: 'c-brk-t' }, { x: o.x, y: exY, a: o.a, t: money(lv.exitFee), c: 'c-brk-t c-b' }]; };
      if (!putGroup(exItems(exA))) { exA = { x: X(lv.mx) + 10, a: 'start' }; putGroup(exItems(exA)); }
      // 2. billed while served: full note when it fits, the amount alone otherwise
      var tiny = narrow && W < 330;
      var plX = exA.a === 'end' ? bx - 8 : X(lv.mx) + 10;
      var plY = Y(lv.paid) - 4;
      var paidLines = function (ls) { return ls.map(function (t, i) { return { x: plX, y: plY - (ls.length - 1 - i) * lh, a: exA.a, t: t, c: 'c-scen-t' + (i === 0 ? ' c-b' : '') }; }); };
      if (narrow || !putGroup(paidLines([money(lv.paid)].concat(lv.paidNote)))) {
        if (tiny || !putGroup(paidLines([money(lv.paid) + (narrow ? '' : ' billed')]))) dropped.push('billed before leaving ' + money(lv.paid));
      }
      // 3. floor at the exit month: below right of the dot, else below left, else above
      var fText = narrow ? money(lv.floorAtMx) : model.names.floorAtMx + ' ' + money(lv.floorAtMx);
      [[X(lv.mx) + 8, Y(lv.floorAtMx) + lh + 4, 'start'], [X(lv.mx) - 8, Y(lv.floorAtMx) + lh + 4, 'end'], [X(lv.mx) + 8, Y(lv.floorAtMx) - 10, 'start'], [X(lv.mx) - 8, Y(lv.floorAtMx) - 10, 'end']]
        .some(function (c) { return putGroup([{ x: c[0], y: c[1], a: c[2], t: fText, c: 'c-floor-t' }]); }) || dropped.push('contract floor at the exit month ' + money(lv.floorAtMx));
      // 4. floor still to accrue
      var midB = (lv.floorAtMx + lv.floorEnd) / 2;
      if (narrow) {
        if (tiny || !putGroup([{ x: bx2 - 10, y: Y(midB) - 2, a: 'end', t: money(lv.floorEnd - lv.floorAtMx), c: 'c-brk-t c-b' }].concat(lv.equal ? [{ x: bx2 - 10, y: Y(midB) - 2 + lh, a: 'end', t: '= exit fee', c: 'c-brk-t' }] : []))) dropped.push('floor still to accrue ' + money(lv.floorEnd - lv.floorAtMx) + (lv.equal ? ', equal to the exit fee' : ''));
      } else {
        addLabel(Y(midB), model.names.bracket.concat([money(lv.floorEnd - lv.floorAtMx)], lv.equal ? ['= the exit fee'] : []), 'c-brk-t', null);
      }
    }

    // right-hand labels for line ends
    var endLab = function (name, value, cls, bold) {
      var lines = narrow ? [name, money(value)] : (Array.isArray(name) ? name.slice(0, -1).concat([name[name.length - 1] + ' ' + money(value)]) : [name + ' ' + money(value)]);
      addLabel(Y(value), lines, cls + (bold ? ' c-b' : ''), Y(value));
    };
    var nm = function (k) { return narrow ? model.names.short[k] : model.names[k]; };
    if (view === 'full') endLab(nm('full'), endOf(full), 'c-scen-t', true);
    else endLab(nm('full'), endOf(full), '', false);
    if (view === 'half' && scen) endLab(nm('scen'), endOf(scen), 'c-scen-t', true);
    if (view === 'leave' && lv) endLab(nm('scen'), lv.total, 'c-scen-t', true);
    endLab(nm('floor'), endOf(floor), 'c-floor-t', false);
    endLab(nm('trans'), endOf(trans), 'c-trans-t', false);

    spread(labels, T - lh, T + ph + B - lh).forEach(function (it) {
      var first = it.top + lh * 0.8;
      if (it.anchorY !== null && Math.abs(it.top + lh * 0.4 - it.anchorY) > lh * 0.6) {
        parts.push('<line x1="' + (X(term) + 3).toFixed(1) + '" y1="' + it.anchorY.toFixed(1) + '" x2="' + (rightX - 3).toFixed(1) + '" y2="' + (it.top + lh * 0.45).toFixed(1) + '" class="c-leader"/>');
      }
      it.lines.forEach(function (line, i) {
        parts.push('<text x="' + rightX.toFixed(1) + '" y="' + (first + i * lh).toFixed(1) + '" class="c-lab ' + it.cls + '">' + esc(line) + '</text>');
      });
    });

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(model.summary || 'Cumulative demand charges over the contract term') + '" style="font-size:' + fs + 'px">' + parts.join('') + '</svg>';
  }

  return { svg: svg, money: money, niceScale: niceScale, dropped: function () { return dropped.slice(); } };
});
