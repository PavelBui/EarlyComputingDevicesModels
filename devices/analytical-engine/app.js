/* Analytical Engine page: card programs, the card interpreter, log, check, manual use. */
(function () {
  'use strict';
  var t = UI.t, fmt = UI.fmt;
  var SPEEDS = [900, 450, 200, 70, 0];
  var MAX = AnalyticalEngine.MAX;
  var MAXSTEPS = 20000;
  var SYMS = AnalyticalEngine.SYMS;
  function $(id) { return document.getElementById(id); }

  /* ---------------------------------------------------------------- card language */
  function N(v, n) { return { k: 'N', v: v, n: n }; }
  function L(v) { return { k: 'L', v: v }; }
  function Lz(v) { return { k: 'L', v: v, z: true }; }
  function O(s) { return { k: 'op', s: s }; }
  function S(v) { return { k: 'S', v: v }; }
  function R(v) { return { k: 'R', v: v }; }
  function P(v) { return { k: 'P', v: v }; }
  function B(to) { return { k: 'B', to: to }; }
  function F(to) { return { k: 'F', to: to }; }
  function H() { return { k: 'H' }; }
  function LBL(name) { return { label: name }; }
  /** Resolve labels: B k goes back k cards (next card = this − k); F k skips the next k cards. */
  function build(list) {
    var cards = [], labels = {};
    list.forEach(function (c) { if (c.label) labels[c.label] = cards.length; else cards.push(c); });
    cards.forEach(function (c, i) {
      if (c.to) { var at = labels[c.to]; c.n = c.k === 'B' ? i - at : at - i - 1; delete c.to; }
    });
    return cards;
  }

  function big(v) { return Math.abs(v) > MAX; }

  /* ---------------------------------------------------------------- programs */
  var PROGS = {
    sumMul: {
      sym: '(a+b)×c',
      inputs: [{ id: 'a', def: 12, neg: true }, { id: 'b', def: 30, neg: true }, { id: 'c', def: 7, neg: true }],
      roles: { 1: 'a', 2: 'b', 3: 'c', 4: 'r' },
      cards: function (x) {
        return build([N(1, x.a), N(2, x.b), N(3, x.c),
          L(1), L(2), O('+'), S(4),
          Lz(4), L(3), O('*'), S(4),
          P(4)]);
      },
      expect: function (x) {
        var s = x.a + x.b; if (big(s)) return { err: 'overflow' };
        var p = s * x.c; if (big(p)) return { err: 'overflow' };
        return { vals: [p] };
      }
    },
    squares: {
      sym: 'a²+b²',
      inputs: [{ id: 'a', def: 345, neg: true }, { id: 'b', def: 678, neg: true }],
      roles: { 1: 'a', 2: 'b', 3: 'a²', 4: 'b²', 5: 'a²+b²' },
      cards: function (x) {
        return build([N(1, x.a), N(2, x.b),
          L(1), L(1), O('*'), S(3),
          L(2), L(2), O('*'), S(4),
          Lz(3), Lz(4), O('+'), S(5),
          P(5)]);
      },
      expect: function (x) {
        var a2 = x.a * x.a, b2 = x.b * x.b;
        if (big(a2) || big(b2) || big(a2 + b2)) return { err: 'overflow' };
        return { vals: [a2 + b2] };
      }
    },
    divmod: {
      sym: 'a ÷ b',
      inputs: [{ id: 'a', def: 1000000, neg: false }, { id: 'b', def: 365, neg: false }],
      roles: { 1: 'a', 2: 'b', 3: 'q', 4: 'r' },
      cards: function (x) {
        return build([N(1, x.a), N(2, x.b),
          L(1), L(2), O('/'), S(3), R(4),
          P(3), P(4)]);
      },
      expect: function (x) {
        if (x.b === 0) return { err: 'div0' };
        return { vals: [Math.trunc(x.a / x.b), x.a % x.b] };
      }
    },
    fact: {
      sym: 'n!',
      inputs: [{ id: 'n', def: 6, neg: false, max: 99 }],
      roles: { 1: 'n', 2: 'p', 3: '1', 4: '0' },
      cards: function (x) {
        return build([N(1, x.n), N(2, 1), N(3, 1), N(4, 0),
          L(1), L(3), O('-'), F('end'),           // n − 1 < 0, i.e. n = 0: skip the loop
          LBL('loop'),
          L(2), L(1), O('*'), S(2),               // p = p × n
          L(1), L(3), O('-'), S(1),               // n = n − 1
          L(4), L(1), O('-'), B('loop'),          // 0 − n < 0, i.e. n > 0: repeat
          LBL('end'),
          P(2)]);
      },
      expect: function (x) {
        var p = 1;
        for (var k = x.n; k >= 1; k--) { p *= k; if (big(p)) return { err: 'overflow' }; }
        return { vals: [p] };
      }
    },
    gcd: {
      sym: 'gcd',
      inputs: [{ id: 'a', def: 1071, neg: false }, { id: 'b', def: 462, neg: false }],
      roles: { 1: 'a', 2: 'b', 3: '1', 4: '0' },
      cards: function (x) {
        return build([N(1, x.a), N(2, x.b), N(3, 1), N(4, 0),
          L(2), L(3), O('-'), F('printA'),        // b = 0: the answer is a
          LBL('loop'),
          L(1), L(2), O('/'), R(1),               // a = a mod b
          L(1), L(3), O('-'), F('printB'),        // a = 0: the answer is b
          L(2), L(1), O('/'), R(2),               // b = b mod a
          L(4), L(2), O('-'), B('loop'),          // b > 0: repeat
          LBL('printA'), P(1), H(),
          LBL('printB'), P(2)]);
      },
      expect: function (x) {
        var a = x.a, b = x.b;
        while (b) { var r = a % b; a = b; b = r; }
        return { vals: [a] };
      }
    },
    table: {
      sym: 'n²',
      inputs: [{ id: 'n', def: 8, neg: false, min: 1, max: 40 }],
      roles: { 1: 'k²', 2: 'Δ', 3: 'Δ²', 4: 'n', 5: '1', 6: '0' },
      cards: function (x) {
        return build([N(1, 1), N(2, 3), N(3, 2), N(4, x.n), N(5, 1), N(6, 0),
          LBL('loop'),
          P(1),
          Lz(1), L(2), O('+'), S(1),              // next square = square + Δ
          Lz(2), L(3), O('+'), S(2),              // Δ = Δ + 2
          Lz(4), L(5), O('-'), S(4),              // n = n − 1
          L(6), L(4), O('-'), B('loop')]);        // 0 − n < 0: repeat
      },
      expect: function (x) {
        var v = []; for (var k = 1; k <= x.n; k++) v.push(k * k);
        return { vals: v };
      }
    }
  };
  var ORDER = ['sumMul', 'squares', 'divmod', 'fact', 'gcd', 'table'];

  /* ---------------------------------------------------------------- state */
  var m = new AnalyticalEngine($('machine'));
  var log = new UI.LogView($('log'));
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var prog = 'sumMul';
  var cards = [];
  var cur = -1;
  var readCount = 0;
  var last = null;

  function AeError(code, n) { this.code = code; this.n = n; }

  /* ---------------------------------------------------------------- program choice and inputs */
  function buildTabs() {
    var host = $('progTabs');
    ORDER.forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.prog = id;
      var s = document.createElement('span'); s.className = 'sym'; s.textContent = PROGS[id].sym;
      var n = document.createElement('span'); n.setAttribute('data-i18n', 'ae.prog.' + id); n.textContent = t('ae.prog.' + id);
      b.appendChild(s); b.appendChild(n);
      b.addEventListener('click', function () { if (!runner.active) setProg(id); });
      host.appendChild(b);
    });
  }
  function setProg(id, keepValues) {
    prog = id;
    document.querySelectorAll('#progTabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.prog === prog); });
    var host = $('inputs');
    host.innerHTML = '';
    PROGS[id].inputs.forEach(function (inp) {
      var lab = document.createElement('label'); lab.className = 'num';
      var sp = document.createElement('span'); sp.id = 'lbl_' + inp.id;
      var input = document.createElement('input');
      input.id = 'in_' + inp.id; input.setAttribute('inputmode', 'numeric'); input.autocomplete = 'off';
      input.maxLength = inp.neg ? 11 : 10;
      input.value = inp.def;
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
      input.addEventListener('input', function () { hideError(); refreshProgram(); });
      lab.appendChild(sp); lab.appendChild(input); host.appendChild(lab);
    });
    hideError();
    renderProgTexts();
    m.setRoles(PROGS[id].roles);
    last = null;
    refreshProgram();
    renderResult();
  }
  function renderProgTexts() {
    $('progHint').textContent = t('ae.desc.' + prog);
    PROGS[prog].inputs.forEach(function (inp) { $('lbl_' + inp.id).textContent = t('ae.in.' + prog + '.' + inp.id); });
  }
  /** Read the inputs; null (and an error message) if they are not valid. */
  function readInputs(show) {
    var x = {}, ok = true;
    PROGS[prog].inputs.forEach(function (inp) {
      var s = String($('in_' + inp.id).value).replace(/[\s ]/g, '').replace('−', '-');
      var re = inp.neg ? /^-?\d{1,10}$/ : /^\d{1,10}$/;
      if (!re.test(s)) { ok = false; if (show) showError(inp.neg ? 'err.intNeg' : 'err.int'); return; }
      var v = parseInt(s, 10);
      if (v === 0 && s[0] === '-') v = 0;
      if ((inp.max != null && v > inp.max) || (inp.min != null && v < inp.min)) {
        ok = false; if (show) showError('err.range', { lo: inp.min || 0, hi: inp.max }); return;
      }
      x[inp.id] = v;
    });
    return ok ? x : null;
  }
  function refreshProgram() {
    if (runner.active) return;
    var x = readInputs(false);
    if (!x) return;
    cards = PROGS[prog].cards(x);
    cur = -1;
    m.setProgram(cards);
    renderCards();
  }

  var errState = null;
  function showError(key, params) {
    errState = { key: key, params: params || null };
    $('inputErr').textContent = t(key, errState.params); $('inputErr').hidden = false;
  }
  function hideError() { errState = null; $('inputErr').hidden = true; }

  /* ---------------------------------------------------------------- card list */
  function varText(v) {
    var role = PROGS[prog].roles[v];
    return 'V' + v + (role ? ' (' + role + ')' : '');
  }
  function meaning(c, i) {
    switch (c.k) {
      case 'N': return t('ae.mean.N', { x: fmt(c.n), v: varText(c.v) });
      case 'L': return t(c.z ? 'ae.mean.Lz' : 'ae.mean.L', { v: varText(c.v) });
      case 'S': return t('ae.mean.S', { v: varText(c.v) });
      case 'R': return t('ae.mean.R', { v: varText(c.v) });
      case 'P': return t('ae.mean.P', { v: varText(c.v) });
      case 'op': return t('ae.mean.op.' + c.s);
      case 'B': return t('ae.mean.B', { k: c.n, to: i - c.n + 1 });
      case 'F': return t('ae.mean.F', { k: c.n, to: i + c.n + 2 });
      case 'H': return t('ae.mean.H');
    }
    return '';
  }
  function renderCards() {
    var ol = $('cardList');
    ol.innerHTML = '';
    cards.forEach(function (c, i) {
      var li = document.createElement('li');
      li.className = 'ae-li ' + AnalyticalEngine.kindOf(c) + (i === cur ? ' cur' : '');
      var no = document.createElement('span'); no.className = 'ae-no'; no.textContent = i + 1;
      var chip = document.createElement('span'); chip.className = 'ae-chip'; chip.textContent = AnalyticalEngine.cardText(c);
      var mean = document.createElement('span'); mean.className = 'ae-mean'; mean.textContent = meaning(c, i);
      li.appendChild(no); li.appendChild(chip); li.appendChild(mean);
      ol.appendChild(li);
    });
    scrollToCur();
  }
  function markCur() {
    var lis = $('cardList').children;
    for (var i = 0; i < lis.length; i++) lis[i].classList.toggle('cur', i === cur);
    scrollToCur();
  }
  function scrollToCur() {
    var ol = $('cardList');
    var li = cur >= 0 ? ol.children[cur] : null;
    if (li) ol.scrollTop = Math.max(0, li.offsetTop - ol.clientHeight / 2 + li.offsetHeight / 2);
    else if (cur < 0) ol.scrollTop = 0;
  }

  /* ---------------------------------------------------------------- the interpreter */
  function gate() { return runner.gate(); }
  async function execute() {
    var pc = 0;
    readCount = 0;
    while (pc < cards.length) {
      await gate();
      if (readCount >= MAXSTEPS) throw new AeError('loop', pc + 1);
      readCount++;
      cur = pc; markCur();
      await m.showCard(pc);
      var c = cards[pc], n = pc + 1, next = pc + 1, v = c.v - 1, val;
      switch (c.k) {
        case 'N':
          m.hlCol(v, true);
          await m.travel(m.ptReader(), m.ptCol(v), c.n);
          m.setStore(v, c.n);
          log.add('ae.log.N', { n: n, x: fmt(c.n), v: 'V' + c.v });
          break;
        case 'L': {
          if (m.ing >= 2) throw new AeError('full', n);
          var axn = m.ing === 0 ? 'A' : 'B';
          val = m.store[v];
          m.hlCol(v, true); m.hlAxis(axn, true);
          await m.travel(m.ptCol(v), m.ptAxis(axn), val);
          m.setAxis(axn, val);
          if (c.z) m.setStore(v, 0);
          m.ing++;
          log.add(c.z ? 'ae.log.Lz' : 'ae.log.L', { n: n, x: fmt(val), v: 'V' + c.v, ax: axn });
          break;
        }
        case 'op': {
          if (m.ing < 2) throw new AeError('need2', n);
          var a = m.ax.A, b = m.ax.B, e, r = 0;
          m.setOp(c.s);
          m.hlAxis('A', true); m.hlAxis('B', true); m.hlAxis('E', true);
          if (c.s === '/') m.hlAxis('E2', true);
          await m.turnMill();
          if (c.s === '+') e = a + b;
          else if (c.s === '-') e = a - b;
          else if (c.s === '*') e = a * b;
          else {
            if (b === 0) throw new AeError('div0', n);
            e = Math.trunc(a / b); r = a % b;
            if (r === 0) r = 0;   // no −0
          }
          if (big(e)) throw new AeError('overflow', n);
          if (e === 0) e = 0;
          m.setAxis('A', 0); m.setAxis('B', 0); m.setAxis('E', e); m.setAxis('E2', r);
          m.ing = 0;
          m.setLever(e < 0);
          if (c.s === '/') log.add('ae.log.div', { n: n, a: fmt(a), b: fmt(b), q: fmt(e), r: fmt(r) });
          else log.add('ae.log.op', { n: n, a: fmt(a), b: fmt(b), s: SYMS[c.s], e: fmt(e) });
          if (m.lever) log.add('ae.log.leverSet', {}, 'sub');
          await m.wait(0.3);
          break;
        }
        case 'S':
        case 'R': {
          var src = c.k === 'S' ? 'E' : 'E2';
          val = m.ax[src];
          m.hlAxis(src, true); m.hlCol(v, true);
          await m.travel(m.ptAxis(src), m.ptCol(v), val);
          m.setStore(v, val);
          log.add('ae.log.' + c.k, { n: n, x: fmt(val), v: 'V' + c.v });
          break;
        }
        case 'P':
          val = m.store[v];
          m.hlCol(v, true);
          await m.travel(m.ptCol(v), m.ptPrinter(), val);
          m.addPrint(c.v, val);
          log.add('ae.log.P', { n: n, x: fmt(val), v: 'V' + c.v }, 'done');
          break;
        case 'B':
        case 'F':
          if (m.lever) {
            next = c.k === 'B' ? pc - c.n : pc + 1 + c.n;
            log.add('ae.log.' + c.k + 'go', { n: n, k: c.n, to: next + 1 });
          } else {
            log.add('ae.log.' + c.k + 'no', { n: n, k: c.n });
          }
          break;
        case 'H':
          next = cards.length;
          log.add('ae.log.H', { n: n });
          break;
      }
      m.clearHl();
      pc = next;
    }
    cur = -1; markCur();
    await m.showCard(cards.length);
    return readCount;
  }

  /* ---------------------------------------------------------------- result */
  function titleParams(x) {
    var p = {}; Object.keys(x).forEach(function (k) { p[k] = fmt(x[k]); }); return p;
  }
  function expectedText() {
    if (!last) return '—';
    var ex = last.expect;
    if (ex.err) return t('res.exp.' + ex.err);
    return ex.vals.map(fmt).join(', ');
  }
  function sameList(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function renderLive() {
    $('outPrinted').textContent = m.printed.length ? m.printed.map(function (p) { return fmt(p.x); }).join(', ') : '—';
    $('outLever').textContent = t(m.lever ? 'res.leverSet' : 'res.leverOff');
    $('outLever').classList.toggle('ae-set', m.lever);
    $('outCount').textContent = readCount;
  }
  function renderResult() {
    renderLive();
    var x = last ? last.x : readInputs(false);
    $('outProg').textContent = x ? t('ae.title.' + (last ? last.prog : prog), titleParams(x)) : '—';
    $('outExpected').textContent = expectedText();
    var st = $('outStatus');
    st.className = 'status';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!last || last.pending) { st.textContent = ''; return; }
    if (last.stopped) { st.textContent = t('status.stopped'); return; }
    if (last.error) {
      var agree = last.expect.err === last.error.code;
      st.textContent = t('ae.stop.' + last.error.code) + ' ' + t(agree ? 'status.agree.' + last.error.code : (last.edited ? 'status.edited' : 'status.mismatch'));
      st.classList.add(agree ? 'warn' : 'err');
      return;
    }
    var printed = m.printed.map(function (p) { return p.x; });
    var ok = !last.expect.err && sameList(printed, last.expect.vals);
    if (!ok && last.edited) { st.textContent = t('status.edited'); st.classList.add('info'); return; }
    st.textContent = t(ok ? 'status.match' : 'status.mismatch');
    st.classList.add(ok ? 'ok' : 'err');
  }
  m.on('change', renderLive);

  function canEdit() { return !runner.active || !!runner.wake; }
  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnClear', 'btnExample'].forEach(function (id) { $(id).disabled = busy; });
    document.querySelectorAll('#inputs input, #progTabs button').forEach(function (b) { b.disabled = busy; });
    var ed = canEdit();
    ['selCol', 'inCol', 'btnSetCol'].forEach(function (id) { $(id).disabled = !ed; });
    m.setPickable(ed);
  }

  /* ---------------------------------------------------------------- run */
  function run() {
    if (runner.active) return;
    var x = readInputs(true);
    if (!x) return;
    hideError();
    var p = prog;
    cards = PROGS[p].cards(x);
    m.setProgram(cards);
    cur = -1; renderCards();
    log.clear();
    log.add('ae.title.' + p, titleParams(x), 'title');
    m.clearMill();
    m.clearPrinter();
    readCount = 0;
    last = { prog: p, x: x, expect: PROGS[p].expect(x), pending: true };
    var thisRun = last;
    runner.run(execute).then(function () {
      thisRun.pending = false;
      log.add('log.done', {}, 'done');
      renderResult();
    }, function (err) {
      thisRun.pending = false;
      m.clearHl();
      if (err instanceof UI.Cancelled) {
        thisRun.stopped = true;
        log.add('log.stopped', {}, 'warn');
      } else if (err instanceof AeError) {
        thisRun.error = err;
        log.add('ae.err.' + err.code, { n: err.n, max: MAXSTEPS }, 'warn');
      } else { console.error(err); }
      renderResult();
    });
  }
  $('btnRun').addEventListener('click', run);
  $('btnExample').addEventListener('click', function () {
    if (runner.active) return;
    PROGS[prog].inputs.forEach(function (inp) { $('in_' + inp.id).value = inp.def; });
    hideError(); refreshProgram(); renderResult();
  });
  $('btnClear').addEventListener('click', function () {
    if (runner.active) return;
    m.clearAll();
    last = null; readCount = 0; cur = -1;
    m.showCard(-1); markCur();
    log.add('ae.log.clear');
    renderResult();
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  /* ---------------------------------------------------------------- manual: set a store column */
  function selectCol(i) {
    $('selCol').value = String(i);
    $('inCol').value = m.store[i];
    m.setSelected(i);
  }
  m.on('pick', function (i) {
    if (!canEdit()) return;
    selectCol(i);
    $('inCol').focus(); $('inCol').select();
  });
  $('selCol').addEventListener('change', function () { selectCol(parseInt($('selCol').value, 10)); });
  function setCol() {
    if (!canEdit()) return;
    var i = parseInt($('selCol').value, 10);
    var s = String($('inCol').value).replace(/[\s ]/g, '').replace('−', '-');
    if (!/^-?\d{1,10}$/.test(s)) { $('colErr').hidden = false; return; }
    $('colErr').hidden = true;
    var v = parseInt(s, 10); if (v === 0) v = 0;
    m.setStore(i, v);
    log.add('ae.log.edit', { v: 'V' + (i + 1), x: fmt(v) }, 'warn');
    if (runner.active && last) last.edited = true;
  }
  $('btnSetCol').addEventListener('click', setCol);
  $('inCol').addEventListener('keydown', function (e) { if (e.key === 'Enter') setCol(); });
  $('inCol').addEventListener('input', function () { $('colErr').hidden = true; });

  /* ---------------------------------------------------------------- speed and language */
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    m.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  $('speed').addEventListener('input', applySpeed);

  function fillColSelect() {
    var sel = $('selCol');
    for (var i = 0; i < 10; i++) {
      var o = document.createElement('option'); o.value = String(i); o.textContent = 'V' + (i + 1); sel.appendChild(o);
    }
  }

  function renderAll() {
    m.setLabels(t);
    renderProgTexts();
    applySpeed();
    if (errState) $('inputErr').textContent = t(errState.key, errState.params);
    log.render();
    renderCards();
    renderResult();
  }
  I18N.onChange(renderAll);
  UI.initPage();
  buildTabs();
  fillColSelect();
  I18N.init();
  setProg('sumMul');
  selectCol(0);
  m.setSelected(-1);
  renderAll();

})();
