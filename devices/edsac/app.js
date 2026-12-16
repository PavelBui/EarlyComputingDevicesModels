/* EDSAC page: built-in programs, assembler (listing → store), fetch–decode–execute runner, log, result, manual use. */
(function () {
  'use strict';
  var t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var LIMIT = 10000;      // orders in one run (loop guard)
  var LOG_MAX = 300;      // orders written to the log in one run
  var SIZE = EdsacCore.SIZE, OPS = EdsacCore.OPS, decode = EdsacCore.decode;
  var fmt = UI.fmt;
  function $(id) { return document.getElementById(id); }

  /* ---------------------------------------------------------------- built-in programs
   * code(v) -> [[address, order or number, comment index (default: line index; null = none)], ...]
   * Comments are in 'ed.cm.<id>' separated by '|'. */
  var PRESETS = {
    add: {
      sym: 'a + b',
      inputs: [{ k: 'a', def: 1949 }, { k: 'b', def: 51 }],
      fit: function (v) { return EdsacCore.inWord(v.a + v.b); },
      code: function (v) {
        return [[0, 'A 10'], [1, 'A 11'], [2, 'T 12'], [3, 'O 12'], [4, 'Z'], [10, v.a], [11, v.b], [12, 0]];
      },
      expected: function (v) { return { out: [v.a + v.b], p: { a: fmt(v.a), b: fmt(v.b), c: fmt(v.a + v.b) } }; }
    },
    mul: {
      sym: 'a × b',
      inputs: [{ k: 'a', def: 37 }, { k: 'b', def: 25 }],
      fit: function (v) { return EdsacCore.inWord(v.a * v.b); },
      code: function (v) {
        return [[0, 'H 10'], [1, 'V 11'], [2, 'T 12'], [3, 'O 12'], [4, 'Z'], [10, v.a], [11, v.b], [12, 0]];
      },
      expected: function (v) { return { out: [v.a * v.b], p: { a: fmt(v.a), b: fmt(v.b), c: fmt(v.a * v.b) } }; }
    },
    sum: {
      sym: '1 + … + n',
      inputs: [{ k: 'n', def: 10, min: 0, max: 300 }],
      code: function (v) {
        return [[0, 'T 23'], [1, 'A 21'], [2, 'A 20'], [3, 'T 21'], [4, 'A 20'], [5, 'S 22'], [6, 'U 20'], [7, 'S 22'],
          [8, 'E 0'], [9, 'T 23'], [10, 'O 21'], [11, 'Z'], [20, v.n], [21, 0], [22, 1], [23, 0]];
      },
      expected: function (v) { var s = v.n * (v.n + 1) / 2; return { out: [s], p: { n: v.n, s: fmt(s) } }; }
    },
    squares: {
      sym: '1², 2², … n²',
      inputs: [{ k: 'n', def: 10, min: 1, max: 40 }],
      code: function (v) {
        return [[0, 'T 24'], [1, 'H 20'], [2, 'V 20'], [3, 'T 23'], [4, 'O 23'], [5, 'A 20'], [6, 'A 22'], [7, 'U 20'],
          [8, 'S 21'], [9, 'S 22'], [10, 'G 0'], [11, 'Z'], [20, 1], [21, v.n], [22, 1], [23, 0], [24, 0]];
      },
      expected: function (v) {
        var out = [];
        for (var i = 1; i <= v.n; i++) out.push(i * i);
        return { out: out, p: { n: v.n } };
      }
    },
    countdown: {
      sym: 'n, …, 1, 0',
      inputs: [{ k: 'n', def: 5, min: 0, max: 30 }],
      code: function (v) {
        return [[0, 'T 22'], [1, 'O 20'], [2, 'A 20'], [3, 'S 21'], [4, 'U 20'], [5, 'E 0'], [6, 'Z'], [20, v.n], [21, 1], [22, 0]];
      },
      expected: function (v) {
        var out = [];
        for (var i = v.n; i >= 0; i--) out.push(i);
        return { out: out, p: { n: v.n } };
      }
    },
    max: {
      sym: 'max ✎',
      inputs: [{ k: 'list', list: true, def: '12, 45, 7, 33, 21' }],
      code: function (v) {
        var L = v.list, c = [[0, 'A 40'], [1, 'T 30'], [2, 'A 31'], [3, 'S 32'], [4, 'G 16'], [5, 'T 31'], [6, 'A 41'],
          [7, 'S 30'], [8, 'G 11'], [9, 'A 30'], [10, 'T 30'], [11, 'T 33'], [12, 'A 6'], [13, 'A 32'], [14, 'T 6'],
          [15, 'E 2'], [16, 'T 33'], [17, 'O 30'], [18, 'Z'], [30, 0], [31, L.length - 1], [32, 1], [33, 0]];
        L.forEach(function (x, i) { c.push([40 + i, x, i ? null : c.length]); });
        return c;
      },
      expected: function (v) { var m = Math.max.apply(null, v.list); return { out: [m], p: { k: v.list.length, m: fmt(m) } }; }
    }
  };
  var ORDER = ['add', 'mul', 'sum', 'squares', 'countdown', 'max'];

  /* ---------------------------------------------------------------- objects */
  var core = new EdsacCore();
  var view = new EdsacView($('machine'));
  var log = new UI.LogView($('log'));
  // log params may themselves be {key, params} (translated when the log is rendered)
  log._text = function (e) {
    var p = {};
    Object.keys(e.params || {}).forEach(function (k) {
      var v = e.params[k];
      p[k] = (v && typeof v === 'object' && v.key) ? t(v.key, v.params) : v;
    });
    return t(e.key, p);
  };
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);

  var progId = 'add';
  var edited = false;          // listing text changed by hand
  var stepping = false;        // one-order step / load animation in progress
  var cfg = { preset: null, exp: null, pristine: true, stopped: false, limit: false, loaded: false };
  var logged = 0;
  var asmErrs = [];
  var inputErrKey = null;

  function speed() { return SPEEDS[parseInt($('speed').value, 10)]; }
  function busy() { return runner.active || stepping; }

  /* ---------------------------------------------------------------- program choice and inputs */
  function buildTabs() {
    var host = $('progTabs');
    ORDER.forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.prog = id;
      var s = document.createElement('span'); s.className = 'sym'; s.textContent = PRESETS[id].sym;
      var n = document.createElement('span'); n.setAttribute('data-i18n', 'ed.prog.' + id);
      b.appendChild(s); b.appendChild(n);
      b.addEventListener('click', function () { if (!busy()) setProgram(id); });
      host.appendChild(b);
    });
  }
  function buildInputs() {
    var host = $('inputs');
    host.innerHTML = '';
    PRESETS[progId].inputs.forEach(function (f) {
      var lab = document.createElement('label');
      lab.className = f.list ? 'wide' : '';
      var sp = document.createElement('span'); sp.dataset.key = 'ed.in.' + progId + '.' + f.k; sp.textContent = t(sp.dataset.key);
      var inp = document.createElement('input');
      inp.id = 'in_' + f.k; inp.value = f.def; inp.autocomplete = 'off'; inp.spellcheck = false;
      if (f.list) inp.className = 'ed-list';
      inp.addEventListener('input', hideInputErr);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') startRun(true); });
      lab.appendChild(sp); lab.appendChild(inp);
      host.appendChild(lab);
    });
  }
  function setProgram(id) {
    progId = id;
    document.querySelectorAll('#progTabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.prog === id); });
    buildInputs();
    hideInputErr();
    edited = false;
    log.clear();
    $('progHint').textContent = t('ed.hint.' + id);
    var v = readInputs();
    $('listing').value = makeListing(id, v);
    load(false);
  }

  var INT = /^[+\-−]?\d{1,6}$/;
  function toInt(s) { return parseInt(s.replace('−', '-'), 10); }
  /** Read and check the input fields; null (and an error shown) if wrong. */
  function readInputs() {
    var P = PRESETS[progId], v = {}, bad = null;
    P.inputs.forEach(function (f) {
      if (bad) return;
      var s = $('in_' + f.k).value.trim();
      if (f.list) {
        var parts = s.split(/[\s,;]+/).filter(Boolean);
        if (!parts.length || parts.length > 16 || !parts.every(function (x) { return INT.test(x) && EdsacCore.inWord(toInt(x)); })) { bad = 'ed.err.in.list'; return; }
        v[f.k] = parts.map(toInt);
        return;
      }
      var lo = f.min != null ? f.min : EdsacCore.WMIN, hi = f.max != null ? f.max : EdsacCore.WMAX;
      if (!INT.test(s) || toInt(s) < lo || toInt(s) > hi) { bad = f.min != null ? 'ed.err.in.' + progId : 'ed.err.in.word'; return; }
      v[f.k] = toInt(s);
    });
    if (!bad && P.fit && !P.fit(v)) bad = 'ed.err.in.fit.' + progId;
    if (bad) { showInputErr(bad); return null; }
    return v;
  }
  function showInputErr(key) { inputErrKey = key; $('inputErr').textContent = t(key); $('inputErr').hidden = false; }
  function hideInputErr() { inputErrKey = null; $('inputErr').hidden = true; }

  function pad(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }
  function makeListing(id, v) {
    var cm = t('ed.cm.' + id).split('|');
    var lines = PRESETS[id].code(v || inputDefaults(id));
    return lines.map(function (l, i) {
      var ci = l.length > 2 ? l[2] : i;
      var body = typeof l[1] === 'number' ? String(l[1]) : l[1];
      var c = ci != null && cm[ci] ? '; ' + cm[ci] : '';
      return (pad(l[0] + ':', 4) + ' ' + pad(body, 7) + ' ' + c).replace(/\s+$/, '');
    }).join('\n');
  }
  function inputDefaults(id) {
    var v = {};
    PRESETS[id].inputs.forEach(function (f) { v[f.k] = f.list ? String(f.def).split(/[\s,]+/).map(Number) : f.def; });
    return v;
  }

  /* ---------------------------------------------------------------- assembler */
  var CYR = { 'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E', 'Н': 'H', 'К': 'K', 'М': 'M', 'О': 'O', 'Р': 'P', 'Т': 'T', 'Х': 'X', 'З': 'Z', 'У': 'U', 'Г': 'G', 'Л': 'L', 'Ѕ': 'S' };
  /** One word: "A 20", "Z", "-5". Returns {v, tag} or {err, params}. */
  function parseWord(body) {
    var s = body.trim().toUpperCase().replace(/[А-ЯЁЅ]/g, function (c) { return CYR[c] || c; });
    if (/^[+\-−]?\d+$/.test(s)) {
      var n = toInt(s);
      if (!EdsacCore.inWord(n) || s.replace(/^[+\-−]/, '').length > 6) return { err: 'ed.err.range', params: { s: body.trim() } };
      return { v: n, tag: 'num' };
    }
    var m = /^([A-Z])\s*(\d+)?$/.exec(s);
    if (!m) return { err: 'ed.err.syntax', params: { s: body.trim() } };
    var L = m[1];
    if (OPS.indexOf(L) < 0) return { err: 'ed.err.letter', params: { c: L } };
    if (m[2] == null && L !== 'Z') return { err: 'ed.err.needAddr', params: { c: L } };
    var a = m[2] == null ? 0 : parseInt(m[2], 10);
    if (L === 'R' || L === 'L') { if (a > 34) return { err: 'ed.err.shift', params: { s: L + ' ' + a } }; }
    else if (a >= SIZE) return { err: 'ed.err.addr', params: { a: a } };
    return { v: EdsacCore.encode(L, a), tag: 'order' };
  }
  function assemble(text) {
    var words = [], errs = [], used = {}, next = 0;
    text.split(/\r?\n/).forEach(function (raw, i) {
      var s = raw.replace(/;.*$/, '').trim(), ln = i + 1;
      if (!s) return;
      var m = /^(\d+)\s*:\s*(.*)$/.exec(s), a, body;
      if (m) { a = parseInt(m[1], 10); body = m[2]; } else { a = next; body = s; }
      if (a >= SIZE) { errs.push({ key: 'ed.err.where', params: { l: ln, a: a } }); return; }
      if (!body.trim()) { errs.push({ key: 'ed.err.line', params: { l: ln, e: { key: 'ed.err.empty' } } }); return; }
      var w = parseWord(body);
      if (w.err) { errs.push({ key: 'ed.err.line', params: { l: ln, e: { key: w.err, params: w.params } } }); return; }
      if (used[a]) { errs.push({ key: 'ed.err.dup', params: { l: ln, a: a, m: used[a] } }); return; }
      used[a] = ln;
      words.push({ a: a, v: w.v, tag: w.tag });
      next = a + 1;
    });
    return { words: words, errs: errs };
  }
  function renderAsmErrs() {
    var e = $('asmErr');
    e.innerHTML = '';
    e.hidden = !asmErrs.length;
    asmErrs.slice(0, 8).forEach(function (x) {
      var li = document.createElement('li'); li.textContent = log._text(x); e.appendChild(li);
    });
    if (asmErrs.length > 8) { var li = document.createElement('li'); li.textContent = t('ed.err.more', { n: asmErrs.length - 8 }); e.appendChild(li); }
  }

  /* ---------------------------------------------------------------- loading the store */
  /** Assemble the listing (regenerated from the inputs unless edited) into the store. Returns the words or null. */
  function prepare() {
    var v = null;
    if (!edited) {
      v = readInputs();
      if (!v) return null;
      $('listing').value = makeListing(progId, v);
    }
    var r = assemble($('listing').value);
    asmErrs = r.errs;
    renderAsmErrs();
    if (r.errs.length) { cfg.loaded = false; log.add('ed.log.asmErr', { n: r.errs.length }, 'warn'); return null; }
    if (!r.words.length) { cfg.loaded = false; asmErrs = [{ key: 'ed.err.nothing' }]; renderAsmErrs(); return null; }
    cfg.preset = edited ? null : progId;
    cfg.exp = edited ? null : PRESETS[progId].expected(v);
    return r.words;
  }
  function tapeRows(words) {
    return words.map(function (w) {
      var d = decode(w.v);
      return { text: w.tag === 'order' ? d.text : fmt(w.v), code: w.tag === 'order' ? d.code : ((w.v % 32) + 32) % 32 };
    });
  }
  function resetState(words) {
    core.load(words);
    view.setTape(tapeRows(words));
    view.setPhase(null);
    view.setDecode(null);
    view.setAlu(null);
    cfg.pristine = true; cfg.stopped = false; cfg.limit = false; cfg.loaded = true;
    logged = 0;
    if (view.sel != null) $('wVal').value = wordEditText(view.sel);
    hideWordErr();
  }
  /** Read the tape into the store, word by word (animated unless instant). */
  async function animateLoad(words) {
    if (!speed()) { view.tapeTo(words.length - 1); return; }
    core.load([]);
    view.render(core);
    var per = Math.min(speed() * 0.3, 2400 / words.length);
    for (var i = 0; i < words.length; i++) {
      view.tapeTo(i);
      core.setWord(words[i].a, words[i].v, words[i].tag);
      view.renderMem();
      view.flashCell(words[i].a, 'write');
      await UI.sleep(per);
      if (runner.cancelled) break;
    }
    core.load(words);
    view.render(core);
  }
  /** "Load into store" button (or a new program). */
  async function load(animate) {
    if (busy()) return false;
    var words = prepare();
    if (!words) { renderAll(); return false; }
    resetState(words);
    log.add('ed.log.loaded', { n: words.length }, 'title');
    if (edited) log.add('ed.log.editedLoad', {}, 'warn');
    if (animate) {
      stepping = true; updateButtons();
      try { await animateLoad(words); } finally { stepping = false; }
    } else view.tapeTo(words.length - 1);
    renderAll();
    return true;
  }

  /* ---------------------------------------------------------------- one order: fetch, decode, execute */
  function noGate() { return Promise.resolve(); }
  function decodeMeaning(d) { return { key: 'ed.dec.' + d.letter, params: { o: d.text, n: d.addr } }; }
  function aluOf(info) {
    var a = fmt(info.a), m = fmt(info.m), r = fmt(info.r), res = fmt(info.res), n = info.n, p = { n: n };
    switch (info.op) {
      case 'A': return { key: 'ed.alu.A', params: p, calc: a + ' + ' + m + ' = ' + res };
      case 'S': return { key: 'ed.alu.S', params: p, calc: a + ' − ' + m + ' = ' + res };
      case 'V': return { key: 'ed.alu.V', params: p, calc: a + ' + ' + m + ' × ' + r + ' = ' + res };
      case 'N': return { key: 'ed.alu.N', params: p, calc: a + ' − ' + m + ' × ' + r + ' = ' + res };
      case 'C': return { key: 'ed.alu.C', params: p, calc: a + ' + ' + fmt(info.and) + ' = ' + res };
      case 'R': return { key: 'ed.alu.R', params: p, calc: a + ' → ' + res };
      case 'L': return { key: 'ed.alu.L', params: p, calc: a + ' → ' + res };
      case 'H': return { key: 'ed.alu.H', params: p, calc: 'R = ' + m };
      case 'T': case 'U': return { key: 'ed.alu.' + info.op, params: p, calc: n + ' ← ' + fmt(info.v) };
      case 'E': return { key: 'ed.alu.E', params: p, calc: a + (info.taken ? ' ≥ 0  ✓' : ' < 0  ✗') };
      case 'G': return { key: 'ed.alu.G', params: p, calc: a + (info.taken ? ' < 0  ✓' : ' ≥ 0  ✗') };
    }
    return null;
  }
  function logParams(info) {
    return {
      k: core.count, p: info.p, o: info.o, n: info.n, a: fmt(info.a), m: fmt(info.m), r: fmt(info.r),
      res: info.res != null ? fmt(info.res) : '', v: info.v != null ? fmt(info.v) : '', s: core.sct, and: info.and != null ? fmt(info.and) : ''
    };
  }
  function errorStop(why, params) {
    core.halted = true;
    core.error = { key: 'status.err.' + why, params: params };
    view.setPhase('stop');
    log.add('ed.log.err.' + why, params, 'warn');
  }

  /** Returns false if the machine stopped (Z or an error). */
  async function instr(anim, gate, detail) {
    var verbose = logged < LOG_MAX;
    /* FETCH */
    await gate();
    var p = core.sct;
    if (anim) view.setPhase('fetch');
    if (p < 0 || p >= SIZE) { errorStop('sct', { s: p }); return false; }
    if (anim) { view.flashCell(p, 'read'); await view.move(p, 'order', cellLabel(p), 0.9); }
    var f = core.fetch();
    if (anim) {
      view.render(core); view.flashBox('order'); view.flashBox('sct');
      view.setDecode(null);
      if (detail && verbose) log.add('ed.log.fetch', { p: p, o: wordText(f.w), s: f.sct }, 'sub');
      await view._wait(0.35);
    }
    /* DECODE */
    await gate();
    var d = decode(f.w);
    if (anim) { view.setPhase('decode'); view.flashBox('order'); }
    if (!d.valid) {
      view.setDecode({ key: 'ed.dec.bad', params: {} });
      errorStop(d.why, { p: p, o: wordText(f.w), w: fmt(f.w), a: d.addr });
      return false;
    }
    if (anim) {
      view.setDecode(decodeMeaning(d));
      if (detail && verbose) log.add('ed.log.decode', { o: d.text, d: decodeMeaning(d) }, 'sub');
      await view._wait(0.6);
    }
    /* EXECUTE */
    await gate();
    if (anim) view.setPhase('exec');
    var before = { acc: core.acc, r: core.r, m: d.addr < SIZE ? core.mem[d.addr] : 0 };
    var info = core.execute(d);
    if (anim) {
      var n = d.addr;
      switch (info.op) {
        case 'A': case 'S': view.flashCell(n, 'read'); await view.move(n, 'acc', fmt(before.m)); view.flashBox('acc'); break;
        case 'H': view.flashCell(n, 'read'); await view.move(n, 'r', fmt(before.m)); view.flashBox('r'); break;
        case 'V': case 'N': case 'C': view.flashCell(n, 'read'); await view.move(n, 'alu', fmt(before.m)); view.flashBox('alu'); view.flashBox('acc'); break;
        case 'R': case 'L': view.flashBox('alu'); view.flashBox('acc'); break;
        case 'T': case 'U': await view.move('acc', n, fmt(info.v)); view.flashCell(n, 'write'); break;
        case 'E': case 'G': if (info.taken) { await view.move('order', 'sct', String(n), 0.7); view.flashBox('sct'); } break;
        case 'O': view.flashCell(n, 'read'); await view.move(n, 'tele', fmt(info.v)); view.flashBox('tele'); break;
      }
    }
    var alu = aluOf(info);
    if (alu || info.op === 'O' || info.op === 'Z') view.setAlu(alu);
    view.setDecode(decodeMeaning(d));
    if (verbose) {
      var key = 'ed.log.' + info.op;
      if (info.op === 'E' || info.op === 'G') key += info.taken ? '.y' : '.n';
      log.add(key, logParams(info), info.op === 'Z' ? 'done' : 'step');
      if (info.overflow) log.add('ed.log.overflow', { o: info.o }, 'warn');
    } else if (logged === LOG_MAX) log.add('ed.log.more', { n: LOG_MAX }, 'warn');
    logged++;
    if (info.op === 'Z') {
      view.setPhase('stop');
      log.add('ed.log.halt', { k: core.count, out: core.out.length ? core.out.map(fmt).join(', ') : '—' }, 'done');
    }
    if (anim) { view.render(core); await view._wait(0.3); }
    return !core.halted;
  }
  function wordText(w) { var d = decode(w); return d.letter ? d.text + ' (' + fmt(w) + ')' : fmt(w); }
  function cellLabel(a) { return view.cellText(a); }

  /* ---------------------------------------------------------------- run / step */
  function startRun(fromLoad) {
    if (busy()) return;
    var words = null;
    if (fromLoad) {
      words = prepare();
      if (!words) { renderAll(); return; }
      log.clear();
      resetState(words);
      log.add('ed.log.title.' + (cfg.preset || 'edited'), cfg.exp ? cfg.exp.p : {}, 'title');
      if (edited) log.add('ed.log.editedLoad', {}, 'warn');
    } else if (core.halted) { log.add('ed.log.halted', {}, 'warn'); return; }
    else log.add('ed.log.cont', { s: core.sct }, 'title');
    cfg.stopped = false; cfg.limit = false;
    logged = 0;
    var start = core.count;
    runner.run(async function () {
      if (words) await animateLoad(words);
      if (runner.cancelled) throw new UI.Cancelled();
      for (;;) {
        if (core.halted) break;
        if (core.count - start >= LIMIT) { cfg.limit = true; log.add('ed.log.limit', { n: fmt(LIMIT) }, 'warn'); break; }
        var anim = speed() > 0 || runner.stepMode || runner.paused;
        if (!(await instr(anim, function () { return runner.gate(); }, runner.stepMode))) break;
        if (!anim && core.count % 500 === 0) { view.render(core); await UI.sleep(0); }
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
    if (busy()) return;
    if (!cfg.loaded) { if (!(await load(false))) return; }
    if (core.halted) { log.add('ed.log.halted', {}, 'warn'); return; }
    stepping = true;
    updateButtons();
    try {
      if (!log.entries.length) logged = 0;
      if (logged >= LOG_MAX) logged = 0;
      await instr(true, noGate, true);
    } finally {
      stepping = false;
      renderAll();
    }
  }

  /* ---------------------------------------------------------------- manual use */
  function selectWord(a) {
    view.select(a);
    $('wAddr').value = a;
    $('wVal').value = wordEditText(a);
    renderWordInfo();
  }
  function wordEditText(a) {
    var v = core.mem[a], d = decode(v);
    return core.tag[a] === 'order' && d.letter ? d.text : String(v);
  }
  function renderWordInfo() {
    var a = view.sel, box = $('wInfo');
    if (a == null) { box.textContent = t('ed.word.none'); return; }
    var v = core.mem[a], d = decode(v);
    box.textContent = t('ed.word.info', {
      a: a, v: fmt(v), o: d.letter ? d.text + (d.valid ? '' : ' ' + t('ed.word.notOrder')) : t('ed.word.noLetter'), b: EdsacCore.bin(v)
    });
  }
  function setWord() {
    if (busy()) return;
    var a = $('wAddr').value.trim();
    if (!/^\d+$/.test(a) || +a >= SIZE) { showWordErr({ key: 'ed.err.wAddr' }); return; }
    a = +a;
    var w = parseWord($('wVal').value);
    if (!$('wVal').value.trim()) w = { err: 'ed.err.empty' };
    if (w.err) { showWordErr({ key: w.err, params: w.params }); return; }
    hideWordErr();
    core.setWord(a, w.v, w.tag);
    cfg.pristine = false;
    log.add('ed.log.set', { a: a, x: wordText(w.v) });
    view.select(a);
    view.flashCell(a, 'write');
    renderAll();
  }
  function setSct() {
    if (busy()) return;
    var s = $('sctIn').value.trim();
    if (!/^\d+$/.test(s) || +s >= SIZE) { showWordErr({ key: 'ed.err.wAddr' }); return; }
    hideWordErr();
    core.sct = +s; core.halted = false; core.error = null;
    cfg.pristine = false; cfg.limit = false; cfg.loaded = true;
    view.setPhase(null);
    log.add('ed.log.sct', { s: core.sct });
    renderAll();
  }
  var wordErr = null;
  function showWordErr(e) { wordErr = e; $('wErr').textContent = log._text(e); $('wErr').hidden = false; }
  function hideWordErr() { wordErr = null; $('wErr').hidden = true; }

  view.on('cell', function (a) { if (!busy()) { selectWord(a); $('wVal').focus(); $('wVal').select(); } });

  /* ---------------------------------------------------------------- rendering */
  function renderResult() {
    $('outSct').textContent = core.sct;
    $('outOrder').textContent = core.order == null ? '—' : wordText(core.order);
    $('outAcc').textContent = fmt(core.acc);
    $('outR').textContent = fmt(core.r);
    $('outCount').textContent = fmt(core.count);
    $('outPrint').textContent = core.out.length ? core.out.map(fmt).join('   ') : t('res.nothing');
    var exp = cfg.exp;
    $('outExpected').textContent = cfg.preset && exp ? t('ed.exp.' + cfg.preset, exp.p) + ': ' + exp.out.map(fmt).join('   ') : t('res.exp.none');
    var st = $('outStatus');
    st.className = 'status';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!cfg.loaded) { st.textContent = t('status.notLoaded'); st.classList.add('warn'); return; }
    if (core.halted && core.error) {
      st.textContent = t(core.error.key, core.error.params); st.classList.add('err'); return;
    }
    if (core.halted) {
      if (!cfg.preset) { st.textContent = t('status.haltNoCheck'); st.classList.add('info'); return; }
      if (!cfg.pristine) { st.textContent = t('status.haltManual'); st.classList.add('info'); return; }
      var ok = core.out.length === exp.out.length && core.out.every(function (x, i) { return x === exp.out[i]; });
      st.textContent = t(ok ? 'status.match' : 'status.mismatch', { n: fmt(core.count) });
      st.classList.add(ok ? 'ok' : 'err');
      return;
    }
    if (cfg.limit) { st.textContent = t('status.limit', { n: fmt(LIMIT) }); st.classList.add('warn'); return; }
    if (cfg.stopped) { st.textContent = t('status.stopped'); return; }
    st.textContent = t(core.count ? 'status.midway' : 'status.ready');
  }
  function renderAll() {
    view.render(core);
    renderResult();
    renderWordInfo();
    updateButtons();
  }
  function updateButtons() {
    var b = busy();
    ['btnRun', 'btnStep', 'btnCont', 'btnLoad', 'btnRestore', 'btnSetWord', 'btnSetSct', 'listing', 'wAddr', 'wVal', 'sctIn'].forEach(function (id) { $(id).disabled = b; });
    $('btnCont').disabled = b || core.halted || !cfg.loaded;
    $('btnRestore').disabled = b || !edited;
    document.querySelectorAll('#progTabs button').forEach(function (x) { x.disabled = b; });
    document.querySelectorAll('#inputs input').forEach(function (x) { x.disabled = b || edited; });
    $('editedNote').hidden = !edited;
    view.setLocked(b);
  }

  /* ---------------------------------------------------------------- events */
  $('btnRun').addEventListener('click', function () { startRun(true); });
  $('btnStep').addEventListener('click', stepOnce);
  $('btnCont').addEventListener('click', function () { startRun(false); });
  $('btnLoad').addEventListener('click', function () { load(true); });
  $('btnRestore').addEventListener('click', function () {
    if (busy()) return;
    edited = false;
    hideInputErr();
    log.add('ed.log.restored');
    var v = readInputs();
    $('listing').value = makeListing(progId, v || inputDefaults(progId));
    asmErrs = []; renderAsmErrs();
    updateButtons();
  });
  $('listing').addEventListener('input', function () {
    if (!edited) { edited = true; hideInputErr(); updateButtons(); }
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); logged = 0; });
  $('btnSetWord').addEventListener('click', setWord);
  $('btnSetSct').addEventListener('click', setSct);
  $('wVal').addEventListener('keydown', function (e) { if (e.key === 'Enter') setWord(); });
  $('sctIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') setSct(); });
  $('wAddr').addEventListener('change', function () {
    var a = $('wAddr').value.trim();
    if (/^\d+$/.test(a) && +a < SIZE) selectWord(+a);
  });
  document.querySelectorAll('[data-mode]').forEach(function (b) {
    b.addEventListener('click', function () {
      view.setMode(b.dataset.mode);
      document.querySelectorAll('[data-mode]').forEach(function (x) { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); });
    });
  });

  /* ---------------------------------------------------------------- speed and language */
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    view.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  $('speed').addEventListener('input', applySpeed);

  function renderLang() {
    view.setLabels(t);
    $('progHint').textContent = t('ed.hint.' + progId);
    document.querySelectorAll('#inputs span[data-key]').forEach(function (s) { s.textContent = t(s.dataset.key); });
    if (inputErrKey) $('inputErr').textContent = t(inputErrKey);
    if (wordErr) $('wErr').textContent = log._text(wordErr);
    if (!edited) {
      var v = readInputs();
      if (!v) { v = null; } else $('listing').value = makeListing(progId, v);
    }
    applySpeed();
    renderAsmErrs();
    log.render();
    renderAll();
  }
  I18N.onChange(renderLang);
  UI.initPage();
  buildTabs();
  I18N.init();
  view.setLabels(t);
  applySpeed();
  setProgram('add');
  selectWord(0);
  renderLang();

  // for testing from the console
  window.ED = {
    core: core, view: view, PRESETS: PRESETS, assemble: assemble, parseWord: parseWord, runner: runner, cfg: cfg,
    setProgram: setProgram, run: startRun, step: stepOnce, load: load, get edited() { return edited; }
  };
})();
