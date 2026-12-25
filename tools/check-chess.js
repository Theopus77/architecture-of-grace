/* Chess Lab check: node tools/check-chess.js */
var path = require('path'), E = require(path.join(__dirname, '..', 'aog-deploy', 'aog-chess.js'));
var fails = 0;
function eq(label, got, want) { var ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (ok ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want))); }
function perft(label, fen, want) { var s = E.fromFEN(fen); eq('perft ' + label, want.map(function (_, i) { return E.perft(s, i + 1); }), want); }
perft('start', E.START, [20, 400, 8902, 197281]);
perft('kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]);
perft('position 3', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]);
perft('position 4', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]);
perft('position 5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]);
eq('FEN round trip', E.toFEN(E.fromFEN(E.START)), E.START);
eq('fool\'s mate', (function () { var g = new E.Game(); [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']].forEach(function (x) { g.play(g.find(E.idx(x[0]), E.idx(x[1]))); }); return g.status(); })(), 'checkmate');
eq('stalemate', E.status(E.fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')), 'stalemate');
eq('K vs K+B drawn', E.status(E.fromFEN('8/8/8/4k3/8/8/3BK3/8 w - - 0 1')), 'insufficient');
eq('en passant offered', E.legal(E.fromFEN('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1')).some(function (m) { return m.k === 'e'; }), true);
eq('no castling through check', E.legal(E.fromFEN('4k3/8/8/8/8/5r2/8/4K2R w K - 0 1')).some(function (m) { return m.k === 'K'; }), false);
eq('four promotions', E.legal(E.fromFEN('8/P7/8/8/8/8/8/k6K w - - 0 1')).filter(function (m) { return m.pr; }).length, 4);
eq('threefold repetition', (function () { var g = new E.Game(), seq = [['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8'],['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8']]; seq.forEach(function (x) { g.play(g.find(E.idx(x[0]), E.idx(x[1]))); }); return g.status(); })(), 'repetition');
eq('undo restores start', (function () { var g = new E.Game(); g.play(g.legal()[0]); g.undo(); return E.toFEN(g.s); })(), E.START);
try { var A = require(path.join(__dirname, '..', 'aog-deploy', 'aog-chess-ai.js')); require('./check-chess-ai.js')(E, A, eq); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') { fails++; console.log('FAIL ai ' + e.stack); } }
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
