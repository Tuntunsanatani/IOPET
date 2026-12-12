// Style B prototypes for the SST and Maths chapters (12 Dec 2026): kdh, kle, cco, gin. Writes svg/<id>.svg.
// Same rules as build-maths.js: a 960 grid, every side drawn before every face, light from the top right, one blue part.
const L = require('./lib.js'), { rr, svg, OR, BL, f } = L, fs = require('fs');
let uid = 0;
const BAND = 'M-200 760L760 -200L880 -200L-200 880Z';
const sceneC = L.sceneC; let SN = 0;
function scene(pieces, D) { return sceneC(pieces, D, 'p' + (SN++) + '_'); }
function sceneOld(pieces, D) {
  let sides = '', faces = '';
  for (const p of pieces) {
    const id = 'q' + (uid++), d = p.D != null ? p.D : D;
    if (d) sides += `<path d="${p.path(-d)}" fill="${p.C.side}"/><clipPath id="u${id}"><rect x="-99" y="-99" width="1200" height="${f(p.mid + 99)}"/></clipPath><path d="${p.path(-d)}" fill="${p.C.sideHi}" clip-path="url(#u${id})"/>`;
    faces += `<clipPath id="c${id}"><path d="${p.path(0)}"/></clipPath><path d="${p.path(0)}" fill="${p.C.face}"/><g clip-path="url(#c${id})">${p.rim || ''}<path d="${BAND}" fill="${p.C.hi}" opacity=".55"/></g>` + (p.mark || '');
  }
  return sides + faces;
}
const tile = (x, y, w, h, r, C, R = Math.round(Math.min(w, h) * 0.16)) => ({ C, mid: y + h / 2, path: dx => rr(x + dx, y, w, h, r),
  rim: `<path d="${rr(x, y, w, h, r)}" fill="${C.hi}"/><path d="${rr(x, y + R, w - R, h - R, Math.max(r - R / 2, 2))}" fill="${C.face}"/>` });
const circ = (cx, cy, r) => dx => `M${f(cx + dx - r)} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const out = {};
const mark = m => ({ C: OR, D: 0, mid: 0, path: () => '', mark: m });

// kdh Data handling (style C, 12 Dec 2026): five slim bars on axes over a pale grid, the tallest blue.
// No arrow: the rising bars with an arrow are the Series drawing (MAT se).
{ const T = 96, G = 44, D = 26, hs = [200, 330, 260, 440, 560], n = hs.length, W = n * T + (n - 1) * G, x0 = (960 - W) / 2 + 30, yb = 790, P = [];
  let grid = ''; for (let k = 1; k <= 4; k++) grid += `<rect x="${x0 - 20}" y="${yb - k * 140 - 8}" width="${W + 40}" height="16" rx="8" fill="${OR.hi}" opacity=".35"/>`;
  P.push(mark(grid));
  hs.forEach((h, i) => P.push(tile(x0 + i * (T + G), yb - h, T, h, 24, i === 4 ? BL : OR)));
  P.push(mark(`<path d="M${x0 - 50} 140V${yb + 40}H${x0 + W + 40}" fill="none" stroke="${OR.hi}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>`));
  out.kdh = svg(scene(P, D)); }

// kle Linear equations: a level balance; x (blue box) on the left pan = two weights on the right
{ const D = 24, P = [], bx = 480, by = 330, bw = 640, ph = 36, panW = 220, panY = 560;
  P.push(tile(bx - 30, by, 60, 470, 26, OR));                       // the post
  P.push(tile(bx - 170, 790, 340, 60, 26, OR));                      // the foot
  P.push(tile(bx - bw / 2, by - ph / 2, bw, ph, ph / 2, OR));         // the beam, level
  for (const s of [-1, 1]) { const cx = bx + s * (bw / 2 - panW / 2);
    P.push({ C: OR, D: 0, mid: 0, path: dx => `M${f(cx + dx - 6)} ${by}H${f(cx + dx + 6)}V${panY}H${f(cx + dx - 6)}Z` });   // the string (flat)
    P.push(tile(cx - panW / 2, panY, panW, 40, 20, OR)); }
  const lx = bx - (bw / 2 - panW / 2), rx = bx + (bw / 2 - panW / 2);
  P.push(tile(lx - 70, panY - 140, 140, 140, 20, BL));
  P.push({ C: BL, D: 0, mid: 0, path: () => '', mark: `<text x="${lx}" y="${panY - 42}" font-family="system-ui,sans-serif" font-weight="800" font-size="110" text-anchor="middle" fill="#FFFFFF">x</text>` });
  for (const k of [-1, 1]) P.push(tile(rx + k * 58 - 36, panY - 76, 72, 76, 14, OR));
  out.kle = svg(scene(P, D)); }

// cco The Indian Constitution: a closed book standing, the wheel (24 spokes as cuts, kept to 12 to read at 48 px) in blue on its cover
{ const D = 34, P = [], x = 250, y = 150, w = 460, h = 660;
  P.push(tile(x, y, w, h, 30, OR));
  const cx = x + w / 2, cy = y + h / 2, r = 150;
  let cuts = '';
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; cuts += `<line x1="${cx}" y1="${cy}" x2="${f(cx + (r - 30) * Math.cos(a))}" y2="${f(cy + (r - 30) * Math.sin(a))}" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round"/>`; }
  P.push({ C: BL, D: 14, mid: cy, path: circ(cx, cy, r), rim: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${BL.hi}"/><circle cx="${cx - 10}" cy="${cy + 10}" r="${r - 10}" fill="${BL.face}"/>`,
    mark: `<circle cx="${cx}" cy="${cy}" r="${r - 34}" fill="none" stroke="#FFFFFF" stroke-width="12"/>${cuts}<circle cx="${cx}" cy="${cy}" r="26" fill="#FFFFFF"/>` });
  out.cco = svg(scene(P, D)); }

// gin Industries: a factory with a saw-tooth roof and a chimney; the smoke in blue
{ const D = 28, P = [], x0 = 170, yb = 820, w = 620, hb = 230;
  const teeth = 3, tw = w / teeth, th = 110, top = yb - hb;
  const roof = dx => { let d = `M${f(x0 + dx)} ${yb}V${top}`; for (let k = 0; k < teeth; k++) d += `L${f(x0 + dx + (k + 1) * tw)} ${top - th}V${top}`; return d + `V${yb}Z`; };
  P.push(tile(x0 + w - 150, 300, 100, 400, 20, OR));                // the chimney, behind the hall
  let win = ''; for (let k = 0; k < 3; k++) win += `<path d="${rr(x0 + 60 + k * 190, yb - 150, 110, 96, 14)}" fill="${OR.side}"/>`;
  P.push({ C: OR, mid: top, path: roof, mark: win });
  const sm = [[x0 + w - 100, 240, 52], [x0 + w - 30, 170, 68], [x0 + w + 50, 90, 50]];
  sm.forEach(([cx, cy, r]) => P.push({ C: BL, D: 12, mid: cy, path: circ(cx, cy, r) }));
  out.gin = svg(scene(P, D)); }

for (const k in out) fs.writeFileSync(__dirname + '/svg/' + k + '.svg', out[k]);
