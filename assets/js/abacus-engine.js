/*
 * BeadAbacus: a generic bead abacus (Chinese suanpan, Roman hand abacus, ...).
 *
 * A column has one or more slots; every slot holds n beads that slide along it.
 * A bead "counts" when pushed toward the slot's counting end (`toward`: 'top' | 'bottom').
 * Each counted bead is worth slot.value ticks; the abacus value is the sum.
 *
 * Decimal columns (`digit: k`) have an 'upper' slot (each bead = 5) and a 'lower' slot
 * (each bead = 1); the digit API (u, l, moveU, moveL) is used by the arithmetic procedures.
 *
 * Styles: 'suanpan' (wooden frame, rods, beam, biconical beads) and 'roman' (bronze plate, slots, round beads).
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var sleep = UI.sleep;

  function BeadAbacus(host, cfg) {
    this.cfg = cfg;
    this.style = cfg.style;
    this.columns = cfg.columns;
    this.stepMs = 300;
    this.locked = false;
    this._listeners = {};
    this.counts = this.columns.map(function (c) { return c.slots.map(function () { return 0; }); });
    this.digitCol = {};
    var self = this;
    this.columns.forEach(function (c, ci) { if (c.digit != null) self.digitCol[c.digit] = ci; });
    this.digits = Object.keys(this.digitCol).length;
    this._build(host);
  }

  BeadAbacus.prototype.on = function (evt, f) { (this._listeners[evt] = this._listeners[evt] || []).push(f); };
  BeadAbacus.prototype._emit = function (evt) {
    var a = Array.prototype.slice.call(arguments, 1);
    (this._listeners[evt] || []).forEach(function (f) { f.apply(null, a); });
  };

  /* ------------------------------------------------------------ drawing */
  BeadAbacus.prototype._build = function (host) {
    var self = this, cfg = this.cfg;
    var svg = el('svg', { viewBox: '0 0 ' + cfg.width + ' ' + cfg.height, class: 'stage-svg abacus-svg ' + this.style, role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    cfg.drawBackground(svg, defs);

    this.colHighlights = [];
    this.beads = [];
    this.columns.forEach(function (col, ci) {
      var hl = el('rect', { x: col.x - cfg.colWidth / 2, y: cfg.highlightY0, width: cfg.colWidth, height: cfg.highlightY1 - cfg.highlightY0, rx: 10, class: 'ab-col-hl' }, svg);
      self.colHighlights.push(hl);
      self.beads.push(col.slots.map(function (slot, si) {
        cfg.drawSlot(svg, col, slot);
        var arr = [];
        for (var k = 0; k < slot.n; k++) {
          var g = el('g', { class: 'ab-bead' }, svg);
          cfg.drawBead(g, defs);
          (function (k2) {
            g.addEventListener('click', function () { if (!self.locked) self._emit('userBead', ci, si, k2); });
          })(k);
          arr.push(g);
        }
        return arr;
      }));
    });
    cfg.drawForeground(svg, defs, this);
    this.columns.forEach(function (c, ci) { c.slots.forEach(function (s, si) { self._place(ci, si, false); }); });
    host.appendChild(svg);
  };

  /** y-centre of bead k in a slot holding `count` counted beads. Bead 0 is nearest the counting end. */
  BeadAbacus.prototype._beadY = function (slot, k, count) {
    var h = this.cfg.beadPitch;
    if (slot.toward === 'bottom') {
      return k < count ? slot.y1 - h / 2 - k * h : slot.y0 + h / 2 + (slot.n - 1 - k) * h;
    }
    return k < count ? slot.y0 + h / 2 + k * h : slot.y1 - h / 2 - (slot.n - 1 - k) * h;
  };

  BeadAbacus.prototype._place = function (ci, si, animate) {
    var col = this.columns[ci], slot = col.slots[si], count = this.counts[ci][si];
    var ms = this.stepMs, self = this;
    this.beads[ci][si].forEach(function (g, k) {
      g.style.transition = animate && ms ? 'transform ' + Math.round(ms * 0.85) + 'ms ease-in-out' : 'none';
      g.style.transform = 'translate(' + col.x + 'px,' + self._beadY(slot, k, count) + 'px)';
    });
  };

  /* ------------------------------------------------------------ state */
  BeadAbacus.prototype.setSpeed = function (ms) { this.stepMs = ms; };
  BeadAbacus.prototype.setLocked = function (on) { this.locked = on; this.svg.classList.toggle('locked', on); };

  BeadAbacus.prototype.count = function (ci, si) { return this.counts[ci][si]; };

  /** Set a slot's count; returns a promise that resolves when the beads have moved. */
  BeadAbacus.prototype.setCount = function (ci, si, c, animate) {
    if (this.counts[ci][si] === c) return Promise.resolve();
    this.counts[ci][si] = c;
    this._place(ci, si, animate !== false);
    this._emit('change');
    return animate !== false && this.stepMs ? sleep(this.stepMs) : Promise.resolve();
  };

  /** New count after the user touches bead k: it moves with every bead between it and the far end. */
  BeadAbacus.prototype.countAfterTouch = function (ci, si, k) {
    return k < this.counts[ci][si] ? k : k + 1;
  };

  BeadAbacus.prototype.columnTicks = function (ci) {
    var col = this.columns[ci], self = this;
    return col.slots.reduce(function (s, slot, si) { return s + self.counts[ci][si] * slot.value; }, 0);
  };
  BeadAbacus.prototype.totalTicks = function () {
    var s = 0;
    for (var ci = 0; ci < this.columns.length; ci++) s += this.columnTicks(ci);
    return s;
  };

  BeadAbacus.prototype.clear = function (animate) {
    for (var ci = 0; ci < this.columns.length; ci++) {
      for (var si = 0; si < this.columns[ci].slots.length; si++) {
        this.counts[ci][si] = 0;
        this._place(ci, si, !!animate);
      }
    }
    this._emit('change');
    return animate && this.stepMs ? sleep(this.stepMs) : Promise.resolve();
  };

  BeadAbacus.prototype.highlight = function (ci) {
    this.colHighlights.forEach(function (h, i) { h.classList.toggle('on', i === ci); });
  };

  /* ------------------------------------------------------------ decimal digit API */
  BeadAbacus.prototype._slotIndex = function (ci, role) {
    var s = this.columns[ci].slots;
    for (var i = 0; i < s.length; i++) if (s[i].role === role) return i;
    return -1;
  };
  BeadAbacus.prototype.u = function (d) { var ci = this.digitCol[d]; return this.counts[ci][this._slotIndex(ci, 'upper')]; };
  BeadAbacus.prototype.l = function (d) { var ci = this.digitCol[d]; return this.counts[ci][this._slotIndex(ci, 'lower')]; };
  BeadAbacus.prototype.digitValue = function (d) { return 5 * this.u(d) + this.l(d); };
  BeadAbacus.prototype.moveU = function (d, c) { var ci = this.digitCol[d]; this.highlight(ci); return this.setCount(ci, this._slotIndex(ci, 'upper'), c, true); };
  BeadAbacus.prototype.moveL = function (d, c) { var ci = this.digitCol[d]; this.highlight(ci); return this.setCount(ci, this._slotIndex(ci, 'lower'), c, true); };
  /** Integer value of the decimal columns only. */
  BeadAbacus.prototype.integerValue = function () {
    var v = 0;
    for (var d = this.digits - 1; d >= 0; d--) v = v * 10 + this.digitValue(d);
    return v;
  };

  window.BeadAbacus = BeadAbacus;
})();
