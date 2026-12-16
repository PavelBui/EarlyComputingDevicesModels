/* Jacquard loom page: preset patterns, design editor, card chain, weaving, check, log. */
(function () {
  'use strict';
  var t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var MAX_CARDS = 32;
  function $(id) { return document.getElementById(id); }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] ? 1 : 0; return s; }
  function bitStr(b) { return b.map(function (v) { return v ? '1' : '0'; }).join(''); }

  /* ---------------------------------------------------------------- preset patterns */
  // Bitmaps are written top row first; card 1 is the BOTTOM row of the cloth (woven first).
  var LETTER = [
    '..########',
    '......##..',
    '......##..',
    '......##..',
    '......##..',
    '......##..',
    '##....##..',
    '##....##..',
    '##....##..',
    '.#######..',
    '..#####...'
  ];
  var HEART = [
    '..###...###..',
    '.#####.#####.',
    '#############',
    '#############',
    '#############',
    '.###########.',
    '..#########..',
    '...#######...',
    '....#####....',
    '.....###.....',
    '......#......'
  ];
  var FLOWER = [
    '.....###.....',
    '....#####....',
    '.##..###..##.',
    '####..#..####',
    '.##.#####.##.',
    '...#######...',
    '.##.#####.##.',
    '####..#..####',
    '.##..###..##.',
    '....#####....',
    '.....###.....'
  ];
  function bitmap(rows, W) {
    var bw = rows[0].length, off = Math.floor((W - bw) / 2), out = [];
    var blank = function () { var r = []; for (var c = 0; c < W; c++) r.push(0); return r; };
    out.push(blank());
    rows.slice().reverse().forEach(function (s) {
      var r = blank();
      for (var i = 0; i < bw; i++) if (s[i] === '#') r[off + i] = 1;
      out.push(r);
    });
    out.push(blank());
    return out;
  }
  function gen(nRows, W, f) {
    var out = [];
    for (var r = 0; r < nRows; r++) { var row = []; for (var c = 0; c < W; c++) row.push(f(r, c) ? 1 : 0); out.push(row); }
    return out;
  }
  var PRESETS = [
    { id: 'plain', make: function (W) { return gen(2, W, function (r, c) { return (r + c) % 2 === 0; }); } },
    { id: 'twill', make: function (W) { return gen(4, W, function (r, c) { return (c + r) % 4 < 2; }); } },
    { id: 'diamond', make: function (W) {
      return gen(8, W, function (r, c) {
        var d = Math.abs((c % 8) - 3.5) + Math.abs(r - 3.5);
        return d <= 3.5 && d >= 2;
      });
    } },
    { id: 'stripes', make: function (W) { return gen(2, W, function (r, c) { return Math.floor(c / 4) % 2 ? (r + c) % 2 === 0 : 1; }); } },
    { id: 'letter', make: function (W) { return bitmap(LETTER, W); } },
    { id: 'heart', make: function (W) { return bitmap(HEART, W); } },
    { id: 'flower', make: function (W) { return bitmap(FLOWER, W); } },
    { id: 'random', make: function (W) { return gen(12, W, function () { return Math.random() < 0.5; }); } }
  ];
  var CUSTOM = PRESETS.length;      // index of "own design" in the select

  /* ---------------------------------------------------------------- state */
  var m = new JacquardMachine($('machine'));
  var log = new UI.LogView($('log'), { placeKeys: ['pat'], placePrefix: 'jq.pat.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);

  var W = 16, R = 1, preset = 0, nextId = 1;
  var deck = [];           // cards: { id, bits }
  var pos = 0;             // picks woven so far (index into the program = deck repeated R times)
  var current = -1;        // card on the prism during a run
  var stopped = false;

  function total() { return deck.length * R; }
  function programRow(i) { return deck[i % deck.length].bits; }

  /* ---------------------------------------------------------------- changes of the program */
  /** Every change of the cards cuts the cloth off: the old cloth no longer matches the program. */
  function cutCloth() {
    if (!m.cloth.length && !pos) return;
    m.clearCloth();
    pos = 0; stopped = false;
    log.add('jq.log.clothCut', {}, 'warn');
  }
  function changed() {
    renderDeck(); renderEditor(); renderResult(); idle();
  }
  function setDeck(rows) {
    deck = rows.map(function (b) { return { id: nextId++, bits: b }; });
  }
  function loadPreset(i, logIt) {
    preset = i;
    $('selPattern').value = String(i);
    cutCloth();
    setDeck(PRESETS[i].make(W));
    if (logIt) log.add('jq.log.preset', { pat: i, n: deck.length });
    changed();
  }
  function markCustom() { preset = CUSTOM; $('selPattern').value = String(CUSTOM); }

  $('selPattern').addEventListener('change', function () {
    if (runner.active) return;
    var i = parseInt($('selPattern').value, 10);
    if (i < PRESETS.length) loadPreset(i, true);
  });
  $('selWidth').addEventListener('change', function () {
    if (runner.active) return;
    var nw = parseInt($('selWidth').value, 10);
    if (nw === W) return;
    var old = W;
    W = nw;
    m.setWidth(W);
    pos = 0; stopped = false;
    if (preset < PRESETS.length) setDeck(PRESETS[preset].make(W));
    else {
      // own design: keep it centred, crop or pad on both sides
      var d = Math.floor((W - old) / 2);
      deck.forEach(function (card) {
        var b = [];
        for (var c = 0; c < W; c++) { var oc = c - d; b.push(oc >= 0 && oc < old ? card.bits[oc] : 0); }
        card.bits = b;
      });
    }
    log.add('jq.log.width', { w: W });
    changed();
  });
  $('selRepeat').addEventListener('change', function () {
    if (runner.active) return;
    R = parseInt($('selRepeat').value, 10);
    if (pos > total()) cutCloth();
    log.add('jq.log.repeat', { r: R, n: total() });
    changed();
  });

  /* ---------------------------------------------------------------- weaving */
  function gate() { return runner.gate(); }
  function infoText() {
    if (!deck.length) return '';
    if (runner.active && current >= 0) {
      return t('jq.svg.info', { k: current + 1, n: deck.length, p: Math.floor(pos / deck.length) + 1, r: R, row: pos + 1, tot: total() });
    }
    if (pos >= total()) return t('jq.svg.infoDone', { tot: total() });
    return t('jq.svg.infoNext', { k: pos % deck.length + 1, n: deck.length, p: Math.floor(pos / deck.length) + 1, r: R });
  }
  /** Idle picture: the next card waits on the prism. */
  function idle() {
    if (!runner.active) {
      current = -1;
      m.showCard(deck.length ? deck[pos % deck.length].bits : null);
    }
    m.setChain(total() - pos, pos);
    m.setInfo(infoText());
  }

  async function pickOne() {
    var n = deck.length, k = pos % n, p = Math.floor(pos / n), card = deck[k];
    current = k;
    renderDeck();
    renderEditor();
    m.setInfo(infoText());
    await gate();
    log.add('jq.log.card', { k: k + 1, p: p + 1, r: R, bits: bitStr(card.bits), h: sum(card.bits) }, 'title');
    m.setChain(total() - pos - 1, pos);
    await m.turnTo(card.bits);
    log.add('jq.log.turn', { k: k + 1 }, 'sub');
    await gate();
    var pr = await m.press();
    log.add('jq.log.press', { h: pr.through, b: pr.blocked }, 'sub');
    await gate();
    var lifted = await m.lift();
    log.add('jq.log.lift', { h: lifted.length, list: lifted.map(function (c) { return c + 1; }).join(', ') || '—' }, 'sub');
    await gate();
    var dir = await m.throwShuttle();
    log.add(dir ? 'jq.log.throwRL' : 'jq.log.throwLR', {}, 'sub');
    await gate();
    var row = await m.beat();
    pos++;
    var ok = bitStr(row) === bitStr(card.bits);
    log.add('jq.log.beat', { row: pos, up: sum(row), down: W - sum(row) }, ok ? 'sub' : 'warn');
    renderResult();
    renderDeck();
    await gate();
    await m.release();
    log.add('jq.log.release', {}, 'sub');
    m.setChain(total() - pos, pos);
  }

  function start(fn) {
    if (runner.active || !deck.length) return;
    stopped = false;
    runner.run(fn).then(function () {
      current = -1; idle(); renderDeck(); renderEditor(); renderResult();
    }, function (err) {
      if (err instanceof UI.Cancelled) {
        m.abort();
        stopped = true;
        log.add('log.stopped', {}, 'warn');
        current = -1; idle(); renderDeck(); renderEditor(); renderResult();
      } else { console.error(err); }
    });
  }
  function weaveAll() {
    start(async function () {
      if (pos >= total()) { m.clearCloth(); pos = 0; log.add('jq.log.reset'); }
      log.add('jq.log.run', { n: deck.length, r: R, tot: total() - pos }, 'title');
      while (pos < total()) await pickOne();
      log.add('jq.log.done', { tot: total() }, 'done');
    });
  }
  function weaveOne() {
    if (runner.active) return;
    if (pos >= total()) { log.add('jq.log.full', {}, 'warn'); return; }
    start(async function () {
      await pickOne();
      if (pos >= total()) log.add('jq.log.done', { tot: total() }, 'done');
    });
  }
  $('btnRun').addEventListener('click', weaveAll);
  $('btnOne').addEventListener('click', weaveOne);
  $('btnReset').addEventListener('click', function () {
    if (runner.active) return;
    m.clearCloth(); pos = 0; stopped = false;
    log.add('jq.log.reset');
    idle(); renderDeck(); renderResult();
  });

  /* ---------------------------------------------------------------- design editor (squared paper) */
  var paint = null;   // { val, cards: {} } during a stroke
  function renderEditor() {
    var host = $('editor');
    host.innerHTML = '';
    host.style.setProperty('--jq-cols', W);
    for (var k = deck.length - 1; k >= 0; k--) {
      var lab = document.createElement('span');
      lab.className = 'jq-ed-lab';
      lab.textContent = k + 1;
      host.appendChild(lab);
      for (var c = 0; c < W; c++) {
        var cell = document.createElement('span');
        cell.className = 'jq-ed-cell' + (deck[k].bits[c] ? ' on' : '');
        cell.dataset.k = k; cell.dataset.c = c;
        if (k === current) cell.classList.add('cur');
        host.appendChild(cell);
      }
    }
    host.classList.toggle('locked', runner.active);
    $('edInfo').textContent = t('ed.info', { n: deck.length, w: W });
  }
  function cellAt(e) {
    var n = document.elementFromPoint(e.clientX, e.clientY);
    return n && n.classList && n.classList.contains('jq-ed-cell') && $('editor').contains(n) ? n : null;
  }
  function paintCell(cell) {
    var k = +cell.dataset.k, c = +cell.dataset.c;
    if (deck[k].bits[c] === paint.val) return;
    deck[k].bits[c] = paint.val;
    cell.classList.toggle('on', !!paint.val);
    paint.cards[k + 1] = true;
  }
  $('editor').addEventListener('pointerdown', function (e) {
    if (runner.active) return;
    var cell = cellAt(e);
    if (!cell) return;
    e.preventDefault();
    cutCloth();
    var k = +cell.dataset.k, c = +cell.dataset.c;
    paint = { val: deck[k].bits[c] ? 0 : 1, cards: {} };
    if (e.target.releasePointerCapture && e.pointerId != null) { try { e.target.releasePointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
    paintCell(cell);
  });
  $('editor').addEventListener('pointermove', function (e) {
    if (!paint) return;
    var cell = cellAt(e);
    if (cell) paintCell(cell);
  });
  function endStroke() {
    if (!paint) return;
    var list = Object.keys(paint.cards).map(Number).sort(function (a, b) { return a - b; });
    paint = null;
    if (!list.length) return;
    markCustom();
    log.add('jq.log.paint', { list: list.join(', ') });
    changed();
  }
  window.addEventListener('pointerup', endStroke);
  window.addEventListener('pointercancel', endStroke);

  $('btnEdClear').addEventListener('click', function () {
    if (runner.active) return;
    cutCloth();
    deck.forEach(function (card) { card.bits = card.bits.map(function () { return 0; }); });
    markCustom(); log.add('jq.log.clear'); changed();
  });
  $('btnEdInvert').addEventListener('click', function () {
    if (runner.active) return;
    cutCloth();
    deck.forEach(function (card) { card.bits = card.bits.map(function (b) { return b ? 0 : 1; }); });
    markCustom(); log.add('jq.log.invert'); changed();
  });

  /* ---------------------------------------------------------------- card chain */
  function renderDeck() {
    var ol = $('deck'), bin = $('chkBinary').checked, busy = runner.active;
    var sc = ol.scrollTop;
    ol.innerHTML = '';
    ol.classList.toggle('binary', bin);
    deck.forEach(function (card, k) {
      var li = document.createElement('li');
      if (k === current) li.className = 'current';
      else if (!busy && pos < total() && k === pos % deck.length) li.className = 'next';
      var num = document.createElement('span'); num.className = 'jq-cnum'; num.textContent = t('deck.card', { k: k + 1 });
      var strip = document.createElement('span'); strip.className = 'jq-strip';
      card.bits.forEach(function (b, c) {
        var h = document.createElement('button');
        h.type = 'button';
        h.className = 'jq-hole' + (b ? ' on' : '');
        h.dataset.k = k; h.dataset.c = c;
        h.disabled = busy;
        h.title = t(b ? 'deck.holeOn' : 'deck.holeOff', { c: c + 1 });
        if (bin) h.textContent = b ? '1' : '0';
        strip.appendChild(h);
      });
      var cnt = document.createElement('span'); cnt.className = 'jq-ccount';
      cnt.textContent = t('deck.holes', { h: sum(card.bits) });
      var tools = document.createElement('span'); tools.className = 'jq-tools';
      [['up', '↑', k === 0], ['down', '↓', k === deck.length - 1], ['dup', '⧉', deck.length >= MAX_CARDS], ['rm', '×', deck.length <= 1]]
        .forEach(function (b) {
          var btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'jq-tool' + (b[0] === 'rm' ? ' rm' : '');
          btn.textContent = b[1];
          btn.dataset.act = b[0]; btn.dataset.k = k;
          btn.title = t('deck.' + b[0]);
          btn.setAttribute('aria-label', t('deck.' + b[0]));
          btn.disabled = busy || b[2];
          tools.appendChild(btn);
        });
      li.appendChild(num); li.appendChild(strip); li.appendChild(cnt); li.appendChild(tools);
      ol.appendChild(li);
    });
    ol.scrollTop = sc;
    var holes = 0; deck.forEach(function (c) { holes += sum(c.bits); });
    $('deckInfo').textContent = t('deck.info', { n: deck.length, h: holes, r: R, tot: total() });
    $('btnAddCard').disabled = busy || deck.length >= MAX_CARDS;
  }
  $('deck').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || runner.active || b.disabled) return;
    var k = +b.dataset.k;
    if (b.classList.contains('jq-hole')) {
      var c = +b.dataset.c;
      cutCloth();
      deck[k].bits[c] = deck[k].bits[c] ? 0 : 1;
      markCustom();
      log.add(deck[k].bits[c] ? 'jq.log.punch' : 'jq.log.plug', { k: k + 1, c: c + 1 });
      changed();
      return;
    }
    var act = b.dataset.act;
    cutCloth();
    if (act === 'up' || act === 'down') {
      var j = act === 'up' ? k - 1 : k + 1;
      var tmp = deck[k]; deck[k] = deck[j]; deck[j] = tmp;
      log.add('jq.log.move', { k: k + 1, j: j + 1 });
    } else if (act === 'dup') {
      deck.splice(k + 1, 0, { id: nextId++, bits: deck[k].bits.slice() });
      log.add('jq.log.dup', { k: k + 1 });
    } else if (act === 'rm') {
      deck.splice(k, 1);
      log.add('jq.log.remove', { k: k + 1 });
    }
    markCustom();
    changed();
  });
  $('btnAddCard').addEventListener('click', function () {
    if (runner.active || deck.length >= MAX_CARDS) return;
    cutCloth();
    var b = []; for (var c = 0; c < W; c++) b.push(0);
    deck.push({ id: nextId++, bits: b });
    markCustom();
    log.add('jq.log.add', { k: deck.length });
    changed();
    var ol = $('deck'); ol.scrollTop = ol.scrollHeight;
  });
  $('chkBinary').addEventListener('change', renderDeck);

  /* ---------------------------------------------------------------- result and check */
  function check() {
    var cloth = m.cloth, ok = cloth.length === pos, holes = 0, lifted = 0, bad = 0;
    for (var i = 0; i < cloth.length; i++) {
      var want = programRow(i);
      holes += sum(want); lifted += sum(cloth[i]);
      if (bitStr(want) !== bitStr(cloth[i])) { ok = false; bad++; }
    }
    return { ok: ok, rows: cloth.length, holes: holes, lifted: lifted, bad: bad };
  }
  function drawGrid(cv, rowsFn, nRows, nShown) {
    var s = Math.max(2, Math.min(9, Math.floor(300 / Math.max(nRows, 1)), Math.floor(150 / W)));
    cv.width = W * s; cv.height = nRows * s;
    var g = cv.getContext('2d');
    g.fillStyle = '#efe7d6'; g.fillRect(0, 0, cv.width, cv.height);
    for (var i = 0; i < nShown; i++) {
      var row = rowsFn(i), y = cv.height - (i + 1) * s;
      for (var c = 0; c < W; c++) {
        g.fillStyle = row[c] ? '#1f3d73' : '#e9b949';
        g.fillRect(c * s, y, s, s);
      }
    }
  }
  function renderResult() {
    var chk = check(), tot = total();
    drawGrid($('cvDesign'), programRow, tot, tot);
    drawGrid($('cvCloth'), function (i) { return m.cloth[i]; }, tot, Math.min(m.cloth.length, tot));
    var holesDeck = 0; deck.forEach(function (c) { holesDeck += sum(c.bits); });
    var rows = [
      ['res.cards', deck.length], ['res.repeat', R], ['res.picks', tot], ['res.holesDeck', holesDeck],
      ['res.woven', chk.rows + ' / ' + tot], ['res.holesRead', chk.holes], ['res.lifted', chk.lifted]
    ];
    var tb = $('tblStats');
    tb.innerHTML = '';
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      var a = document.createElement('td'); a.textContent = t(r[0]);
      var b = document.createElement('td'); b.textContent = r[1];
      tr.appendChild(a); tr.appendChild(b); tb.appendChild(tr);
    });
    var st = $('outStatus');
    st.className = 'status';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!chk.rows) { st.textContent = t('status.none'); return; }
    if (!chk.ok) { st.textContent = t('status.mismatch', { b: chk.bad }); st.classList.add('err'); return; }
    if (chk.rows < tot) {
      st.textContent = t(stopped ? 'status.stopped' : 'status.partial', { n: chk.rows, tot: tot });
      st.classList.add(stopped ? 'warn' : 'info');
      return;
    }
    st.textContent = t('status.match', { n: tot, h: chk.holes });
    st.classList.add('ok');
  }

  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnOne', 'btnReset', 'selPattern', 'selWidth', 'selRepeat', 'btnEdClear', 'btnEdInvert']
      .forEach(function (id) { $(id).disabled = busy; });
    renderDeck();
    renderEditor();
    m.setInfo(infoText());
  }

  /* ---------------------------------------------------------------- speed and language */
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    m.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  $('speed').addEventListener('input', applySpeed);
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  function fillPatterns() {
    var s = $('selPattern');
    s.innerHTML = '';
    for (var i = 0; i <= CUSTOM; i++) {
      var o = document.createElement('option');
      o.value = i; o.textContent = t('jq.pat.' + i);
      if (i === CUSTOM) o.disabled = true;
      s.appendChild(o);
    }
    s.value = String(preset);
    var r = $('selRepeat'), rv = String(R);
    r.innerHTML = '';
    [1, 2, 3, 4].forEach(function (n) {
      var o = document.createElement('option'); o.value = n; o.textContent = t('ctl.times', { n: n }); r.appendChild(o);
    });
    r.value = rv;
  }

  function renderAll() {
    m.setLabels(t);
    fillPatterns();
    applySpeed();
    renderDeck();
    renderEditor();
    log.render();
    renderResult();
    idle();
  }

  // test hook (used by automated checks; harmless for users)
  window.JQ_APP = {
    deck: function () { return deck; }, pos: function () { return pos; }, machine: m, runner: runner,
    check: check, presets: PRESETS, total: total
  };

  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  fillPatterns();
  loadPreset(4, false);
  renderAll();
})();
