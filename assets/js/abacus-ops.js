/*
 * Addition and subtraction on a bead abacus, digit by digit from the highest place,
 * the way abacus operators work: direct moves, the "5-complement" and the "10-complement" (carry/borrow).
 * ctx: { ab (BeadAbacus), gate(), log(key, params, kind), snapshot() }
 */
(function () {
  'use strict';
  var fmt = UI.fmt;
  function digit(n, j) { return Math.floor(n / Math.pow(10, j)) % 10; }
  function len(n) { return String(n).length; }

  /** Add d (1..9) to column i where it fits without carry (value + d <= 9). */
  async function addLocal(ctx, i, d, kind) {
    var ab = ctx.ab, u = ab.u(i), l = ab.l(i);
    if (d < 5) {
      if (l + d <= 4) {
        ctx.log('ab.add.direct', { d: d, place: i }, kind);
        await ab.moveL(i, l + d);
      } else {
        ctx.log('ab.add.five', { d: d, place: i, c: 5 - d }, kind);
        await ab.moveU(i, u + 1);
        await ab.moveL(i, l - (5 - d));
      }
    } else if (d === 5) {
      ctx.log('ab.add.five0', { d: d, place: i }, kind);
      await ab.moveU(i, u + 1);
    } else {
      ctx.log('ab.add.direct5', { d: d, place: i, n: d - 5 }, kind);
      await ab.moveU(i, u + 1);
      await ab.moveL(i, l + d - 5);
    }
  }

  /** Subtract d (1..9) from column i where it is possible without borrow (value >= d). */
  async function subLocal(ctx, i, d, kind) {
    var ab = ctx.ab, u = ab.u(i), l = ab.l(i);
    if (d < 5) {
      if (l >= d) {
        ctx.log('ab.sub.direct', { d: d, place: i }, kind);
        await ab.moveL(i, l - d);
      } else {
        ctx.log('ab.sub.five', { d: d, place: i, c: 5 - d }, kind);
        await ab.moveL(i, l + (5 - d));
        await ab.moveU(i, u - 1);
      }
    } else if (d === 5) {
      ctx.log('ab.sub.five0', { d: d, place: i }, kind);
      await ab.moveU(i, u - 1);
    } else {
      ctx.log('ab.sub.direct5', { d: d, place: i, n: d - 5 }, kind);
      await ab.moveU(i, u - 1);
      await ab.moveL(i, l - (d - 5));
    }
  }

  async function addDigit(ctx, i, d, kind) {
    var ab = ctx.ab;
    if (i >= ab.digits) { ctx.log('ab.overflow', {}, 'warn'); return; }
    await ctx.gate();
    var v = ab.digitValue(i);
    if (v + d <= 9) return addLocal(ctx, i, d, kind);
    var c = 10 - d;
    ctx.log('ab.add.ten', { d: d, place: i, c: c, left: i + 1 }, kind);
    await subLocal(ctx, i, c, 'sub');
    await addDigit(ctx, i + 1, 1, 'sub');
  }

  async function subDigit(ctx, i, d, kind) {
    var ab = ctx.ab;
    await ctx.gate();
    var v = ab.digitValue(i);
    if (v >= d) return subLocal(ctx, i, d, kind);
    var c = 10 - d;
    ctx.log('ab.sub.ten', { d: d, v: v, place: i, c: c, left: i + 1 }, kind);
    await subDigit(ctx, i + 1, 1, 'sub');
    await ctx.gate();
    await addLocal(ctx, i, c, 'sub');
  }

  /** Put a number on a cleared abacus, highest place first. */
  async function setNumber(ctx, n) {
    for (var j = len(n) - 1; j >= 0; j--) {
      var d = digit(n, j);
      if (!d) continue;
      await ctx.gate();
      ctx.log('ab.set.digit', { d: d, place: j }, 'sub');
      if (d >= 5) await ctx.ab.moveU(j, 1);
      if (d % 5) await ctx.ab.moveL(j, d % 5);
    }
  }

  async function start(ctx, A) {
    await ctx.gate();
    await ctx.ab.clear(true);
    ctx.log('ab.clear');
    ctx.log('ab.set', { a: fmt(A) });
    await setNumber(ctx, A);
    ctx.snapshot();
  }

  async function add(ctx, A, B) {
    ctx.log('ab.add.start', { a: fmt(A), b: fmt(B) }, 'title');
    await start(ctx, A);
    ctx.log('ab.add.b', { b: fmt(B) });
    for (var j = len(B) - 1; j >= 0; j--) {
      var d = digit(B, j);
      if (d) { await addDigit(ctx, j, d, 'step'); ctx.snapshot(); }
    }
    ctx.ab.highlight(-1);
    return { exact: A + B, shown: ctx.ab.integerValue() };
  }

  async function sub(ctx, A, B) {
    ctx.log('ab.sub.start', { a: fmt(A), b: fmt(B) }, 'title');
    await start(ctx, A);
    ctx.log('ab.sub.b', { b: fmt(B) });
    for (var j = len(B) - 1; j >= 0; j--) {
      var d = digit(B, j);
      if (d) { await subDigit(ctx, j, d, 'step'); ctx.snapshot(); }
    }
    ctx.ab.highlight(-1);
    return { exact: A - B, shown: ctx.ab.integerValue() };
  }

  window.AbacusOps = { add: add, sub: sub };
})();
