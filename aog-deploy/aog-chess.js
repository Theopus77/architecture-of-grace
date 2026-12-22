/* AOG Chess rules engine: legal moves, check, mate, draws, FEN. No dependencies. */
(function (g) {
'use strict';
var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
var KN = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
var KG = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
var DG = [[1,1],[1,-1],[-1,1],[-1,-1]], OR = [[1,0],[-1,0],[0,1],[0,-1]];
var NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
function name(i) { return 'abcdefgh'[i & 7] + ((i >> 3) + 1); }
function idx(s) { return (s.charCodeAt(0) - 97) + 8 * (s.charCodeAt(1) - 49); }
function fromFEN(f) {
  var p = f.trim().split(/\s+/), b = new Array(64).fill(''), r = 7, c = 0, i, ch;
  for (i = 0; i < p[0].length; i++) {
    ch = p[0][i];
    if (ch === '/') { r--; c = 0; } else if (ch >= '1' && ch <= '8') c += +ch; else { b[r * 8 + c] = ch; c++; }
  }
  return { b: b, t: p[1] || 'w', c: p[2] && p[2] !== '-' ? p[2] : '', e: p[3] && p[3] !== '-' ? idx(p[3]) : -1, h: +p[4] || 0, n: +p[5] || 1 };
}
function toFEN(s) {
  var o = [], r, c, e, p;
  for (r = 7; r >= 0; r--) {
    e = 0; p = '';
    for (c = 0; c < 8; c++) { if (s.b[r * 8 + c]) { if (e) p += e; e = 0; p += s.b[r * 8 + c]; } else e++; }
    if (e) p += e; o.push(p);
  }
  return o.join('/') + ' ' + s.t + ' ' + (s.c || '-') + ' ' + (s.e < 0 ? '-' : name(s.e)) + ' ' + s.h + ' ' + s.n;
}
function attacked(b, t, w) { /* is square t attacked by white (w) or black? */
  var f = t & 7, r = t >> 3, i, x, y, p, pr = w ? r - 1 : r + 1, pc = w ? 'P' : 'p';
  if (pr >= 0 && pr < 8) { if (f > 0 && b[pr * 8 + f - 1] === pc) return true; if (f < 7 && b[pr * 8 + f + 1] === pc) return true; }
  var kn = w ? 'N' : 'n', kg = w ? 'K' : 'k', bs = w ? 'B' : 'b', rk = w ? 'R' : 'r', q = w ? 'Q' : 'q';
  for (i = 0; i < 8; i++) {
    x = f + KN[i][0]; y = r + KN[i][1]; if (x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === kn) return true;
    x = f + KG[i][0]; y = r + KG[i][1]; if (x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === kg) return true;
  }
  for (i = 0; i < 4; i++) {
    x = f + DG[i][0]; y = r + DG[i][1];
    while (x >= 0 && x < 8 && y >= 0 && y < 8) { p = b[y * 8 + x]; if (p) { if (p === bs || p === q) return true; break; } x += DG[i][0]; y += DG[i][1]; }
    x = f + OR[i][0]; y = r + OR[i][1];
    while (x >= 0 && x < 8 && y >= 0 && y < 8) { p = b[y * 8 + x]; if (p) { if (p === rk || p === q) return true; break; } x += OR[i][0]; y += OR[i][1]; }
  }
  return false;
}
function pseudo(s) {
  var b = s.b, w = s.t === 'w', o = [], i, p, u, f, r, x, y, t, q, dx, d, dirs;
  function add(a, c, pc, cap, fl) { o.push({ f: a, t: c, p: pc, x: cap, pr: '', k: fl || '' }); }
  function pawnAdd(a, c, pc, cap) {
    if ((c >> 3) === (w ? 7 : 0)) 'qrbn'.split('').forEach(function (z) { o.push({ f: a, t: c, p: pc, x: cap, pr: z, k: '' }); });
    else add(a, c, pc, cap);
  }
  function step(v) { x = f + v[0]; y = r + v[1]; if (x < 0 || x > 7 || y < 0 || y > 7) return; t = y * 8 + x; q = b[t]; if (!q || (q < 'a') !== w) add(i, t, p, q); }
  function slide(v) {
    x = f + v[0]; y = r + v[1];
    while (x >= 0 && x < 8 && y >= 0 && y < 8) { t = y * 8 + x; q = b[t]; if (!q) add(i, t, p, ''); else { if ((q < 'a') !== w) add(i, t, p, q); break; } x += v[0]; y += v[1]; }
  }
  for (i = 0; i < 64; i++) {
    p = b[i]; if (!p || (p < 'a') !== w) continue;
    u = p.toLowerCase(); f = i & 7; r = i >> 3;
    if (u === 'p') {
      d = w ? 1 : -1; y = r + d; if (y < 0 || y > 7) continue;
      if (!b[y * 8 + f]) { pawnAdd(i, y * 8 + f, p, ''); if (r === (w ? 1 : 6) && !b[(r + 2 * d) * 8 + f]) add(i, (r + 2 * d) * 8 + f, p, '', 'd'); }
      for (dx = -1; dx <= 1; dx += 2) {
        x = f + dx; if (x < 0 || x > 7) continue; t = y * 8 + x; q = b[t];
        if (q && (q < 'a') !== w) pawnAdd(i, t, p, q); else if (t === s.e) add(i, t, p, w ? 'p' : 'P', 'e');
      }
    } else if (u === 'n') KN.forEach(step);
    else if (u === 'k') {
      KG.forEach(step);
      var h = w ? 0 : 56, R = w ? 'R' : 'r', en = w ? false : true;
      if (i === h + 4) {
        if (s.c.indexOf(w ? 'K' : 'k') >= 0 && !b[h + 5] && !b[h + 6] && b[h + 7] === R && !attacked(b, h + 4, en) && !attacked(b, h + 5, en) && !attacked(b, h + 6, en)) add(i, h + 6, p, '', 'K');
        if (s.c.indexOf(w ? 'Q' : 'q') >= 0 && !b[h + 1] && !b[h + 2] && !b[h + 3] && b[h] === R && !attacked(b, h + 4, en) && !attacked(b, h + 3, en) && !attacked(b, h + 2, en)) add(i, h + 2, p, '', 'Q');
      }
    } else { dirs = u === 'b' ? DG : u === 'r' ? OR : DG.concat(OR); dirs.forEach(slide); }
  }
  return o;
}
function apply(s, m) {
  var b = s.b.slice(), w = s.t === 'w', c = s.c, e = -1;
  b[m.f] = ''; b[m.t] = m.pr ? (w ? m.pr.toUpperCase() : m.pr) : m.p;
  if (m.k === 'e') b[m.t + (w ? -8 : 8)] = '';
  if (m.k === 'K') { b[m.t + 1] = ''; b[m.t - 1] = w ? 'R' : 'r'; }
  if (m.k === 'Q') { b[m.t - 2] = ''; b[m.t + 1] = w ? 'R' : 'r'; }
  if (m.k === 'd') e = (m.f + m.t) >> 1;
  if (m.p === 'K') c = c.replace(/[KQ]/g, ''); if (m.p === 'k') c = c.replace(/[kq]/g, '');
  [[0, 'Q'], [7, 'K'], [56, 'q'], [63, 'k']].forEach(function (z) { if (m.f === z[0] || m.t === z[0]) c = c.replace(z[1], ''); });
  return { b: b, t: w ? 'b' : 'w', c: c, e: e, h: (m.p.toLowerCase() === 'p' || m.x) ? 0 : s.h + 1, n: s.n + (w ? 0 : 1) };
}
function legal(s) {
  var w = s.t === 'w', K = w ? 'K' : 'k';
  return pseudo(s).filter(function (m) { var n = apply(s, m); return !attacked(n.b, n.b.indexOf(K), !w); });
}
function inCheck(s) { var w = s.t === 'w'; return attacked(s.b, s.b.indexOf(w ? 'K' : 'k'), !w); }
function insufficient(b) {
  var ps = [], i, p;
  for (i = 0; i < 64; i++) { p = b[i]; if (p && p.toLowerCase() !== 'k') ps.push([p.toLowerCase(), i]); }
  if (!ps.length) return true;
  if (ps.length === 1) return ps[0][0] === 'n' || ps[0][0] === 'b';
  return ps.every(function (z) { return z[0] === 'b'; }) && ps.every(function (z) { return (((z[1] >> 3) + (z[1] & 7)) & 1) === (((ps[0][1] >> 3) + (ps[0][1] & 7)) & 1); });
}
function status(s) {
  if (!legal(s).length) return inCheck(s) ? 'checkmate' : 'stalemate';
  if (s.h >= 100) return 'fifty-move';
  if (insufficient(s.b)) return 'insufficient';
  return 'playing';
}
function perft(s, d) {
  if (d === 0) return 1;
  var ms = legal(s), n = 0, i;
  if (d === 1) return ms.length;
  for (i = 0; i < ms.length; i++) n += perft(apply(s, ms[i]), d - 1);
  return n;
}
function key(s) { return toFEN(s).split(' ').slice(0, 4).join(' '); }
function describe(m) {
  var w = m.p < 'a', side = w ? 'White' : 'Black', pn = NAMES[m.p.toLowerCase()];
  if (m.k === 'K' || m.k === 'Q') return side + ' castles ' + (m.k === 'K' ? 'kingside' : 'queenside') + '.';
  var t = side + ' ' + pn + (m.x ? ' takes the ' + NAMES[m.x.toLowerCase()] + ' on ' : ' moves to ') + name(m.t);
  return t + (m.pr ? ', and becomes a ' + NAMES[m.pr] : '') + '.';
}
function Game(fen) { this.reset(fen); }
Game.prototype = {
  reset: function (fen) { this.s = fromFEN(fen || START); this.hist = []; this.moves = []; this.keys = [key(this.s)]; },
  legal: function () { return legal(this.s); },
  find: function (f, t, pr) { return legal(this.s).filter(function (m) { return m.f === f && m.t === t && (m.pr || '') === (pr || ''); })[0]; },
  play: function (m) { this.hist.push(this.s); this.moves.push(m); this.s = apply(this.s, m); this.keys.push(key(this.s)); return m; },
  undo: function () { if (!this.hist.length) return null; this.keys.pop(); this.s = this.hist.pop(); return this.moves.pop(); },
  status: function () {
    var st = status(this.s);
    if (st === 'playing') { var k = key(this.s), c = 0; this.keys.forEach(function (z) { if (z === k) c++; }); if (c >= 3) return 'repetition'; }
    return st;
  }
};
function chess960(seed) {
  /* Shuffled back rank the current engine can castle: king stays on e, rooks on a and h.
     Bishops on opposite colours. Seed makes a review replay the same board. */
  var rnd = (seed == null) ? Math.random : (function () {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  })();
  function pick(a) { return a.splice(Math.floor(rnd() * a.length), 1)[0]; }
  var dark = [1, 3, 5], light = [2, 4, 6];
  var bd = new Array(8).fill('');
  bd[0] = 'R'; bd[7] = 'R'; bd[4] = 'K';
  bd[pick(dark)] = 'B'; bd[pick(light)] = 'B';
  var rest = [1,2,3,5,6].filter(function (i) { return !bd[i]; });
  ['Q','N','N'].forEach(function (p) { bd[pick(rest)] = p; });
  var back = bd.join(''), pawns = 'PPPPPPPP';
  return back.toLowerCase() + '/pppppppp/8/8/8/8/PPPPPPPP/' + back + ' w KQkq - 0 1';
}
function toPGN(moves, result) {
  var o = [], i;
  for (i = 0; i < moves.length; i++) {
    if (i % 2 === 0) o.push((i / 2 + 1) + '.');
    var m = moves[i], san;
    if (m.k === 'K') san = 'O-O';
    else if (m.k === 'Q') san = 'O-O-O';
    else {
      san = (m.p.toLowerCase() === 'p' ? '' : m.p.toUpperCase()) + (m.x ? 'x' : '') + name(m.t) + (m.pr ? '=' + m.pr.toUpperCase() : '');
    }
    o.push(san);
  }
  if (result) o.push(result);
  return o.join(' ');
}
var api = { START: START, fromFEN: fromFEN, toFEN: toFEN, legal: legal, apply: apply, inCheck: inCheck, status: status, perft: perft, Game: Game, name: name, idx: idx, describe: describe, NAMES: NAMES, chess960: chess960, toPGN: toPGN };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.AOGChess = api;
})(typeof self !== 'undefined' ? self : this);
