/* Antikythera mechanism page: date ↔ crank ↔ dials and gears. */
(function () {
  'use strict';
  var t = UI.t;
  function $(id) { return document.getElementById(id); }
  var DAYS_PER_CRANK_TURN = 365.25 * 48 / 224;   // a1 (48) drives b1 (224): ≈ 78 days per turn
  var RATES = [1, 7, 30, 365.25];                 // days per second for "play"

  var dials = new AntikytheraDials($('machine'));
  var gears = new AntikytheraGears($('machine'));
  var view = 'dials';
  var jd = Math.floor(Astro.toJD(2026, 1, 1)) + 0.5;
  (function () {   // today, at noon
    var n = new Date();
    jd = Astro.toJD(n.getFullYear(), n.getMonth() + 1, n.getDate()) + 0.5;
  })();

  /* ---------------------------------------------------------------- view */
  function setView(v) {
    view = v;
    dials.svg.style.display = v === 'dials' ? '' : 'none';
    gears.svg.style.display = v === 'gears' ? '' : 'none';
    document.querySelectorAll('.view-tabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.view === v); });
    render();
  }
  document.querySelectorAll('.view-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { setView(b.dataset.view); });
  });

  /* ---------------------------------------------------------------- formatting */
  function dateText(cal) {
    var y = cal.year;
    var yr = y <= 0 ? t('ak.bc', { y: 1 - y }) : t('ak.ad', { y: y });
    var greg = Astro.toJD(cal.year, cal.month, cal.day) >= 2299160.5;
    return t('ak.dateFmt', { d: cal.day, m: t('ak.mon.' + (cal.month - 1)), y: yr, c: t(greg ? 'ak.gregorian' : 'ak.julian') });
  }
  function zodText(lon) {
    var sign = Math.floor(lon / 30);
    return t('ak.zod.' + sign) + ' ' + Math.floor(lon % 30) + '°';
  }
  function phaseKey(e) {
    var i = Math.floor(((e + 22.5) % 360) / 45);
    return 'ak.phase.' + i;
  }

  /* ---------------------------------------------------------------- render */
  function crankAngle() { return (jd - Astro.J2000) / DAYS_PER_CRANK_TURN * 360 % 360; }

  function render() {
    var s = Astro.state(jd);
    if (view === 'dials') dials.update(s, crankAngle());
    else gears.update(s);
    var out = [
      ['ak.r.date', dateText(s.cal)],
      ['ak.r.egypt', t('ak.egyptFmt', { d: s.egyptDay, m: t('ak.egm.' + s.egyptMonth) })],
      ['ak.r.sun', zodText(s.sun)],
      ['ak.r.moon', zodText(s.moon) + '  (' + t('ak.anom', { d: (s.moonAnomalyCorr >= 0 ? '+' : '') + s.moonAnomalyCorr.toFixed(1) }) + ')'],
      ['ak.r.phase', t(phaseKey(s.elong)) + ', ' + Math.round(s.illum * 100) + '% · ' + t('ak.age', { d: s.moonAge.toFixed(1) })],
      ['ak.r.metonic', t('ak.metonicFmt', { m: s.metonic + 1, y: s.metonicYear })],
      ['ak.r.callippic', t('ak.callippicFmt', { n: s.callippic + 1 })],
      ['ak.r.games', t('ak.games.' + s.games)],
      ['ak.r.saros', t('ak.sarosFmt', { m: s.saros + 1 })],
      ['ak.r.eclipse', s.eclipse.solar || s.eclipse.lunar ?
        [s.eclipse.lunar ? t('ak.lunar') : null, s.eclipse.solar ? t('ak.solar') : null].filter(Boolean).join('; ') : t('ak.noEclipse')],
      ['ak.r.exeligmos', t('ak.exeligmosFmt', { h: [0, 8, 16][s.exeligmos] })]
    ];
    var box = $('readouts');
    box.innerHTML = '';
    out.forEach(function (r) {
      var dt = document.createElement('dt'); dt.textContent = t(r[0]);
      var dd = document.createElement('dd'); dd.textContent = r[1];
      if (r[0] === 'ak.r.eclipse' && (s.eclipse.solar || s.eclipse.lunar)) dd.className = 'eclipse';
      box.appendChild(dt); box.appendChild(dd);
    });
    $('bigDate').textContent = dateText(s.cal);
  }

  /* ---------------------------------------------------------------- date input */
  function fillMonthSelect() {
    var sel = $('inMonth'), v = sel.value;
    sel.innerHTML = '';
    for (var i = 0; i < 12; i++) {
      var o = document.createElement('option');
      o.value = i + 1;
      o.textContent = I18N.lang === 'ru' ? t('ak.monN.' + i) : t('ak.mon.' + i);
      sel.appendChild(o);
    }
    sel.value = v || 1;
    var era = $('inEra'), ev = era.value;
    era.innerHTML = '<option value="ad"></option><option value="bc"></option>';
    era.options[0].textContent = t('ak.eraAD');
    era.options[1].textContent = t('ak.eraBC');
    era.value = ev || 'ad';
  }
  function syncInputs() {
    var c = Astro.fromJD(jd);
    $('inDay').value = c.day;
    $('inMonth').value = c.month;
    $('inYear').value = c.year <= 0 ? 1 - c.year : c.year;
    $('inEra').value = c.year <= 0 ? 'bc' : 'ad';
  }
  function showError(key) { var e = $('inputErr'); e.dataset.key = key; e.textContent = t(key); e.hidden = false; }
  function hideError() { $('inputErr').hidden = true; }

  function readInputs() {
    var d = parseInt($('inDay').value, 10), m = parseInt($('inMonth').value, 10), y = parseInt($('inYear').value, 10);
    if (!(y >= 1) || !(d >= 1)) return null;
    var ay = $('inEra').value === 'bc' ? 1 - y : y;
    if (ay < -2999 || ay > 3000) return null;
    if (d > Astro.daysInMonth(ay, m)) return null;
    if (ay === 1582 && m === 10 && d > 4 && d < 15) return null;
    return Astro.toJD(ay, m, d) + 0.5;
  }

  /* ---------------------------------------------------------------- motion */
  var anim = null;      // { from, to, start, dur }
  var playing = 0;      // -1, 0, +1
  var lastFrame = 0;

  function frame(ts) {
    if (anim) {
      var k = Math.min(1, (ts - anim.start) / anim.dur);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      jd = anim.from + (anim.to - anim.from) * e;
      if (k >= 1) { jd = anim.to; anim = null; syncInputs(); }
      render();
    } else if (playing) {
      var dt = lastFrame ? Math.min(0.1, (ts - lastFrame) / 1000) : 0;
      jd += playing * RATES[parseInt($('rate').value, 10)] * dt;
      if (jd < Astro.toJD(-2999, 1, 1)) { jd = Astro.toJD(-2999, 1, 1) + 0.5; stop(); }
      if (jd > Astro.toJD(3000, 12, 31)) { jd = Astro.toJD(3000, 12, 31) + 0.5; stop(); }
      render();
      syncInputs();
    }
    lastFrame = ts;
    if (anim || playing) requestAnimationFrame(frame);
    else lastFrame = 0;
  }
  function goTo(target, ms) {
    stop();
    if (Math.abs(target - jd) > 4000) { jd = target; syncInputs(); render(); return; }
    anim = { from: jd, to: target, start: performance.now(), dur: ms || 700 };
    requestAnimationFrame(frame);
  }
  function play(dir) {
    anim = null;
    if (playing === dir) { stop(); return; }
    playing = dir;
    updatePlayButtons();
    requestAnimationFrame(frame);
  }
  function stop() { playing = 0; updatePlayButtons(); }
  function updatePlayButtons() {
    $('btnPlay').classList.toggle('active', playing === 1);
    $('btnBack').classList.toggle('active', playing === -1);
    $('btnPlay').textContent = t(playing === 1 ? 'ak.stop' : 'ak.play');
    $('btnBack').textContent = t(playing === -1 ? 'ak.stop' : 'ak.playBack');
  }

  function stepMonth(n) {
    var c = Astro.fromJD(jd), m = c.month - 1 + n;
    var y = c.year + Math.floor(m / 12);
    m = Astro.mod(m, 12) + 1;
    var d = Math.min(c.day, Astro.daysInMonth(y, m));
    return Astro.toJD(y, m, d) + 0.5;
  }

  $('btnSet').addEventListener('click', function () {
    var v = readInputs();
    if (v == null) { showError('ak.err.date'); return; }
    hideError();
    goTo(v, 1200);
  });
  $('btnToday').addEventListener('click', function () {
    var n = new Date();
    hideError();
    goTo(Astro.toJD(n.getFullYear(), n.getMonth() + 1, n.getDate()) + 0.5, 1200);
  });
  ['inDay', 'inYear'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') $('btnSet').click(); });
    $(id).addEventListener('input', hideError);
  });
  document.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = b.dataset.step, target;
      var base = anim ? anim.to : jd;
      if (s === 'd') target = base + parseInt(b.dataset.n, 10);
      else if (s === 'm') { var keep = jd; jd = base; target = stepMonth(parseInt(b.dataset.n, 10)); jd = keep; }
      else { var keep2 = jd; jd = base; target = stepMonth(12 * parseInt(b.dataset.n, 10)); jd = keep2; }
      goTo(target, 600);
    });
  });
  document.querySelectorAll('[data-example]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.dataset.example.split(',').map(Number);
      hideError();
      goTo(Astro.toJD(p[0], p[1], p[2]) + 0.5, 1200);
    });
  });
  $('btnPlay').addEventListener('click', function () { play(1); });
  $('btnBack').addEventListener('click', function () { play(-1); });
  $('rate').addEventListener('input', function () { $('rateVal').textContent = t('ak.rate.' + $('rate').value); });

  dials.on('crankStart', function () { stop(); anim = null; });
  dials.on('crank', function (deg) {
    jd += deg / 360 * DAYS_PER_CRANK_TURN;
    syncInputs();
    render();
  });

  /* ---------------------------------------------------------------- language */
  function renderAll() {
    dials.setLabels(t);
    gears.setLabels(t);
    fillMonthSelect();
    syncInputs();
    updatePlayButtons();
    $('rateVal').textContent = t('ak.rate.' + $('rate').value);
    var e = $('inputErr');
    if (!e.hidden && e.dataset.key) e.textContent = t(e.dataset.key);
    render();
  }
  I18N.onChange(renderAll);
  UI.initPage();
  I18N.init();
  renderAll();
  setView('dials');
})();
