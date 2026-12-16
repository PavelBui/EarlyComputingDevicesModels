/*
 * ENIAC (model): drawing (SVG) and the state of the units.
 *   - top row: Initiating unit (start), Cycling unit (pulse generator), Master programmer
 *     (stepper with stage counters), Constant transmitter (numbers from a punched card), Card punch;
 *   - program trays: 8 program lines; program cables go from the jacks of the units to the lines;
 *   - digit tray: carries a number (as pulse trains) from a transmitting unit to receiving accumulators;
 *   - bottom row: accumulators A1–A4. Each has 3 program controls (input jack, operation switch,
 *     repeat switch, output jack) and 10 decades + sign. Each decade is a ring counter of 10 stages;
 *     the lit neon lamp shows the digit; a pulse moves it one step; passing 9 → 0 sets a carry.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var NL = 8, P10 = 1e10;
  var TRAY_Y0 = 222, TRAY_DY = 11, DIGIT_Y = 318, TRAY_X0 = 26, TRAY_X1 = 1150;
  var TOP_B = 206, ACC_Y = 352, ACC_W = 296;
  var COLORS = ['#ff6b5b', '#ffa53a', '#f2d43d', '#5fd36b', '#38c9b8', '#5aa8ff', '#b388ff', '#ff7fc8'];
  var OPSYM = { a: 'α', A: 'A', S: 'S', '0': '0', K1: 'K1', K2: 'K2' };

  function trayY(L) { return TRAY_Y0 + (L - 1) * TRAY_DY; }
  function accX(i) { return 12 + i * 306; }

  /* ------------------------------------------------------------ jacks */
  var JACKS = {};
  function J(id, x, acc) { JACKS[id] = { x: x, y: acc ? ACC_Y : TOP_B, acc: !!acc }; }
  J('start.out', 87);
  J('mp.in', 394); J('mp.s0', 472); J('mp.s1', 560); J('mp.s2', 600);
  J('ct0.in', 661); J('ct0.out', 700); J('ct1.in', 778); J('ct1.out', 817);
  J('pr.in', 912); J('pr.out', 967);
  for (var ai = 0; ai < 4; ai++) {
    for (var pk = 0; pk < 3; pk++) {
      J('a' + ai + 'p' + pk + '.in', accX(ai) + 20 + pk * 78, true);
      J('a' + ai + 'p' + pk + '.out', accX(ai) + 54 + pk * 78, true);
    }
  }

  /* ------------------------------------------------------------ accumulator arithmetic */
  function accNew() { return { s: 0, d: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], c: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }; }
  function accVal(a) {
    var D = 0;
    for (var j = 9; j >= 0; j--) D = D * 10 + a.d[j];
    return a.s ? D - P10 : D;
  }
  /** Bring any integer into the 10-digit signed range of an accumulator: [−10¹⁰, 10¹⁰ − 1]. */
  function wrap(v) { var m = 2 * P10; return ((v + P10) % m + m) % m - P10; }
  /** Pulse trains that transmit the signed number v: digits of v (10's complement if negative) and a sign pulse. */
  function pulsesOf(v) {
    v = wrap(v);
    var D = v < 0 ? v + P10 : v, n = [];
    for (var j = 0; j < 10; j++) { n.push(D % 10); D = Math.floor(D / 10); }
    return { n: n, sign: v < 0 };
  }
  /** Subtract output of an accumulator: the 9's complement of every digit, one extra pulse in the units and the opposite sign. */
  function pulsesNeg(a) {
    var n = a.d.map(function (x) { return 9 - x; });
    n[0] += 1;
    return { n: n, sign: !a.s };
  }
  function pulsesPos(a) { return { n: a.d.slice(), sign: !!a.s }; }

  function EniacMachine(host) {
    this.acc = [accNew(), accNew(), accNew(), accNew()];
    this.K = [0, 0];
    this.mp = { stage: 0, count: 0, max: [1, 1, 1] };
    this.cards = [];
    this.cycle = { T: 0, p: 0 };
    this.plugs = {};
    this.sw = {};
    this.speed = 450;
    this.selJack = null;
    this.handlers = {};
    this.t = function (k) { return k; };
    this._build(host);
  }
  EniacMachine.JACKS = JACKS;
  EniacMachine.NL = NL;
  EniacMachine.P10 = P10;
  EniacMachine.wrap = wrap;
  EniacMachine.accVal = accVal;
  EniacMachine.pulsesOf = pulsesOf;
  EniacMachine.pulsesPos = pulsesPos;
  EniacMachine.pulsesNeg = pulsesNeg;
  EniacMachine.OPSYM = OPSYM;
  EniacMachine.COLORS = COLORS;

  EniacMachine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  EniacMachine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  function unit(svg, x, y, w, h) { return el('rect', { x: x, y: y, width: w, height: h, rx: 8, class: 'en-unit' }, svg); }
  function txt(parent, x, y, cls, anchor) {
    return el('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle' }, parent);
  }

  EniacMachine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 700', class: 'stage-svg en-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var rg = el('radialGradient', { id: 'en-neon', cx: .45, cy: .4, r: .65 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff1d6' }, rg);
    el('stop', { offset: .45, 'stop-color': '#ff9a3c' }, rg);
    el('stop', { offset: 1, 'stop-color': '#d9480f' }, rg);
    var glow = el('filter', { id: 'en-glow', x: '-80%', y: '-80%', width: '260%', height: '260%' }, defs);
    el('feGaussianBlur', { stdDeviation: 2.2, result: 'b' }, glow);
    var fm = el('feMerge', null, glow);
    el('feMergeNode', { in: 'b' }, fm);
    el('feMergeNode', { in: 'SourceGraphic' }, fm);

    el('rect', { x: 2, y: 2, width: 1236, height: 696, rx: 14, class: 'en-room' }, svg);

    /* ---- Initiating unit */
    unit(svg, 12, 12, 150, 194);
    this.initTitle = txt(svg, 87, 34, 'en-title');
    this.startBtn = el('g', { class: 'en-start', tabindex: 0, role: 'button' }, svg);
    el('circle', { cx: 87, cy: 100, r: 38 }, this.startBtn);
    this.startTxt = txt(this.startBtn, 87, 106, 'en-start-txt');
    this.startBtn.addEventListener('click', function () { self._emit('start'); });
    this.startBtn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self._emit('start'); } });
    this.initNote = txt(svg, 87, 160, 'en-small');

    /* ---- Cycling unit */
    unit(svg, 172, 12, 190, 194);
    this.cycTitle = txt(svg, 267, 34, 'en-title');
    this.cycFreq = txt(svg, 267, 54, 'en-small');
    this.slots = [];
    for (var p = 0; p < 20; p++) {
      var sx = 183 + (p % 10) * 17, sy = 66 + Math.floor(p / 10) * 22;
      this.slots.push(el('rect', { x: sx, y: sy, width: 14, height: 16, rx: 2, class: 'en-slot' + (p < 10 ? ' dig' : p === 10 ? ' car' : '') }, svg));
    }
    this.cycPulse = txt(svg, 267, 128, 'en-mono');
    this.cycAT = txt(svg, 267, 152, 'en-mono');
    this.cycTime = txt(svg, 267, 176, 'en-val');
    this.cycNote = txt(svg, 267, 197, 'en-small');

    /* ---- Master programmer */
    unit(svg, 372, 12, 250, 194);
    this.mpTitle = txt(svg, 497, 34, 'en-title');
    this.mpStages = [];
    for (var s = 0; s < 3; s++) {
      var g = el('g', { class: 'en-stage' }, svg);
      el('rect', { x: 384 + s * 78, y: 46, width: 70, height: 66, rx: 6 }, g);
      txt(g, 419 + s * 78, 68, 'en-stage-name').textContent = 'S' + (s + 1);
      var c = txt(g, 419 + s * 78, 98, 'en-mono');
      this.mpStages.push({ g: g, c: c });
    }
    this.mpNote = txt(svg, 497, 138, 'en-small');
    this.mpNote2 = txt(svg, 497, 158, 'en-small');

    /* ---- Constant transmitter */
    unit(svg, 632, 12, 250, 194);
    this.ctTitle = txt(svg, 757, 34, 'en-title');
    this.ctSub = txt(svg, 757, 54, 'en-small');
    this.ctK = [txt(svg, 650, 88, 'en-kval', 'start'), txt(svg, 650, 116, 'en-kval', 'start')];
    this.ctPc = [this._pcBox(svg, 'ct0', 646, 144, 70), this._pcBox(svg, 'ct1', 763, 144, 70)];
    el('line', { x1: 872, y1: TOP_B, x2: 872, y2: DIGIT_Y, class: 'en-dstub' }, svg);
    el('circle', { cx: 872, cy: DIGIT_Y, r: 4, class: 'en-ddot' }, svg);

    /* ---- Card punch */
    unit(svg, 892, 12, 336, 194);
    this.prTitle = txt(svg, 1060, 34, 'en-title');
    this.prCount = txt(svg, 940, 74, 'en-small');
    this.prPc = this._pcBox(svg, 'pr', 902, 144, 76);
    this.cardG = el('g', null, svg);

    /* ---- trays */
    this.lineG = [];
    var trayG = el('g', null, svg);
    for (var L = 1; L <= NL; L++) {
      var lg = el('g', { class: 'en-line', 'data-line': L }, trayG);
      el('line', { x1: TRAY_X0, y1: trayY(L), x2: TRAY_X1, y2: trayY(L), stroke: COLORS[L - 1], class: 'en-tray' }, lg);
      txt(lg, 15, trayY(L) + 4, 'en-lnum').textContent = L;
      txt(lg, TRAY_X1 + 12, trayY(L) + 4, 'en-lnum').textContent = L;
      el('rect', { x: TRAY_X0, y: trayY(L) - 5.5, width: TRAY_X1 - TRAY_X0, height: 11, class: 'en-hit' }, lg);
      (function (LL) { lg.addEventListener('click', function () { self._emit('line', LL); }); })(L);
      this.lineG.push(lg);
    }
    this.trayLbl = [txt(svg, 1196, 246, 'en-small'), txt(svg, 1196, 262, 'en-small')];
    this.digitTray = el('line', { x1: TRAY_X0, y1: DIGIT_Y, x2: 1228, y2: DIGIT_Y, class: 'en-dtray' }, svg);
    this.digitLbl = txt(svg, 1230, 313, 'en-small', 'end');
    this.digitVal = txt(svg, 1196, 292, 'en-dval');

    /* ---- accumulators */
    this.accG = [];
    for (var i = 0; i < 4; i++) this.accG.push(this._accDraw(svg, i));

    /* ---- cables (above the units) and jacks */
    this.cableG = el('g', { class: 'en-cables' }, svg);
    this.cableEls = {};
    this.jackEls = {};
    this.jackLbl = {};
    var jg = el('g', null, svg);
    Object.keys(JACKS).forEach(function (id) {
      var j = JACKS[id];
      var g2 = el('g', { class: 'en-jack', tabindex: 0, role: 'button' }, jg);
      el('circle', { cx: j.x, cy: j.y, r: 7 }, g2);
      el('circle', { cx: j.x, cy: j.y, r: 2.5, class: 'en-jack-hole' }, g2);
      var tt = el('title', null, g2);
      g2.addEventListener('click', function () { self._emit('jack', id); });
      g2.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self._emit('jack', id); } });
      self.jackEls[id] = { g: g2, title: tt };
      var lbl = txt(jg, j.x, j.acc ? j.y + 20 : j.y - 12, 'en-jlbl');
      self.jackLbl[id] = lbl;
    });
    this.dotG = el('g', null, svg);
    host.appendChild(svg);
  };

  EniacMachine.prototype._pcBox = function (svg, id, x, y, w) {
    var g = el('g', { class: 'en-pc' }, svg);
    el('rect', { x: x, y: y, width: w, height: 22, rx: 4 }, g);
    var tx = txt(g, x + w / 2, y + 16, 'en-pctxt');
    return { g: g, t: tx, id: id };
  };

  EniacMachine.prototype._accDraw = function (svg, i) {
    var x0 = accX(i), A = {};
    A.g = el('g', { class: 'en-acc' }, svg);
    el('rect', { x: x0, y: ACC_Y, width: ACC_W, height: 338, rx: 8, class: 'en-unit' }, A.g);
    // digit tray stub
    el('line', { x1: x0 + 280, y1: DIGIT_Y, x2: x0 + 280, y2: ACC_Y, class: 'en-dstub' }, A.g);
    el('circle', { cx: x0 + 280, cy: DIGIT_Y, r: 4, class: 'en-ddot' }, A.g);
    A.pc = [];
    for (var k = 0; k < 3; k++) A.pc.push(this._pcBox(A.g, 'a' + i + 'p' + k, x0 + 4 + k * 78, 374, 70));
    A.title = txt(A.g, x0 + 10, 422, 'en-title', 'start');
    A.tag = txt(A.g, x0 + 288, 422, 'en-tag', 'end');
    // sign: P and M lamps
    A.sign = [];
    ['P', 'M'].forEach(function (ch, k2) {
      var cy = 476 + k2 * 44;
      A.sign.push(el('circle', { cx: x0 + 22, cy: cy, r: 10, class: 'en-lamp' }, A.g));
      txt(A.g, x0 + 22, cy + 4.5, 'en-signch').textContent = ch;
    });
    // ring counters
    A.lamps = []; A.carry = []; A.dig = [];
    for (var r = 0; r <= 9; r++) txt(A.g, x0 + 38, 449 + (9 - r) * 17 + 3, 'en-rowlbl').textContent = r;
    for (var j = 9; j >= 0; j--) {
      var cx = x0 + 52 + (9 - j) * 24;
      A.carry[j] = el('circle', { cx: cx, cy: 434, r: 3.5, class: 'en-carry' }, A.g);
      var col = [];
      for (var d = 0; d <= 9; d++) col.push(el('circle', { cx: cx, cy: 449 + (9 - d) * 17, r: 6.2, class: 'en-lamp' }, A.g));
      A.lamps[j] = col;
      A.dig[j] = txt(A.g, cx, 628, 'en-digit');
    }
    A.signDig = txt(A.g, x0 + 22, 628, 'en-digit');
    A.val = txt(A.g, x0 + ACC_W / 2, 666, 'en-accval');
    A.note = txt(A.g, x0 + ACC_W / 2, 684, 'en-small');
    return A;
  };

  /* ------------------------------------------------------------ rendering */
  EniacMachine.prototype.renderAcc = function (i) {
    var A = this.accG[i], a = this.acc[i];
    for (var j = 0; j < 10; j++) {
      for (var d = 0; d <= 9; d++) A.lamps[j][d].classList.toggle('on', a.d[j] === d);
      A.carry[j].classList.toggle('on', !!a.c[j]);
      A.dig[j].textContent = a.d[j];
    }
    A.sign[0].classList.toggle('on', !a.s);
    A.sign[1].classList.toggle('on', !!a.s);
    A.signDig.textContent = a.s ? 'M' : 'P';
    A.val.textContent = '= ' + UI.fmt(accVal(a));
    A.note.textContent = a.s ? this.t('en.svg.compl') : '';
  };
  EniacMachine.prototype.renderMP = function () {
    var t = this.t, mp = this.mp;
    for (var s = 0; s < 3; s++) {
      this.mpStages[s].g.classList.toggle('on', mp.stage === s);
      this.mpStages[s].c.textContent = (mp.stage === s ? mp.count : 0) + ' / ' + mp.max[s];
    }
    this.mpNote.textContent = t('en.svg.mpStage', { s: mp.stage + 1 });
    this.mpNote2.textContent = t('en.svg.mpNote');
  };
  EniacMachine.prototype.renderCT = function () {
    var t = this.t;
    for (var k = 0; k < 2; k++) this.ctK[k].textContent = 'K' + (k + 1) + ' = ' + UI.fmt(this.K[k]);
    this.ctSub.textContent = t('en.svg.ctSub');
  };
  EniacMachine.prototype.renderCards = function () {
    var g = this.cardG, t = this.t;
    while (g.firstChild) g.removeChild(g.firstChild);
    var n = this.cards.length, from = Math.max(0, n - 5);
    for (var k = from; k < n; k++) {
      var y = 46 + (k - from) * 31;
      var cg = el('g', { class: 'en-card' + (k === n - 1 ? ' last' : '') }, g);
      el('path', { d: 'M1002 ' + y + ' h210 v26 h-210 v-19 z', class: 'en-cardbg' }, cg);
      txt(cg, 1014, y + 18, 'en-cardno', 'start').textContent = '#' + (k + 1);
      txt(cg, 1204, y + 19, 'en-cardval', 'end').textContent = UI.fmt(this.cards[k]);
    }
    this.prCount.textContent = t('en.svg.cards', { n: n });
    if (!n) txt(g, 1107, 110, 'en-small').textContent = t('en.svg.noCards');
  };
  EniacMachine.prototype.renderCycle = function () {
    var c = this.cycle, t = this.t;
    for (var p = 0; p < 20; p++) this.slots[p].classList.toggle('on', c.p === p + 1);
    this.cycPulse.textContent = c.p ? t('en.svg.pulse', { p: c.p }) : t('en.svg.pulseIdle');
    this.cycAT.textContent = t('en.svg.at', { n: c.T });
    this.cycTime.textContent = t('en.svg.time', { ms: EniacMachine.fmtMs(c.T * 0.2) });
  };
  EniacMachine.fmtMs = function (ms) {
    var s = ms < 10 ? ms.toFixed(1) : ms < 1000 ? String(Math.round(ms * 10) / 10) : String(Math.round(ms));
    return I18N.lang === 'ru' ? s.replace('.', ',') : s;
  };

  /** Switch labels on the program controls; cfg.sw = {pcId: {op, rep}}. */
  EniacMachine.prototype.renderSwitches = function () {
    var t = this.t, sw = this.sw;
    for (var i = 0; i < 4; i++) {
      for (var k = 0; k < 3; k++) {
        var id = 'a' + i + 'p' + k, s = sw[id] || { op: '0', rep: 1 };
        this.accG[i].pc[k].t.textContent = t('en.svg.pc', { n: k + 1 }) + ' ' + OPSYM[s.op] + (s.op !== '0' ? ' ×' + s.rep : '');
        this.accG[i].pc[k].g.classList.toggle('off', s.op === '0');
      }
    }
    for (var c = 0; c < 2; c++) {
      var s2 = sw['ct' + c] || { op: '0' };
      this.ctPc[c].t.textContent = t('en.svg.pc', { n: c + 1 }) + ' ' + OPSYM[s2.op];
      this.ctPc[c].g.classList.toggle('off', s2.op === '0');
    }
    var sp = sw.pr || { op: 'A1' };
    this.prPc.t.textContent = t('en.svg.prints', { a: sp.op });
  };

  EniacMachine.prototype.renderJacks = function () {
    var self = this, t = this.t;
    Object.keys(JACKS).forEach(function (id) {
      var L = self.plugs[id];
      self.jackEls[id].g.classList.toggle('sel', self.selJack === id);
      self.jackEls[id].g.classList.toggle('plugged', !!L);
      self.jackEls[id].title.textContent = EniacMachine.jackName(id, t) + ': ' + (L ? t('en.svg.onLine', { l: L }) : t('en.svg.free'));
    });
    this.svg.classList.toggle('picking', !!this.selJack);
  };
  EniacMachine.jackName = function (id, t) {
    var p = id.split('.');
    var dir = p[1] === 'in' ? t('en.u.in') : p[1] === 'out' ? t('en.u.out') : '';
    return EniacMachine.unitName(p[0] === 'mp' && p[1] !== 'in' ? id : p[0], t) + (dir ? ' — ' + dir : '');
  };
  /** Human-readable name of a unit, program control or jack id. */
  EniacMachine.unitName = function (id, t) {
    var m;
    if (id === 'start' || id === 'start.out') return t('en.u.start');
    if (id === 'mp' || id === 'mp.in') return t('en.u.mp');
    if ((m = /^mp\.s(\d)$/.exec(id))) return t('en.u.mpStage', { s: +m[1] + 1 });
    if ((m = /^ct(\d)$/.exec(id))) return t('en.u.ct', { n: +m[1] + 1 });
    if ((m = /^a(\d)p(\d)$/.exec(id))) return t('en.u.accpc', { a: +m[1] + 1, n: +m[2] + 1 });
    if ((m = /^a(\d)$/.exec(id))) return 'A' + (+m[1] + 1);
    if (id === 'pr') return t('en.u.pr');
    return id;
  };

  EniacMachine.prototype._cablePts = function (id, L) {
    var j = JACKS[id];
    return [[j.x, j.y], [j.x, trayY(L)]];
  };
  EniacMachine.prototype._drawCable = function (id, L, animate) {
    this._removeCable(id);
    var j = JACKS[id], y1 = j.y + (j.acc ? -7 : 7), y2 = trayY(L);
    var g = el('g', { class: 'en-cable', 'data-line': L }, this.cableG);
    var ln = el('line', { x1: j.x, y1: y1, x2: j.x, y2: y2, stroke: COLORS[L - 1], class: 'en-cord' }, g);
    var dot = el('circle', { cx: j.x, cy: y2, r: 4.5, fill: COLORS[L - 1], class: 'en-plug' }, g);
    this.cableEls[id] = g;
    var len = Math.abs(y2 - y1), d = this._dur(0.5);
    if (animate && d) {
      ln.style.strokeDasharray = len;
      ln.style.strokeDashoffset = len;
      dot.style.opacity = 0;
      ln.getBoundingClientRect();
      ln.style.transition = 'stroke-dashoffset ' + d + 'ms ease-out';
      ln.style.strokeDashoffset = 0;
      setTimeout(function () { dot.style.opacity = 1; ln.style.strokeDasharray = ''; }, d);
      return UI.sleep(d + 40);
    }
    return Promise.resolve();
  };
  EniacMachine.prototype._removeCable = function (id) {
    if (this.cableEls[id]) { this.cableEls[id].remove(); delete this.cableEls[id]; }
  };

  /* ------------------------------------------------------------ configuration */
  EniacMachine.prototype.setPlug = function (id, L, animate) {
    if (L) this.plugs[id] = L; else delete this.plugs[id];
    this.renderJacks();
    if (L) return this._drawCable(id, L, animate);
    this._removeCable(id);
    return Promise.resolve();
  };
  EniacMachine.prototype.setAllPlugs = function (plugs) {
    var self = this;
    Object.keys(this.cableEls).forEach(function (id) { self._removeCable(id); });
    this.plugs = {};
    Object.keys(plugs).forEach(function (id) { if (plugs[id]) { self.plugs[id] = plugs[id]; self._drawCable(id, plugs[id], false); } });
    this.renderJacks();
  };
  EniacMachine.prototype.setSwitches = function (sw, mpMax, K) {
    this.sw = sw;
    if (mpMax) this.mp.max = mpMax.slice();
    if (K) this.K = K.slice();
    this.renderSwitches(); this.renderMP(); this.renderCT();
  };
  EniacMachine.prototype.selectJack = function (id) { this.selJack = id; this.renderJacks(); };

  /* ------------------------------------------------------------ state */
  EniacMachine.prototype.reset = function () {
    this.acc = [accNew(), accNew(), accNew(), accNew()];
    this.mp.stage = 0; this.mp.count = 0;
    this.cards = [];
    this.cycle = { T: 0, p: 0 };
    this.setActive({});
    this.clearLive();
    this.digitVal.textContent = '';
    this.renderAll();
  };
  EniacMachine.prototype.renderAll = function () {
    for (var i = 0; i < 4; i++) this.renderAcc(i);
    this.renderMP(); this.renderCT(); this.renderCards(); this.renderCycle(); this.renderSwitches(); this.renderJacks();
  };
  EniacMachine.prototype.setLabels = function (t) {
    this.t = t;
    this.initTitle.textContent = t('en.svg.init');
    this.startTxt.textContent = t('en.svg.start');
    this.initNote.textContent = t('en.svg.initNote');
    this.cycTitle.textContent = t('en.svg.cyc');
    this.cycFreq.textContent = t('en.svg.freq');
    this.cycNote.textContent = t('en.svg.cycNote');
    this.mpTitle.textContent = t('en.svg.mp');
    this.ctTitle.textContent = t('en.svg.ct');
    this.prTitle.textContent = t('en.svg.pr');
    this.trayLbl[0].textContent = t('en.svg.tray1');
    this.trayLbl[1].textContent = t('en.svg.tray2');
    this.digitLbl.textContent = t('en.svg.digitTray');
    this.startBtn.setAttribute('aria-label', t('en.svg.startAria'));
    var self = this;
    Object.keys(JACKS).forEach(function (id) {
      var p = id.split('.')[1];
      self.jackLbl[id].textContent = p === 'in' ? t('en.svg.jin') : p === 'out' ? t('en.svg.jout') : 'S' + (+p.slice(1) + 1);
    });
    for (var i = 0; i < 4; i++) this.accG[i].title.textContent = t('en.svg.acc', { n: i + 1 });
    this._renderTags();
    this.renderAll();
  };

  /** Highlight active program controls; act = {pcId: 'rx'|'tx'|'pr'}. */
  EniacMachine.prototype.setActive = function (act) {
    this.active = act;
    for (var i = 0; i < 4; i++) for (var k = 0; k < 3; k++) this.accG[i].pc[k].g.classList.toggle('active', !!act['a' + i + 'p' + k]);
    for (var c = 0; c < 2; c++) this.ctPc[c].g.classList.toggle('active', !!act['ct' + c]);
    this.prPc.g.classList.toggle('active', !!act.pr);
    this._renderTags();
  };
  EniacMachine.prototype._renderTags = function () {
    var act = this.active || {}, t = this.t;
    for (var i = 0; i < 4; i++) {
      var tag = '';
      for (var k = 0; k < 3; k++) {
        var s = act['a' + i + 'p' + k];
        if (s) tag = t('en.svg.tag.' + s);
      }
      this.accG[i].tag.textContent = tag;
      this.accG[i].g.classList.toggle('busy', !!tag);
    }
  };

  EniacMachine.prototype.clearLive = function () {
    this.lineG.forEach(function (g) { g.classList.remove('live'); });
    Object.keys(this.cableEls).forEach(function (id) { this.cableEls[id].classList.remove('live'); }, this);
    this.digitTray.classList.remove('live');
  };
  EniacMachine.prototype.markLive = function (L) {
    if (!L) return;
    this.lineG[L - 1].classList.add('live');
    var self = this;
    Object.keys(this.cableEls).forEach(function (id) { if (self.plugs[id] === L) self.cableEls[id].classList.add('live'); });
  };
  EniacMachine.prototype.setDigit = function (v) {
    this.digitTray.classList.toggle('live', v != null);
    this.digitVal.textContent = v != null ? UI.fmt(v) : '';
  };

  /* ------------------------------------------------------------ speed and animation */
  EniacMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  EniacMachine.prototype.setSpeed = function (ms) { this.speed = ms; };
  /** Pulse-by-pulse animation of the ring counters only at the two slow speeds. */
  EniacMachine.prototype.pulseAnim = function () { return this.speed >= 400; };

  /** A program pulse travels from a jack along line L to the listening jacks. */
  EniacMachine.prototype.sendPulse = function (from, L, to) {
    this.markLive(L);
    var d = this._dur(0.55);
    if (!d || !L) return Promise.resolve();
    var self = this, y = trayY(L), paths = [];
    var f = JACKS[from];
    (to.length ? to : [null]).forEach(function (id) {
      var pts = [[f.x, f.y], [f.x, y]];
      if (id) { var j = JACKS[id]; pts.push([j.x, y]); pts.push([j.x, j.y]); }
      paths.push(pts);
    });
    var dots = paths.map(function () { return el('circle', { r: 6, class: 'en-pdot', fill: COLORS[L - 1] }, self.dotG); });
    var lens = paths.map(function (pts) {
      var s = 0;
      for (var k = 1; k < pts.length; k++) s += Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]);
      return s;
    });
    return new Promise(function (resolve) {
      var t0 = performance.now();
      function frame(now) {
        var q = Math.min(1, (now - t0) / d);
        paths.forEach(function (pts, k) {
          var want = q * lens[k], x = pts[0][0], yy = pts[0][1];
          for (var m = 1; m < pts.length; m++) {
            var seg = Math.abs(pts[m][0] - pts[m - 1][0]) + Math.abs(pts[m][1] - pts[m - 1][1]);
            if (want <= seg || m === pts.length - 1) {
              var r = seg ? Math.min(1, want / seg) : 1;
              x = pts[m - 1][0] + (pts[m][0] - pts[m - 1][0]) * r;
              yy = pts[m - 1][1] + (pts[m][1] - pts[m - 1][1]) * r;
              break;
            }
            want -= seg;
          }
          dots[k].setAttribute('cx', x); dots[k].setAttribute('cy', yy);
        });
        if (q < 1) requestAnimationFrame(frame);
        else { dots.forEach(function (dd) { dd.remove(); }); resolve(); }
      }
      requestAnimationFrame(frame);
    });
  };

  /**
   * One addition time (20 pulse times of 10 µs = 200 µs).
   * Pulse times 1–10: each decade of a receiving accumulator gets as many pulses as the digit
   * sent on the digit tray (the lit lamp steps once per pulse; 9 → 0 sets the carry lamp);
   * pulse time 1 also carries the sign pulse (toggles P/M). Pulse time 11: carries are added
   * to the next decade (a carry out of the top decade toggles the sign).
   */
  EniacMachine.prototype.additionTime = async function (T, recv, tx) {
    var anim = this.pulseAnim(), self = this, ms = this._dur(1 / 12);
    this.cycle.T = T;
    for (var p = 1; p <= 20; p++) {
      if (p <= 10 && tx) {
        recv.forEach(function (r) {
          var a = self.acc[r];
          if (p === 1 && tx.sign) a.s = 1 - a.s;
          for (var j = 0; j < 10; j++) {
            if (tx.n[j] >= p) {
              a.d[j]++;
              if (a.d[j] === 10) { a.d[j] = 0; a.c[j] = 1; }
            }
          }
        });
      } else if (p === 11) {
        recv.forEach(function (r) {
          var a = self.acc[r];
          for (var j = 0; j < 10; j++) {
            if (!a.c[j]) continue;
            a.c[j] = 0;
            if (j === 9) { a.s = 1 - a.s; continue; }
            a.d[j + 1]++;
            if (a.d[j + 1] === 10) { a.d[j + 1] = 0; a.c[j + 1] = 1; }
          }
        });
      }
      if (anim) {
        this.cycle.p = p;
        this.renderCycle();
        recv.forEach(function (r) { self.renderAcc(r); });
        if (p <= 11 || p === 20) await UI.sleep(p <= 11 ? ms : ms * 3);
      }
    }
    this.cycle.p = 0;
    if (anim || this.speed) { this.renderCycle(); recv.forEach(function (r) { self.renderAcc(r); }); }
    if (!anim && this.speed) await UI.sleep(this._dur(0.5));
  };

  EniacMachine.prototype.printCard = function (v) {
    this.cards.push(v);
    if (this.speed) this.renderCards();
  };

  window.EniacMachine = EniacMachine;
})();
