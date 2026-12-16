/* Hollerith tabulator page: card deck, pantograph punch, tabulating, counters, check, log. */
(function () {
  'use strict';
  var t = UI.t;
  var SPEEDS = [900, 450, 200, 70, 0];
  var FIELDS = HO.FIELDS, NCAT = HO.NCAT;
  var FIRST_SEED = 2067;   // a balanced first population of 12 people
  function $(id) { return document.getElementById(id); }

  var m = new HollerithMachine($('machine'));
  var log = new UI.LogView($('log'), { placeKeys: ['a', 'b', 'c', 'd', 'e', 'x', 'y', 'cat'], placePrefix: 'ho.c.' });
  var runner = new UI.Runner(function () { updatePlayback(); updateButtons(); renderResult(); });
  var updatePlayback = UI.bindPlayback(runner);

  var seed = FIRST_SEED, rng = null, nextId = 1;
  var deck = [];          // cards: { id, v: [sex, age, marital, region, literacy] }
  var nextIndex = 0;      // next card in the hopper
  var readCards = [];     // cards whose circuits were counted since the last reset
  var sortedCards = [];   // cards dropped into the sorting box since it was emptied
  var draft = [null, null, null, null, null];
  var stopped = false;

  /* ---------------------------------------------------------------- random population */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(w) {
    var s = 0, i; for (i = 0; i < w.length; i++) s += w[i];
    var r = rng() * s;
    for (i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; }
    return w.length - 1;
  }
  var MARITAL = [[100, 0, 0], [62, 36, 2], [14, 79, 7], [8, 76, 16], [6, 56, 38]];
  function randomCard() {
    var age = pick([33, 28, 19, 12, 8]);
    return {
      id: nextId++,
      v: [pick([51, 49]), age, pick(MARITAL[age]), pick([30, 35, 29, 6]), pick(age === 0 ? [70, 30] : [86, 14])]
    };
  }
  function cardParams(card, extra) {
    var p = extra || {}, keys = ['a', 'b', 'c', 'd', 'e'];
    HO.holes(card).forEach(function (c, f) { p[keys[f]] = c; });
    return p;
  }

  /* ---------------------------------------------------------------- state changes */
  function resetCounters(silent) {
    readCards = []; sortedCards = []; nextIndex = 0; stopped = false;
    m.setHopper(deck.length);
    var pr = m.resetCounters();
    if (!silent) log.add('ho.log.reset');
    renderDeck(); renderResult();
    return pr;
  }
  function newDeck(logIt) {
    rng = mulberry32(seed);
    nextId = 1;
    deck = [];
    var n = parseInt($('selSize').value, 10);
    for (var i = 0; i < n; i++) deck.push(randomCard());
    resetCounters(true);
    if (logIt) log.add('ho.log.newDeck', { n: n, s: seed });
  }

  /* ---------------------------------------------------------------- reading cards */
  function gate() { return runner.gate(); }
  async function readOne(i) {
    var card = deck[i];
    nextIndex = i + 1;
    m.setHopper(deck.length - nextIndex);
    renderDeck();
    await gate();
    log.add('ho.log.card', cardParams(card, { n: card.id }), 'title');
    await m.feed(card);
    log.add('ho.log.feed', {}, 'sub');
    await gate();
    var res = await m.closePress();
    log.add('ho.log.press', {}, 'sub');
    await m.count(res);
    readCards.push(card);
    log.add('ho.log.dials', cardParams(card), 'sub');
    var A = m.andPair[0], B = m.andPair[1];
    if (res.and) log.add('ho.log.andYes', { x: A, y: B, v: m.andCount }, 'sub');
    else log.add('ho.log.andNo', { x: A, y: B }, 'sub');
    renderResult();
    await gate();
    var k = await m.sortCard();
    sortedCards.push(card);
    log.add('ho.log.sort', { cat: HO.catOf(m.sortField, k) }, 'sub');
    renderDeck(); renderResult();
  }

  function start(fn) {
    if (runner.active) return;
    stopped = false;
    runner.run(fn).then(function () {
      renderDeck(); renderResult();
    }, function (err) {
      if (err instanceof UI.Cancelled) {
        m.abort();
        stopped = true;
        log.add('log.stopped', {}, 'warn');
        renderDeck(); renderResult();
      } else { console.error(err); }
    });
  }
  function tabulate() {
    if (!deck.length) return;
    start(async function () {
      log.add('ho.log.run', { n: deck.length }, 'title');
      await gate();
      await resetCounters();
      for (var i = 0; i < deck.length; i++) await readOne(i);
      log.add('ho.log.done', { n: readCards.length }, 'done');
    });
  }
  function readNext() {
    if (runner.active) return;
    if (nextIndex >= deck.length) { log.add('ho.log.hopperEmpty', {}, 'warn'); return; }
    start(function () { return readOne(nextIndex); });
  }
  $('btnRun').addEventListener('click', tabulate);
  $('btnRead').addEventListener('click', readNext);
  $('btnReset').addEventListener('click', function () { if (!runner.active) resetCounters(); });
  m.on('user', function (type) { if (type === 'read') readNext(); });

  /* ---------------------------------------------------------------- wiring: sorting box and AND relay */
  function fillSelects() {
    var s = $('selSort'), v = s.value || String(m.sortField);
    s.innerHTML = '';
    FIELDS.forEach(function (n, f) {
      var o = document.createElement('option'); o.value = f; o.textContent = t('ho.f.' + f); s.appendChild(o);
    });
    s.value = v;
    ['selAndA', 'selAndB'].forEach(function (id, j) {
      var sel = $(id);
      sel.innerHTML = '';
      FIELDS.forEach(function (n, f) {
        var g = document.createElement('optgroup'); g.label = t('ho.f.' + f);
        for (var k = 0; k < n; k++) {
          var c = HO.catOf(f, k);
          var o = document.createElement('option'); o.value = c; o.textContent = t('ho.cs.' + c); g.appendChild(o);
        }
        sel.appendChild(g);
      });
      sel.value = String(m.andPair[j]);
    });
  }
  $('selSort').addEventListener('change', function () {
    var f = parseInt($('selSort').value, 10);
    m.setSortField(f);
    sortedCards = [];
    log.add('ho.log.sortField', { x: 20 + f });
    renderResult();
  });
  function changeAnd() {
    var a = parseInt($('selAndA').value, 10), b = parseInt($('selAndB').value, 10);
    m.setAndPair(a, b);
    resetCounters(true);
    log.add('ho.log.andPair', { x: a, y: b });
  }
  $('selAndA').addEventListener('change', changeAnd);
  $('selAndB').addEventListener('change', changeAnd);

  /* ---------------------------------------------------------------- deck */
  function cardText(card) {
    return HO.holes(card).map(function (c) { return t('ho.cs.' + c); }).join(' · ');
  }
  function renderDeck() {
    var ol = $('deckList');
    ol.innerHTML = '';
    if (!deck.length) {
      var e = document.createElement('li'); e.className = 'ho-deck-empty'; e.textContent = t('deck.empty'); ol.appendChild(e);
    }
    deck.forEach(function (card, i) {
      var li = document.createElement('li');
      if (i < nextIndex) li.className = 'read';
      if (i === nextIndex && !runner.active) li.className = 'next';
      if (runner.active && i === nextIndex - 1) li.className = 'current';
      var num = document.createElement('span'); num.className = 'ho-num-id'; num.textContent = '#' + card.id;
      var txt = document.createElement('span'); txt.className = 'ho-ctext'; txt.textContent = cardText(card);
      var st = document.createElement('span'); st.className = 'ho-state';
      st.textContent = i < nextIndex ? '✓' : (i === nextIndex ? '▶' : '');
      st.title = i < nextIndex ? t('deck.read') : (i === nextIndex ? t('deck.next') : '');
      var rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'ho-rm'; rm.textContent = '×'; rm.title = t('btn.remove');
      rm.setAttribute('aria-label', t('btn.remove'));
      rm.disabled = runner.active;
      rm.addEventListener('click', function () { removeCard(i); });
      li.appendChild(st); li.appendChild(num); li.appendChild(txt); li.appendChild(rm);
      ol.appendChild(li);
    });
    $('deckInfo').textContent = t('deck.info', { n: deck.length, s: seed, h: deck.length - nextIndex });
  }
  function removeCard(i) {
    if (runner.active) return;
    var card = deck[i];
    deck.splice(i, 1);
    if (i < nextIndex) nextIndex--;
    m.setHopper(deck.length - nextIndex);
    log.add('ho.log.remove', { n: card.id });
    renderDeck(); renderResult();
  }
  function addCard(card, key) {
    deck.push(card);
    m.setHopper(deck.length - nextIndex);
    log.add(key, cardParams(card, { n: card.id }));
    renderDeck(); renderResult();
    var ol = $('deckList'); ol.scrollTop = ol.scrollHeight;
  }
  $('btnNewDeck').addEventListener('click', function () {
    if (runner.active) return;
    seed++;
    newDeck(true);
  });
  $('selSize').addEventListener('change', function () { if (!runner.active) newDeck(true); });
  $('btnAddRandom').addEventListener('click', function () { if (!runner.active) addCard(randomCard(), 'ho.log.add'); });

  /* ---------------------------------------------------------------- pantograph punch */
  function renderPunch() {
    var host = $('punch');
    host.innerHTML = '';
    FIELDS.forEach(function (n, f) {
      var row = document.createElement('div'); row.className = 'ho-prow';
      var name = document.createElement('span'); name.className = 'ho-pname'; name.textContent = t('ho.f.' + f);
      row.appendChild(name);
      var opts = document.createElement('div'); opts.className = 'ho-popts';
      for (var k = 0; k < n; k++) {
        (function (k) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'ho-pos-btn' + (draft[f] === k ? ' on' : '');
          b.setAttribute('aria-pressed', draft[f] === k ? 'true' : 'false');
          b.disabled = runner.active;
          var hole = document.createElement('span'); hole.className = 'ho-phole';
          var lbl = document.createElement('span'); lbl.textContent = t('ho.cs.' + HO.catOf(f, k));
          b.appendChild(hole); b.appendChild(lbl);
          b.addEventListener('click', function () {
            draft[f] = draft[f] === k ? null : k;
            $('punchErr').hidden = true;
            renderPunch();
          });
          opts.appendChild(b);
        })(k);
      }
      row.appendChild(opts);
      host.appendChild(row);
    });
  }
  $('btnPunch').addEventListener('click', function () {
    if (runner.active) return;
    if (draft.some(function (v) { return v == null; })) {
      $('punchErr').textContent = t('err.punch'); $('punchErr').hidden = false; return;
    }
    addCard({ id: nextId++, v: draft.slice() }, 'ho.log.punch');
    draft = [null, null, null, null, null];
    renderPunch();
  });
  $('btnPunchClear').addEventListener('click', function () {
    draft = [null, null, null, null, null]; $('punchErr').hidden = true; renderPunch();
  });

  /* ---------------------------------------------------------------- result and check */
  /** Direct count from the data (no machine involved). */
  function directCount() {
    var cnt = [], i, A = m.andPair[0], B = m.andPair[1], and = 0;
    for (i = 0; i < NCAT; i++) cnt.push(0);
    readCards.forEach(function (card) {
      HO.holes(card).forEach(function (c) { cnt[c]++; });
      if (HO.hasHole(card, A) && HO.hasHole(card, B)) and++;
    });
    var comp = [];
    for (i = 0; i < FIELDS[m.sortField]; i++) comp.push(0);
    sortedCards.forEach(function (card) { comp[card.v[m.sortField]]++; });
    return { cnt: cnt, and: and, comp: comp };
  }
  function row(tb, label, dial, direct, cls) {
    var tr = document.createElement('tr');
    if (cls) tr.className = cls;
    var ok = dial === direct;
    [label, dial, direct, ok ? '✓' : '✗'].forEach(function (v, j) {
      var td = document.createElement('td'); td.textContent = v;
      if (j === 3) td.className = ok ? 'ok' : 'bad';
      tr.appendChild(td);
    });
    tb.appendChild(tr);
    return ok;
  }
  function checkAll() {
    var d = directCount(), ok = true, c;
    for (c = 0; c < NCAT; c++) ok = ok && m.counts[c] === d.cnt[c];
    ok = ok && m.andCount === d.and;
    for (c = 0; c < d.comp.length; c++) ok = ok && m.comp[c] === d.comp[c];
    return { ok: ok, d: d };
  }
  function renderResult() {
    var chk = checkAll(), d = chk.d;
    $('outRead').textContent = readCards.length;
    var tb = $('tblCounters');
    tb.innerHTML = '';
    for (var c = 0; c < NCAT; c++) {
      var f = HO.fieldOf(c);
      row(tb, t('ho.cs.' + c), m.counts[c], d.cnt[c], c === HO.OFF[f] && c ? 'grp' : '');
    }
    row(tb, t('res.and', { a: t('ho.cs.' + m.andPair[0]), b: t('ho.cs.' + m.andPair[1]) }), m.andCount, d.and, 'grp and');
    $('thBox').textContent = t('res.box', { f: t('ho.f.' + m.sortField) });
    var tb2 = $('tblBox');
    tb2.innerHTML = '';
    for (var k = 0; k < d.comp.length; k++) row(tb2, t('ho.cs.' + HO.catOf(m.sortField, k)), m.comp[k], d.comp[k]);

    var st = $('outStatus');
    st.className = 'status';
    if (runner.active) {
      st.textContent = t(runner.wake ? (runner.paused ? 'status.paused' : 'status.waiting') : 'status.running');
      st.classList.add('info');
      return;
    }
    if (!readCards.length && !sortedCards.length) { st.textContent = t('status.none'); return; }
    if (!chk.ok) { st.textContent = t('status.mismatch'); st.classList.add('err'); return; }
    if (stopped) { st.textContent = t('status.stopped'); st.classList.add('warn'); return; }
    st.textContent = t('status.match', { n: readCards.length });
    st.classList.add('ok');
  }

  function updateButtons() {
    var busy = runner.active;
    ['btnRun', 'btnRead', 'btnReset', 'btnNewDeck', 'btnAddRandom', 'selSize', 'selSort', 'selAndA', 'selAndB', 'btnPunch', 'btnPunchClear']
      .forEach(function (id) { $(id).disabled = busy; });
    m.setLocked(busy);
    renderDeck();
    renderPunch();
  }

  /* ---------------------------------------------------------------- speed and language */
  function applySpeed() {
    var i = parseInt($('speed').value, 10);
    m.setSpeed(SPEEDS[i]);
    $('speedVal').textContent = t('speed.' + i);
  }
  $('speed').addEventListener('input', applySpeed);
  $('btnClearLog').addEventListener('click', function () { log.clear(); });

  function renderAll() {
    m.setLabels(t);
    fillSelects();
    applySpeed();
    if (!$('punchErr').hidden) $('punchErr').textContent = t('err.punch');
    renderDeck();
    renderPunch();
    log.render();
    renderResult();
  }

  // test hook (used by automated checks; harmless for users)
  window.HO_APP = {
    deck: function () { return deck; }, readCards: function () { return readCards; },
    sortedCards: function () { return sortedCards; }, machine: m, runner: runner, check: checkAll
  };

  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  newDeck(false);
  renderAll();
})();
