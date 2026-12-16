/* Thomas arithmometer page: operations (+ − × ÷), result, log, manual use. */
(function () {
  'use strict';
  var t = UI.t, fmt = UI.fmt;
  var SPEEDS = [900, 450, 200, 70, 0];
  var SYMBOLS = { add: '+', sub: '−', mul: '×', div: '÷' };
  var EXAMPLES = { add: [182051, 365210], sub: [1851000, 1820], mul: [921, 328], div: [987654321, 1234] };
  var LIMITS = { add: [6, 6], sub: [12, 6], mul: [6, 7], div: [12, 6] };
  var TEN12 = 1e12;
  function $(id) { return document.getElementById(id); }
  function pow10(k) { return Math.pow(10, k); }

  var m = new ThomasMachine($('machine'));
  var log = new UI.LogView($('log'), { placeKeys: ['place'], placePrefix: 'tm.place.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var op = 'add';
  var last = null;

  function gate() { return runner.gate(); }
  function logTurn(r, kind) {
    log.add(m.mode === 'add' ? 'tm.turn.add' : 'tm.turn.sub', { p: m.pos, r: m.resultText(), c: m.counterText() }, kind || 'step');
    if (r.wrap) log.add('tm.wrap', {}, 'warn');
  }
  async function mode(md) {
    if (m.mode === md) return;
    await gate(); await m.setMode(md); log.add(md === 'add' ? 'tm.mode.add' : 'tm.mode.sub');
  }

  /* ---------------------------------------------------------------- operations */
  var OPS = {
    add: async function (A, B) {
      await gate(); await m.clearAll(); log.add('tm.clearAll');
      await mode('add');
      await gate(); await m.setNumber(A); log.add('tm.set', { n: fmt(A) });
      await gate(); logTurn(await m.turn());
      await gate(); await m.setNumber(B); log.add('tm.set', { n: fmt(B) });
      await gate(); logTurn(await m.turn());
      return { shown: m.resultValue(), exact: A + B };
    },
    sub: async function (A, B) {
      await gate(); await m.clearAll(); log.add('tm.clearAll');
      await gate(); await m.setResult(A); log.add('tm.knobs', { n: fmt(A) });
      await gate(); await m.setNumber(B); log.add('tm.set', { n: fmt(B) });
      await mode('sub');
      await gate(); logTurn(await m.turn());
      if (B > A) log.add('tm.sub.neg', { v: fmt(A - B) }, 'warn');
      return { shown: m.resultValue(), exact: A - B };
    },
    mul: async function (A, B) {
      await gate(); await m.clearAll(); log.add('tm.clearAll');
      await mode('add');
      await gate(); await m.setNumber(A); log.add('tm.set', { n: fmt(A) });
      var s = String(B);
      for (var k = 0; k < s.length; k++) {
        var d = +s[s.length - 1 - k];
        if (m.pos !== k) { await gate(); await m.shift(k); log.add('tm.shift', { p: k, m: fmt(pow10(k)) }); }
        if (!d) { log.add('tm.mul.zero', { place: k }, 'title'); continue; }
        log.add('tm.mul.digit', { d: d, place: k }, 'title');
        for (var n = 0; n < d; n++) { await gate(); logTurn(await m.turn(), 'sub'); }
      }
      if (m.pos) { await gate(); await m.shift(0); log.add('tm.back'); }
      return { shown: m.resultValue(), exact: A * B, counter: m.counterValue(), B: B };
    },
    div: async function (A, B) {
      await gate(); await m.clearAll(); log.add('tm.clearAll');
      await gate(); await m.setResult(A); log.add('tm.knobs', { n: fmt(A) });
      await gate(); await m.setNumber(B); log.add('tm.set', { n: fmt(B) });
      await mode('sub');
      var start = Math.max(0, Math.min(ThomasMachine.MAXPOS, String(A).length - String(B).length));
      for (var p = start; p >= 0; p--) {
        if (m.pos !== p) { await gate(); await m.shift(p); }
        var step = B * pow10(p);
        log.add('tm.div.pos', { p: p, d: fmt(step) }, 'title');
        var q = 0;
        for (;;) {
          await gate();
          var rest = m.resultValue();
          if (rest < step) { log.add('tm.div.less', { r: fmt(rest), d: fmt(step) }, 'sub'); break; }
          logTurn(await m.turn(), 'sub');
          q++;
        }
        log.add('tm.div.digit', { q: q, place: p });
      }
      if (m.pos) { await gate(); await m.shift(0); log.add('tm.back'); }
      log.add('tm.div.done', { q: fmt(m.counterValue()), r: fmt(m.resultValue()) });
      return { shown: m.counterValue(), rem: m.resultValue(), exact: Math.floor(A / B), exactRem: A % B };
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
    $('lblA').textContent = t('lbl.a.' + op);
    $('lblB').textContent = t('lbl.b.' + op);
    $('opSym').textContent = SYMBOLS[op];
    $('opHint').textContent = t('op.hint.' + op);
    $('inA').maxLength = LIMITS[op][0];
    $('inB').maxLength = LIMITS[op][1];
  }
  document.querySelectorAll('.op-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { if (!runner.active) setOp(b.dataset.op); });
  });

  /* ---------------------------------------------------------------- input */
  function parse(v, max) {
    v = String(v).replace(/[\s ]/g, '');
    if (!new RegExp('^\\d{1,' + max + '}$').test(v)) return null;
    return parseInt(v, 10);
  }
  var errParams = null;
  function showError(key, params) {
    var e = $('inputErr'); e.dataset.key = key; errParams = params || null;
    e.textContent = t(key, errParams); e.hidden = false;
  }
  function hideError() { $('inputErr').hidden = true; $('inputErr').dataset.key = ''; }

  /* ---------------------------------------------------------------- result */
  function expectedText() {
    if (!last || last.manual) return t('res.none');
    var A = last.A, B = last.B;
    var head = fmt(A) + ' ' + SYMBOLS[last.op] + ' ' + fmt(B) + ' = ';
    if (last.op === 'add') return head + fmt(A + B);
    if (last.op === 'sub') return head + fmt(A - B);
    if (last.op === 'mul') return head + fmt(A * B);
    return head + t('res.divExp', { q: fmt(Math.floor(A / B)), r: fmt(A % B) });
  }
  function renderRegs() {
    $('outResult').textContent = m.resultText();
    $('outCounter').textContent = m.counterText();
    $('outSet').textContent = fmt(m.settingValue());
    $('outPos').textContent = t('res.posVal', { p: m.pos, m: fmt(pow10(m.pos)) });
    $('outMode').textContent = t(m.mode === 'add' ? 'res.modeAdd' : 'res.modeSub');
    $('outMode').classList.toggle('mode-sub', m.mode === 'sub');
  }
  function renderResult() {
    renderRegs();
    var isDiv = last && last.op === 'div' && last.res;
    $('rowQuot').hidden = !isDiv;
    $('rowRem').hidden = !isDiv;
    if (isDiv) { $('outQuot').textContent = fmt(last.res.shown); $('outRem').textContent = fmt(last.res.rem); }
    $('outExpected').textContent = expectedText();
    var st = $('outStatus');
    st.className = 'status';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!last || last.pending || last.manual) { st.textContent = ''; return; }
    if (last.stopped) { st.textContent = t('status.stopped'); return; }
    var r = last.res, ok;
    if (last.op === 'sub' && r.exact < 0) {
      ok = r.shown === TEN12 + r.exact;
      st.textContent = t(ok ? 'status.negative' : 'status.mismatch', { v: fmt(r.exact) });
      st.classList.add(ok ? 'warn' : 'err');
      return;
    }
    if (last.op === 'div') ok = r.shown === r.exact && r.rem === r.exactRem;
    else if (last.op === 'mul') ok = r.shown === r.exact && r.counter === r.B;
    else ok = r.shown === r.exact;
    st.textContent = t(ok ? 'status.match' : 'status.mismatch');
    st.classList.add(ok ? 'ok' : 'err');
  }
  m.on('change', renderRegs);

  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnClear', 'btnExample', 'inA', 'inB'].forEach(function (id) { $(id).disabled = busy; });
    document.querySelectorAll('.op-tabs button').forEach(function (b) { b.disabled = busy; });
    m.setLocked(busy);
  }

  /* ---------------------------------------------------------------- run */
  function run() {
    if (runner.active || m._busy) return;
    var L = LIMITS[op];
    var A = parse($('inA').value, L[0]), B = parse($('inB').value, L[1]);
    if (A == null || B == null) { showError('err.len', { a: L[0], b: L[1] }); return; }
    if (op === 'mul' && A * B >= TEN12) { showError('err.mulBig'); return; }
    if (op === 'div' && B === 0) { showError('err.div0'); return; }
    if (op === 'div' && Math.floor(A / B) > 9999999) { showError('err.divBig'); return; }
    hideError();
    $('inA').value = A; $('inB').value = B;
    log.clear();
    var thisOp = op;
    last = { op: thisOp, A: A, B: B, pending: true };
    log.add('tm.title.' + thisOp, { a: fmt(A), b: fmt(B) }, 'title');
    runner.run(function () { return OPS[thisOp](A, B); }).then(function (res) {
      last = { op: thisOp, A: A, B: B, res: res };
      log.add('log.done', {}, 'done');
      renderResult();
    }, function (err) {
      if (err instanceof UI.Cancelled) {
        last = { op: thisOp, A: A, B: B, stopped: true };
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
  $('btnExample').addEventListener('click', function () {
    $('inA').value = EXAMPLES[op][0]; $('inB').value = EXAMPLES[op][1]; hideError();
  });
  $('btnClear').addEventListener('click', function () {
    if (runner.active || m._busy) return;
    m.clearAll().then(function () { last = null; log.add('tm.clearAll'); renderResult(); });
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- manual use */
  m.on('user', function (type, data) {
    if (last && !last.manual) { last = { manual: true }; }
    if (type === 'set') log.add('tm.m.set', { place: data.i, d: data.d, n: fmt(m.settingValue()) });
    else if (type === 'turn') logTurn(data);
    else if (type === 'shift') log.add('tm.m.shift', { p: data.p, m: fmt(pow10(data.p)) });
    else if (type === 'mode') log.add(data.mode === 'add' ? 'tm.mode.add' : 'tm.mode.sub');
    else if (type === 'knob') log.add('tm.m.knob', { r: m.resultText() });
    else if (type === 'clearR') log.add('tm.clearR');
    else if (type === 'clearC') log.add('tm.clearC');
    else if (type === 'clearS') log.add('tm.clearS');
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
    if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key, errParams);
    log.render();
    renderResult();
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  setOp('add');
  $('inA').value = EXAMPLES.add[0]; $('inB').value = EXAMPLES.add[1];
  renderAll();
})();
