/*
 * Reconstructed front and back dials of the Antikythera mechanism (schematic, after the published reconstructions).
 * Angles are measured clockwise from 12 o'clock.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var FC = [330, 362];                // front dial centre
  var UC = [1040, 190], LC = [1040, 532]; // back dials: upper (Metonic), lower (Saros)
  var R0 = 72, R1 = 158;              // spiral radii
  var CRANK = [92, 640];

  function polar(c, r, deg) {
    var a = deg * Math.PI / 180;
    return [c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)];
  }
  function pt(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function rot(deg, c) { return 'rotate(' + deg.toFixed(2) + ' ' + c[0] + ' ' + c[1] + ')'; }

  /* ---------------------------------------------------------------- spiral helpers */
  function Spiral(c, n, turns) {
    this.c = c; this.n = n; this.turns = turns;
    this.w = (R1 - R0) / turns / 2 * 0.82;
  }
  Spiral.prototype.r = function (theta) { return R0 + (R1 - R0) * theta / (this.turns * 360); };
  Spiral.prototype.cellTheta = function (cell) { return cell * this.turns * 360 / this.n; };
  Spiral.prototype.path = function (off) {
    var d = '', max = this.turns * 360;
    for (var th = 0; th <= max; th += 3) d += (th ? ' L' : 'M') + pt(polar(this.c, this.r(th) + off, th));
    return d;
  };
  Spiral.prototype.cellPolygon = function (cell) {
    var a = this.cellTheta(cell), b = this.cellTheta(cell + 1), pts = [], th;
    for (th = a; th <= b; th += 1) pts.push(pt(polar(this.c, this.r(th) - this.w, th)));
    pts.push(pt(polar(this.c, this.r(b) - this.w, b)));
    pts.push(pt(polar(this.c, this.r(b) + this.w, b)));
    for (th = b; th >= a; th -= 1) pts.push(pt(polar(this.c, this.r(th) + this.w, th)));
    return pts.join(' ');
  };

  function moonPhasePath(r, elong) {
    var k = Math.cos(elong * Math.PI / 180);
    var waxing = elong < 180;
    var rx = Math.abs(k) * r;
    var limbSweep = waxing ? 1 : 0;
    var termSweep = k > 0 ? (waxing ? 0 : 1) : (waxing ? 1 : 0);
    return 'M0 ' + (-r) + ' A' + r + ' ' + r + ' 0 0 ' + limbSweep + ' 0 ' + r +
      ' A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + termSweep + ' 0 ' + (-r) + ' Z';
  }

  function AntikytheraDials(host) {
    var self = this;
    this.listeners = {};
    var svg = el('svg', { viewBox: '0 0 1240 720', class: 'stage-svg ak-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g = el('linearGradient', { id: 'ak-bronze', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#7d8a6c' }, g);
    el('stop', { offset: 0.5, 'stop-color': '#5f6b52' }, g);
    el('stop', { offset: 1, 'stop-color': '#434d3a' }, g);
    var face = el('radialGradient', { id: 'ak-face' }, defs);
    el('stop', { offset: 0, 'stop-color': '#3a3f30' }, face);
    el('stop', { offset: 1, 'stop-color': '#22261c' }, face);
    var gold = el('radialGradient', { id: 'ak-gold', cx: 0.35, cy: 0.35 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff3b0' }, gold);
    el('stop', { offset: 1, 'stop-color': '#e0a800' }, gold);

    /* ---------------- front */
    el('rect', { x: 16, y: 12, width: 630, height: 700, rx: 14, class: 'ak-plate' }, svg);
    this.frontTitle = el('text', { x: 34, y: 42, class: 'ak-title' }, svg);
    el('circle', { cx: FC[0], cy: FC[1], r: 308, class: 'ak-ring-bg' }, svg);

    // Egyptian calendar ring (rotatable)
    this.calRing = el('g', null, svg);
    el('circle', { cx: FC[0], cy: FC[1], r: 306, class: 'ak-cal-ring' }, this.calRing);
    el('circle', { cx: FC[0], cy: FC[1], r: 262, class: 'ak-line' }, this.calRing);
    this.calLabels = [];
    for (var day = 0; day < 365; day++) {
      var a = day * 360 / 365;
      var len = day % 30 === 0 && day <= 360 ? 14 : (day % 5 === 0 ? 7 : 4);
      el('line', { x1: polar(FC, 306, a)[0], y1: polar(FC, 306, a)[1], x2: polar(FC, 306 - len, a)[0], y2: polar(FC, 306 - len, a)[1], class: 'ak-tick' }, this.calRing);
    }
    for (var m = 0; m < 13; m++) {
      var mid = m < 12 ? (m * 30 + 15) * 360 / 365 : (360 + 2.5) * 360 / 365;
      var p = polar(FC, 276, mid);
      var tx = el('text', { x: p[0], y: p[1], class: 'ak-cal-text', 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: rot(mid, p) }, this.calRing);
      this.calLabels.push(tx);
    }

    // Zodiac ring (fixed)
    el('circle', { cx: FC[0], cy: FC[1], r: 258, class: 'ak-zod-ring' }, svg);
    el('circle', { cx: FC[0], cy: FC[1], r: 212, class: 'ak-line' }, svg);
    this.zodLabels = [];
    for (var deg = 0; deg < 360; deg += 1) {
      var L = deg % 30 === 0 ? 46 : (deg % 10 === 0 ? 12 : (deg % 5 === 0 ? 8 : 0));
      if (!L) continue;
      el('line', { x1: polar(FC, 258, deg)[0], y1: polar(FC, 258, deg)[1], x2: polar(FC, 258 - L, deg)[0], y2: polar(FC, 258 - L, deg)[1], class: 'ak-tick' }, svg);
    }
    for (var z = 0; z < 12; z++) {
      var zp = polar(FC, 234, z * 30 + 15);
      this.zodLabels.push(el('text', { x: zp[0], y: zp[1], class: 'ak-zod-text', 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: rot(z * 30 + 15, zp) }, svg));
    }
    el('circle', { cx: FC[0], cy: FC[1], r: 210, fill: 'url(#ak-face)' }, svg);

    // Sun pointer
    this.sunPtr = el('g', null, svg);
    el('line', { x1: FC[0], y1: FC[1] + 20, x2: FC[0], y2: FC[1] - 256, class: 'ak-sun-ptr' }, this.sunPtr);
    el('circle', { cx: FC[0], cy: FC[1] - 186, r: 15, fill: 'url(#ak-gold)', stroke: '#8a6400' }, this.sunPtr);
    // Moon pointer + phase ball (drawn upright)
    this.moonPtr = el('g', null, svg);
    el('line', { x1: FC[0], y1: FC[1] + 16, x2: FC[0], y2: FC[1] - 232, class: 'ak-moon-ptr' }, this.moonPtr);
    this.moonBall = el('g', null, svg);
    el('circle', { r: 22, fill: '#1b1b1b', stroke: '#c7c7c7', 'stroke-width': 2 }, this.moonBall);
    this.moonLit = el('path', { fill: '#f1f1e8' }, this.moonBall);
    el('circle', { cx: FC[0], cy: FC[1], r: 10, fill: '#a7b08c', stroke: '#2b2f22', 'stroke-width': 2 }, svg);

    // crank
    this.crankTitle = el('title', null, svg);
    var crank = el('g', { class: 'ak-crank' }, svg);
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 46, class: 'ak-crank-disc' }, crank);
    this.crankArm = el('g', null, crank);
    el('line', { x1: CRANK[0], y1: CRANK[1], x2: CRANK[0], y2: CRANK[1] - 40, class: 'ak-crank-arm' }, this.crankArm);
    this.crankKnob = el('circle', { cx: CRANK[0], cy: CRANK[1] - 40, r: 13, class: 'ak-crank-knob' }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 7, fill: '#2b2f22' }, crank);
    el('title', null, crank);
    this.crankG = crank;
    this.crankLabel = el('text', { x: CRANK[0], y: CRANK[1] + 64, class: 'ak-small', 'text-anchor': 'middle' }, svg);
    this._bindCrank(crank);

    /* ---------------- back */
    el('rect', { x: 660, y: 12, width: 564, height: 700, rx: 14, class: 'ak-plate' }, svg);
    this.backTitle = el('text', { x: 678, y: 42, class: 'ak-title' }, svg);
    this.met = new Spiral(UC, 235, 5);
    this.sar = new Spiral(LC, 223, 4);
    this.metTitle = el('text', { x: 678, y: 74, class: 'ak-dial-name' }, svg);
    this.sarTitle = el('text', { x: 678, y: 412, class: 'ak-dial-name' }, svg);
    [this.met, this.sar].forEach(function (s) {
      el('circle', { cx: s.c[0], cy: s.c[1], r: R1 + s.w + 8, class: 'ak-back-face' }, svg);
      el('path', { d: s.path(-s.w), class: 'ak-spiral' }, svg);
      el('path', { d: s.path(+s.w), class: 'ak-spiral' }, svg);
      for (var c = 0; c <= s.n; c++) {
        var th = s.cellTheta(c);
        var p1 = polar(s.c, s.r(th) - s.w, th), p2 = polar(s.c, s.r(th) + s.w, th);
        el('line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], class: 'ak-cell' }, svg);
      }
      s.hl = el('polygon', { class: 'ak-cell-hl' }, svg);
    });
    this.glyphLayer = el('g', null, svg);
    this.glyphCycle = null;

    // subdials
    this.games = this._subdial(svg, [UC[0] - 31, UC[1]], 25, 4, ['1', '2', '3', '4']);
    this.callip = this._subdial(svg, [UC[0] + 31, UC[1]], 25, 4, ['1', '2', '3', '4']);
    this.exel = this._subdial(svg, LC, 42, 3, ['0', '8', '16']);
    this.gamesLbl = el('text', { x: UC[0] - 31, y: UC[1] + 40, class: 'ak-tiny', 'text-anchor': 'middle' }, svg);
    this.callipLbl = el('text', { x: UC[0] + 31, y: UC[1] + 40, class: 'ak-tiny', 'text-anchor': 'middle' }, svg);
    this.exelLbl = el('text', { x: LC[0], y: LC[1] + 56, class: 'ak-tiny', 'text-anchor': 'middle' }, svg);

    // spiral pointers
    this.metPtr = this._pointer(svg, UC, R1 + 18);
    this.sarPtr = this._pointer(svg, LC, R1 + 18);
    this.metSlider = el('circle', { r: 6, class: 'ak-slider' }, svg);
    this.sarSlider = el('circle', { r: 6, class: 'ak-slider' }, svg);

    host.appendChild(svg);
  }

  AntikytheraDials.prototype.on = function (e, f) { (this.listeners[e] = this.listeners[e] || []).push(f); };
  AntikytheraDials.prototype._emit = function (e, v) { (this.listeners[e] || []).forEach(function (f) { f(v); }); };

  AntikytheraDials.prototype._pointer = function (svg, c, len) {
    var g = el('g', null, svg);
    el('line', { x1: c[0], y1: c[1], x2: c[0], y2: c[1] - len, class: 'ak-back-ptr' }, g);
    el('circle', { cx: c[0], cy: c[1], r: 6, fill: '#c9d1b0', stroke: '#2b2f22' }, g);
    return g;
  };

  AntikytheraDials.prototype._subdial = function (svg, c, r, n, labels) {
    var g = el('g', null, svg), sectors = [];
    el('circle', { cx: c[0], cy: c[1], r: r, class: 'ak-sub' }, g);
    for (var i = 0; i < n; i++) {
      var a0 = i * 360 / n, a1 = (i + 1) * 360 / n;
      var p0 = polar(c, r, a0), p1 = polar(c, r, a1);
      sectors.push(el('path', { d: 'M' + pt(c) + ' L' + pt(p0) + ' A' + r + ' ' + r + ' 0 0 1 ' + pt(p1) + ' Z', class: 'ak-sub-sector' }, g));
      var lp = polar(c, r * 0.62, (a0 + a1) / 2);
      el('text', { x: lp[0], y: lp[1], class: 'ak-sub-text', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g).textContent = labels[i];
    }
    var ptr = el('line', { x1: c[0], y1: c[1], x2: c[0], y2: c[1] - r + 3, class: 'ak-sub-ptr' }, g);
    return { c: c, n: n, sectors: sectors, ptr: ptr };
  };

  AntikytheraDials.prototype._setSub = function (sd, idx, frac) {
    sd.sectors.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
    sd.ptr.setAttribute('transform', rot((idx + (frac || 0.5)) * 360 / sd.n, sd.c));
  };

  /* ---------------------------------------------------------------- crank dragging */
  AntikytheraDials.prototype._bindCrank = function (g) {
    var self = this, dragging = false, lastA = 0;
    function angleOf(ev) {
      var pt2 = self.svg.createSVGPoint();
      pt2.x = ev.clientX; pt2.y = ev.clientY;
      var p = pt2.matrixTransform(self.svg.getScreenCTM().inverse());
      return Math.atan2(p.x - CRANK[0], -(p.y - CRANK[1])) * 180 / Math.PI;
    }
    g.addEventListener('pointerdown', function (ev) {
      dragging = true; lastA = angleOf(ev);
      g.setPointerCapture(ev.pointerId);
      self._emit('crankStart');
    });
    g.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var a = angleOf(ev), d = a - lastA;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      lastA = a;
      self._emit('crank', d);
    });
    function end() { dragging = false; }
    g.addEventListener('pointerup', end);
    g.addEventListener('pointercancel', end);
  };

  /* ---------------------------------------------------------------- labels */
  AntikytheraDials.prototype.setLabels = function (t) {
    this.frontTitle.textContent = t('ak.front');
    this.backTitle.textContent = t('ak.back');
    function lines(node, text) {
      node.textContent = '';
      text.split(/:\s*|\n/).forEach(function (s, i) {
        var ts = el('tspan', { x: node.getAttribute('x'), dy: i ? '1.25em' : 0 }, node);
        ts.textContent = s + (i === 0 && text.indexOf(':') >= 0 ? ':' : '');
      });
    }
    lines(this.metTitle, t('ak.metonicDial'));
    lines(this.sarTitle, t('ak.sarosDial'));
    this.gamesLbl.textContent = t('ak.gamesDial');
    this.callipLbl.textContent = t('ak.callippicDial');
    this.exelLbl.textContent = t('ak.exeligmosDial');
    this.crankLabel.textContent = t('ak.crank');
    this.crankG.querySelector('title').textContent = t('ak.crankTip');
    this.calLabels.forEach(function (x, i) { x.textContent = t('ak.egm.' + i); });
    this.zodLabels.forEach(function (x, i) { x.textContent = t('ak.zod.' + i); });
    this.glyphCycle = null;   // rebuild tooltips
    this._t = t;
  };

  /* ---------------------------------------------------------------- update */
  AntikytheraDials.prototype.update = function (s, crankAngle) {
    // front
    this.calRing.setAttribute('transform', rot(s.sun - (s.egyptDoy + 0.5) * 360 / 365, FC));
    this.sunPtr.setAttribute('transform', rot(s.sun, FC));
    this.moonPtr.setAttribute('transform', rot(s.moon, FC));
    var mb = polar(FC, 126, s.moon);
    this.moonBall.setAttribute('transform', 'translate(' + mb[0].toFixed(1) + ' ' + mb[1].toFixed(1) + ')');
    this.moonLit.setAttribute('d', moonPhasePath(21, s.elong));
    this.crankArm.setAttribute('transform', rot(crankAngle, CRANK));

    // back: Metonic
    var thM = (s.metonic + s.monthFrac) * this.met.turns * 360 / this.met.n;
    this.metPtr.setAttribute('transform', rot(thM % 360, UC));
    var ps = polar(UC, this.met.r(thM), thM);
    this.metSlider.setAttribute('cx', ps[0]); this.metSlider.setAttribute('cy', ps[1]);
    this.met.hl.setAttribute('points', this.met.cellPolygon(s.metonic));
    this._setSub(this.games, s.games);
    this._setSub(this.callip, s.callippic);

    // back: Saros
    var thS = (s.saros + s.monthFrac) * this.sar.turns * 360 / this.sar.n;
    this.sarPtr.setAttribute('transform', rot(thS % 360, LC));
    var pss = polar(LC, this.sar.r(thS), thS);
    this.sarSlider.setAttribute('cx', pss[0]); this.sarSlider.setAttribute('cy', pss[1]);
    this.sar.hl.setAttribute('points', this.sar.cellPolygon(s.saros));
    this._setSub(this.exel, s.exeligmos);
    if (this.glyphCycle !== s.sarosCycle) this._drawGlyphs(s.glyphs, s.sarosCycle);
  };

  AntikytheraDials.prototype._drawGlyphs = function (glyphs, cycle) {
    var t = this._t, sp = this.sar, layer = this.glyphLayer;
    layer.innerHTML = '';
    glyphs.forEach(function (gl, c) {
      if (!gl.solar && !gl.lunar) return;
      var th = sp.cellTheta(c + 0.5), p = polar(sp.c, sp.r(th), th);
      var cls = gl.solar && gl.lunar ? 'both' : (gl.solar ? 'solar' : 'lunar');
      var g = el('g', { class: 'ak-glyph ' + cls }, layer);
      el('circle', { cx: p[0], cy: p[1], r: 4.2 }, g);
      el('title', null, g).textContent = t('ak.glyphTip', {
        n: c + 1,
        e: [gl.lunar ? t('ak.lunarShort') : null, gl.solar ? t('ak.solarShort') : null].filter(Boolean).join(', ')
      });
    });
    this.glyphCycle = cycle;
  };

  window.AntikytheraDials = AntikytheraDials;
})();
