/*
 * Slide rule (Mannheim layout with Rietz scales): drawing (SVG) and mechanics.
 *   - body (two stators) with scales K, A (top) and D, L (bottom);
 *   - the slide with scales B, CI, C moves left/right between the stators;
 *   - a glass cursor with a red hairline moves over everything.
 * All C/D-type scales have the same length L: position of x = L · log10(x).
 * A/B have two decades (x² against D), K three decades (x³ against D), L is linear (log10 of D).
 */
(function () {
  'use strict';
  var el = UI.svgEl;
  var VBW = 1500, VBH = 470;
  var X0 = 110, L = 1280;                 // left index x, scale length
  var BODY_L = 10, BODY_W = 1480;
  var CUR_MIN = X0 - 60, CUR_MAX = X0 + L + 60;
  var OFF_MIN = -L, OFF_MAX = L;
  var MIN_GAP = 4.6;                      // smallest tick spacing drawn (viewBox units)
  var STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
  var TICK_H = [24, 18, 13, 8];
  var EPS = 1e-6;

  /* part: where the scale lives; base: y of the edge the ticks grow from; dir: +1 down, −1 up */
  var SCALES = {
    K:  { part: 'top',   kind: 'log', dec: 3, base: 30,  dir: 1,  fx: 'x³', lab: 'small' },
    A:  { part: 'top',   kind: 'log', dec: 2, base: 150, dir: -1, fx: 'x²', lab: 'mid', pi: true },
    B:  { part: 'slide', kind: 'log', dec: 2, base: 152, dir: 1,  fx: 'x²', lab: 'mid', pi: true },
    CI: { part: 'slide', kind: 'inv', dec: 1, base: 206, dir: 1,  fx: '1/x', lab: 'big', line: true, red: true },
    C:  { part: 'slide', kind: 'log', dec: 1, base: 312, dir: -1, fx: 'x', lab: 'big', pi: true },
    D:  { part: 'bot',   kind: 'log', dec: 1, base: 314, dir: 1,  fx: 'x', lab: 'big', pi: true },
    L:  { part: 'bot',   kind: 'lin', dec: 1, base: 380, dir: 1,  fx: 'lg x', lab: 'mid', line: true }
  };
  var ORDER = ['K', 'A', 'B', 'CI', 'C', 'D', 'L'];

  function frac(s, v) {
    if (s.kind === 'lin') return v;
    if (s.kind === 'inv') return 1 - Math.log10(v);
    return Math.log10(v) / s.dec;
  }
  function valueAt(s, f) {
    if (s.kind === 'lin') return f;
    if (s.kind === 'inv') return Math.pow(10, 1 - f);
    return Math.pow(10, f * s.dec);
  }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function near(a, b) { return Math.abs(a - b) < 1e-6; }
  function isMult(x, q) { var k = x / q; return Math.abs(k - Math.round(k)) < 1e-6; }

  function SlideRule(host) {
    this.off = 0;            // slide offset (viewBox units)
    this.cx = X0;            // cursor hairline x
    this.speed = 450;
    this.locked = false;
    this.handlers = {};
    this.hl = [];
    this._build(host);
    this._apply();
  }
  SlideRule.X0 = X0;
  SlideRule.L = L;
  SlideRule.SCALES = SCALES;
  SlideRule.ORDER = ORDER;

  SlideRule.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  SlideRule.prototype._emit = function (ev) {
    var args = Array.prototype.slice.call(arguments, 1);
    (this.handlers[ev] || []).forEach(function (f) { f.apply(null, args); });
  };

  /* ------------------------------------------------------------ drawing */
  SlideRule.prototype._build = function (host) {
    var self = this;
    var svg = el('svg', { viewBox: '0 0 ' + VBW + ' ' + VBH, class: 'stage-svg sr-svg', role: 'img' });
    this.svg = svg;
    var defs = el('defs', null, svg);
    var g1 = el('linearGradient', { id: 'sr-cell', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fffef8' }, g1);
    el('stop', { offset: 1, 'stop-color': '#f1ead2' }, g1);
    var g2 = el('linearGradient', { id: 'sr-slidefill', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fbf8ec' }, g2);
    el('stop', { offset: 1, 'stop-color': '#fffef9' }, g2);
    var g3 = el('linearGradient', { id: 'sr-metal', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': '#5d5d5a' }, g3);
    el('stop', { offset: .5, 'stop-color': '#2b2b29' }, g3);
    el('stop', { offset: 1, 'stop-color': '#151514' }, g3);
    var g4 = el('linearGradient', { id: 'sr-glass', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#cfe3ef', 'stop-opacity': .38 }, g4);
    el('stop', { offset: .5, 'stop-color': '#eef7fb', 'stop-opacity': .12 }, g4);
    el('stop', { offset: 1, 'stop-color': '#cfe3ef', 'stop-opacity': .38 }, g4);

    // the groove (seen where the slide has moved away) and the two stators
    el('rect', { x: BODY_L + 4, y: 146, width: BODY_W - 8, height: 172, class: 'sr-groove' }, svg);
    var top = el('g', { class: 'sr-stator' }, svg);
    el('rect', { x: BODY_L, y: 30, width: BODY_W, height: 120, rx: 6, class: 'sr-body' }, top);
    var bot = el('g', { class: 'sr-stator' }, svg);
    el('rect', { x: BODY_L, y: 314, width: BODY_W, height: 126, rx: 6, class: 'sr-body' }, bot);
    [top, bot].forEach(function (g, i) {
      var y = i ? 314 : 30, h = i ? 126 : 120;
      el('rect', { x: BODY_L, y: y, width: 22, height: h, rx: 4, class: 'sr-cap' }, g);
      el('rect', { x: BODY_L + BODY_W - 22, y: y, width: 22, height: h, rx: 4, class: 'sr-cap' }, g);
    });

    // slide
    var slide = el('g', { class: 'sr-slide', tabindex: 0 }, svg);
    this.slideTitle = el('title', null, slide);
    el('rect', { x: BODY_L, y: 152, width: BODY_W, height: 160, rx: 3, class: 'sr-slide-body' }, slide);
    el('line', { x1: BODY_L + 2, y1: 153, x2: BODY_L + BODY_W - 2, y2: 153, class: 'sr-slide-edge' }, slide);
    this.slide = slide;

    this.parts = { top: top, bot: bot, slide: slide };
    this.letters = {};
    this.bands = {};
    this.fxText = {};
    this.lLabels = [];
    ORDER.forEach(function (k) { self._drawScale(k); });

    // cursor
    var cur = el('g', { class: 'sr-cursor', tabindex: 0 }, svg);
    this.curTitle = el('title', null, cur);
    el('rect', { x: -38, y: 26, width: 76, height: 418, class: 'sr-glass' }, cur);
    el('line', { x1: -38, y1: 26, x2: -38, y2: 444, class: 'sr-glass-edge' }, cur);
    el('line', { x1: 38, y1: 26, x2: 38, y2: 444, class: 'sr-glass-edge' }, cur);
    [4, 442].forEach(function (y) {
      el('rect', { x: -46, y: y, width: 92, height: 24, rx: 5, class: 'sr-cur-bar' }, cur);
      el('circle', { cx: -33, cy: y + 12, r: 4.5, class: 'sr-screw' }, cur);
      el('circle', { cx: 33, cy: y + 12, r: 4.5, class: 'sr-screw' }, cur);
    });
    el('line', { x1: 0, y1: 28, x2: 0, y2: 442, class: 'sr-hair' }, cur);
    this.cursor = cur;

    host.appendChild(svg);
    this._bindDrag(slide, function () { return self.off; }, function (v) { self._setOff(v); }, 'slide');
    this._bindDrag(cur, function () { return self.cx; }, function (v) { self._setCx(v); }, 'cursor');
  };

  SlideRule.prototype._drawScale = function (k) {
    var s = SCALES[k];
    var g = el('g', { class: 'sr-scale' + (s.red ? ' red' : '') }, this.parts[s.part]);
    var dir = s.dir, base = s.base;
    var bandY = dir > 0 ? base : base - 46;
    this.bands[k] = el('rect', { x: X0 - 70, y: bandY, width: L + 140, height: 46, rx: 4, class: 'sr-band' }, g);
    if (s.line) el('line', { x1: X0, y1: base, x2: X0 + L, y2: base, class: 'sr-base' }, g);

    var ticks = s.kind === 'lin' ? linTicks() : logTicks(s);
    var paths = ['', '', '', ''];
    ticks.forEach(function (tk) {
      var x = (X0 + L * frac(s, tk.v)).toFixed(2);
      paths[tk.lv] += 'M' + x + ' ' + base + 'v' + (dir * TICK_H[tk.lv]);
    });
    paths.forEach(function (d, lv) { if (d) el('path', { d: d, class: 'sr-tick lv' + lv }, g); });

    var self = this;
    function label(v, text, cls, h) {
      var x = X0 + L * frac(s, v);
      var y = dir > 0 ? base + h + (cls === 'big' ? 20 : cls === 'mid' ? 17 : cls === 'small' ? 16 : 13) : base - h - 4;
      var tx = el('text', { x: x.toFixed(2), y: y, class: 'sr-num ' + cls, 'text-anchor': 'middle' }, g);
      tx.textContent = text;
      return tx;
    }
    if (s.kind === 'lin') {
      for (var i = 0; i <= 10; i++) self.lLabels.push({ el: label(i / 10, '', 'mid', TICK_H[0]), i: i });
    } else {
      var Ld = L / s.dec;
      for (var d = 0; d < s.dec; d++) {
        var p = Math.pow(10, d);
        for (var m = 1; m <= 9; m++) {
          // on K the 9 next to "100" / "1000" has no room (real rules leave it out too)
          if (!(s.dec === 3 && d > 0 && m === 9)) label(m * p, m === 1 ? String(p) : String(m), s.lab, TICK_H[0]);
          // tenths of the first interval, where there is room (like on a real rule)
          if (m === 1 && Ld * Math.log10(2 / 1.9) >= 24) {
            for (var q = 1; q <= 9; q++) label(r3(1 + q / 10) * p, String(q), 'tiny', TICK_H[q === 5 ? 1 : 2]);
          }
        }
      }
      label(Math.pow(10, s.dec), String(Math.pow(10, s.dec)), s.lab, TICK_H[0]);
      if (s.pi) {
        var px = (X0 + L * frac(s, Math.PI)).toFixed(2);
        el('path', { d: 'M' + px + ' ' + base + 'v' + (dir * TICK_H[1]), class: 'sr-tick lv0 pi' }, g);
        var pl = label(Math.PI, 'π', 'pi', TICK_H[1]);
        pl.setAttribute('x', (+px + 3).toFixed(2));
        pl.setAttribute('text-anchor', 'start');
      }
    }
    // scale name on the left, formula on the right
    var ly = dir > 0 ? base + 26 : base - 12;
    if (k === 'CI') ly = base + 30;
    var name = el('text', { x: X0 - 52, y: ly, class: 'sr-letter', 'text-anchor': 'middle' }, g);
    name.textContent = k;
    this.letters[k] = name;
    var fx = el('text', { x: X0 + L + 30, y: ly, class: 'sr-fx' }, g);
    fx.textContent = s.fx;
    this.fxText[k] = fx;
  };

  function logTicks(s) {
    var out = [];
    var Ld = L / s.dec;
    for (var d = 0; d < s.dec; d++) {
      var p = Math.pow(10, d);
      for (var m = 1; m <= 9; m++) {
        var st = 0.5;
        for (var i = 0; i < STEPS.length; i++) {
          if (Ld * Math.log10((m + 1) / (m + 1 - STEPS[i])) >= MIN_GAP) { st = STEPS[i]; break; }
        }
        var n = Math.round(1 / st);
        for (var j = 0; j < n; j++) {
          var f = r3(j * st), lv;
          if (j === 0) lv = 0;
          else if (near(f, 0.5)) lv = 1;
          else if (st < 0.1) lv = isMult(f, 0.1) ? 2 : 3;
          else lv = 2;
          out.push({ v: r3(m + f) * p, lv: lv });
        }
      }
    }
    out.push({ v: Math.pow(10, s.dec), lv: 0 });
    return out;
  }
  function linTicks() {
    var out = [];
    for (var i = 0; i <= 200; i++) {
      var lv = i % 20 === 0 ? 0 : i % 10 === 0 ? 1 : i % 2 === 0 ? 2 : 3;
      out.push({ v: i / 200, lv: lv });
    }
    return out;
  }

  /** Language-dependent bits of the drawing. */
  SlideRule.prototype.setLabels = function (t) {
    this.slideTitle.textContent = t('sr.svg.slide');
    this.curTitle.textContent = t('sr.svg.cursor');
    this.svg.setAttribute('aria-label', t('sr.svg.aria'));
    this.fxText.L.textContent = t('sr.svg.lg');
    var sep = t('sr.dec');
    this.lLabels.forEach(function (o) {
      o.el.textContent = o.i === 0 ? '0' : o.i === 10 ? '1' : sep + o.i;
    });
  };

  /* ------------------------------------------------------------ drag and keyboard */
  SlideRule.prototype._svgX = function (e) {
    var pt = this.svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(this.svg.getScreenCTM().inverse()).x;
  };
  SlideRule.prototype._bindDrag = function (node, get, set, part) {
    var self = this, st = null, keyTimer = null;
    node.addEventListener('pointerdown', function (e) {
      if (self.locked || self._anim) return;
      e.preventDefault();
      e.stopPropagation();
      node.focus({ preventScroll: true });
      try { node.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      st = { x: self._svgX(e), v: get(), id: e.pointerId };
      node.classList.add('dragging');
    });
    node.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id) return;
      set(st.v + self._svgX(e) - st.x);
    });
    function end(e) {
      if (!st || e.pointerId !== st.id) return;
      var moved = Math.abs(get() - st.v) > 0.01;
      st = null;
      node.classList.remove('dragging');
      if (moved) self._emit('user', part);
    }
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);
    node.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      if (self.locked || self._anim) return;
      var step = e.shiftKey ? 10 : e.altKey ? 0.25 : 1;
      set(get() + (e.key === 'ArrowLeft' ? -step : step));
      clearTimeout(keyTimer);
      keyTimer = setTimeout(function () { self._emit('user', part); }, 700);
    });
  };

  /* ------------------------------------------------------------ state */
  SlideRule.prototype._setOff = function (v) {
    this.off = Math.max(OFF_MIN, Math.min(OFF_MAX, v));
    this._apply();
  };
  SlideRule.prototype._setCx = function (v) {
    this.cx = Math.max(CUR_MIN, Math.min(CUR_MAX, v));
    this._apply();
  };
  SlideRule.prototype._apply = function () {
    this.slide.setAttribute('transform', 'translate(' + this.off.toFixed(3) + ' 0)');
    this.cursor.setAttribute('transform', 'translate(' + this.cx.toFixed(3) + ' 0)');
    this._emit('change');
  };

  SlideRule.prototype.setSpeed = function (ms) { this.speed = ms; };
  SlideRule.prototype.setLocked = function (on) {
    this.locked = on;
    this.svg.classList.toggle('locked', on);
  };
  SlideRule.prototype.highlight = function (list) {
    var self = this;
    this.hl = list || [];
    ORDER.forEach(function (k) {
      var on = self.hl.indexOf(k) >= 0;
      self.bands[k].classList.toggle('on', on);
      self.letters[k].classList.toggle('on', on);
    });
  };

  /** Global x of value v on scale k (slide scales include the slide offset). */
  SlideRule.prototype.xOf = function (k, v) {
    var s = SCALES[k];
    return X0 + L * frac(s, v) + (s.part === 'slide' ? this.off : 0);
  };
  /** Raw value under the hairline on scale k, or null when the hairline is off that scale. */
  SlideRule.prototype.read = function (k) {
    var s = SCALES[k];
    var f = (this.cx - X0 - (s.part === 'slide' ? this.off : 0)) / L;
    if (f < -EPS || f > 1 + EPS) return null;
    f = Math.max(0, Math.min(1, f));
    return valueAt(s, f);
  };
  SlideRule.prototype.readAll = function () {
    var self = this, o = {};
    ORDER.forEach(function (k) { o[k] = self.read(k); });
    return o;
  };

  /**
   * What a person can read on scale k near value v: the value rounded to the resolution
   * of the graduation there (about 1/4–1/10 of the smallest interval).
   * Returns { v: number, dec: decimals to show }.
   */
  SlideRule.quant = function (k, v) {
    if (k === 'L') return { v: Math.round(v * 1000) / 1000, dec: 3 };
    var steps = k === 'K' ? [0.02, 0.05, 0.1] : (k === 'A' || k === 'B') ? [0.01, 0.02, 0.05] : [0.005, 0.01, 0.01];
    var e = Math.floor(Math.log10(v) + 1e-12), p = Math.pow(10, e), m = v / p;
    if (m >= 10 - 1e-9) { e++; p *= 10; m /= 10; }
    var st = m < 2 - 1e-9 ? steps[0] : m < 5 - 1e-9 ? steps[1] : steps[2];
    var qm = Math.round(m / st) * st;
    var sd = st < 0.01 ? 3 : st < 0.1 ? 2 : 1;
    var dec = Math.max(0, sd - e);
    return { v: Number((qm * p).toFixed(dec)), dec: dec };
  };

  /* ------------------------------------------------------------ animated moves */
  SlideRule.prototype._move = function (get, set, to) {
    var self = this, from = get(), dist = Math.abs(to - from);
    if (!this.speed || dist < 0.005) { set(to); return Promise.resolve(); }
    var dur = this.speed * (0.45 + dist / L);
    this._anim = true;
    return new Promise(function (resolve) {
      var t0 = performance.now();
      (function tick() {
        var k = Math.min(1, (performance.now() - t0) / dur);
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        set(from + (to - from) * e);
        if (k < 1) setTimeout(tick, 16);
        else { self._anim = false; resolve(); }
      })();
    });
  };
  SlideRule.prototype.moveSlide = function (off) {
    var self = this;
    return this._move(function () { return self.off; }, function (v) { self._setOff(v); }, off);
  };
  SlideRule.prototype.moveCursor = function (x) {
    var self = this;
    return this._move(function () { return self.cx; }, function (v) { self._setCx(v); }, x);
  };
  /** Hairline to value v on scale k. */
  SlideRule.prototype.cursorTo = function (k, v) { return this.moveCursor(this.xOf(k, v)); };
  /** Move the slide so that value c on C stands over value d on D. */
  SlideRule.prototype.slideSo = function (c, d) { return this.moveSlide(L * (Math.log10(d) - Math.log10(c))); };
  SlideRule.prototype.reset = function () {
    var self = this;
    return this.moveSlide(0).then(function () { return self.moveCursor(X0); });
  };

  window.SlideRule = SlideRule;
})();
