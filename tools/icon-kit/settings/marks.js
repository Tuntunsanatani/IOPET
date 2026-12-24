/* THE TWO MARKS OF STRAIGHT EDGES (3.311.0, the owner's own drawings, 24 Dec 2026): solid and sharp as Settings' hexagon, no curve and no round corner.
   The numbers in index.html (SHARP, and the bar's Topics tab) come from here: `node tools/icon-kit/settings/marks.js` prints them, .github/scripts/check.js
   compares them with the app. To change a mark, change it here first. y goes down; angles in degrees.
   THE COURSE, which is also Topics: two cards of one size, fanned as in the hand. A card is a square whose upper left corner is cut at the hexagon's 60:
   a third of the side down its left edge. The back one, grey, is the front one turned 30 about its lower left corner, so its cut stands upright;
   it stops short of the front one, and the ground shows between them in an even line (the owner's pick): 1 px in a row, 2 in the bar, whole pixels on every screen.
   THE PENCIL, Edit: at 45, a sharp point of 60, one cut line, a square end with both its corners cut. In parts of its own width (measured on the owner's
   picture): the body 1.546, the cut line .19, the end .685; a corner's cut is .25. */
var R = Math.PI / 180;
function path(p) {                                       /* level and upright edges are written H and V: they lie on whole pixels */
  var n = function (v) { return String(+v.toFixed(4)); }, d = 'M' + n(p[0][0]) + ' ' + n(p[0][1]), i, a, b;
  for (i = 1; i < p.length; i++) { a = p[i - 1]; b = p[i]; d += Math.abs(a[0] - b[0]) < 5e-5 ? 'V' + n(b[1]) : Math.abs(a[1] - b[1]) < 5e-5 ? 'H' + n(b[0]) : 'L' + n(b[0]) + ' ' + n(b[1]); }
  return d + 'z';
}
function cards(x, y, s, g) {                              /* x, y: the lower left corner of both; s: the side. The back one, less the front one and a line of g round it; the front one */
  var c = Math.cos(30 * R), t = Math.tan(30 * R), d = s / 3, a = d * t, w = s - d, top = y - s - g;
  function back(u, v) { return [x + u * c - v / 2, y - u / 2 - v * c]; }
  var p = back(s, s);                                    /* its upper right corner; from there its right edge runs down to the line */
  return [path([back(0, w), back(a, s), p, [p[0] + (top - p[1]) * t, top], [x + a - g * t, top], [x - g, y - w - g * Math.tan(15 * R)], [x - g, y - g / t]]), path([[x, y], [x, y - w], [x + a, y - s], [x + s, y - s], [x + s, y]])];
}
function pen(x, y, size) {                               /* x, y: its point; size: how far it reaches to the right and up */
  var tip = .5 / Math.tan(30 * R), body = tip + 1.546, end = body + .19, L = end + .685, cut = .25, k = size / (L + .5 - cut);
  function at(u, v) { return [x + (u + v) * k, y - (u - v) * k]; }           /* u along the pencil, v across it */
  return path([at(0, 0), at(tip, -.5), at(body, -.5), at(body, .5), at(tip, .5)]) +
    path([at(end, -.5), at(L - cut, -.5), at(L, cut - .5), at(L, .5 - cut), at(L - cut, .5), at(end, .5)]);
}
/* row: a 22 box, one unit is one pixel of a menu row. bar: the bottom bar's 35 px box. Neither is set by the middle of its outline: the back card is faint, so the
   middle of the outline lies a little to one side of the box's middle and the middle of what the eye weighs as much to the other (0.7 and 1.1 px in a row) */
var M = { row: cards(6, 19, 13, 1), bar: cards(10, 31, 21, 2), pen: pen(2, 20, 18) };
if (typeof module !== 'undefined') module.exports = M;
if (typeof require !== 'undefined' && require.main === module) console.log(M);
