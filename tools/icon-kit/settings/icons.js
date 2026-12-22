/* SETTINGS ICONS, prototypes, round 2 (22 Dec 2026; the owner: one colour, black and white, grey only as the shade; real icons, not emoji).
   64 box, plain ES5. b: closed bodies; s: strokes that are bodies themselves; m: marks on a body (strokes); d: marks that are filled.
   Look 1 solid: body in ink, marks cut out of it. Look 2 outline: body the page's colour inside an ink line. The thickness is the same shape straight below in grey, as Continue's lip. An L after a key (bL, sL, mL, dL): look 2 only. */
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
  var S = 'M32 4.5C38 8.6 45.5 10.6 53 10.8Q54.500 10.900 54.500 12.500V27C54.500 40 46 49 33.300 53.700Q32 54.200 30.700 53.700C18 49 9.500 40 9.500 27V12.500Q9.500 10.900 11 10.800C18.500 10.600 26 8.600 32 4.500z';
  var I = {
    cloud: { b: ['M17.300 44.700H46.300A11.600 11.600 0 0 0 48 21.500A16 16 0 0 0 17.300 18.800A13 13 0 0 0 17.300 44.700z'], m: 'M32 38V25M26 30.500L32 24.500L38 30.500' },
    bell: { b: ['M32 5C44 5 48.500 14 48.500 24V31L53.500 38.500Q56 43.500 51 43.500H13Q8 43.500 10.500 38.500L15.500 31V24C15.500 14 20 5 32 5z'], s: 'M27.500 52H36.500' },
    ticket: { b: ['M9 11H55a4 4 0 0 1 4 4v7.500a6.500 6.500 0 0 0 0 13V43a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-7.500a6.500 6.500 0 0 0 0-13V15a4 4 0 0 1 4-4z'], m: 'M40 19.500V22M40 28V30.500M40 36.500V39' },
    key: { s: ci(19, 38, 11) + 'M27 30L52.500 5.500M44.500 13.500L53 22M36.500 21L42.500 27', w: 7 },
    wrench: { b: ['M39 5.200V15.500L32 19.500L25 15.500V5.200A13.500 13.500 0 0 0 25.500 29V52a6.500 6.500 0 0 0 13 0V29A13.500 13.500 0 0 0 39 5.200z'], t: 'rotate(42 32 30)' },
    help: { b: [ci(32, 29, 25)], m: 'M24.500 23a7.600 7.600 0 1 1 11.300 6.700c-2.600 1.500-3.800 2.800-3.800 5', d: ci(32, 42.500, 3) },
    reset: { s: 'M10.500 6V19.500H24M12 19A21.500 21.500 0 1 1 11 34.500', w: 7 },
    logout: { s: 'M27 7H15a6 6 0 0 0-6 6V45a6 6 0 0 0 6 6H27M25 29H55M43.500 17L55.500 29L43.500 41', w: 7 },
    pencil: { b: [po([[23, 2], [41, 2], [41, 43], [32, 59], [23, 43]], [5, 5, 2, 3, 2])], m: 'M23 13.500H41', t: 'rotate(42 32 30)' },
    shield: { b: [S], m: 'M22 29.500L29 36.500L42.500 22.500' },
    doc: { b: ['M15.500 4H37L52 19V48.500a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z'], m: 'M22 30H42M22 41H36', mL: 'M36.500 5V15a4.500 4.500 0 0 0 4.500 4.500H51M22 31H41M22 41.500H35' },
    trash: { b: [po([[14, 21.500], [50, 21.500], [47, 54], [17, 54]], [1.500, 1.500, 6, 6])], bL: [po([[14.500, 14], [49.500, 14], [46.500, 53], [17.500, 53]], [1, 1, 6, 6])], s: 'M10 13H54M24 11V8a4 4 0 0 1 4-4H36a4 4 0 0 1 4 4V11', m: 'M26.500 30V44M37.500 30V44', mL: 'M27 25V42M37 25V42' },
    book: { b: [rr(11, 4, 42, 49, 7)], m: 'M12 45Q13 40 18.500 40H53', d: '' },
    target: { b: [ci(32, 29, 25)], m: ci(32, 29, 13.500), dL: ci(32, 29, 4.500) },
    gear: { b: [cog(8, 27, 20.500)], d: ci(32, 29, 8.500), dL: '', mL: ci(32, 29, 8.500) },
    at: { s: ci(32, 29, 9) + 'M41 19.500V32a6.700 6.700 0 0 0 13.400 0V29A22.400 22.400 0 1 0 45.500 47', w: 6.200 },
    idcard: { b: [rr(5, 8, 54, 42, 7)], d: ci(21, 23, 5.500) + 'M11.500 40.500C11.500 33.500 15.500 31.500 21 31.500S30.500 33.500 30.500 40.500z', m: 'M40 23H49M40 34H49', dL: '', mL: ci(21, 23.500, 4.500) + 'M13.500 39.500C13.500 34.500 16.500 33.500 21 33.500S28.500 34.500 28.500 39.500M39 23.500H48.500M39 34.500H48.500' },
    chat: { b: ['M14 5H50a9 9 0 0 1 9 9V34a9 9 0 0 1-9 9H32L20.500 52.500Q17 54.500 17 50.500V43H14a9 9 0 0 1-9-9V14a9 9 0 0 1 9-9z'], d: ci(20, 24, 3.600) + ci(32, 24, 3.600) + ci(44, 24, 3.600) },
    flag: { b: [po([[14, 7], [54, 7], [45.500, 20.500], [54, 34], [14, 34]], [1, 3, 2, 3, 1])], s: 'M14 6V53', w: 6.500 },
    lock: { b: [rr(10, 24, 44, 29, 7)], s: 'M19.500 24V17.500a12.500 12.500 0 0 1 25 0V24', w: 6.500, d: ci(32, 36, 3.800), m: 'M32 37V43' }
  };
  var LW = 4.8, Z = 5;                                   /* the line, the thickness */
  /* ink, the shade under it, the page */
  var T = { light: ['#141414', '#A6A6A6', '#FFFFFF'], dark: ['#F2F2F2', '#6B6B6B', '#141414'] };
  function svg(name, look, theme, size) {
    var q = I[name], L = look !== '1', c = T[theme], h = '', y, i;
    function g(k) { return L && q[k + 'L'] !== undefined ? q[k + 'L'] : q[k]; }
    var b = g('b') || [], s = g('s'), m = g('m'), d = g('d'), sw = L ? LW : (q.w || 6);
    function P(p, fill, st, w) { return '<path d="' + p + '" fill="' + fill + '"' + (st ? ' stroke="' + st + '" stroke-width="' + w + '"' : '') + '/>'; }
    function layer(dy, col, inside) {                    /* the whole icon once, in one colour */
      var o = '';
      for (i = 0; i < b.length; i++) o += P(b[i], inside, look === '1' ? 0 : col, LW);
      if (s) o += P(s, 'none', col, sw);
      return '<g transform="translate(0 ' + dy + ')' + (q.t ? ' ' + q.t : '') + '">' + o + '</g>';
    }
    for (y = Z; y > 0; y -= 1.25) h += layer(n(y), c[1], c[1]);
    h += layer(0, c[0], L ? c[2] : c[0]);
    h += '<g' + (q.t ? ' transform="' + q.t + '"' : '') + '>' + (m ? P(m, 'none', look === '1' ? c[2] : c[0], LW) : '') + (d ? P(d, look === '1' ? c[2] : c[0]) : '') + '</g>';
    return '<svg viewBox="0 0 64 64" width="' + size + '" height="' + size + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + h + '</svg>';
  }
  return { names: Object.keys(I), svg: svg };
})();
if (typeof module !== 'undefined') module.exports = SI;
