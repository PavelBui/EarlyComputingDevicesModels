/*
 * Zuse Z3 (model): drawing (SVG) and the machine state.
 *   - punched film with the program (8 holes per instruction), read one row at a time;
 *   - keyboard input unit (Lu) and lamp display output unit (Ld);
 *   - two arithmetic registers R1, R2 shown as rows of relays with lamps
 *     (zero flag | sign | 7-bit exponent | 14-bit mantissa);
 *   - arithmetic unit (exponent part + mantissa part);
 *   - memory of 64 words of 22 bits (click a cell to see its bits).
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var FILM_X = 28, FILM_W = 196, ROW = 34, HEAD_Y = 322, FILM_TOP = 58, FILM_BOT = 590;
  var KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '−', 'E', '↵'];
  var SUP = { '-': '⁻', '−': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }

  /** Short decimal text, 6 significant digits. */
  function fmtNum(x, prec) {
    if (x === 0) return '0';
    var a = Math.abs(x), s;
    if (a >= 1e-5 && a < 1e9) s = String(parseFloat(a.toPrecision(prec || 6)));
    else {
      var p = a.toExponential((prec || 6) - 1).split('e');
      s = String(parseFloat(p[0])) + ' × 10' + sup(parseInt(p[1], 10));
    }
    if (s.indexOf('e') >= 0) s = a.toPrecision(prec || 6);
    return (x < 0 ? '−' : '') + s;
  }
  /** "+1.10010000000000 × 2³" */
  function wordFormula(w) {
    if (!w || w.z) return '0';
    return (w.s ? '−' : '+') + Z3.manStr(w.M) + ' × 2' + sup(w.e);
  }
  function bitsText(w) { var b = Z3.bits(w); return b.sign + ' | ' + b.exp + ' | ' + b.man; }

  /** Instruction codes on the film (8 bits), after R. Rojas' description of the Z3. */
  function encode(ins) {
    var op = ins[0], z = ins[1];
    var addr = function (n) { var s = n.toString(2); while (s.length < 6) s = '0' + s; return s; };
    switch (op) {
      case 'Pr': return '11' + addr(z);
      case 'Ps': return '10' + addr(z);
      case 'Lm': return '01001000';
      case 'Li': return '01010000';
      case 'Lw': return '01011000';
      case 'Ls1': return '01100000';
      case 'Ls2': return '01101000';
      case 'Lu': return '01110000';
      case 'Ld': return '01111000';
    }
    return '00000000';
  }
  function mnemonic(ins) { return ins[0] + (ins[1] != null ? ' ' + ins[1] : ''); }

  function ZuseMachine(host) {
    this.R = [null, null];        // R1, R2 (word or null = empty)
    this.next = 1;                // which register the next load goes to
    this.mem = []; for (var i = 0; i < 64; i++) this.mem.push(null);
    this.code = [];
    this.pc = -1;
    this.out = null;
    this.kbd = '';
    this.sel = null;
    this.speed = 450;
    this.au = { sym: '', lines: [] };
    this.handlers = {};
    this.t = function (k) { return k; };
    this._build(host);
    this._renderAll();
  }
  ZuseMachine.encode = encode;
  ZuseMachine.mnemonic = mnemonic;
  ZuseMachine.fmtNum = fmtNum;
  ZuseMachine.sup = sup;
  ZuseMachine.wordFormula = wordFormula;
  ZuseMachine.bitsText = bitsText;

  ZuseMachine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  ZuseMachine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  ZuseMachine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 620', class: 'stage-svg zu-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'zu-metal', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#5d6266' }, g1);
    el('stop', { offset: 1, 'stop-color': '#34383b' }, g1);
    var g2 = el('linearGradient', { id: 'zu-panel', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#4a4f53' }, g2);
    el('stop', { offset: 1, 'stop-color': '#3a3e41' }, g2);
    var rg = el('radialGradient', { id: 'zu-lamp', cx: .4, cy: .35, r: .7 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff6c8' }, rg);
    el('stop', { offset: .45, 'stop-color': '#ffc93a' }, rg);
    el('stop', { offset: 1, 'stop-color': '#c47a00' }, rg);
    var glow = el('filter', { id: 'zu-glow', x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
    el('feGaussianBlur', { stdDeviation: 2.5, result: 'b' }, glow);
    var fm = el('feMerge', null, glow);
    el('feMergeNode', { in: 'b' }, fm);
    el('feMergeNode', { in: 'SourceGraphic' }, fm);
    var clip = el('clipPath', { id: 'zu-filmclip' }, defs);
    el('rect', { x: FILM_X - 10, y: FILM_TOP, width: FILM_W + 20, height: FILM_BOT - FILM_TOP }, clip);

    el('rect', { x: 4, y: 4, width: 1232, height: 612, rx: 16, class: 'zu-case' }, svg);

    /* ---- punched film */
    this.filmTitle = el('text', { x: FILM_X + FILM_W / 2, y: 40, class: 'zu-title', 'text-anchor': 'middle' }, svg);
    el('rect', { x: FILM_X - 10, y: FILM_TOP, width: FILM_W + 20, height: FILM_BOT - FILM_TOP, rx: 6, class: 'zu-slot' }, svg);
    var fc = el('g', { 'clip-path': 'url(#zu-filmclip)' }, svg);
    this.film = el('g', { class: 'zu-film' }, fc);
    el('rect', { x: FILM_X + FILM_W + 2, y: HEAD_Y - ROW / 2, width: 14, height: ROW, class: 'zu-head-arm' }, svg);
    this.head = el('rect', { x: FILM_X - 6, y: HEAD_Y - ROW / 2, width: FILM_W + 12, height: ROW, rx: 4, class: 'zu-head' }, svg);
    this.pcText = el('text', { x: FILM_X + FILM_W / 2, y: 610, class: 'zu-small', 'text-anchor': 'middle' }, svg);

    /* ---- keyboard input unit */
    el('rect', { x: 248, y: 18, width: 316, height: 180, rx: 10, class: 'zu-unit' }, svg);
    this.kbdTitle = el('text', { x: 262, y: 42, class: 'zu-title' }, svg);
    el('rect', { x: 262, y: 52, width: 288, height: 44, rx: 5, class: 'zu-window' }, svg);
    this.kbdText = el('text', { x: 540, y: 84, class: 'zu-kbd', 'text-anchor': 'end' }, svg);
    this.keys = {};
    KEYS.forEach(function (k, i) {
      var x = 266 + (i % 7) * 40, y = 108 + Math.floor(i / 7) * 42;
      var g = el('g', { class: 'zu-key' }, svg);
      el('rect', { x: x, y: y, width: 34, height: 32, rx: 5 }, g);
      el('text', { x: x + 17, y: y + 22, 'text-anchor': 'middle' }, g).textContent = k;
      self.keys[k] = g;
    });

    /* ---- output lamp display */
    el('rect', { x: 576, y: 18, width: 308, height: 180, rx: 10, class: 'zu-unit' }, svg);
    this.outTitle = el('text', { x: 590, y: 42, class: 'zu-title' }, svg);
    el('rect', { x: 590, y: 52, width: 280, height: 70, rx: 5, class: 'zu-window' }, svg);
    this.outText = el('text', { x: 730, y: 100, class: 'zu-out', 'text-anchor': 'middle' }, svg);
    this.outBin = el('text', { x: 730, y: 148, class: 'zu-mono', 'text-anchor': 'middle' }, svg);
    this.outNote = el('text', { x: 730, y: 178, class: 'zu-small', 'text-anchor': 'middle' }, svg);

    /* ---- registers */
    el('rect', { x: 248, y: 210, width: 636, height: 184, rx: 10, class: 'zu-unit' }, svg);
    this.regTitle = el('text', { x: 262, y: 232, class: 'zu-title' }, svg);
    this.grpZero = el('text', { x: 306, y: 250, class: 'zu-grp', 'text-anchor': 'middle' }, svg);
    this.grpSign = el('text', { x: 338, y: 250, class: 'zu-grp', 'text-anchor': 'middle' }, svg);
    this.grpExp = el('text', { x: 438, y: 250, class: 'zu-grp', 'text-anchor': 'middle' }, svg);
    this.grpMan = el('text', { x: 691, y: 250, class: 'zu-grp', 'text-anchor': 'middle' }, svg);
    this.regs = [this._regRow(svg, 1, 274), this._regRow(svg, 2, 344)];

    /* ---- arithmetic unit */
    el('rect', { x: 248, y: 406, width: 636, height: 196, rx: 10, class: 'zu-unit' }, svg);
    this.auTitle = el('text', { x: 262, y: 430, class: 'zu-title' }, svg);
    el('circle', { cx: 300, cy: 510, r: 36, class: 'zu-opdisc' }, svg);
    this.auSym = el('text', { x: 300, y: 527, class: 'zu-opsym', 'text-anchor': 'middle' }, svg);
    el('rect', { x: 352, y: 444, width: 518, height: 46, rx: 6, class: 'zu-sub' }, svg);
    el('rect', { x: 352, y: 498, width: 518, height: 92, rx: 6, class: 'zu-sub' }, svg);
    this.auExpLbl = el('text', { x: 362, y: 460, class: 'zu-grp' }, svg);
    this.auManLbl = el('text', { x: 362, y: 514, class: 'zu-grp' }, svg);
    this.auLines = [
      el('text', { x: 362, y: 480, class: 'zu-au' }, svg),
      el('text', { x: 362, y: 536, class: 'zu-au' }, svg),
      el('text', { x: 362, y: 558, class: 'zu-au' }, svg),
      el('text', { x: 362, y: 580, class: 'zu-au' }, svg)
    ];

    /* ---- memory */
    el('rect', { x: 896, y: 18, width: 332, height: 584, rx: 10, class: 'zu-unit' }, svg);
    this.memTitle = el('text', { x: 910, y: 42, class: 'zu-title' }, svg);
    this.cells = [];
    for (var z = 0; z < 64; z++) {
      var cx = 912 + (z % 8) * 38, cy = 56 + Math.floor(z / 8) * 38;
      var g = el('g', { class: 'zu-cell' }, svg);
      el('rect', { x: cx, y: cy, width: 34, height: 34, rx: 3 }, g);
      el('text', { x: cx + 3, y: cy + 10, class: 'zu-addr' }, g).textContent = z;
      var v = el('text', { x: cx + 17, y: cy + 27, class: 'zu-cval', 'text-anchor': 'middle' }, g);
      var tt = el('title', null, g);
      (function (zz) { g.addEventListener('click', function () { self.select(zz); }); })(z);
      this.cells.push({ g: g, v: v, title: tt });
    }
    this.selTitle = el('text', { x: 910, y: 384, class: 'zu-title' }, svg);
    this.selVal = el('text', { x: 910, y: 408, class: 'zu-val' }, svg);
    this.selLamps = [];
    var sx = function (i) { return i === 0 ? 918 : i <= 7 ? 940 + (i - 1) * 12 : 1046 + (i - 8) * 12; };
    for (var b = 0; b < 22; b++) {
      this.selLamps.push(el('circle', { cx: sx(b), cy: 432, r: 5, class: 'zu-lamp small' }, svg));
    }
    el('text', { x: 1030, y: 437, class: 'zu-one small', 'text-anchor': 'middle' }, svg).textContent = '1.';
    this.selGrp = [
      el('text', { x: 918, y: 452, class: 'zu-grp', 'text-anchor': 'middle' }, svg),
      el('text', { x: 976, y: 452, class: 'zu-grp', 'text-anchor': 'middle' }, svg),
      el('text', { x: 1124, y: 452, class: 'zu-grp', 'text-anchor': 'middle' }, svg)
    ];
    this.selBits = el('text', { x: 910, y: 478, class: 'zu-mono' }, svg);
    this.selForm = el('text', { x: 910, y: 502, class: 'zu-mono' }, svg);
    this.selExact = el('text', { x: 910, y: 526, class: 'zu-small' }, svg);
    this.memHint = el('text', { x: 1062, y: 588, class: 'zu-small', 'text-anchor': 'middle' }, svg);

    host.appendChild(svg);
  };

  ZuseMachine.prototype._regRow = function (svg, n, y) {
    var r = {};
    r.g = el('g', { class: 'zu-reg' }, svg);
    el('text', { x: 258, y: y + 8, class: 'zu-regname' }, r.g).textContent = 'R' + n;
    r.arrow = el('path', { d: 'M286 ' + (y - 7) + ' L296 ' + y + ' L286 ' + (y + 7) + ' Z', class: 'zu-next' }, r.g);
    var lampX = [306, 338];
    for (var i = 0; i < 7; i++) lampX.push(372 + i * 22);
    for (var j = 0; j < 14; j++) lampX.push(548 + j * 22);
    r.lamps = lampX.map(function (x, k) {
      el('rect', { x: x - 9, y: y - 12, width: 18, height: 24, rx: 3, class: 'zu-relay' + (k === 0 ? ' flag' : '') }, r.g);
      return el('circle', { cx: x, cy: y, r: 7, class: 'zu-lamp' }, r.g);
    });
    el('text', { x: 526, y: y + 7, class: 'zu-one', 'text-anchor': 'middle' }, r.g).textContent = '1.';
    r.val = el('text', { x: 306, y: y + 34, class: 'zu-val' }, r.g);
    return r;
  };

  /* ------------------------------------------------------------ rendering */
  ZuseMachine.prototype._bitsOn = function (w) {
    var on = [];
    if (w) {
      var b = Z3.bits(w), s = b.sign + b.exp + b.man;
      for (var i = 0; i < 22; i++) on.push(s[i] === '1');
    } else for (var k = 0; k < 22; k++) on.push(false);
    return on;
  };
  ZuseMachine.prototype._renderReg = function (i) {
    var r = this.regs[i], w = this.R[i], t = this.t;
    var on = this._bitsOn(w);
    r.lamps[0].classList.toggle('on', !!(w && w.z));
    for (var k = 0; k < 22; k++) r.lamps[k + 1].classList.toggle('on', on[k]);
    r.arrow.classList.toggle('on', this.next === i + 1);
    r.val.textContent = w ? (w.z ? '= 0' : '= ' + wordFormula(w) + ' = ' + fmtNum(Z3.toNumber(w))) : t('zu.svg.empty');
  };
  ZuseMachine.prototype._renderFilm = function () {
    var self = this, f = this.film;
    while (f.firstChild) f.removeChild(f.firstChild);
    var n = this.code.length, from = -16, to = n + 16;
    el('rect', { x: FILM_X, y: from * ROW, width: FILM_W, height: (to - from) * ROW, class: 'zu-filmstrip' }, f);
    for (var y = from * ROW; y < to * ROW; y += 17) {
      el('rect', { x: FILM_X + 5, y: y + 4, width: 8, height: 9, rx: 1.5, class: 'zu-sprocket' }, f);
      el('rect', { x: FILM_X + FILM_W - 13, y: y + 4, width: 8, height: 9, rx: 1.5, class: 'zu-sprocket' }, f);
    }
    this.rows = [];
    this.code.forEach(function (ins, i) {
      var cy = i * ROW + ROW / 2, code = encode(ins);
      var g = el('g', { class: 'zu-row' }, f);
      for (var j = 0; j < 8; j++) {
        var x = FILM_X + 26 + j * 14;
        el('circle', { cx: x, cy: cy, r: code[j] === '1' ? 5 : 1.6, class: code[j] === '1' ? 'zu-hole' : 'zu-nohole' }, g);
      }
      el('text', { x: FILM_X + 138, y: cy + 5, class: 'zu-mn' }, g).textContent = mnemonic(ins);
      self.rows.push(g);
    });
    // end mark
    el('line', { x1: FILM_X + 16, y1: n * ROW + 4, x2: FILM_X + FILM_W - 16, y2: n * ROW + 4, class: 'zu-endmark' }, f);
    this._placeFilm();
  };
  ZuseMachine.prototype._placeFilm = function () {
    var p = this.pc;
    this.film.style.transform = 'translateY(' + (HEAD_Y - ROW / 2 - p * ROW) + 'px)';
    if (this.rows) this.rows.forEach(function (r, i) { r.classList.toggle('cur', i === p); r.classList.toggle('done', i < p); });
    this.pcText.textContent = this.code.length ? this.t('zu.svg.pc', { n: Math.max(0, p + 1), total: this.code.length }) : '';
  };
  ZuseMachine.prototype._renderMem = function () {
    for (var z = 0; z < 64; z++) this._renderCell(z);
    this._renderSel();
  };
  ZuseMachine.prototype._renderCell = function (z) {
    var c = this.cells[z], w = this.mem[z];
    c.g.classList.toggle('full', !!w);
    c.g.classList.toggle('sel', this.sel === z);
    c.v.textContent = w ? fmtNum(Z3.toNumber(w), 3).replace(' × 10', 'e') : '';
    c.title.textContent = this.t('zu.svg.cell', { z: z }) + ': ' + (w ? fmtNum(Z3.toNumber(w)) + '  (' + bitsText(w) + ')' : this.t('zu.svg.emptyCell'));
  };
  ZuseMachine.prototype._renderSel = function () {
    var t = this.t, z = this.sel, w = z == null ? null : this.mem[z];
    this.selTitle.textContent = z == null ? t('zu.svg.selNone') : t('zu.svg.cell', { z: z });
    var on = this._bitsOn(w);
    for (var k = 0; k < 22; k++) this.selLamps[k].classList.toggle('on', on[k]);
    if (z == null) { this.selVal.textContent = ''; this.selBits.textContent = ''; this.selForm.textContent = ''; this.selExact.textContent = ''; return; }
    if (!w) { this.selVal.textContent = t('zu.svg.emptyCell'); this.selBits.textContent = ''; this.selForm.textContent = ''; this.selExact.textContent = ''; return; }
    this.selVal.textContent = fmtNum(Z3.toNumber(w));
    this.selBits.textContent = bitsText(w);
    this.selForm.textContent = wordFormula(w);
    var ex = Z3.exactDecimal(w);
    if (ex.length > 36) ex = ex.slice(0, 35) + '…';
    this.selExact.textContent = t('zu.svg.exact', { v: ex });
  };
  ZuseMachine.prototype._renderOut = function () {
    var w = this.out;
    this.outText.textContent = w ? fmtNum(Z3.toNumber(w)) : '';
    this.outBin.textContent = w ? wordFormula(w) : '';
  };
  ZuseMachine.prototype._renderAU = function () {
    var t = this.t, a = this.au;
    this.auSym.textContent = a.sym || '';
    for (var i = 0; i < 4; i++) {
      var L = a.lines[i];
      this.auLines[i].textContent = L ? t(L.key, L.params) : '';
    }
  };
  ZuseMachine.prototype._renderAll = function () {
    this._renderReg(0); this._renderReg(1);
    this._renderFilm(); this._renderMem(); this._renderOut(); this._renderAU();
    this.kbdText.textContent = this.kbd;
  };

  ZuseMachine.prototype.setLabels = function (t) {
    this.t = t;
    this.filmTitle.textContent = t('zu.svg.film');
    this.kbdTitle.textContent = t('zu.svg.kbd');
    this.outTitle.textContent = t('zu.svg.out');
    this.outNote.textContent = t('zu.svg.outNote');
    this.regTitle.textContent = t('zu.svg.regs');
    this.grpZero.textContent = t('zu.svg.grpZero');
    this.grpSign.textContent = t('zu.svg.grpSign');
    this.grpExp.textContent = t('zu.svg.grpExp');
    this.grpMan.textContent = t('zu.svg.grpMan');
    this.auTitle.textContent = t('zu.svg.au');
    this.auExpLbl.textContent = t('zu.svg.auExp');
    this.auManLbl.textContent = t('zu.svg.auMan');
    this.memTitle.textContent = t('zu.svg.mem');
    this.memHint.textContent = t('zu.svg.memHint');
    this.selGrp[0].textContent = '±';
    this.selGrp[1].textContent = t('zu.svg.grpExpS');
    this.selGrp[2].textContent = t('zu.svg.grpManS');
    this._renderReg(0); this._renderReg(1);
    this._placeFilm(); this._renderMem(); this._renderAU();
  };

  /* ------------------------------------------------------------ speed */
  ZuseMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  ZuseMachine.prototype._wait = function (mult) { var d = this._dur(mult); return d ? UI.sleep(d) : Promise.resolve(); };
  ZuseMachine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--zu-dur', this._dur(0.6) + 'ms');
  };
  ZuseMachine.prototype._flash = function (node, cls, mult) {
    if (!this.speed) return;
    node.classList.add(cls);
    clearTimeout(node._zuT);
    node._zuT = setTimeout(function () { node.classList.remove(cls); }, Math.max(250, this._dur(mult || 1)));
  };

  /* ------------------------------------------------------------ actions */
  ZuseMachine.prototype.reset = function (keepMem) {
    this.R = [null, null]; this.next = 1; this.out = null; this.kbd = '';
    if (!keepMem) { for (var i = 0; i < 64; i++) this.mem[i] = null; }
    this.au = { sym: '', lines: [] };
    this.pc = -1;
    this._renderAll();
  };
  ZuseMachine.prototype.loadProgram = function (code) {
    this.code = code.slice();
    this.pc = -1;
    this._renderFilm();
  };
  ZuseMachine.prototype.fetch = function (i) {
    this.pc = i;
    this._placeFilm();
    this._flash(this.head, 'on', 0.6);
    this._emit('fetch', i);
    return this._wait(0.6);
  };
  ZuseMachine.prototype.typeIn = async function (text) {
    this.kbd = '';
    this.kbdText.textContent = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i] === '-' ? '−' : text[i] === 'e' || text[i] === 'E' ? 'E' : text[i] === ',' ? '.' : text[i];
      this.kbd += text[i] === '-' ? '−' : text[i];
      this.kbdText.textContent = this.kbd;
      if (this.keys[ch]) this._flash(this.keys[ch], 'on', 0.25);
      await this._wait(0.15);
    }
    if (this.speed) this._flash(this.keys['↵'], 'on', 0.3);
    await this._wait(0.3);
  };
  ZuseMachine.prototype.loadReg = function (r, w) {
    this.R[r - 1] = w;
    this.next = 2;            // after any load, the next one goes to R2
    this._renderReg(0); this._renderReg(1);
    this._flash(this.regs[r - 1].g, 'flash', 0.8);
    return this._wait(0.6);
  };
  ZuseMachine.prototype.setResult = function (w) {
    this.R[0] = w;
    this.next = 2;
    this._renderReg(0); this._renderReg(1);
    this._flash(this.regs[0].g, 'flash', 0.8);
    return this._wait(0.6);
  };
  ZuseMachine.prototype.freeR1 = function () { this.next = 1; this._renderReg(0); this._renderReg(1); };
  ZuseMachine.prototype.memRead = function (z) {
    this._flash(this.cells[z].g, 'read', 1);
    return this._wait(0.5);
  };
  ZuseMachine.prototype.memWrite = function (z, w) {
    this.mem[z] = w;
    this._renderCell(z);
    if (this.sel === z) this._renderSel();
    this._flash(this.cells[z].g, 'write', 1);
    return this._wait(0.5);
  };
  ZuseMachine.prototype.auShow = function (sym, lines) {
    this.au = { sym: sym, lines: lines || [] };
    this._renderAU();
    this._flash(this.auSym, 'flash', 0.8);
    return this._wait(0.9);
  };
  ZuseMachine.prototype.display = function (w) {
    this.out = w;
    this._renderOut();
    this._flash(this.outText, 'flash', 1);
    return this._wait(0.8);
  };
  ZuseMachine.prototype.select = function (z) {
    var old = this.sel;
    this.sel = z;
    if (old != null) this._renderCell(old);
    if (z != null) this._renderCell(z);
    this._renderSel();
    this._emit('select', z);
  };

  window.ZuseMachine = ZuseMachine;
})();
