/*
 * Calendar and astronomy for the Antikythera model.
 * The model reproduces what the mechanism computed with gears:
 *   - the mean Sun (uniform motion, one turn per year);
 *   - the Moon with its first anomaly (the pin-and-slot gearing, about ±6.3°);
 *   - the Moon's phase, the 19-year Metonic and 76-year Callippic calendar cycles,
 *     the 4-year Games cycle, the 223-month Saros eclipse cycle and the triple Saros (Exeligmos).
 * Cycle counts start at the first mean new moon after 1 May 205 BC, a date proposed
 * by researchers as the epoch of the mechanism's dials. Eclipse "glyphs" are computed with
 * modern mean elements, not copied from the surviving inscriptions.
 */
(function () {
  'use strict';
  var RAD = Math.PI / 180;
  var SYN = 29.530588853;            // synodic month, days
  var NM0 = 2451550.09766;           // mean new moon, 6 Jan 2000
  var J2000 = 2451545.0;
  var NABONASSAR = 1448638;          // JD of 1 Thoth, year 1 of Nabonassar (26 Feb 747 BC)

  function norm(a) { return ((a % 360) + 360) % 360; }
  function mod(a, n) { return ((a % n) + n) % n; }

  /** JD at 0h of a calendar date (Julian calendar before 15 Oct 1582, Gregorian after). Year is astronomical (0 = 1 BC). */
  function toJD(y, m, d) {
    var Y = y, M = m;
    if (M <= 2) { Y -= 1; M += 12; }
    var greg = y > 1582 || (y === 1582 && (m > 10 || (m === 10 && d >= 15)));
    var B = 0;
    if (greg) { var A = Math.floor(Y / 100); B = 2 - A + Math.floor(A / 4); }
    return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + d + B - 1524.5;
  }

  function fromJD(jd) {
    var Z = Math.floor(jd + 0.5), A = Z;
    if (Z >= 2299161) { var al = Math.floor((Z - 1867216.25) / 36524.25); A = Z + 1 + al - Math.floor(al / 4); }
    var B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    var day = B - D - Math.floor(30.6001 * E);
    var month = E < 14 ? E - 1 : E - 13;
    var year = month > 2 ? C - 4716 : C - 4715;
    return { year: year, month: month, day: day };
  }

  function daysInMonth(y, m) {
    var a = toJD(y, m, 1), b = m === 12 ? toJD(y + 1, 1, 1) : toJD(y, m + 1, 1);
    return Math.round(b - a);
  }

  var EPOCH_K = Math.ceil((toJD(-204, 5, 1) - NM0) / SYN);   // first mean new moon after 1 May 205 BC

  function fArg(jd) { return norm(93.272 + 13.229350 * (jd - J2000)); }

  /** Eclipse possibilities (with mean elements) for every month of one Saros cycle. */
  var glyphCache = {};
  function sarosGlyphs(cycle) {
    if (glyphCache[cycle]) return glyphCache[cycle];
    var out = [];
    for (var c = 0; c < 223; c++) {
      var k = EPOCH_K + cycle * 223 + c;
      var nm = NM0 + k * SYN, fm = nm + SYN / 2;
      var fn = fArg(nm), ff = fArg(fm);
      var dn = Math.min(norm(fn) % 180, 180 - norm(fn) % 180);
      var df = Math.min(norm(ff) % 180, 180 - norm(ff) % 180);
      out.push({ solar: dn < 17.5, lunar: df < 12.0 });
    }
    glyphCache[cycle] = out;
    return out;
  }

  function state(jd) {
    var d = jd - J2000;
    var sun = norm(280.460 + 0.9856474 * d);
    var moonMean = norm(218.316 + 13.176396 * d);
    var anomaly = norm(134.963 + 13.064993 * d);
    var moonAnom = 6.289 * Math.sin(anomaly * RAD);
    var moon = norm(moonMean + moonAnom);
    var elong = norm(moon - sun);
    var illum = (1 - Math.cos(elong * RAD)) / 2;

    var k = Math.floor((jd - NM0) / SYN);
    var rel = k - EPOCH_K;
    var monthFrac = (jd - (NM0 + k * SYN)) / SYN;      // 0..1 within the month
    var metonic = mod(rel, 235);
    var callippic = mod(Math.floor(rel / 235), 4);
    var saros = mod(rel, 223);
    var sarosCycle = Math.floor(rel / 223);
    var exeligmos = mod(sarosCycle, 3);
    var glyphs = sarosGlyphs(sarosCycle);
    // eclipse possibilities at the nearest new moon and the nearest full moon
    function glyphAt(kk) {
      var r = kk - EPOCH_K;
      return sarosGlyphs(Math.floor(r / 223))[mod(r, 223)];
    }
    var kNew = Math.round((jd - NM0) / SYN);
    var kFull = Math.round((jd - NM0) / SYN - 0.5);
    var nearEclipse = {
      solar: glyphAt(kNew).solar, newMoonJD: NM0 + kNew * SYN,
      lunar: glyphAt(kFull).lunar, fullMoonJD: NM0 + (kFull + 0.5) * SYN
    };

    var cal = fromJD(jd);
    var games = mod(cal.year + 775, 4);                // year 1 of an Olympiad = the year of the Olympic Games

    var edays = Math.floor(jd - NABONASSAR + 0.5);
    var edoy = mod(edays, 365);

    return {
      jd: jd, cal: cal,
      sun: sun, moon: moon, moonMean: moonMean, moonAnomalyCorr: moonAnom, anomaly: anomaly,
      elong: elong, illum: illum, moonAge: elong / 360 * SYN,
      lunation: rel, monthFrac: monthFrac,
      metonic: metonic, metonicYear: Math.floor(metonic * 19 / 235) + 1, callippic: callippic,
      saros: saros, sarosCycle: sarosCycle, exeligmos: exeligmos, glyphs: glyphs, eclipse: nearEclipse,
      games: games,
      egyptDoy: edoy, egyptMonth: Math.floor(edoy / 30), egyptDay: (edoy % 30) + 1,
      years: d / 365.25
    };
  }

  window.Astro = {
    toJD: toJD, fromJD: fromJD, daysInMonth: daysInMonth, state: state, norm: norm, mod: mod,
    SYN: SYN, J2000: J2000
  };
})();
