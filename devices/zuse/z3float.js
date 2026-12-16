/*
 * Z3-style binary floating point (model).
 *   word = 1 sign bit | 7-bit exponent (two's complement, −64…63) | 14-bit mantissa fraction.
 *   value = ±1.m × 2^e; the leading 1 is implicit (not stored). Zero is marked by a separate zero flag.
 * Internally a non-zero word is {z:false, s, e, M} with M = 2^14 + m (15 significant bits).
 * All operations round to nearest (ties to even) with guard bits, so each result is the
 * correctly rounded value of the exact result.
 */
(function () {
  'use strict';
  var FB = 14, HID = 16384, TOP = 32768, EMIN = -64, EMAX = 63;
  function p2(k) { return Math.pow(2, k); }
  function sn(n) { return n < 0 ? '\u2212' + (-n) : String(n); }

  function zero(s) { return { z: true, s: s ? 1 : 0, e: 0, M: 0 }; }
  /** Range check after rounding. Returns {w} or {err} or {w: zero, under: true}. */
  function pack(s, e, M) {
    if (M === TOP) { M = HID; e++; }
    if (e > EMAX) return { err: 'overflow' };
    if (e < EMIN) return { w: zero(s), under: true };
    return { w: { z: false, s: s, e: e, M: M } };
  }
  /** Round q + rem/den to an integer, ties to even. cmp = sign(2·rem − den). */
  function rnd(q, twoRem, den) {
    if (twoRem > den || (twoRem === den && q % 2 === 1)) return q + 1;
    return q;
  }

  /* ------------------------------------------------------------ conversion */
  function fromNumber(x) {
    if (x === 0) return { w: zero(1 / x < 0) };
    if (!isFinite(x) || isNaN(x)) return { err: 'overflow' };
    var s = x < 0 ? 1 : 0, a = Math.abs(x);
    var e = Math.floor(Math.log2(a));
    if (e > EMAX + 2) return { err: 'overflow' };
    if (e < EMIN - 3) return { w: zero(s), under: true };
    while (a >= p2(e + 1)) e++;
    while (a < p2(e)) e--;
    var scaled = a * p2(FB - e);          // exact: multiplication by a power of two
    var f = Math.floor(scaled), d = scaled - f;
    var M = (d > 0.5 || (d === 0.5 && f % 2 === 1)) ? f + 1 : f;
    return pack(s, e, M);
  }

  /** Normalise a typed number: spaces removed, "," → ".", "−" → "-". Returns null if not a number. */
  function parseDecimal(str) {
    var t = String(str).replace(/[\s ]/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
    var mt = /^([+-])?(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d{1,4}))?$/.exec(t);
    if (!mt) return null;
    var ip = mt[2] || '', fp = mt[3] || '';
    if (!ip && !fp) return null;
    return { s: mt[1] === '-' ? 1 : 0, digits: (ip + fp).replace(/^0+/, ''), exp10: (mt[4] ? parseInt(mt[4], 10) : 0) - fp.length, text: t };
  }
  function bitLen(n) { return n === 0n ? 0 : n.toString(2).length; }

  /** Exact decimal → Z3 conversion (BigInt rational arithmetic, round to nearest, ties to even). */
  function fromDecimal(str) {
    var p = parseDecimal(str);
    if (!p) return { err: 'format' };
    if (!p.digits) return { w: zero(p.s), exactZero: true };
    var mag = p.digits.length + p.exp10;           // 10^(mag−1) ≤ |x| < 10^mag
    if (mag > 21) return { err: 'overflow' };
    if (mag < -22) return { w: zero(p.s), under: true };
    var N = BigInt(p.digits), D = 1n;
    if (p.exp10 >= 0) N *= 10n ** BigInt(p.exp10); else D = 10n ** BigInt(-p.exp10);
    var e = bitLen(N) - bitLen(D);
    // make 2^e ≤ N/D < 2^(e+1)
    function ge(k) { return k >= 0 ? N >= (D << BigInt(k)) : (N << BigInt(-k)) >= D; }
    if (!ge(e)) e--;
    var k = FB - e, num = N, den = D;
    if (k >= 0) num = N << BigInt(k); else den = D << BigInt(-k);
    var q = num / den, r = num - q * den;
    var tr = 2n * r, M = Number(q);
    if (tr > den || (tr === den && M % 2 === 1)) M++;
    var res = pack(p.s, e, M);
    res.inexact = r !== 0n;
    return res;
  }

  function toNumber(w) {
    if (w.z) return w.s ? -0 : 0;
    return (w.s ? -1 : 1) * w.M * p2(w.e - FB);
  }

  /** Exact decimal expansion of a word (it is a finite binary fraction, so it is finite). */
  function exactDecimal(w) {
    if (w.z) return '0';
    var k = w.e - FB, str;
    if (k >= 0) str = (BigInt(w.M) << BigInt(k)).toString();
    else {
      var n = (BigInt(w.M) * 5n ** BigInt(-k)).toString(), fd = -k;
      while (n.length <= fd) n = '0' + n;
      str = n.slice(0, n.length - fd) + '.' + n.slice(n.length - fd);
      str = str.replace(/0+$/, '').replace(/\.$/, '');
    }
    return (w.s ? '−' : '') + str;
  }

  /* ------------------------------------------------------------ bits */
  function pad(s, n) { while (s.length < n) s = '0' + s; return s; }
  function bits(w) {
    if (w.z) return { sign: String(w.s), exp: '0000000', man: '00000000000000' };
    return { sign: String(w.s), exp: pad(((w.e + 128) & 127).toString(2), 7), man: pad((w.M - HID).toString(2), 14) };
  }
  /** "1.01100000000000" from the 15-bit significand */
  function manStr(M) { var b = M.toString(2); return b[0] + '.' + b.slice(1); }
  /** Binary fixed-point text of integer n with fb fraction bits; at most maxFrac fraction digits shown. */
  function fixedBin(n, fb, maxFrac) {
    var b = n.toString(2);
    while (b.length < fb + 1) b = '0' + b;
    var ip = b.slice(0, b.length - fb), fp = b.slice(b.length - fb);
    if (maxFrac && fp.length > maxFrac) fp = fp.slice(0, maxFrac) + '…';
    return ip + '.' + fp;
  }
  /** Ordinal used to count units in the last place between two words of the same sign. */
  function ord(w) { if (w.z) return 0; var k = (w.e - EMIN) * HID + (w.M - HID) + 1; return w.s ? -k : k; }
  function ulpDiff(a, b) { return Math.abs(ord(a) - ord(b)); }
  function neg(w) { return w.z ? zero(!w.s) : { z: false, s: 1 - w.s, e: w.e, M: w.M }; }

  /* ------------------------------------------------------------ arithmetic (with explained steps) */
  var G = 3;                 // guard bits: guard, round, sticky
  var GF = FB + G;           // fraction bits while adding (17)

  function addSub(a, b, sub) {
    var steps = [];
    if (sub) b = neg(b);
    if (a.z && b.z) return { w: zero(a.s && b.s), steps: [{ key: 'zu.al.zeros' }] };
    if (b.z) return { w: a, steps: [{ key: 'zu.al.zeroB' }] };
    if (a.z) return { w: b, steps: [{ key: sub ? 'zu.al.zeroAsub' : 'zu.al.zeroA' }] };
    var A = a, B = b, swapped = false;
    if (B.e > A.e || (B.e === A.e && B.M > A.M)) { A = b; B = a; swapped = true; }
    var d = A.e - B.e;
    if (d > 0) {
      var shown = '0'.repeat(d) + B.M.toString(2);
      var full = shown.slice(0, 1) + '.' + shown.slice(1);
      if (full.length > 26) full = full.slice(0, 26) + '…';
      steps.push({ key: swapped ? 'zu.al.alignA' : 'zu.al.alignB', params: { d: d, ea: sn(A.e), eb: sn(B.e), from: manStr(B.M), to: full } });
    } else {
      steps.push({ key: 'zu.al.sameExp', params: { e: sn(A.e) } });
    }
    var x = A.M * 8, y;
    if (d >= 24) y = 1;
    else {
      var bs = B.M * 8, q = Math.floor(bs / p2(d));
      y = q * p2(d) === bs ? q : q + (q % 2 === 0 ? 1 : 0);   // sticky bit
    }
    var same = A.s === B.s, sum = same ? x + y : x - y, s = A.s, e = A.e;
    steps.push({
      key: same ? 'zu.al.addM' : 'zu.al.subM',
      params: { a: fixedBin(x, GF), b: fixedBin(y, GF), r: sum ? fixedBin(sum, GF) : '0' }
    });
    if (sum === 0) { steps.push({ key: 'zu.al.cancel' }); return { w: zero(0), steps: steps }; }
    if (sum >= p2(GF + 1)) {
      var lost = sum % 2; sum = Math.floor(sum / 2); if (lost && sum % 2 === 0) sum += 1; e++;
      steps.push({ key: 'zu.al.normR', params: { r: fixedBin(sum, GF), e: sn(e) } });
    } else if (sum < p2(GF)) {
      var n = 0; while (sum < p2(GF)) { sum *= 2; e--; n++; }
      steps.push({ key: 'zu.al.normL', params: { n: n, r: fixedBin(sum, GF), e: sn(e) } });
    }
    var low = sum % 8, M = (sum - low) / 8;
    var M2 = rnd(M, low * 2, 8);
    if (low) steps.push({ key: M2 > M ? 'zu.al.roundUp' : 'zu.al.roundDown', params: { g: pad(low.toString(2), 3) } });
    var res = pack(s, e, M2);
    res.steps = steps;
    return res;
  }

  function mul(a, b) {
    var steps = [], s = a.s ^ b.s;
    if (a.z || b.z) return { w: zero(s), steps: [{ key: 'zu.al.mulZero' }] };
    var e = a.e + b.e, P = a.M * b.M;
    steps.push({ key: 'zu.al.mulE', params: { ea: sn(a.e), eb: sn(b.e), e: sn(e) } });
    steps.push({ key: 'zu.al.mulM', params: { a: manStr(a.M), b: manStr(b.M), p: fixedBin(P, 2 * FB) } });
    var sh = FB;
    if (P >= p2(2 * FB + 1)) { sh = FB + 1; e++; steps.push({ key: 'zu.al.mulNorm', params: { e: sn(e) } }); }
    var q = Math.floor(P / p2(sh)), rem = P - q * p2(sh);
    var M = rnd(q, rem * 2, p2(sh));
    if (rem) steps.push({ key: M > q ? 'zu.al.roundUp2' : 'zu.al.roundDown2', params: { n: sh } });
    var res = pack(s, e, M);
    res.steps = steps;
    return res;
  }

  function div(a, b) {
    var steps = [], s = a.s ^ b.s;
    if (b.z) return { err: 'div0', steps: steps };
    if (a.z) return { w: zero(s), steps: [{ key: 'zu.al.divZero' }] };
    var e = a.e - b.e, num;
    steps.push({ key: 'zu.al.divE', params: { ea: sn(a.e), eb: sn(b.e), e: sn(e) } });
    if (a.M < b.M) { num = a.M * TOP; e--; steps.push({ key: 'zu.al.divNorm', params: { e: sn(e) } }); }
    else num = a.M * HID;
    var q = Math.floor(num / b.M), rem = num - q * b.M;
    var M = rnd(q, rem * 2, b.M);
    steps.push({ key: 'zu.al.divM', params: { a: manStr(a.M), b: manStr(b.M), q: manStr(q) + (rem ? '…' : '') } });
    if (rem) steps.push({ key: M > q ? 'zu.al.roundUpR' : 'zu.al.roundDownR' });
    var res = pack(s, e, M);
    res.steps = steps;
    return res;
  }

  function sqrt(a) {
    var steps = [];
    if (a.z) return { w: zero(0), steps: [{ key: 'zu.al.sqrtZero' }] };
    if (a.s) return { err: 'sqrtNeg', steps: steps };
    var M = a.M, e = a.e;
    if (e % 2 !== 0) { M *= 2; e -= 1; steps.push({ key: 'zu.al.sqrtOdd', params: { m: fixedBin(M, FB), e: sn(e) } }); }
    var X = M * HID;                            // in [2^28, 2^30)
    var r = Math.floor(Math.sqrt(X));
    while (r * r > X) r--;
    while ((r + 1) * (r + 1) <= X) r++;
    var rem = X - r * r, R = rem > r ? r + 1 : r;  // (r + ½)² = r² + r + ¼, no ties possible
    steps.push({ key: 'zu.al.sqrtE', params: { e: sn(e), h: sn(e / 2) } });
    steps.push({ key: 'zu.al.sqrtM', params: { m: fixedBin(M, FB), r: manStr(r) + (rem ? '…' : '') } });
    if (rem) steps.push({ key: R > r ? 'zu.al.roundUpR' : 'zu.al.roundDownR' });
    var res = pack(0, e / 2, R);
    res.steps = steps;
    return res;
  }

  window.Z3 = {
    FB: FB, EMIN: EMIN, EMAX: EMAX,
    zero: zero, fromNumber: fromNumber, fromDecimal: fromDecimal, parseDecimal: parseDecimal,
    toNumber: toNumber, exactDecimal: exactDecimal, bits: bits, manStr: manStr, fixedBin: fixedBin,
    ulpDiff: ulpDiff, add: function (a, b) { return addSub(a, b, false); }, sub: function (a, b) { return addSub(a, b, true); },
    mul: mul, div: div, sqrt: sqrt,
    ulp: function (w) { return w.z ? 0 : p2(w.e - FB); }
  };
})();
