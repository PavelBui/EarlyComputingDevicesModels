/*
 * Babbage's Analytical Engine (simplified): drawing (SVG) and the visible state.
 *   - the Store: 10 variable columns V1..V10, each a stack of figure wheels (sign + 10 digits);
 *   - the Mill: two ingress axes A and B, the egress axis E and a second egress E′ (remainder of ÷),
 *     an operation indicator and the run-up lever;
 *   - the card reader with three chains: operation (and control) cards, variable cards, number cards;
 *   - the printer.
 * The arithmetic and the card interpreter live in app.js; this file draws and animates.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var NV = 10, ND = 10;
  var TOP = 76, CH = 27, CWID = 46;              // first wheel y, wheel pitch, wheel width
  var AX = { A: 728, B: 790, E: 936, E2: 998 };  // mill axes (centres)
  var IND = [863, 150];                          // operation indicator
  var LEV = [863, 286];                          // run-up lever pivot
  var CHAIN_Y = { op: 420, var: 482, num: 544 };
  var CARD_W = 78, CARD_H = 50, PITCH = 86, WIN_X = 560;
  var PAPER = { x: 1058, y: 56, w: 160, h: 336 }, PLINES = 13, PLH = 25;
  var SYMS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  function storeX(i) { return 44 + i * 63; }
  function kindOf(c) { return c.k === 'N' ? 'num' : (c.k === 'L' || c.k === 'S' || c.k === 'R' || c.k === 'P') ? 'var' : 'op'; }
  function fmt(n) { return UI.fmt(n); }

  /** Text on a card: main line and second line. */
  function cardFace(c) {
    switch (c.k) {
      case 'N': return ['N V' + c.v, fmt(c.n)];
      case 'L': return [c.z ? 'L′' : 'L', 'V' + c.v];
      case 'S': return ['S', 'V' + c.v];
      case 'R': return ['R', 'V' + c.v];
      case 'P': return ['P', 'V' + c.v];
      case 'op': return [SYMS[c.s], ''];
      case 'B': return ['B ' + c.n, '↶'];
      case 'F': return ['F ' + c.n, '↷'];
      case 'H': return ['H', '■'];
    }
    return ['?', ''];
  }
  function cardText(c) { var f = cardFace(c); return c.k === 'N' ? 'N V' + c.v + ' ← ' + f[1] : (c.k === 'B' || c.k === 'F' || c.k === 'op' || c.k === 'H') ? f[0] : f[0] + ' ' + f[1]; }

  function Engine(host) {
    this.store = []; for (var i = 0; i < NV; i++) this.store.push(0);
    this.ax = { A: 0, B: 0, E: 0, E2: 0 };
    this.ing = 0;            // how many ingress axes are filled
    this.lever = false;
    this.op = null;
    this.printed = [];
    this.speed = 450;
    this.cards = [];
    this.handlers = {};
    this.sel = -1;
    this._build(host);
    this._renderAll();
  }
  Engine.cardFace = cardFace;
  Engine.cardText = cardText;
  Engine.kindOf = kindOf;
  Engine.SYMS = SYMS;
  Engine.MAX = 9999999999;

  Engine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  Engine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  Engine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 624', class: 'stage-svg ae-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'ae-iron', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#4d5660' }, g1);
    el('stop', { offset: 1, 'stop-color': '#2c3238' }, g1);
    var g2 = el('linearGradient', { id: 'ae-brass', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#9c7a2e' }, g2);
    el('stop', { offset: .45, 'stop-color': '#f3d98f' }, g2);
    el('stop', { offset: 1, 'stop-color': '#a07d30' }, g2);
    var g3 = el('linearGradient', { id: 'ae-steel', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#7d837f' }, g3);
    el('stop', { offset: .5, 'stop-color': '#e6e8e5' }, g3);
    el('stop', { offset: 1, 'stop-color': '#858b87' }, g3);
    var clip = el('clipPath', { id: 'ae-chainclip' }, defs);
    el('rect', { x: 168, y: 410, width: 1066, height: 196 }, clip);

    // ---- frames and titles
    el('rect', { x: 10, y: 40, width: 664, height: 364, rx: 10, class: 'ae-frame' }, svg);
    el('rect', { x: 686, y: 40, width: 350, height: 364, rx: 10, class: 'ae-frame mill' }, svg);
    el('rect', { x: 1046, y: 40, width: 184, height: 364, rx: 10, class: 'ae-frame' }, svg);
    this.tStore = el('text', { x: 342, y: 30, class: 'ae-title', 'text-anchor': 'middle' }, svg);
    this.tMill = el('text', { x: 861, y: 30, class: 'ae-title', 'text-anchor': 'middle' }, svg);
    this.tPrinter = el('text', { x: 1138, y: 30, class: 'ae-title', 'text-anchor': 'middle' }, svg);

    // ---- store columns
    this.cols = [];
    for (var i = 0; i < NV; i++) this.cols.push(this._column(svg, storeX(i), 'V' + (i + 1), i));

    // ---- mill
    this.axes = {};
    this.axes.A = this._column(svg, AX.A, 'A');
    this.axes.B = this._column(svg, AX.B, 'B');
    this.axes.E = this._column(svg, AX.E, 'E');
    this.axes.E2 = this._column(svg, AX.E2, 'E′');
    this.tIng = el('text', { x: (AX.A + AX.B) / 2, y: 392, class: 'ae-role', 'text-anchor': 'middle' }, svg);
    this.tEg = el('text', { x: (AX.E + AX.E2) / 2, y: 392, class: 'ae-role', 'text-anchor': 'middle' }, svg);
    // operation indicator
    this.tOp = el('text', { x: IND[0], y: IND[1] - 48, class: 'ae-small', 'text-anchor': 'middle' }, svg);
    this.indG = el('g', { class: 'ae-ind' }, svg);
    var gear = el('g', { class: 'ae-gear' }, this.indG);
    for (var k = 0; k < 12; k++) {
      el('rect', { x: IND[0] - 5, y: IND[1] - 42, width: 10, height: 12, rx: 2, class: 'ae-tooth',
        transform: 'rotate(' + (k * 30) + ' ' + IND[0] + ' ' + IND[1] + ')' }, gear);
    }
    el('circle', { cx: IND[0], cy: IND[1], r: 33, class: 'ae-disc' }, gear);
    this.opSym = el('text', { x: IND[0], y: IND[1] + 15, class: 'ae-opsym', 'text-anchor': 'middle' }, this.indG);
    // run-up lever
    this.tLever = el('text', { x: LEV[0], y: LEV[1] - 48, class: 'ae-small', 'text-anchor': 'middle' }, svg);
    el('rect', { x: LEV[0] - 40, y: LEV[1] - 36, width: 80, height: 74, rx: 8, class: 'ae-leverbox' }, svg);
    this.leverArm = el('g', { class: 'ae-leverarm' }, svg);
    el('line', { x1: LEV[0], y1: LEV[1], x2: LEV[0], y2: LEV[1] - 30, class: 'ae-arm' }, this.leverArm);
    el('circle', { cx: LEV[0], cy: LEV[1] - 30, r: 7, class: 'ae-armknob' }, this.leverArm);
    el('circle', { cx: LEV[0], cy: LEV[1], r: 6, class: 'ae-pivot' }, svg);
    this.tLeverState = el('text', { x: LEV[0], y: LEV[1] + 30, class: 'ae-small state', 'text-anchor': 'middle' }, svg);
    this.tCarry = el('text', { x: LEV[0], y: LEV[1] + 66, class: 'ae-small', 'text-anchor': 'middle' }, svg);

    // ---- printer
    el('rect', { x: PAPER.x, y: PAPER.y, width: PAPER.w, height: PAPER.h, class: 'ae-paper' }, svg);
    this.pLines = [];
    for (var p = 0; p < PLINES; p++) {
      this.pLines.push(el('text', { x: PAPER.x + PAPER.w - 10, y: PAPER.y + 22 + p * PLH, class: 'ae-print', 'text-anchor': 'end' }, svg));
    }
    this.pNo = [];
    for (var q = 0; q < PLINES; q++) {
      this.pNo.push(el('text', { x: PAPER.x + 6, y: PAPER.y + 22 + q * PLH, class: 'ae-printno' }, svg));
    }

    // ---- card reader with three chains
    this.chainLbl = {};
    this.chainG = {};
    var chainHost = el('g', { 'clip-path': 'url(#ae-chainclip)' }, svg);
    ['op', 'var', 'num'].forEach(function (kd) {
      var y = CHAIN_Y[kd];
      el('rect', { x: 168, y: y - 5, width: 1066, height: CARD_H + 10, rx: 6, class: 'ae-band' }, svg);
      self.chainLbl[kd] = el('text', { x: 158, y: y + 31, class: 'ae-chainlbl', 'text-anchor': 'end' }, svg);
    });
    svg.appendChild(chainHost);
    ['op', 'var', 'num'].forEach(function (kd) {
      self.chainG[kd] = el('g', { class: 'ae-chain' }, chainHost);
    });
    el('rect', { x: WIN_X - 6, y: CHAIN_Y.op - 9, width: CARD_W + 12, height: CHAIN_Y.num - CHAIN_Y.op + CARD_H + 18, rx: 8, class: 'ae-reader' }, svg);
    this.tReader = el('text', { x: WIN_X + CARD_W / 2, y: 619, class: 'ae-small', 'text-anchor': 'middle' }, svg);
    this.tEnd = el('text', { x: WIN_X + CARD_W + 20, y: CHAIN_Y.op + 31, class: 'ae-endtxt' }, svg);

    // ---- moving number token
    this.token = el('g', { class: 'ae-token', opacity: 0 }, svg);
    el('rect', { x: -66, y: -16, width: 132, height: 32, rx: 8 }, this.token);
    this.tokenText = el('text', { x: 0, y: 7, 'text-anchor': 'middle' }, this.token);

    host.appendChild(svg);
  };

  /** A column of figure wheels (sign on top, then 10 digits, most significant first). */
  Engine.prototype._column = function (svg, cx, label, idx) {
    var self = this;
    var g = el('g', { class: 'ae-col' }, svg);
    var c = { g: g, cells: [], cx: cx };
    el('rect', { x: cx - 3, y: TOP - 6, width: 6, height: 11 * CH + 8, class: 'ae-axle' }, g);
    c.label = el('text', { x: cx, y: TOP - 12, class: 'ae-collbl', 'text-anchor': 'middle' }, g);
    c.label.textContent = label;
    for (var r = 0; r <= ND; r++) {
      var y = TOP + r * CH;
      el('rect', { x: cx - CWID / 2, y: y, width: CWID, height: CH - 4, rx: 5, class: r ? 'ae-wheel' : 'ae-wheel sign' }, g);
      c.cells.push(el('text', { x: cx, y: y + 18, class: 'ae-fig', 'text-anchor': 'middle' }, g));
    }
    if (idx != null) {
      c.role = el('text', { x: cx, y: 392, class: 'ae-role', 'text-anchor': 'middle' }, g);
      var hit = el('rect', { x: cx - 30, y: TOP - 30, width: 60, height: 11 * CH + 50, class: 'ae-hit' }, g);
      c.title = el('title', null, hit);
      hit.addEventListener('click', function () { self._emit('pick', idx); });
    }
    return c;
  };

  Engine.prototype.setLabels = function (t) {
    this.tStore.textContent = t('ae.svg.store');
    this.tMill.textContent = t('ae.svg.mill');
    this.tPrinter.textContent = t('ae.svg.printer');
    this.tIng.textContent = t('ae.svg.ingress');
    this.tEg.textContent = t('ae.svg.egress');
    this.tOp.textContent = t('ae.svg.operation');
    this.tLever.textContent = t('ae.svg.lever');
    this.tReader.textContent = t('ae.svg.reader');
    this.chainLbl.op.textContent = t('ae.svg.chainOp');
    this.chainLbl.var.textContent = t('ae.svg.chainVar');
    this.chainLbl.num.textContent = t('ae.svg.chainNum');
    for (var i = 0; i < NV; i++) this.cols[i].title.textContent = t('ae.svg.pick', { v: 'V' + (i + 1) });
    this._t = t;
    this._renderLever();
    this._renderChains(false);
  };
  Engine.prototype.setRoles = function (roles) {
    for (var i = 0; i < NV; i++) this.cols[i].role.textContent = roles[i + 1] || '';
  };

  /* ------------------------------------------------------------ rendering */
  function renderCol(c, v) {
    var a = Math.abs(v);
    var s = String(a);
    while (s.length < ND) s = '0' + s;
    var lead = ND - String(a).length;
    c.cells[0].textContent = v < 0 ? '−' : '+';
    c.cells[0].classList.toggle('neg', v < 0);
    for (var r = 1; r <= ND; r++) {
      c.cells[r].textContent = s[r - 1];
      c.cells[r].classList.toggle('lead', r - 1 < lead);
    }
  }
  Engine.prototype._renderStore = function (i) { renderCol(this.cols[i], this.store[i]); };
  Engine.prototype._renderAxis = function (n) { renderCol(this.axes[n], this.ax[n]); };
  Engine.prototype._renderLever = function () {
    this.leverArm.style.transform = 'rotate(' + (this.lever ? 50 : -50) + 'deg)';
    this.svg.classList.toggle('lever-set', this.lever);
    if (this._t) this.tLeverState.textContent = this._t(this.lever ? 'ae.svg.leverSet' : 'ae.svg.leverOff');
  };
  Engine.prototype._renderOp = function () { this.opSym.textContent = this.op ? SYMS[this.op] : ''; };
  Engine.prototype._renderPrinter = function () {
    var from = Math.max(0, this.printed.length - PLINES);
    for (var p = 0; p < PLINES; p++) {
      var item = this.printed[from + p];
      this.pLines[p].textContent = item ? fmt(item.x) : '';
      this.pNo[p].textContent = item ? 'V' + item.v : '';
      var newest = item && from + p === this.printed.length - 1;
      this.pLines[p].classList.toggle('new', !!newest);
    }
  };
  Engine.prototype._renderAll = function () {
    for (var i = 0; i < NV; i++) this._renderStore(i);
    var self = this;
    ['A', 'B', 'E', 'E2'].forEach(function (n) { self._renderAxis(n); });
    this._renderLever();
    this._renderOp();
    this._renderPrinter();
  };

  Engine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  Engine.prototype._wait = function (ms) { return ms ? UI.sleep(ms) : Promise.resolve(); };
  Engine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--ae-dur', this._dur(0.6) + 'ms');
  };
  Engine.prototype.setPickable = function (on) { this.svg.classList.toggle('pickable', on); };
  Engine.prototype.setSelected = function (i) {
    this.sel = i;
    for (var k = 0; k < NV; k++) this.cols[k].g.classList.toggle('sel', k === i);
  };

  /* ------------------------------------------------------------ cards */
  Engine.prototype.setProgram = function (cards) {
    var self = this;
    this.cards = cards;
    this.pc = -1;
    this.chainIdx = [];
    var count = { op: 0, var: 0, num: 0 };
    ['op', 'var', 'num'].forEach(function (kd) { self.chainG[kd].innerHTML = ''; });
    this.cardEls = cards.map(function (c, n) {
      var kd = kindOf(c);
      var j = count[kd]++;
      self.chainIdx.push(j);
      var x = WIN_X + j * PITCH, y = CHAIN_Y[kd];
      var g = el('g', { class: 'ae-card ' + kd + ' k-' + c.k }, self.chainG[kd]);
      el('rect', { x: x, y: y, width: CARD_W, height: CARD_H, rx: 4, class: 'ae-cardbody' }, g);
      // decorative punched holes: a pattern derived from the card
      var code = (n * 7 + c.k.charCodeAt(0) * 3 + (c.v || 0) * 5 + (c.n || 0)) % 255;
      for (var h = 0; h < 8; h++) {
        el('circle', { cx: x + 10 + h * 8.3, cy: y + 7, r: 2.3, class: (code >> h) & 1 ? 'ae-hole' : 'ae-hole off' }, g);
      }
      var f = cardFace(c);
      el('text', { x: x + CARD_W / 2, y: y + (f[1] ? 29 : 38), class: 'ae-cardmain', 'text-anchor': 'middle' }, g).textContent = f[0];
      if (f[1]) el('text', { x: x + CARD_W / 2, y: y + 45, class: 'ae-cardsub', 'text-anchor': 'middle' }, g).textContent = f[1];
      el('text', { x: x + CARD_W - 3, y: y + 17, class: 'ae-cardno', 'text-anchor': 'end' }, g).textContent = n + 1;
      return g;
    });
    this.chainCount = count;
    this._renderChains(true);
  };
  /** Position every chain so that its next card to be read (at or after pc) is in the reader. */
  Engine.prototype._renderChains = function (snap) {
    var self = this;
    if (!this.cards) return;
    var pc = this.pc < 0 ? 0 : this.pc;
    ['op', 'var', 'num'].forEach(function (kd) {
      var pos = self.chainCount ? self.chainCount[kd] : 0;
      for (var n = pc; n < self.cards.length; n++) {
        if (kindOf(self.cards[n]) === kd) { pos = self.chainIdx[n]; break; }
      }
      var g = self.chainG[kd];
      if (snap || !self.speed) g.style.transition = 'none';
      g.style.transform = 'translate(' + (-pos * PITCH) + 'px, 0px)';
      if (snap || !self.speed) { g.getBoundingClientRect(); g.style.transition = ''; }
    });
    (this.cardEls || []).forEach(function (g, n) { g.classList.toggle('cur', n === self.pc); });
    if (this._t) this.tEnd.textContent = this.pc >= this.cards.length ? this._t('ae.svg.end') : '';
  };
  /** Bring card pc into the reader (pc = cards.length: the program has ended; -1: rewound). */
  Engine.prototype.showCard = function (pc) {
    this.pc = pc;
    this._renderChains(false);
    return this._wait(this._dur(0.6));
  };

  /* ------------------------------------------------------------ moving numbers */
  Engine.prototype.ptCol = function (i) { return [storeX(i), TOP - 30]; };
  Engine.prototype.ptAxis = function (n) { return [AX[n], TOP - 30]; };
  Engine.prototype.ptReader = function () { return [WIN_X + CARD_W / 2, CHAIN_Y.num + CARD_H / 2]; };
  Engine.prototype.ptPrinter = function () { return [PAPER.x + PAPER.w / 2, PAPER.y + PAPER.h - 30]; };
  Engine.prototype.travel = async function (from, to, value) {
    var d = this._dur(1);
    if (!d) return;
    var tk = this.token;
    this.tokenText.textContent = fmt(value);
    tk.style.transition = 'none';
    tk.style.transform = 'translate(' + from[0] + 'px, ' + from[1] + 'px)';
    tk.setAttribute('opacity', 1);
    tk.getBoundingClientRect();
    tk.style.transition = 'transform ' + d + 'ms ease-in-out';
    tk.style.transform = 'translate(' + to[0] + 'px, ' + to[1] + 'px)';
    await UI.sleep(d + 20);
    tk.setAttribute('opacity', 0);
  };
  Engine.prototype.hlCol = function (i, on) { this.cols[i].g.classList.toggle('hl', on); };
  Engine.prototype.hlAxis = function (n, on) { this.axes[n].g.classList.toggle('hl', on); };
  Engine.prototype.clearHl = function () {
    var self = this;
    this.cols.forEach(function (c) { c.g.classList.remove('hl'); });
    Object.keys(this.axes).forEach(function (n) { self.axes[n].g.classList.remove('hl'); });
    this.svg.classList.remove('turning');
  };

  /* ------------------------------------------------------------ state setters */
  Engine.prototype.setStore = function (i, v) { this.store[i] = v; this._renderStore(i); this._emit('change'); };
  Engine.prototype.setAxis = function (n, v) { this.ax[n] = v; this._renderAxis(n); this._emit('change'); };
  Engine.prototype.setLever = function (on) { this.lever = on; this._renderLever(); this._emit('change'); };
  Engine.prototype.setOp = function (s) { this.op = s; this._renderOp(); };
  Engine.prototype.turnMill = async function () {
    var d = this._dur(1.2);
    if (!d) return;
    this.svg.classList.add('turning');
    await UI.sleep(d);
    this.svg.classList.remove('turning');
  };
  Engine.prototype.addPrint = function (v, x) { this.printed.push({ v: v, x: x }); this._renderPrinter(); this._emit('change'); };
  Engine.prototype.clearPrinter = function () { this.printed = []; this._renderPrinter(); this._emit('change'); };
  Engine.prototype.clearMill = function () {
    this.ax = { A: 0, B: 0, E: 0, E2: 0 };
    this.ing = 0;
    this.op = null;
    this.lever = false;
    this._renderAll();
    this._emit('change');
  };
  Engine.prototype.clearAll = function () {
    for (var i = 0; i < NV; i++) this.store[i] = 0;
    this.printed = [];
    this.clearMill();
  };
  Engine.prototype.wait = function (mult) { return this._wait(this._dur(mult)); };

  window.AnalyticalEngine = Engine;
})();
