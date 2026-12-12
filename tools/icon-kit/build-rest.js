// Style B for the rest of the SST and Maths chapters (12 Dec 2026, the owner: "nice, aur banao"). Writes svg/<id>.svg.
// Same rules as build-proto.js: a 960 grid, every side before every face, light from the top right, one blue part.
const L = require('./lib.js'), { rr, svg, OR, BL, f } = L, fs = require('fs');
let uid = 0;
const BAND = 'M-200 760L760 -200L880 -200L-200 880Z';
const sceneC = L.sceneC; let SN = 0;
function scene(pieces, D) { return sceneC(pieces, D, 'r' + (SN++) + '_'); }
function sceneOld(pieces, D) {
  let sides = '', faces = '';
  for (const p of pieces) {
    const id = 'r' + (uid++), d = p.D != null ? p.D : D;
    if (p.sw) {                                                  // a thick stroke (a bow, a ring): its side, then its face
      if (d) sides += `<path d="${p.path(-d)}" fill="none" stroke="${p.C.side}" stroke-width="${p.sw}" stroke-linecap="round"/>`;
      faces += `<path d="${p.path(0)}" fill="none" stroke="${p.C.face}" stroke-width="${p.sw}" stroke-linecap="round"/>` + (p.mark || '');
      continue;
    }
    if (d) sides += `<path d="${p.path(-d)}" fill="${p.C.side}"/><clipPath id="u${id}"><rect x="-99" y="-99" width="1200" height="${f(p.mid + 99)}"/></clipPath><path d="${p.path(-d)}" fill="${p.C.sideHi}" clip-path="url(#u${id})"/>`;
    faces += `<clipPath id="c${id}"><path d="${p.path(0)}"/></clipPath><path d="${p.path(0)}" fill="${p.C.face}"/><g clip-path="url(#c${id})">${p.rim || ''}<path d="${BAND}" fill="${p.C.hi}" opacity=".55"/></g>` + (p.mark || '');
  }
  return sides + faces;
}
const tile = (x, y, w, h, r, C, R = Math.round(Math.min(w, h) * 0.16)) => ({ C, mid: y + h / 2, path: dx => rr(x + dx, y, w, h, r),
  rim: `<path d="${rr(x, y, w, h, r)}" fill="${C.hi}"/><path d="${rr(x, y + R, w - R, h - R, Math.max(r - R / 2, 2))}" fill="${C.face}"/>` });
const circP = (cx, cy, r) => dx => `M${f(cx + dx - r)} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const disc = (cx, cy, r, C, D) => ({ C, D, mid: cy, path: circP(cx, cy, r),
  rim: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.hi}"/><circle cx="${f(cx - r * 0.12)}" cy="${f(cy + r * 0.12)}" r="${f(r * 0.9)}" fill="${C.face}"/>` });
const poly = (pts, C, D) => { const ys = pts.map(p => p[1]); return { C, D, mid: (Math.min(...ys) + Math.max(...ys)) / 2,
  path: dx => 'M' + pts.map(p => f(p[0] + dx) + ' ' + f(p[1])).join('L') + 'Z' }; };
const shape = (fn, mid, C, D) => ({ C, D, mid, path: fn });   // fn(dx) -> a path
const stroke = (fn, sw, C, D) => ({ C, D, sw, path: fn });
const txt = (x, y, s, t, c = '#FFFFFF') => `<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-weight="800" font-size="${s}" text-anchor="middle" fill="${c}">${t}</text>`;
const mark = m => ({ C: OR, D: 0, mid: 0, path: () => '', mark: m });
const out = {};
const W = '#FFFFFF';

/* ─────────────── MATHS ─────────────── */
// kuq Understanding quadrilaterals: a parallelogram, one corner (the angle asked about) a blue disc
{ const P = [poly([[300, 300], [800, 300], [660, 700], [160, 700]], OR, 30), disc(300, 300, 70, BL, 14)]; out.kuq = svg(scene(P, 30)); }
// kpg Practical geometry: a pair of compasses drawing an arc; the pencil leg blue, the arc a flat blue mark
{ const hx = 480, hy = 190, P = [];
  P.push(poly([[hx - 26, hy], [hx + 26, hy], [300, 760], [256, 760]], OR, 22));
  P.push(poly([[hx - 26, hy], [hx + 26, hy], [704, 760], [660, 760]], BL, 22));
  P.push(disc(hx, hy, 58, OR, 18));
  P.push(mark(`<path d="M278 800A402 402 0 0 0 682 800" fill="none" stroke="${BL.face}" stroke-width="22" stroke-linecap="round" stroke-dasharray="1 46"/>`));
  out.kpg = svg(scene(P, 22)); }
// kcu Cubes and cube roots: three cubes, two below and one on top (blue)
{ const T = 230, G = 16, P = [], x0 = 480 - T - G / 2 + 15, yb = 820;
  P.push(tile(x0, yb - T, T, T, 26, OR), tile(x0 + T + G, yb - T, T, T, 26, OR), tile(x0 + (T + G) / 2, yb - 2 * T - G, T, T, 26, BL));
  out.kcu = svg(scene(P, 34)); }
// kae Algebraic expressions and identities: (a + b)² as a square cut in four, b² blue
{ const a = 380, b = 200, G = 16, x0 = 480 - (a + b + G) / 2 + 15, y0 = 480 - (a + b + G) / 2, P = [];
  P.push(tile(x0, y0 + b + G, a, a, 24, OR), tile(x0 + a + G, y0 + b + G, b, a, 22, OR), tile(x0, y0, a, b, 22, OR), tile(x0 + a + G, y0, b, b, 22, BL));
  out.kae = svg(scene(P, 30)); }
// kvs Visualising solid shapes: a cylinder and a cube, the cone blue
{ const P = [], yb = 800;
  const cyl = (cx, rx, ry, top) => dx => `M${f(cx - rx + dx)} ${top}V${yb}A${rx} ${ry} 0 0 0 ${f(cx + rx + dx)} ${yb}V${top}A${rx} ${ry} 0 0 0 ${f(cx - rx + dx)} ${top}Z`;
  P.push(Object.assign(shape(cyl(250, 120, 40, 470), 640, OR, 26), { mark: `<ellipse cx="250" cy="470" rx="120" ry="40" fill="${OR.hi}"/>` }));
  P.push(tile(410, 560, 220, 240, 22, OR));
  P.push(poly([[790, 330], [910, 800], [670, 800]], BL, 26));
  out.kvs = svg(scene(P, 26)); }
// kep Exponents and powers: a big 2 with a small blue power
{ const P = [tile(170, 330, 440, 480, 40, OR), tile(640, 150, 230, 240, 30, BL)];
  P.push(mark(txt(390, 700, 380, '2') + txt(755, 340, 200, 'n')));
  out.kep = svg(scene(P, 34)); }
// kdi Direct and inverse proportions: three bars that grow in step, the line through their tops blue
{ const T = 150, G = 50, P = [], x0 = 190, yb = 800, hs = [180, 360, 540];
  hs.forEach((h, i) => P.push(tile(x0 + i * (T + G), yb - h, T, h, 20, OR)));
  P.push(mark(`<path d="M${x0 - 30} ${yb - 30}L${x0 + 2 * (T + G) + T + 40} ${yb - 590}" stroke="${BL.face}" stroke-width="28" stroke-linecap="round"/><circle cx="${x0 + 2 * (T + G) + T + 40}" cy="${yb - 590}" r="34" fill="${BL.face}"/>`));
  out.kdi = svg(scene(P, 28)); }
// kfa Factorisation: 12 splits into 3 and 4; the 4 blue
{ const P = [], c = [[480, 260, 140, OR, '12'], [290, 680, 130, OR, '3'], [690, 680, 130, BL, '4']];
  P.push(mark(`<path d="M430 360L330 570M530 360L640 570" stroke="#999999" stroke-width="26" stroke-linecap="round"/>`));
  c.forEach(([x, y, r, C]) => P.push(disc(x, y, r, C, 22)));
  P.push(mark(c.map(([x, y, r, C, t]) => txt(x, y + (t.length > 1 ? 52 : 60), t.length > 1 ? 150 : 170, t)).join('')));
  out.kfa = svg(scene(P, 22)); }
// kig Introduction to graphs: two axes and a line of points; the last point blue
{ const P = [];
  P.push(tile(170, 150, 44, 660, 22, OR), tile(170, 766, 640, 44, 22, OR));
  P.push(mark(`<path d="M260 690L760 230" stroke="#999999" stroke-width="20" stroke-linecap="round"/>`));
  [[300, 650], [470, 494]].forEach(([x, y]) => P.push(disc(x, y, 46, OR, 14)));
  P.push(disc(700, 285, 62, BL, 16));
  out.kig = svg(scene(P, 26)); }
// kpn Playing with numbers: digit tiles 2 7 5 and a blue 9 (their sum's test)
{ const T = 300, G = 30, x0 = 480 - T - G / 2 + 15, y0 = 480 - T - G / 2, P = [], d = ['2', '7', '5', '9'];
  d.forEach((t, i) => P.push(tile(x0 + (i % 2) * (T + G), y0 + Math.floor(i / 2) * (T + G), T, T, 34, i === 3 ? BL : OR)));
  P.push(mark(d.map((t, i) => txt(x0 + (i % 2) * (T + G) + T / 2, y0 + Math.floor(i / 2) * (T + G) + T / 2 + 70, 200, t)).join('')));
  out.kpn = svg(scene(P, 30)); }

/* ─────────────── SST: History ─────────────── */
// hte From trade to territory: a sailing ship; the flag blue
{ const P = [];
  P.push(tile(462, 160, 36, 520, 18, OR));
  P.push(poly([[520, 220], [760, 600], [520, 600]], OR, 18));
  P.push(poly([[440, 260], [440, 600], [240, 600]], OR, 18));
  P.push(poly([[498, 160], [640, 205], [498, 250]], BL, 14));
  P.push(poly([[130, 650], [850, 650], [740, 820], [240, 820]], OR, 28));
  out.hte = svg(scene(P, 22)); }
// hgr Ruling the countryside: field rows, an indigo plant (blue) growing in them
{ const P = [];
  [0, 1, 2].forEach(i => P.push(tile(150 + i * 30, 560 + i * 90, 660 - i * 60, 60, 30, OR)));
  P.push(tile(560, 300, 34, 300, 17, OR));
  P.push(Object.assign(shape(dx => `M${577 + dx} 420C${640 + dx} 330 ${760 + dx} 330 ${790 + dx} 300C${770 + dx} 420 ${670 + dx} 450 ${577 + dx} 420Z`, 380, BL, 14), {}));
  P.push(shape(dx => `M${577 + dx} 360C${520 + dx} 270 ${420 + dx} 270 ${380 + dx} 250C${410 + dx} 360 ${500 + dx} 390 ${577 + dx} 360Z`, 320, BL, 14));
  out.hgr = svg(scene(P, 24)); }
// htr Tribals, Dikus and the vision of a golden age: a bow and an arrow; the arrow blue
{ const P = [];
  P.push(stroke(dx => `M${330 + dx} 150Q${700 + dx} 480 ${330 + dx} 810`, 56, OR, 20));
  P.push(mark(`<path d="M330 150L330 810" stroke="#999999" stroke-width="12"/>`));
  P.push(poly([[230, 466], [700, 466], [700, 494], [230, 494]], BL, 12));
  P.push(poly([[690, 420], [820, 480], [690, 540]], BL, 16));
  P.push(poly([[230, 430], [300, 480], [230, 530], [180, 530], [240, 480], [180, 430]], BL, 12));
  out.htr = svg(scene(P, 20)); }
// hrv When people rebel, 1857: a sword; the blade blue
{ const P = [];
  P.push(poly([[300, 650], [720, 190], [770, 190], [770, 240], [330, 680]], BL, 20));
  P.push(poly([[200, 600], [260, 540], [420, 700], [360, 760]], OR, 22));
  P.push(poly([[290, 720], [330, 760], [210, 880], [170, 840]], OR, 22));
  out.hrv = svg(scene(P, 22)); }
// hed Civilising the native, educating the nation: an open book; the right page blue
{ const P = [poly([[480, 300], [480, 800], [160, 740], [160, 240]], OR, 0), poly([[480, 300], [800, 240], [800, 740], [480, 800]], BL, 0)];
  P.push(poly([[150, 760], [480, 820], [810, 760], [810, 800], [480, 860], [150, 800]], OR, 20));
  P.push(mark([360, 430, 500].map(y => `<path d="M220 ${y - 30}L420 ${y}" stroke="${OR.side}" stroke-width="18" stroke-linecap="round"/>`).join('') +
    [360, 430, 500].map(y => `<path d="M540 ${y}L740 ${y - 30}" stroke="${W}" stroke-width="18" stroke-linecap="round" opacity=".85"/>`).join('')));
  out.hed = svg(scene(P, 20)); }
// hwr Women, caste and reform: a lamp (diya); the flame blue
{ const P = [];
  P.push(shape(dx => `M${190 + dx} 560H${770 + dx}C${760 + dx} 720 ${620 + dx} 800 ${480 + dx} 800C${340 + dx} 800 ${200 + dx} 720 ${190 + dx} 560Z`, 680, OR, 30));
  P.push(poly([[720, 560], [860, 500], [800, 600]], OR, 20));
  P.push(shape(dx => `M${480 + dx} 180C${560 + dx} 300 ${600 + dx} 380 ${600 + dx} 440C${600 + dx} 510 ${545 + dx} 540 ${480 + dx} 540C${415 + dx} 540 ${360 + dx} 510 ${360 + dx} 440C${360 + dx} 380 ${400 + dx} 300 ${480 + dx} 180Z`, 380, BL, 18));
  out.hwr = svg(scene(P, 26)); }
// hna The making of the national movement: a spinning wheel (charkha); the wheel blue
{ const P = [], cx = 420, cy = 430, r = 250;
  P.push(tile(140, 770, 680, 50, 25, OR), tile(400, 470, 40, 320, 20, OR), tile(660, 600, 160, 120, 20, OR));
  P.push(stroke(dx => `M${cx - r + dx} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, 46, BL, 18));
  let sp = ''; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; sp += `<path d="M${cx} ${cy}L${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}" stroke="${BL.side}" stroke-width="16"/>`; }
  P.push(mark(sp + `<circle cx="${cx}" cy="${cy}" r="40" fill="${BL.side}"/>`));
  out.hna = svg(scene(P, 18)); }
// hai India after independence: a flag on its pole; the flag blue with the wheel in white
{ const P = [tile(220, 140, 44, 700, 22, OR), tile(150, 790, 200, 50, 25, OR), tile(270, 170, 520, 340, 26, BL)];
  P.push(mark(`<circle cx="530" cy="340" r="80" fill="none" stroke="${W}" stroke-width="18"/><circle cx="530" cy="340" r="18" fill="${W}"/>`));
  out.hai = svg(scene(P, 26)); }

/* ─────────────── SST: Geography ─────────────── */
// grs Resources: a stack of coins; the top coin blue
{ const P = [], cx = 480, rx = 240, ry = 70, h = 80;
  const coin = (y, C) => Object.assign(shape(dx => `M${cx - rx + dx} ${y}V${y + h}A${rx} ${ry} 0 0 0 ${cx + rx + dx} ${y + h}V${y}A${rx} ${ry} 0 0 0 ${cx - rx + dx} ${y}Z`, y + h / 2, C, 20),
    { mark: `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.hi}"/>` });
  [700, 610, 520, 430].forEach((y, i) => P.push(coin(y, i === 3 ? BL : OR)));
  out.grs = svg(scene(P, 20)); }
// gls Land, soil, water, natural vegetation and wildlife: layers of soil and a drop of water (blue)
{ const P = [];
  [[580, 120], [700, 110]].forEach(([y, h], i) => P.push(tile(130 + i * 20, y, 700 - i * 40, h, 30, OR)));
  P.push(shape(dx => `M${480 + dx} 150C${560 + dx} 270 ${620 + dx} 350 ${620 + dx} 410C${620 + dx} 490 ${560 + dx} 540 ${480 + dx} 540C${400 + dx} 540 ${340 + dx} 490 ${340 + dx} 410C${340 + dx} 350 ${400 + dx} 270 ${480 + dx} 150Z`, 360, BL, 22));
  out.gls = svg(scene(P, 26)); }
// gmp Mineral and power resources: a heap of ore with a gem (blue)
{ const P = [poly([[140, 800], [420, 360], [560, 480], [820, 800]], OR, 28)];
  P.push(poly([[600, 300], [700, 300], [760, 380], [650, 520], [540, 380]], BL, 18));
  out.gmp = svg(scene(P, 28)); }
// gag Agriculture: an ear of wheat on its stalk; the grains blue
{ const P = [tile(460, 360, 40, 460, 20, OR), tile(200, 780, 560, 50, 25, OR)];
  P.push(shape(dx => `M${480 + dx} 660C${400 + dx} 620 ${330 + dx} 600 ${270 + dx} 520C${360 + dx} 520 ${430 + dx} 570 ${480 + dx} 640Z`, 590, OR, 14));
  for (let k = 0; k < 4; k++) { const y = 200 + k * 70; P.push(disc(430, y + 30, 44, BL, 12), disc(530, y + 30, 44, BL, 12)); }
  P.push(disc(480, 160, 44, BL, 12));
  out.gag = svg(scene(P, 20)); }
// ghr Human resources: three people; the middle one blue
{ const P = [];
  [[250, OR, 0.85], [710, OR, 0.85], [480, BL, 1]].forEach(([x, C, s]) => {
    P.push(tile(x - 130 * s, 820 - 300 * s, 260 * s, 300 * s, 120 * s, C), disc(x, 820 - 300 * s - 110 * s, 90 * s, C, 18)); });
  out.ghr = svg(scene(P, 22)); }

/* ─────────────── SST: Civics ─────────────── */
// csc Understanding secularism: three arches side by side, the middle one blue (many faiths, one state)
{ const P = [], arch = (x, w, h, C) => shape(dx => `M${x + dx} 800V${800 - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w + dx} ${800 - h + w / 2}V800Z`, 800 - h / 2, C, 24);
  P.push(arch(130, 210, 380, OR), arch(620, 210, 380, OR), arch(370, 230, 520, BL));
  P.push(mark([[235, 230], [725, 230], [485, 250]].map(([x]) => `<path d="${rr(x - 45, 690, 90, 110, 44)}" fill="#00000033"/>`).join('')));
  out.csc = svg(scene(P, 24)); }
// cpa Parliament and the making of laws: a round house of columns; the dome blue
{ const P = [];
  P.push(tile(130, 520, 700, 280, 40, OR));
  P.push(shape(dx => `M${300 + dx} 520A${180} ${180} 0 0 1 ${660 + dx} 520Z`, 430, BL, 22));
  P.push(mark([0, 1, 2, 3, 4, 5].map(k => `<path d="${rr(185 + k * 105, 570, 44, 190, 20)}" fill="${OR.side}"/>`).join('')));
  out.cpa = svg(scene(P, 26)); }
// cju Judiciary: a gavel over its block; the gavel head blue
{ const P = [tile(220, 720, 520, 90, 30, OR), tile(440, 300, 60, 400, 30, OR), tile(270, 170, 420, 160, 50, BL)];
  out.cju = svg(scene(P, 26)); }
// cmg Understanding marginalisation: a close group, and one kept apart (blue)
{ const P = [];
  [[330, 360], [470, 330], [400, 480], [540, 470], [300, 520]].forEach(([x, y]) => P.push(disc(x, y, 80, OR, 16)));
  P.push(disc(730, 700, 90, BL, 18));
  out.cmg = svg(scene(P, 16)); }
// cpf Public facilities: a water tap; the drop blue
{ const P = [tile(140, 260, 440, 110, 40, OR), tile(470, 260, 110, 300, 40, OR), tile(320, 200, 160, 50, 25, OR)];
  P.push(shape(dx => `M${525 + dx} 620C${580 + dx} 700 ${620 + dx} 750 ${620 + dx} 790C${620 + dx} 845 ${578 + dx} 880 ${525 + dx} 880C${472 + dx} 880 ${430 + dx} 845 ${430 + dx} 790C${430 + dx} 750 ${470 + dx} 700 ${525 + dx} 620Z`, 760, BL, 18));
  out.cpf = svg(scene(P, 26)); }
// cls Law and social justice: the scales of justice; the beam's pivot and both pans blue
{ const P = [], bx = 480, by = 260;
  P.push(tile(bx - 26, by, 52, 540, 26, OR), tile(bx - 180, 790, 360, 56, 28, OR), tile(160, by - 18, 640, 36, 18, OR));
  for (const x of [230, 730]) {
    P.push(mark(`<path d="M${x} ${by}L${x - 90} 560M${x} ${by}L${x + 90} 560" stroke="#999999" stroke-width="10"/>`));
    P.push(shape(dx => `M${x - 120 + dx} 560H${x + 120 + dx}A120 70 0 0 1 ${x - 120 + dx} 560Z`, 590, BL, 18)); }
  P.push(disc(bx, by, 44, BL, 12));
  out.cls = svg(scene(P, 22)); }

for (const k in out) fs.writeFileSync(__dirname + '/svg/' + k + '.svg', out[k]);
console.log(Object.keys(out).length, 'drawn:', Object.keys(out).join(' '));
