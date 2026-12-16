/* Turing machine page: built-in programs, run / step / check, manual use, transition table editor. */
(function () {
  'use strict';
  var t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var LIMIT = 10000;       // step limit for one run
  var LOG_MAX = 300;       // steps written to the log
  var MAX_STATES = 10;
  var BLANK = TuringMachine.BLANK, HALT = TuringMachine.HALT;
  function $(id) { return document.getElementById(id); }
  function show(s) { return s === BLANK ? '□' : s; }
  function showTape(s) { return s ? s.replace(/_/g, '□') : t('res.empty'); }
  function ones(k) { return new Array(k + 1).join('1'); }

  /* ---------------------------------------------------------------- built-in programs
   * rows: one object per state, symbol -> 'w M n' with n = state index or H (HALT).
   * expected(input) -> { tape, steps? } computed in plain JS, or null (no check). */
  var PROGRAMS = {
    inc: {
      sym: '+1', symbols: ['_', '0', '1'], states: ['q0', 'q1', 'q2'],
      rows: [
        { '0': '0R0', '1': '1R0', '_': '_L1' },
        { '1': '0L1', '0': '1L2', '_': '1L2' },
        { '0': '0L2', '1': '1L2', '_': '_RH' }
      ],
      input: '1011', re: /^[01]{0,32}$/,
      expected: function (s) {
        var n = s ? BigInt('0b' + s) : BigInt(0), m = n + BigInt(1);
        var out = m.toString(2);
        while (out.length < s.length) out = '0' + out;
        return { tape: out, text: t('res.exp.inc', { t: out, a: n.toString(), b: m.toString() }) };
      }
    },
    add: {
      sym: '1+1', symbols: ['_', '1', '+'], states: ['q0', 'q1', 'q2', 'q3'],
      rows: [
        { '1': '1R0', '+': '1R1' },
        { '1': '1R1', '_': '_L2' },
        { '1': '_L3' },
        { '1': '1L3', '_': '_RH' }
      ],
      input: '111+11', re: /^1{0,20}\+1{0,20}$/,
      expected: function (s) {
        var p = s.split('+'), a = p[0].length, b = p[1].length;
        return { tape: ones(a + b), text: t('res.exp.add', { t: showTape(ones(a + b)), a: a, b: b, c: a + b }) };
      }
    },
    parity: {
      sym: 'E|O', symbols: ['_', '0', '1', 'E', 'O'], states: ['q0', 'q1'],
      rows: [
        { '0': '0R0', '1': '1R1', '_': 'ERH' },
        { '0': '0R1', '1': '1R0', '_': 'ORH' }
      ],
      input: '1101', re: /^[01]{0,32}$/,
      expected: function (s) {
        var k = s.replace(/0/g, '').length, even = k % 2 === 0;
        var out = s + (even ? 'E' : 'O');
        return { tape: out, text: t('res.exp.parity', { t: out, k: k, w: t(even ? 'res.even' : 'res.odd') }) };
      }
    },
    copy: {
      sym: '1□1', symbols: ['_', '1', 'X'], states: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5'],
      rows: [
        { '1': 'XR1', '_': '_L5' },
        { '1': '1R1', '_': '_R2' },
        { '1': '1R2', '_': '1L3' },
        { '1': '1L3', '_': '_L4' },
        { '1': '1L4', 'X': 'XR0' },
        { 'X': '1L5', '_': '_RH' }
      ],
      input: '111', re: /^1{0,12}$/,
      expected: function (s) {
        var n = s.length, out = n ? ones(n) + '_' + ones(n) : '';
        return { tape: out, text: t('res.exp.copy', { t: showTape(out), n: n }) };
      }
    },
    bb: {
      sym: 'Σ(3)', symbols: ['_', '1'], states: ['A', 'B', 'C'],
      rows: [
        { '_': '1R1', '1': '1RH' },
        { '_': '_R2', '1': '1R1' },
        { '_': '1L2', '1': '1L0' }
      ],
      input: '', re: /^[_1]{0,20}$/,
      expected: function (s) {
        if (s.replace(/_/g, '')) return null;
        // Lin & Rado (1965): this machine leaves 6 ones after 14 steps (the halting step included).
        return { tape: '111111', steps: 14, text: t('res.exp.bb', { t: '111111', s: 14 }) };
      }
    }
  };
  var ORDER = ['inc', 'add', 'parity', 'copy', 'bb'];

  function buildTable(p) {
    return {
      symbols: p.symbols.slice(),
      states: p.states.slice(),
      rules: p.rows.map(function (row) {
        var r = {};
        Object.keys(row).forEach(function (s) {
          var v = row[s];
          r[s] = { w: v[0], m: v[1], n: v[2] === 'H' ? HALT : parseInt(v.slice(2), 10) };
        });
        return r;
      })
    };
  }

  /* ---------------------------------------------------------------- objects */
  var tm = new TuringMachine();
  var view = new TuringView($('machine'));
  var log = new UI.LogView($('log'), { placeKeys: ['m'], placePrefix: 'tu.move.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);

  var progId = 'inc';
  var table = null;
  var cfg = { input: '', pristine: true, edited: false, stopped: false };
  var logged = 0;
  var stepping = false;
  var editing = null;        // draft table while the editor is open
  var tableErrs = [];

  function speed() { return SPEEDS[parseInt($('speed').value, 10)]; }
  function stateName(i) { return i === HALT ? t('tu.halt') : table.states[i]; }

  /* ---------------------------------------------------------------- program choice */
  function buildTabs() {
    var host = $('progTabs');
    ORDER.forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.prog = id;
      var s = document.createElement('span'); s.className = 'sym'; s.textContent = PROGRAMS[id].sym;
      var n = document.createElement('span'); n.setAttribute('data-i18n', 'tu.prog.' + id);
      b.appendChild(s); b.appendChild(n);
      b.addEventListener('click', function () { if (!busy() && !editing) setProgram(id); });
      host.appendChild(b);
    });
  }
  function setProgram(id) {
    progId = id;
    document.querySelectorAll('#progTabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.prog === id); });
    table = buildTable(PROGRAMS[id]);
    tm.setTable(table);
    view.symbols = table.symbols;
    cfg.edited = false;
    $('inTape').value = PROGRAMS[id].input;
    renderProgTexts();
    hideError();
    log.clear();
    renderTable();
    resetTape(true);
  }
  function renderProgTexts() {
    $('progHint').textContent = t('tu.hint.' + progId);
    $('lblTape').textContent = t('tu.in.' + progId);
  }

  /* ---------------------------------------------------------------- input */
  function readInput() {
    var v = $('inTape').value.replace(/\s+/g, '').replace(/□/g, '_');
    if (!PROGRAMS[progId].re.test(v)) return null;
    return v;
  }
  function showError(key) {
    var e = $('inputErr'); e.dataset.key = key; e.textContent = t(key); e.hidden = false;
  }
  function hideError() { $('inputErr').hidden = true; $('inputErr').dataset.key = ''; }

  function resetTape(quiet) {
    var v = readInput();
    if (v == null) { showError('err.input.' + progId); return false; }
    hideError();
    $('inTape').value = v;
    cfg.input = v;
    cfg.pristine = true;
    cfg.stopped = false;
    tm.load(v);
    if (!quiet) log.add('tu.log.reset', { i: showTape(v), q: stateName(0) });
    renderAll();
    return true;
  }

  /* ---------------------------------------------------------------- one step */
  async function doStep(animate) {
    var rule = tm.nextRule();
    if (!rule) {
      if (!tm.halted()) {
        tm.stuck = true;
        log.add('tu.log.stuck', { q: stateName(tm.state), s: show(tm.read()) }, 'warn');
      }
      renderMachine();
      return false;
    }
    var info = { read: tm.read(), w: rule.w, m: rule.m };
    if (animate && speed()) { view.setSpeed(speed()); await view.animateStep(info); }
    var from = tm.state;
    tm.step();
    if (logged < LOG_MAX) {
      log.add(rule.n === HALT ? 'tu.log.stepHalt' : 'tu.log.step', {
        n: tm.steps, q: table.states[from], r: show(info.read), w: show(rule.w), m: rule.m === 'R' ? 1 : 0,
        q2: rule.n === HALT ? '' : table.states[rule.n]
      });
    } else if (logged === LOG_MAX) {
      log.add('tu.log.more', { n: LOG_MAX }, 'warn');
    }
    logged++;
    if (animate) renderMachine();
    if (tm.halted()) log.add('tu.log.halt', { n: tm.steps, t: showTape(tm.tapeString()) }, 'done');
    return true;
  }

  /* ---------------------------------------------------------------- run */
  function busy() { return runner.active || stepping || view._busy; }

  function run() {
    if (busy() || editing) return;
    if (!resetTape(true)) return;
    log.clear();
    logged = 0;
    log.add('tu.log.title.' + progId, { i: showTape(cfg.input) }, 'title');
    if (cfg.edited) log.add('tu.log.editedRun', {}, 'warn');
    runner.run(async function () {
      for (;;) {
        if (tm.halted() || tm.stuck) break;
        if (tm.steps >= LIMIT) { log.add('tu.log.limit', { n: UI.fmt(LIMIT) }, 'warn'); break; }
        await runner.gate();
        var anim = speed() > 0 || runner.stepMode || runner.paused;
        if (!(await doStep(anim))) break;
        if (!anim && tm.steps % 500 === 0) { renderMachine(); await UI.sleep(0); }
      }
    }).then(function () {
      renderAll();
    }, function (err) {
      if (err instanceof UI.Cancelled) {
        cfg.stopped = true;
        log.add('log.stopped', {}, 'warn');
        renderAll();
      } else { console.error(err); }
    });
  }

  async function stepOnce() {
    if (busy() || editing) return;
    if (tm.halted()) { log.add('tu.log.halted', {}, 'warn'); return; }
    if (tm.stuck) { log.add('tu.log.stuck', { q: stateName(tm.state), s: show(tm.read()) }, 'warn'); return; }
    stepping = true;
    updateButtons();
    try {
      if (!log.entries.length) logged = 0;
      await doStep(true);
    } finally {
      stepping = false;
      renderAll();
    }
  }

  /* ---------------------------------------------------------------- rendering */
  function renderMachine() {
    view.render(tm, stateName(tm.state));
    highlightTable();
    renderResult();
  }

  function renderResult() {
    if (!table) return;
    var halted = tm.halted();
    $('outState').textContent = stateName(tm.state);
    $('outState').classList.toggle('tu-halt', halted);
    $('outSteps').textContent = UI.fmt(tm.steps);
    $('outRead').textContent = show(tm.read());
    $('outTape').textContent = showTape(tm.tapeString());
    var exp = cfg.edited ? null : PROGRAMS[progId].expected(cfg.input);
    $('outExpected').textContent = cfg.edited ? t('res.exp.edited') : exp ? exp.text : t('res.exp.bbNone');
    var st = $('outStatus');
    st.className = 'status';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (halted) {
      if (cfg.edited || !exp) { st.textContent = t('status.haltNoCheck'); st.classList.add('info'); return; }
      if (!cfg.pristine) { st.textContent = t('status.haltManual'); st.classList.add('info'); return; }
      var ok = tm.tapeString() === exp.tape && (exp.steps == null || exp.steps === tm.steps);
      st.textContent = t(ok ? 'status.match' : 'status.mismatch', { n: tm.steps });
      st.classList.add(ok ? 'ok' : 'err');
      return;
    }
    if (tm.stuck) { st.textContent = t('status.stuck', { q: stateName(tm.state), s: show(tm.read()) }); st.classList.add('err'); return; }
    if (tm.steps >= LIMIT) { st.textContent = t('status.limit', { n: UI.fmt(tm.steps) }); st.classList.add('warn'); return; }
    if (cfg.stopped) { st.textContent = t('status.stopped'); return; }
    st.textContent = t(tm.steps ? 'status.midway' : 'status.ready');
  }

  /* ---------------------------------------------------------------- transition table (view) */
  function ruleText(r) {
    if (!r) return '—';
    return show(r.w) + ', ' + r.m + ', ' + stateName(r.n);
  }
  function renderTable() {
    var tbl = $('ruleTable');
    tbl.innerHTML = '';
    if (editing) { renderEditor(tbl); return; }
    var thead = tbl.createTHead(), hr = thead.insertRow();
    var th0 = document.createElement('th'); th0.textContent = t('tu.th.state'); hr.appendChild(th0);
    table.symbols.forEach(function (s) {
      var th = document.createElement('th');
      th.textContent = t('tu.th.read', { s: show(s) });
      hr.appendChild(th);
    });
    var tb = tbl.createTBody();
    table.states.forEach(function (name, i) {
      var tr = tb.insertRow();
      tr.dataset.state = i;
      var th = document.createElement('th');
      th.textContent = name;
      if (i === 0) { var sm = document.createElement('small'); sm.className = 'tu-start'; sm.textContent = t('tu.start'); th.appendChild(sm); }
      tr.appendChild(th);
      table.symbols.forEach(function (s) {
        var td = tr.insertCell();
        td.dataset.sym = s;
        var r = table.rules[i][s];
        td.textContent = ruleText(r);
        if (!r) td.classList.add('tu-none');
        if (r && r.n === HALT) td.classList.add('tu-tohalt');
      });
    });
    highlightTable();
  }
  function highlightTable() {
    if (editing) return;
    var tbl = $('ruleTable');
    tbl.querySelectorAll('tr.cur, td.cur, td.missing').forEach(function (n) { n.classList.remove('cur', 'missing'); });
    if (tm.halted()) return;
    var tr = tbl.querySelector('tbody tr[data-state="' + tm.state + '"]');
    if (!tr) return;
    tr.classList.add('cur');
    var sym = tm.read();
    tr.querySelectorAll('td').forEach(function (td) {
      if (td.dataset.sym === sym) td.classList.add(table.rules[tm.state][sym] ? 'cur' : 'missing');
    });
  }

  /* ---------------------------------------------------------------- transition table (editor) */
  function draftFrom(tb) {
    return {
      symbols: tb.symbols.slice(),
      states: tb.states.slice(),
      rules: tb.rules.map(function (row) {
        var r = {};
        tb.symbols.forEach(function (s) {
          var x = row[s];
          r[s] = x ? { w: x.w, m: x.m, n: x.n === HALT ? 'H' : String(x.n) } : { w: '', m: '', n: '' };
        });
        return r;
      })
    };
  }
  function select(options, value, onChange) {
    var sel = document.createElement('select');
    options.forEach(function (o) {
      var op = document.createElement('option');
      op.value = o[0]; op.textContent = o[1];
      sel.appendChild(op);
    });
    sel.value = value;
    sel.addEventListener('change', function () { onChange(sel.value); });
    return sel;
  }
  function renderEditor(tbl) {
    var d = editing;
    var thead = tbl.createTHead(), hr = thead.insertRow();
    var th0 = document.createElement('th'); th0.textContent = t('tu.th.state'); hr.appendChild(th0);
    d.symbols.forEach(function (s) {
      var th = document.createElement('th'); th.textContent = t('tu.th.read', { s: show(s) }); hr.appendChild(th);
    });
    var tb = tbl.createTBody();
    var symOpts = [['', '—']].concat(d.symbols.map(function (s) { return [s, show(s)]; }));
    var movOpts = [['', '—'], ['L', 'L'], ['R', 'R']];
    var nextOpts = [['', '—']].concat(d.states.map(function (n, i) { return [String(i), n || '?']; }), [['H', t('tu.halt')]]);
    d.states.forEach(function (name, i) {
      var tr = tb.insertRow();
      var th = document.createElement('th');
      var inp = document.createElement('input');
      inp.className = 'tu-name'; inp.value = name; inp.maxLength = 6;
      inp.setAttribute('aria-label', t('tu.th.state'));
      inp.addEventListener('input', function () { d.states[i] = inp.value.trim(); });
      inp.addEventListener('change', function () { renderTable(); });
      th.appendChild(inp);
      if (i === 0) { var sm = document.createElement('small'); sm.className = 'tu-start'; sm.textContent = t('tu.start'); th.appendChild(sm); }
      tr.appendChild(th);
      d.symbols.forEach(function (s) {
        var td = tr.insertCell();
        td.className = 'tu-edit-cell';
        var r = d.rules[i][s];
        td.appendChild(select(symOpts, r.w, function (v) { r.w = v; }));
        td.appendChild(select(movOpts, r.m, function (v) { r.m = v; }));
        td.appendChild(select(nextOpts, r.n, function (v) { r.n = v; }));
      });
    });
  }
  function validate(d) {
    var errs = [], seen = {};
    d.states.forEach(function (name, i) {
      if (!name) { errs.push({ key: 'err.name.empty', params: { i: i + 1 } }); return; }
      if (/\s/.test(name) || name.length > 6 || /^(halt|стоп)$/i.test(name)) errs.push({ key: 'err.name.bad', params: { q: name } });
      else if (seen[name]) errs.push({ key: 'err.name.dup', params: { q: name } });
      seen[name] = true;
    });
    d.states.forEach(function (name, i) {
      d.symbols.forEach(function (s) {
        var r = d.rules[i][s], filled = [r.w, r.m, r.n].filter(Boolean).length;
        if (filled && filled < 3) errs.push({ key: 'err.partial', params: { q: name || (i + 1), s: show(s) } });
        else if (filled && r.n !== 'H' && +r.n >= d.states.length) errs.push({ key: 'err.partial', params: { q: name || (i + 1), s: show(s) } });
      });
    });
    return errs;
  }
  function renderTableErrs() {
    var e = $('tableErr');
    e.innerHTML = '';
    e.hidden = !tableErrs.length;
    tableErrs.forEach(function (x) {
      var li = document.createElement('li'); li.textContent = t(x.key, x.params); e.appendChild(li);
    });
  }
  function startEdit() {
    if (busy() || editing) return;
    editing = draftFrom(table);
    tableErrs = [];
    renderTableErrs(); renderTable(); updateButtons();
  }
  function cancelEdit() {
    editing = null; tableErrs = [];
    renderTableErrs(); renderTable(); updateButtons();
  }
  function applyEdit() {
    var d = editing;
    tableErrs = validate(d);
    renderTableErrs();
    if (tableErrs.length) return;
    var nt = {
      symbols: d.symbols.slice(), states: d.states.slice(),
      rules: d.rules.map(function (row) {
        var r = {};
        d.symbols.forEach(function (s) {
          var x = row[s];
          if (x.w && x.m && x.n) r[s] = { w: x.w, m: x.m, n: x.n === 'H' ? HALT : parseInt(x.n, 10) };
        });
        return r;
      })
    };
    table = nt;
    tm.setTable(table);
    cfg.edited = true;
    editing = null;
    log.add('tu.log.applied', { k: nt.states.length });
    var toHalt = nt.rules.some(function (row) { return Object.keys(row).some(function (s) { return row[s].n === HALT; }); });
    if (!toHalt) log.add('tu.log.noHalt', {}, 'warn');
    if (!resetTape(true)) { tm.load(cfg.input); renderAll(); }
    renderTable(); updateButtons();
  }
  function addState() {
    if (!editing || editing.states.length >= MAX_STATES) return;
    var d = editing, k = d.states.length, name = 'q' + k;
    while (d.states.indexOf(name) >= 0) name += "'";
    d.states.push(name.slice(0, 6));
    var r = {}; d.symbols.forEach(function (s) { r[s] = { w: '', m: '', n: '' }; });
    d.rules.push(r);
    renderTable(); updateButtons();
  }
  function delState() {
    if (!editing || editing.states.length <= 1) return;
    var d = editing, gone = String(d.states.length - 1);
    d.states.pop(); d.rules.pop();
    d.rules.forEach(function (row) { d.symbols.forEach(function (s) { if (row[s].n === gone) row[s].n = ''; }); });
    renderTable(); updateButtons();
  }
  function restoreTable() {
    if (busy() || editing) return;
    table = buildTable(PROGRAMS[progId]);
    tm.setTable(table);
    cfg.edited = false;
    log.add('tu.log.restored');
    if (!resetTape(true)) renderAll();
    renderTable();
  }

  /* ---------------------------------------------------------------- buttons */
  function updateButtons() {
    var b = runner.active || stepping, ed = !!editing;
    ['btnRun', 'btnReset', 'btnStep', 'btnExample', 'inTape'].forEach(function (id) { $(id).disabled = b || ed; });
    document.querySelectorAll('#progTabs button').forEach(function (x) { x.disabled = b || ed; });
    $('btnEdit').hidden = ed; $('btnRestore').hidden = ed;
    $('btnEdit').disabled = b; $('btnRestore').disabled = b || !cfg.edited;
    ['btnApply', 'btnCancel', 'btnAddState', 'btnDelState'].forEach(function (id) { $(id).hidden = !ed; });
    if (ed) {
      $('btnAddState').disabled = editing.states.length >= MAX_STATES;
      $('btnDelState').disabled = editing.states.length <= 1;
    }
    view.setLocked(b || ed);
  }

  $('btnRun').addEventListener('click', run);
  $('btnStep').addEventListener('click', stepOnce);
  $('btnReset').addEventListener('click', function () { if (!busy() && !editing) resetTape(false); });
  $('btnExample').addEventListener('click', function () { $('inTape').value = PROGRAMS[progId].input; hideError(); });
  $('inTape').addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
  $('inTape').addEventListener('input', hideError);
  $('btnClearLog').addEventListener('click', function () { log.clear(); logged = 0; });
  $('btnEdit').addEventListener('click', startEdit);
  $('btnCancel').addEventListener('click', cancelEdit);
  $('btnApply').addEventListener('click', applyEdit);
  $('btnAddState').addEventListener('click', addState);
  $('btnDelState').addEventListener('click', delState);
  $('btnRestore').addEventListener('click', restoreTable);

  /* ---------------------------------------------------------------- manual use of the tape */
  view.on('cell', function (pos) {
    if (busy() || editing) return;
    var syms = table.symbols, cur = tm.read(pos);
    var next = syms[(syms.indexOf(cur) + 1) % syms.length];
    tm.write(pos, next);
    tm.stuck = false;
    cfg.pristine = false;
    log.add('tu.log.cell', { p: pos, s: show(next) });
    renderMachine();
  });
  view.on('move', async function (dir) {
    if (busy() || editing) return;
    stepping = true; updateButtons();
    try {
      if (speed()) { view.setSpeed(Math.min(speed(), 450)); await view.animateMove(dir); }
      tm.head += dir;
      tm.stuck = false;
      cfg.pristine = false;
      log.add('tu.log.move', { p: tm.head });
    } finally {
      stepping = false;
      renderAll();
    }
  });

  /* ---------------------------------------------------------------- speed and language */
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    view.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  $('speed').addEventListener('input', applySpeed);

  function renderAll() {
    renderMachine();
    updateButtons();
  }
  function renderLang() {
    view.setLabels(t);
    renderProgTexts();
    applySpeed();
    var e = $('inputErr');
    if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key);
    renderTableErrs();
    renderTable();
    log.render();
    renderAll();
  }
  I18N.onChange(renderLang);
  UI.initPage();
  buildTabs();
  I18N.init();
  view.setLabels(t);
  setProgram('inc');
  renderLang();

  // for testing from the console
  window.TU = { tm: tm, PROGRAMS: PROGRAMS, run: run, setProgram: setProgram, runner: runner, cfg: cfg, get table() { return table; } };
})();
