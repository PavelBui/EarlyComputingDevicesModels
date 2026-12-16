/*
 * Roman hand abacus (bronze plate with slots):
 *  - 7 decimal columns |X| ((|)) (|) ∞ C X I: one upper bead (5) and four lower beads (1);
 *  - column Θ (unciae, twelfths): one upper bead = 6/12 and five lower beads = 1/12 each;
 *  - last column: S semuncia (1/24), Ↄ sicilicus (1/48), 2 sextulae (1/72 each).
 * Values are kept in "ticks" of 1/144 so that all fractions are whole numbers.
 */
(function () {
  'use strict';
  var el = UI.svgEl, fmt = UI.fmt, t = UI.t;
  var TICK = 144;
  var LABELS = ['|X|', '((|))', '(|)', '∞', 'C', 'X', 'I', 'Θ'];
  var UP0 = 50, UP1 = 196, LO0 = 262, LO1 = 604;
  function colX(p) { return 78 + p * 96; }

  var columns = [];
  for (var p = 0; p < 7; p++) {
    var d = 6 - p;
    columns.push({
      x: colX(p), digit: d, label: LABELS[p],
      slots: [
        { role: 'upper', y0: UP0, y1: UP1, n: 1, toward: 'bottom', value: 5 * Math.pow(10, d) * TICK },
        { role: 'lower', y0: LO0, y1: LO1, n: 4, toward: 'top', value: Math.pow(10, d) * TICK }
      ]
    });
  }
  columns.push({
    x: colX(7), digit: null, label: 'Θ',
    slots: [
      { role: 'unciaUpper', y0: UP0, y1: UP1, n: 1, toward: 'bottom', value: 6 * 12 },
      { role: 'uncia', y0: LO0, y1: LO1, n: 5, toward: 'top', value: 12 }
    ]
  });
  var FX = colX(8) + 14;
  columns.push({
    x: FX, digit: null, label: '',
    slots: [
      { role: 'semuncia', y0: 196, y1: 262, n: 1, toward: 'top', value: 6, mark: 'S' },
      { role: 'sicilicus', y0: 318, y1: 384, n: 1, toward: 'top', value: 3, mark: 'Ↄ' },
      { role: 'sextula', y0: 440, y1: 560, n: 2, toward: 'top', value: 2, mark: '2' }
    ]
  });

  var colVals = [];
  var cfg = {
    style: 'roman', width: 960, height: 690, columns: columns,
    beadPitch: 50, colWidth: 84, highlightY0: 36, highlightY1: 618,
    drawBackground: function (svg, defs) {
      var g = el('linearGradient', { id: 'ra-bronze', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#8a6e4e' }, g);
      el('stop', { offset: 0.5, 'stop-color': '#6c5238' }, g);
      el('stop', { offset: 1, 'stop-color': '#4e3a27' }, g);
      var bead = el('radialGradient', { id: 'ra-bead', cx: 0.38, cy: 0.32, r: 0.7 }, defs);
      el('stop', { offset: 0, 'stop-color': '#9b8063' }, bead);
      el('stop', { offset: 0.5, 'stop-color': '#4a3523' }, bead);
      el('stop', { offset: 1, 'stop-color': '#1f150c' }, bead);
      var noise = el('filter', { id: 'ra-noise' }, defs);
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.9, numOctaves: 2, result: 'n' }, noise);
      el('feColorMatrix', { type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0' }, noise);
      el('rect', { x: 14, y: 14, width: 932, height: 640, rx: 12, fill: 'url(#ra-bronze)', stroke: '#3a2a1a', 'stroke-width': 3 }, svg);
      el('rect', { x: 14, y: 14, width: 932, height: 640, rx: 12, filter: 'url(#ra-noise)' }, svg);
      el('rect', { x: 28, y: 28, width: 904, height: 612, rx: 6, fill: 'none', stroke: '#3a2a1a', 'stroke-opacity': 0.6, 'stroke-width': 2 }, svg);
    },
    drawSlot: function (svg, col, slot) {
      el('rect', { x: col.x - 11, y: slot.y0, width: 22, height: slot.y1 - slot.y0, rx: 11, fill: '#d9d4c8', stroke: '#2a1d10', 'stroke-width': 2 }, svg);
      el('line', { x1: col.x, x2: col.x, y1: slot.y0 + 8, y2: slot.y1 - 8, stroke: '#7d6f5a', 'stroke-width': 2 }, svg);
      if (slot.mark) {
        el('text', { x: col.x - 44, y: (slot.y0 + slot.y1) / 2 + 10, class: 'ra-label small', 'text-anchor': 'middle' }, svg).textContent = slot.mark;
      }
    },
    drawBead: function (g) {
      el('circle', { r: 23, fill: 'url(#ra-bead)', stroke: '#140d07', 'stroke-width': 1.2 }, g);
      el('ellipse', { cx: -7, cy: -9, rx: 8, ry: 5, fill: '#fff', 'fill-opacity': 0.18 }, g);
    },
    drawForeground: function (svg) {
      columns.forEach(function (c, ci) {
        if (c.label) el('text', { x: c.x, y: 240, class: 'ra-label', 'text-anchor': 'middle' }, svg).textContent = c.label;
        colVals[ci] = el('text', { x: c.x, y: 680, class: 'ra-colval', 'text-anchor': 'middle' }, svg);
      });
    }
  };

  var ab = new BeadAbacus(document.getElementById('machine'), cfg);

  /* ---------- Roman numerals */
  var RN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function basic(n) {
    var s = '';
    RN.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } });
    return s;
  }
  function overline(s) { return s.split('').map(function (c) { return c + '̅'; }).join(''); }
  function roman(n) {
    if (n === 0) return 'nihil';
    if (n < 4000) return basic(n);
    var m = Math.floor(n / 1e6), th = Math.floor(n / 1000) % 1000, r = n % 1000;
    return new Array(m + 1).join('|X̅|') + overline(basic(th)) + basic(r);
  }
  var UNCIA = ['', 'uncia', 'sextans', 'quadrans', 'triens', 'quincunx', 'semis', 'septunx', 'bes', 'dodrans', 'dextans', 'deunx'];

  function slotCount(role) {
    var ci = columns.length - (role === 'uncia' || role === 'unciaUpper' ? 2 : 1);
    var si = columns[ci].slots.findIndex(function (s) { return s.role === role; });
    return ab.count(ci, si);
  }

  /** Fraction part as words, e.g. "5/12 (quincunx) + 1/24 (semuncia)". */
  function fractionText() {
    var parts = [];
    var unc = 6 * slotCount('unciaUpper') + slotCount('uncia');
    if (unc) parts.push(unc + '/12' + (unc < 12 ? ' (' + UNCIA[unc] + ')' : ''));
    if (slotCount('semuncia')) parts.push('1/24 (semuncia)');
    if (slotCount('sicilicus')) parts.push('1/48 (sicilicus)');
    var sx = slotCount('sextula');
    if (sx) parts.push(sx + '/72 (' + (sx === 1 ? 'sextula' : 'sextulae') + ')');
    return parts.join(' + ');
  }
  function valueText() {
    var total = ab.totalTicks();
    var ip = Math.floor(total / TICK), fr = total % TICK;
    var s = fmt(ip);
    if (fr) s += ' + ' + fractionText() + ' ≈ ' + (total / TICK).toFixed(4).replace('.', I18N.lang === 'ru' ? ',' : '.');
    return s;
  }

  function renderReading() {
    var total = ab.totalTicks();
    var ip = Math.floor(total / TICK), fr = total % TICK;
    columns.forEach(function (c, ci) {
      var v;
      if (c.digit != null) v = ab.digitValue(c.digit);
      else if (ci === columns.length - 2) v = (6 * slotCount('unciaUpper') + slotCount('uncia')) + '/12';
      else v = '';
      colVals[ci].textContent = v;
    });
    document.getElementById('outReading').textContent = fmt(ip);
    document.getElementById('outRoman').textContent = roman(ip);
    var f = document.getElementById('outFrac');
    f.textContent = fr ? t('res.frac', { f: fractionText(), v: valueText() }) : '';
  }

  AbacusApp({
    ab: ab,
    maxValue: 9999999,
    examples: { add: [1776, 2459], sub: [2026, 753] },
    renderReading: renderReading,
    valueText: valueText
  });
})();
