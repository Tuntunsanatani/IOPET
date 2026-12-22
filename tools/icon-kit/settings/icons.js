/* SETTINGS ICONS, prototypes (22 Dec 2026). Plain ES5, runs in the page and in node.
   64 box. Every part is a solid: its face, a light rim along its top edge, and its side straight below (as Continue's lip).
   A part: { d: path, a: role in look A, b: colour in look B, z: depth, t: transform, flat: 1 for a mark on a face, w: stroke width (a drawn line) } */
var SI = (function () {
  function n(v) { return Math.round(v * 100) / 100; }
  function rr(x, y, w, h, r) { return 'M' + n(x + r) + ' ' + y + 'H' + n(x + w - r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'V' + n(y + h - r) + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' ' + r + 'H' + n(x + r) + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' -' + r + 'V' + n(y + r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' -' + r + 'z'; }
  function ci(x, y, r) { return 'M' + n(x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 0 1 -' + 2 * r + ' 0z'; }
  function ho(x, y, r) { return 'M' + n(x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 0 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 0 0 -' + 2 * r + ' 0z'; }   /* a hole */
  function po(p, r) {                                   /* a polygon with rounded corners (r: one, or one for each corner) */
    var d = '', i, a, b, c, l1, l2, k, q;
    for (i = 0; i < p.length; i++) {
      a = p[(i + p.length - 1) % p.length]; b = p[i]; c = p[(i + 1) % p.length]; k = r.length ? r[i] : r;
      l1 = Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2)); l2 = Math.sqrt(Math.pow(c[0] - b[0], 2) + Math.pow(c[1] - b[1], 2)); q = Math.min(k, l1 / 2, l2 / 2);
      d += (i ? 'L' : 'M') + n(b[0] + (a[0] - b[0]) * q / l1) + ' ' + n(b[1] + (a[1] - b[1]) * q / l1) + 'Q' + n(b[0]) + ' ' + n(b[1]) + ' ' + n(b[0] + (c[0] - b[0]) * q / l2) + ' ' + n(b[1] + (c[1] - b[1]) * q / l2);
    }
    return d + 'z';
  }
  function cog(t, R, r) { var p = [], i, a, f = function (g, q) { g = g * Math.PI / 180; p.push([32 + q * Math.cos(g), 29 + q * Math.sin(g)]); }, s = 360 / t;
    for (i = 0; i < t; i++) { a = i * s - 90; f(a - s * .29, r); f(a - s * .19, R); f(a + s * .19, R); f(a + s * .29, r); } return po(p, 2.4); }
  function star(x, y, R, r) { var p = [], i, a; for (i = 0; i < 10; i++) { a = (i * 36 - 90) * Math.PI / 180; p.push([x + (i % 2 ? r : R) * Math.cos(a), y + (i % 2 ? r : R) * Math.sin(a)]); } return po(p, 1.6); }
  var S = 'M32 4.5C38 8.6 45.5 10.6 53 10.8Q54.500 10.900 54.500 12.500V27C54.500 40 46 49 33.300 53.700Q32 54.200 30.700 53.700C18 49 9.500 40 9.500 27V12.500Q9.500 10.900 11 10.800C18.500 10.600 26 8.600 32 4.500z';
  var I = {
    cloud: [{ d: ci(19, 35, 13) + ci(35, 25, 17) + ci(49, 37, 11) + rr(8, 33, 50, 15, 7), a: 'g', b: 'sky' },
      { d: po([[32, 18], [43, 30], [36, 30], [36, 42], [28, 42], [28, 30], [21, 30]], 1.8), a: 'o', b: 'white', z: 2 }],
    bell: [{ d: ci(32, 50, 7), a: 'o', b: 'orange', z: 3 },
      { d: rr(28, 3, 8, 12, 4) + 'M32 7C44 7 49 16 49 27V33L54.300 40.600Q56.500 45.500 51.500 45.500H12.500Q7.500 45.500 9.700 40.600L15 33V27C15 16 20 7 32 7z', a: 'g', b: 'gold' }],
    ticket: [{ d: 'M9 13H55a4 4 0 0 1 4 4v7.500a6.500 6.500 0 0 0 0 13V45a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-7.500a6.500 6.500 0 0 0 0-13V17a4 4 0 0 1 4-4z', a: 'g', b: 'orange', t: 'rotate(-10 32 31)' },
      { d: rr(43, 18, 3, 6, 1.5) + rr(43, 28, 3, 6, 1.5) + rr(43, 38, 3, 6, 1.5), a: 'gd', b: 'orangeD', flat: 1, t: 'rotate(-10 32 31)' },
      { d: star(26.500, 31.500, 10.500, 5), a: 'o', b: 'white', z: 2, t: 'rotate(-10 32 31)' }],
    key: [{ d: rr(24, 25.500, 37, 9, 3) + rr(43, 28, 6.500, 16.500, 2.200) + rr(53, 28, 6.500, 13, 2.200), a: 'g', b: 'gold', t: 'rotate(-42 32 30)' },
      { d: ci(15, 30, 14.500) + ho(12, 30, 5), a: 'o', b: 'gold', t: 'rotate(-42 32 30)' }],
    wrench: [{ d: 'M39 4.600V15L32 19L25 15V4.600A14 14 0 0 0 25.500 29V52a6.500 6.500 0 0 0 13 0V29A14 14 0 0 0 39 4.600z', a: 'g', b: 'steel', t: 'rotate(42 32 30)' },
      { d: rr(24, 35, 16, 25, 7) + ho(32, 53, 2.700), a: 'o', b: 'red', t: 'rotate(42 32 30)', z: 4 }],
    help: [{ d: ci(32, 29, 25), a: 'g', b: 'blue' },
      { d: 'M23.800 23a8.300 8.300 0 1 1 12.400 7.200c-2.800 1.600-4.200 3-4.200 5.800', w: 6.500, a: 'o', b: 'white', z: 2 }, { d: ci(32, 44.500, 3.900), a: 'o', b: 'white', z: 2 }],
    reset: [{ d: 'M25 13.400A17.500 17.500 0 1 1 15.200 36.500', w: 7.500, a: 'r', b: 'red', z: 4 }, { d: po([[21, 1], [31, 25], [8, 20]], 2.200), a: 'r', b: 'red', z: 4 }],
    logout: [{ d: rr(7, 5, 31, 48, 6), a: 'g', b: 'blue' }, { d: rr(14, 12, 18, 34, 3), a: 'gd', b: 'blueD', flat: 1 },
      { d: po([[21, 24.500], [41, 24.500], [41, 15], [60, 29.500], [41, 44], [41, 34.500], [21, 34.500]], 2.400), a: 'o', b: 'orange', z: 4 }],
    pencil: [{ d: po([[23, 40], [41, 40], [32, 61]], [1, 1, 3]), a: 'p', b: 'wood', t: 'rotate(42 32 30)' }, { d: po([[28.200, 52], [35.800, 52], [32, 61]], [.5, .5, 3]), a: 'k', b: 'dark', flat: 1, t: 'rotate(42 32 30)' },
      { d: rr(23, 0, 18, 14, 5), a: 'g', b: 'pink', t: 'rotate(42 32 30)' }, { d: rr(23, 14, 18, 28, .8), a: 'o', b: 'gold', t: 'rotate(42 32 30)' }, { d: rr(23, 9, 18, 6.500, .8), a: 'g', b: 'steel', t: 'rotate(42 32 30)' }],
    shield: [{ d: S, a: 'g', b: 'green' }, { d: 'M21.500 29.500L29 37L43 22', w: 6.800, a: 'o', b: 'white', z: 2 }],
    doc: [{ d: 'M15.500 4H38L52 18V49.500a4.500 4.500 0 0 1-4.500 4.500H15.500a4.500 4.500 0 0 1-4.500-4.500V8.500A4.500 4.500 0 0 1 15.500 4z', a: 'p', b: 'paper' }, { d: 'M38 4L52 18H41.500a3.500 3.500 0 0 1-3.500-3.500z', a: 'gd', b: 'paperD', flat: 1 },
      { d: rr(19, 15, 13, 5, 2.500), a: 'o', b: 'blue', flat: 1 }, { d: rr(19, 26, 25, 4.500, 2.200) + rr(19, 34.500, 25, 4.500, 2.200) + rr(19, 43, 16, 4.500, 2.200), a: 'gm', b: 'paperL', flat: 1 }],
    trash: [{ d: po([[14, 19], [50, 19], [46.500, 54], [17.500, 54]], [1, 1, 5, 5]), a: 'r', b: 'red' }, { d: rr(23.500, 28, 4, 19, 2) + rr(30, 28, 4, 19, 2) + rr(36.500, 28, 4, 19, 2), a: 'rd', b: 'redD', flat: 1 },
      { d: 'M24 10V7.500A4.500 4.500 0 0 1 28.500 3H35.500A4.500 4.500 0 0 1 40 7.500V10H52a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3zM28.500 10H35.500V7.500H28.500z', a: 'r', b: 'red', z: 3 }],
    book: [{ d: rr(10, 6, 44, 48, 7), a: 'g', b: 'blue' }, { d: rr(16, 42, 38, 8, 3.500), a: 'p', b: 'paper', flat: 1 }, { d: rr(17, 6.800, 2.600, 33, 1.200), a: 'gd', b: 'blueD', flat: 1 },
      { d: 'M31 6H44V27.500L37.500 22L31 27.500z', a: 'o', b: 'gold', z: 2 }],
    target: [{ d: ci(32, 29, 25), a: 'g', b: 'red' }, { d: ci(32, 29, 17.500), a: 'p', b: 'white', flat: 1 }, { d: ci(32, 29, 10), a: 'o', b: 'red', z: 2 }],
    gear: [{ d: cog(8, 27, 20.500) + ho(32, 29, 8), a: 'g', b: 'steel' }, { d: ci(32, 29, 12.500) + ho(32, 29, 6.500), a: 'o', b: 'orange', z: 2 }],
    at: [{ d: ci(32, 29, 25), a: 'g', b: 'violet' }, { d: 'M39 22V32a5.200 5.200 0 0 0 10 0V29A17 17 0 1 0 42 42.700', w: 4.600, a: 'o', b: 'white', z: 2, t: 'translate(3.200 2.900) scale(.9)' }, { d: ci(32, 29, 6.300) , w: 4.300, a: 'o', b: 'white', z: 2 }],
    idcard: [{ d: rr(5, 10, 54, 41, 6), a: 'g', b: 'violet' }, { d: ci(21, 25, 5.800) + 'M11.500 42C11.500 35.500 15.500 33 21 33S30.500 35.500 30.500 42z', a: 'o', b: 'white', z: 2 }, { d: rr(37, 21, 15, 4.500, 2.200) + rr(37, 30, 15, 4.500, 2.200) + rr(37, 39, 9, 4.500, 2.200), a: 'gd', b: 'violetD', flat: 1 }],
    chat: [{ d: 'M14 6H50a9 9 0 0 1 9 9V35a9 9 0 0 1-9 9H32L20.500 53.500Q17 55.500 17 51.500V44H14a9 9 0 0 1-9-9V15a9 9 0 0 1 9-9z', a: 'g', b: 'green' }, { d: ci(19.500, 25, 4.300) + ci(32, 25, 4.300) + ci(44.500, 25, 4.300), a: 'o', b: 'white', z: 2 }],
    flag: [{ d: rr(10, 4, 7, 51, 3.500), a: 'g', b: 'steel' }, { d: po([[17, 8], [55, 8], [46, 21.500], [55, 35], [17, 35]], [.5, 3, 2, 3, .5]), a: 'o', b: 'red' }],
    lock: [{ d: 'M19.500 30V19.500a12.500 12.500 0 0 1 25 0V30', w: 7.500, a: 'g', b: 'steel' }, { d: rr(10, 25, 44, 29, 7), a: 'o', b: 'gold' }, { d: ci(32, 36.500, 4.300) + rr(29.700, 37, 4.600, 10, 2), a: 'k', b: 'goldD', flat: 1 }]
  };
  /* tones: f face, l rim, s side, d the side's foot */
  var C = { orange: ['#FF8D23', '#FFC48C', '#CC6A0C', '#A65206'], gold: ['#FFC93C', '#FFE79B', '#D99E0B', '#B07E04'], red: ['#FF5F5F', '#FFA9A9', '#C93A3A', '#A32B2B'], blue: ['#4F8BFF', '#A5C5FF', '#2D62CF', '#214CA6'],
    sky: ['#45B8F5', '#A8E0FF', '#1688C4', '#0E6C9E'], green: ['#2FC978', '#97EBBE', '#1B9455', '#137643'], violet: ['#8E6BF7', '#CBB9FF', '#6646C9', '#5036A3'], steel: ['#A9B2BF', '#DDE2E9', '#7A8492', '#626B78'],
    pink: ['#FF8FA8', '#FFC9D5', '#D0607A', '#AE4A62'], wood: ['#FFDDB0', '#FFEFD8', '#D6AC78', '#B98F5C'], white: ['#FFFFFF', '#FFFFFF', null, null], dark: ['#3A3A3A'], orangeD: ['#C9660A'], blueD: ['#2350AE'], redD: ['#B83232'], goldD: ['#8A6100'], violetD: ['#5036A3'] };
  var T = { light: { g: ['#5C6068', '#9A9FA8', '#3B3E44', '#26282C'], gd: ['#34373C'], gm: ['#A6ABB3'], p: ['#ECEEF1', '#FFFFFF', '#BCC1C9', '#A0A6AF'], k: ['#2A2C30'], r: C.red, rd: C.redD, o: C.orange, paper: ['#ECEEF1', '#FFFFFF', '#BCC1C9', '#A0A6AF'], paperD: ['#C3C8D0'], paperL: ['#A6ABB3'] },
    dark: { g: ['#C9CDD4', '#F4F5F7', '#8B9099', '#6B7079'], gd: ['#7A7F88'], gm: ['#9BA0A9'], p: ['#F4F5F7', '#FFFFFF', '#AFB4BD', '#8B9099'], k: ['#3A3C40'], r: C.red, rd: C.redD, o: C.orange, paper: ['#F4F5F7', '#FFFFFF', '#AFB4BD', '#8B9099'], paperD: ['#BFC4CC'], paperL: ['#A6ABB3'] } };
  var uid = 0;
  function svg(name, look, theme, size, faces) {
    var h = '';
    I[name].forEach(function (p) {
      var k = p[look], c = T[theme][k] || C[k], z = p.z || 5, id = 'si' + (uid++), t = p.t || '';
      function draw(dy, col, op) { return '<path d="' + p.d + '" transform="translate(0 ' + dy + ')' + (t ? ' ' + t : '') + '" ' + (p.w ? 'fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + p.w + '" stroke' : 'fill') + '="' + col + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
      if (p.flat || faces) { h += draw(0, c[0]); return; }
      if (!c[2]) { h += draw(z, '#000', .22) + draw(0, c[0]); return; }              /* white on a colour: its shade is the colour's */
      h += draw(z, c[3]);
      for (var y = z - 1.2; y > 0; y -= 1.4) h += draw(n(y), c[2]);
      if (p.w) { h += draw(0, c[0]); return; }
      h += draw(0, c[1]) + '<clipPath id="' + id + '"><path d="' + p.d + '"' + (t ? ' transform="' + t + '"' : '') + '/></clipPath><g clip-path="url(#' + id + ')">' + draw(1.6, c[0]) + '</g>';
    });
    return '<svg viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' + h + '</svg>';
  }
  return { names: Object.keys(I), svg: svg, C: C, T: T };
})();
if (typeof module !== 'undefined') module.exports = SI;
