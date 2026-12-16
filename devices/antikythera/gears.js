/*
 * Schematic of the main gear trains (tooth counts after Freeth et al., 2006). Not to scale:
 * every meshing pair is drawn touching; gears fixed on one axle are linked by a dashed line.
 * Rotation speeds are exact: each gear turns at (its train ratio) turns per year of b1.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  function R(teeth) { return 0.55 * teeth + 6; }
  function polar(c, r, deg) { var a = deg * Math.PI / 180; return [c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)]; }
  function pt(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }

  var c1r = -64 / 38, d1r = -c1r * 48 / 24, e2r = -d1r * 127 / 32;
  var l1r = -64 / 38, m1r = -l1r * 53 / 96, n1r = -m1r * 15 / 53;
  var GEARS = [
    { id: 'a1', teeth: 48, x: 90, y: 250, rate: -224 / 48 },
    { id: 'b1', teeth: 224, x: 251.6, y: 250, rate: 1, spokes: true },
    { id: 'b2', teeth: 64, x: 500, y: 150, rate: 1 },
    { id: 'c1', teeth: 38, x: 568.1, y: 150, rate: c1r },
    { id: 'l1', teeth: 38, x: 500, y: 218.1, rate: l1r },
    { id: 'c2', teeth: 48, x: 720, y: 150, rate: c1r },
    { id: 'd1', teeth: 24, x: 771.6, y: 150, rate: d1r },
    { id: 'd2', teeth: 127, x: 960, y: 210, rate: d1r, spokes: true },
    { id: 'e2', teeth: 32, x: 1059.45, y: 210, rate: e2r },
    { id: 'l2', teeth: 53, x: 520, y: 470, rate: l1r },
    { id: 'm1', teeth: 96, x: 613.95, y: 470, rate: m1r, spokes: true },
    { id: 'm2', teeth: 15, x: 780, y: 470, rate: m1r },
    { id: 'n1', teeth: 53, x: 829.4, y: 470, rate: n1r }
  ];
  var AXLES = [['b1', 'b2'], ['c1', 'c2'], ['d1', 'd2'], ['l1', 'l2'], ['m1', 'm2']];

  function gearPath(c, teeth, r) {
    var h = Math.min(7, r * 0.14), step = 360 / teeth, pts = [];
    for (var j = 0; j < teeth; j++) {
      var a = j * step;
      pts.push(pt(polar(c, r - h / 2, a)));
      pts.push(pt(polar(c, r + h / 2, a + step / 2)));
    }
    return 'M' + pts.join(' L') + ' Z';
  }

  function AntikytheraGears(host) {
    var svg = el('svg', { viewBox: '0 0 1240 720', class: 'stage-svg ak-svg ak-gears', role: 'img' });
    this.svg = svg;
    var byId = {};
    GEARS.forEach(function (g) { byId[g.id] = g; });
    el('rect', { x: 16, y: 12, width: 1208, height: 700, rx: 14, class: 'ak-plate' }, svg);
    this.title = el('text', { x: 34, y: 44, class: 'ak-title' }, svg);
    this.note = el('text', { x: 34, y: 690, class: 'ak-small' }, svg);

    AXLES.forEach(function (a) {
      var p = byId[a[0]], q = byId[a[1]];
      el('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, class: 'ak-axle' }, svg);
    });
    el('line', { x1: byId.e2.x, y1: byId.e2.y, x2: 1090, y2: 470, class: 'ak-axle' }, svg);

    this.groups = GEARS.map(function (g) {
      var r = R(g.teeth), c = [g.x, g.y];
      var grp = el('g', null, svg);
      el('path', { d: gearPath(c, g.teeth, r), class: 'ak-gear' }, grp);
      if (g.spokes) {
        for (var q = 0; q < 4; q++) {
          var a0 = q * 90 + 14, a1 = q * 90 + 76, ri = r * 0.22, ro = r * 0.78;
          var P = [polar(c, ro, a0), polar(c, ro, a1), polar(c, ri, a1), polar(c, ri, a0)];
          el('path', { d: 'M' + pt(P[0]) + ' A' + ro + ' ' + ro + ' 0 0 1 ' + pt(P[1]) + ' L' + pt(P[2]) + ' A' + ri + ' ' + ri + ' 0 0 0 ' + pt(P[3]) + ' Z', class: 'ak-gear-hole' }, grp);
        }
      } else {
        el('circle', { cx: g.x, cy: g.y, r: r * 0.55, class: 'ak-gear-inner' }, grp);
      }
      el('line', { x1: g.x, y1: g.y, x2: g.x, y2: g.y - r * 0.85, class: 'ak-gear-mark' }, grp);
      el('circle', { cx: g.x, cy: g.y, r: 4, fill: '#20241a' }, svg);
      el('text', { x: g.x, y: g.y + r + 26, class: 'ak-gear-label', 'text-anchor': 'middle' }, svg).textContent = g.id + ' · ' + g.teeth;
      return { g: g, grp: grp };
    });

    // pin-and-slot pair k1/k2 (rotate at the Moon's rate; k2 runs ahead/behind k1)
    var kc1 = [1090, 470], kc2 = [1100, 476], kr = R(50);
    this.k1 = el('g', null, svg);
    el('path', { d: gearPath(kc1, 50, kr), class: 'ak-gear', 'fill-opacity': 0.85 }, this.k1);
    el('circle', { cx: kc1[0], cy: kc1[1] - kr * 0.6, r: 5, fill: '#f2c14e', stroke: '#5a4100' }, this.k1);
    this.k2 = el('g', null, svg);
    el('path', { d: gearPath(kc2, 50, kr), class: 'ak-gear ak-gear-k2' }, this.k2);
    el('rect', { x: kc2[0] - 5, y: kc2[1] - kr * 0.85, width: 10, height: kr * 0.6, rx: 4, class: 'ak-slot' }, this.k2);
    el('text', { x: 1095, y: 470 + kr + 26, class: 'ak-gear-label', 'text-anchor': 'middle' }, svg).textContent = 'k1 / k2 · 50 / 50';
    this.kc1 = kc1; this.kc2 = kc2;

    // outputs
    this.outSun = el('text', { x: 251.6, y: 440, class: 'ak-out', 'text-anchor': 'middle' }, svg);
    this.outMoon = el('text', { x: 1206, y: 600, class: 'ak-out', 'text-anchor': 'end' }, svg);
    this.outMet = el('text', { x: 829.4, y: 560, class: 'ak-out', 'text-anchor': 'middle' }, svg);
    this.outCrank = el('text', { x: 90, y: 330, class: 'ak-out', 'text-anchor': 'middle' }, svg);
    this.kDiff = el('text', { x: 1206, y: 628, class: 'ak-small', 'text-anchor': 'end' }, svg);
    this.train1 = el('text', { x: 500, y: 74, class: 'ak-dial-name' }, svg);
    this.train2 = el('text', { x: 470, y: 372, class: 'ak-dial-name' }, svg);
    this.ratio1 = el('text', { x: 500, y: 100, class: 'ak-small' }, svg);
    this.ratio2 = el('text', { x: 470, y: 398, class: 'ak-small' }, svg);
    host.appendChild(svg);
  }

  AntikytheraGears.prototype.setLabels = function (t) {
    this._t = t;
    this.title.textContent = t('ak.gearsTitle');
    this.note.textContent = t('ak.gearsNote');
    this.outSun.textContent = t('ak.outSun');
    this.outMoon.textContent = t('ak.outMoon');
    this.outMet.textContent = t('ak.outMet');
    this.outCrank.textContent = t('ak.crank');
    this.train1.textContent = t('ak.trainMoon');
    this.train2.textContent = t('ak.trainMet');
    this.ratio1.textContent = '64/38 × 48/24 × 127/32 = 254/19 ≈ 13.368';
    this.ratio2.textContent = '64/38 × 53/96 × 15/53 = 5/19 ≈ 0.263';
  };

  AntikytheraGears.prototype.update = function (s) {
    var years = s.years;
    this.groups.forEach(function (o) {
      var a = ((o.g.rate * years * 360) % 360 + 360) % 360;
      o.grp.setAttribute('transform', 'rotate(' + a.toFixed(2) + ' ' + o.g.x + ' ' + o.g.y + ')');
    });
    var k1a = s.moonMean, k2a = s.moon;
    this.k1.setAttribute('transform', 'rotate(' + k1a.toFixed(2) + ' ' + this.kc1[0] + ' ' + this.kc1[1] + ')');
    this.k2.setAttribute('transform', 'rotate(' + k2a.toFixed(2) + ' ' + this.kc2[0] + ' ' + this.kc2[1] + ')');
    if (this._t) this.kDiff.textContent = this._t('ak.kDiff', { d: (s.moonAnomalyCorr >= 0 ? '+' : '') + s.moonAnomalyCorr.toFixed(1) });
  };

  window.AntikytheraGears = AntikytheraGears;
})();
