/* ENIAC page: program presets (cables + switches), manual plugging, the pulse-level run, log, result and JS check. */
(function () {
  'use strict';
  var t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var NL = EniacMachine.NL, P10 = EniacMachine.P10, MAXV = P10 - 1;
  var wrap = EniacMachine.wrap, accVal = EniacMachine.accVal, fmtMs = EniacMachine.fmtMs;
  var LIMIT_T = 1000, MAX_LOG = 2500;
  function $(id) { return document.getElementById(id); }
  function name(id) { return EniacMachine.unitName(id, t); }

  /* ---------------------------------------------------------------- program controls */
  var PCS = [{ id: 'ct0', kind: 'ct' }, { id: 'ct1', kind: 'ct' }];
  for (var i0 = 0; i0 < 4; i0++) for (var k0 = 0; k0 < 3; k0++) PCS.push({ id: 'a' + i0 + 'p' + k0, kind: 'acc', a: i0 });
  PCS.push({ id: 'pr', kind: 'pr' });
  var PCK = {};
  PCS.forEach(function (p) { PCK[p.id] = p; });
  var IN_JACKS = ['mp.in'].concat(PCS.map(function (p) { return p.id + '.in'; }));
  var ALL_JACKS = Object.keys(EniacMachine.JACKS);

  function S(op, rep) { return { op: op, rep: rep || 1 }; }
  function emptySw() {
    var sw = { ct0: S('K1'), ct1: S('K2'), pr: S('A1') };
    PCS.forEach(function (p) { if (p.kind === 'acc') sw[p.id] = S('0'); });
    return sw;
  }
  function cloneSw(sw) { var o = {}; Object.keys(sw).forEach(function (k) { o[k] = { op: sw[k].op, rep: sw[k].rep }; }); return o; }

  /* ---------------------------------------------------------------- presets */
  var PRESETS = {
    add: {
      ins: [{ k: 'a' }, { k: 'b' }], ex: ['1234567', '8765433'],
      plugs: { 'start.out': 1, 'ct0.in': 1, 'ct0.out': 2, 'a0p0.in': 1, 'ct1.in': 2, 'ct1.out': 3, 'a1p0.in': 2,
        'a0p1.in': 3, 'a0p1.out': 4, 'a2p0.in': 3, 'a1p1.in': 4, 'a1p1.out': 5, 'a2p1.in': 4, 'pr.in': 5 },
      sw: { ct0: S('K1'), ct1: S('K2'), a0p0: S('a'), a0p1: S('A'), a1p0: S('a'), a1p1: S('A'), a2p0: S('a'), a2p1: S('a'), pr: S('A3') },
      apply: function (v, c) { c.K = [v[0], v[1]]; },
      expect: function (v) { return [v[0] + v[1]]; }
    },
    mul: {
      ins: [{ k: 'r', min: 1, max: 9 }, { k: 'b' }], ex: ['7', '123456789'],
      plugs: { 'start.out': 1, 'ct0.in': 1, 'ct0.out': 2, 'a1p0.in': 1, 'a1p1.in': 2, 'a1p1.out': 3, 'a2p0.in': 2, 'pr.in': 3 },
      sw: { ct0: S('K1'), a1p0: S('a'), a1p1: S('A'), a2p0: S('a'), pr: S('A3') },
      apply: function (v, c) { c.K = [v[1], 0]; c.sw.a1p1.rep = v[0]; c.sw.a2p0.rep = v[0]; },
      expect: function (v) { return [v[0] * v[1]]; }
    },
    sq: {
      ins: [{ k: 'n', min: 1, max: 99 }], ex: ['10'],
      plugs: { 'start.out': 1, 'ct0.in': 1, 'ct0.out': 2, 'a1p0.in': 1, 'mp.in': 2, 'mp.s0': 3, 'mp.s1': 6,
        'a1p1.in': 3, 'a1p1.out': 4, 'a0p0.in': 3, 'ct1.in': 4, 'ct1.out': 5, 'a1p2.in': 4, 'pr.in': 5, 'pr.out': 2 },
      sw: { ct0: S('K1'), ct1: S('K2'), a1p0: S('a'), a1p1: S('A'), a0p0: S('a'), a1p2: S('a'), pr: S('A1') },
      mp: true,
      apply: function (v, c) { c.K = [1, 2]; c.mpMax[0] = v[0]; },
      expect: function (v) { var r = []; for (var x = 1; x <= v[0]; x++) r.push(x * x); return r; }
    },
    sum: {
      ins: [{ k: 'n', min: 1, max: 99 }], ex: ['10'],
      plugs: { 'start.out': 1, 'mp.in': 1, 'mp.s0': 2, 'mp.s1': 4, 'ct0.in': 2, 'ct0.out': 3, 'a0p0.in': 2,
        'a0p1.in': 3, 'a0p1.out': 1, 'a1p0.in': 3, 'pr.in': 4 },
      sw: { ct0: S('K1'), a0p0: S('a'), a0p1: S('A'), a1p0: S('a'), pr: S('A2') },
      mp: true,
      apply: function (v, c) { c.K = [1, 0]; c.mpMax[0] = v[0]; },
      expect: function (v) { return [v[0] * (v[0] + 1) / 2]; }
    },
    traj: {
      ins: [{ k: 'v0' }, { k: 'g' }, { k: 'n', min: 1, max: 99 }], ex: ['300', '32', '20'],
      plugs: { 'start.out': 1, 'ct0.in': 1, 'ct0.out': 2, 'a1p0.in': 1, 'ct1.in': 2, 'ct1.out': 3, 'a2p0.in': 2,
        'mp.in': 3, 'mp.s0': 4, 'mp.s1': 7, 'a1p1.in': 4, 'a1p1.out': 5, 'a0p0.in': 4,
        'a2p1.in': 5, 'a2p1.out': 6, 'a1p2.in': 5, 'pr.in': 6, 'pr.out': 3 },
      sw: { ct0: S('K1'), ct1: S('K2'), a1p0: S('a'), a2p0: S('a'), a1p1: S('A'), a0p0: S('a'), a2p1: S('S'), a1p2: S('a'), pr: S('A1') },
      mp: true,
      apply: function (v, c) { c.K = [v[0], v[1]]; c.mpMax[0] = v[2]; },
      expect: function (v) { var y = 0, s = v[0], r = []; for (var k = 0; k < v[2]; k++) { y += s; s -= v[1]; r.push(y); } return r; }
    }
  };
  var ORDER = ['add', 'mul', 'sq', 'sum', 'traj'];

  /** The reference board (cables + switches) of a preset for given input values. */
  function refCfg(p, vals) {
    var P = PRESETS[p], sw = emptySw();
    Object.keys(P.sw).forEach(function (k) { sw[k] = { op: P.sw[k].op, rep: P.sw[k].rep }; });
    var c = { plugs: Object.assign({}, P.plugs), sw: sw, mpMax: [1, 1, 1], K: [0, 0] };
    if (vals) P.apply(vals, c);
    return c;
  }

  /* ---------------------------------------------------------------- state */
  var m = new EniacMachine($('machine'));
  var log = new UI.LogView($('log'));
  var NAMEKEYS = { u: 1, u2: 1, from: 1, to: 1, j: 1 };
  /** Log / message params that hold unit ids are translated when the entry is shown (so a language switch re-renders them). */
  function tp(key, params) {
    var p = {};
    Object.keys(params || {}).forEach(function (k) {
      var v = params[k];
      if (NAMEKEYS[k] && typeof v === 'string') p[k] = v.split(',').map(function (x) { return k === 'j' ? EniacMachine.jackName(x, t) : name(x); }).join(', ');
      else if (k === 'ms' && typeof v === 'number') p[k] = fmtMs(v);
      else p[k] = v;
    });
    return t(key, p);
  }
  log._text = function (e) { return tp(e.key, e.params); };
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var prog = 'add';
  var values = {};
  ORDER.forEach(function (k) { values[k] = PRESETS[k].ex.slice(); });
  var cfg = { plugs: {}, sw: emptySw(), mpMax: [1, 1, 1], K: [0, 0] };
  var last = null;
  var inputErr = null;

  function EnError(key, params) { this.key = key; this.params = params || {}; }

  /* ---------------------------------------------------------------- inputs */
  function parseInt10(s) {
    s = String(s).replace(/[\s _]/g, '').replace(/−/g, '-');
    if (!/^[-+]?\d+$/.test(s)) return null;
    return parseInt(s, 10);
  }
  /** Parse and check the inputs; returns numbers or null (and shows the error). */
  function readInputs() {
    var P = PRESETS[prog], out = [];
    for (var i = 0; i < P.ins.length; i++) {
      var d = P.ins[i], v = parseInt10(values[prog][i]), nm = t('en.in.' + d.k + '.short');
      if (v === null) { showError('err.format', { n: nm }); return null; }
      var min = d.min != null ? d.min : -MAXV, max = d.max != null ? d.max : MAXV;
      if (v < min || v > max) { showError(d.min != null ? 'err.rangeR' : 'err.range10', { n: nm, min: min, max: max }); return null; }
      out.push(v);
    }
    hideError();
    return out;
  }
  /** Inputs set the "data" switches: constants on the card, master programmer counter, repeat switches. */
  function applyInputs() {
    var v = readInputs();
    if (!v) return null;
    PRESETS[prog].apply(v, cfg);
    m.setSwitches(cfg.sw, cfg.mpMax, cfg.K);
    renderBoard(); renderPlan();
    return v;
  }
  function showError(key, params) { inputErr = { key: key, params: params }; $('inputErr').textContent = t(key, params); $('inputErr').hidden = false; }
  function hideError() { inputErr = null; $('inputErr').hidden = true; }

  function buildInputs() {
    var host = $('inputs');
    host.innerHTML = '';
    PRESETS[prog].ins.forEach(function (d, i) {
      var lab = document.createElement('label');
      var sp = document.createElement('span');
      sp.dataset.in = d.k;
      var inp = document.createElement('input');
      inp.autocomplete = 'off';
      inp.value = values[prog][i];
      inp.addEventListener('input', function () { values[prog][i] = inp.value; if (!runner.active) applyInputs(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
      lab.appendChild(sp); lab.appendChild(inp);
      host.appendChild(lab);
    });
  }
  function renderProgTexts() {
    $('progHint').textContent = t('en.prog.' + prog);
    document.querySelectorAll('#inputs [data-in]').forEach(function (s) { s.textContent = t('en.in.' + s.dataset.in); });
  }

  /* ---------------------------------------------------------------- program choice */
  function setProg(p, animate) {
    if (runner.active) return;
    prog = p;
    document.querySelectorAll('.en-tabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.prog === p); });
    buildInputs();
    renderProgTexts();
    hideError();
    last = null;
    m.reset();
    wire(animate);
  }
  document.querySelectorAll('.en-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { setProg(b.dataset.prog, true); });
  });

  /** Plug all cables of the current program and set its switches (animated: one cable after another). */
  function wire(animate) {
    var vals = readInputs() || PRESETS[prog].ex.map(parseInt10);
    var ref = refCfg(prog, vals);
    cfg = { plugs: {}, sw: ref.sw, mpMax: ref.mpMax, K: ref.K };
    m.selectJack(null);
    m.setAllPlugs({});
    m.setSwitches(cfg.sw, cfg.mpMax, cfg.K);
    renderBoard(); renderPlan(); renderResult();
    var order = Object.keys(ref.plugs).sort(function (a, b) {
      return ref.plugs[a] - ref.plugs[b] || (isOut(b) ? 1 : 0) - (isOut(a) ? 1 : 0);
    });
    if (!animate || !m.speed) {
      cfg.plugs = Object.assign({}, ref.plugs);
      m.setAllPlugs(cfg.plugs);
      renderBoard(); renderPlan();
      return Promise.resolve();
    }
    log.add('en.log.wire', { p: t('en.pname.' + prog) }, 'title');
    return runner.run(async function () {
      for (var k = 0; k < order.length; k++) {
        if (runner.cancelled) throw new UI.Cancelled();
        var j = order[k];
        cfg.plugs[j] = ref.plugs[j];
        renderBoard(); renderPlan();
        await m.setPlug(j, ref.plugs[j], true);
      }
    }).then(function () {
      log.add('en.log.wired', { n: order.length }, 'done');
    }, function (err) {
      if (!(err instanceof UI.Cancelled)) console.error(err);
      log.add('en.log.wireStopped', {}, 'warn');
    });
  }
  function isOut(j) { return j === 'start.out' || /\.out$/.test(j) || /^mp\.s/.test(j); }

  /* ---------------------------------------------------------------- manual plugging (SVG) */
  var selJack = null;
  function selectJack(id) { selJack = id; m.selectJack(id); renderPlugHint(); }
  m.on('jack', function (id) {
    if (runner.active) return;
    if (selJack === id) {
      if (cfg.plugs[id]) { delete cfg.plugs[id]; m.setPlug(id, null); afterManual(); }
      selectJack(null);
      return;
    }
    selectJack(id);
  });
  m.on('line', function (L) {
    if (runner.active || !selJack) return;
    var id = selJack;
    cfg.plugs[id] = L;
    selectJack(null);
    m.setPlug(id, L, true);
    afterManual();
  });
  m.on('start', function () { run(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && selJack) selectJack(null); });
  function afterManual() { renderBoard(); renderPlan(); if (last && !last.pending) { last = null; renderResult(); } }
  function renderPlugHint() {
    var h = $('plugHint');
    if (selJack) {
      h.textContent = t(cfg.plugs[selJack] ? 'en.hint.selPlugged' : 'en.hint.sel', { j: EniacMachine.jackName(selJack, t), l: cfg.plugs[selJack] });
      h.className = 'status info';
    } else { h.textContent = ''; h.className = 'status'; }
  }

  /* ---------------------------------------------------------------- plugboard table */
  function lineSelect(jack) {
    var s = '<select data-jack="' + jack + '" aria-label="' + esc(EniacMachine.jackName(jack, t)) + '"><option value="">—</option>';
    for (var L = 1; L <= NL; L++) s += '<option value="' + L + '"' + (cfg.plugs[jack] === L ? ' selected' : '') + '>' + L + '</option>';
    return s + '</select>';
  }
  function opSelect(pc, ops) {
    var cur = cfg.sw[pc].op;
    return '<select data-sw="' + pc + '" aria-label="' + esc(name(pc)) + '">' + ops.map(function (o) {
      var lbl = /^A\d$/.test(o) ? t('en.op.print', { a: o }) : t('en.op.' + o);
      return '<option value="' + o + '"' + (o === cur ? ' selected' : '') + '>' + esc(lbl) + '</option>';
    }).join('') + '</select>';
  }
  function repSelect(pc) {
    var s = '<select data-rep="' + pc + '" aria-label="' + esc(name(pc) + ' — ' + t('en.board.rep')) + '">';
    for (var r = 1; r <= 9; r++) s += '<option value="' + r + '"' + (cfg.sw[pc].rep === r ? ' selected' : '') + '>' + r + '</option>';
    return s + '</select>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function row(unitTxt, ctrl, inp, sw, rep, out, first, id) {
    return '<tr' + (first ? ' class="grp"' : '') + (id ? ' data-row="' + id + '"' : '') + '><td class="u">' + (unitTxt || '') + '</td><td>' + ctrl + '</td><td>' + (inp || '') + '</td><td>' + (sw || '') + '</td><td>' + (rep || '') + '</td><td>' + (out || '') + '</td></tr>';
  }
  function renderBoard() {
    var h = '';
    h += row(esc(t('en.svg.init')), esc(t('en.board.startCtl')), '', '', '', lineSelect('start.out'), true);
    for (var s = 0; s < 3; s++) {
      h += row(s === 0 ? esc(t('en.svg.mp')) : '', esc(t('en.board.stage', { s: s + 1 })), s === 0 ? lineSelect('mp.in') : '<span class="muted">↑</span>',
        '<label class="en-count">' + esc(t('en.board.count')) + ' <input type="number" min="1" max="99" data-count="' + s + '" value="' + cfg.mpMax[s] + '"></label>', '', lineSelect('mp.s' + s), s === 0);
    }
    for (var c = 0; c < 2; c++) {
      h += row(c === 0 ? esc(t('en.svg.ct')) : '', esc(t('en.svg.pc', { n: c + 1 })), lineSelect('ct' + c + '.in'), opSelect('ct' + c, ['K1', 'K2']), '', lineSelect('ct' + c + '.out'), c === 0, 'ct' + c);
    }
    for (var a = 0; a < 4; a++) {
      for (var k = 0; k < 3; k++) {
        var id = 'a' + a + 'p' + k;
        h += row(k === 0 ? esc(t('en.svg.acc', { n: a + 1 })) : '', esc(t('en.svg.pc', { n: k + 1 })), lineSelect(id + '.in'), opSelect(id, ['0', 'a', 'A', 'S']), repSelect(id), lineSelect(id + '.out'), k === 0, id);
      }
    }
    h += row(esc(t('en.svg.pr')), esc(t('en.svg.pc', { n: 1 })), lineSelect('pr.in'), opSelect('pr', ['A1', 'A2', 'A3', 'A4']), '', lineSelect('pr.out'), true, 'pr');
    $('boardBody').innerHTML = h;
    updateButtons();
  }
  $('boardBody').addEventListener('change', function (e) {
    var el = e.target;
    if (runner.active) return;
    if (el.dataset.jack) {
      var L = el.value ? parseInt(el.value, 10) : null;
      if (L) cfg.plugs[el.dataset.jack] = L; else delete cfg.plugs[el.dataset.jack];
      m.setPlug(el.dataset.jack, L, true);
    } else if (el.dataset.sw) {
      cfg.sw[el.dataset.sw].op = el.value;
      m.setSwitches(cfg.sw);
    } else if (el.dataset.rep) {
      cfg.sw[el.dataset.rep].rep = parseInt(el.value, 10);
      m.setSwitches(cfg.sw);
    } else if (el.dataset.count) {
      var v = Math.max(1, Math.min(99, parseInt(el.value, 10) || 1));
      el.value = v;
      cfg.mpMax[+el.dataset.count] = v;
      m.setSwitches(cfg.sw, cfg.mpMax);
    }
    afterManual();
  });

  /* ---------------------------------------------------------------- setup sheet (plan) and differences */
  function pcWithSwitch(pc, sw, mpMax) {
    var p = PCK[pc];
    if (pc === 'mp') return name('mp');
    if (!p) return name(pc);
    var s = sw[pc];
    if (p.kind === 'acc') return name(pc) + ' [' + EniacMachine.OPSYM[s.op] + (s.rep > 1 ? ' ×' + s.rep : '') + ']';
    if (p.kind === 'ct') return name(pc) + ' [' + s.op + ']';
    return name(pc) + ' [' + t('en.op.print', { a: s.op }) + ']';
  }
  function srcName(j, ref) {
    if (j === 'start.out') return name('start');
    if (/^mp\.s/.test(j)) { var s = +j.slice(4); return name(j) + ' [' + t('en.board.count') + ' ' + ref.mpMax[s] + ']'; }
    return name(j.split('.')[0]) + ' ' + t('en.u.out');
  }
  function renderPlan() {
    var vals = readInputsQuiet();
    var ref = refCfg(prog, vals), ol = $('planList');
    ol.innerHTML = '';
    for (var L = 1; L <= NL; L++) {
      var srcs = [], dsts = [], ok = true;
      ALL_JACKS.forEach(function (j) {
        if (ref.plugs[j] !== L) return;
        if (cfg.plugs[j] !== L) ok = false;
        var pc = j.split('.')[0];
        if (isOut(j)) srcs.push(srcName(j, ref));
        else {
          dsts.push(j === 'mp.in' ? name('mp') : pcWithSwitch(pc, ref.sw, ref.mpMax));
          if (PCK[pc] && !sameSw(pc, cfg.sw, ref.sw)) ok = false;
        }
        if (/^mp\.s/.test(j) && cfg.mpMax[+j.slice(4)] !== ref.mpMax[+j.slice(4)] && j === 'mp.s0') ok = false;
      });
      if (!srcs.length && !dsts.length) continue;
      var li = document.createElement('li');
      li.className = ok ? 'ok' : '';
      li.textContent = t('en.plan.line', { l: L, from: srcs.join(', ') || '—', to: dsts.join(', ') || t('en.plan.nobody') });
      li.style.setProperty('--lc', EniacMachine.COLORS[L - 1]);
      ol.appendChild(li);
    }
  }
  function readInputsQuiet() {
    var P = PRESETS[prog], out = [];
    for (var i = 0; i < P.ins.length; i++) {
      var v = parseInt10(values[prog][i]);
      out.push(v === null ? parseInt10(P.ex[i]) : v);
    }
    return out;
  }
  function sameSw(pc, a, b) {
    var x = a[pc], y = b[pc];
    if (x.op !== y.op) return false;
    return PCK[pc].kind !== 'acc' || x.op === '0' || x.rep === y.rep;
  }
  /** Differences between the board and the setup sheet of the chosen program. */
  function diffs(vals) {
    var ref = refCfg(prog, vals), out = [];
    ALL_JACKS.forEach(function (j) {
      var want = ref.plugs[j], now = cfg.plugs[j];
      if (want === now) return;
      if (want) out.push({ key: now ? 'en.diff.plugWrong' : 'en.diff.plugMissing', params: { j: j, want: want, now: now } });
      else out.push({ key: 'en.diff.extra', params: { j: j, now: now } });
    });
    PCS.forEach(function (p) {
      if (ref.plugs[p.id + '.in'] == null && cfg.plugs[p.id + '.in'] == null) return;
      if (!sameSw(p.id, cfg.sw, ref.sw)) {
        out.push({ key: 'en.diff.sw', params: { u: p.id, want: swText(p.id, ref.sw), now: swText(p.id, cfg.sw) } });
      }
    });
    if (PRESETS[prog].mp && cfg.mpMax[0] !== ref.mpMax[0]) out.push({ key: 'en.diff.count', params: { want: ref.mpMax[0], now: cfg.mpMax[0] } });
    return out;
  }
  function swText(pc, sw) {
    var s = sw[pc], k = PCK[pc].kind;
    if (k === 'acc') return EniacMachine.OPSYM[s.op] + (s.op !== '0' ? ' ×' + s.rep : '');
    return s.op;
  }

  /* ---------------------------------------------------------------- run */
  function pcOf(j) {
    if (j === 'start.out') return 'start';
    if (j === 'mp.in') return 'mp';
    if (/^mp\.s/.test(j)) return j;
    return j.split('.')[0];
  }
  function gate() { return runner.gate(); }
  var logDirty = false;
  function flushLog() { if (logDirty) { logDirty = false; log.render(); } }
  /** Yield to the browser once (a message, not a timer, so it is not slowed down in background tabs). */
  function breathe() {
    return new Promise(function (r) { var c = new MessageChannel(); c.port1.onmessage = function () { r(); }; c.port2.postMessage(0); });
  }

  async function simulate(ctx) {
    var plugs = cfg.plugs, sw = cfg.sw;
    /* The log keeps at most MAX_LOG lines per run (a long loop would otherwise slow the page down). */
    function rlog(key, params, kind) {
      ctx.logN = (ctx.logN || 0) + 1;
      if (ctx.logN < MAX_LOG || kind === 'err') put(key, params, kind);
      else if (ctx.logN === MAX_LOG) put('en.log.trunc', {}, 'warn');
    }
    /* At instant speed the entries are collected and drawn in batches (much faster than one by one). */
    function put(key, params, kind) {
      if (m.speed || runner.stepMode) { flushLog(); log.add(key, params, kind); }
      else { log.entries.push({ key: key, params: params || {}, kind: kind || 'step' }); logDirty = true; }
    }
    function listeners(L) { return IN_JACKS.filter(function (j) { return plugs[j] === L; }); }
    if (!plugs['start.out']) throw new EnError('err.noStart');
    var pending = [{ from: 'start.out', L: plugs['start.out'] }];
    var active = {}, T = 0;
    while (pending.length || Object.keys(active).length) {
      if (T >= LIMIT_T) throw new EnError('err.tooLong', { n: LIMIT_T });
      if (runner.stepMode || runner.paused) flushLog();
      await gate();
      if (!m.speed && T % 20 === 19) { if (T % 100 === 99) flushLog(); await breathe(); }   // let the page repaint during long instant runs
      m.clearLive(); m.setDigit(null); m.setActive({});
      // 1. program pulses arrive on the lines
      var buf = [], q = pending, hops = 0;
      pending = [];
      while (q.length) {
        var pu = q.shift(), Ls = listeners(pu.L);
        await m.sendPulse(pu.from, pu.L, Ls);
        if (!Ls.length) { buf.push(['en.log.noListener', { L: pu.L, from: pcOf(pu.from) }, 'warn']); ctx.lost = pu.L; continue; }
        buf.push(['en.log.pulse', { L: pu.L, from: pcOf(pu.from), to: Ls.map(pcOf).join(',') }, 'sub']);
        for (var li = 0; li < Ls.length; li++) {
          var j = Ls[li];
          if (j === 'mp.in') {
            if (++hops > 40) throw new EnError('err.mpLoop');
            var st = m.mp.stage, outJ = 'mp.s' + st, outL = plugs[outJ];
            m.mp.count++;
            buf.push(['en.log.mp', { s: st + 1, c: m.mp.count, max: m.mp.max[st], L: outL || '—' }, 'sub']);
            if (m.mp.count >= m.mp.max[st]) {
              m.mp.stage = (st + 1) % 3; m.mp.count = 0;
              buf.push(['en.log.mpAdv', { s: m.mp.stage + 1 }, 'sub']);
            }
            if (m.speed) m.renderMP();
            if (outL) q.push({ from: outJ, L: outL });
            else buf.push(['en.log.mpNoOut', { s: st + 1 }, 'warn']);
          } else {
            var pc = j.split('.')[0];
            if (active[pc]) throw new EnError('err.pcBusy', { u: pc });
            active[pc] = { left: PCK[pc].kind === 'acc' ? sw[pc].rep : 1, done: 0 };
          }
        }
      }
      var ids = Object.keys(active);
      if (!ids.length) { buf.forEach(function (b) { rlog(b[0], b[1], b[2]); }); continue; }
      // 2. one addition time of work
      T++;
      ctx.T = T;
      rlog('en.log.at', { n: T, ms: T * 0.2 }, 'title');
      buf.forEach(function (b) { rlog(b[0], b[1], b[2]); });
      var tx = [], rx = [], prs = [], act = {}, perAcc = {};
      ids.forEach(function (pc) {
        var P = PCK[pc], op = sw[pc].op;
        if (P.kind === 'ct') {
          var kv = cfg.K[op === 'K2' ? 1 : 0];
          tx.push({ pc: pc, op: op, v: wrap(kv), pulses: EniacMachine.pulsesOf(kv) });
          act[pc] = 'tx';
        } else if (P.kind === 'acc') {
          if (op === '0') { act[pc] = 'idle'; return; }
          (perAcc[P.a] = perAcc[P.a] || []).push(pc);
          var a = m.acc[P.a];
          if (op === 'a') { rx.push(pc); act[pc] = 'rx'; }
          else if (op === 'A') { tx.push({ pc: pc, op: 'A', v: accVal(a), pulses: EniacMachine.pulsesPos(a) }); act[pc] = 'tx'; }
          else { tx.push({ pc: pc, op: 'S', v: wrap(-accVal(a)), pulses: EniacMachine.pulsesNeg(a) }); act[pc] = 'txs'; }
        } else { prs.push(pc); act[pc] = 'pr'; }
      });
      m.setActive(act);
      if (tx.length > 1) throw new EnError('err.twoTx', { u: tx[0].pc, u2: tx[1].pc });
      Object.keys(perAcc).forEach(function (ai) {
        if (perAcc[ai].length > 1) throw new EnError('err.accBusy', { a: 'A' + (+ai + 1), u: perAcc[ai][0], u2: perAcc[ai][1] });
      });
      ids.forEach(function (pc) { if (sw[pc].op === '0' && PCK[pc].kind === 'acc') rlog('en.log.pcOff', { u: pc }, 'sub'); });
      var T1 = tx[0] || null;
      if (T1) { m.setDigit(T1.v); rlog(T1.op === 'S' ? 'en.log.txS' : PCK[T1.pc].kind === 'ct' ? 'en.log.txK' : 'en.log.tx', { u: T1.pc, k: T1.op, v: UI.fmt(T1.v) }, 'sub'); }
      var before = rx.map(function (pc) { return accVal(m.acc[PCK[pc].a]); });
      if (rx.length && !T1) rx.forEach(function (pc) { rlog('en.log.rxNothing', { u: pc }, 'warn'); });
      await m.additionTime(T, rx.map(function (pc) { return PCK[pc].a; }), T1 ? T1.pulses : null);
      rx.forEach(function (pc, k) {
        var x = T1 ? T1.v : 0, after = accVal(m.acc[PCK[pc].a]), want = wrap(before[k] + x);
        ctx.checks++;
        if (after !== want) ctx.bad++;
        rlog('en.log.rx', { u: pc, a: UI.fmt(before[k]), x: UI.fmt(x), r: UI.fmt(after) }, 'sub');
        if (before[k] + x !== want) { ctx.overflow = true; rlog('en.log.overflow', { u: 'a' + PCK[pc].a, v: UI.fmt(before[k] + x) }, 'warn'); }
      });
      prs.forEach(function (pc) {
        var aidx = parseInt(sw[pc].op.slice(1), 10) - 1, v = accVal(m.acc[aidx]);
        m.printCard(v);
        ctx.cards.push(v);
        rlog('en.log.print', { n: ctx.cards.length, a: sw[pc].op, v: UI.fmt(v) }, 'sub');
      });
      if (m.speed) renderResult();
      else if (runner.stepMode || runner.paused) { m.renderAll(); flushLog(); renderResult(); }
      // 3. program controls that have finished their repeats send their output pulse
      ids.forEach(function (pc) {
        var A = active[pc];
        A.left--;
        if (A.left > 0) return;
        delete active[pc];
        var oL = plugs[pc + '.out'];
        if (oL) pending.push({ from: pc + '.out', L: oL });
      });
    }
  }

  function run() {
    if (runner.active) return;
    var vals = applyInputs();
    if (!vals) return;
    selectJack(null);
    log.clear();
    m.reset();
    var ctx = { T: 0, cards: [], checks: 0, bad: 0, overflow: false, lost: null };
    last = { pending: true, ctx: ctx };
    log.add('en.log.start', { p: t('en.pname.' + prog), v: values[prog].join('; ') }, 'title');
    log.add('en.log.clear', {}, 'sub');
    var thisProg = prog;
    runner.run(function () { return simulate(ctx); }).then(function () {
      flushLog();
      finish({ prog: thisProg, vals: vals, ctx: ctx });
    }, function (err) {
      flushLog();
      if (err instanceof UI.Cancelled) {
        log.add('log.stopped', {}, 'warn');
        finish({ prog: thisProg, vals: vals, ctx: ctx, stopped: true });
      } else if (err instanceof EnError) {
        log.add(err.key, err.params, 'err');
        finish({ prog: thisProg, vals: vals, ctx: ctx, error: err });
      } else { console.error(err); last = null; renderResult(); }
    });
  }
  function finish(r) {
    m.clearLive(); m.setDigit(null); m.setActive({});
    m.renderAll();
    var ctx = r.ctx;
    if (!r.stopped && !r.error) log.add('en.log.end', { n: ctx.T, ms: ctx.T * 0.2 }, 'done');
    r.expect = PRESETS[r.prog].expect(r.vals);
    r.diffs = diffs(r.vals);
    last = r;
    renderResult();
  }
  $('btnRun').addEventListener('click', run);
  $('btnWire').addEventListener('click', function () { if (!runner.active) { last = null; m.reset(); wire(true); } });
  $('btnUnplug').addEventListener('click', function () {
    if (runner.active) return;
    cfg.plugs = {};
    selectJack(null);
    m.setAllPlugs({});
    log.add('en.log.unplugAll', {}, 'sub');
    afterManual();
  });
  $('btnExample').addEventListener('click', function () {
    if (runner.active) return;
    values[prog] = PRESETS[prog].ex.slice();
    buildInputs(); renderProgTexts(); applyInputs();
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- result */
  function eq(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }
  function list(a) {
    if (!a.length) return '—';
    if (a.length > 40) return a.slice(0, 40).map(UI.fmt).join('; ') + '; … (' + a.length + ')';
    return a.map(UI.fmt).join('; ');
  }
  function fmtSec(s) {
    var r = s < 60 ? t('en.res.sec', { s: fmtMs(s) }) : t('en.res.min', { m: fmtMs(s / 60) });
    return r;
  }
  function renderResult() {
    var st = $('outStatus'), dl = $('diffList');
    st.className = 'status';
    dl.innerHTML = '';
    var ctx = last && last.ctx;
    $('outCards').textContent = ctx ? list(ctx.cards) : '—';
    $('outExpected').textContent = last && last.expect ? list(last.expect) : '—';
    var T = ctx ? ctx.T : 0;
    $('outTime').textContent = ctx ? t('en.res.timeVal', { n: T, ms: fmtMs(T * 0.2) }) : '—';
    $('outCompare').textContent = ctx && T ? t('en.res.cmp', { z: fmtSec(T * 0.8) }) + (ctx.cards.length ? ' ' + t('en.res.cards', { k: ctx.cards.length, s: fmtSec(ctx.cards.length * 0.6) }) : '') : '';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : last && last.pending ? 'status.running' : 'status.wiring');
      st.classList.add('info');
      return;
    }
    if (!last || last.pending) { st.textContent = ''; return; }
    var showDiffs = false;
    if (last.stopped) { st.textContent = t('status.stopped'); }
    else if (last.error) { st.textContent = t('status.error', { m: tp(last.error.key, last.error.params) }); st.classList.add('err'); showDiffs = true; }
    else if (ctx.bad) { st.textContent = t('en.st.bad'); st.classList.add('err'); }
    else if (!ctx.cards.length) { st.textContent = t(ctx.T ? 'en.st.noCards' : 'en.st.nothing', { l: ctx.lost }); st.classList.add('err'); showDiffs = true; }
    else if (eq(ctx.cards, last.expect)) { st.textContent = t('en.st.ok', { n: ctx.checks }); st.classList.add('ok'); }
    else if (eq(ctx.cards, last.expect.map(wrap))) { st.textContent = t('en.st.overflow'); st.classList.add('warn'); }
    else { st.textContent = t('en.st.mismatch'); st.classList.add('err'); showDiffs = true; }
    if (showDiffs && last.diffs && last.diffs.length) {
      var h = document.createElement('li');
      h.className = 'head';
      h.textContent = t('en.diff.head');
      dl.appendChild(h);
      last.diffs.slice(0, 8).forEach(function (d) {
        var li = document.createElement('li');
        li.textContent = tp(d.key, d.params);
        dl.appendChild(li);
      });
      if (last.diffs.length > 8) {
        var more = document.createElement('li');
        more.textContent = t('en.diff.more', { n: last.diffs.length - 8 });
        dl.appendChild(more);
      }
    } else if (showDiffs) {
      var li2 = document.createElement('li');
      li2.textContent = t('en.diff.none');
      dl.appendChild(li2);
    }
  }

  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnWire', 'btnUnplug', 'btnExample'].forEach(function (id) { $(id).disabled = busy; });
    document.querySelectorAll('#inputs input, #boardBody select, #boardBody input').forEach(function (i) { i.disabled = busy; });
    document.querySelectorAll('.en-tabs button').forEach(function (b) { b.disabled = busy; });
    m.svg.classList.toggle('busy', busy);
  }

  /* ---------------------------------------------------------------- speed and language */
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    m.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  $('speed').addEventListener('input', applySpeed);

  function renderAll() {
    m.setLabels(t);
    renderProgTexts();
    applySpeed();
    if (inputErr) $('inputErr').textContent = t(inputErr.key, inputErr.params);
    renderBoard();
    renderPlan();
    renderPlugHint();
    log.render();
    renderResult();
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  applySpeed();
  setProg('add', false);
  renderAll();
})();
