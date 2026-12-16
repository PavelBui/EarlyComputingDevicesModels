/*
 * Jacquard loom: drawing (SVG) and mechanics of one weaving cycle.
 * Front view, one column per warp thread:
 *   punched card on the prism → needles (a needle meeting a hole passes through,
 *   the others are pushed back and push their hook off the knife) → griffe knives
 *   lift the hooks that stayed on them → harness cords lift those warp threads →
 *   the shed opens → shuttle carries the weft → reed beats it into the cloth →
 *   griffe goes down, the prism turns to the next card.
 * Left inset: side view of the prism with the card chain. Right: the woven cloth.
 * The cloth row is taken from the state of the hooks (what the mechanism actually lifted),
 * so the app can check it against the design independently.
 */
(function () {
  'use strict';
  var el = UI.svgEl;

  var VB_W = 1280, VB_H = 480;
  var X0 = 400, X1 = 900;                          // warp columns
  var Y = {
    info: 20, digits: 40, card: 46, cardH: 28, press: 4,
    nTop: 80, nBot: 106, hookTop: 158, hookBot: 238, board: 254,
    warp: 336, lift: 36, shed: 318, fell: 364, rowH: 17
  };
  var FELL_ROWS = 4;
  var SHUTTLE = { left: 374, right: 926 };
  var CL = { x: 962, w: 306, top: 36, bottom: 468 };  // cloth panel
  var PR = { x: 92, y: 116, s: 54, press: 12 };       // prism (side view)
  var NB = { x: 140, y: 90, w: 72, h: 52 };           // needle box (side view)

  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] ? 1 : 0; return s; }

  function JacquardMachine(host) {
    this.W = 16;
    this.speed = 450;
    this.cloth = [];           // woven rows, 1 = warp on top
    this.bits = null;          // card on the prism
    this.state = 'rest';       // rest | pressed | lifted | thrown
    this.through = [];         // needle passed through a hole
    this.side = 0;             // shuttle: 0 = left box, 1 = right box
    this.prismTurn = 0;
    this.waiting = 0; this.used = 0;
    this.info = '';
    this._t = null;
    this._build(host);
    this.setWidth(16);
  }

  /* ------------------------------------------------------------ drawing */
  JacquardMachine.prototype._build = function (host) {
    var svg = el('svg', { viewBox: '0 0 ' + VB_W + ' ' + VB_H, class: 'stage-svg jq-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'jq-wood', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#8a5a2e' }, g1);
    el('stop', { offset: 1, 'stop-color': '#5a351a' }, g1);
    var g2 = el('linearGradient', { id: 'jq-head', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#efe2c4' }, g2);
    el('stop', { offset: 1, 'stop-color': '#e2d1aa' }, g2);
    var g3 = el('linearGradient', { id: 'jq-steel', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#d9dee2' }, g3);
    el('stop', { offset: 1, 'stop-color': '#7d868c' }, g3);

    /* ---- backgrounds */
    el('rect', { x: 4, y: 4, width: 218, height: VB_H - 8, rx: 10, class: 'jq-inset' }, svg);
    el('rect', { x: X0 - 22, y: 28, width: X1 - X0 + 44, height: Y.board - 22, rx: 8, class: 'jq-headbox' }, svg);
    el('rect', { x: CL.x - 6, y: 4, width: CL.w + 12, height: VB_H - 8, rx: 10, class: 'jq-inset' }, svg);
    // shuttle boxes
    el('rect', { x: SHUTTLE.left - 26, y: Y.shed - 14, width: 52, height: 28, rx: 4, class: 'jq-sbox' }, svg);
    el('rect', { x: SHUTTLE.right - 26, y: Y.shed - 14, width: 52, height: 28, rx: 4, class: 'jq-sbox' }, svg);

    this.info = el('text', { x: (X0 + X1) / 2, y: Y.info, class: 'jq-info', 'text-anchor': 'middle' }, svg);

    /* ---- per-width layers */
    this.colLayer = el('g', null, svg);

    /* ---- weft, shuttle */
    this.weft = el('rect', { x: X0 - 12, y: Y.shed - 2, width: X1 - X0 + 24, height: 4, rx: 2, class: 'jq-weftline jq-anim' }, svg);
    this.shuttle = el('g', { class: 'jq-shuttle jq-anim' }, svg);
    el('path', { d: 'M -24,0 Q -13,-8 0,-8 Q 13,-8 24,0 Q 13,8 0,8 Q -13,8 -24,0 Z', class: 'jq-shuttle-body' }, this.shuttle);
    el('rect', { x: -9, y: -3.5, width: 18, height: 7, rx: 3, class: 'jq-bobbin' }, this.shuttle);

    /* ---- fell of the cloth and breast beam */
    this.fellG = el('g', null, svg);
    el('rect', { x: X0 - 22, y: Y.fell + FELL_ROWS * Y.rowH + 4, width: X1 - X0 + 44, height: 10, rx: 4, class: 'jq-beam' }, svg);

    /* ---- cloth panel */
    this.clothTitle = el('text', { x: CL.x + CL.w / 2, y: 24, class: 'jq-title', 'text-anchor': 'middle' }, svg);
    this.clothG = el('g', null, svg);
    this.clothNote = el('text', { x: CL.x + CL.w / 2, y: CL.bottom + 6, class: 'jq-small', 'text-anchor': 'middle' }, svg);

    /* ---- side view inset: prism, card chain, needle box */
    this.sideTitle = el('text', { x: 113, y: 24, class: 'jq-title', 'text-anchor': 'middle' }, svg);
    this.prismLabel = el('text', { x: PR.x, y: PR.y - 46, class: 'jq-small', 'text-anchor': 'middle' }, svg);
    this.nbLabel = el('text', { x: NB.x + NB.w / 2, y: NB.y - 8, class: 'jq-small', 'text-anchor': 'middle' }, svg);
    var nb = el('g', null, svg);
    el('rect', { x: NB.x, y: NB.y, width: NB.w, height: NB.h, rx: 4, class: 'jq-nbox' }, nb);
    for (var i = 0; i < 5; i++) {
      var ny = NB.y + 8 + i * 9;
      el('line', { x1: PR.x + PR.s / 2 + 4, y1: ny, x2: NB.x + NB.w - 6, y2: ny, class: 'jq-nside' }, nb);
    }
    this.chainWait = el('g', null, svg);
    this.chainUsed = el('g', null, svg);
    this.prism = el('g', { class: 'jq-prism jq-anim' }, svg);
    var h = PR.s / 2;
    el('rect', { x: -h, y: -h, width: PR.s, height: PR.s, rx: 3, class: 'jq-prism-body' }, this.prism);
    [[h, 0, 0], [-h, 0, 0], [0, h, 1], [0, -h, 1]].forEach(function (f) {
      // a card lying on each face of the prism
      if (f[2]) el('rect', { x: -h + 3, y: f[1] - 3, width: PR.s - 6, height: 6, class: 'jq-pcard' }, this.prism);
      else el('rect', { x: f[0] - 3, y: -h + 3, width: 6, height: PR.s - 6, class: 'jq-pcard' }, this.prism);
    }, this);
    for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
      el('circle', { cx: a * 12, cy: b * 12, r: 3, class: 'jq-prism-hole' }, this.prism);
    }
    el('circle', { cx: 0, cy: 0, r: 4, class: 'jq-axle' }, this.prism);
    this.waitText = el('text', { x: 14, y: 368, class: 'jq-small' }, svg);
    this.usedText = el('text', { x: 14, y: 386, class: 'jq-small' }, svg);

    /* ---- legend */
    var lg = el('g', null, svg);
    this.legend = [];
    var LY = 412;
    [['rect', 'jq-c1'], ['rect', 'jq-c0'], ['circle', 'jq-lg-hole'], ['circle', 'jq-lg-nohole']].forEach(function (it, i) {
      var y = LY + i * 18;
      if (it[0] === 'rect') el('rect', { x: 14, y: y - 11, width: 13, height: 13, class: it[1] }, lg);
      else el('circle', { cx: 20.5, cy: y - 4.5, r: 6, class: it[1] }, lg);
      this.legend.push(el('text', { x: 34, y: y, class: 'jq-small' }, lg));
    }, this);

    /* ---- row labels */
    var L = 352;
    this.labels = {
      card: el('text', { x: L, y: Y.card + 19, class: 'jq-label', 'text-anchor': 'end' }, svg),
      needles: el('text', { x: L, y: Y.nTop + 22, class: 'jq-label', 'text-anchor': 'end' }, svg),
      griffe: el('text', { x: L, y: Y.hookTop + 12, class: 'jq-label', 'text-anchor': 'end' }, svg),
      hooks: el('text', { x: L, y: Y.hookTop + 52, class: 'jq-label', 'text-anchor': 'end' }, svg),
      board: el('text', { x: L, y: Y.board + 10, class: 'jq-label', 'text-anchor': 'end' }, svg),
      cords: el('text', { x: L, y: Y.board + 40, class: 'jq-label', 'text-anchor': 'end' }, svg),
      warp: el('text', { x: L - 6, y: Y.warp + 26, class: 'jq-label', 'text-anchor': 'end' }, svg),
      fell: el('text', { x: L, y: Y.fell + 30, class: 'jq-label', 'text-anchor': 'end' }, svg)
    };
    this.shedLabel = el('text', { x: (X0 + X1) / 2, y: Y.shed - Y.lift / 2 - 18, class: 'jq-shed-t', 'text-anchor': 'middle' }, svg);

    host.appendChild(svg);
    this._placePrism(false);
    this._placeShuttle();
    this._weftHide();
  };

  /** Rebuild every per-thread element for W warp threads. */
  JacquardMachine.prototype._buildColumns = function () {
    var W = this.W, S = (X1 - X0) / W, layer = this.colLayer;
    this.S = S;
    layer.innerHTML = '';
    this.hw = Math.max(5, S * 0.28);
    this.sh = Math.max(9, S * 0.45);
    this.cols = [];
    var gN = el('g', null, layer);
    this.cardG = el('g', { class: 'jq-card jq-anim' }, layer);
    this.cardPath = el('path', { class: 'jq-card-body', 'fill-rule': 'evenodd' }, this.cardG);
    var gD = el('g', null, layer);
    var gL = el('g', null, layer);
    this.griffe = el('g', { class: 'jq-griffe jq-anim' }, layer);
    el('rect', { x: X0 - 14, y: Y.hookTop + 10, width: X1 - X0 + 28, height: 5, rx: 2, class: 'jq-griffe-bar' }, this.griffe);
    // comber board (cords pass through it)
    el('rect', { x: X0 - 14, y: Y.board, width: X1 - X0 + 28, height: 10, rx: 3, class: 'jq-board' }, layer);
    this.reed = el('g', { class: 'jq-reed jq-anim' }, layer);
    for (var r = 0; r <= W; r++) {
      var rx = X0 + S * r;
      el('line', { x1: rx, y1: Y.shed - 30, x2: rx, y2: Y.shed + 34, class: 'jq-dent' }, this.reed);
    }
    el('rect', { x: X0 - 4, y: Y.shed - 34, width: X1 - X0 + 8, height: 5, rx: 2, class: 'jq-reed-bar' }, this.reed);
    el('rect', { x: X0 - 4, y: Y.shed + 32, width: X1 - X0 + 8, height: 5, rx: 2, class: 'jq-reed-bar' }, this.reed);

    var fs = Math.min(17, S * 0.72), rr = Math.min(7, S * 0.3), hw = this.hw;
    for (var c = 0; c < W; c++) {
      var x = X0 + S * (c + 0.5), col = { x: x };
      col.digit = el('text', { x: x, y: Y.digits, class: 'jq-bit', 'text-anchor': 'middle', 'font-size': fs.toFixed(1) }, gD);
      col.needle = el('g', { class: 'jq-needle jq-anim' }, gN);
      el('rect', { x: x - 1.8, y: Y.nTop, width: 3.6, height: Y.nBot - Y.nTop, rx: 1.5 }, col.needle);
      col.lift = el('g', { class: 'jq-liftg jq-anim' }, gL);
      el('line', { x1: x, y1: Y.hookBot, x2: x, y2: Y.warp - 10, class: 'jq-cord' }, col.lift);
      col.hook = el('path', { class: 'jq-hook' }, col.lift);
      el('rect', { x: x - 4, y: Y.warp - 11, width: 8, height: 22, rx: 3, class: 'jq-heddle' }, col.lift);
      col.dot = el('circle', { cx: x, cy: Y.warp, r: rr, class: 'jq-warpdot' }, col.lift);
      col.blade = el('rect', { x: x - hw - 3.5, y: Y.hookTop + 5, width: 7, height: 6, rx: 1, class: 'jq-blade' }, this.griffe);
      col.num = el('text', { x: x, y: Y.board - 6, class: 'jq-num', 'text-anchor': 'middle', 'font-size': Math.min(12, S * 0.55).toFixed(1) }, gD);
      col.num.textContent = (c + 1) % 2 === 1 || S > 24 ? String(c + 1) : '';
      this.cols.push(col);
    }
    this._renderCard();
    this._setHooks();
    this._renderFell();
    this._renderCloth();
  };

  JacquardMachine.prototype._hookD = function (x, pushed) {
    var hw = this.hw, top = Y.hookTop, s = pushed ? this.sh : 0;
    var d = 'M ' + x + ',' + Y.hookBot;
    if (pushed) d += ' L ' + x + ',' + (Y.hookBot - 30) + ' L ' + (x + s) + ',' + (Y.hookBot - 48);
    return d + ' L ' + (x + s) + ',' + (top + 4) + ' Q ' + (x + s) + ',' + (top - 5) + ' ' + (x + s - hw) + ',' + (top - 2) +
      ' L ' + (x + s - hw) + ',' + (top + 5);
  };

  JacquardMachine.prototype._renderCard = function () {
    var bits = this.bits, S = this.S, rr = Math.min(7, S * 0.3);
    var x0 = X0 - 10, x1 = X1 + 10, y0 = Y.card, y1 = Y.card + Y.cardH, cy = Y.card + Y.cardH / 2;
    var d = 'M ' + x0 + ',' + y0 + ' H ' + x1 + ' V ' + y1 + ' H ' + x0 + ' Z';
    for (var c = 0; c < this.W; c++) {
      var col = this.cols[c], on = bits && bits[c];
      if (on) {
        d += ' M ' + (col.x - rr) + ',' + cy + ' a ' + rr + ',' + rr + ' 0 1,0 ' + (2 * rr) + ',0 a ' + rr + ',' + rr + ' 0 1,0 ' + (-2 * rr) + ',0 Z';
      }
      col.digit.textContent = bits ? (on ? '1' : '0') : '';
      col.digit.classList.toggle('on', !!on);
    }
    this.cardPath.setAttribute('d', d);
    this.cardG.classList.toggle('empty', !bits);
  };

  /** Needles, hooks and lift according to this.state / this.through. */
  JacquardMachine.prototype._setHooks = function () {
    var st = this.state, self = this;
    var pressed = st !== 'rest', lifted = st === 'lifted' || st === 'thrown';
    this.cardG.style.transform = pressed ? 'translateY(' + Y.press + 'px)' : '';
    this.griffe.style.transform = lifted ? 'translateY(' + (-Y.lift) + 'px)' : '';
    this.cols.forEach(function (col, c) {
      var thr = pressed && self.through[c], push = pressed && !self.through[c];
      col.needle.style.transform = thr ? 'translateY(' + (Y.card + Y.cardH / 2 + Y.press + 2 - Y.nTop) + 'px)' :
        (push ? 'translateX(' + self.sh + 'px)' : '');
      col.needle.classList.toggle('through', !!thr);
      col.needle.classList.toggle('blocked', !!push);
      col.hook.setAttribute('d', self._hookD(col.x, push));
      col.lift.classList.toggle('pushed', !!push);
      var up = lifted && thr;
      col.lift.style.transform = up ? 'translateY(' + (-Y.lift) + 'px)' : '';
      col.lift.classList.toggle('up', !!up);
      col.blade.classList.toggle('carry', !!up);
    });
    this.shedLabel.style.opacity = lifted ? 1 : 0;
  };

  JacquardMachine.prototype._renderFell = function () {
    var g = this.fellG, S = this.S;
    g.innerHTML = '';
    var n = this.cloth.length;
    for (var i = 0; i < FELL_ROWS; i++) {
      var row = this.cloth[n - 1 - i], y = Y.fell + i * Y.rowH;
      for (var c = 0; c < this.W; c++) {
        el('rect', {
          x: X0 + S * c + 0.5, y: y + 0.5, width: S - 1, height: Y.rowH - 1, rx: 2,
          class: row ? (row[c] ? 'jq-c1' : 'jq-c0') : 'jq-cempty'
        }, g);
      }
    }
  };

  JacquardMachine.prototype._clothGeom = function () {
    var s = Math.min(14, CL.w / this.W);
    var w = s * this.W, x = CL.x + (CL.w - w) / 2;
    var maxRows = Math.floor((CL.bottom - 12 - CL.top) / s);
    return { s: s, x: x, w: w, maxRows: maxRows, bottom: CL.bottom - 12 };
  };
  JacquardMachine.prototype._renderCloth = function () {
    var g = this.clothG, G = this._clothGeom(), n = this.cloth.length;
    g.innerHTML = '';
    var start = Math.max(0, n - G.maxRows), shown = n - start;
    var topY = G.bottom - shown * G.s;
    // bare warp threads above the cloth
    for (var c = 0; c < this.W; c++) {
      var x = G.x + G.s * (c + 0.5);
      el('line', { x1: x, y1: CL.top, x2: x, y2: topY, class: 'jq-bare' }, g);
    }
    this.clothRows = el('g', null, g);
    for (var i = start; i < n; i++) this._clothRow(i, start, G);
    el('rect', { x: G.x - 4, y: G.bottom + 1, width: G.w + 8, height: 6, rx: 3, class: 'jq-beam' }, g);
    this._clothStart = start;
    this._noteCloth();
  };
  JacquardMachine.prototype._clothRow = function (i, start, G) {
    var row = this.cloth[i], y = G.bottom - (i - start + 1) * G.s;
    for (var c = 0; c < this.W; c++) {
      el('rect', { x: G.x + G.s * c, y: y, width: G.s, height: G.s, class: row[c] ? 'jq-c1 jq-cell' : 'jq-c0 jq-cell' }, this.clothRows);
    }
  };
  JacquardMachine.prototype._noteCloth = function () {
    if (!this._t) return;
    var G = this._clothGeom(), n = this.cloth.length;
    this.clothTitle.textContent = this._t('jq.svg.cloth', { n: n });
    this.clothNote.textContent = n > G.maxRows ? this._t('jq.svg.rolled', { n: n - G.maxRows }) : '';
  };

  JacquardMachine.prototype._renderChain = function () {
    function zig(g, n, xa, xb, y0, startX, startY) {
      g.innerHTML = '';
      var k = Math.min(n, 11);
      if (!k) return;
      var pts = [startX + ',' + startY], y = y0;
      for (var i = 0; i <= k; i++) { pts.push((i % 2 ? xb : xa) + ',' + y); y += 15; }
      el('polyline', { points: pts.join(' '), class: 'jq-chain-o' }, g);
      el('polyline', { points: pts.join(' '), class: 'jq-chain' }, g);
    }
    zig(this.chainWait, this.waiting, 58, 22, PR.y + 44, PR.x - PR.s / 2 - 2, PR.y - 14);
    zig(this.chainUsed, this.used, 96, 128, PR.y + 52, PR.x + 6, PR.y + PR.s / 2 + 2);
    if (this._t) {
      this.waitText.textContent = this._t('jq.svg.waiting', { n: this.waiting });
      this.usedText.textContent = this._t('jq.svg.used', { n: this.used });
    }
  };

  JacquardMachine.prototype._placePrism = function (pressed) {
    this.prism.style.transform = 'translate(' + (PR.x + (pressed ? PR.press : 0)) + 'px,' + PR.y + 'px) rotate(' + (this.prismTurn * 90) + 'deg)';
  };
  JacquardMachine.prototype._placeShuttle = function () {
    this.shuttle.style.transform = 'translate(' + (this.side ? SHUTTLE.right : SHUTTLE.left) + 'px,' + Y.shed + 'px)';
  };
  JacquardMachine.prototype._weftHide = function () {
    var self = this;
    this._snap([this.weft], function () {
      self.weft.style.transformOrigin = self.side ? 'right center' : 'left center';
      self.weft.style.transform = 'scaleX(0)';
    });
  };
  /** Apply a change with transitions switched off. */
  JacquardMachine.prototype._snap = function (nodes, fn) {
    nodes.forEach(function (n) { n.style.transition = 'none'; });
    fn();
    this.svg.getBoundingClientRect();
    nodes.forEach(function (n) { n.style.transition = ''; });
  };

  /* ------------------------------------------------------------ labels */
  JacquardMachine.prototype.setLabels = function (t) {
    this._t = t;
    var L = this.labels;
    Object.keys(L).forEach(function (k) { L[k].textContent = t('jq.svg.' + k); });
    this.sideTitle.textContent = t('jq.svg.side');
    this.prismLabel.textContent = t('jq.svg.prism');
    this.nbLabel.textContent = t('jq.svg.needleBox');
    this.shedLabel.textContent = t('jq.svg.shed');
    var lg = ['jq.svg.lg1', 'jq.svg.lg0', 'jq.svg.lgHole', 'jq.svg.lgNoHole'];
    this.legend.forEach(function (n, i) { n.textContent = t(lg[i]); });
    this._noteCloth();
    this._renderChain();
  };
  JacquardMachine.prototype.setInfo = function (s) { this.info.textContent = s; };

  /* ------------------------------------------------------------ settings */
  JacquardMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  JacquardMachine.prototype._wait = function (ms) { return ms ? UI.sleep(ms) : Promise.resolve(); };
  JacquardMachine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--jq-dur', this._dur(0.7) + 'ms');
    this.svg.style.setProperty('--jq-throw', this._dur(1.3) + 'ms');
  };
  JacquardMachine.prototype.setWidth = function (W) {
    this.W = W;
    this.cloth = [];
    this.state = 'rest';
    this.through = [];
    if (this.bits && this.bits.length !== W) this.bits = null;
    this._buildColumns();
  };
  JacquardMachine.prototype.setChain = function (waiting, used) {
    this.waiting = waiting; this.used = used;
    this._renderChain();
  };
  /** Show a card on the prism without animation (idle state). */
  JacquardMachine.prototype.showCard = function (bits) {
    this.bits = bits ? bits.slice() : null;
    this._renderCard();
  };
  JacquardMachine.prototype.clearCloth = function () {
    this.cloth = [];
    this.side = 0;
    this._placeShuttle();
    this._weftHide();
    this._renderFell();
    this._renderCloth();
  };

  /* ------------------------------------------------------------ one weaving cycle */
  /** 1. The prism turns and brings the next card to the needles. */
  JacquardMachine.prototype.turnTo = async function (bits) {
    this.prismTurn++;
    this._placePrism(false);
    this.cardG.classList.add('swap');
    await this._wait(this._dur(0.5));
    this.bits = bits.slice();
    this._renderCard();
    this.cardG.classList.remove('swap');
    await this._wait(this._dur(0.6));
  };
  /** 2. The card is pressed against the needles. Returns the needles that passed through. */
  JacquardMachine.prototype.press = async function () {
    var bits = this.bits;
    this.through = bits.map(function (b) { return !!b; });   // a needle can only pass where there is a hole
    this.state = 'pressed';
    this._placePrism(true);
    this._setHooks();
    await this._wait(this._dur(0.9));
    return { through: sum(this.through), blocked: this.W - sum(this.through) };
  };
  /** 3. The griffe rises: hooks still on the knives go up with their cords and warp threads. */
  JacquardMachine.prototype.lift = async function () {
    this.state = 'lifted';
    this._setHooks();
    await this._wait(this._dur(0.9));
    var lifted = [];
    this.cols.forEach(function (col, c) { if (col.lift.classList.contains('up')) lifted.push(c); });
    return lifted;
  };
  /** 4. The shuttle carries the weft through the open shed. Returns the direction (0 = left→right). */
  JacquardMachine.prototype.throwShuttle = async function () {
    var dir = this.side;
    this._weftHide();
    this.state = 'thrown';
    this.side = 1 - this.side;
    this.shuttle.classList.add('fly');
    this.weft.classList.add('fly');
    this._placeShuttle();
    this.weft.style.transform = 'scaleX(1)';
    await this._wait(this._dur(1.4));
    this.shuttle.classList.remove('fly');
    this.weft.classList.remove('fly');
    return dir;
  };
  /** 5. The reed beats the weft against the cloth: a new row is woven. Returns the row. */
  JacquardMachine.prototype.beat = async function () {
    var self = this;
    var row = this.cols.map(function (col) { return col.lift.classList.contains('up') ? 1 : 0; });
    this.reed.style.transform = 'translateY(' + (Y.fell - Y.shed - 30) + 'px)';
    this.weft.style.transform = 'translateY(' + (Y.fell + 6 - Y.shed) + 'px) scaleX(1)';
    await this._wait(this._dur(0.7));
    this.cloth.push(row);
    this._renderFell();
    this._renderCloth();
    this._snap([this.weft], function () {
      self.weft.style.transformOrigin = self.side ? 'right center' : 'left center';
      self.weft.style.transform = 'scaleX(0)';
    });
    this.reed.style.transform = '';
    await this._wait(this._dur(0.5));
    return row;
  };
  /** 6. The griffe goes down, hooks drop, the shed closes, the prism moves back. */
  JacquardMachine.prototype.release = async function () {
    this.state = 'rest';
    this.through = [];
    this._placePrism(false);
    this._setHooks();
    await this._wait(this._dur(0.8));
  };

  /** Stopped in the middle of a cycle: everything back to rest, the half-made row is pulled out. */
  JacquardMachine.prototype.abort = function () {
    var self = this;
    var nodes = [this.cardG, this.griffe, this.prism, this.shuttle, this.weft, this.reed];
    this.cols.forEach(function (c) { nodes.push(c.needle, c.lift); });
    this._snap(nodes, function () {
      self.state = 'rest';
      self.through = [];
      self.cardG.classList.remove('swap');
      self.shuttle.classList.remove('fly');
      self.weft.classList.remove('fly');
      self.reed.style.transform = '';
      self._placePrism(false);
      self._setHooks();
      self._placeShuttle();
      self.weft.style.transformOrigin = self.side ? 'right center' : 'left center';
      self.weft.style.transform = 'scaleX(0)';
    });
  };

  window.JacquardMachine = JacquardMachine;
})();
