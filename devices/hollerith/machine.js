/*
 * Hollerith tabulator (US census 1890): drawing (SVG) and mechanics.
 *   - a census card with 16 punch positions in 5 fields (one hole per field);
 *   - the press: when it closes, spring-loaded pins pass through the holes into
 *     mercury cups and close electric circuits; a pin with no hole is stopped by the card;
 *   - every closed circuit advances its dial counter by one (16 dials);
 *   - an AND relay: the combination counter moves only when two chosen circuits are closed together;
 *   - a bell rings when the card was read, and the lid of one compartment of the
 *     sorting box (chosen field) opens: the operator drops the card in.
 * Shared data model (fields and categories) is exported as window.HO.
 */
(function () {
  'use strict';
  var el = UI.svgEl;

  /* ------------------------------------------------------------ data model */
  var FIELDS = [2, 5, 3, 4, 2];           // sex, age group, marital status, region, literacy
  var OFF = [0, 2, 7, 10, 14];            // first category of each field
  var NCAT = 16;
  var AND = 16;                           // index of the combination dial
  function catOf(f, v) { return OFF[f] + v; }
  function fieldOf(c) { for (var f = FIELDS.length - 1; f >= 0; f--) if (c >= OFF[f]) return f; return 0; }
  function holes(card) { return card.v.map(function (v, f) { return catOf(f, v); }); }
  function hasHole(card, c) { var f = fieldOf(c); return card.v[f] === c - OFF[f]; }
  window.HO = { FIELDS: FIELDS, OFF: OFF, NCAT: NCAT, catOf: catOf, fieldOf: fieldOf, holes: holes, hasHole: hasHole };

  /* ------------------------------------------------------------ geometry */
  var CARD = { x: 310, y: 362, w: 620, h: 200 }, HEAD = 26, ROWH = 34, COLW = 33, ML = 78;
  var DY = 86, DR = 27;
  var BOX = { x: 960, y: 352, w: 270, h: 360 };
  var HOP = { x: 34, y: 432, s: 0.38 };
  var BELL = [118, 300];
  var RELAY = { x: 1122, y: 228, w: 100, h: 48 };

  function posX(c) { return CARD.x + ML + COLW * c + COLW / 2; }
  function posY(c) { return CARD.y + HEAD + ROWH * fieldOf(c) + ROWH / 2; }
  function dialX(c) { return c < NCAT ? 64 + 68 * c : 1172; }

  function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }
  function snapNoAnim(node, fn) {
    node.style.transition = 'none';
    fn();
    node.getBoundingClientRect();
    node.style.transition = '';
  }

  function HollerithMachine(host) {
    this.counts = zeros(NCAT);
    this.andCount = 0;
    this.andPair = [8, 4];                // married AND age 30–44
    this.sortField = 3;                   // region
    this.comp = zeros(FIELDS[3]);
    this.hopper = 0;
    this.card = null;
    this.speed = 450;
    this.locked = false;
    this.handlers = {};
    this._build(host);
    this._renderAll();
  }
  HollerithMachine.AND = AND;

  HollerithMachine.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  HollerithMachine.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  HollerithMachine.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 1240 720', class: 'stage-svg ho-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'ho-wood', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#7a4622' }, g1);
    el('stop', { offset: 1, 'stop-color': '#4a2610' }, g1);
    var g2 = el('linearGradient', { id: 'ho-brass', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#f3d98f' }, g2);
    el('stop', { offset: 1, 'stop-color': '#b48a36' }, g2);
    var g3 = el('radialGradient', { id: 'ho-face', cx: .45, cy: .4, r: .7 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff7d2' }, g3);
    el('stop', { offset: 1, 'stop-color': '#e6cf7a' }, g3);
    var gl = el('filter', { id: 'ho-glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feGaussianBlur', { stdDeviation: 3, result: 'b' }, gl);
    var mg = el('feMerge', null, gl);
    el('feMergeNode', { in: 'b' }, mg);
    el('feMergeNode', { in: 'SourceGraphic' }, mg);

    /* ---- panel of dial counters */
    el('rect', { x: 12, y: 4, width: 1216, height: 178, rx: 10, class: 'ho-panel' }, svg);
    this.groupText = [];
    for (var f = 0; f < FIELDS.length; f++) {
      var a = dialX(OFF[f]) - DR, b = dialX(OFF[f] + FIELDS[f] - 1) + DR;
      el('path', { d: 'M' + a + ' 40 L' + a + ' 34 L' + b + ' 34 L' + b + ' 40', class: 'ho-bracket' }, svg);
      this.groupText.push(el('text', { x: (a + b) / 2, y: 27, class: 'ho-group', 'text-anchor': 'middle' }, svg));
    }
    var aa = dialX(AND) - 44, ab = dialX(AND) + 44;
    el('path', { d: 'M' + aa + ' 40 L' + aa + ' 34 L' + ab + ' 34 L' + ab + ' 40', class: 'ho-bracket' }, svg);
    this.andGroupText = el('text', { x: dialX(AND), y: 27, class: 'ho-group and', 'text-anchor': 'middle' }, svg);
    this.dials = [];
    for (var c = 0; c <= NCAT; c++) this._buildDial(svg, c);

    /* ---- wires from the press to the dials */
    this.wires = [];
    for (var w = 0; w < NCAT; w++) {
      var dx = dialX(w), px = posX(w);
      this.wires.push(el('path', { d: 'M' + dx + ' 182 L' + dx + ' 204 L' + px + ' 300 L' + px + ' 350', class: 'ho-wire' }, svg));
    }

    /* ---- AND relay */
    this.andInA = el('path', { class: 'ho-wire and' }, svg);
    this.andInB = el('path', { class: 'ho-wire and' }, svg);
    this.andDotA = el('circle', { r: 4, class: 'ho-dot' }, svg);
    this.andDotB = el('circle', { r: 4, class: 'ho-dot' }, svg);
    this.andOut = el('path', { d: 'M' + dialX(AND) + ' 182 L' + dialX(AND) + ' ' + RELAY.y, class: 'ho-wire and' }, svg);
    this.relay = el('g', { class: 'ho-relay' }, svg);
    el('rect', { x: RELAY.x, y: RELAY.y, width: RELAY.w, height: RELAY.h, rx: 8 }, this.relay);
    this.relayText = el('text', { x: RELAY.x + RELAY.w / 2, y: RELAY.y + 20, 'text-anchor': 'middle', class: 'ho-relay-t' }, this.relay);
    this.relaySub = el('text', { x: RELAY.x + RELAY.w / 2, y: RELAY.y + 38, 'text-anchor': 'middle', class: 'ho-relay-s' }, this.relay);

    /* ---- bell */
    this.bell = el('g', { class: 'ho-bell' }, svg);
    var bx = BELL[0], by = BELL[1];
    el('path', { d: 'M' + (bx - 26) + ' ' + (by + 22) + ' Q' + (bx - 24) + ' ' + (by - 26) + ' ' + bx + ' ' + (by - 28) +
      ' Q' + (bx + 24) + ' ' + (by - 26) + ' ' + (bx + 26) + ' ' + (by + 22) + ' Z', class: 'ho-bell-body' }, this.bell);
    el('circle', { cx: bx, cy: by + 26, r: 6, class: 'ho-bell-body' }, this.bell);
    el('rect', { x: bx - 4, y: by - 36, width: 8, height: 9, class: 'ho-bell-body' }, this.bell);
    this.ding = el('text', { x: bx + 34, y: by - 18, class: 'ho-ding' }, svg);
    this.bellText = el('text', { x: bx, y: by + 52, class: 'ho-label', 'text-anchor': 'middle' }, svg);

    /* ---- hopper (cards waiting) */
    this.hopTitle = el('text', { x: HOP.x + 118, y: HOP.y - 16, class: 'ho-label', 'text-anchor': 'middle' }, svg);
    this.hopStack = el('g', null, svg);
    for (var s = 4; s >= 0; s--) {
      el('rect', { x: HOP.x + s * 4, y: HOP.y + s * 5, width: CARD.w * HOP.s, height: CARD.h * HOP.s, rx: 3, class: 'ho-stack' }, this.hopStack);
    }
    this.hopCount = el('text', { x: HOP.x + 118, y: HOP.y + 128, class: 'ho-label big', 'text-anchor': 'middle' }, svg);

    /* ---- press */
    el('rect', { x: CARD.x - 16, y: CARD.y - 14, width: CARD.w + 32, height: CARD.h + 30, rx: 10, class: 'ho-bed' }, svg);
    this.cups = el('g', { class: 'ho-cups' }, svg);
    for (var q = 0; q < NCAT; q++) el('circle', { cx: posX(q), cy: posY(q) + 6, r: 9, class: 'ho-cup' }, this.cups);
    this.pressText = el('text', { x: CARD.x + CARD.w / 2, y: CARD.y + CARD.h + 40, class: 'ho-label dark', 'text-anchor': 'middle' }, svg);

    /* ---- the card (moves: hopper -> press -> sorting box) */
    this._buildCard(svg);

    /* ---- press lid with the pins */
    this.lid = el('g', { class: 'ho-lid' }, svg);
    el('rect', { x: CARD.x - 6, y: CARD.y - 6, width: CARD.w + 12, height: CARD.h + 12, rx: 8, class: 'ho-lid-frame' }, this.lid);
    el('rect', { x: CARD.x + CARD.w / 2 - 70, y: CARD.y - 20, width: 140, height: 16, rx: 7, class: 'ho-lid-handle' }, this.lid);
    this.pins = [];
    for (var p = 0; p < NCAT; p++) this.pins.push(el('circle', { cx: posX(p), cy: posY(p) + 6, r: 5, class: 'ho-pin' }, this.lid));

    /* ---- read button */
    var bt = el('g', { class: 'ho-btn' }, svg);
    el('rect', { x: CARD.x + CARD.w / 2 - 120, y: 630, width: 240, height: 44, rx: 12 }, bt);
    this.btnText = el('text', { x: CARD.x + CARD.w / 2, y: 659, 'text-anchor': 'middle' }, bt);
    this.btnTitle = el('title', null, bt);
    bt.addEventListener('click', function () { if (!self.locked) self._emit('user', 'read'); });
    this.btnRead = bt;

    /* ---- sorting box */
    el('rect', { x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h, rx: 10, class: 'ho-box' }, svg);
    this.boxTitle = el('text', { x: BOX.x + BOX.w / 2, y: BOX.y + 24, class: 'ho-label', 'text-anchor': 'middle' }, svg);
    this.compG = el('g', null, svg);
    this._buildComps();

    // the moving card is drawn on top of everything below the lid
    svg.insertBefore(this.cardG, this.lid);
    host.appendChild(svg);
  };

  HollerithMachine.prototype._buildDial = function (svg, c) {
    var x = dialX(c);
    var g = el('g', { class: 'ho-dialg' + (c === AND ? ' and' : '') }, svg);
    var face = el('circle', { cx: x, cy: DY, r: DR, class: 'ho-dial' }, g);
    for (var k = 0; k < 20; k++) {
      var ang = k * 18 * Math.PI / 180, r1 = k % 2 ? DR - 4 : DR - 7;
      el('line', { x1: x + Math.sin(ang) * r1, y1: DY - Math.cos(ang) * r1, x2: x + Math.sin(ang) * (DR - 1), y2: DY - Math.cos(ang) * (DR - 1), class: 'ho-tick' }, g);
    }
    var small = el('line', { x1: x, y1: DY, x2: x, y2: DY - 13, class: 'ho-hand small' }, g);
    var big = el('line', { x1: x, y1: DY + 4, x2: x, y2: DY - DR + 5, class: 'ho-hand' }, g);
    [small, big].forEach(function (h) { h.style.transformOrigin = x + 'px ' + DY + 'px'; });
    el('circle', { cx: x, cy: DY, r: 3, class: 'ho-hub' }, g);
    el('rect', { x: x - 22, y: DY + DR + 4, width: 44, height: 22, rx: 4, class: 'ho-num-bg' }, g);
    var num = el('text', { x: x, y: DY + DR + 21, class: 'ho-num', 'text-anchor': 'middle' }, g);
    var label = el('text', { x: x, y: DY + DR + 42, class: 'ho-dlabel', 'text-anchor': 'middle' }, g);
    var label2 = c === AND ? el('text', { x: x, y: DY + DR + 56, class: 'ho-dlabel', 'text-anchor': 'middle' }, g) : null;
    var title = el('title', null, g);
    this.dials.push({ g: g, face: face, big: big, small: small, num: num, label: label, label2: label2, title: title });
  };

  HollerithMachine.prototype._buildCard = function (svg) {
    var g = el('g', { class: 'ho-card hidden' });
    g.style.transformOrigin = CARD.x + 'px ' + CARD.y + 'px';
    this.cardG = g;
    var x = CARD.x, y = CARD.y, w = CARD.w, h = CARD.h;
    el('path', { d: 'M' + (x + 22) + ' ' + y + ' L' + (x + w) + ' ' + y + ' L' + (x + w) + ' ' + (y + h) + ' L' + x + ' ' + (y + h) + ' L' + x + ' ' + (y + 22) + ' Z', class: 'ho-card-body' }, g);
    this.cardTitle = el('text', { x: x + w / 2, y: y + 17, class: 'ho-card-title', 'text-anchor': 'middle' }, g);
    this.cardFieldText = [];
    for (var f = 0; f < FIELDS.length; f++) {
      var ry = y + HEAD + ROWH * f;
      el('line', { x1: x + 6, y1: ry, x2: x + w - 6, y2: ry, class: 'ho-card-line' }, g);
      this.cardFieldText.push(el('text', { x: x + 8, y: ry + ROWH / 2 + 5, class: 'ho-card-field' }, g));
    }
    this.posLabel = [];
    this.holeEls = [];
    for (var c = 0; c < NCAT; c++) {
      var cx = posX(c), cy = posY(c);
      el('rect', { x: cx - COLW / 2 + 1, y: cy - ROWH / 2 + 2, width: COLW - 2, height: ROWH - 4, rx: 3, class: 'ho-cell' }, g);
      this.posLabel.push(el('text', { x: cx, y: cy - 5, class: 'ho-pos', 'text-anchor': 'middle' }, g));
      el('circle', { cx: cx, cy: cy + 6, r: 7, class: 'ho-spot' }, g);
      this.holeEls.push(el('circle', { cx: cx, cy: cy + 6, r: 8, class: 'ho-hole' }, g));
    }
  };

  HollerithMachine.prototype._buildComps = function () {
    var self = this;
    this.compG.innerHTML = '';
    var n = FIELDS[this.sortField];
    var top = BOX.y + 36, H = BOX.h - 44, ch = H / n;
    this.comps = [];
    for (var k = 0; k < n; k++) {
      var y = top + k * ch;
      var g = el('g', { class: 'ho-comp' }, this.compG);
      el('rect', { x: BOX.x + 10, y: y + 6, width: BOX.w - 20, height: ch - 10, rx: 5, class: 'ho-comp-body' }, g);
      var lid = el('rect', { x: BOX.x + 10, y: y, width: BOX.w - 20, height: 8, rx: 3, class: 'ho-comp-lid' }, g);
      var stack = el('g', null, g);
      var label = el('text', { x: BOX.x + 22, y: y + Math.min(ch / 2 + 8, 34), class: 'ho-comp-label' }, g);
      var num = el('text', { x: BOX.x + BOX.w - 22, y: y + Math.min(ch / 2 + 10, 36), class: 'ho-comp-num', 'text-anchor': 'end' }, g);
      self.comps.push({ g: g, lid: lid, stack: stack, label: label, num: num, y: y, h: ch });
    }
  };

  /* ------------------------------------------------------------ labels */
  HollerithMachine.prototype.setLabels = function (t) {
    var self = this;
    this._t = t;
    for (var f = 0; f < FIELDS.length; f++) {
      this.groupText[f].textContent = t('ho.f.' + f);
      this.cardFieldText[f].textContent = t('ho.fc.' + f);
    }
    this.andGroupText.textContent = t('ho.svg.and');
    for (var c = 0; c < NCAT; c++) {
      this.dials[c].label.textContent = t('ho.cs.' + c);
      this.dials[c].title.textContent = t('ho.svg.dialTitle', { cat: t('ho.c.' + c) });
      this.posLabel[c].textContent = t('ho.cp.' + c);
    }
    var ad = this.dials[AND];
    ad.label.textContent = t('ho.cs.' + this.andPair[0]);
    ad.label2.textContent = '& ' + t('ho.cs.' + this.andPair[1]);
    ad.title.textContent = t('ho.svg.andTitle', { a: t('ho.c.' + this.andPair[0]), b: t('ho.c.' + this.andPair[1]) });
    this.relayText.textContent = t('ho.svg.relay');
    this.relaySub.textContent = t('ho.svg.relaySub');
    this.bellText.textContent = t('ho.svg.bell');
    this.ding.textContent = t('ho.svg.ding');
    this.hopTitle.textContent = t('ho.svg.hopper');
    this.pressText.textContent = t('ho.svg.press');
    this.btnText.textContent = t('ho.svg.read');
    this.btnTitle.textContent = t('btn.read');
    this.boxTitle.textContent = t('ho.svg.box', { f: t('ho.f.' + this.sortField) });
    this.comps.forEach(function (cp, k) { cp.label.textContent = t('ho.cs.' + catOf(self.sortField, k)); });
    this._renderCardTitle();
    this._renderHopper();
  };
  HollerithMachine.prototype._renderCardTitle = function () {
    if (!this._t) return;
    this.cardTitle.textContent = this._t('ho.svg.cardTitle', { n: this.card ? this.card.id : '' });
  };

  /* ------------------------------------------------------------ rendering */
  HollerithMachine.prototype._renderDial = function (c) {
    var d = this.dials[c], v = c === AND ? this.andCount : this.counts[c];
    d.big.style.transform = 'rotate(' + (v * 3.6) + 'deg)';
    d.small.style.transform = 'rotate(' + (v * 0.36) + 'deg)';
    d.num.textContent = v;
  };
  HollerithMachine.prototype._renderDials = function (snap) {
    for (var c = 0; c <= NCAT; c++) {
      if (snap) {
        var d = this.dials[c];
        d.big.style.transition = d.small.style.transition = 'none';
        this._renderDial(c);
        d.big.getBoundingClientRect();
        d.big.style.transition = d.small.style.transition = '';
      } else this._renderDial(c);
    }
  };
  HollerithMachine.prototype._renderComps = function () {
    var self = this;
    this.comps.forEach(function (cp, k) {
      var n = self.comp[k] || 0;
      cp.num.textContent = n;
      cp.stack.innerHTML = '';
      var m = Math.min(n, 12);
      for (var i = 0; i < m; i++) {
        el('rect', { x: BOX.x + 120 + i * 0, y: cp.y + cp.h - 10 - (i + 1) * 3, width: 70, height: 2.4, class: 'ho-comp-card' }, cp.stack);
      }
    });
  };
  HollerithMachine.prototype._renderHopper = function () {
    this.hopStack.style.display = this.hopper ? '' : 'none';
    if (this._t) this.hopCount.textContent = this._t('ho.svg.hopCount', { n: this.hopper });
  };
  HollerithMachine.prototype._renderCard = function () {
    var card = this.card;
    for (var c = 0; c < NCAT; c++) this.holeEls[c].classList.toggle('on', !!card && hasHole(card, c));
    this._renderCardTitle();
  };
  HollerithMachine.prototype._renderAnd = function () {
    var a = this.andPair[0], b = this.andPair[1];
    var ya = 316, yb = 330;
    var xa = RELAY.x + 22, xb = RELAY.x + RELAY.w - 22;
    this.andInA.setAttribute('d', 'M' + posX(a) + ' ' + ya + ' L' + xa + ' ' + ya + ' L' + xa + ' ' + (RELAY.y + RELAY.h));
    this.andInB.setAttribute('d', 'M' + posX(b) + ' ' + yb + ' L' + xb + ' ' + yb + ' L' + xb + ' ' + (RELAY.y + RELAY.h));
    this.andDotA.setAttribute('cx', posX(a)); this.andDotA.setAttribute('cy', ya);
    this.andDotB.setAttribute('cx', posX(b)); this.andDotB.setAttribute('cy', yb);
  };
  HollerithMachine.prototype._renderAll = function () {
    this._renderDials(true);
    this._renderComps();
    this._renderHopper();
    this._renderCard();
    this._renderAnd();
  };

  /* ------------------------------------------------------------ settings */
  HollerithMachine.prototype._dur = function (mult) { return this.speed ? Math.round(this.speed * (mult || 1)) : 0; };
  HollerithMachine.prototype._wait = function (ms) { return ms ? UI.sleep(ms) : Promise.resolve(); };
  HollerithMachine.prototype.setSpeed = function (ms) {
    this.speed = ms;
    this.svg.style.setProperty('--ho-dur', this._dur(0.6) + 'ms');
    this.svg.style.setProperty('--ho-move', this._dur(1.1) + 'ms');
  };
  HollerithMachine.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };
  HollerithMachine.prototype.setHopper = function (n) { this.hopper = n; this._renderHopper(); };
  HollerithMachine.prototype.setSortField = function (f) {
    this.sortField = f;
    this.comp = zeros(FIELDS[f]);
    this._buildComps();
    this._renderComps();
    if (this._t) this.setLabels(this._t);
  };
  HollerithMachine.prototype.setAndPair = function (a, b) {
    this.andPair = [a, b];
    this._renderAnd();
    if (this._t) this.setLabels(this._t);
  };

  /** Zero all dials and empty the sorting box. */
  HollerithMachine.prototype.resetCounters = function () {
    this.counts = zeros(NCAT);
    this.andCount = 0;
    this.comp = zeros(FIELDS[this.sortField]);
    this._lightsOff();
    this._renderDials(!this.speed);
    this._renderComps();
    this._emit('change');
    return this._wait(this._dur(0.8));
  };
  HollerithMachine.prototype.emptyBox = function () {
    this.comp = zeros(FIELDS[this.sortField]);
    this._renderComps();
  };

  /* ------------------------------------------------------------ one card */
  HollerithMachine.prototype._cardTo = function (where) {
    var tr = '';
    if (where === 'hopper') {
      tr = 'translate(' + (HOP.x + 16 - CARD.x) + 'px,' + (HOP.y + 20 - CARD.y) + 'px) scale(' + HOP.s + ')';
    } else if (typeof where === 'number') {
      var cp = this.comps[where];
      tr = 'translate(' + (BOX.x + 112 - CARD.x) + 'px,' + (cp.y + cp.h / 2 - 22 - CARD.y) + 'px) scale(0.22)';
    }
    this.cardG.style.transform = tr;
  };

  /** Take the card from the hopper and put it into the press. */
  HollerithMachine.prototype.feed = async function (card) {
    var self = this;
    this.card = card;
    this._lightsOff();
    this.lid.classList.remove('closed');
    snapNoAnim(this.cardG, function () {
      self._renderCard();
      self._cardTo('hopper');
      self.cardG.classList.remove('hidden');
    });
    this._cardTo('press');
    await this._wait(this._dur(1.2));
  };

  /** Close the press: pins pass through the holes into the mercury cups. */
  HollerithMachine.prototype.closePress = async function () {
    var card = this.card;
    this.lid.classList.add('closed');
    await this._wait(this._dur(0.6));
    var closed = [];
    for (var c = 0; c < NCAT; c++) {
      var on = hasHole(card, c);
      if (on) closed.push(c);
      this.pins[c].classList.toggle('through', on);
      this.pins[c].classList.toggle('blocked', !on);
      this.holeEls[c].classList.toggle('live', on);
      this.wires[c].classList.toggle('live', on);
    }
    var ina = hasHole(card, this.andPair[0]), inb = hasHole(card, this.andPair[1]);
    this.andInA.classList.toggle('live', ina);
    this.andDotA.classList.toggle('live', ina);
    this.andInB.classList.toggle('live', inb);
    this.andDotB.classList.toggle('live', inb);
    var both = ina && inb;
    this.relay.classList.toggle('live', both);
    this.andOut.classList.toggle('live', both);
    await this._wait(this._dur(0.5));
    return { closed: closed, and: both };
  };

  /** Every closed circuit pulls its electromagnet: the dial moves one division. */
  HollerithMachine.prototype.count = async function (res) {
    var self = this;
    res.closed.forEach(function (c) { self.counts[c]++; self._renderDial(c); self._flash(self.dials[c].g); });
    if (res.and) { this.andCount++; this._renderDial(AND); this._flash(this.dials[AND].g); }
    this._emit('change');
    await this._wait(this._dur(0.7));
  };

  /** The bell rings, the lid of one compartment opens, the card drops in. Returns the compartment. */
  HollerithMachine.prototype.sortCard = async function () {
    var k = this.card.v[this.sortField];
    var cp = this.comps[k];
    this._flash(this.bell, 'ring', this._dur(1.2));
    this._flash(this.ding, 'show', this._dur(1.2));
    cp.lid.classList.add('open');
    cp.g.classList.add('target');
    this._lightsOff();
    this.lid.classList.remove('closed');
    await this._wait(this._dur(0.6));
    this._cardTo(k);
    await this._wait(this._dur(1.2));
    this.comp[k]++;
    this._renderComps();
    var self = this;
    snapNoAnim(this.cardG, function () { self.cardG.classList.add('hidden'); });
    cp.lid.classList.remove('open');
    cp.g.classList.remove('target');
    this._emit('change');
    await this._wait(this._dur(0.3));
    return k;
  };

  /** Stopped in the middle of a card: the operator takes it out. */
  HollerithMachine.prototype.abort = function () {
    var self = this;
    this._lightsOff();
    this.lid.classList.remove('closed');
    snapNoAnim(this.cardG, function () { self.cardG.classList.add('hidden'); });
    this.comps.forEach(function (cp) { cp.lid.classList.remove('open'); cp.g.classList.remove('target'); });
  };

  HollerithMachine.prototype._lightsOff = function () {
    for (var c = 0; c < NCAT; c++) {
      this.pins[c].classList.remove('through', 'blocked');
      this.holeEls[c].classList.remove('live');
      this.wires[c].classList.remove('live');
    }
    [this.andInA, this.andInB, this.andDotA, this.andDotB, this.relay, this.andOut].forEach(function (n) { n.classList.remove('live'); });
  };
  HollerithMachine.prototype._flash = function (node, cls, ms) {
    cls = cls || 'tick';
    ms = ms || this._dur(0.8);
    if (!this.speed || !ms) return;
    node.classList.remove(cls);
    node.getBoundingClientRect();
    node.classList.add(cls);
    setTimeout(function () { node.classList.remove(cls); }, ms);
  };

  window.HollerithMachine = HollerithMachine;
})();
