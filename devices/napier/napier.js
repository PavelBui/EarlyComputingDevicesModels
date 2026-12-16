/*
 * Napier's bones (1617).
 * Board: an index rod (1..9) and up to 6 bones. Bone n shows, in row k, the product k·n split
 * by a diagonal: tens upper-left, units lower-right. Reading a row = adding along the diagonals
 * from the right, with carries. A many-digit multiplier = read one row per digit, shift, add.
 */
(function () {
  'use strict';
  var el = UI.svgEl, fmt = UI.fmt, sleep = UI.sleep, t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var SLOTS = 6;
  var BX = 130, BW = 80, HEAD = 64, ROW = 54, BY = 34;      // board geometry
  var TX = 690, TY = 70, TS = 0.5, TDX = 52;                  // tray geometry
  function rowY(k) { return BY + HEAD + (k - 1) * ROW; }
  function slotX(j) { return BX + j * BW; }

  function $(id) { return document.getElementById(id); }

  /* ------------------------------------------------------------ drawing */
  var svg = el('svg', { viewBox: '0 0 1240 640', class: 'stage-svg napier-svg', role: 'img' });
  var defs = el('defs', null, svg);
  var wood = el('linearGradient', { id: 'np-wood', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#b98a4e' }, wood);
  el('stop', { offset: 1, 'stop-color': '#8a5f2e' }, wood);
  var ivory = el('linearGradient', { id: 'np-ivory', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  el('stop', { offset: 0, 'stop-color': '#e7d6ad' }, ivory);
  el('stop', { offset: 0.5, 'stop-color': '#f7ecd0' }, ivory);
  el('stop', { offset: 1, 'stop-color': '#dfcb9c' }, ivory);

  // board
  el('rect', { x: 30, y: 20, width: BX + SLOTS * BW - 30 + 14, height: BY + HEAD + 9 * ROW + 2, rx: 10, fill: 'url(#np-wood)', stroke: '#5a3a16', 'stroke-width': 3 }, svg);
  for (var j = 0; j < SLOTS; j++) {
    el('rect', { x: slotX(j) + 2, y: BY, width: BW - 4, height: HEAD + 9 * ROW, fill: '#6e4a22', 'fill-opacity': 0.35, rx: 4 }, svg);
  }
  // index rod
  var idx = el('g', { class: 'np-index' }, svg);
  el('rect', { x: 46, y: BY, width: 76, height: HEAD + 9 * ROW, fill: 'url(#np-ivory)', stroke: '#5a3a16', 'stroke-width': 1.5, rx: 3 }, idx);
  el('text', { x: 84, y: BY + HEAD / 2 + 2, class: 'np-head', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, idx).textContent = '×';
  var indexCells = [];
  for (var k = 1; k <= 9; k++) {
    var cell = el('g', { class: 'np-index-cell' }, idx);
    el('rect', { x: 46, y: rowY(k), width: 76, height: ROW, fill: 'transparent', stroke: '#8a6a3a', 'stroke-width': 1 }, cell);
    el('text', { x: 84, y: rowY(k) + ROW / 2 + 1, class: 'np-index-num', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, cell).textContent = k;
    var tt = el('title', null, cell);
    (function (kk) { cell.addEventListener('click', function () { manualRow(kk); }); })(k);
    indexCells.push({ g: cell, title: tt });
  }

  var rowBand = el('rect', { x: 46, y: 0, width: BX + SLOTS * BW - 46, height: ROW, class: 'np-rowband' }, svg);
  var boardLayer = el('g', null, svg);
  var diagLayer = el('g', { class: 'np-diag' }, svg);

  function boneGroup(n, parent) {
    var g = el('g', { class: 'np-bone' }, parent);
    el('rect', { x: 2, y: 0, width: BW - 4, height: HEAD + 9 * ROW, fill: 'url(#np-ivory)', stroke: '#5a3a16', 'stroke-width': 1.5, rx: 3 }, g);
    el('text', { x: BW / 2, y: HEAD / 2 + 2, class: 'np-head', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g).textContent = n;
    el('line', { x1: 2, x2: BW - 2, y1: HEAD, y2: HEAD, stroke: '#5a3a16', 'stroke-width': 2 }, g);
    for (var r = 1; r <= 9; r++) {
      var y = HEAD + (r - 1) * ROW, p = r * n;
      el('line', { x1: 2, x2: BW - 2, y1: y + ROW, y2: y + ROW, stroke: '#8a6a3a', 'stroke-width': 1 }, g);
      el('line', { x1: 2, y1: y + ROW, x2: BW - 2, y2: y, stroke: '#8a6a3a', 'stroke-width': 1 }, g);
      el('text', { x: 22, y: y + 19, class: 'np-tens' + (p < 10 ? ' zero' : ''), 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g).textContent = Math.floor(p / 10);
      el('text', { x: BW - 22, y: y + ROW - 17, class: 'np-units', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g).textContent = p % 10;
    }
    return g;
  }

  // tray with one bone of every digit
  var trayTitle = el('text', { x: TX, y: 48, class: 'np-caption' }, svg);
  for (var n = 0; n <= 9; n++) {
    var tg = el('g', { class: 'np-tray-bone', transform: 'translate(' + (TX + n * TDX) + ',' + TY + ') scale(' + TS + ')' }, svg);
    boneGroup(n, tg);
    var ttl = el('title', null, tg);
    (function (nn, title) {
      tg.addEventListener('click', function () { manualAddBone(nn); });
      tg._title = title;
    })(n, ttl);
  }
  var trayBones = svg.querySelectorAll('.np-tray-bone');

  // reading area
  var readCaption = el('text', { x: TX, y: 420, class: 'np-caption' }, svg);
  var readFormula = el('text', { x: TX, y: 470, class: 'np-formula' }, svg);
  var readDigits = el('text', { x: 1200, y: 560, class: 'np-digits', 'text-anchor': 'end' }, svg);
  var readNote = el('text', { x: TX, y: 610, class: 'np-note' }, svg);

  $('machine').appendChild(svg);

  /* ------------------------------------------------------------ board state */
  var board = [];          // digits of the bones on the board, left to right
  var boardGroups = [];
  var speed = 450;

  function placeBones(animateIndex) {
    boardLayer.innerHTML = '';
    boardGroups = board.map(function (n, j) {
      var g = el('g', { class: 'np-board-bone' }, boardLayer);
      boneGroup(n, g);
      g.style.transform = 'translate(' + slotX(j) + 'px,' + BY + 'px)';
      if (j === animateIndex && speed) {
        // slide in from the tray
        g.style.transition = 'none';
        g.style.transform = 'translate(' + (TX + n * TDX) + 'px,' + TY + 'px) scale(' + TS + ')';
        g.getBoundingClientRect();
        g.style.transition = 'transform ' + Math.round(speed * 1.2) + 'ms ease-in-out';
        g.style.transform = 'translate(' + slotX(j) + 'px,' + BY + 'px)';
      }
      (function (jj) { g.addEventListener('click', function () { manualRemoveBone(jj); }); })(j);
      return g;
    });
    $('boardNumber').textContent = board.length ? board.join('') : '—';
  }

  function clearHighlights() {
    rowBand.classList.remove('on');
    diagLayer.innerHTML = '';
    indexCells.forEach(function (c) { c.g.classList.remove('on'); });
  }

  function showRow(k) {
    rowBand.setAttribute('y', rowY(k));
    rowBand.classList.add('on');
    indexCells.forEach(function (c, i) { c.g.classList.toggle('on', i + 1 === k); });
  }

  /** Highlight diagonal j (0 = rightmost) of row k. */
  function showDiagonal(k, j) {
    diagLayer.innerHTML = '';
    var nb = board.length, y0 = rowY(k), y1 = y0 + ROW;
    var ub = nb - 1 - j, tb = nb - j;   // bone giving the units / the tens
    if (ub >= 0) {
      var x = slotX(ub);
      el('polygon', { points: (x + BW) + ',' + y0 + ' ' + (x + BW) + ',' + y1 + ' ' + x + ',' + y1, class: 'np-tri' }, diagLayer);
    }
    if (tb >= 0 && tb < nb && j >= 1) {
      var x2 = slotX(tb);
      el('polygon', { points: x2 + ',' + y0 + ' ' + (x2 + BW) + ',' + y0 + ' ' + x2 + ',' + y1, class: 'np-tri' }, diagLayer);
    }
  }

  /* ------------------------------------------------------------ log, runner, results */
  var log = new UI.LogView($('log'), { placeKeys: ['place'], placePrefix: 'np.place.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);
  var manualBusy = false;
  var last = null;
  var sheet = null;     // { A, B, rows: [{p, digit, value}], total }
  var readText = { caption: null, formula: null, digits: '', note: null };

  function setRead(part, key, params) {
    readText[part] = key ? { key: key, params: params || {} } : null;
    renderRead();
  }
  function renderRead() {
    function txt(r) {
      if (!r) return '';
      var p = Object.assign({}, r.params);
      if (typeof p.place === 'number') p.place = t('np.place.' + p.place);
      return t(r.key, p);
    }
    readCaption.textContent = txt(readText.caption);
    readFormula.textContent = txt(readText.formula);
    readDigits.textContent = readText.digits;
    readNote.textContent = txt(readText.note);
  }

  function wait(mult) { return speed ? sleep(speed * (mult || 1)) : Promise.resolve(); }

  /**
   * Read row k of the bones on the board: returns board-number × k.
   * Every diagonal is one gated step.
   */
  async function readRow(k) {
    var nb = board.length;
    if (!nb) return 0;
    var A = parseInt(board.join(''), 10);
    await runner.gate();
    showRow(k);
    readText.digits = '';
    setRead('caption', 'np.read.caption', { k: k, a: fmt(A) });
    setRead('formula', null);
    setRead('note', null);
    log.add('np.log.row', { k: k, a: fmt(A) }, 'step');
    await wait(1.2);
    var carry = 0, digits = '';
    for (var j = 0; j <= nb; j++) {
      var ub = nb - 1 - j, tb = nb - j;
      var u = ub >= 0 ? (k * board[ub]) % 10 : null;
      var tn = (j >= 1 && tb < nb) ? Math.floor(k * board[tb] / 10) : null;
      var s = (u || 0) + (tn || 0) + carry;
      if (j === nb && s === 0) break;          // no leading zero
      await runner.gate();
      showDiagonal(k, j);
      var terms = [];
      if (tn !== null) terms.push(String(tn));
      if (u !== null) terms.push(String(u));
      if (carry) terms.push(t('np.carryTerm', { c: carry }));
      var dgt = s % 10, nc = Math.floor(s / 10);
      var key = nc ? 'np.diag.carry' : 'np.diag';
      var params = { sum: terms.join(' + '), s: s, d: dgt, c: nc, place: j };
      setRead('formula', key, params);
      log.add(key, params, 'sub');
      digits = dgt + digits;
      readText.digits = digits;
      renderRead();
      carry = nc;
      await wait(1.6);
    }
    diagLayer.innerHTML = '';
    var result = parseInt(digits || '0', 10);
    setRead('note', 'np.read.result', { a: fmt(A), k: k, p: fmt(result) });
    log.add('np.read.result', { a: fmt(A), k: k, p: fmt(result) }, 'snap');
    return result;
  }

  async function layOut(A) {
    board = [];
    placeBones(-1);
    clearHighlights();
    var ds = String(A).split('').map(Number);
    log.add('np.log.layout', { a: fmt(A), bones: ds.join(', ') }, 'step');
    for (var i = 0; i < ds.length; i++) {
      await runner.gate();
      board.push(ds[i]);
      placeBones(board.length - 1);
      await wait(1.3);
    }
  }

  async function multiply(A, B) {
    log.add('np.log.start', { a: fmt(A), b: fmt(B) }, 'title');
    sheet = { A: A, B: B, rows: [], total: null };
    renderSheet();
    await layOut(A);
    var bd = String(B).split('').map(Number).reverse();
    var cache = {};
    for (var p = 0; p < bd.length; p++) {
      var d = bd[p], val;
      if (d === 0) {
        log.add('np.log.zero', { place: p }, 'step');
        val = 0;
      } else if (cache[d] != null) {
        log.add('np.log.again', { d: d, v: fmt(cache[d]) }, 'step');
        val = cache[d];
      } else {
        log.add('np.log.digit', { d: d, place: p }, 'step');
        val = await readRow(d);
        cache[d] = val;
      }
      sheet.rows.push({ p: p, digit: d, value: val });
      renderSheet();
    }
    clearHighlights();
    var total = sheet.rows.reduce(function (s, r) { return s + r.value * Math.pow(10, r.p); }, 0);
    if (bd.length > 1) log.add('np.log.sum', {}, 'step');
    sheet.total = total;
    renderSheet();
    return total;
  }

  /* ------------------------------------------------------------ worksheet (written work) */
  function renderSheet() {
    var box = $('sheet');
    if (!sheet) { box.textContent = ''; return; }
    var lines = [];
    var w = String(sheet.A * sheet.B).length + 2;
    function line(s, cls) { lines.push({ s: s, cls: cls || '' }); }
    function pad(s, shift) { s = s + new Array(shift + 1).join(' '); return new Array(Math.max(0, w - s.length) + 1).join(' ') + s; }
    line(pad(String(sheet.A), 0));
    line(pad('×' + sheet.B, 0), 'rule');
    sheet.rows.forEach(function (r) { line(pad(String(r.value), r.p) + '   ← ' + t('np.sheet.row', { d: r.digit })); });
    if (sheet.total != null && sheet.rows.length > 1) {
      lines[lines.length - 1].cls = 'rule';
      line(pad(String(sheet.total), 0), 'total');
    } else if (sheet.total != null) {
      lines[lines.length - 1].cls = 'total';
    }
    box.innerHTML = '';
    lines.forEach(function (l) {
      var d = document.createElement('div');
      d.className = l.cls;
      d.textContent = l.s;
      box.appendChild(d);
    });
  }

  /* ------------------------------------------------------------ results */
  function renderResult() {
    var st = $('outStatus');
    st.className = 'status';
    $('outExpected').textContent = last ? fmt(last.A) + ' × ' + fmt(last.B) + ' = ' + fmt(last.A * last.B) : t('res.none');
    $('outProduct').textContent = last && last.res != null ? fmt(last.res) : '—';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!last || last.pending) { st.textContent = ''; return; }
    if (last.stopped) { st.textContent = t('status.stopped'); return; }
    var ok = last.res === last.A * last.B;
    st.textContent = t(ok ? 'status.match' : 'status.mismatch');
    st.classList.add(ok ? 'ok' : 'err');
  }

  function updateButtons() {
    var busy = runner.active || manualBusy;
    ['btnRun', 'btnClear'].forEach(function (id) { $(id).disabled = busy; });
    ['btnExample', 'inA', 'inB'].forEach(function (id) { $(id).disabled = runner.active; });
    svg.classList.toggle('locked', busy);
  }

  /* ------------------------------------------------------------ run */
  function parse(v, max) {
    v = String(v).replace(/[\s ]/g, '');
    if (!new RegExp('^\\d{1,' + max + '}$').test(v)) return null;
    return parseInt(v, 10);
  }
  function showError(key) { var e = $('inputErr'); e.dataset.key = key; e.textContent = t(key); e.hidden = false; }
  function hideError() { $('inputErr').hidden = true; }

  function run() {
    if (runner.active || manualBusy) return;
    var A = parse($('inA').value, 6), B = parse($('inB').value, 4);
    if (A == null || B == null) { showError('err.range'); return; }
    hideError();
    $('inA').value = A;
    $('inB').value = B;
    log.clear();
    last = { A: A, B: B, pending: true };
    runner.run(function () { return multiply(A, B); }).then(function (res) {
      last = { A: A, B: B, res: res };
      log.add('np.log.done', { p: fmt(res) }, 'done');
      setRead('note', 'np.read.final', { a: fmt(A), b: fmt(B), p: fmt(res) });
      renderResult();
    }, function (err) {
      clearHighlights();
      if (err instanceof UI.Cancelled) {
        last = { A: A, B: B, stopped: true };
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
  $('btnExample').addEventListener('click', function () { $('inA').value = 4758; $('inB').value = 36; hideError(); });
  $('btnClear').addEventListener('click', function () {
    if (runner.active || manualBusy) return;
    board = [];
    placeBones(-1);
    clearHighlights();
    sheet = null;
    renderSheet();
    last = null;
    readText = { caption: null, formula: null, digits: '', note: null };
    renderRead();
    log.add('np.log.cleared');
    renderResult();
  });
  $('btnClearLog').addEventListener('click', function () { log.clear(); });
  $('speed').addEventListener('input', applySpeed);
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    speed = SPEEDS[i];
    $('speedVal').textContent = t('speed.' + i);
  }

  /* ------------------------------------------------------------ hand operation */
  function manualAddBone(n) {
    if (runner.active || manualBusy) return;
    if (board.length >= SLOTS) { log.add('np.log.full', {}, 'warn'); return; }
    clearHighlights();
    board.push(n);
    placeBones(board.length - 1);
    log.add('np.log.add', { n: n, a: board.join('') });
  }
  function manualRemoveBone(j) {
    if (runner.active || manualBusy) return;
    clearHighlights();
    var n = board.splice(j, 1)[0];
    placeBones(-1);
    log.add('np.log.remove', { n: n, a: board.join('') || '—' });
  }
  function manualRow(k) {
    if (runner.active || manualBusy) return;
    if (!board.length) { log.add('np.log.empty', {}, 'warn'); return; }
    manualBusy = true;
    updateButtons();
    runner.run(function () { return readRow(k); }).then(function () {
      manualBusy = false;
      updateButtons();
    }, function () {
      manualBusy = false;
      clearHighlights();
      updateButtons();
    });
  }

  /* ------------------------------------------------------------ language */
  function renderAll() {
    trayTitle.textContent = t('np.tray');
    indexCells.forEach(function (c, i) { c.title.textContent = t('np.tip.row', { k: i + 1 }); });
    trayBones.forEach(function (g, n) { g._title.textContent = t('np.tip.tray', { n: n }); });
    renderRead();
    renderSheet();
    log.render();
    renderResult();
    applySpeed();
    updatePlayback();
    var e = $('inputErr');
    if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key);
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  $('inA').value = 4758;
  $('inB').value = 36;
  placeBones(-1);
  renderAll();
  updateButtons();
})();
