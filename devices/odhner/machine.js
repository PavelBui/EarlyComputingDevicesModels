/*
 * Odhner pinwheel arithmometer: drawing (SVG) and mechanics.
 *   - 9 setting levers (pinwheels), digit i = 10^i;
 *   - a sliding carriage with a 13-digit result register and an 8-digit revolution counter;
 *   - one crank turn adds (+) or subtracts (−) the set number at the carriage position;
 *   - the bell rings when the result passes below zero or overflows.
 * The revolution counter takes its sign from the first turn after clearing
 * (black digits: forward turns count up; red digits: backward turns count up), as on many Odhner-type machines.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var NL = 9, NR = 13, NC = 8, MAXPOS = 7;
  var S = 44, LX0 = 850;                       // lever/result column spacing; x of the units column at position 0
  var DY0 = 104, DDY = 24;                     // lever scale: digit d at y = DY0 + d * DDY
  var CRANK = [1060, 196];

  function leverX(i) { return LX0 - S * i; }
  function resX(j) { return LX0 - S * j; }
  function cntX(k) { return 278 - 28 * k; }

  function OdhnerMachine(host) {
    this.levers = []; for (var i = 0; i < NL; i++) this.levers.push(0);
    this.res = []; for (var j = 0; j < NR; j++) this.res.push(0);
    this.cnt = []; for (var k = 0; k < NC; k++) this.cnt.push(0);
    this.pos = 0;
    this.cmode = null;      // null | 'black' | 'red'
    this.speed = 450;
    this.locked = false;
    this.handlers = {};
    this._build(host);
    this._renderAll();
  }

  OdhnerMachine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  OdhnerMachine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  OdhnerMachine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 590', class: 'stage-svg od-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'od-body', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#3d4a42' }, g1);
    el('stop', { offset: 1, 'stop-color': '#1d2520' }, g1);
    var g2 = el('linearGradient', { id: 'od-metal', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#e4e6e3' }, g2);
    el('stop', { offset: .5, 'stop-color': '#a9aeaa' }, g2);
    el('stop', { offset: 1, 'stop-color': '#7d837f' }, g2);
    var g3 = el('linearGradient', { id: 'od-brass', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#f4d78a' }, g3);
    el('stop', { offset: 1, 'stop-color': '#a9822f' }, g3);

    // rail and body
    el('rect', { x: 10, y: 548, width: 1220, height: 22, rx: 6, class: 'od-rail' }, svg);
    el('rect', { x: 250, y: 18, width: 700, height: 382, rx: 18, class: 'od-body' }, svg);
    el('rect', { x: 950, y: 186, width: 46, height: 20, class: 'od-shaft' }, svg);

    // name plate
    el('rect', { x: 272, y: 40, width: 176, height: 74, rx: 8, class: 'od-plate' }, svg);
    el('text', { x: 360, y: 72, class: 'od-plate-big', 'text-anchor': 'middle' }, svg).textContent = 'ODHNER';
    el('text', { x: 360, y: 96, class: 'od-plate-small', 'text-anchor': 'middle' }, svg).textContent = 'ARITHMOMETER';

    // bell
    this.bell = el('g', { class: 'od-bell' }, el('g', { transform: 'translate(320 170)' }, svg));
    el('path', { d: 'M-20 18 Q-18 -16 0 -18 Q18 -16 20 18 Z' }, this.bell);
    el('circle', { cx: 0, cy: 22, r: 5 }, this.bell);
    this.bellText = el('text', { x: 392, y: 176, class: 'od-label', 'text-anchor': 'middle' }, svg);

    // carriage position readout and shift buttons
    this.posText = el('text', { x: 360, y: 246, class: 'od-label', 'text-anchor': 'middle' }, svg);
    this.btnLeft = this._button(svg, 318, 288, '←', function () { self.userShift(self.pos - 1); });
    this.btnRight = this._button(svg, 402, 288, '→', function () { self.userShift(self.pos + 1); });
    var bl = el('g', { class: 'od-btn wide' }, svg);
    el('rect', { x: 272, y: 330, width: 176, height: 38, rx: 10 }, bl);
    this.clearLeversText = el('text', { x: 360, y: 355, 'text-anchor': 'middle' }, bl);
    this.clearLeversTitle = el('title', null, bl);
    bl.addEventListener('click', function () { if (!self.locked) { self.clearLevers(); self._emit('user', 'clearL'); } });

    // lever cover
    el('rect', { x: 470, y: 36, width: 408, height: 340, rx: 14, class: 'od-cover' }, svg);
    this.leverTitle = el('text', { x: 674, y: 30, class: 'od-label light', 'text-anchor': 'middle' }, svg);
    this.leverG = [];
    this.setWin = [];
    for (var i = 0; i < NL; i++) this._buildLever(svg, i);
    // alignment marks under the levers
    for (i = 0; i < NL; i++) {
      var x = leverX(i);
      el('path', { d: 'M' + (x - 7) + ' 392 L' + (x + 7) + ' 392 L' + x + ' 402 Z', class: 'od-mark' }, svg);
    }

    // crank
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 82, class: 'od-crank-disc' }, svg);
    this.crankArm = el('g', { class: 'od-crank-arm' }, svg);
    el('line', { x1: CRANK[0], y1: CRANK[1], x2: CRANK[0], y2: CRANK[1] - 70 }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1] - 70, r: 14, class: 'od-crank-knob' }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 10, class: 'od-crank-hub' }, svg);
    el('path', { d: 'M1000 120 A90 90 0 0 1 1120 120', class: 'od-arrow', 'marker-end': 'url(#od-ah)' }, svg);
    var mk = el('marker', { id: 'od-ah', markerWidth: 8, markerHeight: 8, refX: 4, refY: 4, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L8 4 L0 8 Z', fill: '#c9a94f' }, mk);
    this.btnPlus = this._button(svg, 1022, 320, '+', function () { self.userTurn(1); }, 'plus');
    this.btnMinus = this._button(svg, 1098, 320, '−', function () { self.userTurn(-1); }, 'minus');
    this.crankText = el('text', { x: 1060, y: 372, class: 'od-label dark', 'text-anchor': 'middle' }, svg);

    // carriage
    var car = el('g', { class: 'od-carriage' }, svg);
    this.car = car;
    el('rect', { x: 22, y: 412, width: 896, height: 128, rx: 12, class: 'od-car' }, car);
    this.resCells = [];
    for (var j = 0; j < NR; j++) {
      var rx = resX(j);
      el('rect', { x: rx - 18, y: 432, width: 36, height: 50, rx: 4, class: 'od-win' }, car);
      var tx = el('text', { x: rx, y: 469, class: 'od-digit', 'text-anchor': 'middle' }, car);
      this.resCells.push(tx);
      if (j > 0 && j % 3 === 0) el('circle', { cx: rx + 22, cy: 492, r: 2.5, class: 'od-sep' }, car);
    }
    this.cntCells = [];
    for (var k = 0; k < NC; k++) {
      var cx = cntX(k);
      el('rect', { x: cx - 12, y: 438, width: 24, height: 40, rx: 3, class: 'od-win' }, car);
      this.cntCells.push(el('text', { x: cx, y: 467, class: 'od-digit small', 'text-anchor': 'middle' }, car));
    }
    this.cntLabel = el('text', { x: 174, y: 516, class: 'od-label dark', 'text-anchor': 'middle' }, car);
    this.resLabel = el('text', { x: 586, y: 516, class: 'od-label dark', 'text-anchor': 'middle' }, car);
    this.wingC = this._wing(car, 46, function () { self.clearCounter(); self._emit('user', 'clearC'); });
    this.wingR = this._wing(car, 892, function () { self.clearResult(); self._emit('user', 'clearR'); });

    host.appendChild(svg);
  };

  OdhnerMachine.prototype._button = function (svg, x, y, sym, fn, cls) {
    var self = this;
    var g = el('g', { class: 'od-btn' + (cls ? ' ' + cls : '') }, svg);
    el('circle', { cx: x, cy: y, r: 24 }, g);
    el('text', { x: x, y: y + 9, 'text-anchor': 'middle' }, g).textContent = sym;
    g.titleEl = el('title', null, g);
    g.addEventListener('click', function () { if (!self.locked) fn(); });
    return g;
  };

  OdhnerMachine.prototype._wing = function (car, x, fn) {
    var self = this;
    var g = el('g', { class: 'od-wing' }, car);
    el('path', { d: 'M' + (x - 16) + ' 466 L' + (x - 5) + ' 452 L' + (x + 5) + ' 452 L' + (x + 16) + ' 466 L' + (x + 5) + ' 480 L' + (x - 5) + ' 480 Z' }, g);
    el('circle', { cx: x, cy: 466, r: 5, class: 'od-wing-hub' }, g);
    g.titleEl = el('title', null, g);
    g.addEventListener('click', function () { if (!self.locked) fn(); });
    return g;
  };

  OdhnerMachine.prototype._buildLever = function (svg, i) {
    var self = this, x = leverX(i);
    this.setWin.push((function () {
      el('rect', { x: x - 15, y: 50, width: 30, height: 34, rx: 4, class: 'od-win' }, svg);
      return el('text', { x: x, y: 76, class: 'od-digit set', 'text-anchor': 'middle' }, svg);
    })());
    el('rect', { x: x - 5, y: DY0 - 12, width: 10, height: 9 * DDY + 24, rx: 5, class: 'od-slot' }, svg);
    for (var d = 0; d < 10; d++) {
      el('text', { x: x - 13, y: DY0 + d * DDY + 4, class: 'od-scale', 'text-anchor': 'end' }, svg).textContent = d;
    }
    var g = el('g', { class: 'od-lever' }, svg);
    el('rect', { x: x - 14, y: DY0 - 8, width: 28, height: 16, rx: 5, class: 'od-lever-knob' }, g);
    el('line', { x1: x - 10, y1: DY0, x2: x + 10, y2: DY0, class: 'od-lever-line' }, g);
    this.leverG.push(g);
    // hit area for clicking / dragging
    var hit = el('rect', { x: x - 21, y: DY0 - 16, width: 42, height: 9 * DDY + 32, class: 'od-hit' }, svg);
    var dragging = false;
    function digitAt(ev) {
      var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      var q = p.matrixTransform(svg.getScreenCTM().inverse());
      return Math.max(0, Math.min(9, Math.round((q.y - DY0) / DDY)));
    }
    hit.addEventListener('pointerdown', function (ev) {
      if (self.locked) return;
      dragging = true; hit.setPointerCapture(ev.pointerId);
      self._setLeverNow(i, digitAt(ev));
    });
    hit.addEventListener('pointermove', function (ev) { if (dragging) self._setLeverNow(i, digitAt(ev)); });
    function end() {
      if (!dragging) return;
      dragging = false;
      self._emit('user', 'lever', { i: i, d: self.levers[i] });
    }
    hit.addEventListener('pointerup', end);
    hit.addEventListener('pointercancel', end);
  };

  OdhnerMachine.prototype.setLabels = function (t) {
    this.leverTitle.textContent = t('od.svg.levers');
    this.cntLabel.textContent = t('od.svg.counter');
    this.resLabel.textContent = t('od.svg.result');
    this.crankText.textContent = t('od.svg.crank');
    this.bellText.textContent = t('od.svg.bell');
    this.clearLeversText.textContent = t('od.svg.clearLevers');
    this.clearLeversTitle.textContent = t('od.svg.clearLevers');
    this.btnPlus.titleEl.textContent = t('od.svg.plus');
    this.btnMinus.titleEl.textContent = t('od.svg.minus');
    this.btnLeft.titleEl.textContent = t('od.svg.left');
    this.btnRight.titleEl.textContent = t('od.svg.right');
    this.wingC.titleEl.textContent = t('od.svg.clearC');
    this.wingR.titleEl.textContent = t('od.svg.clearR');
    this._t = t;
    this._renderPos();
  };

  /* ------------------------------------------------------------ rendering */
  OdhnerMachine.prototype._renderLever = function (i) {
    this.leverG[i].style.transform = 'translateY(' + (this.levers[i] * DDY) + 'px)';
    this.setWin[i].textContent = this.levers[i];
  };
  OdhnerMachine.prototype._renderRegs = function () {
    for (var j = 0; j < NR; j++) this.resCells[j].textContent = this.res[j];
    for (var k = 0; k < NC; k++) {
      this.cntCells[k].textContent = this.cnt[k];
      this.cntCells[k].classList.toggle('red', this.cmode === 'red');
      this.cntCells[k].classList.toggle('hl', k === this.pos);
    }
  };
  OdhnerMachine.prototype._renderPos = function () {
    this.car.style.transform = 'translateX(' + (this.pos * S) + 'px)';
    if (this._t) this.posText.textContent = this._t('od.svg.pos', { p: this.pos });
    for (var k = 0; k < NC; k++) this.cntCells[k].classList.toggle('hl', k === this.pos);
  };
  OdhnerMachine.prototype._renderAll = function () {
    for (var i = 0; i < NL; i++) this._renderLever(i);
    this._renderRegs();
    this._renderPos();
  };

  function snapNoAnim(node, fn) {
    node.style.transition = 'none';
    fn();
    node.getBoundingClientRect();
    node.style.transition = '';
  }
  OdhnerMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  OdhnerMachine.prototype._wait = function (ms) { return ms ? UI.sleep(ms) : Promise.resolve(); };

  /* ------------------------------------------------------------ state */
  OdhnerMachine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--od-dur', this._dur(0.8) + 'ms');
  };
  OdhnerMachine.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };
  function value(arr) { var v = 0; for (var i = arr.length - 1; i >= 0; i--) v = v * 10 + arr[i]; return v; }
  OdhnerMachine.prototype.resultValue = function () { return value(this.res); };
  OdhnerMachine.prototype.counterValue = function () { return value(this.cnt); };
  OdhnerMachine.prototype.leversValue = function () { return value(this.levers); };
  OdhnerMachine.prototype.resultText = function () {
    var s = this.res.slice().reverse().join('');
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  };
  OdhnerMachine.prototype.counterText = function () {
    return this.cnt.slice().reverse().join('').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  };

  OdhnerMachine.prototype._setLeverNow = function (i, d) {
    if (this.levers[i] === d) return;
    this.levers[i] = d;
    this._renderLever(i);
    this._emit('change');
  };

  /** Set the levers to a number (all at once), animated. */
  OdhnerMachine.prototype.setNumber = function (n) {
    var s = String(n);
    for (var i = 0; i < NL; i++) {
      var d = i < s.length ? +s[s.length - 1 - i] : 0;
      this.levers[i] = d;
      if (!this.speed) snapNoAnim(this.leverG[i], this._renderLever.bind(this, i));
      else this._renderLever(i);
    }
    this._emit('change');
    return this._wait(this._dur(1.2));
  };
  OdhnerMachine.prototype.clearLevers = function () { return this.setNumber(0); };

  OdhnerMachine.prototype.shift = function (p) {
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

  OdhnerMachine.prototype.clearResult = function () {
    for (var j = 0; j < NR; j++) this.res[j] = 0;
    this._renderRegs();
    this._emit('change');
    return this._wait(this._dur(0.6));
  };
  OdhnerMachine.prototype.clearCounter = function () {
    for (var k = 0; k < NC; k++) this.cnt[k] = 0;
    this.cmode = null;
    this._renderRegs();
    this._emit('change');
    return this._wait(this._dur(0.6));
  };
  OdhnerMachine.prototype.clearAll = function () {
    var self = this;
    return Promise.all([this.clearLevers(), this.clearResult(), this.clearCounter(), this.shift(0)]).then(function () { self._emit('change'); });
  };

  /**
   * One turn of the crank: dir = +1 (forward, add) or −1 (backward, subtract).
   * Resolves to {bell, carries: [result digit indices that received a carry/borrow]}.
   */
  OdhnerMachine.prototype.turn = function (dir) {
    var self = this;
    // result register
    var carry = 0, carries = [];
    for (var j = 0; j < NR; j++) {
      var i = j - this.pos;
      var add = (i >= 0 && i < NL) ? this.levers[i] : 0;
      if (carry) carries.push(j);
      var v = this.res[j] + dir * add + carry;
      carry = 0;
      if (v > 9) { v -= 10; carry = 1; }
      else if (v < 0) { v += 10; carry = -1; }
      this.res[j] = v;
    }
    var bell = carry !== 0;
    // revolution counter
    if (!this.cmode) this.cmode = dir > 0 ? 'black' : 'red';
    var step = (this.cmode === 'black' ? dir : -dir);
    var c = step;
    for (var k = this.pos; k < NC && c; k++) {
      var w = this.cnt[k] + c;
      c = 0;
      if (w > 9) { w -= 10; c = 1; } else if (w < 0) { w += 10; c = -1; }
      this.cnt[k] = w;
    }
    // animation: crank turns, digits change at the end
    var dur = this._dur(1.4);
    var arm = this.crankArm;
    var finish = function () {
      self._renderRegs();
      carries.forEach(function (j) { self._flash(self.resCells[j], 'carry'); });
      if (bell) self._flash(self.bell, 'ring', 1200);
      self._emit('change');
      return { bell: bell, carries: carries };
    };
    if (!dur) return Promise.resolve(finish());
    arm.style.transition = 'transform ' + dur + 'ms ease-in-out';
    arm.style.transform = 'rotate(' + (dir * 360) + 'deg)';
    return UI.sleep(dur).then(function () {
      snapNoAnim(arm, function () { arm.style.transform = ''; });
      var r = finish();
      return self._wait(self._dur(0.3)).then(function () { return r; });
    });
  };

  OdhnerMachine.prototype._flash = function (node, cls, ms) {
    node.classList.remove(cls);
    node.getBoundingClientRect();
    node.classList.add(cls);
    clearTimeout(node._flashT);
    node._flashT = setTimeout(function () { node.classList.remove(cls); }, ms || Math.max(500, this._dur(2)));
  };

  /* ------------------------------------------------------------ manual use */
  OdhnerMachine.prototype.userTurn = function (dir) {
    var self = this;
    if (this.locked || this._busy) return;
    this._busy = true;
    this.turn(dir).then(function (r) { self._busy = false; self._emit('user', 'turn', { dir: dir, bell: r.bell }); });
  };
  OdhnerMachine.prototype.userShift = function (p) {
    var self = this;
    if (this.locked || this._busy) return;
    if (p < 0 || p > MAXPOS) return;
    this.shift(p).then(function () { self._emit('user', 'shift', { p: self.pos }); });
  };

  OdhnerMachine.NL = NL; OdhnerMachine.NR = NR; OdhnerMachine.NC = NC; OdhnerMachine.MAXPOS = MAXPOS;
  window.OdhnerMachine = OdhnerMachine;
})();
