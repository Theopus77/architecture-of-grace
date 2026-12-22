/* Looks for the Chess Lab. First slice: two piece sets and four boards. More sets are added here only. */
(function (g) {
var G = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' }, VS = '\uFE0E';
g.AOG_CHESS_SETS = {
  pieces: {
    classic: { en: 'Classic', es: 'Clásico', glyph: function (p) { return G[p.toLowerCase()] + VS; } },
    letters: { en: 'Letters', es: 'Letras', glyph: function (p) { return p.toUpperCase(); }, cls: 'letters' }
  },
  boards: {
    walnut: { en: 'Walnut and Maple', es: 'Nogal y arce', l: '#f0d9b5', d: '#b58863' },
    green: { en: 'Green and Cream', es: 'Verde y crema', l: '#eeeed2', d: '#769656' },
    navy: { en: 'Navy and Cream', es: 'Azul marino y crema', l: '#e8ecf3', d: '#3b5a8c' },
    contrast: { en: 'High Contrast', es: 'Alto contraste', l: '#ffffff', d: '#4a4a4a' }
  }
};
})(self);
