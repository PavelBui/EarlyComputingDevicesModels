/* Pascaline page: wires the machine, the procedures, the controls and the log together. */
(function () {
  'use strict';
  var t = I18N.t;
  var Ops = window.PascalineOps;
  var fmt = Ops.fmt, fmt6 = Ops.fmt6, MAX = Ops.MAX;
  var SPEEDS = [650, 300, 130, 45, 0];
  var SYMBOLS = { add: '+', sub: '−', mul: '×', div: '÷' };
  var EXAMPLES = { add: [7856, 2397], sub: [5000, 1234], mul: [125, 37], div: [1000, 7] };

  function $(id) { return document.getElementById(id); }

  var m = new PascalineMachine($('machine'));
  var op = 'add';
  var lastResult = null;      // { op, A, B, res } or { stopped: true }
  var quotient = null;
  var manualBusy = false;

  /* ------------------------------------------------------------ runner */
  var runner = { active: false, paused: false, stepMode: false, cancelled: false, wake: null };
  function Cancelled() {}

  function gate() {
    if (runner.cancelled) return Promise.reject(new Cancelled());
    if (!(runner.stepMode || runner.paused)) return Promise.resolve();
    return new Promise(function (resolve) {
      runner.wake = resolve;
      updateButtons();
      renderStatus();
    }).then(function () {
      runner.wake = null;
      updateButtons();
      renderStatus();
      if (runner.cancelled) throw new Cancelled();
    });
  }
  function wake() { if (runner.wake) runner.wake(); }

  /* ------------------------------------------------------------ log */
  var entries = [];
  var logEl = $('log');

  function resolveParams(p) {
    var o = {};
    Object.keys(p || {}).forEach(function (k) { o[k] = p[k]; });
    if (typeof o.place === 'number') o.place = t('place.' + o.place);
    return o;
  }
  function entryNode(e) {
    var li = document.createElement('li');
    li.className = 'log-' + (e.kind || 'step');
    li.textContent = t(e.key, resolveParams(e.params));
    return li;
  }
  function log(key, params, kind) {
    var e = { key: key, params: params || {}, kind: kind || 'step' };
    entries.push(e);
    var empty = logEl.querySelector('.log-empty');
    if (empty) empty.remove();
    logEl.appendChild(entryNode(e));
    logEl.scrollTop = logEl.scrollHeight;
  }
  function renderLog() {
    logEl.innerHTML = '';
    if (!entries.length) {
      var li = document.createElement('li');
      li.className = 'log-empty';
      li.textContent = t('log.empty');
      logEl.appendChild(li);
      return;
    }
    entries.forEach(function (e) { logEl.appendChild(entryNode(e)); });
    logEl.scrollTop = logEl.scrollHeight;
  }
  function snapshot(carries) {
    var d = fmt6(m.displayed());
    if (carries > 0) log('log.snap.c', { d: d, n: carries }, 'snap');
    else log('log.snap', { d: d }, 'snap');
  }

  m.on('overflow', function () { log('log.overflow', {}, 'warn'); });

  /* ------------------------------------------------------------ display / mode */
  function renderDisplay() {
    $('outDisplay').textContent = fmt6(m.displayed());
    $('modeText').textContent = t(m.comp ? 'mode.comp' : 'mode.direct');
  }
  m.on('change', renderDisplay);

  /* ------------------------------------------------------------ operation choice */
  function setOp(newOp) {
    op = newOp;
    document.querySelectorAll('.op-tabs button').forEach(function (b) {
      var on = b.getAttribute('data-op') === op;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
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
    b.addEventListener('click', function () { if (!runner.active) setOp(b.getAttribute('data-op')); });
  });

  /* ------------------------------------------------------------ input */
  function parse(v) {
    v = String(v).replace(/[\s ]/g, '');
    if (!/^\d{1,6}$/.test(v)) return null;
    return parseInt(v, 10);
  }
  function showError(key) { var e = $('inputErr'); e.textContent = t(key); e.dataset.key = key; e.hidden = false; }
  function hideError() { var e = $('inputErr'); e.hidden = true; e.dataset.key = ''; }

  /* ------------------------------------------------------------ results */
  function renderResult() {
    var st = $('outStatus');
    st.className = 'status';
    $('rowQuot').hidden = quotient == null;
    if (quotient != null) $('outQuot').textContent = fmt(quotient);

    if (runner.active) {
      $('outExpected').textContent = expectedText();
      if (runner.wake) st.textContent = t(runner.paused ? 'status.paused' : 'status.waiting');
      else st.textContent = t('status.running');
      st.classList.add('info');
      return;
    }
    if (!lastResult) { $('outExpected').textContent = t('res.none'); st.textContent = ''; return; }
    if (lastResult.stopped) { $('outExpected').textContent = expectedText(); st.textContent = t('status.stopped'); return; }

    var r = lastResult.res, o = lastResult.op;
    $('outExpected').textContent = expectedText();
    if (o === 'div') {
      var okDiv = r.quotient === r.exact && r.shown === r.exactRem;
      st.textContent = okDiv ? t('status.div', { q: fmt(r.quotient), r: fmt(r.shown) }) : t('status.mismatch');
      st.classList.add(okDiv ? 'ok' : 'err');
    } else if (r.exact > MAX) {
      st.textContent = t('status.overflow', { value: fmt(r.exact), shown: fmt6(r.shown) });
      st.classList.add('warn');
    } else if (r.exact < 0) {
      var ok = r.shown === r.exact + MAX + 1;
      st.textContent = ok ? t('status.negative', { value: '−' + fmt(-r.exact), shown: fmt6(r.shown), abs: fmt(-r.exact) }) : t('status.mismatch');
      st.classList.add(ok ? 'info' : 'err');
    } else {
      var same = r.shown === r.exact;
      st.textContent = t(same ? 'status.match' : 'status.mismatch');
      st.classList.add(same ? 'ok' : 'err');
    }
  }
  function expectedText() {
    var L = lastResult || {};
    var o = L.op || op, A = L.A, B = L.B;
    if (A == null) return t('res.none');
    if (o === 'div') {
      return fmt(A) + ' ÷ ' + fmt(B) + ' = ' + fmt(Math.floor(A / B)) + ', ' + t('res.remainder') + ' ' + fmt(A % B);
    }
    var v = o === 'add' ? A + B : o === 'sub' ? A - B : A * B;
    return fmt(A) + ' ' + SYMBOLS[o] + ' ' + fmt(B) + ' = ' + (v < 0 ? '−' + fmt(-v) : fmt(v));
  }
  function renderStatus() { renderResult(); }

  /* ------------------------------------------------------------ buttons state */
  function updateButtons() {
    var busy = runner.active;
    $('btnRun').disabled = busy || manualBusy;
    $('btnExample').disabled = busy;
    $('btnClear').disabled = busy || manualBusy;
    $('btnMode').disabled = busy || manualBusy;
    $('inA').disabled = busy;
    $('inB').disabled = busy;
    document.querySelectorAll('.op-tabs button').forEach(function (b) { b.disabled = busy; });
    $('btnPause').disabled = !busy || runner.stepMode;
    $('btnPause').textContent = t(runner.paused ? 'btn.resume' : 'btn.pause');
    $('btnNext').disabled = !(busy && runner.wake);
    $('btnStop').disabled = !busy;
    m.setLocked(busy || manualBusy);
  }

  /* ------------------------------------------------------------ run */
  function run() {
    if (runner.active) return;
    var A = parse($('inA').value), B = parse($('inB').value);
    if (A == null || B == null) { showError('err.range'); return; }
    if (op === 'div' && B === 0) { showError('err.div0'); return; }
    hideError();
    $('inA').value = A;
    $('inB').value = B;

    entries = [];
    renderLog();
    quotient = null;
    lastResult = { op: op, A: A, B: B, pending: true };
    runner.active = true;
    runner.cancelled = false;
    runner.paused = false;
    updateButtons();
    renderResult();

    var thisOp = op;
    var ctx = {
      m: m, gate: gate, log: log, snapshot: snapshot,
      setQuotient: function (q) { quotient = q; renderResult(); }
    };
    Ops[thisOp](ctx, A, B).then(function (res) {
      lastResult = { op: thisOp, A: A, B: B, res: res };
      log('log.done', { d: fmt6(m.displayed()) }, 'done');
    }, function (err) {
      if (err instanceof Cancelled) {
        lastResult = { op: thisOp, A: A, B: B, stopped: true };
        log('log.stopped', {}, 'warn');
      } else {
        console.error(err);
      }
    }).then(function () {
      runner.active = false;
      runner.paused = false;
      runner.wake = null;
      updateButtons();
      renderResult();
    });
  }

  $('btnRun').addEventListener('click', run);
  ['inA', 'inB'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    $(id).addEventListener('input', hideError);
  });
  $('btnExample').addEventListener('click', function () {
    $('inA').value = EXAMPLES[op][0];
    $('inB').value = EXAMPLES[op][1];
    hideError();
  });
  $('btnClear').addEventListener('click', function () {
    if (runner.active || manualBusy) return;
    m.clear();
    quotient = null;
    lastResult = null;
    log('log.clear');
    renderResult();
  });
  $('btnPause').addEventListener('click', function () {
    if (!runner.active) return;
    runner.paused = !runner.paused;
    if (!runner.paused) wake();
    updateButtons();
    renderResult();
  });
  $('btnNext').addEventListener('click', wake);
  $('btnStop').addEventListener('click', function () {
    if (!runner.active) return;
    runner.cancelled = true;
    wake();
  });
  $('chkStep').addEventListener('change', function (e) {
    runner.stepMode = e.target.checked;
    if (runner.stepMode) runner.paused = false;
    else if (!runner.paused) wake();
    updateButtons();
    renderResult();
  });
  $('btnClearLog').addEventListener('click', function () { entries = []; renderLog(); });

  /* ------------------------------------------------------------ speed */
  var speedEl = $('speed');
  function applySpeed() {
    var i = parseInt(speedEl.value, 10);
    m.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  speedEl.addEventListener('input', applySpeed);

  /* ------------------------------------------------------------ hand operation */
  function toggleMode(source) {
    if (runner.active || manualBusy) return;
    manualBusy = true;
    updateButtons();
    var on = !m.comp;
    m.setComplement(on).then(function () {
      log(on ? 'log.mode.manual.comp' : 'log.mode.manual.direct');
      snapshot(0);
      manualBusy = false;
      updateButtons();
    });
  }
  $('btnMode').addEventListener('click', toggleMode);
  m.on('userToggle', toggleMode);

  m.on('userDial', function (i, d) {
    if (runner.active || manualBusy) return;
    manualBusy = true;
    updateButtons();
    var c0 = m.carryCount;
    m.dial(i, d).then(function () {
      log('log.manual', { d: d, place: i });
      snapshot(m.carryCount - c0);
      manualBusy = false;
      updateButtons();
    });
  });

  /* ------------------------------------------------------------ history & fullscreen */
  var dlg = $('historyDlg');
  $('btnHistory').addEventListener('click', function () { dlg.showModal(); });
  $('btnCloseHist').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  var btnFull = $('btnFull');
  function fullLabel() { btnFull.textContent = t(document.fullscreenElement ? 'btn.exitFullscreen' : 'btn.fullscreen'); }
  btnFull.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(function () {});
  });
  document.addEventListener('fullscreenchange', fullLabel);

  /* ------------------------------------------------------------ language */
  function renderAllTexts() {
    m.updateLabels(t);
    renderOpTexts();
    renderDisplay();
    renderLog();
    renderResult();
    applySpeed();
    updateButtons();
    fullLabel();
    var err = $('inputErr');
    if (!err.hidden && err.dataset.key) err.textContent = t(err.dataset.key);
  }
  I18N.onChange(renderAllTexts);

  /* ------------------------------------------------------------ start */
  I18N.init();
  setOp('add');
  renderAllTexts();
})();
