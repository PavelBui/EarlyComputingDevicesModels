/* Difference Engine page: polynomial setup, difference table, crank cycles, printing, check, manual use. */
(function () {
  'use strict';
  var t = UI.t, fmt = UI.fmt;
  var SPEEDS = [900, 450, 200, 70, 0];
  var NCOL = DEMachine.NCOL, MOD = DEMachine.MOD;
  var SUP = ['', '¹', '²', '³', '⁴'];
  var PRESETS = {
    euler: { a: [41, 1, 1, 0, 0], x0: 0, n: 12 },
    square: { a: [0, 0, 1, 0, 0], x0: 1, n: 10 },
    cube: { a: [0, 0, 0, 1, 0], x0: 1, n: 10 },
    quad: { a: [1, 3, 2, 0, 0], x0: 0, n: 10 },
    custom: { a: [1, 0, 0, 0, 1], x0: 0, n: 8 }
  };
  var COEF_IDS = ['a0', 'a1', 'a2', 'a3', 'a4'];
  function $(id) { return document.getElementById(id); }

  var m = new DEMachine($('machine'));
  var log = new UI.LogView($('log'), { placeKeys: ['place'], placePrefix: 'de.place.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var preset = 'euler';
  /*
   * cur: the current table. {a, x0, n, x (last printed x or null), rows: [{x, vals, exact, ok, first}],
   * state: 'pending' | 'done' | 'stopped'}. x becomes null when the wheels were changed by hand.
   */
  var cur = null;

  function gate() { return runner.gate(); }

  /* ---------------------------------------------------------------- mathematics */
  function colName(c) { return c === 0 ? 'f' : 'Δ' + SUP[c]; }
  function polyEval(a, x) { var v = 0; for (var i = 4; i >= 0; i--) v = v * x + a[i]; return v; }
  function degree(a) { for (var i = 4; i > 0; i--) if (a[i]) return i; return 0; }
  function polyText(a) {
    var parts = [];
    for (var i = 4; i >= 0; i--) {
      if (!a[i]) continue;
      var p = i === 0 ? '' : (i === 1 ? 'x' : 'x' + SUP[i]);
      parts.push((a[i] === 1 && i > 0 ? '' : String(a[i])) + p);
    }
    return parts.length ? parts.join(' + ') : '0';
  }
  /** Hand computation: f(x0 … x0+d) and their differences; initial wheel values; the largest number met. */
  function plan(a, x0, n) {
    var d = degree(a), D = [[]], max = 0, r, k;
    for (k = 0; k <= d; k++) D[0].push(polyEval(a, x0 + k));
    for (r = 1; r <= d; r++) {
      D.push([]);
      for (k = 0; k <= d - r; k++) D[r].push(D[r - 1][k + 1] - D[r - 1][k]);
    }
    D.forEach(function (row) { row.forEach(function (v) { if (v > max) max = v; }); });
    var init = [];
    for (var c = 0; c < NCOL; c++) init.push(c <= d ? D[c][0] : 0);
    var v = init.slice();
    for (var i = 1; i < n; i++) {
      for (k = 0; k < NCOL - 1; k++) { v[k] += v[k + 1]; if (v[k] > max) max = v[k]; }
    }
    return { d: d, D: D, init: init, max: max };
  }

  /* ---------------------------------------------------------------- input */
  function readInputs() {
    var a = [];
    for (var i = 0; i < 5; i++) {
      var s = $(COEF_IDS[i]).value.replace(/\s/g, '');
      if (!/^\d{1,4}$/.test(s)) return { err: 'err.coef' };
      a.push(parseInt(s, 10));
    }
    var xs = $('inX0').value.replace(/\s/g, '');
    if (!/^\d{1,4}$/.test(xs)) return { err: 'err.x0' };
    var ns = $('inN').value.replace(/\s/g, '');
    var n = /^\d{1,2}$/.test(ns) ? parseInt(ns, 10) : 0;
    if (n < 1 || n > 30) return { err: 'err.lines' };
    return { a: a, x0: parseInt(xs, 10), n: n };
  }
  var errParams = null;
  function showError(key, params) {
    var e = $('inputErr'); e.dataset.key = key; errParams = params || null;
    e.textContent = t(key, errParams); e.hidden = false;
  }
  function hideError() { $('inputErr').hidden = true; $('inputErr').dataset.key = ''; }

  function fillInputs(p) {
    for (var i = 0; i < 5; i++) $(COEF_IDS[i]).value = p.a[i];
    $('inX0').value = p.x0;
    $('inN').value = p.n;
    renderPreview();
  }
  function setPreset(p, fill) {
    preset = p;
    document.querySelectorAll('.de-presets button').forEach(function (b) { b.classList.toggle('active', b.dataset.preset === p); });
    if (fill) fillInputs(PRESETS[p]);
    $('opHint').textContent = t('op.hint.' + preset);
    hideError();
  }
  function renderPreview() {
    var a = [];
    for (var i = 0; i < 5; i++) a.push(parseInt($(COEF_IDS[i]).value, 10) || 0);
    $('polyPreview').textContent = 'f(x) = ' + polyText(a);
  }
  document.querySelectorAll('.de-presets button').forEach(function (b) {
    b.addEventListener('click', function () { if (!runner.active) setPreset(b.dataset.preset, true); });
  });
  COEF_IDS.forEach(function (id) {
    $(id).addEventListener('input', function () {
      hideError();
      if (preset !== 'custom') setPreset('custom', false);
      renderPreview();
    });
  });
  ['inX0', 'inN'].concat(COEF_IDS).forEach(function (id) {
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    $(id).addEventListener('input', hideError);
  });

  /* ---------------------------------------------------------------- difference table */
  function rowNode(r) {
    var tr = document.createElement('tr');
    if (r.first) { tr.className = 'first'; tr.title = t('tbl.first'); }
    function td(text, cls) { var c = document.createElement('td'); c.textContent = text; if (cls) c.className = cls; tr.appendChild(c); }
    td(r.x == null ? '—' : String(r.x));
    for (var c = 0; c < NCOL; c++) td(fmt(r.vals[c]), c === 0 ? 'f' : '');
    if (r.ok == null) td('—', 'chk');
    else td(r.ok ? '✓' : '✗ ' + fmt(r.exact), 'chk ' + (r.ok ? 'ok' : 'bad'));
    return tr;
  }
  function renderTable() {
    var body = $('tableBody');
    body.innerHTML = '';
    if (!cur || !cur.rows.length) {
      var tr = document.createElement('tr'), c = document.createElement('td');
      c.colSpan = 7; c.className = 'empty'; c.textContent = t('tbl.empty');
      tr.appendChild(c); body.appendChild(tr);
      return;
    }
    cur.rows.forEach(function (r) { body.appendChild(rowNode(r)); });
    $('tableWrap').scrollTop = $('tableWrap').scrollHeight;
  }
  function addRow(r) {
    cur.rows.push(r);
    var body = $('tableBody');
    if (cur.rows.length === 1) body.innerHTML = '';
    var tr = rowNode(r);
    tr.classList.add('new');
    body.appendChild(tr);
    $('tableWrap').scrollTop = $('tableWrap').scrollHeight;
  }

  /** Print the f column with x, write the table row, check against direct evaluation. */
  async function printLine(x, first) {
    var f = m.value(0);
    await m.print(x, f);
    var row = { x: x, vals: m.values(), first: !!first, ok: null, exact: null };
    if (x != null && cur && cur.a) {
      row.exact = polyEval(cur.a, x);
      row.ok = row.exact === f;
      cur.x = x;
    }
    if (cur) addRow(row);
    if (row.ok == null) log.add('de.printNoX', { f: fmt(f) });
    else log.add(row.ok ? 'de.print' : 'de.printBad', { x: x, f: fmt(f), e: fmt(row.exact) }, row.ok ? 'step' : 'warn');
    renderResult();
  }

  /* ---------------------------------------------------------------- the calculation */
  async function job(P) {
    var a = P.a, x0 = P.x0, n = P.n, d = P.d, D = P.D, r, k;
    await gate(); await m.clearAll(); log.add('de.clearAll');
    // 1. the first rows of the table by hand
    log.add('de.hand.title', { d: d, k: d + 1 }, 'title');
    for (k = 0; k <= d; k++) log.add('de.hand.f', { x: x0 + k, v: fmt(D[0][k]) }, 'sub');
    for (r = 1; r <= d; r++) {
      var parts = [];
      for (k = 0; k < D[r].length; k++) parts.push(fmt(D[r - 1][k + 1]) + ' − ' + fmt(D[r - 1][k]) + ' = ' + fmt(D[r][k]));
      log.add('de.hand.diff', { c: colName(r), list: parts.join(';  ') }, 'sub');
    }
    if (d === 0) log.add('de.hand.const', {}, 'sub');
    else log.add('de.hand.constD', { c: colName(d), v: fmt(D[d][0]) }, 'sub');
    if (d < 4) log.add('de.hand.zero', { c: colName(d + 1) }, 'sub');
    // 2. set the wheels
    await gate(); await m.setColumns(P.init);
    log.add('de.set', { f: fmt(P.init[0]), d1: fmt(P.init[1]), d2: fmt(P.init[2]), d3: fmt(P.init[3]), d4: fmt(P.init[4]) });
    await printLine(x0, true);
    // 3. crank cycles
    for (var i = 1; i < n; i++) {
      log.add('de.cycle', { n: i, x: x0 + i }, 'title');
      for (k = 0; k < NCOL - 1; k++) {
        await gate();
        var res = await m.add(k);
        log.add(res.carries ? 'de.addC' : 'de.add',
          { t: colName(k), s: colName(k + 1), o: fmt(res.old), a: fmt(res.add), v: fmt(res.value), c: res.carries }, 'sub');
        if (res.wrap) log.add('de.wrap', { c: colName(k) }, 'warn');
      }
      await printLine(x0 + i);
    }
  }

  function run() {
    if (runner.active || m._busy) return;
    var I = readInputs();
    if (I.err) { showError(I.err); return; }
    var P = plan(I.a, I.x0, I.n);
    if (P.max >= MOD) { showError('err.overflow', { v: fmt(P.max) }); return; }
    hideError();
    P.a = I.a; P.x0 = I.x0; P.n = I.n;
    log.clear();
    cur = { a: I.a, x0: I.x0, n: I.n, x: null, rows: [], state: 'pending' };
    renderTable();
    log.add('de.title', { p: polyText(I.a), x0: I.x0, n: I.n, x1: I.x0 + I.n - 1 }, 'title');
    var mine = cur;
    runner.run(function () { return job(P); }).then(function () {
      mine.state = 'done';
      log.add('log.done', {}, 'done');
      renderResult();
    }, function (err) {
      if (err instanceof UI.Cancelled) {
        mine.state = 'stopped';
        mine.x = null;
        log.add('log.stopped', {}, 'warn');
        renderResult();
      } else { console.error(err); }
    });
  }
  $('btnRun').addEventListener('click', run);
  $('btnClear').addEventListener('click', function () {
    if (runner.active || m._busy) return;
    m.clearAll().then(function () { cur = null; log.add('de.clearAll'); renderTable(); renderResult(); });
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- result */
  function renderRegs() {
    var dl = $('outRegs');
    dl.innerHTML = '';
    for (var c = 0; c < NCOL; c++) {
      var dt = document.createElement('dt'); dt.textContent = colName(c);
      var dd = document.createElement('dd'); dd.textContent = fmt(m.value(c));
      dl.appendChild(dt); dl.appendChild(dd);
    }
  }
  function lastRow() { return cur && cur.rows.length ? cur.rows[cur.rows.length - 1] : null; }
  function renderResult() {
    renderRegs();
    var lr = lastRow();
    $('outPoly').textContent = cur && cur.a ? 'f(x) = ' + polyText(cur.a) : '—';
    $('outLast').textContent = lr ? (lr.x == null ? fmt(lr.vals[0]) : 'f(' + lr.x + ') = ' + fmt(lr.vals[0])) : '—';
    $('outLines').textContent = cur && cur.a ? t('res.linesVal', { k: cur.rows.length, n: cur.n }) : (cur ? String(cur.rows.length) : '—');
    $('outExpected').textContent = lr && lr.exact != null ? t('res.checkVal', { x: lr.x, v: fmt(lr.exact) }) : t('res.none');
    var st = $('outStatus');
    st.className = 'status';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!cur || cur.state === 'pending') { st.textContent = ''; return; }
    if (cur.state === 'stopped') { st.textContent = t('status.stopped'); return; }
    if (cur.state === 'manual') { st.textContent = t('status.manual'); st.classList.add('info'); return; }
    var checked = cur.rows.filter(function (r) { return r.ok != null; });
    var bad = checked.filter(function (r) { return !r.ok; }).length;
    st.textContent = t(bad ? 'status.mismatch' : 'status.match', { n: checked.length, b: bad });
    st.classList.add(bad ? 'err' : 'ok');
  }
  m.on('change', renderRegs);

  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnClear', 'inX0', 'inN'].concat(COEF_IDS).forEach(function (id) { $(id).disabled = busy; });
    document.querySelectorAll('.de-presets button').forEach(function (b) { b.disabled = busy; });
    m.setLocked(busy);
  }

  /* ---------------------------------------------------------------- manual use */
  m.on('user', function (type, data) {
    if (type === 'set') {
      log.add('de.m.set', { c: colName(data.c), place: data.j, d: data.d, v: fmt(m.value(data.c)) });
      if (!cur) cur = { a: null, n: 0, x: null, rows: [], state: 'manual' };
      else { cur.x = null; if (cur.a) cur.state = 'manual'; }
    } else if (type === 'crank') {
      var rs = data.results;
      log.add('de.m.crank', { f: fmt(m.value(0)), d1: fmt(m.value(1)), d2: fmt(m.value(2)), d3: fmt(m.value(3)) }, 'title');
      rs.forEach(function (res, k) {
        if (res.wrap) log.add('de.wrap', { c: colName(k) }, 'warn');
      });
      if (!cur) cur = { a: null, n: 0, x: null, rows: [], state: 'manual' };
      var x = (cur.a && cur.x != null) ? cur.x + 1 : null;
      if (x != null) { cur.n = Math.max(cur.n, cur.rows.length + 1); }
      else if (cur.a) cur.state = 'manual';
      printLine(x);
    } else if (type === 'clear') {
      cur = null;
      log.add('de.clearAll');
      renderTable();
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
    $('opHint').textContent = t('op.hint.' + preset);
    applySpeed();
    var e = $('inputErr');
    if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key, errParams);
    log.render();
    renderTable();
    renderResult();
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  setPreset('euler', true);
  renderAll();

  // for automated checks
  window.DEApp = { polyEval: polyEval, plan: plan, polyText: polyText, machine: m, runner: runner, state: function () { return cur; } };
})();
