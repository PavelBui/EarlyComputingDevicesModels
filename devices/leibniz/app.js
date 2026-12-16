/* Leibniz stepped reckoner page: operations (+ − × ÷), result, log, manual use. */
(function () {
  'use strict';
  var t = UI.t, fmt = UI.fmt;
  var SPEEDS = [900, 450, 200, 70, 0];
  var SYMBOLS = { add: '+', sub: '−', mul: '×', div: '÷' };
  var EXAMPLES = { add: [1673, 1694], sub: [1694, 1673], mul: [4758, 236], div: [987654, 321] };
  var TEN16 = 10n ** 16n;
  function $(id) { return document.getElementById(id); }
  function fmtBig(v) {
    v = BigInt(v);
    var neg = v < 0n, s = (neg ? -v : v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + s;
  }
  function pow10(k) { return Math.pow(10, k); }

  var m = new LeibnizMachine($('machine'));
  var log = new UI.LogView($('log'), { placeKeys: ['place'], placePrefix: 'lb.place.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var op = 'add';
  var last = null;
  var note = null;          // what is written on the paper slip: {q: 'digits'} during division

  function gate() { return runner.gate(); }
  function logTurn(dir, r, kind) {
    log.add(dir > 0 ? 'lb.turn.plus' : 'lb.turn.minus', { p: m.pos, r: m.resultText() }, kind || 'step');
    if (r.wrap) log.add('lb.wrap', {}, 'warn');
  }
  /** n crank turns with the multiplier dial, logging each turn and waiting for the gate between turns. */
  function turns(n, dir, kind) {
    return m.dialTurns(n, dir, async function (r, k) {
      logTurn(dir, r, kind);
      if (k < n - 1) await gate();
    });
  }
  function renderNotes() {
    m.setNotes(note ? [t('lb.note.quot'), note.q || '…'] : []);
  }

  /* ---------------------------------------------------------------- operations */
  var OPS = {
    add: async function (A, B) {
      await gate(); await m.clearAll(); note = null; renderNotes(); log.add('lb.clearAll');
      await gate(); await m.setNumber(A); log.add('lb.set', { n: fmt(A) });
      await gate(); log.add('lb.dial', { n: 1 }); await turns(1, 1);
      await gate(); await m.setNumber(B); log.add('lb.set', { n: fmt(B) });
      await gate(); log.add('lb.dial', { n: 1 }); await turns(1, 1);
      return { shown: m.resultBig(), exact: BigInt(A + B) };
    },
    sub: async function (A, B) {
      await gate(); await m.clearAll(); note = null; renderNotes(); log.add('lb.clearAll');
      await gate(); await m.setNumber(A); log.add('lb.set', { n: fmt(A) });
      await gate(); log.add('lb.dial', { n: 1 }); await turns(1, 1);
      await gate(); await m.setNumber(B); log.add('lb.set', { n: fmt(B) });
      await gate(); log.add('lb.dialRed', { n: 1 }); await turns(1, -1);
      if (B > A) log.add('lb.sub.neg', { v: fmt(A - B) }, 'warn');
      return { shown: m.resultBig(), exact: BigInt(A - B) };
    },
    mul: async function (A, B) {
      await gate(); await m.clearAll(); note = null; renderNotes(); log.add('lb.clearAll');
      await gate(); await m.setNumber(A); log.add('lb.set', { n: fmt(A) });
      var s = String(B);
      for (var k = 0; k < s.length; k++) {
        var d = +s[s.length - 1 - k];
        if (m.pos !== k) { await gate(); await m.shift(k); log.add('lb.shift', { p: k, m: fmt(pow10(k)) }); }
        if (!d) { log.add('lb.mul.zero', { place: k }, 'title'); continue; }
        log.add('lb.mul.digit', { d: d, place: k }, 'title');
        await gate(); await turns(d, 1, 'sub');
      }
      if (m.pos) { await gate(); await m.shift(0); log.add('lb.back'); }
      return { shown: m.resultBig(), exact: BigInt(A) * BigInt(B) };
    },
    div: async function (A, B) {
      await gate(); await m.clearAll(); note = null; renderNotes(); log.add('lb.clearAll');
      await gate(); await m.setNumber(A); log.add('lb.set', { n: fmt(A) });
      await gate(); log.add('lb.dial', { n: 1 }); await turns(1, 1);
      log.add('lb.div.load');
      await gate(); await m.setNumber(B); log.add('lb.set', { n: fmt(B) });
      note = { q: '' }; renderNotes();
      var start = Math.max(0, Math.min(LeibnizMachine.MAXPOS, String(A).length - String(B).length));
      for (var p = start; p >= 0; p--) {
        if (m.pos !== p) { await gate(); await m.shift(p); }
        var step = BigInt(B) * 10n ** BigInt(p);
        log.add('lb.div.pos', { p: p, d: fmtBig(step) }, 'title');
        var q = 0;
        for (;;) {
          await gate();
          var rest = m.resultBig();
          if (rest < step) { log.add('lb.div.less', { r: fmtBig(rest), d: fmtBig(step) }, 'sub'); break; }
          logTurn(-1, await m.turn(-1), 'sub');
          q++;
        }
        note.q += q; renderNotes();
        log.add('lb.div.digit', { q: q, place: p });
      }
      if (m.pos) { await gate(); await m.shift(0); log.add('lb.back'); }
      var quot = BigInt(note.q);
      log.add('lb.div.done', { q: fmtBig(quot), r: fmtBig(m.resultBig()) });
      return { shown: quot, rem: m.resultBig(), exact: BigInt(Math.floor(A / B)), exactRem: BigInt(A % B) };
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
  }
  document.querySelectorAll('.op-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { if (!runner.active) setOp(b.dataset.op); });
  });

  /* ---------------------------------------------------------------- input */
  function parse(v) {
    v = String(v).replace(/[\s ]/g, '');
    if (!/^\d{1,8}$/.test(v)) return null;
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
    if (last.op === 'mul') return head + fmtBig(BigInt(A) * BigInt(B));
    return head + t('res.divExp', { q: fmt(Math.floor(A / B)), r: fmt(A % B) });
  }
  function renderRegs() {
    $('outResult').textContent = m.resultText();
    $('outSet').textContent = fmt(m.settingValue());
    $('outPos').textContent = t('res.posVal', { p: m.pos, m: fmt(pow10(m.pos)) });
  }
  function renderResult() {
    renderRegs();
    var isDiv = last && last.op === 'div' && last.res;
    $('rowQuot').hidden = !isDiv;
    $('rowRem').hidden = !isDiv;
    if (isDiv) { $('outQuot').textContent = fmtBig(last.res.shown); $('outRem').textContent = fmtBig(last.res.rem); }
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
    if (last.op === 'sub' && r.exact < 0n) {
      ok = r.shown === TEN16 + r.exact;
      st.textContent = t(ok ? 'status.negative' : 'status.mismatch', { v: fmtBig(r.exact) });
      st.classList.add(ok ? 'warn' : 'err');
      return;
    }
    if (last.op === 'div') ok = r.shown === r.exact && r.rem === r.exactRem;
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
    if (op === 'div' && B === 0) { showError('err.div0'); return; }
    hideError();
    $('inA').value = A; $('inB').value = B;
    log.clear();
    var thisOp = op;
    last = { op: thisOp, A: A, B: B, pending: true };
    log.add('lb.title.' + thisOp, { a: fmt(A), b: fmt(B) }, 'title');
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
    m.clearAll().then(function () { last = null; note = null; renderNotes(); log.add('lb.clearAll'); renderResult(); });
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- manual use */
  m.on('user', function (type, data) {
    if (last && !last.manual) { last = { manual: true }; }
    if (type === 'set') log.add('lb.m.set', { place: data.i, d: data.d, n: fmt(m.settingValue()) });
    else if (type === 'turns') {
      log.add(data.dir > 0 ? 'lb.m.turnsP' : 'lb.m.turnsM', { n: data.n, p: m.pos, r: m.resultText() });
      if (data.wrap) log.add('lb.wrap', {}, 'warn');
    }
    else if (type === 'shift') log.add('lb.m.shift', { p: data.p, m: fmt(pow10(data.p)) });
    else if (type === 'clearR') log.add('lb.clearR');
    else if (type === 'clearS') log.add('lb.clearS');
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
    renderNotes();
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
