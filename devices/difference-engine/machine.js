/*
 * Babbage's Difference Engine: drawing (SVG) and mechanics.
 *   - 5 columns of figure wheels: the table value f and the differences Δ¹ … Δ⁴;
 *     each column is a vertical stack of 8 decimal wheels, units at the bottom;
 *   - one crank cycle makes four additions, column by column:
 *       f += Δ¹, Δ¹ += Δ², Δ² += Δ³, Δ³ += Δ⁴  (each uses the old value of the next column);
 *     Δ⁴ never changes. Carries go from wheel to wheel upwards;
 *   - a printer on the left prints the lines of the table.
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var NCOL = 5, NW = 8, MOD = 1e8;
  var CX0 = 330, CP = 150;               // x of the f column, column pitch
  var WW = 96, WH = 46, WP = 54, WTOP = 74; // wheel size, wheel pitch, top of the highest wheel
  var CRANK = [1120, 230];
  var PL = { x: 36, top: 104, lh: 30, n: 11 }; // printer paper lines

  function colX(c) { return CX0 + c * CP; }
  function wheelY(j) { return WTOP + (NW - 1 - j) * WP; }

  function DEMachine(host) {
    this.d = [];
    for (var c = 0; c < NCOL; c++) { var a = []; for (var j = 0; j < NW; j++) a.push(0); this.d.push(a); }
    this.lines = [];
    this.cycles = 0;
    this.angle = 0;
    this.speed = 450;
    this.locked = false;
    this.handlers = {};
    this._build(host);
    this._renderAll();
  }

  DEMachine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  DEMachine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  DEMachine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 600', class: 'stage-svg de-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'de-brass', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#8a6420' }, g1);
    el('stop', { offset: .22, 'stop-color': '#e9c96f' }, g1);
    el('stop', { offset: .5, 'stop-color': '#fbe7a6' }, g1);
    el('stop', { offset: .78, 'stop-color': '#d1a845' }, g1);
    el('stop', { offset: 1, 'stop-color': '#7a5818' }, g1);
    var g2 = el('linearGradient', { id: 'de-steel', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#6f7571' }, g2);
    el('stop', { offset: .45, 'stop-color': '#e6e8e5' }, g2);
    el('stop', { offset: 1, 'stop-color': '#7b817d' }, g2);
    var g3 = el('linearGradient', { id: 'de-plate', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#f3d98f' }, g3);
    el('stop', { offset: .55, 'stop-color': '#cfa64a' }, g3);
    el('stop', { offset: 1, 'stop-color': '#98722a' }, g3);
    var g4 = el('linearGradient', { id: 'de-iron', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#3d3a35' }, g4);
    el('stop', { offset: 1, 'stop-color': '#1f1d1a' }, g4);
    var mk = el('marker', { id: 'de-ah', markerWidth: 8, markerHeight: 8, refX: 4, refY: 4, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L8 4 L0 8 Z', fill: '#f3e7b4' }, mk);
    var mk2 = el('marker', { id: 'de-ah2', markerWidth: 6, markerHeight: 6, refX: 3, refY: 3, orient: 'auto' }, defs);
    el('path', { d: 'M0 0 L6 3 L0 6 Z', fill: '#ff8a00' }, mk2);

    // iron base plate
    el('rect', { x: 6, y: 6, width: 1228, height: 588, rx: 16, class: 'de-base' }, svg);

    // frame of the figure-wheel columns
    var fx0 = colX(0) - 72, fx1 = colX(NCOL - 1) + 72;
    el('rect', { x: fx0, y: 56, width: fx1 - fx0, height: 12, rx: 4, class: 'de-plate' }, svg);
    el('rect', { x: fx0, y: 498, width: fx1 - fx0, height: 14, rx: 4, class: 'de-plate' }, svg);
    el('rect', { x: fx0 + 2, y: 68, width: 8, height: 430, class: 'de-rod' }, svg);
    el('rect', { x: fx1 - 10, y: 68, width: 8, height: 430, class: 'de-rod' }, svg);

    this.cols = [];
    for (var c = 0; c < NCOL; c++) this._buildColumn(svg, c);

    // addition arrows between the columns (one per pair, moved to the wheel being added)
    this.arrows = [];
    for (var k = 0; k < NCOL - 1; k++) {
      var xr = colX(k + 1) - 58, xl = colX(k) + 58;
      var ag = el('g', { class: 'de-arrow' }, svg);
      el('line', { x1: xr - 1, y1: 0, x2: xl + 6, y2: 0, 'marker-end': 'url(#de-ah2)' }, ag);
      this.arrows.push(ag);
    }

    // printer on the left
    this.printerTitle = el('text', { x: 125, y: 40, class: 'de-title', 'text-anchor': 'middle' }, svg);
    el('rect', { x: 20, y: 56, width: 210, height: 456, rx: 10, class: 'de-printer' }, svg);
    el('rect', { x: PL.x, y: 66, width: 178, height: 392, rx: 3, class: 'de-paper' }, svg);
    el('text', { x: 96, y: 88, class: 'de-phead', 'text-anchor': 'end' }, svg).textContent = 'x';
    el('text', { x: 204, y: 88, class: 'de-phead', 'text-anchor': 'end' }, svg).textContent = 'f(x)';
    el('line', { x1: PL.x + 6, y1: 96, x2: PL.x + 172, y2: 96, class: 'de-pline-rule' }, svg);
    var clip = el('clipPath', { id: 'de-clip' }, defs);
    el('rect', { x: PL.x, y: 98, width: 178, height: PL.n * PL.lh + 4 }, clip);
    var holder = el('g', { 'clip-path': 'url(#de-clip)' }, svg);
    this.paperG = el('g', { class: 'de-paper-lines' }, holder);
    this.plines = [];
    for (var p = 0; p <= PL.n; p++) {
      var y = PL.top + (p + 1) * PL.lh - 8;
      var lx = el('text', { x: 96, y: y, class: 'de-pline', 'text-anchor': 'end' }, this.paperG);
      var lf = el('text', { x: 204, y: y, class: 'de-pline', 'text-anchor': 'end' }, this.paperG);
      this.plines.push([lx, lf]);
    }
    this.head = el('rect', { x: 28, y: 462, width: 194, height: 30, rx: 6, class: 'de-head' }, svg);
    this.printText = el('text', { x: 125, y: 538, class: 'de-label', 'text-anchor': 'middle' }, svg);
    // rod from the f column to the printer
    el('rect', { x: 230, y: 500, width: fx0 - 230, height: 10, class: 'de-rod' }, svg);

    // crank on the right
    this.crankTitle = el('text', { x: CRANK[0], y: 40, class: 'de-title', 'text-anchor': 'middle' }, svg);
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 84, class: 'de-crank-disc' }, svg);
    el('path', { d: 'M' + (CRANK[0] - 60) + ' ' + (CRANK[1] - 102) + ' A100 100 0 0 1 ' + (CRANK[0] + 60) + ' ' + (CRANK[1] - 102), class: 'de-arc', 'marker-end': 'url(#de-ah)' }, svg);
    this.crankArm = el('g', { class: 'de-crank-arm' }, svg);
    this.crankArm.style.transformOrigin = CRANK[0] + 'px ' + CRANK[1] + 'px';
    el('line', { x1: CRANK[0], y1: CRANK[1], x2: CRANK[0], y2: CRANK[1] - 70 }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1] - 70, r: 14, class: 'de-crank-knob' }, this.crankArm);
    el('circle', { cx: CRANK[0], cy: CRANK[1], r: 10, class: 'de-hub' }, svg);
    // shaft from the crank to the columns
    el('rect', { x: fx1, y: 500, width: 1046 - fx1, height: 10, class: 'de-rod' }, svg);
    el('rect', { x: 1040, y: 330, width: 10, height: 180, class: 'de-rod' }, svg);

    this.btnTurn = el('g', { class: 'de-btn turn' }, svg);
    el('circle', { cx: CRANK[0], cy: 378, r: 32 }, this.btnTurn);
    el('text', { x: CRANK[0], y: 389, 'text-anchor': 'middle' }, this.btnTurn).textContent = '⟳';
    this.btnTurn.titleEl = el('title', null, this.btnTurn);
    this.btnTurn.addEventListener('click', function () { self.userCrank(); });
    this.turnText = el('text', { x: CRANK[0], y: 434, class: 'de-label small', 'text-anchor': 'middle' }, svg);

    this.btnClear = el('g', { class: 'de-btn wide' }, svg);
    el('rect', { x: CRANK[0] - 70, y: 456, width: 140, height: 38, rx: 10 }, this.btnClear);
    this.clearText = el('text', { x: CRANK[0], y: 481, 'text-anchor': 'middle' }, this.btnClear);
    this.btnClear.titleEl = el('title', null, this.btnClear);
    this.btnClear.addEventListener('click', function () {
      if (self.locked || self._busy) return;
      self._busy = true;
      self.clearAll().then(function () { self._busy = false; self._emit('user', 'clear'); });
    });
    this.cycleText = el('text', { x: CRANK[0], y: 538, class: 'de-label', 'text-anchor': 'middle' }, svg);

    host.appendChild(svg);
  };

  DEMachine.prototype._buildColumn = function (svg, c) {
    var self = this, x = colX(c), col = { wheels: [] };
    col.bg = el('rect', { x: x - 58, y: 68, width: 116, height: 430, rx: 6, class: 'de-colbg' }, svg);
    el('rect', { x: x - 3, y: 68, width: 6, height: 430, class: 'de-axle' }, svg);
    col.title = el('text', { x: x, y: 30, class: 'de-coltitle', 'text-anchor': 'middle' }, svg);
    col.sub = el('text', { x: x, y: 49, class: 'de-colsub', 'text-anchor': 'middle' }, svg);
    for (var j = 0; j < NW; j++) {
      var y = wheelY(j), w = {};
      w.g = el('g', { class: 'de-wheel' }, svg);
      el('rect', { x: x - WW / 2, y: y, width: WW, height: WH, rx: 8, class: 'de-wheel-body' }, w.g);
      el('rect', { x: x - WW / 2, y: y, width: 9, height: WH, rx: 3, class: 'de-wheel-edge' }, w.g);
      el('rect', { x: x + WW / 2 - 9, y: y, width: 9, height: WH, rx: 3, class: 'de-wheel-edge' }, w.g);
      w.text = el('text', { x: x - 6, y: y + 34, class: 'de-digit', 'text-anchor': 'middle' }, w.g);
      el('path', { d: 'M' + (x + 22) + ' ' + (y + 17) + ' L' + (x + 36) + ' ' + (y + 17) + ' L' + (x + 29) + ' ' + (y + 7) + ' Z', class: 'de-key' }, w.g);
      el('path', { d: 'M' + (x + 22) + ' ' + (y + 29) + ' L' + (x + 36) + ' ' + (y + 29) + ' L' + (x + 29) + ' ' + (y + 39) + ' Z', class: 'de-key' }, w.g);
      var hu = el('rect', { x: x - WW / 2, y: y, width: WW, height: WH / 2, class: 'de-hit' }, svg);
      var hd = el('rect', { x: x - WW / 2, y: y + WH / 2, width: WW, height: WH / 2, class: 'de-hit' }, svg);
      w.tu = el('title', null, hu);
      w.td = el('title', null, hd);
      (function (jj) {
        hu.addEventListener('click', function () { self._userWheel(c, jj, 1); });
        hd.addEventListener('click', function () { self._userWheel(c, jj, -1); });
      })(j);
      col.wheels.push(w);
    }
    el('rect', { x: x - 64, y: 526, width: 128, height: 36, rx: 6, class: 'de-win' }, svg);
    col.val = el('text', { x: x, y: 551, class: 'de-val', 'text-anchor': 'middle' }, svg);
    this.cols.push(col);
  };

  DEMachine.prototype.setLabels = function (t) {
    this._t = t;
    for (var c = 0; c < NCOL; c++) {
      var col = this.cols[c];
      col.title.textContent = t('de.svg.col' + c);
      col.sub.textContent = t('de.svg.sub' + c);
      for (var j = 0; j < NW; j++) {
        col.wheels[j].tu.textContent = t('de.svg.wheelUp', { col: t('de.svg.col' + c), place: t('de.place.' + j) });
        col.wheels[j].td.textContent = t('de.svg.wheelDown', { col: t('de.svg.col' + c), place: t('de.place.' + j) });
      }
    }
    this.printerTitle.textContent = t('de.svg.printer');
    this.printText.textContent = t('de.svg.printed', { n: this.lines.length });
    this.crankTitle.textContent = t('de.svg.crank');
    this.btnTurn.titleEl.textContent = t('de.svg.turn');
    this.turnText.textContent = t('de.svg.cycle');
    this.clearText.textContent = t('de.svg.clear');
    this.btnClear.titleEl.textContent = t('de.svg.clearTitle');
    this._renderCycles();
  };

  /* ------------------------------------------------------------ rendering */
  DEMachine.prototype._renderWheel = function (c, j) { this.cols[c].wheels[j].text.textContent = this.d[c][j]; };
  DEMachine.prototype._renderVal = function (c) { this.cols[c].val.textContent = UI.fmt(this.value(c)); };
  DEMachine.prototype._renderCol = function (c) {
    for (var j = 0; j < NW; j++) this._renderWheel(c, j);
    this._renderVal(c);
  };
  DEMachine.prototype._renderCycles = function () {
    if (this._t) this.cycleText.textContent = this._t('de.svg.cycles', { n: this.cycles });
  };
  DEMachine.prototype._renderPaper = function () {
    var shown = this.lines.slice(-(PL.n + 1));
    var off = PL.n + 1 - shown.length;
    // the newest line is at the bottom (row PL.n), the extra row 0 scrolls out at the top
    for (var p = 0; p <= PL.n; p++) {
      var ln = shown[p - off];
      this.plines[p][0].textContent = ln ? (ln.x == null ? '·' : String(ln.x)) : '';
      this.plines[p][1].textContent = ln ? UI.fmt(ln.f) : '';
      this.plines[p][0].classList.toggle('new', !!ln && p === PL.n);
      this.plines[p][1].classList.toggle('new', !!ln && p === PL.n);
    }
    if (this._t) this.printText.textContent = this._t('de.svg.printed', { n: this.lines.length });
  };
  DEMachine.prototype._renderAll = function () {
    for (var c = 0; c < NCOL; c++) this._renderCol(c);
    this.paperG.style.transform = 'translateY(' + (-PL.lh) + 'px)';
    this._renderPaper();
    this._renderCycles();
  };

  function snapNoAnim(node, fn) {
    node.style.transition = 'none';
    fn();
    node.getBoundingClientRect();
    node.style.transition = '';
  }
  DEMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  DEMachine.prototype._wait = function (ms) { return ms ? UI.sleep(ms) : Promise.resolve(); };
  DEMachine.prototype._flash = function (node, cls, ms) {
    node.classList.remove(cls);
    node.getBoundingClientRect();
    node.classList.add(cls);
    clearTimeout(node['_fl' + cls]);
    node['_fl' + cls] = setTimeout(function () { node.classList.remove(cls); }, ms || Math.max(500, this._dur(1.6)));
  };

  /* ------------------------------------------------------------ state */
  DEMachine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--de-dur', this._dur(0.6) + 'ms');
  };
  DEMachine.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };
  DEMachine.prototype.value = function (c) {
    var v = 0, a = this.d[c];
    for (var j = NW - 1; j >= 0; j--) v = v * 10 + a[j];
    return v;
  };
  DEMachine.prototype.values = function () {
    var r = [];
    for (var c = 0; c < NCOL; c++) r.push(this.value(c));
    return r;
  };
  DEMachine.prototype._setValue = function (c, n) {
    var changed = [];
    n = ((n % MOD) + MOD) % MOD;
    for (var j = 0; j < NW; j++) {
      var d = n % 10; n = Math.floor(n / 10);
      if (this.d[c][j] !== d) changed.push(j);
      this.d[c][j] = d;
    }
    this._renderCol(c);
    return changed;
  };

  /** Set all five columns at once (the operator turns the wheels by hand). */
  DEMachine.prototype.setColumns = function (vals) {
    var self = this;
    for (var c = 0; c < NCOL; c++) {
      var ch = this._setValue(c, vals[c] || 0);
      if (this.speed) ch.forEach(function (j) { self._flash(self.cols[c].wheels[j].g, 'set'); });
    }
    this._emit('change');
    return this._wait(this._dur(1.6));
  };

  DEMachine.prototype._rotateCrank = function (deg, ms) {
    var arm = this.crankArm;
    this.angle += deg;
    if (!ms) {
      var a = this.angle;
      snapNoAnim(arm, function () { arm.style.transform = 'rotate(' + a + 'deg)'; });
      return;
    }
    arm.style.transition = 'transform ' + ms + 'ms linear';
    arm.style.transform = 'rotate(' + this.angle + 'deg)';
  };

  /**
   * Addition number k of a cycle: column k += column k+1, wheel by wheel from the units up,
   * with carries. Resolves to {old, add, value, carries, wrap}.
   */
  DEMachine.prototype.add = async function (k) {
    var self = this, tgt = this.d[k], src = this.d[k + 1];
    var res = { old: this.value(k), add: this.value(k + 1), carries: 0, wrap: false };
    var anim = !!this.speed;
    var per = this._dur(0.2);
    if (anim) {
      this.cols[k].bg.classList.add('dst');
      this.cols[k + 1].bg.classList.add('src');
      this.arrows[k].classList.add('on');
      this._rotateCrank(90, per * NW + this._dur(0.4));
      this.svg.classList.add('turning');
    }
    var carry = 0;
    for (var j = 0; j < NW; j++) {
      var s = tgt[j] + src[j] + carry;
      var inCarry = carry;
      carry = s > 9 ? 1 : 0;
      tgt[j] = s % 10;
      if (inCarry) res.carries++;
      if (anim) {
        this.arrows[k].setAttribute('transform', 'translate(0,' + (wheelY(j) + WH / 2) + ')');
        this._renderWheel(k, j);
        this._flash(this.cols[k].wheels[j].g, inCarry ? 'carry' : 'sum', inCarry ? Math.max(700, this._dur(2.2)) : Math.max(300, per * 2));
        this._renderVal(k);
        await UI.sleep(per);
      }
    }
    res.wrap = carry === 1;
    if (!anim) { this._renderCol(k); this._rotateCrank(90, 0); }
    if (k === NCOL - 2) { this.cycles++; this._renderCycles(); }
    res.value = this.value(k);
    this._emit('change');
    if (anim) {
      await UI.sleep(this._dur(0.4));
      this.cols[k].bg.classList.remove('dst');
      this.cols[k + 1].bg.classList.remove('src');
      this.arrows[k].classList.remove('on');
      this.svg.classList.remove('turning');
    }
    return res;
  };

  /** One full crank cycle: the four additions. Resolves to the list of results. */
  DEMachine.prototype.cycle = async function () {
    var out = [];
    for (var k = 0; k < NCOL - 1; k++) out.push(await this.add(k));
    return out;
  };

  /** Print a line of the table: x (or null) and f. */
  DEMachine.prototype.print = function (x, f) {
    this.lines.push({ x: x, f: f });
    var g = this.paperG, self = this;
    this._renderPaper();
    if (!this.speed) return Promise.resolve();
    // paper feed: the lines move up by one
    snapNoAnim(g, function () { g.style.transform = 'translateY(0px)'; });
    g.style.transition = 'transform ' + this._dur(0.8) + 'ms ease-out';
    g.style.transform = 'translateY(' + (-PL.lh) + 'px)';
    this._flash(this.head, 'hit', Math.max(300, this._dur(0.8)));
    return this._wait(this._dur(1.1)).then(function () { g.style.transition = ''; self._emit('change'); });
  };

  DEMachine.prototype.clearPrinter = function () {
    this.lines = [];
    this._renderPaper();
  };

  DEMachine.prototype.clearAll = function () {
    var self = this;
    for (var c = 0; c < NCOL; c++) {
      var ch = this._setValue(c, 0);
      if (this.speed) ch.forEach(function (j) { self._flash(self.cols[c].wheels[j].g, 'set'); });
    }
    this.cycles = 0;
    this._renderCycles();
    this.clearPrinter();
    this.angle = 0;
    var arm = this.crankArm;
    snapNoAnim(arm, function () { arm.style.transform = ''; });
    this._emit('change');
    return this._wait(this._dur(1));
  };

  /* ------------------------------------------------------------ manual use */
  DEMachine.prototype._userWheel = function (c, j, step) {
    if (this.locked || this._busy) return;
    this.d[c][j] = (this.d[c][j] + step + 10) % 10;
    this._renderWheel(c, j);
    this._renderVal(c);
    this._emit('change');
    this._emit('user', 'set', { c: c, j: j, d: this.d[c][j] });
  };
  DEMachine.prototype.userCrank = function () {
    var self = this;
    if (this.locked || this._busy) return;
    this._busy = true;
    this.cycle().then(function (rs) {
      self._busy = false;
      self._emit('user', 'crank', { results: rs });
    });
  };

  DEMachine.NCOL = NCOL; DEMachine.NW = NW; DEMachine.MOD = MOD;
  window.DEMachine = DEMachine;
})();
