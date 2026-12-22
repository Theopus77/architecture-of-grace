/* Chess Lab page: board, tap-to-move, computer, looks. */
(function () {
'use strict';
var E = AOGChess, S = AOG_CHESS_SETS, $ = function (i) { return document.getElementById(i); };
var T = {
  en: { opp: 'Play against', side: 'I play', white: 'White', black: 'Black', random: 'Random', set: 'Pieces', board: 'Board', new: 'New game', undo: 'Take back', list: 'Moves', two: 'Two players, one device',
    lv: ['', 'Level 1: First Steps. Learning the rules.', 'Level 2: Friendly. Looks one move ahead.', 'Level 3: Steady. Sensible, sometimes misses a trick.', 'Level 4: Club Player. Sees simple tactics.', 'Level 5: Sharp. Thinks four moves ahead.', 'Level 6: Tactician. A strong thinker.', 'Level 7: Strategist. Plays with a plan.', 'Level 8: Expert. Hard to beat.', 'Level 9: Master. The strongest here.'],
    turnW: 'White to move.', turnB: 'Black to move.', think: 'The computer is thinking.', check: ' Check.', mate: 'Checkmate. ', win: ' wins.', stale: 'Stalemate. It is a draw.', draw: 'It is a draw.', promo: 'Choose a piece', sub: 'Play at your own pace. Nothing leaves your device.', pn: { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' }, back: '\u2190 Architecture of Grace', lang: 'Español' },
  es: { opp: 'Jugar contra', side: 'Juego con', white: 'Blancas', black: 'Negras', random: 'Al azar', set: 'Piezas', board: 'Tablero', new: 'Juego nuevo', undo: 'Deshacer', list: 'Jugadas', two: 'Dos jugadores, un dispositivo',
    lv: ['', 'Nivel 1: Primeros pasos. Aprende las reglas.', 'Nivel 2: Amistoso. Mira una jugada adelante.', 'Nivel 3: Constante. Sensato, a veces se le pasa algo.', 'Nivel 4: Aficionado. Ve tácticas sencillas.', 'Nivel 5: Agudo. Piensa cuatro jugadas adelante.', 'Nivel 6: Táctico. Piensa muy bien.', 'Nivel 7: Estratega. Juega con un plan.', 'Nivel 8: Experto. Difícil de vencer.', 'Nivel 9: Maestro. El más fuerte aquí.'],
    turnW: 'Mueven las blancas.', turnB: 'Mueven las negras.', think: 'La computadora está pensando.', check: ' Jaque.', mate: 'Jaque mate. ', win: ' ganan.', stale: 'Tablas por rey ahogado.', draw: 'Tablas.', promo: 'Elige una pieza', sub: 'Juega a tu ritmo. Nada sale de tu dispositivo.', pn: { q: 'Dama', r: 'Torre', b: 'Alfil', n: 'Caballo' }, back: '\u2190 Architecture of Grace', lang: 'English' }
};
var lang = (navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en';
var cfg = { level: '4', side: 'w', set: 'classic', board: 'walnut', lang: lang };
try { Object.assign(cfg, JSON.parse(localStorage.getItem('aog-chess') || '{}')); lang = cfg.lang; } catch (e) {}
function save() { try { cfg.lang = lang; localStorage.setItem('aog-chess', JSON.stringify(cfg)); } catch (e) {} }
var game = new E.Game(), me = 'w', sel = -1, targets = [], busy = false, worker = null, last = null, pend = null;
var board = $('board');
function t(k) { return T[lang][k]; }

function fillSelects() {
  var l = $('level'), s = $('set'), b = $('bsel'), i;
  l.innerHTML = '<option value="0">' + t('two') + '</option>';
  for (i = 1; i <= 9; i++) l.innerHTML += '<option value="' + i + '">' + t('lv')[i] + '</option>';
  s.innerHTML = Object.keys(S.pieces).map(function (k) { return '<option value="' + k + '">' + S.pieces[k][lang] + '</option>'; }).join('');
  b.innerHTML = Object.keys(S.boards).map(function (k) { return '<option value="' + k + '">' + S.boards[k][lang] + '</option>'; }).join('');
  l.value = cfg.level; $('side').value = cfg.side; s.value = cfg.set; b.value = cfg.board;
  document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = t(n.getAttribute('data-t')); });
  $('sub').textContent = t('sub'); $('lang').textContent = t('lang'); $('back').textContent = t('back'); document.documentElement.lang = lang;
}
function flipped() { return cfg.level !== '0' && me === 'b'; }
function pieceName(p) { return (p < 'a' ? (lang === 'es' ? 'blanca ' : 'white ') : (lang === 'es' ? 'negra ' : 'black ')) + E.NAMES[p.toLowerCase()]; }
function draw() {
  var st = game.s, set = S.pieces[cfg.set], bd = S.boards[cfg.board], f = flipped(), i, r, c, sq, p, el, kingSq = E.inCheck(st) ? st.b.indexOf(st.t === 'w' ? 'K' : 'k') : -1;
  board.className = set.cls || ''; board.innerHTML = '';
  for (i = 0; i < 64; i++) {
    r = f ? i >> 3 : 7 - (i >> 3); c = f ? 7 - (i & 7) : i & 7; sq = r * 8 + c; p = st.b[sq];
    el = document.createElement('button'); el.type = 'button'; el.className = 'sq' + (p ? (p < 'a' ? ' w' : ' b') : '');
    el.style.setProperty('--c', ((r + c) & 1) ? bd.l : bd.d); el.dataset.sq = sq; el.setAttribute('role', 'gridcell');
    el.setAttribute('aria-label', E.name(sq) + (p ? ', ' + pieceName(p) : ''));
    if (last && (sq === last.f || sq === last.t)) el.classList.add('last');
    if (sq === sel) el.classList.add('sel'); if (sq === kingSq) el.classList.add('chk');
    if (targets.indexOf(sq) >= 0) el.classList.add('tgt', p ? 'cap' : 'x');
    el.innerHTML = (p ? '<span class="pc" aria-hidden="true" data-g="' + set.glyph(p) + '"></span>' : '') + (c === (f ? 7 : 0) ? '<span class="co">' + ((sq >> 3) + 1) + '</span>' : '') + (r === (f ? 7 : 0) ? '<span class="co fl">' + 'abcdefgh'[c] + '</span>' : '');
    board.appendChild(el);
  }
  var s2 = game.status(), msg;
  if (s2 === 'checkmate') msg = t('mate') + (st.t === 'w' ? t('black') : t('white')) + t('win');
  else if (s2 === 'stalemate') msg = t('stale'); else if (s2 !== 'playing') msg = t('draw');
  else msg = (busy ? t('think') + ' ' : '') + (st.t === 'w' ? t('turnW') : t('turnB')) + (E.inCheck(st) ? t('check') : '');
  $('status').textContent = msg;
  $('moves').innerHTML = game.moves.map(function (m) { return '<li>' + E.describe(m) + '</li>'; }).join('');
}
function over() { return game.status() !== 'playing'; }
function mine() { return cfg.level === '0' || game.s.t === me; }
function finish(m) { game.play(m); last = m; sel = -1; targets = []; draw(); if (!over() && cfg.level !== '0') computer(); }
function computer() {
  busy = true; draw();
  var done = function (m) { busy = false; if (m && !over()) { var mv = game.find(m.f, m.t, m.pr); if (mv) { game.play(mv); last = mv; } } draw(); };
  try {
    if (!worker) worker = new Worker('aog-chess-worker.js');
    worker.onmessage = function (e) { done(e.data); }; worker.onerror = function () { worker = null; setTimeout(function () { done(AOGChessAI.best(game.s, +cfg.level)); }, 30); };
    worker.postMessage({ state: game.s, level: +cfg.level });
  } catch (e) { setTimeout(function () { done(AOGChessAI.best(game.s, +cfg.level)); }, 30); }
}
board.addEventListener('click', function (e) {
  var b = e.target.closest('.sq'); if (!b || busy || over() || !mine()) return;
  var sq = +b.dataset.sq, p = game.s.b[sq], w = game.s.t === 'w';
  if (sel >= 0 && targets.indexOf(sq) >= 0) {
    var ms = game.legal().filter(function (m) { return m.f === sel && m.t === sq; });
    if (ms.length > 1) { pend = ms; showPromo(w); return; }
    return finish(ms[0]);
  }
  if (p && (p < 'a') === w) { sel = sq; targets = game.legal().filter(function (m) { return m.f === sq; }).map(function (m) { return m.t; }); } else { sel = -1; targets = []; }
  draw();
});
function showPromo(w) {
  var pr = $('promo'); pr.className = 'on'; pr.setAttribute('aria-label', t('promo'));
  pr.innerHTML = ['q', 'r', 'b', 'n'].map(function (k) { return '<button type="button" data-p="' + k + '" aria-label="' + t('pn')[k] + '">' + S.pieces.classic.glyph(k) + '</button>'; }).join('');
}
$('promo').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b || !pend) return;
  var m = pend.filter(function (x) { return x.pr === b.dataset.p; })[0]; pend = null; $('promo').className = ''; finish(m);
});
function newGame() {
  cfg.side = $('side').value; me = cfg.side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : cfg.side;
  game = new E.Game(); last = null; sel = -1; targets = []; busy = false; pend = null; $('promo').className = ''; if (worker) { worker.terminate(); worker = null; }
  draw(); if (cfg.level !== '0' && me === 'b') computer();
}
$('new').onclick = function () { save(); newGame(); };
$('undo').onclick = function () {
  if (busy) return; var n = cfg.level === '0' ? 1 : 2; while (n-- && game.moves.length) game.undo();
  if (cfg.level !== '0' && game.s.t !== me && game.moves.length === 0) { draw(); computer(); return; }
  last = game.moves.length ? game.moves[game.moves.length - 1] : null; sel = -1; targets = []; draw();
};
$('level').onchange = function () { cfg.level = this.value; save(); newGame(); };
$('set').onchange = function () { cfg.set = this.value; save(); draw(); };
$('bsel').onchange = function () { cfg.board = this.value; save(); draw(); };
$('lang').onclick = function () { lang = lang === 'en' ? 'es' : 'en'; save(); fillSelects(); draw(); };
fillSelects(); newGame();
})();
