/*
 * Turing machine (a-machine, 1936): the logic (tape, head, state, transition table)
 * and the drawing (SVG): an endless tape between two reels, sliding under a fixed
 * read/write head with a state register.
 *
 *   Table format: { symbols: ['_', '0', '1'], states: ['q0', 'q1'],
 *                   rules: [ { '0': {w: '0', m: 'R', n: 0}, ... }, ... ] }
 *   n is the index of the next state, or -1 for HALT. A missing rule = the machine is stuck.
 *   The blank symbol is '_' (drawn as an empty cell, written □ in texts).
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var BLANK = '_';
  var HALT = -1;

  /* ================================================================ logic */
  function TuringMachine() {
    this.table = null;
    this.tape = {};
    this.head = 0;
    this.state = 0;
    this.steps = 0;
    this.stuck = false;
  }
  TuringMachine.BLANK = BLANK;
  TuringMachine.HALT = HALT;
  TuringMachine.prototype.setTable = function (table) { this.table = table; };
  TuringMachine.prototype.load = function (input) {
    this.tape = {};
    for (var i = 0; i < input.length; i++) if (input[i] !== BLANK) this.tape[i] = input[i];
    this.head = 0;
    this.state = 0;
    this.steps = 0;
    this.stuck = false;
  };
  TuringMachine.prototype.read = function (pos) {
    var s = this.tape[pos == null ? this.head : pos];
    return s == null ? BLANK : s;
  };
  TuringMachine.prototype.write = function (pos, sym) {
    if (sym === BLANK) delete this.tape[pos]; else this.tape[pos] = sym;
  };
  TuringMachine.prototype.halted = function () { return this.state === HALT; };
  /** The rule that the next step would use, or null (halted or no rule). */
  TuringMachine.prototype.nextRule = function () {
    if (this.state === HALT) return null;
    var r = this.table.rules[this.state][this.read()];
    return r || null;
  };
  /** Perform one step; returns {from, read, w, m, n, pos} or null if halted / stuck. */
  TuringMachine.prototype.step = function () {
    if (this.state === HALT) return null;
    var sym = this.read(), r = this.table.rules[this.state][sym];
    if (!r) { this.stuck = true; return null; }
    var info = { from: this.state, read: sym, w: r.w, m: r.m, n: r.n, pos: this.head };
    this.write(this.head, r.w);
    this.head += r.m === 'R' ? 1 : -1;
    this.state = r.n;
    this.steps++;
    return info;
  };
  /** Non-blank part of the tape as a string ('_' for blanks inside), '' if the tape is blank. */
  TuringMachine.prototype.tapeString = function () {
    var keys = Object.keys(this.tape).map(Number);
    if (!keys.length) return '';
    var lo = Math.min.apply(null, keys), hi = Math.max.apply(null, keys), s = '';
    for (var i = lo; i <= hi; i++) s += this.read(i);
    return s;
  };

  /* ================================================================ drawing */
  var CX = 620;          // x of the head (fixed)
  var P = 64;            // cell pitch
  var HALFW = 8;         // cells drawn on each side of the head (visible: 15, one extra each side for sliding)
  var TY = 318, TH = 64; // tape top and height
  var REEL_R = 78, REEL_Y = 240, REEL_L = 92, REEL_R_X = 1148;

  function TuringView(host) {
    this.speed = 450;
    this.locked = false;
    this.symbols = [BLANK, '0', '1'];
    this.handlers = {};
    this.reelAngle = 0;
    this._build(host);
  }
  TuringView.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  TuringView.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  TuringView.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 40 1240 484', class: 'stage-svg tu-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'tu-wood', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#7a4a24' }, g1);
    el('stop', { offset: 1, 'stop-color': '#43230d' }, g1);
    var g2 = el('linearGradient', { id: 'tu-metal', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#8a8f8b' }, g2);
    el('stop', { offset: .5, 'stop-color': '#e8eae7' }, g2);
    el('stop', { offset: 1, 'stop-color': '#8a8f8b' }, g2);
    var g3 = el('linearGradient', { id: 'tu-brass', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#f3d98f' }, g3);
    el('stop', { offset: .55, 'stop-color': '#cfa64a' }, g3);
    el('stop', { offset: 1, 'stop-color': '#98722a' }, g3);
    var clip = el('clipPath', { id: 'tu-clip' }, defs);
    el('rect', { x: REEL_L, y: TY - 30, width: REEL_R_X - REEL_L, height: TH + 70 }, clip);

    // wooden base
    el('rect', { x: 8, y: 422, width: 1224, height: 98, rx: 14, class: 'tu-base' }, svg);
    el('rect', { x: 20, y: 414, width: 1200, height: 12, rx: 5, class: 'tu-rail' }, svg);

    // reel stands
    [REEL_L, REEL_R_X].forEach(function (x) {
      el('path', { d: 'M' + (x - 30) + ' 420 L' + (x - 10) + ' ' + REEL_Y + ' L' + (x + 10) + ' ' + REEL_Y + ' L' + (x + 30) + ' 420 Z', class: 'tu-stand' }, svg);
    });

    // tape strip (wound from reel to reel), with sliding cells
    el('rect', { x: REEL_L, y: TY, width: REEL_R_X - REEL_L, height: TH, class: 'tu-tape-bg' }, svg);
    var clipG = el('g', { 'clip-path': 'url(#tu-clip)' }, svg);
    this.tapeG = el('g', { class: 'tu-tape' }, clipG);
    this.cells = [];
    for (var k = -HALFW; k <= HALFW; k++) {
      var x = CX + k * P;
      var c = { k: k };
      c.g = el('g', { class: 'tu-cell' }, this.tapeG);
      c.rect = el('rect', { x: x - P / 2, y: TY, width: P, height: TH, class: 'tu-cell-rect' }, c.g);
      c.text = el('text', { x: x, y: TY + 46, class: 'tu-sym', 'text-anchor': 'middle' }, c.g);
      c.idx = el('text', { x: x, y: TY + TH + 19, class: 'tu-idx', 'text-anchor': 'middle' }, c.g);
      (function (cell) {
        cell.g.addEventListener('click', function () {
          if (self.locked || self._busy) return;
          self._emit('cell', self._head + cell.k);
        });
      })(c);
      this.cells.push(c);
    }

    // reels (drawn over the tape ends)
    this.reels = [REEL_L, REEL_R_X].map(function (x) {
      var g = el('g', { class: 'tu-reel' }, svg);
      el('circle', { cx: x, cy: REEL_Y, r: REEL_R, class: 'tu-reel-tape' }, g);
      el('circle', { cx: x, cy: REEL_Y, r: REEL_R - 18, class: 'tu-reel-disc' }, g);
      var spokes = el('g', { class: 'tu-spokes' }, g);
      for (var i = 0; i < 3; i++) {
        var a = i * Math.PI * 2 / 3;
        el('circle', { cx: x + Math.cos(a) * 32, cy: REEL_Y + Math.sin(a) * 32, r: 13, class: 'tu-reel-hole' }, spokes);
      }
      el('circle', { cx: x, cy: REEL_Y, r: 10, class: 'tu-reel-hub' }, g);
      return { x: x, spokes: spokes };
    });

    // fixed head window around the current cell
    el('rect', { x: CX - P / 2 - 4, y: TY - 6, width: P + 8, height: TH + 12, rx: 6, class: 'tu-window' }, svg);

    // read/write head carriage
    var hx = CX - 120;
    el('rect', { x: CX - 8, y: 60, width: 16, height: 30, class: 'tu-post' }, svg);
    el('rect', { x: hx, y: 84, width: 240, height: 186, rx: 14, class: 'tu-head-box' }, svg);
    this.headLabel = el('text', { x: CX, y: 112, class: 'tu-head-label', 'text-anchor': 'middle' }, svg);
    el('rect', { x: hx + 20, y: 124, width: 200, height: 70, rx: 8, class: 'tu-lcd' }, svg);
    this.stateText = el('text', { x: CX, y: 175, class: 'tu-lcd-text', 'text-anchor': 'middle' }, svg);
    this.lamp = el('circle', { cx: hx + 40, cy: 222, r: 11, class: 'tu-lamp' }, svg);
    this.lampText = el('text', { x: hx + 58, y: 228, class: 'tu-head-small' }, svg);
    this.readText = el('text', { x: hx + 220, y: 228, class: 'tu-head-small', 'text-anchor': 'end' }, svg);
    // stylus (moves down when writing)
    this.stylus = el('g', { class: 'tu-stylus' }, svg);
    el('rect', { x: CX - 22, y: 270, width: 44, height: 20, rx: 4, class: 'tu-stylus-body' }, this.stylus);
    el('path', { d: 'M' + (CX - 10) + ' 290 L' + (CX + 10) + ' 290 L' + CX + ' 308 Z', class: 'tu-stylus-tip' }, this.stylus);

    // labels
    this.tapeLabel = el('text', { x: 200, y: TY - 14, class: 'tu-label' }, svg);
    this.posLabel = el('text', { x: 200, y: 478, class: 'tu-label light' }, svg);

    // step counter on the base
    el('rect', { x: 830, y: 442, width: 200, height: 56, rx: 8, class: 'tu-lcd' }, svg);
    this.stepText = el('text', { x: 930, y: 481, class: 'tu-lcd-text small', 'text-anchor': 'middle' }, svg);
    this.stepLabel = el('text', { x: 1040, y: 478, class: 'tu-label light' }, svg);

    // manual head moves
    this.btnLeft = this._button(svg, 520, 471, '◀', function () { self._emit('move', -1); });
    this.btnRight = this._button(svg, 720, 471, '▶', function () { self._emit('move', 1); });

    host.appendChild(svg);
    this._head = 0;
  };

  TuringView.prototype._button = function (svg, x, y, sym, fn) {
    var self = this;
    var g = el('g', { class: 'tu-btn' }, svg);
    el('circle', { cx: x, cy: y, r: 24 }, g);
    el('text', { x: x, y: y + 8, 'text-anchor': 'middle' }, g).textContent = sym;
    g.titleEl = el('title', null, g);
    g.addEventListener('click', function () { if (!self.locked && !self._busy) fn(); });
    return g;
  };

  TuringView.prototype.setLabels = function (t) {
    this._t = t;
    this.headLabel.textContent = t('tu.svg.head');
    this.tapeLabel.textContent = t('tu.svg.tape');
    this.stepLabel.textContent = t('tu.svg.steps');
    this.lampText.textContent = t('tu.svg.halt');
    this.btnLeft.titleEl.textContent = t('tu.svg.left');
    this.btnRight.titleEl.textContent = t('tu.svg.right');
    if (this._last) this.render(this._last.tm, this._last.stateName);
  };
  TuringView.prototype.setSpeed = function (ms) { this.speed = ms; };
  TuringView.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };

  function symText(s) { return s === BLANK ? '' : s; }

  /** Draw the whole machine for the configuration of tm. stateName: label for the register. */
  TuringView.prototype.render = function (tm, stateName) {
    this._last = { tm: tm, stateName: stateName };
    this._head = tm.head;
    this.tapeG.setAttribute('transform', '');
    for (var i = 0; i < this.cells.length; i++) {
      var c = this.cells[i], pos = tm.head + c.k;
      c.text.textContent = symText(tm.read(pos));
      c.idx.textContent = pos;
      c.g.classList.toggle('under', c.k === 0);
      c.g.classList.remove('flash');
    }
    this.stateText.textContent = stateName;
    var halted = tm.halted();
    this.lamp.classList.toggle('on', halted);
    this.lamp.classList.toggle('stuck', !halted && tm.stuck);
    this.stateText.classList.toggle('halt', halted);
    if (this._t) {
      this.readText.textContent = this._t('tu.svg.read', { s: tm.read() === BLANK ? '□' : tm.read() });
      this.posLabel.textContent = this._t('tu.svg.pos', { p: tm.head });
    }
    this.stepText.textContent = String(tm.steps);
  };

  function tween(ms, fn) {
    return new Promise(function (resolve) {
      if (!ms) { fn(1); resolve(); return; }
      var t0 = Date.now();
      (function tick() {
        var p = Math.min(1, (Date.now() - t0) / ms);
        fn(p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
        if (p < 1) setTimeout(tick, 16); else resolve();
      })();
    });
  }

  /**
   * Animate one step that has already been decided: write info.w into the cell under the head,
   * then slide the tape one cell (info.m). Call render() afterwards with the new configuration.
   */
  TuringView.prototype.animateStep = async function (info) {
    if (!this.speed) return;
    var self = this, d = this.speed;
    this._busy = true;
    try {
      // 1. stylus down, write, stylus up
      if (!info.skipWrite) {
        await tween(d * 0.2, function (p) { self.stylus.setAttribute('transform', 'translate(0 ' + (p * 12) + ')'); });
        var under = this.cells[HALFW];
        under.text.textContent = symText(info.w);
        if (info.w !== info.read) under.g.classList.add('flash');
        await tween(d * 0.2, function (p) { self.stylus.setAttribute('transform', 'translate(0 ' + ((1 - p) * 12) + ')'); });
      }
      // 2. the tape slides one cell (head moves right = tape moves left)
      var dir = info.m === 'R' ? -1 : 1, a0 = this.reelAngle;
      await tween(d * 0.5, function (p) {
        self.tapeG.setAttribute('transform', 'translate(' + (dir * P * p) + ' 0)');
        self._turnReels(a0 + dir * p * (P / REEL_R) * 180 / Math.PI);
      });
      this.reelAngle = a0 + dir * (P / REEL_R) * 180 / Math.PI;
    } finally {
      this._busy = false;
    }
  };
  TuringView.prototype._turnReels = function (deg) {
    this.reels.forEach(function (r) {
      r.spokes.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + r.x + ' ' + REEL_Y + ')');
    });
  };
  /** Short slide of the tape for a manual head move. */
  TuringView.prototype.animateMove = function (dir) {
    return this.animateStep({ m: dir > 0 ? 'R' : 'L', w: null, read: null, skipWrite: true });
  };

  window.TuringMachine = TuringMachine;
  window.TuringView = TuringView;
})();
