/*
 * EDSAC (model): the stored-program machine and its drawing (SVG).
 *
 *   EdsacCore  - the logic: a store of 64 words (one memory for orders AND numbers),
 *                the control unit (SCT = sequence control register, i.e. program counter;
 *                order register), the arithmetic unit (accumulator Acc, multiplier register R),
 *                output to the teleprinter.
 *   EdsacView  - the drawing: tape reader, control unit, arithmetic unit, teleprinter and the
 *                store drawn as 8 mercury delay-line tanks of 8 words; tokens that carry words
 *                between the units.
 *
 * Model simplifications (stated on the page):
 *   - words are integers, 17 bits, two's complement (−65 536 … 65 535); the accumulator has 35 bits.
 *     The real EDSAC treated words as binary fractions and had a 71-bit accumulator.
 *   - an order is stored as the number  letterCode × 1024 + address  (letter codes are EDSAC's
 *     5-bit teleprinter codes: P = 0, … A = 28). The real order word was
 *     5 bits letter | 1 spare bit | 10 bits address | 1 bit short/long.
 *   - O prints a whole number in decimal (the real O order printed one character).
 */
(function () {
  'use strict';
  var el = UI.svgEl;

  /* ================================================================ logic */
  var SIZE = 64;
  var LETTERS = 'PQWERTYUIOJ#SZK*.F@D!HNM&LXGABCV';      // EDSAC 5-bit codes 0…31
  var OPS = 'ASHVNTUCRLEGOZ';                            // orders of this model
  var W = 131072, WH = 65536;                            // 2^17, 2^16
  var A35 = 34359738368, A35H = 17179869184;             // 2^35, 2^34

  function wrap17(v) { v = ((v % W) + W) % W; return v >= WH ? v - W : v; }
  function wrap35(v) { v = ((v % A35) + A35) % A35; return v >= A35H ? v - A35 : v; }
  function inWord(v) { return v >= -WH && v < WH; }
  function bits17(v) {
    var u = ((v % W) + W) % W, s = u.toString(2);
    while (s.length < 17) s = '0' + s;
    return s;
  }
  /** "00 11100 0000010100": two top bits, 5-bit letter, 10-bit address. */
  function bin(v) { var s = bits17(v); return s.slice(0, 2) + ' ' + s.slice(2, 7) + ' ' + s.slice(7); }
  function encode(letter, addr) { return LETTERS.indexOf(letter) * 1024 + addr; }
  function orderText(letter, addr) { return letter === 'Z' && !addr ? 'Z' : letter + ' ' + addr; }

  /** How a word reads as an order. valid: one of the model's orders with a usable address. */
  function decode(w) {
    if (w < 0 || w >= 32768) return { word: w, valid: false, why: 'neg' };
    var code = Math.floor(w / 1024), addr = w % 1024, letter = LETTERS[code];
    var d = { word: w, code: code, letter: letter, addr: addr, text: orderText(letter, addr), valid: true };
    if (OPS.indexOf(letter) < 0) { d.valid = false; d.why = 'letter'; }
    else if (letter !== 'Z' && letter !== 'R' && letter !== 'L' && addr >= SIZE) { d.valid = false; d.why = 'addr'; }
    else if ((letter === 'R' || letter === 'L') && addr > 34) { d.valid = false; d.why = 'shift'; }
    return d;
  }

  function EdsacCore() {
    this.mem = [];
    this.tag = [];
    for (var i = 0; i < SIZE; i++) { this.mem.push(0); this.tag.push('num'); }
    this.reset();
  }
  EdsacCore.SIZE = SIZE;
  EdsacCore.LETTERS = LETTERS;
  EdsacCore.OPS = OPS;
  EdsacCore.WMIN = -WH; EdsacCore.WMAX = WH - 1;
  EdsacCore.decode = decode;
  EdsacCore.encode = encode;
  EdsacCore.orderText = orderText;
  EdsacCore.bin = bin;
  EdsacCore.bits17 = bits17;
  EdsacCore.wrap17 = wrap17;
  EdsacCore.inWord = inWord;

  /** Clear the registers and the teleprinter (not the store). */
  EdsacCore.prototype.reset = function () {
    this.sct = 0; this.acc = 0; this.r = 0;
    this.order = null; this.pc = null;
    this.halted = false; this.error = null;
    this.out = []; this.count = 0;
  };
  /** words: [{a, v, tag}] - everything else becomes 0. */
  EdsacCore.prototype.load = function (words) {
    for (var i = 0; i < SIZE; i++) { this.mem[i] = 0; this.tag[i] = 'num'; }
    var self = this;
    words.forEach(function (x) { self.mem[x.a] = x.v; self.tag[x.a] = x.tag; });
    this.reset();
  };
  EdsacCore.prototype.setWord = function (a, v, tag) { this.mem[a] = v; this.tag[a] = tag; };

  /** Fetch: order register ← store[SCT], SCT ← SCT + 1. */
  EdsacCore.prototype.fetch = function () {
    if (this.sct < 0 || this.sct >= SIZE) { this.halted = true; this.error = 'sct'; return null; }
    var p = this.sct, w = this.mem[p];
    this.pc = p;
    this.order = w;
    this.sct = p + 1;
    return { p: p, w: w, sct: this.sct };
  };

  /** Execute a decoded (valid) order. Returns what happened, for the log and the animation. */
  EdsacCore.prototype.execute = function (d) {
    var n = d.addr, L = d.letter, m = n < SIZE ? this.mem[n] : 0;
    var info = { op: L, n: n, o: d.text, p: this.pc, a: this.acc, m: m, r: this.r };
    var raw;
    switch (L) {
      case 'A': raw = this.acc + m; break;
      case 'S': raw = this.acc - m; break;
      case 'V': info.prod = m * this.r; raw = this.acc + info.prod; break;
      case 'N': info.prod = m * this.r; raw = this.acc - info.prod; break;
      case 'C': info.and = wrap17(parseInt(bits17(m), 2) & parseInt(bits17(this.r), 2)); raw = this.acc + info.and; break;
      case 'R': raw = Math.floor(this.acc / Math.pow(2, n)); break;
      case 'L': raw = this.acc; for (var i = 0; i < n; i++) raw = wrap35(raw * 2); break;
      case 'H': this.r = m; info.res = m; break;
      case 'T': case 'U': {
        var v = wrap17(this.acc);
        info.v = v; info.overflow = v !== this.acc;
        var oldTag = this.tag[n];
        this.mem[n] = v;
        this.tag[n] = (oldTag === 'order' && decode(v).valid) ? 'order' : 'num';
        if (L === 'T') this.acc = 0;
        break;
      }
      case 'E': info.taken = this.acc >= 0; if (info.taken) this.sct = n; break;
      case 'G': info.taken = this.acc < 0; if (info.taken) this.sct = n; break;
      case 'O': this.out.push(m); info.v = m; break;
      case 'Z': this.halted = true; break;
    }
    if (raw != null) {
      this.acc = wrap35(raw);
      info.res = this.acc;
      info.overflow = this.acc !== raw;
    }
    this.count++;
    return info;
  };

  /* ================================================================ drawing */
  var VW = 1240, VH = 728;
  var MEM_X = 96, MEM_Y = 354, PITCH_X = 140, PITCH_Y = 46, CELL_W = 134, CELL_H = 32;
  var BUS_Y = 304;
  var TAPE_ROW = 30, TAPE_MID = 160;

  function fitText(node, text, maxW, px, k) {
    node.textContent = text;
    if (text.length * px * (k || 0.6) > maxW) {
      node.setAttribute('textLength', maxW);
      node.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    } else {
      node.removeAttribute('textLength');
      node.removeAttribute('lengthAdjust');
    }
  }
  /** Split text into at most `max` lines of about `chars` characters. */
  function wrapLines(text, chars, max) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) {
      if (!cur) cur = w;
      else if ((cur + ' ' + w).length <= chars) cur += ' ' + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    if (lines.length > max) { lines = lines.slice(0, max - 1).concat([lines.slice(max - 1).join(' ')]); }
    return lines;
  }

  function EdsacView(host) {
    this.speed = 450;
    this.mode = 'auto';
    this.sel = null;
    this.locked = false;
    this.handlers = {};
    this.t = function (k) { return k; };
    this.phase = null;
    this.decodeInfo = null;     // {key, params} - meaning of the order
    this.alu = null;            // {key, params, calc}
    this.tapeRows = [];
    this.tapePos = -1;
    this.core = null;
    this._build(host);
  }
  EdsacView.fitText = fitText;

  EdsacView.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  EdsacView.prototype._emit = function (ev, x) { (this.handlers[ev] || []).forEach(function (f) { f(x); }); };

  EdsacView.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 ' + VW + ' ' + VH, class: 'stage-svg ed-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g = el('linearGradient', { id: 'ed-rack', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#4d5a5e' }, g);
    el('stop', { offset: 1, 'stop-color': '#2f383b' }, g);
    g = el('linearGradient', { id: 'ed-tube', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#c9ced1' }, g);
    el('stop', { offset: .35, 'stop-color': '#8c959a' }, g);
    el('stop', { offset: 1, 'stop-color': '#4e575c' }, g);
    g = el('radialGradient', { id: 'ed-valve', cx: .4, cy: .35, r: .7 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff3c2' }, g);
    el('stop', { offset: .5, 'stop-color': '#ffb02e' }, g);
    el('stop', { offset: 1, 'stop-color': '#b35d00' }, g);
    var glow = el('filter', { id: 'ed-glow', x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
    el('feGaussianBlur', { stdDeviation: 2.2, result: 'b' }, glow);
    var fm = el('feMerge', null, glow);
    el('feMergeNode', { in: 'b' }, fm);
    el('feMergeNode', { in: 'SourceGraphic' }, fm);
    var clip = el('clipPath', { id: 'ed-tapeclip' }, defs);
    el('rect', { x: 26, y: 50, width: 180, height: 222 }, clip);

    el('rect', { x: 4, y: 4, width: VW - 8, height: VH - 8, rx: 14, class: 'ed-case' }, svg);

    /* ---- tape reader */
    el('rect', { x: 16, y: 14, width: 200, height: 272, rx: 10, class: 'ed-unit' }, svg);
    this.tapeTitle = el('text', { x: 116, y: 38, class: 'ed-title', 'text-anchor': 'middle' }, svg);
    el('rect', { x: 26, y: 50, width: 180, height: 222, rx: 4, class: 'ed-window' }, svg);
    var tc = el('g', { 'clip-path': 'url(#ed-tapeclip)' }, svg);
    this.tape = el('g', null, tc);
    el('rect', { x: 26, y: TAPE_MID - TAPE_ROW / 2, width: 180, height: TAPE_ROW, class: 'ed-tape-head' }, svg);
    this.tapeEmpty = el('text', { x: 116, y: 170, class: 'ed-small', 'text-anchor': 'middle' }, svg);

    /* ---- control unit */
    el('rect', { x: 228, y: 14, width: 392, height: 272, rx: 10, class: 'ed-unit' }, svg);
    this.cuTitle = el('text', { x: 244, y: 38, class: 'ed-title' }, svg);
    this.sctBox = el('rect', { x: 244, y: 50, width: 180, height: 86, rx: 6, class: 'ed-reg' }, svg);
    this.sctLbl = el('text', { x: 254, y: 70, class: 'ed-lbl' }, svg);
    this.sctVal = el('text', { x: 334, y: 122, class: 'ed-big', 'text-anchor': 'middle' }, svg);
    this.lamps = {};
    ['fetch', 'decode', 'exec', 'stop'].forEach(function (p, i) {
      var y = 62 + i * 24;
      var lg = el('g', { class: 'ed-phase ed-phase-' + p }, svg);
      el('circle', { cx: 446, cy: y, r: 8, class: 'ed-lamp' }, lg);
      self.lamps[p] = { g: lg, text: el('text', { x: 460, y: y + 5, class: 'ed-phase-txt' }, lg) };
    });
    this.ordBox = el('rect', { x: 244, y: 146, width: 360, height: 66, rx: 6, class: 'ed-reg' }, svg);
    this.ordLbl = el('text', { x: 254, y: 164, class: 'ed-lbl' }, svg);
    this.ordVal = el('text', { x: 254, y: 202, class: 'ed-big ed-order' }, svg);
    this.ordBin = el('text', { x: 594, y: 202, class: 'ed-bin', 'text-anchor': 'end' }, svg);
    this.ordNum = el('text', { x: 594, y: 166, class: 'ed-small', 'text-anchor': 'end' }, svg);
    this.decLines = [0, 1, 2].map(function (i) { return el('text', { x: 246, y: 234 + i * 19, class: 'ed-dec' }, svg); });

    /* ---- arithmetic unit */
    el('rect', { x: 632, y: 14, width: 320, height: 272, rx: 10, class: 'ed-unit' }, svg);
    this.auTitle = el('text', { x: 648, y: 38, class: 'ed-title' }, svg);
    this.accBox = el('rect', { x: 646, y: 50, width: 292, height: 74, rx: 6, class: 'ed-reg' }, svg);
    this.accLbl = el('text', { x: 656, y: 68, class: 'ed-lbl' }, svg);
    this.accVal = el('text', { x: 926, y: 112, class: 'ed-big', 'text-anchor': 'end' }, svg);
    this.rBox = el('rect', { x: 646, y: 132, width: 292, height: 58, rx: 6, class: 'ed-reg' }, svg);
    this.rLbl = el('text', { x: 656, y: 150, class: 'ed-lbl' }, svg);
    this.rVal = el('text', { x: 926, y: 180, class: 'ed-mid', 'text-anchor': 'end' }, svg);
    this.aluBox = el('rect', { x: 646, y: 198, width: 292, height: 78, rx: 6, class: 'ed-alu' }, svg);
    this.aluLbl = el('text', { x: 656, y: 216, class: 'ed-lbl' }, svg);
    this.aluL1 = el('text', { x: 656, y: 242, class: 'ed-alu-txt' }, svg);
    this.aluL2 = el('text', { x: 656, y: 266, class: 'ed-alu-calc' }, svg);

    /* ---- teleprinter */
    el('rect', { x: 964, y: 14, width: 260, height: 272, rx: 10, class: 'ed-unit' }, svg);
    this.tpTitle = el('text', { x: 1094, y: 38, class: 'ed-title', 'text-anchor': 'middle' }, svg);
    this.paper = el('rect', { x: 980, y: 50, width: 228, height: 206, rx: 3, class: 'ed-paper' }, svg);
    this.tpLines = [];
    for (var i = 0; i < 9; i++) this.tpLines.push(el('text', { x: 1196, y: 72 + i * 22, class: 'ed-print', 'text-anchor': 'end' }, svg));
    this.tpCount = el('text', { x: 1094, y: 276, class: 'ed-small', 'text-anchor': 'middle' }, svg);

    /* ---- transfer path */
    el('rect', { x: 16, y: BUS_Y - 7, width: 1208, height: 14, rx: 7, class: 'ed-bus' }, svg);
    [116, 424, 792, 1094].forEach(function (x) { el('rect', { x: x - 5, y: 286, width: 10, height: 14, class: 'ed-bus' }, svg); });

    /* ---- store: 8 mercury delay-line tanks of 8 words */
    el('rect', { x: 16, y: 318, width: 1208, height: 402, rx: 10, class: 'ed-unit' }, svg);
    this.memTitle = el('text', { x: 30, y: 342, class: 'ed-title' }, svg);
    this.memHint = el('text', { x: 1210, y: 342, class: 'ed-small', 'text-anchor': 'end' }, svg);
    this.tankLbl = [];
    this.cells = [];
    for (var r = 0; r < 8; r++) {
      var y = MEM_Y + r * PITCH_Y;
      el('rect', { x: MEM_X - 6, y: y - 2, width: 8 * PITCH_X + 6, height: 42, rx: 21, class: 'ed-tube' }, svg);
      el('line', { x1: MEM_X + 14, y1: y + 36, x2: MEM_X + 8 * PITCH_X - 16, y2: y + 36, class: 'ed-pulses' + (r % 2 ? ' odd' : '') }, svg);
      el('rect', { x: 26, y: y - 2, width: 62, height: 42, rx: 6, class: 'ed-tank-end' }, svg);
      var tl = el('text', { x: 57, y: y + 15, class: 'ed-tank', 'text-anchor': 'middle' }, svg);
      el('text', { x: 57, y: y + 32, class: 'ed-tank-r', 'text-anchor': 'middle' }, svg).textContent = (r * 8) + '–' + (r * 8 + 7);
      this.tankLbl.push(tl);
      for (var c = 0; c < 8; c++) {
        var a = r * 8 + c, x = MEM_X + c * PITCH_X;
        var cg = el('g', { class: 'ed-cell' }, svg);
        el('rect', { x: x, y: y, width: CELL_W, height: CELL_H, rx: 5 }, cg);
        el('text', { x: x + 5, y: y + 11, class: 'ed-addr' }, cg).textContent = a;
        var tx = el('text', { x: x + CELL_W / 2 + 6, y: y + 26, class: 'ed-cval', 'text-anchor': 'middle' }, cg);
        cg.addEventListener('click', (function (addr) { return function () { if (!self.locked) self._emit('cell', addr); }; })(a));
        this.cells.push({ g: cg, text: tx, x: x, y: y });
      }
    }

    /* ---- moving token (a word travelling between units) */
    this.token = el('g', { class: 'ed-token', visibility: 'hidden' }, svg);
    this.tokRect = el('rect', { x: -50, y: -15, width: 100, height: 30, rx: 7 }, this.token);
    this.tokText = el('text', { x: 0, y: 6, 'text-anchor': 'middle' }, this.token);

    host.appendChild(svg);
  };

  /* ------------------------------------------------------------ points for the token */
  EdsacView.prototype.pt = function (name) {
    if (typeof name === 'number') { var c = this.cells[name]; return { x: c.x + CELL_W / 2, y: c.y + CELL_H / 2, bus: c.x + CELL_W / 2 }; }
    return {
      tape: { x: 116, y: TAPE_MID, bus: 116 },
      order: { x: 424, y: 190, bus: 424 },
      sct: { x: 334, y: 100, bus: 424 },
      acc: { x: 792, y: 96, bus: 792 },
      r: { x: 792, y: 162, bus: 792 },
      alu: { x: 792, y: 240, bus: 792 },
      tele: { x: 1094, y: 160, bus: 1094 }
    }[name];
  };

  /* ------------------------------------------------------------ speed / animation helpers */
  EdsacView.prototype.setSpeed = function (ms) { this.speed = ms; };
  EdsacView.prototype._wait = function (mult) { var d = this.speed ? Math.round(this.speed * mult) : 0; return d ? UI.sleep(d) : Promise.resolve(); };
  EdsacView.prototype._flash = function (node, cls, mult) {
    if (!this.speed) return;
    node.classList.add(cls);
    clearTimeout(node._edT);
    node._edT = setTimeout(function () { node.classList.remove(cls); }, Math.max(250, Math.round(this.speed * (mult || 1))));
  };
  /** Move a token with `text` from one unit to another along the transfer path. */
  EdsacView.prototype.move = function (from, to, text, mult) {
    if (!this.speed || document.hidden) return Promise.resolve();
    var a = this.pt(from), b = this.pt(to), self = this;
    var pts = [[a.x, a.y], [a.bus, BUS_Y], [b.bus, BUS_Y], [b.x, b.y]];
    if (a.x === a.bus) pts.splice(1, 1);
    var segs = [], total = 0;
    for (var i = 1; i < pts.length; i++) {
      var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(l); total += l;
    }
    var dur = Math.round(this.speed * (mult || 0.9));
    this.tokText.textContent = text;
    var w = Math.max(64, text.length * 11 + 22);
    this.tokRect.setAttribute('x', -w / 2); this.tokRect.setAttribute('width', w);
    this.token.setAttribute('visibility', 'visible');
    return new Promise(function (resolve) {
      var t0 = performance.now(), done = false;
      // rAF stops in a hidden tab: finish by timer as well
      var guard = setTimeout(function () { if (!done) { done = true; self.token.setAttribute('visibility', 'hidden'); resolve(); } }, dur + 250);
      function frame(now) {
        if (done) return;
        var f = Math.min(1, (now - t0) / dur), s = (f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2) * total, k = 0;
        while (k < segs.length - 1 && s > segs[k]) { s -= segs[k]; k++; }
        var q = segs[k] ? Math.min(1, s / segs[k]) : 1;
        var x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * q, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * q;
        self.token.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')');
        if (f < 1) requestAnimationFrame(frame);
        else { done = true; clearTimeout(guard); self.token.setAttribute('visibility', 'hidden'); resolve(); }
      }
      requestAnimationFrame(frame);
    });
  };
  EdsacView.prototype.flashCell = function (a, cls) { if (this.cells[a]) this._flash(this.cells[a].g, cls, 1.2); };
  EdsacView.prototype.flashBox = function (name) {
    var n = { sct: this.sctBox, order: this.ordBox, acc: this.accBox, r: this.rBox, alu: this.aluBox, tele: this.paper }[name];
    if (n) this._flash(n, 'flash', 1);
  };

  /* ------------------------------------------------------------ state shown */
  EdsacView.prototype.setPhase = function (p) {
    this.phase = p;
    var self = this;
    Object.keys(this.lamps).forEach(function (k) { self.lamps[k].g.classList.toggle('on', k === p); });
  };
  EdsacView.prototype.setDecode = function (info) { this.decodeInfo = info; this._renderDecode(); };
  EdsacView.prototype._renderDecode = function () {
    var d = this.decodeInfo, lines = d ? wrapLines(this.t(d.key, d.params), 44, 3) : [];
    for (var i = 0; i < 3; i++) fitText(this.decLines[i], lines[i] || '', 360, 15, 0.5);
  };
  EdsacView.prototype.setAlu = function (alu) { this.alu = alu; this._renderAlu(); };
  EdsacView.prototype._renderAlu = function () {
    var a = this.alu;
    fitText(this.aluL1, a ? this.t(a.key, a.params) : '', 272, 15, 0.52);
    fitText(this.aluL2, a ? a.calc : '', 272, 18, 0.6);
  };

  EdsacView.prototype.setMode = function (m) { this.mode = m; if (this.core) this.renderMem(); };
  EdsacView.prototype.select = function (a) { this.sel = a; if (this.core) this.renderMem(); };
  EdsacView.prototype.setLocked = function (b) { this.locked = b; this.svg.classList.toggle('locked', b); };

  EdsacView.prototype.cellText = function (a) {
    var core = this.core, v = core.mem[a];
    if (this.mode === 'bin') return bin(v);
    if (this.mode === 'auto' && core.tag[a] === 'order') { var d = decode(v); if (d.letter) return d.text; }
    return UI.fmt(v);
  };
  EdsacView.prototype.renderMem = function () {
    var core = this.core;
    for (var a = 0; a < SIZE; a++) {
      var c = this.cells[a], v = core.mem[a];
      var isOrd = core.tag[a] === 'order';
      c.text.textContent = this.cellText(a);
      c.text.setAttribute('class', 'ed-cval' + (this.mode === 'bin' ? ' bin' : '') + (isOrd ? ' ord' : '') + (v === 0 && !isOrd ? ' zero' : ''));
      c.g.classList.toggle('order', isOrd);
      c.g.classList.toggle('pc', !core.halted && core.sct === a);
      c.g.classList.toggle('sel', this.sel === a);
    }
  };
  EdsacView.prototype.render = function (core) {
    this.core = core;
    var t = this.t;
    this.sctVal.textContent = core.sct;
    if (core.order == null) {
      this.ordVal.textContent = '—'; this.ordBin.textContent = ''; this.ordNum.textContent = '';
    } else {
      var d = decode(core.order);
      this.ordVal.textContent = d.letter ? d.text : UI.fmt(core.order);
      this.ordBin.textContent = bin(core.order);
      this.ordNum.textContent = t('ed.svg.asNumber', { v: UI.fmt(core.order) });
    }
    var acc = UI.fmt(core.acc);
    fitText(this.accVal, acc, 270, acc.length > 11 ? 26 : 36, 0.6);
    this.accVal.style.fontSize = acc.length > 11 ? '26px' : '';
    fitText(this.rVal, UI.fmt(core.r), 270, 28, 0.6);
    var out = core.out, n = out.length;
    for (var i = 0; i < 9; i++) {
      var k = n - 9 + i;
      this.tpLines[i].textContent = k >= 0 ? UI.fmt(out[k]) : '';
    }
    this.tpCount.textContent = t('ed.svg.printed', { n: n });
    this.renderMem();
  };

  /* ------------------------------------------------------------ tape */
  /** rows: [{text, code}] - one row per word on the tape. */
  EdsacView.prototype.setTape = function (rows) {
    this.tapeRows = rows;
    this.tapePos = -1;
    this.tape.innerHTML = '';
    var self = this;
    rows.forEach(function (row, i) {
      var y = i * TAPE_ROW;
      var g = el('g', { class: 'ed-trow' }, self.tape);
      el('rect', { x: 34, y: y, width: 92, height: TAPE_ROW, class: 'ed-tapestrip' }, g);
      for (var b = 0; b < 5; b++) {
        var on = (row.code >> (4 - b)) & 1;
        var hx = 44 + b * 17 + (b >= 3 ? 6 : 0);
        el('circle', { cx: hx, cy: y + TAPE_ROW / 2, r: on ? 5 : 2, class: on ? 'ed-hole' : 'ed-nohole' }, g);
      }
      el('circle', { cx: 44 + 2 * 17 + 11, cy: y + TAPE_ROW / 2, r: 2.2, class: 'ed-sprocket' }, g);
      el('text', { x: 134, y: y + 20, class: 'ed-tapetxt' }, g).textContent = row.text;
    });
    this._placeTape();
  };
  EdsacView.prototype._placeTape = function () {
    var y = TAPE_MID - TAPE_ROW / 2 - this.tapePos * TAPE_ROW;
    if (this.tapePos < 0) y = TAPE_MID + TAPE_ROW / 2 + 6;
    this.tape.setAttribute('transform', 'translate(0,' + y + ')');
    this.tapeEmpty.textContent = this.tapeRows.length ? '' : this.t('ed.svg.noTape');
  };
  EdsacView.prototype.tapeTo = function (i) { this.tapePos = i; this._placeTape(); };

  EdsacView.prototype.setLabels = function (t) {
    this.t = t;
    this.tapeTitle.textContent = t('ed.svg.tape');
    this.cuTitle.textContent = t('ed.svg.cu');
    this.sctLbl.textContent = t('ed.svg.sct');
    this.lamps.fetch.text.textContent = t('ed.svg.fetch');
    this.lamps.decode.text.textContent = t('ed.svg.decode');
    this.lamps.exec.text.textContent = t('ed.svg.exec');
    this.lamps.stop.text.textContent = t('ed.svg.stop');
    this.ordLbl.textContent = t('ed.svg.order');
    this.auTitle.textContent = t('ed.svg.au');
    this.accLbl.textContent = t('ed.svg.acc');
    this.rLbl.textContent = t('ed.svg.r');
    this.aluLbl.textContent = t('ed.svg.alu');
    this.tpTitle.textContent = t('ed.svg.tele');
    this.memTitle.textContent = t('ed.svg.mem');
    this.memHint.textContent = t('ed.svg.memHint');
    var self = this;
    this.tankLbl.forEach(function (n, i) { n.textContent = t('ed.svg.tank', { n: i }); });
    this.cells.forEach(function (c, a) { c.g.setAttribute('aria-label', t('ed.svg.cell', { a: a })); });
    this._renderDecode();
    this._renderAlu();
    this._placeTape();
    if (this.core) this.render(this.core);
    self.svg.setAttribute('aria-label', t('dev.title'));
  };

  window.EdsacCore = EdsacCore;
  window.EdsacView = EdsacView;
})();
