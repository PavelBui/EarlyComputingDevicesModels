/*
 * Page controller shared by the abacus models.
 * opts: {
 *   ab: BeadAbacus,
 *   maxValue: largest number allowed for inputs and results,
 *   examples: { add: [A, B], sub: [A, B] },
 *   renderReading(): refresh the device-specific reading in the Result panel,
 *   valueText(): the abacus value as text for the log
 * }
 */
(function () {
  'use strict';
  var t = UI.t, fmt = UI.fmt;
  var SPEEDS = [700, 330, 140, 50, 0];
  var SYMBOLS = { add: '+', sub: '−' };

  window.AbacusApp = function (opts) {
    var ab = opts.ab;
    function $(id) { return document.getElementById(id); }
    var op = 'add';
    var last = null;   // {op, A, B, res} | {op, A, B, stopped}

    var log = new UI.LogView($('log'), { placeKeys: ['place', 'left'], placePrefix: 'abp.' });
    var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
    var updatePlayback = UI.bindPlayback(runner);
    var manualBusy = false;

    function snapshot() { log.add('log.snap', { v: opts.valueText() }, 'snap'); }

    /* ---------- operation choice */
    function setOp(o) {
      op = o;
      document.querySelectorAll('.op-tabs button').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-op') === op);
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

    /* ---------- input */
    var maxDigits = String(opts.maxValue).length;
    function parse(v) {
      v = String(v).replace(/[\s ]/g, '');
      if (!new RegExp('^\\d{1,' + maxDigits + '}$').test(v)) return null;
      var n = parseInt(v, 10);
      return n <= opts.maxValue ? n : null;
    }
    function showError(key, params) { var e = $('inputErr'); e.dataset.key = key; e.dataset.params = JSON.stringify(params || {}); e.textContent = t(key, params); e.hidden = false; }
    function hideError() { $('inputErr').hidden = true; $('inputErr').dataset.key = ''; }

    /* ---------- result */
    function expectedText() {
      if (!last) return t('res.none');
      var v = last.op === 'add' ? last.A + last.B : last.A - last.B;
      return fmt(last.A) + ' ' + SYMBOLS[last.op] + ' ' + fmt(last.B) + ' = ' + fmt(v);
    }
    function renderResult() {
      opts.renderReading();
      var st = $('outStatus');
      st.className = 'status';
      $('outExpected').textContent = expectedText();
      if (runner.active) {
        st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
        st.classList.add('info');
        return;
      }
      if (!last || last.pending) { st.textContent = ''; return; }
      if (last.stopped) { st.textContent = t('status.stopped'); return; }
      var ok = last.res.shown === last.res.exact;
      st.textContent = t(ok ? 'status.match' : 'status.mismatch');
      st.classList.add(ok ? 'ok' : 'err');
    }

    function updateButtons() {
      var busy = runner.active;
      ['btnRun', 'btnClear'].forEach(function (id) { $(id).disabled = busy || manualBusy; });
      ['btnExample', 'inA', 'inB'].forEach(function (id) { $(id).disabled = busy; });
      document.querySelectorAll('.op-tabs button').forEach(function (b) { b.disabled = busy; });
      ab.setLocked(busy || manualBusy);
    }

    /* ---------- run */
    function run() {
      if (runner.active) return;
      var A = parse($('inA').value), B = parse($('inB').value);
      if (A == null || B == null) { showError('err.range'); return; }
      if (op === 'sub' && B > A) { showError('err.neg'); return; }
      if (op === 'add' && A + B > opts.maxValue) { showError('err.sum'); return; }
      hideError();
      $('inA').value = A;
      $('inB').value = B;
      log.clear();
      var thisOp = op;
      last = { op: thisOp, A: A, B: B, pending: true };
      var ctx = { ab: ab, gate: function () { return runner.gate(); }, log: function (k, p, kind) { log.add(k, p, kind); }, snapshot: snapshot };
      runner.run(function () { return AbacusOps[thisOp](ctx, A, B); }).then(function (res) {
        last = { op: thisOp, A: A, B: B, res: res };
        log.add('log.done', { v: opts.valueText() }, 'done');
        renderResult();
      }, function (err) {
        ab.highlight(-1);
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
      $('inA').value = opts.examples[op][0];
      $('inB').value = opts.examples[op][1];
      hideError();
    });
    $('btnClear').addEventListener('click', function () {
      if (runner.active || manualBusy) return;
      ab.clear(true);
      ab.highlight(-1);
      last = null;
      log.add('ab.clear');
      renderResult();
    });
    $('btnClearLog').addEventListener('click', function () { log.clear(); });

    /* ---------- speed */
    function applySpeed() {
      var i = parseInt($('speed').value, 10);
      ab.setSpeed(SPEEDS[i]);
      $('speedVal').textContent = t('speed.' + i);
    }
    $('speed').addEventListener('input', applySpeed);

    /* ---------- hand operation */
    ab.on('userBead', function (ci, si, k) {
      if (runner.active || manualBusy) return;
      manualBusy = true;
      updateButtons();
      var c = ab.countAfterTouch(ci, si, k);
      ab.highlight(ci);
      ab.setCount(ci, si, c, true).then(function () {
        var col = ab.columns[ci];
        if (col.digit != null) log.add('log.manual', { place: col.digit, d: ab.digitValue(col.digit) });
        else log.add('log.manualOther', { v: opts.valueText() });
        manualBusy = false;
        ab.highlight(-1);
        updateButtons();
      });
    });
    ab.on('change', function () { opts.renderReading(); });

    /* ---------- language */
    function renderAll() {
      renderOpTexts();
      log.render();
      renderResult();
      applySpeed();
      updatePlayback();
      var e = $('inputErr');
      if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key, JSON.parse(e.dataset.params || '{}'));
      if (opts.onLang) opts.onLang();
    }
    I18N.onChange(renderAll);

    UI.initPage();
    I18N.init();
    setOp('add');
    $('inA').value = opts.examples.add[0];
    $('inB').value = opts.examples.add[1];
    renderAll();
    updateButtons();
  };
})();
