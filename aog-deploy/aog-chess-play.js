/* Chess Lab page: board, play, looks, and the flat Battle Mode. */
(function () {
'use strict';
var E = AOGChess, S = AOG_CHESS_SETS, $ = function (i) { return document.getElementById(i); };
var T = {
  en: {
    opp: 'Play against', side: 'I play', white: 'White', black: 'Black', random: 'Random',
    set: 'Pieces', board: 'Board', clock: 'Clock', battle: 'Battle Mode',
    new: 'New game', undo: 'Take back', resign: 'Resign', draw: 'Offer a draw',
    list: 'Moves', fen: 'Copy FEN', pgn: 'Download PGN', share: 'Share this position',
    two: 'Two players, one device', c960: 'Chess960, shuffled back rank',
    none: 'No clock', c5: '5 minutes', c10: '10 minutes', c15: '15 minutes', c30: '30 minutes',
    off: 'Off', gentle: 'Gentle', epic: 'Epic', skip: 'Skip battles',
    lv: ['', 'Level 1: First Steps. Learning the rules.', 'Level 2: Friendly. Looks one move ahead.', 'Level 3: Steady. Sensible, sometimes misses a trick.', 'Level 4: Club Player. Sees simple tactics.', 'Level 5: Sharp. Thinks four moves ahead.', 'Level 6: Tactician. A strong thinker.', 'Level 7: Strategist. Plays with a plan.', 'Level 8: Expert. Hard to beat.', 'Level 9: Master. The strongest here.'],
    turnW: 'White to move.', turnB: 'Black to move.', think: 'The computer is thinking.',
    check: ' Check.', mate: 'Checkmate. ', win: ' wins.', stale: 'Stalemate. It is a draw.',
    draww: 'It is a draw.', promo: 'Choose a piece', sub: 'Play at your own pace. Nothing leaves your device.',
    note: 'Battle Mode is a story told on top of chess. No one is really hurt.',
    again: 'Play again', easier: 'Try an easier level', resigned: 'The game ends. ',
    offered: 'A draw is offered.', accepted: 'The draw is accepted.',
    pn: { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' },
    back: '\u2190 Architecture of Grace', lang: 'Español',
    tray: 'Captured', terr: 'Territory'
  },
  es: {
    opp: 'Jugar contra', side: 'Juego con', white: 'Blancas', black: 'Negras', random: 'Al azar',
    set: 'Piezas', board: 'Tablero', clock: 'Reloj', battle: 'Modo batalla',
    new: 'Juego nuevo', undo: 'Deshacer', resign: 'Rendirse', draw: 'Ofrecer tablas',
    list: 'Jugadas', fen: 'Copiar FEN', pgn: 'Descargar PGN', share: 'Compartir esta posición',
    two: 'Dos jugadores, un dispositivo', c960: 'Ajedrez 960, fila de atrás mezclada',
    none: 'Sin reloj', c5: '5 minutos', c10: '10 minutos', c15: '15 minutos', c30: '30 minutos',
    off: 'Apagado', gentle: 'Suave', epic: 'Épico', skip: 'Saltar batallas',
    lv: ['', 'Nivel 1: Primeros pasos. Aprende las reglas.', 'Nivel 2: Amistoso. Mira una jugada adelante.', 'Nivel 3: Constante. Sensato, a veces se le pasa algo.', 'Nivel 4: Aficionado. Ve tácticas sencillas.', 'Nivel 5: Agudo. Piensa cuatro jugadas adelante.', 'Nivel 6: Táctico. Piensa muy bien.', 'Nivel 7: Estratega. Juega con un plan.', 'Nivel 8: Experto. Difícil de vencer.', 'Nivel 9: Maestro. El más fuerte aquí.'],
    turnW: 'Mueven las blancas.', turnB: 'Mueven las negras.', think: 'La computadora está pensando.',
    check: ' Jaque.', mate: 'Jaque mate. ', win: ' ganan.', stale: 'Tablas por rey ahogado.',
    draww: 'Tablas.', promo: 'Elige una pieza', sub: 'Juega a tu ritmo. Nada sale de tu dispositivo.',
    note: 'El modo batalla es una historia sobre el ajedrez. Nadie sale herido de verdad.',
    again: 'Jugar otra vez', easier: 'Probar un nivel más fácil', resigned: 'El juego termina. ',
    offered: 'Se ofrecen tablas.', accepted: 'Se aceptan las tablas.',
    pn: { q: 'Dama', r: 'Torre', b: 'Alfil', n: 'Caballo' },
    back: '\u2190 Architecture of Grace', lang: 'English',
    tray: 'Capturadas', terr: 'Territorio'
  }
};
var lang = (navigator.language || 'en').slice(0, 2) === 'es' ? 'es' : 'en';
var cfg = { level: '4', side: 'w', set: 'classic', board: 'walnut', lang: lang, clock: '0', battle: 'off', skip: false, c960: false };
try { Object.assign(cfg, JSON.parse(localStorage.getItem('aog-chess') || '{}')); lang = cfg.lang; } catch (e) {}
function save() { try { cfg.lang = lang; localStorage.setItem('aog-chess', JSON.stringify(cfg)); } catch (e) {} }
var game = new E.Game(), me = 'w', sel = -1, targets = [], busy = false, worker = null, last = null, pend = null;
var cursor = 36, typing = '', claimed = {}, wear = {}, noteShown = false, battleTimer = null;
var clock = { w: 0, b: 0, on: false, tick: null }, offered = false;
var board = $('board');
function t(k) { return T[lang][k]; }
function reduceMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

function fillSelects() {
  var l = $('level'), s = $('set'), b = $('bsel'), c = $('clock'), ba = $('battle'), i;
  l.innerHTML = '<option value="0">' + t('two') + '</option><option value="960">' + t('c960') + '</option>';
  for (i = 1; i <= 9; i++) l.innerHTML += '<option value="' + i + '">' + t('lv')[i] + '</option>';
  s.innerHTML = Object.keys(S.pieces).map(function (k) { return '<option value="' + k + '">' + S.pieces[k][lang] + '</option>'; }).join('');
  b.innerHTML = Object.keys(S.boards).map(function (k) { return '<option value="' + k + '">' + S.boards[k][lang] + '</option>'; }).join('');
  c.innerHTML = '<option value="0">' + t('none') + '</option><option value="5">' + t('c5') + '</option><option value="10">' + t('c10') + '</option><option value="15">' + t('c15') + '</option><option value="30">' + t('c30') + '</option>';
  ba.innerHTML = '<option value="off">' + t('off') + '</option><option value="gentle">' + t('gentle') + '</option><option value="epic">' + t('epic') + '</option>';
  l.value = cfg.level; $('side').value = cfg.side; s.value = cfg.set; b.value = cfg.board; c.value = cfg.clock; ba.value = cfg.battle;
  $('skip').checked = !!cfg.skip;
  document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = t(n.getAttribute('data-t')); });
  $('sub').textContent = t('sub'); $('lang').textContent = t('lang'); $('back').textContent = t('back'); document.documentElement.lang = lang;
}
function flipped() { return cfg.level !== '0' && cfg.level !== '960' && me === 'b'; }
function pieceName(p) { return (p < 'a' ? (lang === 'es' ? 'blanca ' : 'white ') : (lang === 'es' ? 'negra ' : 'black ')) + E.NAMES[p.toLowerCase()]; }
function setDraw(p) { var set = S.pieces[cfg.set] || S.pieces.classic; return set.draw ? set.draw(p) : ''; }

function draw() {
  var st = game.s, bd = S.boards[cfg.board] || S.boards.walnut, f = flipped(), i, r, c, sq, p, el;
  var kingSq = E.inCheck(st) ? st.b.indexOf(st.t === 'w' ? 'K' : 'k') : -1;
  board.style.setProperty('--frame', bd.frame);
  board.innerHTML = '';
  for (i = 0; i < 64; i++) {
    r = f ? i >> 3 : 7 - (i >> 3); c = f ? 7 - (i & 7) : i & 7; sq = r * 8 + c; p = st.b[sq];
    el = document.createElement('button'); el.type = 'button'; el.className = 'sq';
    el.style.setProperty('--c', ((r + c) & 1) ? bd.l : bd.d); el.dataset.sq = sq; el.setAttribute('role', 'gridcell');
    el.setAttribute('aria-label', E.name(sq) + (p ? ', ' + pieceName(p) : ''));
    if (last && (sq === last.f || sq === last.t)) el.classList.add('last');
    if (sq === sel) el.classList.add('sel'); if (sq === kingSq) el.classList.add('chk');
    if (sq === cursor) el.classList.add('cur');
    if (targets.indexOf(sq) >= 0) el.classList.add('tgt', p ? 'cap' : 'x');
    if (wear[sq]) el.classList.add('wear');
    var mark = '';
    if (claimed[sq]) mark = '<span class="ban ' + claimed[sq] + '" aria-hidden="true"></span>';
    el.innerHTML = (p ? '<span class="pc" aria-hidden="true">' + setDraw(p) + '</span>' : '') + mark +
      (c === (f ? 7 : 0) ? '<span class="co">' + ((sq >> 3) + 1) + '</span>' : '') +
      (r === (f ? 7 : 0) ? '<span class="co fl">' + 'abcdefgh'[c] + '</span>' : '');
    board.appendChild(el);
  }
  var s2 = game.status(), msg;
  if (s2 === 'checkmate') msg = t('mate') + (st.t === 'w' ? t('black') : t('white')) + t('win');
  else if (s2 === 'stalemate') msg = t('stale');
  else if (s2 === 'resigned') msg = t('resigned') + (game.s.t === 'w' ? t('black') : t('white')) + t('win');
  else if (s2 !== 'playing') msg = t('draww');
  else msg = (busy ? t('think') + ' ' : '') + (st.t === 'w' ? t('turnW') : t('turnB')) + (E.inCheck(st) ? t('check') : '');
  if (offered && s2 === 'playing') msg = t('offered') + ' ' + msg;
  $('status').textContent = msg;
  $('moves').innerHTML = game.moves.map(function (m) { return '<li>' + E.describe(m) + '</li>'; }).join('');
  drawTray(); drawClocks(); drawTerritory();
}
function drawTray() {
  var w = [], b = [], i, p;
  game.moves.forEach(function (m) { if (m.x) (m.p < 'a' ? w : b).push(m.x); });
  function row(list) { return list.map(function (p) { return '<span class="mini">' + setDraw(p) + '</span>'; }).join(''); }
  $('tray').innerHTML = '<span class="lab">' + t('tray') + '</span><span class="side">' + row(w) + '</span><span class="side">' + row(b) + '</span>';
}
function drawClocks() {
  var box = $('clocks');
  if (!clock.on) { box.hidden = true; return; }
  box.hidden = false;
  function fmt(s) { var m = Math.floor(s / 60), ss = s % 60; return m + ':' + (ss < 10 ? '0' : '') + ss; }
  box.innerHTML = '<span class="' + (game.s.t === 'w' ? 'on' : '') + '">' + t('white') + ' ' + fmt(clock.w) + '</span><span class="' + (game.s.t === 'b' ? 'on' : '') + '">' + t('black') + ' ' + fmt(clock.b) + '</span>';
}
function attacks(side) {
  var st = game.s, n = 0, i, b = st.b.slice(), saved = st.t;
  st.t = side; E.legal(st).forEach(function (m) { if (!b[m.t] || (b[m.t] < 'a') !== (side === 'w')) n++; });
  st.t = saved; return n;
}
function drawTerritory() {
  var el = $('terr');
  if (cfg.battle === 'off') { el.hidden = true; return; }
  el.hidden = false;
  el.textContent = t('terr') + ': ' + t('white') + ' ' + attacks('w') + ' · ' + t('black') + ' ' + attacks('b');
}
function over() { return game.status() !== 'playing'; }
function mine() { return cfg.level === '0' || cfg.level === '960' || game.s.t === me; }

function showBattle(m, done) {
  if (cfg.battle === 'off' || cfg.skip || !m.x) { done(); return; }
  var card = $('battlecard');
  card.hidden = false;
  card.innerHTML = '<p class="who">' + E.describe(m) + '</p><div class="pair"><span>' + setDraw(m.p) + '</span><span class="vs">·</span><span>' + setDraw(m.x) + '</span></div><p class="hint">' + (cfg.battle === 'epic' ? (lang === 'es' ? 'Un choque breve. El defensor cede el cuadro.' : 'A short clash. The defender yields the square.') : (lang === 'es' ? 'El defensor inclina la cabeza y se retira.' : 'The defender bows and steps aside.')) + '</p>';
  function end() { card.hidden = true; card.onclick = null; if (battleTimer) clearTimeout(battleTimer); done(); }
  card.onclick = end;
  battleTimer = setTimeout(end, reduceMotion() ? 600 : 1200);
}
function finish(m) {
  game.play(m); last = m; sel = -1; targets = []; offered = false;
  if (m.x) { wear[m.t] = (wear[m.t] || 0) + 1; claimed[m.t] = m.p < 'a' ? 'w' : 'b'; }
  if (m.k === 'K' || m.k === 'Q') claimed[m.t] = m.p < 'a' ? 'w' : 'b';
  showBattle(m, function () { draw(); if (!over() && cfg.level !== '0' && cfg.level !== '960') computer(); });
}
function computer() {
  busy = true; draw();
  var done = function (m) { busy = false; if (m && !over()) { var mv = game.find(m.f, m.t, m.pr); if (mv) finish(mv); else draw(); } else draw(); };
  try {
    if (!worker) worker = new Worker('aog-chess-worker.js');
    worker.onmessage = function (e) { done(e.data); };
    worker.onerror = function () { worker = null; setTimeout(function () { done(AOGChessAI.best(game.s, +cfg.level)); }, 30); };
    worker.postMessage({ state: game.s, level: +cfg.level });
  } catch (e) { setTimeout(function () { done(AOGChessAI.best(game.s, +cfg.level)); }, 30); }
}
function tryMove(sq) {
  if (sel < 0 || targets.indexOf(sq) < 0) return false;
  var ms = game.legal().filter(function (m) { return m.f === sel && m.t === sq; });
  if (ms.length > 1) { pend = ms; showPromo(game.s.t === 'w'); return true; }
  finish(ms[0]); return true;
}
board.addEventListener('click', function (e) {
  var b = e.target.closest('.sq'); if (!b || busy || over() || !mine()) return;
  var sq = +b.dataset.sq, p = game.s.b[sq], w = game.s.t === 'w';
  if (tryMove(sq)) return;
  if (p && (p < 'a') === w) { sel = sq; cursor = sq; targets = game.legal().filter(function (m) { return m.f === sq; }).map(function (m) { return m.t; }); }
  else { sel = -1; targets = []; }
  draw();
});
/* Drag: a finger on the board never scrolls the page. */
var dragFrom = -1;
board.addEventListener('pointerdown', function (e) {
  var b = e.target.closest('.sq'); if (!b || busy || over() || !mine()) return;
  var sq = +b.dataset.sq, p = game.s.b[sq];
  if (p && (p < 'a') === (game.s.t === 'w')) { dragFrom = sq; sel = sq; targets = game.legal().filter(function (m) { return m.f === sq; }).map(function (m) { return m.t; }); draw(); }
});
board.addEventListener('pointerup', function (e) {
  if (dragFrom < 0) return;
  var el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest ? el.closest('.sq') : null;
  var from = dragFrom; dragFrom = -1;
  if (b && +b.dataset.sq !== from) { sel = from; tryMove(+b.dataset.sq); }
});
function showPromo() {
  var pr = $('promo'); pr.className = 'on'; pr.setAttribute('aria-label', t('promo'));
  pr.innerHTML = ['q', 'r', 'b', 'n'].map(function (k) { return '<button type="button" data-p="' + k + '" aria-label="' + t('pn')[k] + '">' + setDraw(k) + '</button>'; }).join('');
}
$('promo').addEventListener('click', function (e) {
  var b = e.target.closest('button'); if (!b || !pend) return;
  var m = pend.filter(function (x) { return x.pr === b.dataset.p; })[0]; pend = null; $('promo').className = ''; if (m) finish(m);
});
document.addEventListener('keydown', function (e) {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.key === 'Escape' || e.key === ' ') { if (!$('battlecard').hidden) { $('battlecard').click(); e.preventDefault(); } return; }
  var f = flipped(), d = { ArrowLeft: f ? 1 : -1, ArrowRight: f ? -1 : 1, ArrowUp: f ? 8 : -8, ArrowDown: f ? -8 : 8 };
  if (d[e.key] != null) { e.preventDefault(); cursor = Math.max(0, Math.min(63, cursor + d[e.key])); draw(); return; }
  if (e.key === 'Enter') { e.preventDefault(); var b = board.querySelector('[data-sq="' + cursor + '"]'); if (b) b.click(); return; }
  if (/^[a-h]$/i.test(e.key) || /^[1-8]$/.test(e.key) || e.key === 'x' || e.key === '=' || e.key === 'O' || e.key === 'o' || e.key === '-') {
    typing += e.key; clearTimeout(typing._t); typing._t = setTimeout(playTyped, 400);
  }
});
function playTyped() {
  var s = typing.trim(), m = null; typing = '';
  if (!s || busy || over() || !mine()) return;
  var ms = game.legal();
  if (/^o-o-o$/i.test(s)) m = ms.filter(function (x) { return x.k === 'Q'; })[0];
  else if (/^o-o$/i.test(s)) m = ms.filter(function (x) { return x.k === 'K'; })[0];
  else {
    var to = s.slice(-2).toLowerCase(), pr = '';
    if (/=([qrbn])/i.test(s)) pr = RegExp.$1.toLowerCase();
    var ti = E.idx(to);
    if (ti >= 0) {
      var piece = /[NBRQK]/i.test(s[0]) && s.length > 2 ? s[0].toLowerCase() : 'p';
      m = ms.filter(function (x) { return x.t === ti && x.p.toLowerCase() === piece && (x.pr || '') === pr; })[0];
    }
  }
  if (m) finish(m);
}
function stopClock() { if (clock.tick) { clearInterval(clock.tick); clock.tick = null; } }
function startClock() {
  stopClock();
  var mins = +cfg.clock;
  if (!mins) { clock.on = false; return; }
  clock.on = true; clock.w = clock.b = mins * 60;
  clock.tick = setInterval(function () {
    if (document.hidden || over()) return;
    if (game.s.t === 'w') clock.w = Math.max(0, clock.w - 1); else clock.b = Math.max(0, clock.b - 1);
    drawClocks();
    if (clock.w === 0 || clock.b === 0) { stopClock(); game.s = Object.assign({}, game.s); game.status = function () { return 'time'; }; draw(); }
  }, 1000);
}
function newGame() {
  cfg.side = $('side').value; me = cfg.side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : cfg.side;
  var fen = (cfg.level === '960' || cfg.c960) ? E.chess960() : E.START;
  if (location.hash.indexOf('#fen=') === 0) { try { fen = decodeURIComponent(location.hash.slice(5)); } catch (e) {} location.hash = ''; }
  game = new E.Game(fen); last = null; sel = -1; targets = []; busy = false; pend = null; offered = false;
  claimed = {}; wear = {}; $('promo').className = ''; $('battlecard').hidden = true;
  if (worker) { worker.terminate(); worker = null; }
  startClock(); draw();
  if (cfg.battle !== 'off' && !noteShown) { noteShown = true; $('note').hidden = false; }
  if (cfg.level !== '0' && cfg.level !== '960' && me === 'b') computer();
}
$('new').onclick = function () { save(); newGame(); };
$('undo').onclick = function () {
  if (busy) return; var n = (cfg.level === '0' || cfg.level === '960') ? 1 : 2;
  while (n-- && game.moves.length) game.undo();
  last = game.moves.length ? game.moves[game.moves.length - 1] : null; sel = -1; targets = []; draw();
};
$('resign').onclick = function () { if (over()) return; game.status = function () { return 'resigned'; }; stopClock(); draw(); };
$('odraw').onclick = function () {
  if (over()) return;
  if (cfg.level === '0' || cfg.level === '960') { offered = !offered; draw(); return; }
  offered = true; draw();
  setTimeout(function () { if (offered && !over() && Math.random() < 0.25) { game.status = function () { return 'agreed'; }; stopClock(); draw(); } }, 400);
};
$('level').onchange = function () { cfg.level = this.value; cfg.c960 = this.value === '960'; save(); newGame(); };
$('set').onchange = function () { cfg.set = this.value; save(); draw(); };
$('bsel').onchange = function () { cfg.board = this.value; save(); draw(); };
$('clock').onchange = function () { cfg.clock = this.value; save(); newGame(); };
$('battle').onchange = function () { cfg.battle = this.value; save(); if (cfg.battle !== 'off' && !noteShown) { noteShown = true; $('note').hidden = false; } draw(); };
$('skip').onchange = function () { cfg.skip = this.checked; save(); };
$('lang').onclick = function () { lang = lang === 'en' ? 'es' : 'en'; save(); fillSelects(); draw(); };
$('fen').onclick = function () { var f = E.toFEN(game.s); if (navigator.clipboard) navigator.clipboard.writeText(f); $('status').textContent = f; };
$('pgn').onclick = function () {
  var text = E.toPGN(game.moves, game.status() === 'checkmate' ? (game.s.t === 'w' ? '0-1' : '1-0') : (game.status() === 'playing' ? '*' : '1/2-1/2'));
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'chess-lab.pgn'; a.click();
};
$('share').onclick = function () { var url = location.origin + location.pathname + '#fen=' + encodeURIComponent(E.toFEN(game.s)); if (navigator.clipboard) navigator.clipboard.writeText(url); $('status').textContent = url; };
fillSelects(); newGame();
})();
