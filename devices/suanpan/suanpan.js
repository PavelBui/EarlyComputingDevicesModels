/* Chinese suanpan: 13 rods, 2 upper beads (5 each) and 5 lower beads (1 each). */
(function () {
  'use strict';
  var el = UI.svgEl, fmt = UI.fmt;
  var RODS = 13;
  var X0 = 101.5, DX = 83;
  var TOP = 56, BEAM0 = 182, BEAM1 = 202, BOTTOM = 526;
  function cx(d) { return X0 + (RODS - 1 - d) * DX; }

  var columns = [];
  for (var d = RODS - 1; d >= 0; d--) {
    columns.push({
      x: cx(d), digit: d,
      slots: [
        { role: 'upper', y0: TOP, y1: BEAM0, n: 2, toward: 'bottom', value: 5 * Math.pow(10, d) },
        { role: 'lower', y0: BEAM1, y1: BOTTOM, n: 5, toward: 'top', value: Math.pow(10, d) }
      ]
    });
  }

  var rodLabels = [];
  var cfg = {
    style: 'suanpan', width: 1200, height: 600, columns: columns,
    beadPitch: 36, colWidth: 80, highlightY0: 50, highlightY1: 532,
    drawBackground: function (svg, defs) {
      var g = el('linearGradient', { id: 'sp-wood', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#7a3b22' }, g);
      el('stop', { offset: 1, 'stop-color': '#4a1f10' }, g);
      var bg = el('linearGradient', { id: 'sp-back', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#e9d3a4' }, bg);
      el('stop', { offset: 1, 'stop-color': '#c9a86a' }, bg);
      var bead = el('radialGradient', { id: 'sp-bead', cx: 0.4, cy: 0.35, r: 0.75 }, defs);
      el('stop', { offset: 0, 'stop-color': '#6b4a35' }, bead);
      el('stop', { offset: 0.45, 'stop-color': '#2b1a10' }, bead);
      el('stop', { offset: 1, 'stop-color': '#0d0806' }, bead);
      el('rect', { x: 30, y: 26, width: 1140, height: 530, rx: 14, fill: 'url(#sp-wood)', stroke: '#2b1208', 'stroke-width': 3 }, svg);
      el('rect', { x: 60, y: TOP, width: 1080, height: BOTTOM - TOP, fill: 'url(#sp-back)', stroke: '#2b1208', 'stroke-width': 2 }, svg);
      columns.forEach(function (c) {
        el('line', { x1: c.x, x2: c.x, y1: TOP, y2: BOTTOM, stroke: '#8a6a3a', 'stroke-width': 6 }, svg);
        el('line', { x1: c.x - 1.5, x2: c.x - 1.5, y1: TOP, y2: BOTTOM, stroke: '#d9b97a', 'stroke-width': 1.5 }, svg);
      });
    },
    drawSlot: function () {},
    drawBead: function (g) {
      el('path', {
        d: 'M-37 0 Q-31 -17 -15 -17 L15 -17 Q31 -17 37 0 Q31 17 15 17 L-15 17 Q-31 17 -37 0 Z',
        fill: 'url(#sp-bead)', stroke: '#000', 'stroke-width': 1.2
      }, g);
      el('path', { d: 'M-24 -9 Q0 -15 24 -9', stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, g);
    },
    drawForeground: function (svg) {
      // the beam with brass fittings and unit-dots every third rod
      el('rect', { x: 60, y: BEAM0, width: 1080, height: BEAM1 - BEAM0, fill: 'url(#sp-wood)', stroke: '#2b1208', 'stroke-width': 1.5 }, svg);
      [[62, 130], [1008, 130]].forEach(function (p) {
        el('rect', { x: p[0], y: BEAM0 + 2, width: p[1], height: BEAM1 - BEAM0 - 4, rx: 3, fill: '#d6b25e', stroke: '#7a5a1a' }, svg);
      });
      for (var d = 0; d < RODS; d += 3) el('circle', { cx: cx(d), cy: (BEAM0 + BEAM1) / 2, r: 4, fill: '#f6e7b8' }, svg);
      for (d = RODS - 1; d >= 0; d--) {
        var tx = el('text', { x: cx(d), y: 586, class: 'sp-rodval', 'text-anchor': 'middle' }, svg);
        rodLabels[d] = tx;
      }
    }
  };

  var ab = new BeadAbacus(document.getElementById('machine'), cfg);

  function renderReading() {
    for (var d = 0; d < RODS; d++) {
      var v = ab.digitValue(d);
      rodLabels[d].textContent = v;
      rodLabels[d].classList.toggle('big', v > 9);
    }
    document.getElementById('outReading').textContent = fmt(ab.integerValue());
  }

  AbacusApp({
    ab: ab,
    maxValue: 999999999999,
    examples: { add: [4785, 3967], sub: [8012, 2756] },
    renderReading: renderReading,
    valueText: function () { return fmt(ab.integerValue()); }
  });
})();
