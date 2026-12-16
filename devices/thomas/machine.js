/*
 * Thomas arithmometer: drawing (SVG) and mechanics.
 *   - 6 setting sliders; each moves a small gear along a stepped (Leibniz) drum;
 *   - a carriage with a 12-digit result register (each digit has its own setting knob)
 *     and a 7-digit revolution counter; the carriage is lifted and slid to the right;
 *   - a mode lever: "Addition / Multiplication" or "Subtraction / Division";
 *     the crank always turns the same way, the lever reverses the drive to the result register;
 *   - the revolution counter counts every turn, so it shows the multiplier or the quotient.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var NS = 6, NR = 12, NC = 7, MAXPOS = 6;
  var S = 48, X0 = 760;                    // column pitch; x of the units column (sliders, carriage at 0)
  var U = 22, DRUM_TOP = 262, DRUM_BOT = 460, GEAR0 = 252; // gear y = GEAR0 + d * U
  var CRANK = [1116, 370];
  var LIFT = 14;

  function colX(i) { return X0 - S * i; }

  function ThomasMachine(host) {
    this.set = []; for (var i = 0; i < NS; i++) this.set.push(0);
    this.res = []; for (var j = 0; j < NR; j++) this.res.push(0);
    this.cnt = []; for (var k = 0; k < NC; k++) this.cnt.push(0);
    this.pos = 0;
    this.mode = 'add';          // 'add' | 'sub'
    this.speed = 450;
    this.locked = false;
    this.handlers = {};
    this._build(host);
    this._renderAll();
  }

  ThomasMachine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  ThomasMachine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  ThomasMachine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 600', class: 'stage-svg tm-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'tm-wood', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#6b3a1c' }, g1);
    el('stop', { offset: 1, 'stop-color': '#3e200c' }, g1);
    var g2 = el('linearGradient', { id: 'tm-brass', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#f3d98f' }, g2);
    el('stop', { offset: .55, 'stop-color': '#cfa64a' }, g2);
    el('stop', { offset: 1, 'stop-color': '#98722a' }, g2);
    var g3 = el('linearGradient', { id: 'tm-steel', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#7d837f' }, g3);
    el('stop', { offset: .45, 'stop-color': '#e6e8e5' }, g3);
    el('stop', { offset: 1, 'stop-color': '#858b87' }, g3);

    // wooden box and brass top plate
    el('rect', { x: 6, y: 210, width: 1228, height: 384, rx: 16, class: 'tm-box' }, svg);
    el('rect', { x: 210, y: 222, width: 800, height: 360, rx: 8, class: 'tm-plate' }, svg);
    el('rect', { x: 216, y: 196, width: 1010, height: 14, rx: 4, class: 'tm-rod' }, svg);

    // name plate
    el('rect', { x: 230, y: 240, width: 236, height: 70, rx: 6, class: 'tm-name' }, svg);
    el('text', { x: 348, y: 270, class: 'tm-name-big', 'text-anchor': 'middle' }, svg).textContent = 'THOMAS DE COLMAR';
    el('text', { x: 348, y: 293, class: 'tm-name-small', 'text-anchor': 'middle' }, svg).textContent = 'ARITHMOMÈTRE · PARIS';

    // mode lever
    el('rect', { x: 340, y: 340, width: 16, height: 190, rx: 8, class: 'tm-slot' }, svg);
    this.lever = el('g', { class: 'tm-lever' }, svg);
    el('rect', { x: 326, y: 340, width: 44, height: 26, rx: 8, class: 'tm-knob' }, this.lever);
    this.modeAdd = el('text', { x: 388, y: 362, class: 'tm-mode', 'text-anchor': 'start' }, svg);
    this.modeSub = el('text', { x: 388, y: 524, class: 'tm-mode sub', 'text-anchor': 'start' }, svg);
    this.modeAdd2 = el('text', { x: 388, y: 382, class: 'tm-mode small', 'text-anchor': 'start' }, svg);
    this.modeSub2 = el('text', { x: 388, y: 544, class: 'tm-mode small sub', 'text-anchor': 'start' }, svg);
    var lh = el('rect', { x: 316, y: 330, width: 150, height: 230, class: 'tm-hitbox' }, svg);
    this.leverTitle = el('title', null, lh);
    lh.addEventListener('click', function () {
      if (self.locked || self._busy) return;
      self.setMode(self.mode === 'add' ? 'sub' : 'add');
      self._emit('user', 'mode', { mode: self.mode });
    });

    // sliders with stepped drums
    this.cols = [];
    this.setLabel = el('text', { x: (colX(0) + colX(NS - 1)) / 2, y: 568, class: 'tm-label dark', 'text-anchor': 'middle' }, svg);
    for (var i = 0; i < NS; i++) this._buildColumn(svg, i);

    // left: shifting and clearing
    this.btnLeft = this._button(svg, 60, 330, '←', function () { self.userShift(self.pos - 1); });
    this.btnRight = this._button(svg, 144, 330, '→', function () { self.userShift(self.pos + 1); });
    this.posText = el('text', { x: 102, y: 384, class: 'tm-label', 'text-anchor': 'middle' }, svg);
    var bc = el('g', { class: 'tm-btn wide' }, svg);
    el('rect', { x: 24, y: 420, width: 156, height: 38, rx: 10 }, bc);
    this.clearSetText = el('text', { x: 102, y: 445, 'text-anchor': 'middle' }, bc);
    this.clearSetTitle = el('title', null, bc);
    bc.addEventListener('click', function () { if (!self.locked && !self._busy) { self.clearSetting(); self._emit('user', 'clearS'); } });

    // right: crank (turns one way only)
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 84, class: 'tm-crank-disc' }, svg);
    el('path', { d: 'M1056 268 A100 100 0 0 1 1176 268', class: 'tm-arrow', 'marker-end': 'url(#tm-ah)' }, svg);
    var mk = el('marker', { id: 'tm-ah', markerWidth: 8, markerHeight: 8, refX: 4, refY: 4, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L8 4 L0 8 Z', fill: '#f3e7b4' }, mk);
    this.crankArm = el('g', { class: 'tm-crank-arm' }, svg);
    el('line', { x1: CRANK[0], y1: CRANK[1], x2: CRANK[0], y2: CRANK[1] - 70 }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1] - 70, r: 14, class: 'tm-crank-knob' }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 10, class: 'tm-hub' }, svg);
    this.btnTurn = this._button(svg, CRANK[0], 500, '⟳', function () { self.userTurn(); }, 'turn');
    this.crankText = el('text', { x: CRANK[0], y: 556, class: 'tm-label small', 'text-anchor': 'middle' }, svg);

    // carriage: result register above, revolution counter below
    var car = el('g', { class: 'tm-carriage' }, svg);
    this.car = car;
    var left = colX(NR - 1) - 70, right = colX(0) + 70;
    el('rect', { x: left, y: 14, width: right - left, height: 172, rx: 12, class: 'tm-car' }, car);
    this.resCells = [];
    this.resKeys = [];
    for (var j = 0; j < NR; j++) {
      var rx = colX(j);
      var up = el('path', { d: 'M' + (rx - 9) + ' 34 L' + (rx + 9) + ' 34 L' + rx + ' 22 Z', class: 'tm-key' }, car);
      el('rect', { x: rx - 18, y: 38, width: 36, height: 46, rx: 4, class: 'tm-win' }, car);
      this.resCells.push(el('text', { x: rx, y: 72, class: 'tm-digit', 'text-anchor': 'middle' }, car));
      var dn = el('path', { d: 'M' + (rx - 9) + ' 88 L' + (rx + 9) + ' 88 L' + rx + ' 100 Z', class: 'tm-key' }, car);
      (function (jj, u, d) {
        u.addEventListener('click', function () { self._userKnob(jj, 1); });
        d.addEventListener('click', function () { self._userKnob(jj, -1); });
      })(j, up, dn);
      if (j > 0 && j % 3 === 0) el('circle', { cx: rx + 24, cy: 62, r: 2.5, class: 'tm-sep' }, car);
    }
    this.cntCells = [];
    for (var k = 0; k < NC; k++) {
      var cx = colX(k);
      el('rect', { x: cx - 14, y: 114, width: 28, height: 36, rx: 3, class: 'tm-win' }, car);
      this.cntCells.push(el('text', { x: cx, y: 141, class: 'tm-digit small', 'text-anchor': 'middle' }, car));
    }
    this.resLabel = el('text', { x: colX(NR - 1) - 20, y: 142, class: 'tm-label dark', 'text-anchor': 'start' }, car);
    this.cntLabel = el('text', { x: colX(NC - 1) - 22, y: 174, class: 'tm-label dark small', 'text-anchor': 'start' }, car);
    this.resetR = this._reset(car, left + 24, function () { self.clearResult(); self._emit('user', 'clearR'); });
    this.resetC = this._reset(car, right - 24, function () { self.clearCounter(); self._emit('user', 'clearC'); });
    // fixed pointer: the counter digit above the units slider is the one that counts
    el('path', { d: 'M' + (X0 - 9) + ' 214 L' + (X0 + 9) + ' 214 L' + X0 + ' 200 Z', class: 'tm-pointer' }, svg);

    host.appendChild(svg);
  };

  ThomasMachine.prototype._button = function (svg, x, y, sym, fn, cls) {
    var self = this;
    var g = el('g', { class: 'tm-btn' + (cls ? ' ' + cls : '') }, svg);
    el('circle', { cx: x, cy: y, r: cls === 'turn' ? 30 : 24 }, g);
    el('text', { x: x, y: y + 9, 'text-anchor': 'middle' }, g).textContent = sym;
    g.titleEl = el('title', null, g);
    g.addEventListener('click', function () { if (!self.locked) fn(); });
    return g;
  };

  ThomasMachine.prototype._reset = function (car, x, fn) {
    var self = this;
    var g = el('g', { class: 'tm-reset' }, car);
    el('rect', { x: x - 12, y: 60, width: 24, height: 44, rx: 6 }, g);
    el('circle', { cx: x, cy: 82, r: 16 }, g);
    g.titleEl = el('title', null, g);
    g.addEventListener('click', function () { if (!self.locked && !self._busy) fn(); });
    return g;
  };

  ThomasMachine.prototype._buildColumn = function (svg, i) {
    var self = this, x = colX(i), c = {};
    // scale 0–9 to the left of the slot
    for (var d = 0; d < 10; d++) {
      el('text', { x: x - 21, y: GEAR0 + d * U + 5, class: 'tm-scale', 'text-anchor': 'end' }, svg).textContent = d;
    }
    // stepped drum seen through the slot: 9 ridges of length 1…9 units
    var dg = el('g', { class: 'tm-drum' }, svg);
    el('rect', { x: x - 16, y: DRUM_TOP, width: 32, height: DRUM_BOT - DRUM_TOP, rx: 5, class: 'tm-drum-body' }, dg);
    c.ridges = [];
    for (var k = 1; k <= 9; k++) {
      c.ridges.push(el('rect', { x: x - 14 + (k - 1) * 3.2, y: DRUM_BOT - k * U, width: 2.3, height: k * U, class: 'tm-ridge' }, dg));
    }
    // slider knob (carries the gear)
    c.gear = el('g', { class: 'tm-gear' }, svg);
    el('rect', { x: x - 22, y: GEAR0 - 5, width: 44, height: 10, rx: 3, class: 'tm-gear-body' }, c.gear);
    el('circle', { cx: x + 20, cy: GEAR0, r: 6, class: 'tm-slider-knob' }, c.gear);
    // set value window under the slot
    el('rect', { x: x - 16, y: 488, width: 32, height: 38, rx: 4, class: 'tm-win' }, svg);
    c.win = el('text', { x: x, y: 516, class: 'tm-digit set', 'text-anchor': 'middle' }, svg);
    var hit = el('rect', { x: x - 24, y: GEAR0 - 14, width: 54, height: 9 * U + 28, class: 'tm-hit' }, svg);
    var dragging = false;
    function digitAt(ev) {
      var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      var q = p.matrixTransform(svg.getScreenCTM().inverse());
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

  ThomasMachine.prototype.setLabels = function (t) {
    this.resLabel.textContent = t('tm.svg.result');
    this.cntLabel.textContent = t('tm.svg.counter');
    this.setLabel.textContent = t('tm.svg.sliders');
    this.modeAdd.textContent = t('tm.svg.modeAdd');
    this.modeAdd2.textContent = t('tm.svg.modeAdd2');
    this.modeSub.textContent = t('tm.svg.modeSub');
    this.modeSub2.textContent = t('tm.svg.modeSub2');
    this.leverTitle.textContent = t('tm.svg.lever');
    this.crankText.textContent = t('tm.svg.crank');
    this.btnTurn.titleEl.textContent = t('tm.svg.turn');
    this.clearSetText.textContent = t('tm.svg.clearSet');
    this.clearSetTitle.textContent = t('tm.svg.clearSet');
    this.btnLeft.titleEl.textContent = t('tm.svg.left');
    this.btnRight.titleEl.textContent = t('tm.svg.right');
    this.resetR.titleEl.textContent = t('tm.svg.clearR');
    this.resetC.titleEl.textContent = t('tm.svg.clearC');
    this._t = t;
    this._renderPos();
  };

  /* ------------------------------------------------------------ rendering */
  ThomasMachine.prototype._renderCol = function (i) {
    var c = this.cols[i], d = this.set[i];
    c.gear.style.transform = 'translateY(' + (d * U) + 'px)';
    c.win.textContent = d;
    for (var k = 1; k <= 9; k++) c.ridges[k - 1].classList.toggle('on', k >= 10 - d);
  };
  ThomasMachine.prototype._renderRegs = function () {
    for (var j = 0; j < NR; j++) this.resCells[j].textContent = this.res[j];
    for (var k = 0; k < NC; k++) {
      this.cntCells[k].textContent = this.cnt[k];
      this.cntCells[k].classList.toggle('hl', k === this.pos);
    }
  };
  ThomasMachine.prototype._carTransform = function (lifted) {
    this.car.style.transform = 'translate(' + (this.pos * S) + 'px, ' + (lifted ? -LIFT : 0) + 'px)';
  };
  ThomasMachine.prototype._renderPos = function () {
    this._carTransform(false);
    if (this._t) this.posText.textContent = this._t('tm.svg.pos', { p: this.pos });
    for (var k = 0; k < NC; k++) this.cntCells[k].classList.toggle('hl', k === this.pos);
  };
  ThomasMachine.prototype._renderMode = function () {
    this.lever.style.transform = 'translateY(' + (this.mode === 'add' ? 0 : 164) + 'px)';
    this.svg.classList.toggle('mode-sub', this.mode === 'sub');
    var a = this.mode === 'add';
    this.modeAdd.classList.toggle('on', a); this.modeAdd2.classList.toggle('on', a);
    this.modeSub.classList.toggle('on', !a); this.modeSub2.classList.toggle('on', !a);
  };
  ThomasMachine.prototype._renderAll = function () {
    for (var i = 0; i < NS; i++) this._renderCol(i);
    this._renderRegs();
    this._renderPos();
    this._renderMode();
  };

  function snapNoAnim(node, fn) {
    node.style.transition = 'none';
    fn();
    node.getBoundingClientRect();
    node.style.transition = '';
  }
  ThomasMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  ThomasMachine.prototype._wait = function (ms) { return ms ? UI.sleep(ms) : Promise.resolve(); };

  /* ------------------------------------------------------------ state */
  ThomasMachine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--tm-dur', this._dur(0.8) + 'ms');
  };
  ThomasMachine.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };
  function value(arr) { var v = 0; for (var i = arr.length - 1; i >= 0; i--) v = v * 10 + arr[i]; return v; }
  function spaced(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  ThomasMachine.prototype.resultValue = function () { return value(this.res); };
  ThomasMachine.prototype.counterValue = function () { return value(this.cnt); };
  ThomasMachine.prototype.settingValue = function () { return value(this.set); };
  ThomasMachine.prototype.resultText = function () { return spaced(this.res.slice().reverse().join('')); };
  ThomasMachine.prototype.counterText = function () { return spaced(this.cnt.slice().reverse().join('')); };

  ThomasMachine.prototype.setMode = function (mode) {
    if (mode === this.mode) return Promise.resolve();
    this.mode = mode;
    if (!this.speed) snapNoAnim(this.lever, this._renderMode.bind(this));
    else this._renderMode();
    this._emit('change');
    return this._wait(this._dur(0.8));
  };

  ThomasMachine.prototype._setNow = function (i, d) {
    if (this.set[i] === d) return;
    this.set[i] = d;
    this._renderCol(i);
    this._emit('change');
  };

  /** Set the sliders to a number (all at once), animated. */
  ThomasMachine.prototype.setNumber = function (n) {
    var s = String(n);
    for (var i = 0; i < NS; i++) {
      this.set[i] = i < s.length ? +s[s.length - 1 - i] : 0;
      if (!this.speed) snapNoAnim(this.cols[i].gear, this._renderCol.bind(this, i));
      else this._renderCol(i);
    }
    this._emit('change');
    return this._wait(this._dur(1.2));
  };
  ThomasMachine.prototype.clearSetting = function () { return this.setNumber(0); };

  /** Put a number straight into the result register with its setting knobs. */
  ThomasMachine.prototype.setResult = function (n) {
    var s = String(n);
    var changed = [];
    for (var j = 0; j < NR; j++) {
      var d = j < s.length ? +s[s.length - 1 - j] : 0;
      if (this.res[j] !== d) changed.push(j);
      this.res[j] = d;
    }
    this._renderRegs();
    var self = this;
    changed.forEach(function (j) { self._flash(self.resCells[j], 'knob'); });
    this._emit('change');
    return this._wait(this._dur(1.2));
  };
  ThomasMachine.prototype._userKnob = function (j, step) {
    if (this.locked || this._busy) return;
    this.res[j] = (this.res[j] + step + 10) % 10;
    this._renderRegs();
    this._emit('change');
    this._emit('user', 'knob', { j: j });
  };

  /** Lift the carriage, slide it to position p, lower it. */
  ThomasMachine.prototype.shift = async function (p) {
    p = Math.max(0, Math.min(MAXPOS, p));
    if (p === this.pos) return false;
    var self = this, steps = Math.abs(p - this.pos);
    if (!this.speed) {
      this.pos = p;
      snapNoAnim(this.car, function () { self._renderPos(); });
      this._emit('change');
      return true;
    }
    var up = this._dur(0.35);
    this.car.style.transitionDuration = up + 'ms';
    this._carTransform(true);
    await UI.sleep(up);
    this.pos = p;
    this.car.style.transitionDuration = this._dur(0.5 * steps) + 'ms';
    this._carTransform(true);
    if (this._t) this.posText.textContent = this._t('tm.svg.pos', { p: this.pos });
    this._emit('change');
    await UI.sleep(this._dur(0.5 * steps));
    this.car.style.transitionDuration = up + 'ms';
    this._renderPos();
    await UI.sleep(up + this._dur(0.1));
    return true;
  };

  ThomasMachine.prototype.clearResult = function () {
    for (var j = 0; j < NR; j++) this.res[j] = 0;
    this._renderRegs();
    this._emit('change');
    return this._wait(this._dur(0.6));
  };
  ThomasMachine.prototype.clearCounter = function () {
    for (var k = 0; k < NC; k++) this.cnt[k] = 0;
    this._renderRegs();
    this._emit('change');
    return this._wait(this._dur(0.6));
  };
  ThomasMachine.prototype.clearAll = async function () {
    await Promise.all([this.clearSetting(), this.clearResult(), this.clearCounter()]);
    await this.shift(0);
    this._emit('change');
  };

  /**
   * One turn of the crank. The mode lever decides whether the set number is added (add)
   * or subtracted (sub) at the carriage position; the counter always counts the turn.
   * Resolves to {wrap, carries}.
   */
  ThomasMachine.prototype.turn = function () {
    var self = this, dir = this.mode === 'add' ? 1 : -1;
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
    var c = 1;
    for (var k = this.pos; k < NC && c; k++) {
      var w = this.cnt[k] + c;
      c = 0;
      if (w > 9) { w -= 10; c = 1; }
      this.cnt[k] = w;
    }
    var dur = this._dur(1.4);
    var arm = this.crankArm;
    var finish = function () {
      self._renderRegs();
      carries.forEach(function (j) { self._flash(self.resCells[j], 'carry'); });
      self._emit('change');
      return { wrap: wrap, carries: carries };
    };
    if (!dur) return Promise.resolve(finish());
    this.svg.classList.add('turning');
    arm.style.transition = 'transform ' + dur + 'ms ease-in-out';
    arm.style.transform = 'rotate(360deg)';
    return UI.sleep(dur).then(function () {
      snapNoAnim(arm, function () { arm.style.transform = ''; });
      self.svg.classList.remove('turning');
      var r = finish();
      return self._wait(self._dur(0.3)).then(function () { return r; });
    });
  };

  ThomasMachine.prototype._flash = function (node, cls, ms) {
    node.classList.remove(cls);
    node.getBoundingClientRect();
    node.classList.add(cls);
    clearTimeout(node._flashT);
    node._flashT = setTimeout(function () { node.classList.remove(cls); }, ms || Math.max(500, this._dur(2)));
  };

  /* ------------------------------------------------------------ manual use */
  ThomasMachine.prototype.userTurn = function () {
    var self = this;
    if (this.locked || this._busy) return;
    this._busy = true;
    this.turn().then(function (r) { self._busy = false; self._emit('user', 'turn', { wrap: r.wrap }); });
  };
  ThomasMachine.prototype.userShift = function (p) {
    var self = this;
    if (this.locked || this._busy) return;
    if (p < 0 || p > MAXPOS) return;
    this._busy = true;
    this.shift(p).then(function () { self._busy = false; self._emit('user', 'shift', { p: self.pos }); });
  };

  ThomasMachine.NS = NS; ThomasMachine.NR = NR; ThomasMachine.NC = NC; ThomasMachine.MAXPOS = MAXPOS;
  window.ThomasMachine = ThomasMachine;
})();
