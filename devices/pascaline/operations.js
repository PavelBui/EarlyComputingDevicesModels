/*
 * Operating procedures for the Pascaline, written the way a 17th-century operator would work.
 * Every procedure is an async function (ctx, A, B) -> result, where ctx provides:
 *   ctx.m          the PascalineMachine
 *   ctx.gate()     awaited before every hand movement (pause / step-by-step / stop)
 *   ctx.log(key, params, kind)
 *   ctx.snapshot(carries)  logs what the window shows now
 *   ctx.setQuotient(q)     the operator's written notes (division)
 */
(function () {
  'use strict';
  var N = 6;
  var MAX = 999999;

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function fmt6(n) { var s = String(n).padStart(6, '0'); return s.slice(0, 3) + ' ' + s.slice(3); }
  function digit(n, j) { return Math.floor(n / Math.pow(10, j)) % 10; }

  /**
   * Dial a number on the wheels, highest place first.
   * complement: dial 9 - digit on every wheel (used to put a number into the complement window).
   * shift: dial the number k places to the left (multiplying it by 10^k).
   */
  async function enterNumber(ctx, n, opt) {
    opt = opt || {};
    var m = ctx.m, shift = opt.shift || 0;
    var c0 = m.carryCount, lost = false;
    for (var j = N - 1; j >= 0; j--) {
      var d = digit(n, j);
      if (opt.complement) d = 9 - d;
      if (d === 0) continue;
      var w = j + shift;
      if (w >= N) { lost = true; continue; }
      await ctx.gate();
      await m.dial(w, d);
    }
    if (lost) ctx.log('log.lost', {}, 'warn');
    ctx.snapshot(m.carryCount - c0);
  }

  async function reset(ctx, comp) {
    await ctx.gate();
    ctx.m.clear();
    ctx.log('log.clear');
    await ctx.m.setComplement(comp);
    ctx.log(comp ? 'log.mode.comp' : 'log.mode.direct');
  }

  async function add(ctx, A, B) {
    ctx.log('log.add.start', { a: fmt(A), b: fmt(B) }, 'title');
    await reset(ctx, false);
    ctx.log('log.add.a', { a: fmt(A) });
    await enterNumber(ctx, A);
    ctx.log('log.add.b', { b: fmt(B) });
    await enterNumber(ctx, B);
    return { exact: A + B, shown: ctx.m.displayed() };
  }

  async function sub(ctx, A, B) {
    ctx.log('log.sub.start', { a: fmt(A), b: fmt(B) }, 'title');
    await reset(ctx, true);
    ctx.log('log.sub.a', { a: fmt(A), c: fmt6(MAX - A) });
    await enterNumber(ctx, A, { complement: true });
    ctx.log('log.sub.b', { b: fmt(B) });
    await enterNumber(ctx, B);
    return { exact: A - B, shown: ctx.m.displayed() };
  }

  async function mul(ctx, A, B) {
    ctx.log('log.mul.start', { a: fmt(A), b: fmt(B) }, 'title');
    await reset(ctx, false);
    if (A === 0 || B === 0) {
      ctx.log('log.mul.zero');
    } else {
      var places = String(B).length;
      for (var k = 0; k < places; k++) {
        var d = digit(B, k);
        var shifted = A * Math.pow(10, k);
        if (d === 0) { ctx.log('log.mul.skip', { place: k }); continue; }
        ctx.log('log.mul.digit', { place: k, d: d, a: fmt(A), pow: fmt(Math.pow(10, k)), shifted: fmt(shifted) });
        for (var r = 1; r <= d; r++) {
          ctx.log('log.mul.add', { r: r, n: d, shifted: fmt(shifted) }, 'sub');
          await enterNumber(ctx, A, { shift: k });
        }
      }
    }
    return { exact: A * B, shown: ctx.m.displayed() };
  }

  async function div(ctx, A, B) {
    ctx.log('log.div.start', { a: fmt(A), b: fmt(B) }, 'title');
    await reset(ctx, true);
    ctx.log('log.div.a', { a: fmt(A), c: fmt6(MAX - A) });
    await enterNumber(ctx, A, { complement: true });

    var kmax = -1;
    for (var k = 0; k < N; k++) if (B * Math.pow(10, k) <= A) kmax = k;
    var q = 0;
    ctx.setQuotient(0);
    if (kmax < 0) ctx.log('log.div.small');

    for (k = kmax; k >= 0; k--) {
      var bs = B * Math.pow(10, k);
      var qd = 0;
      ctx.log('log.div.shift', { bs: fmt(bs), b: fmt(B), pow: fmt(Math.pow(10, k)), place: k });
      while (ctx.m.displayed() >= bs) {
        ctx.log('log.div.sub', { disp: fmt(ctx.m.displayed()), bs: fmt(bs) }, 'sub');
        await enterNumber(ctx, B, { shift: k });
        qd++;
        q += Math.pow(10, k);
        ctx.setQuotient(q);
      }
      ctx.log('log.div.digit', { disp: fmt(ctx.m.displayed()), bs: fmt(bs), place: k, q: qd });
    }
    var rem = ctx.m.displayed();
    return { exact: Math.floor(A / B), exactRem: A % B, quotient: q, shown: rem };
  }

  window.PascalineOps = { add: add, sub: sub, mul: mul, div: div, fmt: fmt, fmt6: fmt6, MAX: MAX };
})();
