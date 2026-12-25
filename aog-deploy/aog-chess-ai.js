/* AOG Chess computer player. Levels 1-9 (Level 10 waits on the engine decision). */
(function (g) {
'use strict';
var E = g.AOGChess || require('./aog-chess.js');
var V = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
/* d = search depth, r = chance of a random move, ms = time cap per move */
var LEVELS = [null, { d: 0 }, { d: 1, r: 0.3 }, { d: 2, r: 0.12 }, { d: 3, r: 0.04 }, { d: 4, ms: 900 }, { d: 6, ms: 1200 }, { d: 8, ms: 1500 }, { d: 10, ms: 1800 }, { d: 12, ms: 2000 }];
var deadline = 0, nodes = 0, stop = false;
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function evalS(s) {
  var sc = 0, i, p, u, v, f, r, cd;
  for (i = 0; i < 64; i++) {
    p = s.b[i]; if (!p) continue;
    u = p.toLowerCase(); f = i & 7; r = i >> 3; v = V[u];
    cd = Math.abs(f - 3.5) + Math.abs(r - 3.5);
    if (u === 'n' || u === 'b') v += 14 - 3 * cd; else if (u === 'q') v += 4 - cd; else if (u === 'p') v += (p === 'P' ? r - 1 : 6 - r) * 6 + (f > 1 && f < 6 ? 4 : 0);
    sc += p < 'a' ? v : -v;
  }
  return s.t === 'w' ? sc : -sc;
}
function order(ms) {
  return ms.map(function (m) { return [m, (m.x ? 10 * V[m.x.toLowerCase()] - V[m.p.toLowerCase()] : 0) + (m.pr ? 800 : 0)]; })
    .sort(function (a, b) { return b[1] - a[1]; }).map(function (z) { return z[0]; });
}
function q(s, a, b) {
  var st = evalS(s); if (st >= b) return st; if (st > a) a = st;
  var ms = order(E.legal(s).filter(function (m) { return m.x || m.pr; })), i, v;
  for (i = 0; i < ms.length; i++) { v = -q(E.apply(s, ms[i]), -b, -a); if (v >= b) return v; if (v > a) a = v; }
  return a;
}
function nm(s, d, a, b, ply) {
  if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true;
  if (stop) return 0;
  if (s.h >= 100) return 0;
  var ms = E.legal(s), i, v;
  if (!ms.length) return E.inCheck(s) ? -30000 + ply : 0;
  if (d <= 0) return q(s, a, b);
  ms = order(ms);
  for (i = 0; i < ms.length; i++) { v = -nm(E.apply(s, ms[i]), d - 1, -b, -a, ply + 1); if (stop) return 0; if (v >= b) return v; if (v > a) a = v; }
  return a;
}
function best(s, lv) {
  var L = LEVELS[lv] || LEVELS[4], ms = E.legal(s), i, d, v, bm, bv, done, cur;
  if (!ms.length) return null;
  if (L.d === 0) { var caps = ms.filter(function (m) { return m.x; }); return pick(caps.length ? caps : ms); }
  if (L.r && Math.random() < L.r) return pick(ms);
  deadline = Date.now() + (L.ms || 4000); stop = false; nodes = 0;
  ms = order(ms); done = ms[0];
  for (d = 1; d <= L.d; d++) {
    bv = -Infinity; bm = null;
    for (i = 0; i < ms.length; i++) {
      v = -nm(E.apply(s, ms[i]), d - 1, -Infinity, -bv, 1);
      if (stop) break;
      if (v > bv) { bv = v; bm = ms[i]; }
    }
    if (stop || !bm) break;
    done = bm; ms.splice(ms.indexOf(bm), 1); ms.unshift(bm);
    if (bv > 29000) break;
  }
  return done;
}
var api = { best: best, LEVELS: LEVELS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.AOGChessAI = api;
})(typeof self !== 'undefined' ? self : this);
