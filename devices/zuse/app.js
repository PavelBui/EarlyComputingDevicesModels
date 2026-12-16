/* Zuse Z3 page: programs on punched film, registers, check against JS, binary converter. */
(function () {
  'use strict';
  var t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var fmtNum = ZuseMachine.fmtNum, wordFormula = ZuseMachine.wordFormula, bitsText = ZuseMachine.bitsText;
  var encode = ZuseMachine.encode, mnemonic = ZuseMachine.mnemonic;
  function $(id) { return document.getElementById(id); }

  var PROGS = {
    add: {
      ins: ['a', 'b'], ex: ['12.5', '0.1'],
      code: [['Lu'], ['Lu'], ['Ls1'], ['Ld']],
      f: function (v) { return v[0] + v[1]; }
    },
    addmul: {
      ins: ['a', 'b', 'c'], ex: ['3.25', '-1.5', '0.2'],
      code: [['Lu'], ['Lu'], ['Ls1'], ['Lu'], ['Lm'], ['Ld']],
      f: function (v) { return (v[0] + v[1]) * v[2]; }
    },
    hyp: {
      ins: ['a', 'b'], ex: ['3', '4'],
      code: [['Lu'], ['Ps', 1], ['Lu'], ['Ps', 2], ['Pr', 1], ['Pr', 1], ['Lm'], ['Ps', 3],
        ['Pr', 2], ['Pr', 2], ['Lm'], ['Pr', 3], ['Ls1'], ['Lw'], ['Ld']],
      f: function (v) { return Math.sqrt(v[0] * v[0] + v[1] * v[1]); }
    },
    poly: {
      ins: ['x', 'p2', 'p1', 'p0'], ex: ['1.5', '3', '2', '1'],
      code: [['Lu'], ['Ps', 1], ['Lu'], ['Ps', 2], ['Lu'], ['Ps', 3], ['Lu'], ['Ps', 4],
        ['Pr', 2], ['Pr', 1], ['Lm'], ['Pr', 3], ['Ls1'], ['Pr', 1], ['Lm'], ['Pr', 4], ['Ls1'], ['Ld']],
      f: function (v) { return v[1] * v[0] * v[0] + v[2] * v[0] + v[3]; }
    },
    div: {
      ins: ['a', 'b'], ex: ['1', '3'],
      code: [['Lu'], ['Lu'], ['Li'], ['Ld']],
      f: function (v) { return v[0] / v[1]; }
    }
  };
  var ARITH = {
    Ls1: { fn: 'add', sym: '+', js: function (x, y) { return x + y; } },
    Ls2: { fn: 'sub', sym: '−', js: function (x, y) { return x - y; } },
    Lm: { fn: 'mul', sym: '×', js: function (x, y) { return x * y; } },
    Li: { fn: 'div', sym: '÷', js: function (x, y) { return x / y; } },
    Lw: { fn: 'sqrt', sym: '√', js: function (x) { return Math.sqrt(x); } }
  };

  var m = new ZuseMachine($('machine'));
  var log = new UI.LogView($('log'));
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var prog = 'add';
  var values = {};
  Object.keys(PROGS).forEach(function (k) { values[k] = PROGS[k].ex.slice(); });
  var last = null;

  function sgn(n) { return n < 0 ? '\u2212' + (-n) : String(n); }
  function ZError(key, params) { this.key = key; this.params = params || {}; }
  function gate() { return runner.gate(); }
  function val(w) { return w ? fmtNum(Z3.toNumber(w)) : '—'; }
  function logBin(w) { log.add('zu.log.bin', { b: bitsText(w), f: wordFormula(w) }, 'bin'); }
  function shortExact(w) { var s = Z3.exactDecimal(w); return s.length > 40 ? s.slice(0, 39) + '…' : s; }

  /* ---------------------------------------------------------------- interpreter */
  async function exec(ins, i, ctx) {
    var op = ins[0], z = ins[1];
    await m.fetch(i);
    log.add('zu.log.op.' + op, { n: i + 1, code: encode(ins), z: z }, 'title');
    if (op === 'Lu') {
      var txt = ctx.inputs[ctx.ptr], c = ctx.words[ctx.ptr];
      ctx.ptr++;
      await m.typeIn(Z3.parseDecimal(txt).text);
      var r = m.next;
      await m.loadReg(r, c.w);
      log.add('zu.log.lu', { v: txt, r: r, x: val(c.w) }, 'sub');
      logBin(c.w);
      if (c.under) log.add('zu.log.under', {}, 'warn');
      else if (c.inexact) log.add('zu.log.rounded', { x: shortExact(c.w), e: fmtNum(relErr(Z3.toNumber(c.w), ctx.vals[ctx.ptr - 1]), 2) }, 'sub');
    } else if (op === 'Pr') {
      var w = m.mem[z];
      if (!w) { w = Z3.zero(0); log.add('zu.log.emptyCell', { z: z }, 'warn'); }
      await m.memRead(z);
      var r2 = m.next;
      await m.loadReg(r2, w);
      log.add('zu.log.pr', { z: z, r: r2, x: val(w) }, 'sub');
      logBin(w);
    } else if (op === 'Ps') {
      if (!m.R[0]) throw new ZError('err.noOperand');
      await m.memWrite(z, m.R[0]);
      m.freeR1();
      log.add('zu.log.ps', { z: z, x: val(m.R[0]) }, 'sub');
    } else if (op === 'Ld') {
      if (!m.R[0]) throw new ZError('err.noOperand');
      await m.display(m.R[0]);
      ctx.out = m.R[0];
      m.freeR1();
      log.add('zu.log.ld', { x: val(ctx.out), e: shortExact(ctx.out) }, 'sub');
    } else {
      await arith(op, ctx);
    }
    renderRegs();
  }

  async function arith(op, ctx) {
    var A = ARITH[op], a = m.R[0], b = m.R[1], unary = op === 'Lw';
    if (!a || (!unary && !b)) throw new ZError('err.noOperand');
    var res = unary ? Z3.sqrt(a) : Z3[A.fn](a, b);
    // the arithmetic unit display
    var lines = [], st = res.steps || [];
    var find = function (k) { for (var i = 0; i < st.length; i++) if (st[i].key === k) return st[i]; return null; };
    if (A.fn === 'add' || A.fn === 'sub') {
      var al = find('zu.al.alignA') || find('zu.al.alignB'), am = find('zu.al.addM') || find('zu.al.subM');
      lines.push(al ? { key: al.key === 'zu.al.alignA' ? 'zu.au.alignA' : 'zu.au.alignB', params: al.params }
        : find('zu.al.sameExp') ? { key: 'zu.au.same', params: { e: sgn(a.e) } } : { key: 'zu.au.zero' });
      if (am) {
        lines.push({ key: 'zu.raw', params: { s: '\u00a0\u00a0' + am.params.a } });
        lines.push({ key: 'zu.raw', params: { s: (am.key === 'zu.al.addM' ? '+ ' : '− ') + am.params.b } });
      } else { lines.push(null); lines.push(null); }
    } else if (A.fn === 'sqrt') {
      var se = find('zu.al.sqrtE');
      lines.push(a.z ? { key: 'zu.au.zero' } : se ? { key: 'zu.au.sqrtE', params: se.params } : null);
      lines.push(a.z ? null : { key: 'zu.raw', params: { s: '√ ' + Z3.manStr(a.M) } });
      lines.push(null);
    } else {
      if (a.z || b.z) lines.push({ key: 'zu.au.zero' });
      else lines.push({ key: A.fn === 'mul' ? 'zu.au.mulE' : 'zu.au.divE', params: { ea: sgn(a.e), eb: sgn(b.e), e: sgn(A.fn === 'mul' ? a.e + b.e : a.e - b.e) } });
      lines.push(a.z ? null : { key: 'zu.raw', params: { s: '\u00a0\u00a0' + Z3.manStr(a.M) } });
      lines.push(b.z ? null : { key: 'zu.raw', params: { s: A.sym + ' ' + Z3.manStr(b.M) } });
    }
    if (res.err) lines.push({ key: 'zu.au.err.' + res.err });
    else lines.push({ key: 'zu.raw', params: { s: '= ' + wordFormula(res.w) } });
    await m.auShow(A.sym, lines);

    log.add('zu.log.' + A.fn, { a: val(a), b: val(b) }, 'sub');
    st.forEach(function (s) { log.add(s.key, s.params || {}, 'sub'); });
    if (res.err) throw new ZError('err.' + res.err);
    if (res.under) log.add('zu.log.under', {}, 'warn');
    await m.setResult(res.w);
    log.add('zu.log.res', { x: val(res.w) }, 'sub');
    logBin(res.w);
    // check against JS double arithmetic, rounded to the Z3 format
    var x = Z3.toNumber(a), y = b ? Z3.toNumber(b) : 0;
    var d = A.js(x, y), ref = Z3.fromNumber(d);
    var ulp = ref.err ? 99 : Z3.ulpDiff(res.w, ref.w);
    ctx.checks.push(ulp);
    log.add(ulp === 0 ? 'zu.log.checkOk' : ulp === 1 ? 'zu.log.checkUlp' : 'zu.log.checkBad', { d: fmtNum(d, 10), r: ref.w ? val(ref.w) : '∞' }, ulp === 0 ? 'done' : ulp === 1 ? 'warn' : 'err');
  }

  function relErr(got, want) {
    if (want === 0) return Math.abs(got);
    return Math.abs(got - want) / Math.abs(want);
  }

  /* ---------------------------------------------------------------- program choice and inputs */
  function setProg(p) {
    prog = p;
    document.querySelectorAll('.zu-tabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.prog === p); });
    buildInputs();
    m.loadProgram(PROGS[p].code);
    renderProgList(-1);
    renderProgTexts();
    hideError();
  }
  document.querySelectorAll('.zu-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { if (!runner.active) setProg(b.dataset.prog); });
  });
  function buildInputs() {
    var host = $('inputs');
    host.innerHTML = '';
    PROGS[prog].ins.forEach(function (name, i) {
      var lab = document.createElement('label');
      var sp = document.createElement('span');
      sp.dataset.in = name;
      var inp = document.createElement('input');
      inp.autocomplete = 'off';
      inp.value = values[prog][i];
      inp.id = 'in' + i;
      inp.addEventListener('input', function () { values[prog][i] = inp.value; hideError(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
      lab.appendChild(sp); lab.appendChild(inp);
      host.appendChild(lab);
    });
  }
  function renderProgTexts() {
    $('progHint').textContent = t('zu.prog.' + prog);
    document.querySelectorAll('#inputs [data-in]').forEach(function (s) { s.textContent = t('zu.in.' + s.dataset.in); });
  }
  function renderProgList(cur) {
    var ol = $('progList');
    ol.innerHTML = '';
    PROGS[prog].code.forEach(function (ins, i) {
      var li = document.createElement('li');
      li.textContent = mnemonic(ins);
      li.title = encode(ins);
      if (i === cur) li.className = 'cur'; else if (i < cur) li.className = 'done';
      ol.appendChild(li);
    });
  }
  m.on('fetch', function (i) { renderProgList(i); });

  var errParams = null;
  function showError(key, params) {
    var e = $('inputErr'); e.dataset.key = key; errParams = params || null;
    e.textContent = t(key, errParams); e.hidden = false;
  }
  function hideError() { $('inputErr').hidden = true; $('inputErr').dataset.key = ''; }

  /* ---------------------------------------------------------------- result */
  function renderRegs() {
    [0, 1].forEach(function (i) {
      var w = m.R[i];
      $('outR' + (i + 1)).textContent = w ? val(w) : t('res.empty');
      $('outR' + (i + 1) + 'bits').textContent = w ? bitsText(w) : '';
    });
    renderCell();
  }
  function renderCell() {
    var z = m.sel, w = z == null ? null : m.mem[z];
    $('outCell').textContent = z == null ? t('res.cellNone') : t('res.cellVal', { z: z, v: w ? val(w) : t('res.emptyCell') });
    $('outCellBits').textContent = w ? bitsText(w) + '  =  ' + wordFormula(w) : '';
  }
  m.on('select', renderCell);

  function renderResult() {
    renderRegs();
    var st = $('outStatus');
    st.className = 'status';
    var hasOut = last && last.out;
    $('outResult').textContent = hasOut ? val(last.out) : '—';
    $('outExact').textContent = hasOut ? t('res.exactVal', { v: Z3.exactDecimal(last.out) }) : '';
    $('outExpected').textContent = last && last.vals ? (isFinite(last.exact) ? t('res.expVal', { v: fmtNum(last.exact, 12) }) : t('res.expNone')) : '—';
    if (hasOut && isFinite(last.exact)) {
      var re = relErr(Z3.toNumber(last.out), last.exact), dg = -Math.log10(re);
      $('outRelErr').textContent = re === 0 ? t('res.relZero') : dg < 1.5 ? t('res.relLost', { e: fmtNum(re, 2) }) : t('res.relVal', { e: fmtNum(re, 2), d: dg.toFixed(1) });
    } else $('outRelErr').textContent = '—';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!last || last.pending) { st.textContent = ''; return; }
    if (last.stopped) { st.textContent = t('status.stopped'); return; }
    if (last.error) { st.textContent = t('status.error', { m: t(last.error) }); st.classList.add('err'); return; }
    var mx = Math.max.apply(null, [0].concat(last.checks)), n = last.checks.length;
    if (mx === 0) { st.textContent = t('status.match', { n: n }); st.classList.add('ok'); }
    else if (mx === 1) { st.textContent = t('status.ulp', { n: n }); st.classList.add('ok'); }
    else { st.textContent = t('status.mismatch'); st.classList.add('err'); }
  }

  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnClear', 'btnExample'].forEach(function (id) { $(id).disabled = busy; });
    document.querySelectorAll('#inputs input').forEach(function (i) { i.disabled = busy; });
    document.querySelectorAll('.zu-tabs button').forEach(function (b) { b.disabled = busy; });
  }

  /* ---------------------------------------------------------------- run */
  function run() {
    if (runner.active) return;
    var P = PROGS[prog], inputs = values[prog].slice(), words = [], vals = [];
    for (var i = 0; i < inputs.length; i++) {
      var name = t('zu.in.' + P.ins[i] + '.short');
      var c = Z3.fromDecimal(inputs[i]);
      if (c.err === 'format') { showError('err.format', { n: name }); return; }
      if (c.err || c.under) { showError('err.range', { n: name }); return; }
      words.push(c);
      vals.push(parseFloat(Z3.parseDecimal(inputs[i]).text));
    }
    hideError();
    log.clear();
    m.reset(true);
    m.loadProgram(P.code);
    renderProgList(-1);
    var thisProg = prog;
    var ctx = { inputs: inputs, words: words, vals: vals, ptr: 0, checks: [], out: null };
    last = { pending: true };
    log.add('zu.log.start.' + thisProg, { v: inputs.join('; ') }, 'title');
    runner.run(async function () {
      for (var k = 0; k < P.code.length; k++) { await gate(); await exec(P.code[k], k, ctx); }
    }).then(function () {
      last = { prog: thisProg, vals: vals, out: ctx.out, checks: ctx.checks, exact: P.f(vals) };
      log.add('log.done', {}, 'done');
      renderResult();
    }, function (err) {
      if (err instanceof UI.Cancelled) {
        last = { stopped: true };
        log.add('log.stopped', {}, 'warn');
      } else if (err instanceof ZError) {
        last = { error: err.key, vals: vals, exact: P.f(vals) };
        log.add(err.key, err.params, 'err');
      } else { console.error(err); last = null; }
      renderResult();
    });
  }
  $('btnRun').addEventListener('click', run);
  $('btnExample').addEventListener('click', function () {
    values[prog] = PROGS[prog].ex.slice();
    buildInputs(); renderProgTexts(); hideError();
  });
  $('btnClear').addEventListener('click', function () {
    if (runner.active) return;
    m.reset(false);
    renderProgList(-1);
    last = null;
    log.add('zu.log.clear');
    renderResult();
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- converter */
  function bitSpans(s) {
    return s.split('').map(function (c) { return '<span class="bit' + (c === '1' ? ' on' : '') + '">' + c + '</span>'; }).join('');
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function renderConv() {
    var v = $('convIn').value, c = Z3.fromDecimal(v), e = $('convErr');
    var word = $('convWord'), tb = $('convTable');
    if (c.err) {
      e.textContent = t(c.err === 'format' ? 'zu.conv.errFormat' : 'zu.conv.errRange');
      e.hidden = false; word.innerHTML = ''; tb.innerHTML = '';
      return;
    }
    e.hidden = true;
    var w = c.w, b = Z3.bits(w);
    word.innerHTML =
      '<div class="grp"><div class="bitsrow">' + bitSpans(w.z ? '1' : '0') + '</div><span class="cap">' + esc(t('zu.conv.zeroFlag')) + '</span></div>' +
      '<div class="grp"><div class="bitsrow">' + bitSpans(b.sign) + '</div><span class="cap">' + esc(t('zu.conv.sign')) + '</span></div>' +
      '<div class="grp"><div class="bitsrow">' + bitSpans(b.exp) + '</div><span class="cap">' + esc(t('zu.conv.exp7')) + '</span></div>' +
      '<span class="one">1.</span>' +
      '<div class="grp"><div class="bitsrow">' + bitSpans(b.man) + '</div><span class="cap">' + esc(t('zu.conv.man14')) + '</span></div>';
    var rows = [];
    var typed = parseFloat(Z3.parseDecimal(v).text);
    if (w.z) {
      rows.push([t('zu.conv.value'), '0']);
      if (c.under) rows.push([t('zu.conv.note'), t('zu.conv.under')]);
      else rows.push([t('zu.conv.note'), t('zu.conv.zero')]);
    } else {
      rows.push([t('zu.conv.signRow'), b.sign + (w.s ? '  (−)' : '  (+)')]);
      rows.push([t('zu.conv.exp'), b.exp + '  →  ' + (w.e < 0 ? '−' + (-w.e) : w.e) + (w.e < 0 ? '  ' + t('zu.conv.twos', { u: (w.e + 128) & 127 }) : '')]);
      rows.push([t('zu.conv.man'), Z3.manStr(w.M) + '₂ = ' + fmtNum(w.M / 16384, 10)]);
      rows.push([t('zu.conv.formula'), wordFormula(w)]);
      rows.push([t('zu.conv.exact'), Z3.exactDecimal(w)]);
      var err = Z3.toNumber(w) - typed;
      rows.push([t('zu.conv.err'), c.inexact ? fmtNum(err, 3) + '  ' + t('zu.conv.rel', { r: fmtNum(relErr(Z3.toNumber(w), typed), 2) }) : t('zu.conv.noErr')]);
      rows.push([t('zu.conv.ulp'), '2' + ZuseMachine.sup(w.e - 14) + ' = ' + fmtNum(Z3.ulp(w), 4)]);
    }
    tb.innerHTML = rows.map(function (r, i) {
      return '<tr><td>' + esc(r[0]) + '</td><td class="' + (i > 0 || !w.z ? 'mono' : '') + '">' + esc(r[1]) + '</td></tr>';
    }).join('');
  }
  $('convIn').addEventListener('input', renderConv);
  document.querySelectorAll('[data-conv]').forEach(function (b) {
    b.addEventListener('click', function () { $('convIn').value = b.dataset.conv; renderConv(); });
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
    renderProgTexts();
    applySpeed();
    var e = $('inputErr');
    if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key, errParams);
    log.render();
    renderResult();
    renderConv();
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  setProg('add');
  renderAll();
})();
