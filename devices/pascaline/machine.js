/*
 * PascalineMachine: SVG drawing + mechanical simulation of a 6-digit decimal Pascaline.
 *
 * Mechanics modelled:
 *  - each dial wheel is turned clockwise by the stylus from digit d to the stop: d steps of 36°;
 *  - every step advances the result drum of that wheel by one;
 *  - when a drum passes 9 -> 0 the "sautoir" (carry lever) fires and advances the next drum by one
 *    (this can ripple through several wheels); a carry out of the highest wheel is lost (overflow);
 *  - every drum carries two rows of numbers: the digit d and its nines' complement 9 - d;
 *    a sliding bar hides one row. Showing the complements turns addition into subtraction.
 *
 * Wheel index 0 = units (rightmost), 5 = hundred thousands (leftmost).
 */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var N = 6;
  var ROW_H = 46;            // height of one row of numbers in a window
  var WIN_TOP = 58;          // y of the top row of the windows
  var WHEEL_Y = 384;         // y of the wheel centres
  var STEP = 36;             // degrees per digit
  var ZERO = 190;            // angle (clockwise from 12 o'clock) of digit 0 on the ring
  var STOP = ZERO + 18;      // angle of the finger stop
  var R_OUT = 84, R_IN = 62, R_DIGIT = 73, R_SPOKE = 56, R_HUB = 13, R_STYLUS = 46;
  var BAR_DIRECT = WIN_TOP - 3;          // bar hides the upper (complement) row
  var BAR_COMP = WIN_TOP + ROW_H - 3;    // bar hides the lower (direct) row
  var FRENCH = ['Nombre simple', 'Dizaine', 'Centaine', 'Mille', 'Dizaine de mille', 'Centaine de mille'];

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function polar(cx, cy, r, deg) {
    var a = deg * Math.PI / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  }
  function wedge(cx, cy, r0, r1, a0, a1) {
    var p0 = polar(cx, cy, r1, a0), p1 = polar(cx, cy, r1, a1);
    var p2 = polar(cx, cy, r0, a1), p3 = polar(cx, cy, r0, a0);
    return 'M' + p0[0] + ' ' + p0[1] + ' A' + r1 + ' ' + r1 + ' 0 0 1 ' + p1[0] + ' ' + p1[1] +
      ' L' + p2[0] + ' ' + p2[1] + ' A' + r0 + ' ' + r0 + ' 0 0 0 ' + p3[0] + ' ' + p3[1] + ' Z';
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function reflow(e) { e.getBoundingClientRect(); }

  function PascalineMachine(host) {
    this.host = host;
    this.values = [0, 0, 0, 0, 0, 0];
    this.comp = false;
    this.angles = [0, 0, 0, 0, 0, 0];
    this.stepMs = 220;
    this.carryCount = 0;
    this.locked = false;
    this._listeners = {};
    this._build();
  }

  PascalineMachine.N = N;

  PascalineMachine.prototype.on = function (evt, f) {
    (this._listeners[evt] = this._listeners[evt] || []).push(f);
  };
  PascalineMachine.prototype._emit = function (evt) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this._listeners[evt] || []).forEach(function (f) { f.apply(null, args); });
  };

  PascalineMachine.prototype.cx = function (i) { return 150 + (N - 1 - i) * 180; };

  /* ------------------------------------------------------------------ drawing */
  PascalineMachine.prototype._build = function () {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1200 580', class: 'pascaline-svg', role: 'img', 'aria-label': 'Pascaline' });
    this.svg = svg;

    var defs = el('defs', null, svg);
    function lin(id, stops, vertical) {
      var g = el('linearGradient', vertical === false ? { id: id } : { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, g); });
    }
    function rad(id, stops) {
      var g = el('radialGradient', { id: id }, defs);
      stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1] }, g); });
    }
    lin('pg-brass', [[0, '#ead489'], [0.45, '#cdb062'], [1, '#a38741']]);
    lin('pg-brass-dark', [[0, '#b89f56'], [1, '#86702f']]);
    lin('pg-bar', [[0, '#e9d48d'], [0.5, '#c2a457'], [1, '#8d7534']]);
    lin('pg-spoke', [[0, '#f3dc94'], [1, '#a5843b']]);
    lin('pg-drum', [[0, '#000', 0.38], [0.28, '#fff', 0], [0.72, '#fff', 0], [1, '#000', 0.38]]);
    rad('pg-silver', [[0, '#f4f4ee'], [0.72, '#cfcfc6'], [1, '#8f8f88']]);
    rad('pg-recess', [[0, '#463b2c'], [1, '#1d1810']]);
    var pat = el('pattern', { id: 'pg-brush', width: 7, height: 5, patternUnits: 'userSpaceOnUse' }, defs);
    el('path', { d: 'M0 1 H7', stroke: '#fff', 'stroke-opacity': 0.09 }, pat);
    el('path', { d: 'M0 3.5 H7', stroke: '#000', 'stroke-opacity': 0.05 }, pat);

    // ---- body
    el('rect', { x: 20, y: 20, width: 1160, height: 540, rx: 18, fill: 'url(#pg-brass)', stroke: '#6b5a28', 'stroke-width': 3 }, svg);
    el('rect', { x: 20, y: 20, width: 1160, height: 540, rx: 18, fill: 'url(#pg-brush)' }, svg);
    el('rect', { x: 32, y: 32, width: 1136, height: 516, rx: 12, fill: 'none', stroke: '#7d6a30', 'stroke-opacity': 0.5 }, svg);
    [[44, 44], [1156, 44], [44, 536], [1156, 536]].forEach(function (p) { self._screw(svg, p[0], p[1], 7); });

    // ---- result windows
    el('rect', { x: 60, y: 44, width: 1080, height: 120, rx: 8, fill: 'url(#pg-brass-dark)', stroke: '#6b5a28', 'stroke-width': 2 }, svg);
    this.strips = [];
    for (var i = 0; i < N; i++) this._buildWindow(svg, i, defs);

    // ---- sliding bar (hides one of the two rows)
    var bar = el('g', { class: 'pg-bar' }, svg);
    el('rect', { x: 52, y: 0, width: 1096, height: ROW_H + 6, rx: 6, fill: 'url(#pg-bar)', stroke: '#6b5a28', 'stroke-width': 2 }, bar);
    el('rect', { x: 52, y: 0, width: 1096, height: ROW_H + 6, rx: 6, fill: 'url(#pg-brush)' }, bar);
    [40, 1160].forEach(function (x) {
      el('rect', { x: x - 10, y: 6, width: 20, height: ROW_H - 6, rx: 6, fill: 'url(#pg-bar)', stroke: '#6b5a28', 'stroke-width': 2 }, bar);
    });
    for (var k = 0; k < N - 1; k++) self._screw(bar, 150 + k * 180 + 90, (ROW_H + 6) / 2, 4);
    this.barTitle = el('title', null, bar);
    bar.addEventListener('click', function () { if (!self.locked) self._emit('userToggle'); });
    this.bar = bar;
    this._placeBar(false);

    // ---- engraved label plate
    el('path', {
      d: 'M70 182 H1130 q14 0 14 20 q0 20 -14 20 H70 q-14 0 -14 -20 q0 -20 14 -20 Z',
      fill: 'url(#pg-brass-dark)', stroke: '#6b5a28', 'stroke-width': 1.5
    }, svg);
    this.plateLabels = [];
    for (i = 0; i < N; i++) {
      var tx = el('text', { x: this.cx(i), y: 208, class: 'pg-plate', 'text-anchor': 'middle' }, svg);
      el('title', null, tx);
      this.plateLabels.push(tx);
    }

    // ---- carry levers (sautoirs) between wheels + overflow lamp
    this.sautoirs = [];
    for (i = 0; i < N - 1; i++) {
      this.sautoirs.push(this._buildSautoir(svg, (this.cx(i) + this.cx(i + 1)) / 2, 262));
    }
    var lamp = el('g', { class: 'pg-lamp' }, svg);
    el('circle', { cx: 62, cy: 262, r: 12, class: 'pg-lamp-glass' }, lamp);
    this.lampTitle = el('title', null, lamp);
    this.lamp = lamp;

    // ---- wheels
    this.wheels = [];
    this.spokes = [];
    this.styluses = [];
    this.sectors = [];
    for (i = 0; i < N; i++) this._buildWheel(svg, i);

    // ---- maker's engraving
    el('text', { x: 600, y: 528, class: 'pg-engrave', 'text-anchor': 'middle' }, svg).textContent = 'BLAISE PASCAL · MDCXLII';

    this.host.appendChild(svg);
  };

  PascalineMachine.prototype._screw = function (parent, x, y, r) {
    el('circle', { cx: x, cy: y, r: r, fill: '#c9ae63', stroke: '#6b5a28', 'stroke-width': 1.2 }, parent);
    el('path', { d: 'M' + (x - r * 0.7) + ' ' + y + ' H' + (x + r * 0.7), stroke: '#6b5a28', 'stroke-width': 1.4 }, parent);
  };

  PascalineMachine.prototype._buildWindow = function (svg, i, defs) {
    var cx = this.cx(i);
    var strips = [];
    for (var row = 0; row < 2; row++) {
      var top = WIN_TOP + row * ROW_H;
      var clipId = 'pg-clip-' + i + '-' + row;
      var cp = el('clipPath', { id: clipId }, defs);
      el('rect', { x: cx - 36, y: top, width: 72, height: ROW_H }, cp);
      var g = el('g', { 'clip-path': 'url(#' + clipId + ')' }, svg);
      el('rect', { x: cx - 36, y: top, width: 72, height: ROW_H, fill: row === 0 ? '#efe2c2' : '#f6ecd4' }, g);
      var strip = el('g', { class: 'pg-strip' }, g);
      for (var k = 0; k <= 10; k++) {
        var digit = row === 0 ? 9 - (k % 10) : k % 10;   // upper row: nines' complement
        var t = el('text', {
          x: cx, y: top + ROW_H / 2 + k * ROW_H, class: row === 0 ? 'pg-drum-digit comp' : 'pg-drum-digit',
          'text-anchor': 'middle', 'dominant-baseline': 'central'
        }, strip);
        t.textContent = digit;
      }
      el('rect', { x: cx - 36, y: top, width: 72, height: ROW_H, fill: 'url(#pg-drum)', 'pointer-events': 'none' }, g);
      strips.push(strip);
    }
    el('rect', { x: cx - 38, y: WIN_TOP - 2, width: 76, height: 2 * ROW_H + 4, rx: 3, fill: 'none', stroke: '#4d3f18', 'stroke-width': 3 }, svg);
    el('line', { x1: cx - 36, x2: cx + 36, y1: WIN_TOP + ROW_H, y2: WIN_TOP + ROW_H, stroke: '#4d3f18', 'stroke-width': 1.5 }, svg);
    this.strips.push(strips);
  };

  PascalineMachine.prototype._buildSautoir = function (svg, x, y) {
    var g = el('g', { class: 'pg-sautoir' }, svg);
    el('path', {
      d: 'M' + (x - 18) + ' ' + (y + 10) + ' q18 -34 36 0 q-18 10 -36 0 Z',
      fill: 'url(#pg-brass-dark)', stroke: '#6b5a28', 'stroke-width': 1.5
    }, g);
    el('circle', { cx: x, cy: y, r: 9, class: 'pg-sautoir-body' }, g);
    var lever = el('path', { d: 'M' + x + ' ' + y + ' L' + (x + 16) + ' ' + (y + 16), class: 'pg-sautoir-lever' }, g);
    lever.style.transformOrigin = x + 'px ' + y + 'px';
    var title = el('title', null, g);
    return { g: g, title: title };
  };

  PascalineMachine.prototype._buildWheel = function (svg, i) {
    var self = this;
    var cx = this.cx(i), cy = WHEEL_Y;
    var g = el('g', { class: 'pg-wheel' }, svg);

    // mounting nuts under the wheel (as on the original)
    [-34, 34].forEach(function (dx) {
      el('polygon', {
        points: hexPoints(cx + dx, cy + 98, 10), fill: '#c9ae63', stroke: '#6b5a28', 'stroke-width': 1.2
      }, g);
    });

    el('circle', { cx: cx, cy: cy, r: R_OUT, fill: 'url(#pg-silver)', stroke: '#55554f', 'stroke-width': 2, class: 'pg-ring' }, g);
    el('circle', { cx: cx, cy: cy, r: R_IN, fill: 'url(#pg-recess)', stroke: '#55554f', 'stroke-width': 1.5 }, g);
    for (var d = 0; d < 10; d++) {
      var p = polar(cx, cy, R_DIGIT, ZERO - d * STEP);
      el('text', { x: p[0], y: p[1], class: 'pg-ring-digit', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g).textContent = d;
    }

    // rotating spokes
    var sp = el('g', { class: 'pg-spokes' }, g);
    sp.style.transformOrigin = cx + 'px ' + cy + 'px';
    for (var k = 0; k < 10; k++) {
      var a = STOP + k * STEP;
      var p0 = polar(cx, cy, R_HUB, a), p1 = polar(cx, cy, R_SPOKE, a);
      el('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: '#5f4c1c', 'stroke-width': 9, 'stroke-linecap': 'round' }, sp);
      el('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: 'url(#pg-spoke)', 'stroke-width': 6, 'stroke-linecap': 'round' }, sp);
    }
    el('circle', { cx: cx, cy: cy, r: 32, fill: 'none', stroke: '#b4954a', 'stroke-width': 3 }, sp);
    el('circle', { cx: cx, cy: cy, r: R_HUB + 3, fill: 'url(#pg-spoke)', stroke: '#5f4c1c', 'stroke-width': 2 }, sp);
    el('polygon', { points: hexPoints(cx, cy, 7), fill: '#d9bd6c', stroke: '#5f4c1c', 'stroke-width': 1.2 }, sp);
    var stylus = el('circle', { r: 7, class: 'pg-stylus' }, sp);
    stylus.style.display = 'none';

    // clickable sectors: "insert the stylus at digit d"
    var sectors = [];
    for (d = 1; d < 10; d++) {
      var ang = ZERO - d * STEP;
      var s = el('path', { d: wedge(cx, cy, R_HUB + 4, R_OUT, ang - STEP / 2, ang + STEP / 2), class: 'pg-sector' }, g);
      var st = el('title', null, s);
      (function (digit) {
        s.addEventListener('click', function () { if (!self.locked) self._emit('userDial', i, digit); });
      })(d);
      sectors.push({ path: s, title: st, digit: d });
    }

    // finger stop
    var s0 = polar(cx, cy, R_IN - 8, STOP), s1 = polar(cx, cy, R_OUT + 14, STOP);
    var stop = el('g', { class: 'pg-stop', 'pointer-events': 'none' }, g);
    el('line', { x1: s0[0], y1: s0[1], x2: s1[0], y2: s1[1], stroke: '#5f4c1c', 'stroke-width': 11, 'stroke-linecap': 'round' }, stop);
    el('line', { x1: s0[0], y1: s0[1], x2: s1[0], y2: s1[1], stroke: 'url(#pg-spoke)', 'stroke-width': 7, 'stroke-linecap': 'round' }, stop);
    el('circle', { cx: s1[0], cy: s1[1], r: 7, fill: '#c9ae63', stroke: '#5f4c1c', 'stroke-width': 1.5 }, stop);

    this.wheels.push(g);
    this.spokes.push(sp);
    this.styluses.push(stylus);
    this.sectors.push(sectors);
  };

  function hexPoints(x, y, r) {
    var pts = [];
    for (var k = 0; k < 6; k++) {
      var a = Math.PI / 6 + k * Math.PI / 3;
      pts.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  /* ------------------------------------------------------------------ labels */
  PascalineMachine.prototype.updateLabels = function (t) {
    for (var i = 0; i < N; i++) {
      var lbl = this.plateLabels[i];
      // keep the <title> child, replace text node
      var title = lbl.querySelector('title');
      lbl.textContent = t('plate.' + i);
      title.textContent = t('plate.fr', { fr: FRENCH[i] });
      lbl.appendChild(title);
      var place = t('place.' + i);
      this.sectors[i].forEach(function (s) { s.title.textContent = t('wheel.tip', { d: s.digit, place: place }); });
    }
    for (i = 0; i < N - 1; i++) this.sautoirs[i].title.textContent = t('sautoir.tip', { from: t('place.' + i), to: t('place.' + (i + 1)) });
    this.lampTitle.textContent = t('lamp.tip');
    this.barTitle.textContent = t('bar.tip');
  };

  /* ------------------------------------------------------------------ state */
  PascalineMachine.prototype.setSpeed = function (ms) { this.stepMs = ms; };

  PascalineMachine.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };

  PascalineMachine.prototype.internal = function () {
    var v = 0;
    for (var i = N - 1; i >= 0; i--) v = v * 10 + this.values[i];
    return v;
  };
  /** The number a person reads in the windows (depends on the bar position). */
  PascalineMachine.prototype.displayed = function () {
    var v = this.internal();
    return this.comp ? 999999 - v : v;
  };

  PascalineMachine.prototype._setStrip = function (i, pos, animate) {
    var ms = this.stepMs;
    this.strips[i].forEach(function (s) {
      s.style.transition = animate && ms ? 'transform ' + Math.round(ms * 0.9) + 'ms ease-in-out' : 'none';
      s.style.transform = 'translateY(' + (-pos * ROW_H) + 'px)';
      if (!animate) reflow(s);
    });
  };

  PascalineMachine.prototype._rotate = function (i, steps) {
    var ms = this.stepMs;
    this.angles[i] += steps * STEP;
    var sp = this.spokes[i];
    sp.style.transition = ms ? 'transform ' + Math.round(ms * 0.9) + 'ms ease-in-out' : 'none';
    sp.style.transform = 'rotate(' + this.angles[i] + 'deg)';
  };

  PascalineMachine.prototype._placeBar = function (animate) {
    var ms = this.stepMs;
    this.bar.style.transition = animate && ms ? 'transform ' + Math.max(250, ms * 2) + 'ms ease-in-out' : 'none';
    this.bar.style.transform = 'translateY(' + (this.comp ? BAR_COMP : BAR_DIRECT) + 'px)';
  };

  PascalineMachine.prototype._flash = function (g, cls) {
    g.classList.remove(cls);
    reflow(g);
    g.classList.add(cls);
    var dur = Math.max(350, this.stepMs * 2.2);
    g.style.setProperty('--flash', dur + 'ms');
    clearTimeout(g._flashT);
    g._flashT = setTimeout(function () { g.classList.remove(cls); }, dur);
  };

  /** Reset every drum to 0 (the hidden counter). */
  PascalineMachine.prototype.clear = function () {
    for (var i = 0; i < N; i++) { this.values[i] = 0; this._setStrip(i, 0, false); }
    this.carryCount = 0;
    this._emit('change');
  };

  /** Slide the bar: true = show nines' complements (subtraction), false = direct digits. */
  PascalineMachine.prototype.setComplement = function (on) {
    var self = this;
    if (this.comp === on) return Promise.resolve();
    this.comp = on;
    this._placeBar(true);
    this._emit('change');
    this._emit('mode', on);
    return this.stepMs ? sleep(Math.max(250, this.stepMs * 2)) : Promise.resolve();
  };

  /* ------------------------------------------------------------------ mechanics */

  /** Advance drum i by one; fire the carry when it passes 9 -> 0. */
  PascalineMachine.prototype._increment = function (i) {
    var self = this;
    var v = this.values[i];
    this.values[i] = (v + 1) % 10;
    this._setStrip(i, v + 1, true);
    var wait = this.stepMs ? sleep(this.stepMs) : Promise.resolve();
    return wait.then(function () {
      if (v === 9) self._setStrip(i, 0, false);
      self._emit('change');
      if (v === 9) {
        self.carryCount++;
        return self._carry(i);
      }
    });
  };

  PascalineMachine.prototype._carry = function (i) {
    var self = this;
    if (i + 1 >= N) {
      this._flash(this.lamp, 'fire');
      this._emit('overflow');
      return this.stepMs ? sleep(this.stepMs * 0.6) : Promise.resolve();
    }
    this._flash(this.sautoirs[i].g, 'fire');
    this._emit('carry', i);
    var wait = this.stepMs ? sleep(this.stepMs * 0.5) : Promise.resolve();
    return wait.then(function () {
      self._rotate(i + 1, 1);
      return self._increment(i + 1);
    });
  };

  /** Insert the stylus at digit d on wheel i and turn clockwise to the stop. */
  PascalineMachine.prototype.dial = function (i, d) {
    var self = this;
    if (!(d > 0)) return Promise.resolve();
    var ms = this.stepMs;
    var wheel = this.wheels[i];
    var stylus = this.styluses[i];
    var p = polar(this.cx(i), WHEEL_Y, R_STYLUS, ZERO - d * STEP - this.angles[i]);
    stylus.setAttribute('cx', p[0]);
    stylus.setAttribute('cy', p[1]);
    stylus.style.display = '';
    wheel.classList.add('active');
    this._emit('dialStart', i, d);

    var chain = ms ? sleep(ms * 0.6) : Promise.resolve();
    for (var s = 0; s < d; s++) {
      chain = chain.then(function () {
        self._rotate(i, 1);
        return self._increment(i);
      });
    }
    return chain.then(function () { return ms ? sleep(ms * 0.4) : null; }).then(function () {
      stylus.style.display = 'none';
      wheel.classList.remove('active');
    });
  };

  window.PascalineMachine = PascalineMachine;
})();
