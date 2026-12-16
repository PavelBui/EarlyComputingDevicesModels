/* Odhner arithmometer page: operations (+ − × ÷), result, log, manual use. */
(function () {
  'use strict';
  var t = UI.t, fmt = UI.fmt;
  var SPEEDS = [900, 450, 200, 70, 0];
  var SYMBOLS = { add: '+', sub: '−', mul: '×', div: '÷' };
  var EXAMPLES = { add: [785634, 249876], sub: [52013, 8765], mul: [4758, 236], div: [987654, 321] };
  var MAX9 = 999999999, TEN13 = 1e13;
  function $(id) { return document.getElementById(id); }

  var m = new OdhnerMachine($('machine'));
  var log = new UI.LogView($('log'), { placeKeys: ['place'], placePrefix: 'od.place.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var op = 'add';
  var last = null;

  function gate() { return runner.gate(); }
  function logTurn(dir, r, kind) {
    log.add(dir > 0 ? 'od.turn.plus' : 'od.turn.minus', { p: m.pos, r: m.resultText(), c: m.counterText() }, kind || 'step');
    if (r.bell) log.add('od.bell', {}, 'warn');
  }
  function pow10(k) { return Math.pow(10, k); }

  /* ---------------------------------------------------------------- operations */
  var OPS = {
    add: async function (A, B) {
      await gate(); await m.clearAll(); log.add('od.clearAll');
      await gate(); await m.setNumber(A); log.add('od.set', { n: fmt(A) });
      await gate(); logTurn(1, await m.turn(1));
      await gate(); await m.setNumber(B); log.add('od.set', { n: fmt(B) });
      await gate(); logTurn(1, await m.turn(1));
      return { shown: m.resultValue(), exact: A + B };
    },
    sub: async function (A, B) {
      await gate(); await m.clearAll(); log.add('od.clearAll');
      await gate(); await m.setNumber(A); log.add('od.set', { n: fmt(A) });
      await gate(); logTurn(1, await m.turn(1));
      await gate(); await m.setNumber(B); log.add('od.set', { n: fmt(B) });
      await gate(); logTurn(-1, await m.turn(-1));
      if (B > A) log.add('od.sub.neg', { v: fmt(A - B) }, 'warn');
      return { shown: m.resultValue(), exact: A - B };
    },
    mul: async function (A, B) {
      await gate(); await m.clearAll(); log.add('od.clearAll');
      await gate(); await m.setNumber(A); log.add('od.set', { n: fmt(A) });
      var s = String(B);
      for (var k = 0; k < s.length; k++) {
        var d = +s[s.length - 1 - k];
        if (m.pos !== k) { await gate(); await m.shift(k); log.add('od.shift', { p: k, m: fmt(pow10(k)) }); }
        if (!d) { log.add('od.mul.zero', { place: k }, 'title'); continue; }
        log.add('od.mul.digit', { d: d, place: k }, 'title');
        for (var n = 0; n < d; n++) { await gate(); logTurn(1, await m.turn(1), 'sub'); }
      }
      if (m.pos) { await gate(); await m.shift(0); log.add('od.mul.back'); }
      return { shown: m.resultValue(), exact: A * B, counter: m.counterValue(), B: B };
    },
    div: async function (A, B) {
      await gate(); await m.clearAll(); log.add('od.clearAll');
      await gate(); await m.setNumber(A); log.add('od.set', { n: fmt(A) });
      await gate(); logTurn(1, await m.turn(1));
      log.add('od.div.load');
      await gate(); await m.clearCounter(); log.add('od.clearC');
      await gate(); await m.setNumber(B); log.add('od.set', { n: fmt(B) });
      var start = Math.min(OdhnerMachine.MAXPOS, String(A).length - String(B).length);
      for (var p = start; p >= 0; p--) {
        await gate(); await m.shift(p);
        log.add('od.div.pos', { p: p, m: fmt(pow10(p)) }, 'title');
        var q = 0;
        for (;;) {
          await gate();
          var r = await m.turn(-1);
          logTurn(-1, r, 'sub');
          if (r.bell) {
            await gate(); logTurn(1, await m.turn(1), 'sub');
            log.add('od.div.restore', { q: q, place: p });
            break;
          }
          q++;
        }
      }
      if (m.pos) { await gate(); await m.shift(0); log.add('od.mul.back'); }
      log.add('od.div.done', { q: fmt(m.counterValue()), r: fmt(m.resultValue()) });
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
    $('inB').maxLength = op === 'mul' ? 8 : 9;
  }
  document.querySelectorAll('.op-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { if (!runner.active) setOp(b.dataset.op); });
  });

  /* ---------------------------------------------------------------- input */
  function parse(v) {
    v = String(v).replace(/[\s ]/g, '');
    if (!/^\d{1,9}$/.test(v)) return null;
    return parseInt(v, 10);
  }
  function showError(key) { var e = $('inputErr'); e.dataset.key = key; e.textContent = t(key); e.hidden = false; }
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
    $('outCounter').classList.toggle('red', m.cmode === 'red');
    $('outLevers').textContent = fmt(m.leversValue());
    $('outPos').textContent = t('res.posVal', { p: m.pos, m: fmt(pow10(m.pos)) });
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
      ok = r.shown === TEN13 + r.exact;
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
    if (runner.active) return;
    var A = parse($('inA').value), B = parse($('inB').value);
    if (A == null || B == null) { showError('err.range'); return; }
    if (op === 'mul' && B > 99999999) { showError('err.mulB'); return; }
    if (op === 'mul' && A * B >= TEN13) { showError('err.mulBig'); return; }
    if (op === 'div' && B === 0) { showError('err.div0'); return; }
    if (op === 'div' && Math.floor(A / B) > 99999999) { showError('err.divBig'); return; }
    hideError();
    $('inA').value = A; $('inB').value = B;
    log.clear();
    var thisOp = op;
    last = { op: thisOp, A: A, B: B, pending: true };
    log.add('od.title.' + thisOp, { a: fmt(A), b: fmt(B) }, 'title');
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
    if (runner.active) return;
    m.clearAll().then(function () { last = null; log.add('od.clearAll'); renderResult(); });
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- manual use */
  m.on('user', function (type, data) {
    if (last && !last.manual) { last = { manual: true }; }
    if (type === 'lever') log.add('od.m.lever', { place: data.i, d: data.d, n: fmt(m.leversValue()) });
    else if (type === 'turn') logTurn(data.dir, data);
    else if (type === 'shift') log.add('od.m.shift', { p: data.p, m: fmt(pow10(data.p)) });
    else if (type === 'clearR') log.add('od.clearR');
    else if (type === 'clearC') log.add('od.clearC');
    else if (type === 'clearL') log.add('od.clearL');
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
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  setOp('add');
  $('inA').value = EXAMPLES.add[0]; $('inB').value = EXAMPLES.add[1];
  renderAll();
})();
