/*
 * Leibniz stepped reckoner (Staffelwalze): drawing (SVG) and mechanics.
 *   - a fixed 16-digit result register (accumulator) at the back;
 *   - a sliding setting section in front with 8 stepped drums; the small gear on each drum
 *     is moved along it by the setting dial, so it meets 0–9 of the drum's ridges;
 *   - one crank turn adds (forward) or subtracts (backward) the set number at the carriage position;
 *   - the multiplier dial (black numbers: forward, red numbers: backward) lets the crank make
 *     a chosen number of turns and then stops it.
 * There is no revolution counter: in division the operator writes the quotient digits on paper.
 * Values that may reach 16 digits are handled as BigInt.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var NS = 8, NR = 16, MAXPOS = 7;
  var S = 48, X0 = 930;                   // column pitch; x of the units column at position 0
  var U = 20, DRUM_TOP = 170, DRUM_BOT = 350, GEAR0 = 160;   // drum geometry: gear y = GEAR0 + d * U
  var CRANK = [1100, 150], DIAL = [1100, 432], DR = 92;

  function colX(i) { return X0 - S * i; }
  function polar(c, r, deg) {
    var a = deg * Math.PI / 180;
    return [c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)];
  }

  function LeibnizMachine(host) {
    this.set = []; for (var i = 0; i < NS; i++) this.set.push(0);
    this.res = []; for (var j = 0; j < NR; j++) this.res.push(0);
    this.pos = 0;
    this.speed = 450;
    this.locked = false;
    this.handlers = {};
    this.notes = [];
    this._build(host);
    this._renderAll();
  }

  LeibnizMachine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  LeibnizMachine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  LeibnizMachine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 600', class: 'stage-svg lb-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'lb-wood', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#8a5a2e' }, g1);
    el('stop', { offset: 1, 'stop-color': '#5b3618' }, g1);
    var g2 = el('linearGradient', { id: 'lb-brass', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#f6dc8e' }, g2);
    el('stop', { offset: .55, 'stop-color': '#d2a948' }, g2);
    el('stop', { offset: 1, 'stop-color': '#9a7426' }, g2);
    var g3 = el('linearGradient', { id: 'lb-steel', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#7d837f' }, g3);
    el('stop', { offset: .45, 'stop-color': '#e6e8e5' }, g3);
    el('stop', { offset: 1, 'stop-color': '#858b87' }, g3);

    // oak case
    el('rect', { x: 6, y: 6, width: 1228, height: 588, rx: 18, class: 'lb-case' }, svg);
    el('rect', { x: 186, y: 476, width: 790, height: 18, rx: 4, class: 'lb-rail' }, svg);

    // accumulator (fixed)
    el('rect', { x: 150, y: 16, width: 820, height: 118, rx: 10, class: 'lb-acc' }, svg);
    this.accLabel = el('text', { x: 570, y: 40, class: 'lb-label dark', 'text-anchor': 'middle' }, svg);
    this.resCells = [];
    for (var j = 0; j < NR; j++) {
      var rx = colX(j);
      el('rect', { x: rx - 18, y: 52, width: 36, height: 48, rx: 4, class: 'lb-win' }, svg);
      this.resCells.push(el('text', { x: rx, y: 87, class: 'lb-digit', 'text-anchor': 'middle' }, svg));
      if (j > 0 && j % 3 === 0) el('circle', { cx: rx + 24, cy: 112, r: 2.5, class: 'lb-sep' }, svg);
    }
    this.wingR = this._wing(svg, 170, 76, function () { self.clearResult(); self._emit('user', 'clearR'); });

    // carriage (setting section)
    var car = el('g', { class: 'lb-carriage' }, svg);
    this.car = car;
    el('rect', { x: colX(NS - 1) - 34, y: 146, width: S * (NS - 1) + 68, height: 326, rx: 10, class: 'lb-car' }, car);
    this.carLabel = el('text', { x: (colX(0) + colX(NS - 1)) / 2, y: 464, class: 'lb-label light', 'text-anchor': 'middle' }, car);
    this.cols = [];
    for (var i = 0; i < NS; i++) this._buildColumn(car, i);

    // left: notes, shifting, clearing
    el('rect', { x: 16, y: 150, width: 152, height: 150, rx: 4, class: 'lb-paper' }, svg);
    this.notesTitle = el('text', { x: 92, y: 174, class: 'lb-note-title', 'text-anchor': 'middle' }, svg);
    this.noteLines = [];
    for (var n = 0; n < 4; n++) this.noteLines.push(el('text', { x: 26, y: 204 + n * 26, class: 'lb-note' }, svg));
    this.btnLeft = this._button(svg, 52, 350, '←', function () { self.userShift(self.pos + 1); });
    this.btnRight = this._button(svg, 132, 350, '→', function () { self.userShift(self.pos - 1); });
    this.posText = el('text', { x: 92, y: 404, class: 'lb-label', 'text-anchor': 'middle' }, svg);
    var bc = el('g', { class: 'lb-btn wide' }, svg);
    el('rect', { x: 16, y: 424, width: 152, height: 38, rx: 10 }, bc);
    this.clearSetText = el('text', { x: 92, y: 449, 'text-anchor': 'middle' }, bc);
    this.clearSetTitle = el('title', null, bc);
    bc.addEventListener('click', function () { if (!self.locked && !self._busy) { self.clearSetting(); self._emit('user', 'clearS'); } });

    // right: crank
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 76, class: 'lb-crank-disc' }, svg);
    el('path', { d: 'M1040 64 A100 100 0 0 1 1160 64', class: 'lb-arrow', 'marker-end': 'url(#lb-ah)' }, svg);
    var mk = el('marker', { id: 'lb-ah', markerWidth: 8, markerHeight: 8, refX: 4, refY: 4, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L8 4 L0 8 Z', fill: '#f3e7b4' }, mk);
    this.crankArm = el('g', { class: 'lb-crank-arm' }, svg);
    el('line', { x1: CRANK[0], y1: CRANK[1], x2: CRANK[0], y2: CRANK[1] - 64 }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1] - 64, r: 13, class: 'lb-crank-knob' }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 10, class: 'lb-hub' }, svg);
    this.btnPlus = this._button(svg, 1058, 262, '+', function () { self.userTurns(1, 1); }, 'plus');
    this.btnMinus = this._button(svg, 1142, 262, '−', function () { self.userTurns(1, -1); }, 'minus');
    this.crankText = el('text', { x: 1100, y: 312, class: 'lb-label', 'text-anchor': 'middle' }, svg);

    // right: multiplier dial
    el('circle', { cx: DIAL[0], cy: DIAL[1], r: DR + 6, class: 'lb-dial-rim' }, svg);
    this.dialRot = el('g', { class: 'lb-dial' }, svg);
    el('circle', { cx: DIAL[0], cy: DIAL[1], r: DR, class: 'lb-dial-disc' }, this.dialRot);
    this.holes = { 1: [], '-1': [] };
    for (var h = 0; h < 10; h++) {
      this._hole(h, 1, polar(DIAL, 70, -30 * h));
      this._hole(h, -1, polar(DIAL, 42, 30 * h));
    }
    this.stylus = el('circle', { r: 9, class: 'lb-stylus', visibility: 'hidden' }, this.dialRot);
    el('circle', { cx: DIAL[0], cy: DIAL[1], r: 12, class: 'lb-hub' }, svg);
    el('path', { d: 'M' + (DIAL[0] - 9) + ' ' + (DIAL[1] - DR - 14) + ' L' + (DIAL[0] + 9) + ' ' + (DIAL[1] - DR - 14) + ' L' + DIAL[0] + ' ' + (DIAL[1] - DR + 6) + ' Z', class: 'lb-stop' }, svg);
    this.dialText = el('text', { x: 1100, y: 556, class: 'lb-label', 'text-anchor': 'middle' }, svg);
    this.dialText2 = el('text', { x: 1100, y: 578, class: 'lb-label small', 'text-anchor': 'middle' }, svg);

    host.appendChild(svg);
  };

  LeibnizMachine.prototype._hole = function (n, dir, p) {
    var self = this;
    var g = el('g', { class: 'lb-hole ' + (dir > 0 ? 'black' : 'red') }, this.dialRot);
    el('circle', { cx: p[0], cy: p[1], r: dir > 0 ? 13 : 11 }, g);
    el('text', { x: p[0], y: p[1] + (dir > 0 ? 6 : 5), 'text-anchor': 'middle' }, g).textContent = n;
    g.titleEl = el('title', null, g);
    g.pt = p;
    g.addEventListener('click', function () { self.userTurns(n, dir); });
    this.holes[dir].push(g);
  };

  LeibnizMachine.prototype._button = function (svg, x, y, sym, fn, cls) {
    var self = this;
    var g = el('g', { class: 'lb-btn' + (cls ? ' ' + cls : '') }, svg);
    el('circle', { cx: x, cy: y, r: 24 }, g);
    el('text', { x: x, y: y + 9, 'text-anchor': 'middle' }, g).textContent = sym;
    g.titleEl = el('title', null, g);
    g.addEventListener('click', function () { if (!self.locked) fn(); });
    return g;
  };

  LeibnizMachine.prototype._wing = function (svg, x, y, fn) {
    var self = this;
    var g = el('g', { class: 'lb-wing' }, svg);
    el('path', { d: 'M' + (x - 14) + ' ' + y + ' L' + (x - 5) + ' ' + (y - 14) + ' L' + (x + 5) + ' ' + (y - 14) + ' L' + (x + 14) + ' ' + y + ' L' + (x + 5) + ' ' + (y + 14) + ' L' + (x - 5) + ' ' + (y + 14) + ' Z' }, g);
    el('circle', { cx: x, cy: y, r: 4.5, class: 'lb-hub' }, g);
    g.titleEl = el('title', null, g);
    g.addEventListener('click', function () { if (!self.locked && !self._busy) fn(); });
    return g;
  };

  LeibnizMachine.prototype._buildColumn = function (car, i) {
    var self = this, x = colX(i), c = {};
    // alignment mark pointing at the result digit above
    el('path', { d: 'M' + (x - 7) + ' 160 L' + (x + 7) + ' 160 L' + x + ' 150 Z', class: 'lb-mark' }, car);
    // stepped drum: 9 ridges of length 1…9 units, anchored at the bottom
    var dg = el('g', { class: 'lb-drum' }, car);
    el('rect', { x: x - 17, y: DRUM_TOP, width: 34, height: DRUM_BOT - DRUM_TOP, rx: 5, class: 'lb-drum-body' }, dg);
    c.ridges = [];
    for (var k = 1; k <= 9; k++) {
      c.ridges.push(el('rect', { x: x - 15 + (k - 1) * 3.4, y: DRUM_BOT - k * U, width: 2.4, height: k * U, class: 'lb-ridge' }, dg));
    }
    c.drum = dg;
    el('line', { x1: x, y1: DRUM_BOT, x2: x, y2: DRUM_BOT + 10, class: 'lb-axle' }, car);
    // the small gear slides along the drum
    c.gear = el('g', { class: 'lb-gear' }, car);
    el('rect', { x: x - 23, y: GEAR0 - 4, width: 46, height: 8, rx: 3, class: 'lb-gear-body' }, c.gear);
    for (var tt = -18; tt <= 18; tt += 6) el('line', { x1: x + tt, y1: GEAR0 - 6, x2: x + tt, y2: GEAR0 + 6, class: 'lb-gear-tooth' }, c.gear);
    // setting window with up / down keys
    c.up = el('path', { d: 'M' + (x - 11) + ' 380 L' + (x + 11) + ' 380 L' + x + ' 366 Z', class: 'lb-key' }, car);
    el('rect', { x: x - 17, y: 386, width: 34, height: 40, rx: 4, class: 'lb-win' }, car);
    c.win = el('text', { x: x, y: 416, class: 'lb-digit set', 'text-anchor': 'middle' }, car);
    c.down = el('path', { d: 'M' + (x - 11) + ' 432 L' + (x + 11) + ' 432 L' + x + ' 446 Z', class: 'lb-key' }, car);
    c.up.addEventListener('click', function () { self._userSet(i, Math.min(9, self.set[i] + 1)); });
    c.down.addEventListener('click', function () { self._userSet(i, Math.max(0, self.set[i] - 1)); });
    // drag the gear along the drum
    var hit = el('rect', { x: x - 23, y: GEAR0 - 12, width: 46, height: 9 * U + 24, class: 'lb-hit' }, car);
    var dragging = false;
    function digitAt(ev) {
      var p = self.svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      var q = p.matrixTransform(self.svg.getScreenCTM().inverse());
      return Math.max(0, Math.min(9, Math.round((q.y - GEAR0) / U)));
    }
    hit.addEventListener('pointerdown', function (ev) {
      if (self.locked || self._busy) return;
      dragging = true; hit.setPointerCapture(ev.pointerId);
      self._setNow(i, digitAt(ev));
    });
    hit.addEventListener('pointermove', function (ev) { if (dragging) self._setNow(i, digitAt(ev)); });
    function end() {
      if (!dragging) return;
      dragging = false;
      self._emit('user', 'set', { i: i, d: self.set[i] });
    }
    hit.addEventListener('pointerup', end);
    hit.addEventListener('pointercancel', end);
    this.cols.push(c);
  };

  LeibnizMachine.prototype.setLabels = function (t) {
    this.accLabel.textContent = t('lb.svg.acc');
    this.carLabel.textContent = t('lb.svg.setting');
    this.notesTitle.textContent = t('lb.svg.notes');
    this.crankText.textContent = t('lb.svg.crank');
    this.dialText.textContent = t('lb.svg.dial');
    this.dialText2.textContent = t('lb.svg.dial2');
    this.clearSetText.textContent = t('lb.svg.clearSet');
    this.clearSetTitle.textContent = t('lb.svg.clearSet');
    this.btnPlus.titleEl.textContent = t('lb.svg.plus');
    this.btnMinus.titleEl.textContent = t('lb.svg.minus');
    this.btnLeft.titleEl.textContent = t('lb.svg.left');
    this.btnRight.titleEl.textContent = t('lb.svg.right');
    this.wingR.titleEl.textContent = t('lb.svg.clearR');
    for (var n = 0; n < 10; n++) {
      this.holes[1][n].titleEl.textContent = t('lb.svg.holeB', { n: n });
      this.holes[-1][n].titleEl.textContent = t('lb.svg.holeR', { n: n });
    }
    this._t = t;
    this._renderPos();
  };

  /* ------------------------------------------------------------ rendering */
  LeibnizMachine.prototype._renderCol = function (i) {
    var c = this.cols[i], d = this.set[i];
    c.gear.style.transform = 'translateY(' + (d * U) + 'px)';
    c.win.textContent = d;
    for (var k = 1; k <= 9; k++) c.ridges[k - 1].classList.toggle('on', k >= 10 - d);
  };
  LeibnizMachine.prototype._renderRes = function () {
    for (var j = 0; j < NR; j++) this.resCells[j].textContent = this.res[j];
  };
  LeibnizMachine.prototype._renderPos = function () {
    this.car.style.transform = 'translateX(' + (-this.pos * S) + 'px)';
    if (this._t) this.posText.textContent = this._t('lb.svg.pos', { p: this.pos });
  };
  LeibnizMachine.prototype._renderNotes = function () {
    for (var n = 0; n < this.noteLines.length; n++) this.noteLines[n].textContent = this.notes[n] || '';
  };
  LeibnizMachine.prototype._renderAll = function () {
    for (var i = 0; i < NS; i++) this._renderCol(i);
    this._renderRes();
    this._renderPos();
    this._renderNotes();
  };

  function snapNoAnim(node, fn) {
    node.style.transition = 'none';
    fn();
    node.getBoundingClientRect();
    node.style.transition = '';
  }
  LeibnizMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  LeibnizMachine.prototype._wait = function (ms) { return ms ? UI.sleep(ms) : Promise.resolve(); };

  /* ------------------------------------------------------------ state */
  LeibnizMachine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--lb-dur', this._dur(0.8) + 'ms');
  };
  LeibnizMachine.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };
  function bigOf(arr) { var v = 0n; for (var i = arr.length - 1; i >= 0; i--) v = v * 10n + BigInt(arr[i]); return v; }
  function spaced(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  LeibnizMachine.prototype.resultBig = function () { return bigOf(this.res); };
  LeibnizMachine.prototype.settingValue = function () { return Number(bigOf(this.set)); };
  LeibnizMachine.prototype.resultText = function () { return spaced(this.res.slice().reverse().join('')); };

  /** Lines written on the paper slip (the machine has no revolution counter). */
  LeibnizMachine.prototype.setNotes = function (lines) { this.notes = lines.slice(); this._renderNotes(); };

  LeibnizMachine.prototype._setNow = function (i, d) {
    if (this.set[i] === d) return;
    this.set[i] = d;
    this._renderCol(i);
    this._emit('change');
  };
  LeibnizMachine.prototype._userSet = function (i, d) {
    if (this.locked || this._busy || this.set[i] === d) return;
    this._setNow(i, d);
    this._emit('user', 'set', { i: i, d: d });
  };

  /** Set the dials to a number (all at once), animated. */
  LeibnizMachine.prototype.setNumber = function (n) {
    var s = String(n);
    for (var i = 0; i < NS; i++) {
      this.set[i] = i < s.length ? +s[s.length - 1 - i] : 0;
      if (!this.speed) snapNoAnim(this.cols[i].gear, this._renderCol.bind(this, i));
      else this._renderCol(i);
    }
    this._emit('change');
    return this._wait(this._dur(1.2));
  };
  LeibnizMachine.prototype.clearSetting = function () { return this.setNumber(0); };

  LeibnizMachine.prototype.shift = function (p) {
    p = Math.max(0, Math.min(MAXPOS, p));
    if (p === this.pos) return Promise.resolve(false);
    var self = this, steps = Math.abs(p - this.pos);
    this.pos = p;
    if (!this.speed) snapNoAnim(this.car, function () { self._renderPos(); });
    else {
      this.car.style.transitionDuration = this._dur(0.6 * steps) + 'ms';
      this._renderPos();
    }
    this._emit('change');
    return this._wait(this._dur(0.6 * steps + 0.1)).then(function () { return true; });
  };

  LeibnizMachine.prototype.clearResult = function () {
    for (var j = 0; j < NR; j++) this.res[j] = 0;
    this._renderRes();
    this._emit('change');
    return this._wait(this._dur(0.6));
  };
  LeibnizMachine.prototype.clearAll = function () {
    var self = this;
    this.setNotes([]);
    return Promise.all([this.clearSetting(), this.clearResult(), this.shift(0)]).then(function () { self._emit('change'); });
  };

  /**
   * One turn of the crank: dir = +1 (forward, add) or −1 (backward, subtract).
   * Resolves to {wrap, carries: [result digit indices that received a carry/borrow]}.
   * wrap: a carry or borrow left the top digit (the register passed through zero).
   */
  LeibnizMachine.prototype.turn = function (dir) {
    var self = this;
    var carry = 0, carries = [];
    for (var j = 0; j < NR; j++) {
      var i = j - this.pos;
      var add = (i >= 0 && i < NS) ? this.set[i] : 0;
      if (carry) carries.push(j);
      var v = this.res[j] + dir * add + carry;
      carry = 0;
      if (v > 9) { v -= 10; carry = 1; }
      else if (v < 0) { v += 10; carry = -1; }
      this.res[j] = v;
    }
    var wrap = carry !== 0;
    var dur = this._dur(1.4);
    var arm = this.crankArm;
    var finish = function () {
      self._renderRes();
      carries.forEach(function (j) { self._flash(self.resCells[j], 'carry'); });
      self._emit('change');
      return { wrap: wrap, carries: carries };
    };
    if (this._dialOn) {
      this._dialAngle += dir * 30;
      this.dialRot.style.transition = dur ? 'transform ' + dur + 'ms ease-in-out' : 'none';
      this.dialRot.style.transform = 'rotate(' + this._dialAngle + 'deg)';
    }
    if (!dur) return Promise.resolve(finish());
    this.svg.classList.add('turning');
    arm.style.transition = 'transform ' + dur + 'ms ease-in-out';
    arm.style.transform = 'rotate(' + (dir * 360) + 'deg)';
    return UI.sleep(dur).then(function () {
      snapNoAnim(arm, function () { arm.style.transform = ''; });
      self.svg.classList.remove('turning');
      var r = finish();
      return self._wait(self._dur(0.3)).then(function () { return r; });
    });
  };

  /**
   * Put the stylus into hole n of the multiplier dial (black for dir = +1, red for −1),
   * turn the crank until the stylus reaches the stop, take the stylus out.
   * onTurn(r, k) is awaited after each turn. Resolves to {wrap: any turn wrapped}.
   */
  LeibnizMachine.prototype.dialTurns = async function (n, dir, onTurn) {
    var self = this, wrap = false;
    var h = this.holes[dir][n];
    this.stylus.setAttribute('cx', h.pt[0]);
    this.stylus.setAttribute('cy', h.pt[1]);
    this.stylus.setAttribute('visibility', 'visible');
    h.classList.add('sel');
    this._dialOn = true; this._dialAngle = 0;
    try {
      await this._wait(this._dur(0.5));
      for (var k = 0; k < n; k++) {
        var r = await this.turn(dir);
        if (r.wrap) wrap = true;
        if (onTurn) await onTurn(r, k);
      }
      await this._wait(this._dur(0.3));
    } finally {
      this._dialOn = false;
      h.classList.remove('sel');
      this.stylus.setAttribute('visibility', 'hidden');
      snapNoAnim(this.dialRot, function () { self.dialRot.style.transform = ''; });
    }
    return { wrap: wrap };
  };

  LeibnizMachine.prototype._flash = function (node, cls, ms) {
    node.classList.remove(cls);
    node.getBoundingClientRect();
    node.classList.add(cls);
    clearTimeout(node._flashT);
    node._flashT = setTimeout(function () { node.classList.remove(cls); }, ms || Math.max(500, this._dur(2)));
  };

  /* ------------------------------------------------------------ manual use */
  LeibnizMachine.prototype.userTurns = function (n, dir) {
    var self = this;
    if (this.locked || this._busy || !n) return;
    this._busy = true;
    this.dialTurns(n, dir).then(function (r) {
      self._busy = false;
      self._emit('user', 'turns', { n: n, dir: dir, wrap: r.wrap });
    }, function () { self._busy = false; });
  };
  LeibnizMachine.prototype.userShift = function (p) {
    var self = this;
    if (this.locked || this._busy) return;
    if (p < 0 || p > MAXPOS) return;
    this.shift(p).then(function () { self._emit('user', 'shift', { p: self.pos }); });
  };

  LeibnizMachine.NS = NS; LeibnizMachine.NR = NR; LeibnizMachine.MAXPOS = MAXPOS;
  window.LeibnizMachine = LeibnizMachine;
})();
