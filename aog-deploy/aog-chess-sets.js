/* Looks for the Chess Lab. All sets and boards live here. Pieces are drawn as SVG in code. */
(function (g) {
'use strict';
function svg(inner) {
  return '<svg viewBox="0 0 40 44" aria-hidden="true">' + inner + '</svg>';
}
function fill(p, light, dark) { return p < 'a' ? light : dark; }
function base(c, stroke) {
  return '<path d="M8 38 h24 l-2 3 h-20 z" fill="' + c + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="1.2"' : '') + '/>';
}
/* Classic Staunton shapes, coloured by the caller. */
function staunton(p, c, edge) {
  var u = p.toLowerCase(), e = edge || '#1a120c', s = ' stroke="' + e + '" stroke-width="1.1" stroke-linejoin="round"';
  if (u === 'p') return svg('<ellipse cx="20" cy="14" rx="5" ry="5" fill="' + c + '"' + s + '/><path d="M16 20 q4 2 8 0 l2 16 h-12 z" fill="' + c + '"' + s + '/>' + base(c, e));
  if (u === 'n') return svg('<path d="M12 36 l4-14 2-6 4 2 2-6 6 4-2 6 4 4 2 10 z" fill="' + c + '"' + s + '/>' + base(c, e));
  if (u === 'b') return svg('<path d="M20 6 l2 3 -2 3 -2-3 z" fill="' + c + '"' + s + '/><path d="M14 36 l3-16 q3-6 3-8 q0 2 3 8 l3 16 z" fill="' + c + '"' + s + '/>' + base(c, e));
  if (u === 'r') return svg('<path d="M11 10 h4 v4 h6 v-4 h4 v4 h4 v22 h-22 z" fill="' + c + '"' + s + '/>' + base(c, e));
  if (u === 'q') return svg('<path d="M10 16 l3 4 3-6 4 8 4-8 3 6 3-4 v18 h-20 z" fill="' + c + '"' + s + '/><circle cx="13" cy="14" r="1.6" fill="' + e + '"/><circle cx="20" cy="10" r="1.6" fill="' + e + '"/><circle cx="27" cy="14" r="1.6" fill="' + e + '"/>' + base(c, e));
  return svg('<path d="M18 4 h4 v4 h4 v4 h-4 v2 h6 l-2 20 h-12 l-2-20 h6 v-2 h-4 v-4 h4 z" fill="' + c + '"' + s + '/>' + base(c, e));
}
function disc(p, bg, fg, edge) {
  return svg('<circle cx="20" cy="22" r="15" fill="' + bg + '" stroke="' + edge + '" stroke-width="2"/><text x="20" y="27" text-anchor="middle" font-family="system-ui" font-size="16" font-weight="700" fill="' + fg + '">' + p.toUpperCase() + '</text>');
}
function pixel(p, c, edge) {
  var u = p.toLowerCase(), b = 'fill="' + c + '" stroke="' + edge + '" stroke-width="0.6"';
  var map = {
    p: [[14,22,12,12],[16,14,8,8]],
    n: [[10,22,8,12],[14,14,10,10],[22,10,6,8]],
    b: [[16,8,8,6],[14,16,12,18]],
    r: [[10,10,6,6],[18,10,6,6],[26,10,6,6],[12,16,16,16]],
    q: [[8,16,6,6],[16,10,8,6],[26,16,6,6],[12,20,16,14]],
    k: [[18,4,4,8],[10,14,20,4],[14,18,12,16]]
  };
  return svg((map[u] || []).map(function (r) { return '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" ' + b + '/>'; }).join('') + base(c, edge));
}
function neon(p, c) {
  var u = p.toLowerCase(), s = 'fill="none" stroke="' + c + '" stroke-width="1.6"';
  var d = { p: 'M20 12 a4 4 0 1 1 0 8 M16 22 h8 l2 14 h-12 z', n: 'M12 34 l6-16 8 4 -4 12 z', b: 'M20 8 l8 26 h-16 z', r: 'M12 12 h16 v22 h-16 z M12 12 v-4 h4 v4 M20 8 v4 M28 8 v4', q: 'M10 18 l10-8 10 8 v16 h-20 z', k: 'M20 6 v8 M16 10 h8 M14 16 h12 l-2 18 h-8 z' };
  return svg('<path d="' + (d[u] || d.p) + '" ' + s + '/>');
}
function arch(p, c, edge) {
  /* Architecture of Grace: columns, arches, keystones. */
  var u = p.toLowerCase(), s = ' stroke="' + edge + '" stroke-width="1.1"';
  if (u === 'p') return svg('<rect x="16" y="14" width="8" height="22" fill="' + c + '"' + s + '/><rect x="12" y="34" width="16" height="4" fill="' + c + '"' + s + '/>');
  if (u === 'n') return svg('<path d="M10 36 h20 v-8 q0-14 -10-16 q-8 2 -8 10 z" fill="' + c + '"' + s + '/>');
  if (u === 'b') return svg('<path d="M12 36 h16 v-10 q0-12 -8-16 q-8 4 -8 16 z" fill="' + c + '"' + s + '/><rect x="18" y="16" width="4" height="8" fill="' + edge + '"/>');
  if (u === 'r') return svg('<path d="M10 36 h20 v-22 h-4 v-4 h-4 v4 h-4 v-4 h-4 v4 h-4 z" fill="' + c + '"' + s + '/>');
  if (u === 'q') return svg('<path d="M10 36 h20 v-14 l-4-6 -6 6 -6-6 -4 6 z" fill="' + c + '"' + s + '/>');
  return svg('<path d="M10 36 h20 v-12 h-6 v-8 h-8 v8 h-6 z" fill="' + c + '"' + s + '/><rect x="18" y="6" width="4" height="8" fill="' + edge + '"/>');
}
var SETS = {
  classic: { en: 'Classic Staunton', es: 'Clásico', draw: function (p) { return staunton(p, fill(p, '#f4efe4', '#2a241c'), '#1a120c'); } },
  grace: { en: 'Architecture of Grace', es: 'Arquitectura de la Gracia', draw: function (p) { return arch(p, fill(p, '#d4b36a', '#1f3a64'), fill(p, '#1f3a64', '#d4b36a')); } },
  wood: { en: 'Wood', es: 'Madera', draw: function (p) { return staunton(p, fill(p, '#e6c48a', '#5a3a1e'), '#3a2412'); } },
  marble: { en: 'Marble', es: 'Mármol', draw: function (p) { return staunton(p, fill(p, '#f7f4ef', '#2c2c30'), '#6b655c'); } },
  glass: { en: 'Glass', es: 'Vidrio', draw: function (p) { return staunton(p, fill(p, 'rgba(255,255,255,.72)', 'rgba(40,40,48,.72)'), fill(p, '#8aa0b8', '#c8d0dc')); } },
  brass: { en: 'Brass and Silver', es: 'Latón y plata', draw: function (p) { return staunton(p, fill(p, '#e8e6e1', '#b08d4a'), '#5a4a28'); } },
  paper: { en: 'Paper', es: 'Papel', draw: function (p) { return staunton(p, fill(p, '#f7f1e4', '#1c2433'), '#1c2433'); } },
  medieval: { en: 'Medieval', es: 'Medieval', draw: function (p) { return arch(p, fill(p, '#efe6d4', '#6b3a2a'), '#3a2218'); } },
  minimal: { en: 'Modern Minimal', es: 'Mínimo moderno', draw: function (p) { return staunton(p, fill(p, '#f4f4f2', '#222'), '#222'); } },
  pixel: { en: 'Pixel', es: 'Píxel', draw: function (p) { return pixel(p, fill(p, '#f4efe4', '#2a241c'), '#1a120c'); } },
  neon: { en: 'Neon', es: 'Neón', draw: function (p) { return neon(p, fill(p, '#f2d27a', '#7ec8e3')); } },
  letters: { en: 'Letters', es: 'Letras', draw: function (p) { return disc(p, fill(p, '#fff', '#16120e'), fill(p, '#16120e', '#fff'), fill(p, '#16120e', '#fff')); } },
  safe: { en: 'Colour-safe', es: 'Seguro para el color', draw: function (p) { return disc(p, fill(p, '#fff', '#111'), fill(p, '#111', '#fff'), fill(p, '#111', '#fff')); } },
  staunton3d: { en: '3D Staunton', es: 'Staunton 3D', draw: function (p) { return staunton(p, fill(p, '#f7f2e8', '#241c16'), '#6b5a40'); } }
};
var BOARDS = {
  walnut: { en: 'Walnut and Maple', es: 'Nogal y arce', l: '#f0d9b5', d: '#b58863', frame: '#5a3a1e' },
  green: { en: 'Green and Cream', es: 'Verde y crema', l: '#eeeed2', d: '#769656', frame: '#3d5a34' },
  navy: { en: 'Navy and Cream', es: 'Azul marino y crema', l: '#e8ecf3', d: '#3b5a8c', frame: '#1f3a64' },
  slate: { en: 'Slate', es: 'Pizarra', l: '#d5d8de', d: '#6b7280', frame: '#3a3f48' },
  marble: { en: 'Marble', es: 'Mármol', l: '#f4f1ea', d: '#b7b2a8', frame: '#8a8478' },
  glass: { en: 'Glass', es: 'Vidrio', l: '#eef3f8', d: '#8aa4bc', frame: '#5a7088' },
  paper: { en: 'Paper', es: 'Papel', l: '#f7f1e4', d: '#d8cbb4', frame: '#1c2433' },
  contrast: { en: 'High Contrast', es: 'Alto contraste', l: '#ffffff', d: '#4a4a4a', frame: '#1c2433' },
  quiet: { en: 'Quiet look', es: 'Aspecto tranquilo', l: '#f4f1ea', d: '#cfc6b8', frame: '#8a8478' }
};
g.AOG_CHESS_SETS = { pieces: SETS, boards: BOARDS };
})(typeof self !== 'undefined' ? self : this);
