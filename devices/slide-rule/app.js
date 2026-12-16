/* Slide rule page: operations, power-of-ten bookkeeping, result and error, log, manual use. */
(function () {
  'use strict';
  var t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var TWO = { mul: '×', div: '÷' };
  var EXAMPLES = {
    mul: [[23, 470], [0.0042, 3.1], [7.5, 4.2], [1.85, 62], [365, 24]],
    div: [[875, 3.5], [2, 7], [0.36, 0.0048], [9.1, 1.3], [1000, 365]],
    sq: [[3.7], [0.052], [14.2], [86]],
    sqrt: [[2], [20], [0.0049], [1500]],
    cube: [[2.2], [0.31], [17], [5]],
    cbrt: [[2], [20], [200], [0.0005]],
    log: [[2], [0.0042], [5e6], [31.4]],
    recip: [[4], [0.032], [1.6], [750]]
  };
  /* expected reading accuracy: relative error (log: absolute error of the logarithm) */
  var TOL = { mul: 0.005, div: 0.005, recip: 0.005, sq: 0.01, sqrt: 0.0075, cube: 0.015, cbrt: 0.01, log: 0.002 };
  var Q = SlideRule.quant;
  function $(id) { return document.getElementById(id); }

  var m = new SlideRule($('machine'));
  var log = new UI.LogView($('log'));
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var op = 'mul';
  var last = null;
  var exIdx = {};

  /* ---------------------------------------------------------------- number formatting */
  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function p10(e) { return '10' + String(e).split('').map(function (c) { return SUP[c]; }).join(''); }
  function loc(s) {
    s = s.replace('-', '−');
    return I18N.lang === 'ru' ? s.replace('.', ',') : s;
  }
  function sci(x, sig) {
    var e = Math.floor(Math.log10(Math.abs(x)));
    var mm = Number((x / Math.pow(10, e)).toPrecision(sig));
    if (Math.abs(mm) >= 10) { mm /= 10; e++; }
    return loc(String(mm)) + ' × ' + p10(e);
  }
  function inSciRange(x) { var a = Math.abs(x); return a !== 0 && (a >= 1e12 || a < 1e-6); }
  /** Ordinary decimal notation with digit groups (or a × 10ⁿ for very big / small numbers). */
  function num(x, sig) {
    sig = sig || 10;
    if (x == null || !isFinite(x)) return '—';
    if (x === 0) return '0';
    if (inSciRange(x)) return sci(x, Math.min(sig, 6));
    var s = Number(x.toPrecision(sig)).toLocaleString('en-US', { maximumFractionDigits: 20 });
    return loc(s.replace(/,/g, ' '));
  }
  /** A reading {v, dec}: fixed decimals, trailing zeros dropped. */
  function rd(q) {
    var s = q.v.toFixed(q.dec);
    if (q.dec > 0) s = s.replace(/\.?0+$/, '');
    return loc(s);
  }
  /** Log parameter that is formatted at render time (so the log follows the language). */
  function N(x, f) { return { toString: function () { return (f || num)(x); } }; }
  function NR(q) { return N(q, rd); }
  function pct(x) { return loc(Number((x * 100).toPrecision(2)).toString()) + ' %'; }

  /* ---------------------------------------------------------------- mantissa and power of ten */
  function rawSplit(x) {
    var e = Math.floor(Math.log10(x));
    var mm = x / Math.pow(10, e);
    if (mm >= 10) { mm /= 10; e++; }
    if (mm < 1) { mm *= 10; e--; }
    return { m: Number(mm.toPrecision(12)), e: e };
  }
  /** Split x for setting on scale D: mantissa rounded to what can be set on the rule. */
  function splitD(x) {
    var r = rawSplit(x), q = Q('D', r.m), e = r.e;
    if (q.v >= 10) { q = Q('D', 1); e++; }
    return { x: x, raw: r.m, m: q.v, q: q, e: e, changed: Math.abs(q.v - r.m) > 1e-9 * r.m };
  }
  function logSplit(S) {
    log.add('sr.split', { x: N(S.x), m: N(S.raw), p: p10(S.e) }, 'sub');
    if (S.changed) log.add('sr.round', { m: N(S.raw), q: NR(S.q) }, 'warn');
  }
  function setOn(k, v) {
    var q = Q(k, v);
    return { q: q, v: q.v, changed: Math.abs(q.v - v) > 1e-9 * v };
  }
  function readQ(k) { return Q(k, m.read(k)); }
  function gate() { return runner.gate(); }

  function finish(scale, R, e, exact, rounded) {
    var value = Number(R.v.toFixed(R.dec) + 'e' + e);
    if (inSciRange(value)) log.add('sr.resultSci', { r: NR(R), p: p10(e) }, 'title');
    else log.add('sr.result', { r: NR(R), p: p10(e), v: N(value) }, 'title');
    return { scale: scale, R: R, e: e, value: value, exact: exact, rounded: rounded };
  }

  /* ---------------------------------------------------------------- operations */
  var OPS = {
    mul: async function (a, b) {
      var A = splitD(a), B = splitD(b);
      logSplit(A); logSplit(B);
      log.add('sr.digitsOnly', {}, 'sub');
      await gate(); m.highlight(['D']);
      log.add('sr.mul.cursorA', { m: NR(A.q) });
      await m.cursorTo('D', A.m);
      var sw = A.m * B.m > 10 * (1 + 1e-12);
      await gate(); m.highlight(['C', 'D']);
      if (sw) {
        log.add('sr.mul.switch', { ma: NR(A.q), mb: NR(B.q) }, 'warn');
        await m.slideSo(10, A.m);
      } else {
        log.add('sr.mul.slideL', { m: NR(A.q) });
        await m.slideSo(1, A.m);
      }
      await gate();
      log.add('sr.mul.cursorB', { ma: NR(A.q), mb: NR(B.q) });
      await m.cursorTo('C', B.m);
      var R = readQ('D');
      log.add('sr.read', { s: 'D', r: NR(R) });
      var e = A.e + B.e + (sw ? 1 : 0);
      log.add(sw ? 'sr.pow.mulSw' : 'sr.pow.mul', { a: p10(A.e), b: p10(B.e), e: p10(e) }, 'sub');
      return finish('D', R, e, a * b, A.changed || B.changed);
    },
    div: async function (a, b) {
      var A = splitD(a), B = splitD(b);
      logSplit(A); logSplit(B);
      log.add('sr.digitsOnly', {}, 'sub');
      await gate(); m.highlight(['D']);
      log.add('sr.div.cursorA', { m: NR(A.q) });
      await m.cursorTo('D', A.m);
      await gate(); m.highlight(['C', 'D']);
      log.add('sr.div.slide', { ma: NR(A.q), mb: NR(B.q) });
      await m.slideSo(B.m, A.m);
      var right = A.m < B.m - 1e-12;
      await gate();
      if (right) log.add('sr.div.right', { ma: NR(A.q), mb: NR(B.q) }, 'warn');
      else log.add('sr.div.left');
      await m.cursorTo('C', right ? 10 : 1);
      var R = readQ('D');
      log.add('sr.read', { s: 'D', r: NR(R) });
      var e = A.e - B.e - (right ? 1 : 0);
      log.add(right ? 'sr.pow.divSw' : 'sr.pow.div', { a: p10(A.e), b: p10(B.e), e: p10(e) }, 'sub');
      return finish('D', R, e, a / b, A.changed || B.changed);
    },
    sq: async function (x) {
      var X = splitD(x);
      logSplit(X);
      await gate(); m.highlight(['D', 'A']);
      log.add('sr.sq.cursor', { m: NR(X.q) });
      await m.cursorTo('D', X.m);
      var R = readQ('A');
      log.add('sr.read', { s: 'A', r: NR(R) });
      var e = 2 * X.e;
      log.add('sr.pow.sq', { a: p10(X.e), e: p10(e) }, 'sub');
      return finish('A', R, e, x * x, X.changed);
    },
    sqrt: async function (x) {
      var r = rawSplit(x), par = UI.mod(r.e, 2), e1 = r.e - par, v = Number((r.m * Math.pow(10, par)).toPrecision(12));
      log.add(par ? 'sr.sqrt.odd' : 'sr.sqrt.even', { x: N(x), v: N(v), p: p10(e1), e: N(r.e) }, 'sub');
      var S = setOn('A', v);
      if (S.changed) log.add('sr.roundA', { s: 'A', m: N(v), q: NR(S.q) }, 'warn');
      await gate(); m.highlight(['A', 'D']);
      log.add('sr.sqrt.cursor', { v: NR(S.q) });
      await m.cursorTo('A', S.v);
      var R = readQ('D');
      log.add('sr.read', { s: 'D', r: NR(R) });
      var e = e1 / 2;
      log.add('sr.pow.sqrt', { a: p10(e1), e: p10(e) }, 'sub');
      return finish('D', R, e, Math.sqrt(x), S.changed);
    },
    cube: async function (x) {
      var X = splitD(x);
      logSplit(X);
      await gate(); m.highlight(['D', 'K']);
      log.add('sr.cube.cursor', { m: NR(X.q) });
      await m.cursorTo('D', X.m);
      var R = readQ('K');
      log.add('sr.read', { s: 'K', r: NR(R) });
      var e = 3 * X.e;
      log.add('sr.pow.cube', { a: p10(X.e), e: p10(e) }, 'sub');
      return finish('K', R, e, x * x * x, X.changed);
    },
    cbrt: async function (x) {
      var r = rawSplit(x), par = UI.mod(r.e, 3), e1 = r.e - par, v = Number((r.m * Math.pow(10, par)).toPrecision(12));
      log.add('sr.cbrt.split', { x: N(x), v: N(v), p: p10(e1), e: N(r.e), part: t('sr.cbrt.part' + par) }, 'sub');
      var S = setOn('K', v);
      if (S.changed) log.add('sr.roundA', { s: 'K', m: N(v), q: NR(S.q) }, 'warn');
      await gate(); m.highlight(['K', 'D']);
      log.add('sr.cbrt.cursor', { v: NR(S.q) });
      await m.cursorTo('K', S.v);
      var R = readQ('D');
      log.add('sr.read', { s: 'D', r: NR(R) });
      var e = e1 / 3;
      log.add('sr.pow.cbrt', { a: p10(e1), e: p10(e) }, 'sub');
      return finish('D', R, e, Math.cbrt(x), S.changed);
    },
    log: async function (x) {
      var X = splitD(x);
      logSplit(X);
      await gate(); m.highlight(['D', 'L']);
      log.add('sr.log.cursor', { m: NR(X.q) });
      await m.cursorTo('D', X.m);
      var R = readQ('L');
      log.add('sr.read', { s: 'L', r: NR(R) });
      var value = Number((X.e + R.v).toFixed(3));
      log.add('sr.log.char', { e: N(X.e), r: NR(R), v: N(value) }, 'title');
      return { scale: 'L', R: R, e: X.e, value: value, exact: Math.log10(x), rounded: X.changed, isLog: true };
    },
    recip: async function (x) {
      var X = splitD(x);
      logSplit(X);
      if (Math.abs(m.off) > 0.01) {
        await gate(); m.highlight(['C', 'D']);
        log.add('sr.recip.align');
        await m.moveSlide(0);
      }
      await gate(); m.highlight(['C', 'CI']);
      log.add('sr.recip.cursor', { m: NR(X.q) });
      await m.cursorTo('C', X.m);
      var R = readQ('CI');
      log.add('sr.read', { s: 'CI', r: NR(R) });
      var e = -X.e - 1;
      log.add('sr.pow.recip', { a: p10(X.e), e: p10(e) }, 'sub');
      return finish('CI', R, e, 1 / x, X.changed);
    }
  };

  /* ---------------------------------------------------------------- operation choice */
  function setOp(o) {
    op = o;
    document.querySelectorAll('.op-tabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.op === op); });
    renderOpTexts();
    hideError();
  }
  function renderOpTexts() {
    var two = !!TWO[op];
    $('lblA').textContent = t('lbl.a.' + op);
    $('lblB').textContent = two ? t('lbl.b.' + op) : '';
    $('boxB').hidden = !two;
    $('opSym').hidden = !two;
    $('opSym').textContent = TWO[op] || '';
    $('opHint').textContent = t('op.hint.' + op);
  }
  document.querySelectorAll('.op-tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (runner.active || b.dataset.op === op) return;
      setOp(b.dataset.op);
      exIdx[op] = 0;
      fillExample();
    });
  });

  /* ---------------------------------------------------------------- input */
  function parse(v) {
    v = String(v).replace(/[\s  ]/g, '').replace(',', '.').replace('−', '-');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(v)) return { err: 'err.num' };
    var x = parseFloat(v);
    if (!(x > 0)) return { err: 'err.pos' };
    if (x < 1e-99 || x > 1e99) return { err: 'err.range' };
    return { x: x };
  }
  function showError(key) {
    var e = $('inputErr'); e.dataset.key = key;
    e.textContent = t(key); e.hidden = false;
  }
  function hideError() { $('inputErr').hidden = true; $('inputErr').dataset.key = ''; }

  /* ---------------------------------------------------------------- result */
  function setOut(id, s) { $(id).textContent = s; }
  function renderResult() {
    var st = $('outStatus');
    st.className = 'status';
    var r = last && last.res;
    $('lblReading').textContent = r ? t('res.readingOn', { s: r.scale }) : t('res.reading');
    if (!r) {
      ['outReading', 'outResult', 'outExact', 'outAbs', 'outRel'].forEach(function (id) { setOut(id, '—'); });
    } else {
      setOut('outReading', rd(r.R));
      if (r.isLog) {
        setOut('outResult', 'lg x ≈ ' + num(r.e) + ' + ' + rd(r.R) + ' = ' + num(r.value));
      } else {
        var head = rd(r.R) + ' × ' + p10(r.e);
        setOut('outResult', inSciRange(r.value) || r.e === 0 ? (r.e === 0 ? num(r.value) : head) : head + ' = ' + num(r.value));
      }
      setOut('outExact', (r.isLog ? 'lg x = ' : '') + num(r.exact, 10));
      var err = r.value - r.exact;
      if (Math.abs(err) <= 1e-12 * Math.abs(r.exact)) err = 0;
      setOut('outAbs', (err > 0 ? '+' : '') + num(err, 3));
      setOut('outRel', r.exact !== 0 && !r.isLog ? (err > 0 ? '+' : '') + pct(err / r.exact) : '—');
    }
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!last || last.pending || last.manual) { st.textContent = ''; return; }
    if (last.stopped) { st.textContent = t('status.stopped'); return; }
    var tol = TOL[last.op];
    var bad = r.isLog ? Math.abs(r.value - r.exact) > tol + 1e-12 : Math.abs(r.value - r.exact) / r.exact > tol + 1e-12;
    var tolText = r.isLog ? loc(String(tol)) : pct(tol);
    if (!bad) { st.textContent = t(r.isLog ? 'status.okAbs' : 'status.ok', { tol: tolText }); st.classList.add('ok'); }
    else { st.textContent = t(r.rounded ? 'status.warnRound' : 'status.bad', { tol: tolText }); st.classList.add(r.rounded ? 'warn' : 'err'); }
  }

  function updateReadout() {
    var vals = m.readAll();
    document.querySelectorAll('#readout .sr-chip').forEach(function (c) {
      var k = c.dataset.s, v = vals[k];
      c.lastElementChild.textContent = v == null ? '—' : rd(Q(k, v));
    });
  }
  m.on('change', updateReadout);

  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnClear', 'btnExample', 'inA', 'inB'].forEach(function (id) { $(id).disabled = busy; });
    document.querySelectorAll('.op-tabs button').forEach(function (b) { b.disabled = busy; });
    m.setLocked(busy);
  }

  /* ---------------------------------------------------------------- run */
  function run() {
    if (runner.active) return;
    var two = !!TWO[op];
    var A = parse($('inA').value), B = two ? parse($('inB').value) : { x: null };
    if (A.err || B.err) { showError(A.err || B.err); return; }
    if (two && op === 'mul' && (A.x * B.x > 1e99 || A.x * B.x < 1e-99)) { showError('err.range'); return; }
    if (two && op === 'div' && (A.x / B.x > 1e99 || A.x / B.x < 1e-99)) { showError('err.range'); return; }
    hideError();
    var a = A.x, b = B.x, thisOp = op;
    log.clear();
    last = { op: thisOp, pending: true };
    log.add('sr.title.' + thisOp, { a: N(a), b: N(b) }, 'title');
    runner.run(function () { return two ? OPS[thisOp](a, b) : OPS[thisOp](a); }).then(function (res) {
      m.highlight([]);
      last = { op: thisOp, res: res };
      log.add('log.done', {}, 'done');
      renderResult();
    }, function (err) {
      m.highlight([]);
      if (err instanceof UI.Cancelled) {
        last = { op: thisOp, stopped: true };
        log.add('log.stopped', {}, 'warn');
        renderResult();
      } else { console.error(err); }
    });
  }
  $('btnRun').addEventListener('click', run);
  ['inA', 'inB'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    $(id).addEventListener('input', hideError);
  });
  function fillExample() {
    var list = EXAMPLES[op], i = (exIdx[op] || 0) % list.length;
    $('inA').value = num(list[i][0]).replace(/ /g, '');
    $('inB').value = list[i].length > 1 ? num(list[i][1]).replace(/ /g, '') : '';
    exIdx[op] = i + 1;
    hideError();
  }
  $('btnExample').addEventListener('click', fillExample);
  $('btnClear').addEventListener('click', function () {
    if (runner.active) return;
    m.reset().then(function () { last = null; log.add('sr.reset'); renderResult(); });
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- manual use */
  m.on('user', function (part) {
    if (runner.active) return;
    last = { manual: true };
    if (part === 'slide') {
      var f = m.off / SlideRule.L;
      if (f >= -1e-9) log.add('sr.m.slideL', { d: NR(Q('D', Math.pow(10, Math.min(1, f)))) });
      else log.add('sr.m.slideR', { d: NR(Q('D', Math.pow(10, Math.max(0, f + 1)))) });
    } else {
      var v = m.readAll();
      var f2 = function (k) { return v[k] == null ? '—' : N(Q(k, v[k]), rd); };
      log.add('sr.m.cursor', { d: f2('D'), c: f2('C'), a: f2('A'), k: f2('K'), l: f2('L') });
    }
    renderResult();
  });

  /* ---------------------------------------------------------------- speed and language */
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    m.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  $('speed').addEventListener('input', applySpeed);

  function renderAll() {
    m.setLabels(t);
    renderOpTexts();
    applySpeed();
    var e = $('inputErr');
    if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key);
    log.render();
    renderResult();
    updateReadout();
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  setOp('mul');
  fillExample();
  renderAll();

  /* for automated checks */
  window.SR_APP = { machine: m, runner: runner, last: function () { return last; }, setOp: setOp, run: run };
})();
