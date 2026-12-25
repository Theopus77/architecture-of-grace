module.exports = function (E, A, eq) {
  function game(wl, bl, plies) {
    var g = new E.Game(), i, m, lv, legal;
    for (i = 0; i < plies; i++) {
      if (g.status() !== 'playing') break;
      lv = g.s.t === 'w' ? wl : bl; m = A.best(g.s, lv); legal = g.legal();
      if (!m || !legal.some(function (x) { return x.f === m.f && x.t === m.t && x.pr === m.pr; })) return { bad: 'level ' + lv + ' illegal move at ply ' + i };
      g.play(g.find(m.f, m.t, m.pr));
    }
    var mat = 0, V = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    g.s.b.forEach(function (p) { if (p && p.toLowerCase() !== 'k') mat += (p < 'a' ? 1 : -1) * V[p.toLowerCase()]; });
    return { st: g.status(), mat: mat, mate: g.status() === 'checkmate' ? (g.s.t === 'w' ? -1 : 1) : 0 };
  }
  var lv, r;
  for (lv = 1; lv <= 9; lv++) { A.LEVELS[lv].ms = Math.min(A.LEVELS[lv].ms || 0, 150) || undefined; r = game(lv, 1, 16); eq('level ' + lv + ' plays legal moves', r.bad || 'legal', 'legal'); }
  A.LEVELS[5].d = 3; A.LEVELS[5].ms = 300;
  var a = game(5, 1, 70), b = game(1, 5, 70);
  eq('level 5 is not beaten by level 1 (as White)', a.mate >= 0 && a.mat >= 0, true);
  eq('level 5 is not beaten by level 1 (as Black)', b.mate <= 0 && b.mat <= 0, true);
};
