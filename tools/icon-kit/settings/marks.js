/* THE MARKS OF STRAIGHT EDGES (3.311.0, the owner's own drawings, 24 Dec 2026): solid and sharp as Settings' hexagon, no curve and no round corner.
   The numbers in index.html (SHARP, and the bar's Topics tab) come from here: `node tools/icon-kit/settings/marks.js` prints them, .github/scripts/check.js
   compares them with the app. To change a mark, change it here first. y goes down; angles in degrees.
   THE COURSE, which is also Topics: two cards of one size, fanned as in the hand. A card is a square whose upper left corner is cut at the hexagon's 60:
   a third of the side down its left edge. The back one, grey, is the front one turned 30 about its lower left corner, so its cut stands upright;
   it stops short of the front one, and the ground shows between them in an even line (the owner's pick): 1 px in a row, 2 in the bar, whole pixels on every screen.
   THE PENCIL, Edit: at 45, a sharp point of 60, one cut line, a square end with both its corners cut. In parts of its own width (measured on the owner's
   picture): the body 1.546, the cut line .19, the end .685; a corner's cut is .25.
   HOME (3.316.0), in the bar: a true pentagon, all five sides and angles one, with a door cut out of its foot. The door is a third of the side wide and half of it
   tall, so the foot is three equal parts: wall, door, wall (on the owner's drawing the door is .36 of the foot, and 1.48 times as tall as wide; here .33 and 1.5).
   A side is 18, so each part is 6 and the door 9: every level and upright edge lies on whole pixels. It stands on the line the cards stand on.
   PROGRESS (3.325.0), in the bar: three solid bars on one line, the middle one a little wider and the tallest, the outer two alike and two thirds as tall.
   YOU (3.325.0), in the bar: a head of eight corners, flat on top, widest above its middle, its jaw cut at 45 to a flat chin; a body with cut
   shoulders, cut below at 45 as the jaw (3.329.0), down to a foot of 6 px, its sides upright for 2 px (the owner's pick, 3.334.0). The body's neck runs along the jaw and the chin, 2 px from them everywhere, as the line between the Course's cards.
   THE FLAG, report a question (3.314.0): an outline 2 px thick, 12 x 16, every corner sharp, the cloth's notch cut at 60; its middle is the middle of its box.
   THE REPLAY of a Training (3.314.0): round, as it rolls; its ring's middle is the button's, so it never wobbles. As large as the owner's own of 3.244.0; its line is
   the X's and the Back's (2.5 px at the 20 px it is drawn), as heavy to the eye as the "?" that stands in its place elsewhere; the arc goes on under the head, so no
   seam shows between them. */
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
function home(x, y, s) {                                 /* x: its middle; y: the line it stands on; s: a side */
  var wall = s * Math.sin(72 * R), w = s / 2 + s * Math.cos(72 * R), d = s / 6;
  return path([[x, y - wall - s * Math.sin(36 * R)], [x + w, y - wall], [x + s / 2, y], [x + d, y], [x + d, y - s / 2], [x - d, y - s / 2], [x - d, y], [x - s / 2, y], [x - w, y - wall]]);
}
function bars(x, y, side, gap, mid, h) {                  /* x: the middle; y: the line they stand on; side, mid: how wide; h: how tall the middle one is, the others two thirds of it */
  function one(l, w, t) { return path([[l, y], [l, y - t], [l + w, y - t], [l + w, y]]); }
  return one(x - mid / 2 - gap - side, side, h * 2 / 3) + one(x - mid / 2, mid, h) + one(x + mid / 2 + gap, side, h * 2 / 3);
}
function you(x, y, g) {                                  /* x: its middle; y: the line it stands on; g: the even line of the ground between the chin and the body */
  var top = y - 28, jaw = top + 9, chin = top + 12, neck = chin + g, sh = top + 11, a = 2 + g * Math.tan(22.5 * R), b = a + neck - sh;   /* the jaw is at 45, so its parallel at g meets the neck's floor g x tan 22.5 further out */
  return path([[x - 4, top], [x + 4, top], [x + 6, top + 5], [x + 5, jaw], [x + 2, chin], [x - 2, chin], [x - 5, jaw], [x - 6, top + 5]]) +
    path([[x - 3, y], [x - 13, y - 10], [x - 13, sh + 5], [x - 9, sh], [x - b, sh], [x - a, neck], [x + a, neck], [x + b, sh], [x + 9, sh], [x + 13, sh + 5], [x + 13, y - 10], [x + 3, y]]);
}
function flag(x, y, w, h, cloth, s) {                    /* x, y: its upper left corner; s: how thick its line is */
  var t = Math.tan(30 * R), c = Math.cos(30 * R), mid = y + cloth / 2, notch = x + w - cloth / 2 * t, top = y + s, low = y + cloth - s;
  var r = notch - s / c;                                   /* the notch seen from inside: the same line, s further in */
  var ir = r + (mid - top) * t;
  return path([[x, y + h], [x, y], [x + w, y], [notch, mid], [x + w, y + cloth], [x + s, y + cloth], [x + s, y + h]]) +
    path([[x + s, top], [x + s, low], [ir, low], [r, mid], [ir, top]]);
}
function replay(r, s, from, to, len, wide) {             /* about 12,12 in a 24 box; from, to: where the arc begins and the head stands; the arc runs 8 degrees under the head */
  function at(a, q) { return [12 + q * Math.cos(a * R), 12 + q * Math.sin(a * R)]; }
  function n(q) { return q.map(function (v) { return +v.toFixed(3); }).join(' '); }
  var e = at(to, r), tip = [e[0] + Math.sin(to * R) * len, e[1] - Math.cos(to * R) * len];
  return { line: s, arc: 'M' + n(at(from, r)) + 'A' + r + ' ' + r + ' 0 1 0 ' + n(at(to - 8, r)), head: 'M' + n(tip) + 'L' + n(at(to, r + wide / 2)) + 'L' + n(at(to, r - wide / 2)) + 'Z' };
}
/* home, bars, you: the bottom bar's too, but 36 wide: the middle, 18, is then the middle of the 70 px pill, on a whole pixel (in 35 it would fall between two).
   row: a 22 box, one unit is one pixel of a menu row. bar: the bottom bar's 35 px box. Neither is set by the middle of its outline: the back card is faint, so the
   middle of the outline lies a little to one side of the box's middle and the middle of what the eye weighs as much to the other (0.7 and 1.1 px in a row) */
var M = { row: cards(6, 19, 13, 1), bar: cards(10, 31, 21, 2), pen: pen(2, 20, 18), home: home(18, 31, 18), bars: bars(18, 31, 7, 3, 8, 24), you: you(18, 31, 2), flag: flag(5, 3, 12, 16, 10, 2), replay: replay(6.4, 3, 140, -118, 5, 7.4) };
if (typeof module !== 'undefined') module.exports = M;
if (typeof require !== 'undefined' && require.main === module) console.log(M);
