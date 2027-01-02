/* IOPET checks, run by .github/workflows/check.yml on every pull request and every push to main.
   Locally: npm install --no-save acorn playwright && npx playwright install chromium && node .github/scripts/check.js
   1. the app's code is ES5 (it must run on old phones);  2. index.html and sw.js carry the same version, and every file the
   service worker caches is in the repo;  3. the app opens and works in a real browser, dark and light: splash (with the name),
   Welcome, the sign-in page and its terms line, the exam choice and the first set, the four tabs, Home's button on two phones, a chapter, one question
   checked — with no script error on the way;
   2b. the design system keeps itself: tokens exist, and nothing new is written into a rule that should come from a token;
   2c. every question that becomes a game (3.33.0) gives, played right, its own right option;
   2d. what the owner has locked as FINAL (DESIGN.md §0) is still exactly as locked;
   2e. the marks of straight edges (the Course, the pencil, the flag) and the replay's arrow are drawn exactly as worked out in tools/icon-kit/settings/marks.js. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..', '..'), SHOTS = path.join(ROOT, 'ci-shots');
let failed = 0;
const ok = m => console.log('ok    ' + m), bad = m => { failed++; console.log('FAIL  ' + m); };

// 1. ES5
const acorn = require('acorn');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!scripts.length) bad('no <script> in index.html');
scripts.forEach((src, i) => { try { acorn.parse(src, { ecmaVersion: 5 }); ok('index.html script ' + (i + 1) + ' is ES5'); } catch (e) { bad('index.html script ' + (i + 1) + ' is not ES5: ' + e.message); } });
try { acorn.parse(sw, { ecmaVersion: 5 }); ok('sw.js is ES5'); } catch (e) { bad('sw.js is not ES5: ' + e.message); }

// 3.313.0 (the owner) a finished set's Next set and Start look as the Continue before them, in every course
if (html.includes('class="btn btn-neutral" data-act="again">Next set<') && html.includes(`class="btn btn-neutral" data-act="start" data-topic="' + nx.id + '">Start<`)) ok("a finished set's Next set and Start look as Continue"); else bad("a finished set's Next set or Start does not look as Continue (.btn-neutral)");

// 2. versions and cached files
const vApp = (html.match(/VERSION:\s*'([^']+)'/) || [])[1], vSw = (sw.match(/var VERSION = '([^']+)'/) || [])[1];
if (vApp && vApp === vSw) ok('version ' + vApp + ' in index.html and sw.js'); else bad('version: index.html ' + vApp + ', sw.js ' + vSw + ' (installed apps update only when sw.js changes)');
const cached = (((sw.match(/var FILES = \[([\s\S]*?)\];/) || [])[1] || '').match(/'[^']+'/g) || []).map(f => f.slice(1, -1)).filter(f => f !== './');
const missing = cached.filter(f => !fs.existsSync(path.join(ROOT, f)));
if (!cached.length) bad('sw.js: the FILES list was not found'); else if (missing.length) bad('sw.js caches files that are not in the repo: ' + missing.join(', ')); else ok(cached.length + ' files cached by sw.js are all in the repo');
try {
  const mf = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  const gone = (mf.icons || []).map(i => i.src).filter(s => !fs.existsSync(path.join(ROOT, s)));
  if (gone.length) bad('manifest icons missing: ' + gone.join(', ')); else ok('manifest.webmanifest is valid JSON, its icons exist');
} catch (e) { bad('manifest.webmanifest: ' + e.message); }

// 2c. PRACTICE AS A GAME (3.33.0, DESIGN.md §12.16): a question becomes a game by itself, so every one of them is played here once,
//   right: the order the cards end in, the word the letters make, the number typed must each BE the question's right option
//   (and no first order may be the answer already). A question written later that would make a wrong game fails here.
const KEYPADS = {};   // 3.317.0 one question for every kind of keypad the bank brings (figures, figures and a point, a word of n places from so many letters), for the browser below
(function games() {
  const vm = require('vm'), a = html.indexOf('var TOPICS = ['), b = html.indexOf('var BANK = {'), c = html.indexOf('\n};', b),
    g0 = html.indexOf('var GAME_NUM_CH'), g1 = html.indexOf('/* the tiles that changed place glide');
  if (a < 0 || b < 0 || c < 0 || g0 < 0 || g1 < 0) { bad('games: the bank or the game code was not found'); return; }
  const box = { has: (o, k) => Object.prototype.hasOwnProperty.call(o, k) };
  try { vm.runInNewContext(html.slice(a, c + 3) + '\n' + html.slice(g0, g1) + '\nthis.TOPICS = TOPICS; this.BANK = BANK;', box); }
  catch (e) { bad('games: the bank or the game code does not run: ' + e.message); return; }
  const n = { order: 0, spell: 0, num: 0 }, wrong = [];
  box.TOPICS.forEach(t => (box.BANK[t.id] || []).forEach(q => {
    const g = box.gameOf(q, t), it = { q: q };
    if (!g) return;
    n[g.t]++; box.gStart(it, t);
    if (g.t !== 'order') { const kind = g.t === 'num' ? 'figures' + (g.key ? ' and ' + g.key : '') : 'a word of ' + g.n + ' from ' + it.bank.length + ' letters'; KEYPADS[kind] = KEYPADS[kind] || { id: q.id, topic: t.id, it: JSON.stringify(Object.assign({}, it, { q: undefined })) }; }
    if (g.t === 'order' && it.at.join() === g.ans.join()) wrong.push(q.id + ' starts in its right order');
    if (g.t === 'num') it.typed = g.ans; else if (g.t === 'order') { it.at = g.ans.slice(); it.moved = true; } else box.gSolve(it);
    const r = box.gAnswer(it);
    if (r[0] !== q.a) wrong.push(q.id + ': played right, it gives option ' + r[0] + ' (' + r[1] + '), not ' + q.a);
  }));
  if (wrong.length) bad('games: ' + wrong.join('; ')); else ok('games: ' + n.order + ' order, ' + n.spell + ' spell, ' + n.num + ' number; each, played right, gives its right option');
})();

// 2d. FINAL — WHAT THE OWNER HAS LOCKED (DESIGN.md §0, CLAUDE.md). The owner tests a change and writes FINAL: from then on it is
//   never changed again, by any chat or person, unless the owner asks for exactly that change. Each entry below is checked on
//   every pull request; a rule written later that undoes it (even by accident) fails here. To change a FINAL thing, the owner
//   must ask for it: then change the app, this list and DESIGN.md §0 together, and say so in the pull request.
(function finals() {
  const css = ((html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim().replace(/^@[^{]*\{\s*/, ''), body: m[2].replace(/\s+/g, '') }));
  const rule = sel => rules.filter(r => r.sel === sel).map(r => r.body).join(';');
  const root = rule(':root'), light = rule('[data-theme="light"]');
  const BTN = /(^|[\s,>+~])[^,]*(\.btn|\.q-skip|\.au-go|\.sign-out|\.qr-go)(?![\w-])/;
  // the lamp's width in an icon file, as a part of the file's width (a PNG of 8 bits, RGBA, as a canvas writes it): from the first to the last light column
  const lampPart = f => {
    const b = fs.readFileSync(path.join(ROOT, f)), w = b.readUInt32BE(16), s = w * 4, z = []; let l = w, r = 0, up = Buffer.alloc(s);
    if (b[24] !== 8 || b[25] !== 6 || b[28]) return NaN;
    for (let p = 8; p < b.length; p += b.readUInt32BE(p) + 12) if (b.toString('latin1', p + 4, p + 8) === 'IDAT') z.push(b.subarray(p + 8, p + 8 + b.readUInt32BE(p)));
    const d = require('zlib').inflateSync(Buffer.concat(z));
    for (let y = 0, h = b.readUInt32BE(20); y < h; y++) {
      const t = d[y * (s + 1)], row = Buffer.from(d.subarray(y * (s + 1) + 1, (y + 1) * (s + 1)));
      for (let x = 0; x < s; x++) { const a = x > 3 ? row[x - 4] : 0, u = up[x], c = x > 3 ? up[x - 4] : 0, pa = Math.abs(u - c), pu = Math.abs(a - c), pc = Math.abs(a + u - 2 * c);
        row[x] += t === 1 ? a : t === 2 ? u : t === 3 ? (a + u) >> 1 : t === 4 ? (pa <= pu && pa <= pc ? a : pu <= pc ? u : c) : 0; }
      for (let x = 0; x < w; x++) if (row[x * 4] > 127 && row[x * 4 + 3] > 127) { l = Math.min(l, x); r = Math.max(r, x + 1); }
      up = row;
    }
    return (r - l) / w;
  };
  // 3.338.0 a sound drawn by the app: the hand that draws both (waveSnd) and its own table, as they were matched to the owner's recordings
  const soundSha = (a, z) => { const cut = (a, z) => { const i = html.indexOf(a); return i < 0 ? '' : html.slice(i, html.indexOf(z, i)); }; return require('crypto').createHash('sha256').update(cut('function waveSnd(', '/* 3.331.0 (the owner, 2 Jan 2027, on a recording of a Continue') + cut(a, z)).digest('hex'); };
  const FINAL = [
    { what: 'action buttons: the words 600, .01em between the letters, 16 px whatever the word\'s length (3.313.0, the owner\'s pick no. 4 beside Brilliant\'s Keep learning; 700 and .03em from 3.295.7)', since: '3.33.1, 3.295.7, 3.313.0', status: 'FINAL, the owner, 18 Nov 2026; weight, spacing and the one size changed at the owner\'s request, 24 Dec 2026; tried on the phone and locked as in 3.313.0, the owner, 25 Dec 2026',
      test: () => {
        const e = [];
        if (!/(^|;)--fw-btn:600(;|$)/.test(root) || !/(^|;)--ls-btn:\.01em(;|$)/.test(root)) e.push(':root must hold --fw-btn:600 and --ls-btn:.01em');
        if (/--fw-btn|--ls-btn/.test(light)) e.push('the light look must not redefine --fw-btn / --ls-btn');
        for (const sel of ['.btn', '.btn-sec,.btn-line,.q-skip', '.au-go', '.sign-out'])
          if (!rule(sel).includes('font-weight:var(--fw-btn);letter-spacing:var(--ls-btn)')) e.push(sel + ' must use font-weight:var(--fw-btn);letter-spacing:var(--ls-btn)');
        for (const r of rules) if (BTN.test(r.sel)) {
          for (const m of r.body.matchAll(/(?:^|;)font-weight:([^;]+)/g)) if (m[1] !== 'var(--fw-btn)') e.push(r.sel + ' sets font-weight:' + m[1]);
          for (const m of r.body.matchAll(/(?:^|;)letter-spacing:([^;]+)/g)) if (m[1] !== 'var(--ls-btn)') e.push(r.sel + ' sets letter-spacing:' + m[1]);
        }
        // one size for every button's word (DESIGN.md §5): no kind of button has its own, and none is cut with "…"
        const KIND = /\.(btn(-(primary|neutral|sec|line|danger|check|cta))?|q-skip|trm-skip|au-go|au-g|au-e|sign-out|qr-go|sh-btn|sh-b|pay-btn|ln-go|end-go|tr-check)(?![\w-])/;
        if (!html.includes('\n.btn,.au-go,.sign-out{font-size:var(--fs-in)}') || !/(^|;)--fs-in:16px(;|$)/.test(root)) e.push('.btn,.au-go,.sign-out must be font-size:var(--fs-in), 16 px');
        for (const r of rules) if (KIND.test(r.sel)) { const m = r.body.match(/(?:^|;)font(?:-size)?:([^;]+)/); if (m && m[1] !== 'var(--fs-in)') e.push(r.sel + ' sets its own text size: ' + m[1]); if (/text-overflow:|white-space:nowrap/.test(r.body)) e.push(r.sel + ' cuts its words'); }
        return e;
      } },
    { what: 'Skip: its word the ink at 75 % (--ink-skip), so it never calls louder than Check', since: '3.33.1, 75 % in 3.33.3', status: 'FINAL, the owner, 18 Nov 2026; greys with a pressed Check (3.263.0), the owner, 15 Dec 2026',
      test: () => {
        const e = [];
        if (!/(^|;)--ink-skip:rgba\(242,242,242,\.75\)(;|$)/.test(root)) e.push(':root must hold --ink-skip:rgba(242,242,242,.75)');
        if (!/(^|;)--ink-skip:rgba\(20,20,20,\.75\)(;|$)/.test(light)) e.push('the light look must hold --ink-skip:rgba(20,20,20,.75)');
        if (!/(^|;)color:var\(--ink-skip\)(;|$)/.test(rule('.q-skip'))) e.push('.q-skip must be color:var(--ink-skip)');
        if (!/(^|;)color:var\(--ink-skip\)(;|$)/.test(rule('.qz .q-dock .q-skip'))) e.push('.qz .q-dock .q-skip must be color:var(--ink-skip)');
        for (const r of rules) if (/\.q-skip(?![\w-])/.test(r.sel) && !/:not\(\.q-skip\)/.test(r.sel) && !/^\.qz \.q-dock \.q-ghost \.q-skip,\.qz \.q-dock\.off /.test(r.sel)) {   // 3.263.0 (the owner): Check pressed, Skip steps back grey with it
          for (const m of r.body.matchAll(/(?:^|;)color:([^;]+)/g)) if (m[1] !== 'var(--ink-skip)') e.push(r.sel + ' sets color:' + m[1]);
          if (/-webkit-text-fill-color:/.test(r.body)) e.push(r.sel + ' sets -webkit-text-fill-color');
        }
        return e;
      } },
    { what: 'action buttons: a flat one\'s words at 88 % of their colour (--btn-ink), Skip apart; whole on a button that stands on an edge, black on a light face, white on a dark or a green one', since: '3.33.3, 3.313.0', status: 'FINAL, the owner, 18 Nov 2026; whole on an edge at the owner\'s request (his pick no. 4), 24 Dec 2026; tried on the phone and locked as in 3.313.0, the owner, 25 Dec 2026',
      test: () => {
        const e = [], SEL = '.btn:not([disabled]):not(.q-skip),.au-go:not(.off),.sign-out';
        if (!/(^|;)--btn-ink:88%(;|$)/.test(root)) e.push(':root must hold --btn-ink:88%');
        if (/--btn-ink/.test(light)) e.push('the light look must not redefine --btn-ink');
        if (!rule(SEL).includes('-webkit-text-fill-color:color-mix(insrgb,currentColorvar(--btn-ink),transparent)')) e.push(SEL + ' must set -webkit-text-fill-color:color-mix(in srgb,currentColor var(--btn-ink),transparent)');
        for (const r of rules) if (r.sel !== SEL && BTN.test(r.sel) && /-webkit-text-fill-color:/.test(r.body)) e.push(r.sel + ' sets -webkit-text-fill-color');
        const EDGED = '.btn-primary,.btn-neutral,.qr-go.ok,.qr-go.plain,.tr-check,.au-go,.sh-b.on,.trm-skip';
        for (const r of rules) if (/--btn-ink:/.test(r.body) && r.sel !== ':root' && (r.sel !== EDGED || r.body !== '--btn-ink:100%')) e.push(r.sel + ' sets --btn-ink');
        if (rule(EDGED) !== '--btn-ink:100%') e.push(EDGED + ' must be --btn-ink:100%');
        for (const [name, part, want] of [['dark', root, ['--neutral:#E5E5E5', '--on-neutral:#000000', '--neutral-lip:#B3B3B3', '--on-cta:#000000', '--shadow-cta:04px0#CC6A0C', '--purple-dark:#CC6A0C']], ['light', light, ['--neutral:#363636', '--on-neutral:#FFFFFF', '--neutral-lip:#000000', '--on-cta:#000000', '--shadow-cta:04px0#CC6A0C', '--purple-dark:#CC6A0C']]])
          for (const w of want) if (!(';' + part + ';').includes(';' + w + ';')) e.push('the ' + name + ' look must hold ' + w);
        return e;
      } }
    ,{ what: 'the set\'s dots in practice: one dot a question (right green growing in, wrong or skipped dark grey at once, the open one in a faint thin ring, the rest faint; an answered dot opens its question; a long set scrolls)', since: '3.34.0, 3.34.2, 3.51.0', status: 'FINAL, the owner, 18 Nov 2026; ring, tap and scroll changed at the owner\'s request 25 Nov 2026',
      test: () => {
        const e = [], has = (sel, decl) => { if (!rule(sel).includes(decl.replace(/\s+/g, ''))) e.push(sel + ' must hold ' + decl); };
        has('.q-dots', 'display:flex;align-items:center;justify-content:center;gap:var(--qg);height:44px;min-width:0');
        has('.q-dots .qd', 'position:relative;flex:none;display:block;width:var(--qd);height:var(--qd);border-radius:50%;background:var(--fill)');
        has('.q-dots .qd.cur', 'background:var(--line-2)');
        has('.q-dots .qd.ok', 'background:var(--win)');
        has('.q-dots .qd.miss', 'background:var(--ink3)');
        has('.q-dots .qd.at', 'box-shadow:0 0 0 var(--qr) var(--bg),0 0 0 var(--qs) var(--dot-ring)');
        if (!/(^|;)--dot-ring:rgba\(255,255,255,\.05\)(;|$)/.test(root) || !/(^|;)--dot-ring:rgba\(20,20,20,\.04\)(;|$)/.test(light)) e.push('--dot-ring must be rgba(255,255,255,.05) (dark) and rgba(20,20,20,.04) (light)');
        has('.q-dots.scroll', 'justify-content:flex-start;padding:0 12px;overflow-x:auto');
        has('.q-dots .qd.ok-in::after', 'animation:qd-fill var(--t-dot) var(--ease-dot) var(--q-ans) backwards,qd-show var(--t-dot-in) linear var(--q-ans) backwards');
        has('.qz .q-header', 'display:grid;grid-template-columns:44px minmax(0,1fr) 44px;column-gap:8px;align-items:center');
        if (!/(^|;)--t-dot:460ms(;|$)/.test(root) || !/(^|;)--t-dot-in:90ms(;|$)/.test(root) || !/(^|;)--ease-dot:cubic-bezier\(\.2,1\.55,\.36,1\)(;|$)/.test(root)) e.push(':root must hold --t-dot:460ms, --t-dot-in:90ms, --ease-dot:cubic-bezier(.2,1.55,.36,1)');
        for (const r of rules) if (/\.qd\.miss|\.qd\.cur(?![\w-])/.test(r.sel) && /animation/.test(r.body)) e.push(r.sel + ' moves: a wrong, skipped or waiting dot must not');
        const js = scripts.join('\n');
        for (const line of ["qDots(fresh) + '<span class=\"q-hd-sp\" aria-hidden=\"true\"></span></div>'",
                            "var c = it.pick === null ? (k === S.i ? 'cur' : '') : it.pick === it.q.a ? 'ok' : 'miss';",
                            "if (it.pick !== null || k === S.i) h += '<button type=\"button\" class=\"qd-b\" data-act=\"q-peek\" data-i=\"' + k + '\"",
                            "--qs:' + (g > 4 ? 4.75 : 1.75) + 'px",
                            "d = Math.min(12, Math.floor((room - (n - 1) * g) / n));",
                            /* 3.247.0 (the owner): the answers in one place in every question; no grip dots on an ordering tile */
                            "function qFit(sc) {", "  qFit(sc);\n"])
          if (!js.includes(line)) e.push('the app must keep: ' + line);
        if (!html.includes('.btn:not([disabled]):active,.btn.prs{transition-duration:var(--t-press-dn)}')) e.push('a button must go fully down on every tap (3.251.0)');
        for (const l of ['var PRESS_DN = 90, PRESS_WAIT = 0', "elPhone.addEventListener('click', pressClick, true);", "ev.target.closest('.btn') : null;   // every pressed button", '.qz .q-dock .btn-check:not([disabled]):active,.qz .q-dock .btn-check.prs{', '.btn-primary:active,.btn-primary.prs{']) if (!html.includes(l)) e.push('a light tap must press the button fully first (3.251.0, the owner): ' + l);
        if (html.includes('PRESS_MIN')) e.push('a light tap must work as a press (3.250.0, the owner)');
        if (!html.includes('.qz .opts.grid:not(.short) .opt-btn{min-height:128px}')) e.push('a drawn option must stay 128 px tall (3.247.0)');
        if (js.includes("li('grip', 20, 'gm-grip')")) e.push('an ordering tile must not show grip dots again (3.247.0, the owner)');
        if (!html.includes('.qz.fp .opts.grid .opt-btn{min-height:96px;height:96px;padding:0}') || !js.includes('var FP_K = 2;')) e.push('a piece question keeps its 96 px tile and 2 px a unit (3.258.0, the owner, B)');
        if (/class="q-counter/.test(js.slice(js.indexOf('SCREENS.practice = function'), js.indexOf('function qStage(')))) e.push('the practice bar must not show a count again');
        return e;
      } },
    { what: 'the practice X: the Back arrow\'s twin (its line, its square ends, its height: 12.5 px, as small as Brilliant\'s), in --ink, its round of glass only under the finger (row 69), on the dots\' line, 12 px further left', since: '3.34.2, 3.51.0, 3.307.1, 3.334.0', status: 'FINAL, the owner, 18 Nov 2026; size and line changed at the owner\'s request 25 Nov and 24 Dec 2026, its patch and colour 2 Jan 2027',
      test: () => {
        const e = [];
        if (!rule('.qz .q-header .icon-btn').includes('position:relative;top:0;left:-12px')) e.push('.qz .q-header .icon-btn must be position:relative;top:0;left:-12px');
        if (rule('.icon-btn[data-act=back] .li,.icon-btn[data-act=quit] .li,.tr-x .li') !== 'width:30px;height:30px') e.push('the X and the Back must be drawn 30 px, by one rule (.icon-btn[data-act=back] .li,.icon-btn[data-act=quit] .li,.tr-x .li; 3.307.1)');
        const G = '<g stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter">', js = scripts.join('\n');
        if (!js.includes("close: '" + G + '<path d="M16.29 7.71L12 12L16.29 16.29"/><path d="M7.71 7.71L12 12"/><path d="M7.71 16.29L12 12"/></g>\'')) e.push('the X must be drawn of the arrow\'s own arms (LI_PATHS.close, 3.307.1)');
        if (!js.includes("arrow: '" + G + '<path d="M11 7.71L6.71 12L11 16.29"/><path d="M6.71 12H18.7"/></g>\'')) e.push('the Back must be drawn as in 3.305.3 (LI_PATHS.arrow)');
        return e;
      } },
    { what: 'the question\'s words at 450 (--fw-q), its Hindi in Tiro Devanagari Hindi (tiro-hi, one weight; 3.145.0, the owner, 6 Dec 2026)', since: '3.38.3', status: 'FINAL, the owner, 19 Nov 2026; Tiro Devanagari Hindi (3.145.0) FINAL, the owner, 6 Dec 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
        if (!/(^|;)--fw-q:450(;|$)/.test(root)) e.push(':root must hold --fw-q:450');
        if (/--fw-q/.test(light)) e.push('the light look must not redefine --fw-q');
        if (!rule('.q-text').includes('font-size:var(--fs-xl);font-weight:var(--fw-q);line-height:1.6')) e.push('.q-text must be font-size:var(--fs-xl);font-weight:var(--fw-q);line-height:1.6');
        if (!rule('.rv-q').includes('font-weight:var(--fw-q)')) e.push('.rv-q must be font-weight:var(--fw-q)');
        for (const r of rules) for (const part of r.sel.split(',')) if (/\.(q-text|rv-q)$/.test(part.trim()))
          for (const m of r.body.matchAll(/(?:^|;)font-weight:([^;]+)/g)) if (m[1] !== 'var(--fw-q)') e.push(r.sel + ' sets font-weight:' + m[1]);
        if (!/@font-face\{font-family:'IOPET Sans';font-style:normal;font-weight:450;font-display:swap;src:url\(tiro-hi\.woff2\) format\('woff2'\);unicode-range:U\+0900-097F/.test(html)) e.push('the @font-face for weight 450 (tiro-hi.woff2, the Devanagari range) must stay');
        if (!/@font-face\{font-family:'IOPET Sans';font-style:normal;font-weight:450;font-display:swap;src:url\(figtree-500\.woff2\) format\('woff2'\);unicode-range:U\+0000-00FF/.test(html)) e.push('the English face must also be given at 450 (figtree-500.woff2, 3.159.0): without it the English, numbers and spaces of a question are drawn in the phone\'s own font');
        const wts = f => [...html.matchAll(/@font-face\{font-family:'IOPET Sans';[^}]*?font-weight:([^;]+);[^}]*?src:url\(([a-z]+)-/g)].filter(m => m[2] === f).map(m => m[1]).sort().join(',');
        if (wts('figtree') !== wts('tiro')) e.push('every weight must have both an English and a Hindi face (English: ' + wts('figtree') + '; Hindi: ' + wts('tiro') + ')');
        if (!fs.existsSync(path.join(ROOT, 'tiro-hi.woff2'))) e.push('tiro-hi.woff2 must be in the repo');
        if (!sw.includes("'tiro-hi.woff2'")) e.push('sw.js must cache tiro-hi.woff2');
        if (!js.includes("['400', '450', '600', '700'].forEach(function (w) { document.fonts.load(")) e.push('the splash must wait for the 450 face with the others');
        return e;
      } },
    { what: 'the right option\'s mark, as Brilliant\'s: the disc in the right border\'s green, its tick black (dark) or white (light), the tick at once and the disc fading in', since: '3.41.0, 3.42.0; colours and entrance 3.55.0', status: 'FINAL, the owner, 20 Nov 2026; colours and entrance changed at the owner\'s request 26 Nov 2026',
      test: () => {
        const e = [];
        if (rule('.qz .opt-btn.correct .opt-mk') !== 'background:var(--right-opt);color:var(--bg)') e.push('.qz .opt-btn.correct .opt-mk must be exactly background:var(--right-opt);color:var(--bg) (the green of the right option\'s border)');
        if (!/(^|;)--bg:#141414(;|$)/.test(root) || !/(^|;)--bg:#FFFFFF(;|$)/.test(light)) e.push('--bg must be #141414 (dark; 3.324.0, the owner, 31 Dec 2026: Brilliant\'s; one ground in the whole app) and #FFFFFF (light): the tick is black on the dark look, white on the light');
        if (!rule('.qz .opt-mk').includes('width:19px;height:19px;border-radius:50%')) e.push('.qz .opt-mk must stay a 19 px circle (3.144.0, the owner)');
        if (!rule('.qz .opt-mk .li').includes('width:14px;height:14px;stroke-width:3.2')) e.push('.qz .opt-mk .li must stay 14 px, stroke 3.2');
        if (!rule('.qz .opt-btn.ok-in .opt-mk,.qz .opt-btn.ok-show .opt-mk,.qz .opt-btn.shake .opt-mk,.qz .opt-btn.fade .opt-mk').includes('animation:q-mk-invar(--t-fade)var(--ease-std)var(--q-mark)backwards')) e.push('the marks must come in by q-mk-in (--t-fade, --ease-std, after --q-mark)');
        if (!html.includes('.qz .opt-btn.ok-in .opt-mk path{stroke-dasharray:23;animation:q-tick var(--t-tick) linear calc(var(--q-mark) + var(--t-fade)) both}@keyframes q-tick{from{stroke-dashoffset:23}to{stroke-dashoffset:0}}')) e.push('the chosen right option\'s tick writes itself once its disc is in (3.260.0, the owner)');
        if (/SND_DATA = \{ ok:/.test(html) || !html.includes("else if (kind === 'shown') {") || !html.includes("else if (kind === 'ok') playOk();") || !html.includes('var OK_MS = 600, OK_LOUD = 3.2, OK_SND = null, OK_WAVES = [') || !html.includes('  ok: 10,')) e.push('the right sound is the one of the owner\'s recording, a knock and four pairs of notes that rise (3.338.0, the owner), with one light touch, an answer shown by itself rings A; the old dham-dham stays gone (3.262.0, the owner)');
        if (!html.includes('var CHECK_OK_WAIT = 0;') || !html.includes('var TR_SHOW_WAIT = 700;') || !html.includes('var GAME_FIX_MS = 980;')) e.push('a right Check rests no longer than a wrong one (3.282.1, the owner), and the answer shows 700 ms after a second miss (3.260.0, the owner)');
        if (!html.includes("else if (kind === 'key') playKey();") || !html.includes("ACTIONS.gk = function (el) { sfx('key');") || !html.includes('.gm-ans .gm-slot>.gm-tile.try{box-shadow:inset 0 0 0 2px var(--gold-fill)}')) e.push('a keypad key and letter: its tock, and a word\'s places speak as a number\'s box (3.263.3, the owner)');
        if (!html.includes('.qz .q-dock .q-ghost .q-skip,.qz .q-dock.off .q-skip,.qz .q-dock.off .btn-check{background:var(--off);color:var(--ink-off)') || !html.includes('function qDockOff()') || !html.includes('if (!S || S.done || S.chkWait) return;   // 3.263.0')) e.push('Check pressed: Skip steps back with it, grey and out of reach (3.263.0, the owner)');
        if (!html.includes("if (t.closest('.gm-fit .gf-pc')) return;") || !html.includes('function tswMove(ev) {')) e.push('a swipe turns a Training level, as a set\'s question (3.260.0, the owner)');
        if (!/@keyframes q-mk-in\{from\{background-color:transparent\}\}/.test(html)) e.push('@keyframes q-mk-in must be from{background-color:transparent}: the tick at once, the disc fading in, nothing growing');
        for (const r of rules) if (r.sel !== '.qz .opt-btn.correct .opt-mk' && /\.correct[^,]*\.opt-mk/.test(r.sel) && /(^|;)(color|background)[:-]/.test(r.body)) e.push(r.sel + ' must not repaint the right option\'s mark');
        return e;
      } }
,
    { what: 'the right answer\'s green: Brilliant\'s green one step brighter, on the sheet, Continue, the right option (its border, words and mark in one green) and a game\'s right answer', since: '3.42.0; the right option 3.56.0', status: 'FINAL, the owner, 20 Nov 2026; the right option changed at the owner\'s request 26 Nov 2026; its inside darker at night (--right-opt-bg) at the owner\'s request 28 Nov 2026; Continue\'s edge at night one soft step (--right-lip) with the owner\'s pick no. 4, 24 Dec 2026',
      test: () => {
        const e = [];
        const want = { root: { '--right': '#2FEB64', '--right-lip': '#25B84E', '--right-sheet': '#0E4520', '--right-opt-bg': '#0A2914', '--right-ink': '#6CF294', '--on-right': '#FFFFFF' },
                       light: { '--right': '#2DE060', '--right-lip': '#18B348', '--right-sheet': '#CFF8DB', '--right-opt-bg': '#EFFCF3', '--right-ink': '#0E7C3A' } };
        for (const [k, v] of Object.entries(want.root)) if (!new RegExp('(^|;)' + k + ':' + v + '(;|$)').test(root)) e.push(':root must hold ' + k + ':' + v);
        for (const [k, v] of Object.entries(want.light)) if (!new RegExp('(^|;)' + k + ':' + v + '(;|$)').test(light)) e.push('the light look must hold ' + k + ':' + v);
        const has = (sel, body) => { if (rule(sel) !== body) e.push(sel + ' must be exactly ' + body); };
        has('.qz .q-result.ok', 'background:var(--right-sheet)');
        has('.qz .qr-go.ok', 'background:var(--right);color:var(--on-right);box-shadow:04px0var(--right-lip)');
        has('.qz .qr-go.ok:active', 'box-shadow:000var(--right-lip)');   /* 3.253.0 (the owner) fully down on its edge */
        has('.qz .opt-btn.correct', 'border-color:var(--right-opt);background:var(--right-opt-bg);box-shadow:none;opacity:1;color:var(--right-opt-ink)');
        if (!/(^|;)--right-opt-ink:var\(--right\)(;|$)/.test(root) || !/(^|;)--right-opt-ink:var\(--right-lip\)(;|$)/.test(light)) e.push('the right option\'s words: --right on the dark look, --right-lip on the light (3.155.1)');
        if (!/(^|;)--right-opt:var\(--right\)(;|$)/.test(root) || !/(^|;)--right-opt:var\(--right\)(;|$)/.test(light)) e.push('--right-opt must be var(--right) on the dark look and var(--right-lip) on the light (the right option\'s border, words and mark in one green)');
        has('.gm .ok', 'border-color:var(--right);background:var(--right-opt-bg);box-shadow:none');
        if (!rule('.qz .fb-xp').includes('color:var(--right-ink)')) e.push('.qz .fb-xp must be color:var(--right-ink)');
        return e;
      } },
    { what: 'the full paper in the quiz\'s look: the question and options as in a set; one dot a question in a row that scrolls and opens any question; the quiet time whose figures turn over; Submit (3.224.0, the owner) and Next; the Submit sheet', since: '3.50.0', status: 'FINAL, the owner, 25 Nov 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), has = (sel, decl) => { if (!rule(sel).includes(decl.replace(/\s+/g, ''))) e.push(sel + ' must hold ' + decl); };
        has('.p-dots', 'order:-2;display:flex;margin-top:4px;padding:0 12px;overflow-x:auto;overflow-y:hidden');
        has('.pd', 'flex:none;display:flex;align-items:center;justify-content:center;width:24px;height:var(--tap);background:none');
        has('.pd i', 'display:block;width:12px;height:12px;border-radius:50%;background:var(--fill)');
        has('.pd.on i', 'background:var(--primary)');
        has('.pd.at i', 'background:var(--line-2);box-shadow:0 0 0 3px var(--bg),0 0 0 4.75px var(--dot-ring)');
        has('.pd.at.on i', 'background:var(--primary)');
        has('.p-timer', 'display:inline-flex;align-items:center;height:36px;font-family:var(--font-display);font-size:var(--fs-xl);font-weight:700;line-height:1;color:var(--ink);opacity:.65;letter-spacing:var(--ls-xl);font-variant-numeric:tabular-nums');
        if (/background|border-radius|padding/.test(rule('.p-timer'))) e.push('.p-timer must have no capsule (no background, corners or padding)');
        has('.qz.paper .p-timer', 'position:relative;top:-6px');
        has('.tm-d i.out', 'animation:tm-out var(--t-pop) var(--ease-std) forwards');
        has('.tm-d i.in', 'animation:tm-in var(--t-pop) var(--ease-pop)');
        has('.qz .q-result.p-end', 'background:var(--miss-sheet)');
        for (const line of ["'<div class=\"page bg-practice practice qz paper\">",
                            "'<div class=\"q-dock\"><button type=\"button\" class=\"btn q-skip p-sub\" data-act=\"p-end\">Submit</button>'",
                            "'<button type=\"button\" class=\"btn btn-primary btn-check' + (S.ckRise && chosen ? ' rise' : '') + '\" data-act=\"p-next\"' + (chosen ? '' : ' disabled') + '>Next</button></div>'",
                            "'<button type=\"button\" class=\"btn qr-go plain\" data-act=\"p-submit-yes\">Submit</button></div></div>'",
                            "(miss ? miss + ' not answered' : 'All ' + n + ' answered')",
                            "if (S.i < S.items.length - 1 && !S.pSeen) { paperMove(S.i + 1); return; }",
                            "'<i class=\"out\" aria-hidden=\"true\">' + was.charAt(k) + '</i><i class=\"in\">' + t.charAt(k) + '</i>'"])
          if (!js.includes(line)) e.push('the app must keep: ' + line);
        const ph = js.slice(js.indexOf('function paperHtml()'), js.indexOf('function paperDots()'));
        if (/opt-key|q-progress|q-card|p-count|Previous/.test(ph)) e.push('the paper must not bring back the (1)-(4) keys, the bar, the card, the count or Previous');
        return e;
      } },
    { what: 'a set\'s Skip and Check pinned at the bottom while the page scrolls, with no panel: only the two buttons take room', since: '3.54.0', status: 'FINAL, the owner, 26 Nov 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), has = (sel, decl) => { if (!rule(sel).includes(decl)) e.push(sel + ' must hold ' + decl); };
        has('.qz>.q-dock', 'position:sticky;bottom:0');
        has('.qz>.q-dock:not(.res)', 'background:transparent;pointer-events:none');
        has('.qz>.q-dock:not(.res) .btn', 'pointer-events:auto');
        has('.qz.paper>.q-dock:not(.res)', 'position:static');
        for (const r of rules) for (const part of r.sel.split(',')) {
          const s = part.trim();
          if (!/^\.qz(:not\([^)]*\))?>\.q-dock(:not\(\.res\))?$/.test(s)) continue;
          const pos = (r.body.match(/(?:^|;)position:([^;]+)/) || [])[1];
          if (pos && pos !== 'sticky') e.push(s + ' sets position:' + pos + ' (only a paper\'s row stands in the flow)');
          const bg = (r.body.match(/(?:^|;)background(?:-color)?:([^;]+)/) || [])[1];
          if (/:not\(\.res\)$/.test(s) && bg && bg !== 'transparent') e.push(s + ' sets background:' + bg + ' (no panel behind Skip and Check)');
        }
        if (!js.includes("window.getComputedStyle(b).position === 'sticky') return;")) e.push('choosing must not scroll the page while the row is pinned (showCheck)');
        return e;
      } },
    { what: 'an option answers in colour only, as Brilliant\'s: chosen in Check\'s charcoal (border and words, 3.168.0), right in one green, wrong faded with its cross merged into its border; nothing swells, springs, sparkles or shakes', since: '3.56.0, 3.57.0; the cross\'s colour 3.59.0', status: 'FINAL, the owner, 26 Nov 2026; the cross\'s colour changed at the owner\'s request 26 Nov 2026; the chosen border thinner (1.5 px) at the owner\'s request 27 Nov 2026; the chosen border 1 px with the words still (3.167.0) FINAL (9 Dec 2026); a drawn option\'s lines in its colour (3.81.0) FINAL 28 Nov 2026; Continue\'s shadow on the chosen, the right and the last (fully) wrong pick, not on a try-again miss (3.192.0 to 3.194.0, FINAL, the owner, 11 Dec 2026; which wrong pick goes without it corrected at the owner\'s request, 3.205.0, 12 Dec 2026)',
      test: () => {
        const e = [], js = scripts.join('\n'), has = (sel, body) => { if (rule(sel) !== body) e.push(sel + ' must be exactly ' + body); };
        has('.qz .opt-btn.sel', 'border-color:var(--neutral);background:var(--off);box-shadow:none;color:var(--neutral)');   // 3.168.0 (the owner): Check's charcoal, not the flame
        has('.qz .opt-btn:active', 'transform:none');
        has('.qz .opt-btn.sel-in', 'animation:q-selvar(--t-state)var(--ease-swift)');
        has('.qz .opts .opt-btn,.qz .opts .opt-btn.sel,.gm .gm-field,.gm .gm-field.has', 'border-width:0');   // 3.169.0 (the owner): the line is drawn inside, --bw-opt in every state
        has('.qz .opts .opt-btn.sel,.gm .gm-field.has', 'box-shadow:inset000var(--bw-opt)var(--neutral),var(--opt-shade);text-shadow:var(--word-shadow)');   // 3.192.0 (the owner): Continue's shadow on the chosen line, inside and out, and on its words
  has('.gm .gm-card,.gm .gm-tile,.gm .gm-key', 'border-width:0');
  has('.gm .gm-tile,.gm .gm-key', 'box-shadow:02px0var(--edge),inset000var(--bw-opt)var(--edge)');
  has('.gm .gm-card.sel,.gm .gm-card.drag,.gm .gm-card.drop', 'background:var(--off);box-shadow:inset000var(--bw-opt)var(--neutral)');
        has('.qz .opts .opt-btn.correct,.gm .gm-field.ok', 'box-shadow:inset000var(--bw-opt)var(--right-opt),var(--opt-shade);text-shadow:var(--word-shadow)');   // 3.193.0 (the owner)
        has('.qz .opts .opt-btn.wrong,.qz .opts .opt-btn.out,.qz .gm .gm-field.bad', 'box-shadow:inset000var(--bw-opt)var(--edge);text-shadow:none');   // 3.216.0 (the owner, 12 Dec 2026): every wrong answer, first miss and second alike, a plain thin line, no shadow (was 3.193.0 / 3.205.0)
        has('.qz .opt-btn.sel .fig,.qz .opt-btn.correct .fig', 'color:inherit');
        if (!rule('.qz .opt-btn.sel .fv-l,.qz .opt-btn.sel .fv-k,.qz .opt-btn.sel .fig-line,.qz .opt-btn.correct .fv-l,.qz .opt-btn.correct .fv-k,.qz .opt-btn.correct .fig-line').includes('stroke:currentColor')) e.push('a drawn option\'s lines must take the option\'s colour (stroke:currentColor)');
        has('.qz .opt-btn.ok-in', 'animation:q-okvar(--t-fade)var(--ease-std)var(--q-ans)backwards');
        has('.qz .opt-btn.wrong,.qz .opt-btn.out', 'opacity:.4;border-color:var(--edge);background:var(--surface);box-shadow:var(--edge-in)');
        has('.qz .opt-btn.wrong .opt-mk,.qz .opt-btn.out .opt-mk', 'background:var(--edge);color:var(--bg)');
        has('.qz .opt-btn.wrong.shake,.qz .opt-btn.wrong.fade', 'animation:q-badvar(--t-fade)var(--ease-std)var(--q-ans)backwards');
        const kf = n => ((html.match(new RegExp('@keyframes ' + n + '\\{([^@]*?\\})\\}')) || [])[1] || '');
        for (const n of ['q-sel', 'q-ok', 'q-show', 'q-bad', 'q-mk-in', 'gm-ok', 'gm-ok-f', 'gm-bad']) { const k = kf(n); if (!k) e.push('@keyframes ' + n + ' must stay'); else if (/transform|scale|translate/.test(k)) e.push('@keyframes ' + n + ' must change colours only, nothing moves'); }
        for (const r of rules) for (const part of r.sel.split(',')) { const s = part.trim();
          if (/^\.qz \.opt-btn[^ ]*::?(before|after)$/.test(s) && /(^|;)content:/.test(r.body)) e.push(s + ': nothing is drawn round an option (no ring, no sparks)');
          if (/^(\.qz \.opt-btn|\.gm)/.test(s) && /(^|;)animation:[^;]*q-shake/.test(r.body)) e.push(s + ' must not shake'); }
        if (/pop\(elScreens\.querySelector\('\[data-act=pick\]/.test(js)) e.push('a pick must not swell (pop) the option');
        return e;
      } },
    { what: 'a question\'s keys, typed answer, short options and letter tiles as big as Brilliant\'s', since: '3.53.0', status: 'FINAL, the owner, 26 Nov 2026; options 60 px, 16 px (3.158.0), the owner, 7 Dec 2026; the keypad (3.263.0), the owner, 15 Dec 2026; one keypad in every question, a key up as its finger lifts (3.317.0), the owner, 25 Dec 2026',
      test: () => {
        const e = [], inc = (sel, decl) => { if (!rule(sel).includes(decl)) e.push(sel + ' must hold ' + decl); };
        /* 3.317.0 (the owner, 25 Dec 2026): the same keypad in every question, and a key that comes up as its finger lifts. How it looks and moves is measured in the browser ("the keypad under a finger") */
        inc('.gm-pad .gm-keys', 'grid-template-columns:repeat(5,minmax(0,1fr));align-content:start;min-height:76px;margin-top:0');
        inc('.gm-pad .gm-key', 'position:relative;width:auto;height:34px;border-radius:var(--r-key);background:none;box-shadow:none;font-size:var(--fs-in);font-weight:600');   // 3.263.0 (the owner, 15 Dec 2026): Brilliant's keypad
        inc('.gm-pad .gm-key::before', 'top:2px;right:0;bottom:-2px;left:0;border-radius:inherit;background:var(--kp-lip);will-change:transform');
        inc('.gm-pad .kf', 'background:var(--kp-key);will-change:transform;transition:transformvar(--t-key)var(--ease-swift)'); inc('.gm-pad .prs .kf', 'transform:translateY(2px);transition:none'); inc('.gm-pad .gm-pad-top .gm-key', 'width:42px;height:32px');
        if (!html.includes(', T_KEY = 40, textOn')) e.push('a text under a finger fades at a key\'s speed: T_KEY and --t-key are one (3.327.0, the owner)');
        if (!root.includes('--r-key:4px;--t-key:40ms;')) e.push('a key\'s corners are 4 px and it comes up in 40 ms (3.317.0, the owner)');
        for (const r of rules) if (/\.(gm-key|gm-pad|gm-bank|kf)\b[^,]*:active/.test(r.sel)) e.push(r.sel + ': a key is down by .prs alone; a phone keeps :active on for about 150 ms after the finger has gone, and the keys hung (3.317.0)');
        const many = re => (scripts.join('\n').match(re) || []).length;
        if (many(/class="gm-key(?!s)/g) !== 1 || many(/class="gm-pad(?!-)/g) !== 1 || /\.gm-bank|ACTIONS\.(gt|gsd)\b/.test(html)) e.push('every keypad is made by gPadHtml and every key by gKeyHtml, and every key goes to ACTIONS.gk: figures, letters and Delete alike (3.317.0, the owner)');
        inc('.gm-pad', 'padding:12px;border-radius:var(--r-sm);background:var(--kp-pad)');
        inc('.gm .gm-field', 'min-height:68px'); inc('.gm-box', 'height:38px'); inc('.gm-box', 'box-shadow:inset0002pxvar(--kp-blue)'); inc('.gm-box.ok', 'box-shadow:inset0002pxvar(--right)'); inc('.gm-box.try', 'box-shadow:inset0002pxvar(--gold-fill)');
        if (html.includes('<i class="gm-caret"')) e.push('the typed answer has no caret, only its box (3.264.5, the owner)'); inc('.gm-box', 'border-radius:var(--r-box)'); inc('.gm .gm-field', 'border-radius:var(--r-ans)');
        inc('.gm-ans .gm-slot', 'height:38px');
        inc('.opts.grid.short .opt-btn', 'font-size:var(--fs-lg)');
        if (!/--kp-pad:#262626/.test(root) || !/--kp-pad:#EDEDED/.test(light)) e.push('the keypad panel keeps its two greys (3.264.14, the owner: black and white)');
        if (/data-k="L"|data-k="R"/.test(html) || !html.includes("'<div class=\"gm-pad\"><div class=\"gm-pad-top\">' + top + gKeyHtml('del',")) e.push('Delete stays on the keypad\'s top row, with no arrows (3.263.0); only . or − stands beside it, where a question needs one (3.317.0)');
        inc('.qz .opts.grid.short .opt-btn', 'min-height:60px;font-size:var(--fs-in)');   // 3.158.0 (the owner, Brilliant measured again): an option 60 px, its words 16 px
        return e;
      } },
    { what: 'the result\'s Why? as a ? circle right after Correct! / Not quite (green on a right answer)', since: '3.62.0', status: 'FINAL, the owner, 27 Nov 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), has = (sel, body) => { if (rule(sel) !== body) e.push(sel + ' must be exactly ' + body); };
        has('.qz .qr-why', 'display:inline-flex;align-items:center;justify-content:center;width:32px;min-height:32px;height:32px;margin-left:12px;padding:0;border-radius:50%;font-size:var(--fs-lg);line-height:1;color:var(--ink)');
        has('.qz .q-result.ok .qr-why', 'color:var(--right-ink)');
        has('.qz .qr-why:after', 'top:-6px;right:-6px;bottom:-6px;left:-6px');
        if (!js.includes('aria-label="Why? Show the explanation"')) e.push('the ? must keep its name for a screen reader: Why? Show the explanation');
        return e;
      } },
    { what: 'while the explanation is open, only the explanation: the result word, the ? and the flag step aside, and the question behind is blurred (52 %) and half as loud (50 %) on the sheet\'s curve', since: '3.63.0, 3.70.0', status: 'FINAL, the owner, 27 Nov 2026; the peek folded with a breathing ? and a tap beside it folds the reason, at the owner\'s request 27 Nov 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), has = (sel, body) => { if (rule(sel) !== body) e.push(sel + ' must be exactly ' + body); };
        has('.qz .q-result.open .qr-head', 'display:none');
        has('.qz.why>:not(.q-dock)', 'pointer-events:none'); has('.qz.why>.q-dock::before', '--vo:1');   // 3.97.0 one veil under the sheet, faded in (the owner: no flick)
        if (!rule('.qz>.q-dock::before').includes('--vo:0;background:rgba(var(--veil-c),calc(.5*var(--vo)));-webkit-backdrop-filter:blur(calc(5.2px*var(--vo)))saturate(calc(1-.5*var(--vo)));backdrop-filter:blur(calc(5.2px*var(--vo)))saturate(calc(1-.5*var(--vo)));transition:background-colorvar(--t-sheet)var(--ease-sheet),-webkit-backdrop-filtervar(--t-sheet)var(--ease-sheet),backdrop-filtervar(--t-sheet)var(--ease-sheet)')) e.push('the veil must blur 5.2 px, half the colour, over --veil, its blur growing from 0 on --t-sheet / --ease-sheet (3.293.0, the owner: never a faded blur)');
        if (!/(^|;)--veil-c:20,20,20(;|$)/.test(root) || !/(^|;)--veil-c:255,255,255(;|$)/.test(light)) e.push('--veil-c must be the ground of --veil (dark 20,20,20, light 255,255,255)');
        if (!/(^|;)--veil:rgba\(20,20,20,\.5\)(;|$)/.test(root) || !/(^|;)--veil:rgba\(255,255,255,\.5\)(;|$)/.test(light)) e.push('--veil must be the ground at 50 % (dark rgba(20,20,20,.5), light rgba(255,255,255,.5))');
        if (!rule('.qz .qr-why.hint').includes('animation:qr-hintvar(--t-hint)linearvar(--t-sheet)infiniteboth') || !rule('.qz .qr-why.hint .qr-q').includes('animation:qr-swingvar(--t-hint)linearvar(--t-sheet)infiniteboth') || !scripts.join('').includes('function qHintFelt(')) e.push('an answered question looked at again: its circle grows a little and its ? swings once (qr-hint, qr-swing), the reason is not opened by itself');
        if (/class="page bg-practice practice qz peek why"/.test(js)) e.push('the peek must not open its reason by itself');
        if (!rule('.calm .qz>.q-dock::before').includes('transition:none')) e.push('with the app\'s Reduce animations the blur must come at once');
        return e;
      } },
    { what: 'a reason\'s figures: drawings at 60 %, figures of numbers at 80 %, small drawings (120 px or less) at 150 % with their box cut to the drawing; bright tints with a bright edge (--hl1..4); in Review answers too', since: '3.64.0, 3.65.0, 3.66.0, 3.67.0', status: 'FINAL, the owner, 27 Nov 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), has = (sel, body) => { if (rule(sel) !== body) e.push(sel + ' must be exactly ' + body); };
        has('.qr-text .fig', 'zoom:.8'); has('.qr-text .fig-fig', 'zoom:.6');
        has('.qr-text .fig-fig.fig-sm,.rv-x .fig-fig.fig-sm', 'zoom:1.5');
        has('.qr-text .fv-h,.rv-x .fv-h', 'stroke-width:2.5;fill-opacity:.16');   // 3.100.0 the owner: the edge says it, the tint only a breath
        has('[data-theme="light"] .qr-text .fv-h,[data-theme="light"] .rv-x .fv-h', 'fill-opacity:.16');
        if (!/(^|;)--hl1:#FFD60A;--hl1-e:#FFD60A;--hl2:#38BDF8;--hl2-e:#38BDF8;--hl3:#F472B6;--hl3-e:#F472B6;--hl4:#4ADE80;--hl4-e:#4ADE80(;|$)/.test(root)) e.push('--hl1..4 (dark) must be #FFD60A #38BDF8 #F472B6 #4ADE80, edge the same');
        if (!/(^|;)--hl1:#FACC15;--hl1-e:#CA8A04;--hl2:#38BDF8;--hl2-e:#0284C7;--hl3:#F472B6;--hl3-e:#DB2777;--hl4:#4ADE80;--hl4-e:#16A34A(;|$)/.test(light)) e.push('--hl1..4 (light) must be #FACC15/#CA8A04 #38BDF8/#0284C7 #F472B6/#DB2777 #4ADE80/#16A34A');
        if (js.split('figHtml(explainOf(q), true)').length < 4) e.push('every reason (the sheet, the peek, Review) must draw its figures tight: figHtml(explainOf(q), true)');
        if (!js.includes("' fig-sm'")) e.push('a small drawing must be marked fig-sm');
        return e;
      } },
    { what: 'clean figure lines: even dashes with half a gap at each end (kLine, pathLength), drawn in layers (tint, dashes, lines, edges and dots, words)', since: '3.68.0', status: 'FINAL, the owner, 27 Nov 2026',
      test: () => {
        const e = [], js = scripts.join('\n');
        if (!rule('.fv-k').includes('stroke-dasharray:.55.45;stroke-dashoffset:-.225;stroke-linecap:butt')) e.push('.fv-k must hold stroke-dasharray:.55 .45;stroke-dashoffset:-.225;stroke-linecap:butt');
        if (!js.includes('function kLine(') || !js.includes('pathLength=')) e.push('every dashed line must be drawn by kLine with its pathLength');
        if (!js.includes("body = ly.join('');")) e.push('a figure must be drawn in its layers (ly)');
        if (rule('.fig .fv-h:not(.fv-ho)') !== 'stroke:none') e.push('a coloured part\'s tint has no edge; its edge (fv-ho) is drawn over the lines');
        return e;
      } },
    { what: 'the practice X, its dots and every Back on one line: their centres 40 px down', since: '3.71.0', status: 'FINAL, the owner, 27 Nov 2026',
      test: () => {
        const e = [], has = (sel, body) => { if (rule(sel) !== body) e.push(sel + ' must be exactly ' + body); };
        has('.qz:not(.paper)>.q-header', 'padding-top:12px;padding-bottom:0;margin-bottom:-2px');   // 3.198.0 (the owner): the bar is pinned. 3.307.1 padding, not a line: a line is cut to whole screen pixels, and the X stood one pixel off the arrow on many phones
        has('.page.tr>.tr-top', 'padding-left:4px;padding-right:4px'); if (!rule('.tr-top').includes('height:56px;padding:12px12px0')) e.push('.tr-top must hold height:56px;padding:12px 12px 0: Training\'s X with the others (3.307.1)');
        if (!rule('.icon-btn[data-act=back]').includes('position:relative;top:-12px;left:-12px')) e.push('.icon-btn[data-act=back] must stand top:-12px;left:-12px (3.334.0: on the quiz X\'s line)');
        has('.sub-header.titled', 'margin-top:-6px');
        return e;
      } },
    { what: 'the dot under a finger grows and its number rises over it, in the dot\'s colour, at the options\' size and weight; each new dot felt softer the faster the thumb goes', since: '3.72.0', status: 'FINAL, the owner, 27 Nov 2026; in a set, where the dots are the top bar, the number under the row and 40 px to one side, at the owner\'s request, 21 Dec 2026 (3.291.2)',
      test: () => {
        const e = [], js = scripts.join('\n'), inc = (sel, d) => { if (!rule(sel).includes(d)) e.push(sel + ' must hold ' + d); };
        inc('.q-dots .qd-b.hot .qd,.pd.hot i', 'transform:scale(1.45)');
        inc('.dot-lbl', 'font-size:var(--fs-lg);font-weight:400');
        inc('.dot-lbl.ok', 'color:var(--win)'); inc('.dot-lbl.on', 'color:var(--primary)');
        if (!js.includes('x = Math.max(w, Math.min(p.width - w, x + 40 * d.sd));') || !js.includes('y = r.bottom - p.top + 12;')) e.push('with no room over the dots (a set), the number comes under the row, 40 px to one side (3.291.2)');
        if (!js.includes('ms = dt > 160 ? 12 : dt > 80 ? 7 : dt > 40 ? 3 : 0;')) e.push('the knocks must soften with speed: 12 / 7 / 3 ms, none past ~25 dots a second');
        return e;
      } },
    { what: 'a swipe turns the question: a set back over the answered ones and forward to the open one, a paper anywhere; off while a reason is open; anywhere on the question, a game too (sideways the swipe\'s, up and down a card\'s)', since: '3.72.0, 3.105.0', status: 'FINAL, the owner, 27 Nov 2026; a game too FINAL 3 Dec 2026',
      test: () => {
        const e = [], js = scripts.join('\n');
        if (rule('.page.qz') .indexOf('touch-action:pan-y') < 0) e.push('.page.qz must hold touch-action:pan-y');
        for (const line of ["if (k < 0 || k >= S.items.length || (!S.exam && k > S.i)) return -1;", "|| pg.classList.contains('why')) return;", "if (Date.now() - swEnd < 350) return;", "if (t.closest('.q-header, .p-dots, .q-dots, .q-dock, input, textarea') || pg.classList.contains('why')) return;", "if (Math.abs(dy) >= Math.abs(dx) || (gDrag && gDrag.on)) { sw = null; return; }", "if (Math.abs(zP(ev.clientX) - d.x) > Math.abs(dy)) { gDrag = null; return; }"])
          if (!js.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } },
    { what: 'every result sheet the same: the ? in one place after Correct!, Not quite and Skipped; one height, flag or no flag', since: '3.75.0', status: 'FINAL, the owner, 27 Nov 2026',
      test: () => {
        const e = [];
        if (rule('.qz .qr-head .fb-title') !== 'min-width:4.65em') e.push('.qz .qr-head .fb-title must be exactly min-width:4.65em');
        if (!rule('.qr-head').includes('min-height:44px')) e.push('.qr-head must hold min-height:44px');
        return e;
      } },
    { what: 'one more try: its own sheet (Brilliant\'s light yellow by day, a deep amber with yellow words at night), Try again as words where its button was (no button; the options are tapped again), coming in white with no box; a tapped option chosen at once', since: '3.78.0, 3.79.0, 3.80.0', status: 'FINAL, the owner, 28 Nov 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), has = (sel, body) => { if (rule(sel) !== body) e.push(sel + ' must be exactly ' + body); };
        if (!/(^|;)--try-sheet:#3A3218;--try-ink:#FFDB70;--try-ink2:#D8C79A;--try-x:rgba\(255,255,255,\.4\)(;|$)/.test(root)) e.push('--try-* (dark) must be #3A3218, #FFDB70, #D8C79A, rgba(255,255,255,.4)');
        if (!/(^|;)--try-sheet:#FAE29F;--try-ink:#141414;--try-ink2:#5C5C5C;--try-x:rgba\(20,20,20,\.42\)(;|$)/.test(light)) e.push('--try-* (light) must be #FAE29F, #141414, #5C5C5C, rgba(20,20,20,.42)');
        has('.qz .q-result.bad.try', 'background:var(--try-sheet);color:var(--try-ink)');
        if (!rule('.qr-try').includes('font-size:var(--fs-2xl);font-weight:700;line-height:1;color:var(--try-ink2)')) e.push('.qr-try must be --fs-2xl, 700, --try-ink2');
        has('.qz .q-result.fresh .qr-go.qr-try', 'animation:q-tryvar(--t-sheet)var(--ease-sheet)var(--q-show)backwards');
        if (!js.includes(`'<div class="qr-go qr-try" data-act="retry"><span>Try again</span></div>'`) || /class="btn qr-go plain" data-act="retry"/.test(js)) e.push('Try again must stay words, not a button');
        if (!js.includes("if (pos !== null) { act.classList.add('sel', 'sel-in'); sense('select'); }")) e.push('an option tapped on the Try-again sheet must be chosen at once');
        return e;
      } },
    { what: 'the Topics path (every course): Brilliant-tall panels with a thin line and a 4 px lip, a press that goes down over the lip, one sharp 3 px line behind them, the English label in grey Inter bold, Title Case, over the Hindi name 12 px under it (3.121.0, the owner, 4 Dec 2026), the words in the panel\'s middle with the bar under them, a passed chapter faded with only a grey tick, a locked one built as the others', since: '3.84.0 to 3.95.1, 3.106.0', status: 'FINAL, the owner, 29 Nov 2026; on the go plain, passed warmed, locked black and white at the owner\'s request 3 Dec 2026; the order of the student\'s work (3.109.0) FINAL 3 Dec 2026; the words centred, 8 px apart, at the owner\'s request 3 Dec 2026 (3.111.0); the line sharp again (3.112.0); a locked chapter\'s picture is a big lock with running stripes (3.113.0), the mock papers\' panel too (3.114.0); the lip as the panel\'s own border, joined smoothly, a passed panel\'s line as thick as the others (3.122.0, FINAL, the owner, 4 Dec 2026); the English label in small spaced capitals, 8 px over the Hindi (3.123.0, the owner, 4 Dec 2026), Inter 800 at 80 % (3.124.0), 6 px over the Hindi (3.125.0); the glow under the bar short and full (3.126.0, FINAL, the owner, 5 Dec 2026); a press instant and nothing below moves (3.127.0); panels and subject tiles as Brilliant\'s, the header\'s words, the English name in Title Case (3.128.0 to 3.133.0, FINAL, the owner, 5 Dec 2026); the English name back (3.135.0, the owner), in the quiet grey --ink3 at full strength (3.163.0, the owner: the 25 % ink of 3.135.0 was a bug, 1.7 : 1 in light); in the panel\'s own line grey --pn-line, on every panel, the Mock papers panel\'s too (3.292.0, changed at the owner\'s request, 21 Dec 2026); a quarter of the way from that line to the ink, --pn-en (3.295.6, changed at the owner\'s request, 22 Dec 2026); the words 10 % smaller (3.137.0), a passed name as bold as the others (3.136.0, the owner); the words 12 px further from the picture, 28 px (3.138.0); 3.135.0 to 3.138.0 FINAL, the owner, 5 Dec 2026; the words 5 % bigger again, Hindi and English (3.139.0, the owner); every tick and every wrong cross drawn as Brilliant\'s, flat-cut ends and a sharp elbow (3.141.0 to 3.142.0, FINAL, the owner, 6 Dec 2026; the bigger panel words, 3.139.0, FINAL, the owner, 6 Dec 2026; a panel\'s line 2 px with no inner .34 px line, the tick\'s disc 20 px and 8 px from the corner, as Brilliant\'s (3.146.0, the owner, 6 Dec 2026); panels 112 px tall as Brilliant\'s (3.147.0, the owner, 6 Dec 2026)); a panel in two layers that goes down over its lip on the quick spring, a locked one too, with no light, ring or colour, and the tile that slides under a line that stands still (3.318.0, changed at the owner\'s request, 25 Dec 2026, his pick "as Brilliant\'s"; it was instant, 3.127.0)',
      test: () => {
        const e = [], inc = (sel, body) => { if (!rule(sel).includes(body)) e.push(sel + ' must hold ' + body); };
        inc('.mh-desc','margin-top:8px;font-family:var(--font-body);font-size:var(--fs-in);font-weight:400;line-height:1.5;letter-spacing:0;text-transform:none;opacity:1;color:var(--ink3)'); inc('.mh-title','margin-top:0;font-size:var(--fs-2xl);font-weight:800;line-height:1.2;letter-spacing:var(--ls-2xl)'); inc('.mh-art .chi','width:64px;height:64px'); inc('.subj-t','font-size:var(--fs-sm)'); inc('.subj-ico','border-radius:var(--r-btn)'); inc('.subj-ico:before','border:2pxsolidvar(--primary);border-radius:var(--r-btn);background:var(--path-done)'); inc('.subj.on .subj-ico:before','opacity:1'); inc('.phone.bar-top::after','display:none'); inc('.subj-ind','left:33px;bottom:0;width:74px;height:3px'); if (/transition|transform/.test(rule('.subj-ind'))) e.push('the line under the open subject stands still, the tile comes to it (3.318.0)'); inc('.subj.soon .subj-ico','border-color:var(--off);box-shadow:none');
        // 3.318.0 (the owner, 25 Dec 2026, "as Brilliant's") a panel in two layers: the lip lies still, the face goes down over it on the quick spring, a locked one too; no light, no ring, no colour
        inc('.path .ch-panel', '--pl:var(--pn-line);--pf:var(--pn)'); inc('.path .ch-panel', 'min-height:112px;margin-top:20px!important;padding:004px;border:0;border-radius:var(--r-btn);background:none;box-shadow:none;transform:none;transition:none'); inc('.path .ch-panel:before', 'top:4px;right:0;bottom:0;left:0;border-radius:var(--r-btn);background:var(--pl)');
        inc('.chp-f', 'min-height:108px;padding:16px20px;border:2pxsolidvar(--pl);border-radius:var(--r-btn);background:var(--pf);box-shadow:var(--pn-shade);transition:transformvar(--t-quick)var(--ease-quick)'); inc('.path .ch-panel:active .chp-f,.path .ch-panel.press .chp-f', 'transform:translateY(4px)');
        if ((html.match(/"><span class="chp-f">' \+/g) || []).length !== 3) e.push('the three builders of a panel (a course with Marks, one without, the Mock papers) must all make it in two layers (3.318.0)'); if (/rip-clip|\.ripple|navflash|--press-hi/.test(html)) e.push('no ring, light or flash under a finger (3.318.0)');
        inc('.screen[data-screen="topics"]', 'background:linear-gradient(var(--done-bg)196px,var(--bg)266px)no-repeat,var(--bg)');
        if (/chp-emo[^']*'[^']*'[^\n]*lk-big/.test(html.split('\n').filter(l => /lk-big/.test(l) && /chp-ic/.test(l)).join('\n')) && !/k === 'locked' \? '' : ' chp-emo'/.test(html)) e.push('a locked panel\'s lock must never sit in the grey emoji box (.chp-emo): its orange stripes go grey (3.139.1, NEET)');
        inc('.path:before', 'width:3px;margin-left:-1.5px'); if (/filter|3\.3px/.test(rule('.path:before'))) e.push('the path\'s line must be sharp, 3 px, no blur (3.112.0)');   // 3.112.0 the owner: the blur undone inc('.path:before', 'top:52px;bottom:52px');
        inc('.path .ch-name', 'font-size:var(--fs-lg);font-weight:600'); inc('.path .ch-name', 'margin-top:5px'); inc('.path .ch-panel .ch-en', 'color:var(--pn-en);opacity:1'); inc('.path .ch-panel .ch-name', 'font-size:calc(var(--fs-md)*1.05)'); inc('.path .ch-panel .ch-en,.path .ch-panel.pack-panel .ch-name', 'font-size:calc(var(--fs-xs)*1.05)'); inc('.path .k-done .ch-name', 'font-weight:600'); inc('.path .ch-panel .topic-info', 'margin-left:12px'); inc('.path .topic-info', 'justify-content:center');
        inc('.path .ch-en', 'text-transform:none;font-size:var(--fs-md);letter-spacing:var(--ls-lg)'); inc('.path .ch-en', "font-family:'IOPETLabel',var(--font-display);font-weight:700;opacity:.8");   // 3.121.0 the owner: Brilliant's grey bold label
        inc('.path .ch-prog', 'margin-top:12px;padding-top:12px'); if (/margin-top:auto/.test(rule('.path .ch-prog'))) e.push('the bar must sit with the words, centred (3.111.0)');   // 3.111.0 the owner: the words in the middle inc('.path .k-done .ch-prog', 'display:none');
        inc('.path .k-done .ch-name', 'font-weight:var(--fw-q)'); inc('.path .k-done .ch-name', 'color:var(--ink)'); inc('.path .k-done .chp-ic,.path .k-done .ch-en', 'opacity:1'); inc('.path .ch-panel.k-done', '--pl:var(--primary);--pf:var(--path-done)'); inc('.path .ch-badge.done', 'width:23px;height:23px;right:4.5px;top:4.5px'); inc('.path .ch-badge.done .seal', 'width:23px;height:23px');   // 3.107.0 the owner: passed, not faded; its border and lip in the bar's colour
        inc('.path .ch-badge.done .seal path', 'stroke:var(--pn)'); inc('.path .ch-panel.k-done .ch-badge.done', 'color:var(--primary)'); if (!html.includes('<path d="M11.25 17.75L14.75 21.5L23.1 12.75" fill="none" stroke="#141414" stroke-width="3.1" stroke-linecap="butt" stroke-linejoin="miter"/>')) e.push('the passed tick must be Brilliant\'s: flat-cut ends, a sharp elbow, 2.8 wide (3.141.0)');
        // 3.142.0 (the owner) every tick and every wrong answer's cross in the app: flat-cut ends, a sharp elbow
        if (!html.includes('check: \'<path d="M4.15 11.65L9.5 17L19.85 6.65" stroke-linecap="butt" stroke-linejoin="miter"/>\'')) e.push('the tick (li check) must be flat-ended and sharp (3.142.0)');
        if (!html.includes('wrong: \'<path d="M5.15 5.15L18.85 18.85M18.85 5.15L5.15 18.85" stroke-linecap="butt" stroke-linejoin="miter"/>\'')) e.push('the wrong cross (li wrong) must be flat-ended (3.142.0)');
        if (/li\('close', 14\)/.test(html)) e.push('a wrong answer\'s mark must be li(\'wrong\'), the sharp cross, not the round close (3.142.0)');
        if (/<path d="[^"]*" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/.test(html)) e.push('a drawn tick still has round ends (3.142.0)');
        inc('.ring-k', 'stroke-linecap:butt;stroke-linejoin:miter'); inc('.lk-big', 'width:56px;height:56px'); inc('.lk-big.run:before,.lk-all .lk-big:before', 'animation:lk-mv1slinearinfinite'); inc('.calm .lk-big.lk-big:before', 'animation:none'); if (!/fill-rule='evenodd'/.test(rule('.lk-big'))) e.push('the lock\'s keyhole must be cut through (3.113.0)'); if (!/k === 'locked' \? '<span class="lk-big"><\/span>' : statIcon\('papers'/.test(html)) e.push('a locked mock-papers panel shows the big lock too (3.114.0)'); if (/k === 'locked'\) badge = '<span class="lock-mid"/.test(html)) e.push('a locked chapter has no corner lock (3.113.0)');   // 3.113.0 the owner: the lock is the locked chapter's picture
        
        { const js = scripts.join('\n');   // 3.109.0 FINAL (the owner, 3 Dec 2026): the path in the order of the student's own work
          if (!js.includes("var rank = { done: 0, active: 1, revise: 1 }") || !js.includes("a.sort(function (p, q) { return p.r - q.r || q.n - p.n || p.i - q.i; });")) e.push('the path must order: passed, then on the go (nearest to done first), then the rest in the syllabus order');
          if ((js.match(/pathOrder\(/g) || []).length < 3) e.push('both paths (a plan\'s chapters and a course\'s topics) must be ordered by pathOrder'); } inc('.path .k-locked .chp-ic .chi,.path .k-soon .chp-ic .chi', 'filter:grayscale(1)');
        return e;
      } },
    { what: 'a wrong answer in two meanings, options and games alike: a first miss (one more chance) shows its border and its cross\'s disc in the Try-again colour, then after 1 s fades to the grey of any wrong answer (3.143.0, the owner, 6 Dec 2026); a last wrong answer is grey and faded with its cross, never red', since: '3.102.0 to 3.104.0', status: 'FINAL, the owner, 3 Dec 2026',
      test: () => {
        const e = [], js = scripts.join('\n'), inc = (sel, body) => { if (!rule(sel).includes(body)) e.push(sel + ' must hold ' + body); };
        inc('.qz.q-try .opt-btn.wrong.fade,.qz.q-try .gm .bad.shake', 'animation:q-try-outvar(--t-fade)var(--ease-std)1sbackwards'); if (!/@keyframes q-try-out\{from\{opacity:1;background:var\(--surface\);border-color:var\(--try-sheet\)/.test(html)) e.push('a first miss starts in the Try-again colour (q-try-out, 3.143.0)');
        inc('.qz.q-try .opt-btn.wrong.fade .opt-mk,.qz.q-try .gm .bad.shake .opt-mk', 'animation:q-try-mkvar(--t-fade)var(--ease-std)1sbackwards'); if (rule('.qz.q-try .opt-btn.wrong,.qz.q-try .opt-btn.out,.qz.q-try .gm .bad')) e.push('a first miss must not stay yellow: after 1 s it is grey (3.143.0)');
        inc('.gm .bad', 'opacity:.4;border-color:var(--edge);background:var(--surface);box-shadow:var(--edge-in)');
        if (!rule('.gm .opt-mk').includes('background:var(--edge);color:var(--bg)')) e.push('a game\'s last wrong cross must be grey (--edge) with the page\'s colour');
        if (!js.includes("(stage === 'miss' || (ask && it.retry) ? ' q-try' : '')")) e.push('the page must say q-try while one more chance is open');
        if (/\.gm \.bad\{[^}]*--wrong/.test(html)) e.push('a game\'s wrong piece must never be red');
        return e;
      } },
    { what: 'the Try again sheet 108 px (row 21)', since: '3.150.0', status: 'FINAL, the owner, 7 Dec 2026',
      test: () => { const e = [];
        if (!html.includes('.qz .q-result.try{padding-top:8px;padding-bottom:calc(12px + env(safe-area-inset-bottom))}.qz .q-dock .q-result.try .qr-go.qr-try{margin-top:4px !important;min-height:40px}')) e.push('the Try again sheet must keep 8 px above, 4 px gap, 40 px Try again, 12 px below');
        return e;
      } },
    { what: 'the words on a quiz button with a lip: 16 px, no shadow since 3.313.0 but a faint even shade round the white ones on the green, both the owner\'s request (row 25)', since: '3.172.0', status: 'FINAL (9 Dec 2026); tried on the phone and locked as in 3.313.0, the owner, 25 Dec 2026',
      test: () => { const e = [];
        if (!html.includes('--word-shadow:0 1px 2px rgba(0,0,0,.2);')) e.push('--word-shadow must stay 0 1px 2px rgba(0,0,0,.2)');
        if (!html.includes('.qz .qr-go,.qz .btn-check,.qz .btn-neutral{font-size:var(--fs-in)}')) e.push('quiz button words must be 16 px');
        if (!html.includes('--word-halo:0 0 4px rgba(0,0,0,.25);') || !html.includes('\n.btn.btn.qr-go.ok{text-shadow:var(--word-halo)}')) e.push('the white words on the green Continue: a faint even shade (0 0 4px, .25), as Brilliant\'s');
        if (!html.includes('.qz .qr-go.qr-try{text-shadow:none}')) e.push('Try again (not a button) has no shadow');
        return e;
      } },
    { what: 'every button as the quiz\'s Continue: 16 px words with no shadow, the green one\'s faint shade apart, and a face of one flat colour (row 26; its light from above is gone since 3.313.0, the owner\'s pick no. 4)', since: '3.173.0, 3.313.0', status: 'FINAL (9 Dec 2026); flat at the owner\'s request, 24 Dec 2026; tried on the phone and locked as in 3.313.0, the owner, 25 Dec 2026',
      test: () => { const e = [];
        if (html.includes('--btn-light')) e.push('a button\'s face is one flat colour: --btn-light is gone');
        for (const r of rules) if (/\.btn|\.qr-go|\.au-go|\.sign-out|\.pack-hero-price|\.tr-check/.test(r.sel) && !/\.(icon|opt|seg)-btn/.test(r.sel) && /gradient\(/.test(r.body)) e.push('a button\'s face is one flat colour: ' + r.sel);
        if (!html.includes('.btn.btn,.au-go.au-go{text-shadow:none}')) e.push('no shadow under the words of a button');
        for (const m of html.matchAll(/([^{}\n]*)\{[^{}]*text-shadow:(?!none)[^{}]*\}/g)) if (/\.btn|\.qr-go|\.au-go|\.sign-out|\.pack-hero-price/.test(m[1]) && m[1].trim() !== '.btn.btn.qr-go.ok') e.push('a button has a word shadow again: ' + m[1]);
        if (!html.includes('.qz .btn-check[disabled],.btn.btn.btn[disabled],.btn.btn.btn[aria-disabled="true"],.au-go.au-go:not(.on){text-shadow:none;background-image:none}')) e.push('a disabled button plain');
        return e;
      } },
    { what: 'documents: Times headings, Roboto Slab 400 text (row 24)', since: '3.148.0', status: 'FINAL, the owner, 7 Dec 2026',
      test: () => { const e = [];
        if (!html.includes(".doc-h{font-family:'IOPET Times','Times New Roman',Tinos,Times,serif;font-size:var(--fs-2xl);font-weight:700;")) e.push('.doc-h must be Times New Roman Bold (IOPET Times)');
        if (!html.includes('.doc-p{margin-top:16px;font-family:var(--font-doc);font-weight:400;')) e.push('.doc-p must be Roboto Slab 400');
        if (!html.includes('.doc-h+.doc-p{margin-top:28px}')) e.push('a heading\'s first paragraph must stand 28 px below it');
        if (!/@font-face\{font-family:'IOPET Slab';font-style:normal;font-weight:400;[^}]*rs-400\.woff2/.test(html)) e.push('the Roboto Slab 400 face must stay');
        if (!/@font-face\{font-family:'IOPET Times';font-style:normal;font-weight:700;[^}]*tinos-700\.woff2/.test(html)) e.push('the Times (Tinos) face must stay');
        if (!html.includes(".faq-q>span:first-child{font-family:'IOPET Times','Times New Roman',Tinos,Times,serif;font-weight:700;letter-spacing:0}.faq-a{font-family:var(--font-doc);font-weight:400;letter-spacing:0}")) e.push('Help: questions in Times, answers in Roboto Slab 400');
        for (const f of ['rs-400.woff2','tinos-700.woff2']) if (!fs.existsSync(path.join(ROOT, f))) e.push(f + ' must be in the repo');
        return e;
      } }
    ,{ what: 'the Topics panels as Brilliant\'s: night #141414 inside, the page\'s own (3.324.0, the owner, 31 Dec 2026; #1C1C1C before), day white; line and lip --edge, as every border (3.322.0, the owner, 30 Dec 2026; #333333 at night before); no shadow', since: '3.187.0-3.191.0', status: 'FINAL, the owner, 11 Dec 2026',
      test: () => { const e = [];
        if (!html.includes('--pn:#141414;--bar-track:#494949;--pn-line:var(--edge);--pn-shade:none;')) e.push('night panels must be --pn #141414, --pn-line --edge, no shadow');
        if (!html.includes('--pn-line:var(--edge);--pn-on:#FEF4EA;--pn-shade:none;')) e.push('day panels must use --edge lines and no shadow');
        return e;
      } }
    ,{ what: 'the night ground is #141414, as dark as Brilliant\'s, one colour in the whole app and every course (row 57)', since: '3.324.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const k of ['--bg', '--bg-deep', '--surface', '--nav', '--pn', '--bar']) if (!new RegExp('(?:^|;)\\s*' + k + ':#141414;').test(root)) e.push('night: ' + k + ' must be #141414');
        if (!html.includes("BAR = { dark: '#141414'") || !html.includes("BAR_FRAMED = { dark: '#141414'")) e.push('night: the phone\'s top bar (BAR, BAR_FRAMED) must be #141414');
        return e;
      } }
    ,{ what: 'a panel\'s inside is the page\'s own colour, by day and at night: its border alone shows it (row 34)', since: '3.30.0, back 3.300.1', status: 'FINAL, the owner, 22 Dec 2026',
      test: () => { const e = [], v = (b, k) => (new RegExp('(?:^|;)' + k + ':([^;]+);').exec(b) || [])[1];
        for (const [n, b] of [['night', root], ['day', light]]) { const g = v(b, '--bg');
          if (!g || v(b, '--surface') !== g) e.push(n + ': --surface (every panel, option, sheet) must be --bg ' + g + ', it is ' + v(b, '--surface')); }
        for (const k of ['--bg-deep', '--nav', '--bar']) if (v(root, k) !== v(root, '--bg')) e.push('night: ' + k + ' must be --bg, one ground');
        if (!html.includes("BAR = { dark: '" + v(root, '--bg') + "'")) e.push('night: the phone\'s top bar (BAR) must be --bg');
        if (v(root, '--pn') !== v(root, '--bg')) e.push('night: the Topics panels (--pn) must be --bg');
        if (v(root, '--off') !== '#222222') e.push('night: a not-ready or chosen control (--off) lies faint on the ground: #222222');
        return e;
      } }
    ,{ what: 'the zoom slider goes back to the point the student chose: only a finger, a pinch or the wheel chooses it (row 35)', since: '3.295.1', status: 'FINAL, the owner, 23 Dec 2026',
      test: () => { const e = [], js = scripts.join('\n'), sl = (/zr\.addEventListener\('input', function \(\) \{([\s\S]*?)\n  \}\);/.exec(js) || [])[1] || '';
        if (!/CROP\.cx = Math\.max\(h, Math\.min\(CROP\.w - h, CROP\.ix\)\)/.test(js) || !/CROP\.cy = Math\.max\(h, Math\.min\(CROP\.h - h, CROP\.iy\)\)/.test(js)) e.push('the window (cx, cy) must be worked out from the chosen middle (ix, iy) each time');
        if (!/CROP\.z =/.test(sl) || /chosen\(|CROP\.i[xy]|zoomAt/.test(sl)) e.push('the slider must change the zoom only, never the chosen middle');
        if (!/PSRC\.put\(user\.id, \{[^}]*ix: CROP\.ix, iy: CROP\.iy/.test(js)) e.push('the chosen middle must be kept with the picture, for Edit picture');
        return e;
      } }
    ,{ what: 'the icon\'s lamp: 55 % of its tile in every icon file, and the opening in the installed app begins with that lamp (row 36)', since: '3.305.1', status: 'FINAL, the owner, 23 Dec 2026',
      test: () => { const e = [];
        if (!html.includes('var LAMP = { part: 0.55,')) e.push('the opening must begin with the icon\'s lamp: LAMP.part 0.55');
        for (const i of JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8')).icons) {
          const w = lampPart(i.src), want = i.purpose === 'any' ? .505 : .487;      // 55 % of the tile's design box, as a part of the file
          if (!(Math.abs(w - want) < .01)) e.push(i.src + ': its lamp is ' + (w * 100).toFixed(1) + ' % of the file\'s width, it must be ' + (want * 100).toFixed(1) + ' %'); }
        return e;
      } }
    ,{ what: 'the You tab: however far the sheet is pulled up, the cover never shows under it (row 37)', since: '3.305.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        if (!/\n\.pf-shape\{[^}]*bottom:-100%;[^}]*background:var\(--bg\)/.test(html)) e.push('the sheet does not go on a page below its rows');
        return e; } }
    ,{ what: 'the You tab: the profile above, Achievements, Course and My goal low, over the bar (row 38)', since: '3.305.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        if (!/\n\.pf-in\{display:flex;flex-direction:column;/.test(html)) e.push('the sheet is not a column');
        if (!/\.pf-in \.ach-strip\{[^}]*margin-top:auto\}/.test(html)) e.push('the panels are not pushed low');
        if (!/\.pf-in \.prof-header\{flex:none;margin-bottom:24px\}/.test(html)) e.push('the 24 px under the profile are gone');
        if (!/inn\.style\.minHeight = \(H - cv\) \+ 'px'/.test(html)) e.push('the column is not as tall as the sheet\'s room');
        return e; } }
    ,{ what: 'on every sheet the heading is the loudest: options and plain buttons in --ink2 (row 39)', since: '3.305.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        if (!/\n\.sh-b\{[^}]*color:var\(--ink2\);/.test(html)) e.push('an option is as loud as the heading');
        if (!/\n\.m-actions \.btn-sec\{[^}]*color:var\(--ink2\);/.test(html)) e.push('a plain button is as loud as the heading');
        return e; } }
    ,{ what: 'Settings and Edit profile open out of their hexagon and close into it, the words go into it (row 40; measured in "every course alike")', since: '3.306.2', status: 'FINAL, the owner, 24 Dec 2026; tried on the phone and locked as in 3.313.0, the owner, 25 Dec 2026',
      test: () => { const e = [];
        for (const line of ["var MARK = { settings: '.prof-gear', 'profile-edit': '.pf-me' }, MARK_IN = 300, MARK_OUT = 260, ME_IN = 220, ME_GO = 150, ME_TURN = -180,", 'var A = 0.2, D = 0.45, V = 1 / (1 - (A + D) / 2), y = 1 - x;', 'tx = a.x + (m.hx + 10) * a.k;',
                            '.prof-gear.sw,.pf-me.sw,.pf-bk.sw{transform:scale(1.15)}', '.prof-gear,.pf-me,.pf-bk{transition:transform calc(.22 * var(--t-rp-tap)) var(--ease-std)}', 'mask-image:linear-gradient(90deg,transparent,#000 4px)}.mk-tx{',
                            '.mk-bk~.bottom-nav{visibility:visible;opacity:1}.mk-bk~.bottom-nav,.mk-bk~.bottom-nav .nav-ic,.bottom-nav.mk-nt{transition:none}', "classList.contains('pf-me')) && markOk()) { markTap(el, to); return; }", 'markPic(due); w.t = setTimeout(due, 150);'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the open cover\'s Back: its arrow as large as every other Back, in the middle, no line round it (row 41; measured in "every course alike")', since: '3.307.2, 3.307.3', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ['.pf .icon-btn.pf-bk{position:absolute;top:0;left:0;border:0;background:var(--surface);', '.pf .icon-btn.pf-bk .li{width:30px;height:30px}', '.pf .icon-btn.pf-bk,.pf .icon-btn.prof-gear,.pf-me{background:var(--cv-gl);', '@keyframes pf-fly-a{to{transform:translate3d(-40px,0,0)}}'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the DP editor: the DP stands still, one place and one size, on every step (row 42; measured in the step "the DP editor")', since: '3.303.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ["box.style.top = t + 'px'; box.style.width = box.style.height = z + 'px';", "pg.classList.toggle('kb', kb); if (kb) return;"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the DP editor: a swipe turns the step and never saves or leaves (row 43; measured in the step "the DP editor")', since: '3.304.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ["if (n < (CROP ? 1 : D.first) || n > 5 || (D.n === 2 && dir > 0 && !K.name) || (D.n === 1 && !cutNow())) return null;", "e = x ? swTo(x < 0 ? 1 : -1) : null; if (!e) x *= 0.2;", "if (hit) step(D.n + dir, true);"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the DP editor: the name is moved by touch on every step (row 44; measured in the step "the DP editor")', since: '3.304.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ["if (mv || !K.name || (ev.pointerType === 'mouse' && ev.button !== 0) || (D.n === 1 && box.classList.contains('moving') && !ev.isPrimary)) return;", "dpMove(Q, mv.ox + x - mv.jx, mv.oy + y - mv.jy); K.ox = Q.ox; K.oy = Q.oy;", "text(); segs(); pg.classList.add('pp');"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the DP editor: a tap on a part of the DP brings its own settings at once, and Back returns (row 45; measured in the step "the DP editor")', since: '3.307.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ["if (K.name && onName(x, y)) return 4;", "? 5 : CROP ? 1 : 0;", "lock(180); step(n); D.was = w; }", "if (t.c && t.n > 1) { CROP.ix = t.c[0]; CROP.iy = t.c[1]; CROP.redraw(); }"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'a page of panels has two contrasts: the name and its icon in ink; the value and the › in one quiet grey; the border and the rules --edge, as every border (3.322.0, the owner, 30 Dec 2026) (row 46; measured in "every course alike")', since: '3.310.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ['.bg-profile,.bg-progress,.paper-intro{--pg-line:var(--fld-note)}', '.li.li-go{display:block;width:20px;height:20px;color:var(--pg-line,var(--edge))}'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (!/(^|;)--fld-note:#4A4A4A(;|$)/.test(root) || !/(^|;)--fld-note:#D0D0D0(;|$)/.test(light)) e.push('--fld-note must be #4A4A4A (dark) and #D0D0D0 (light)');
        return e;
      } }
    ,{ what: 'Achievements opens, with a card for every achievement (row 47; opened in "every course alike")', since: '3.309.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [], g = (html.match(/var IC_GOLD = \{([^}]*)\}/) || [])[1] || '';
        for (const k of ['f', 's', 'l', 'd']) if (!new RegExp("(^|[ ,])" + k + ": '#[0-9A-F]{6}'").test(g)) e.push("the medal's gold (IC_GOLD) has no tone " + k + ': the page cannot be drawn');
        for (const line of ['data-act="go" data-to="achievements"', "ACH.forEach(function (a) {\n    var earned = !!u.ach[a.id]"]) if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: "the marks on the open cover are glass: Back, Edit profile and Settings (row 48; measured in \"every course alike\")", since: '3.312.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of [".toast>span{background:var(--cv-gl);-webkit-backdrop-filter:blur(14px) saturate(180%);backdrop-filter:blur(14px) saturate(180%)}", "--cv-gl:rgba(40,40,40,.68);--cv-gl-on:rgba(54,54,54,.76);", "--cv-gl:rgba(255,255,255,.52);--cv-gl-on:rgba(255,255,255,.76);", ".pf .icon-btn.pf-bk,.pf .icon-btn.prof-gear,.pf-me{background:var(--cv-gl);-webkit-backdrop-filter:blur(14px) saturate(180%);backdrop-filter:blur(14px) saturate(180%)}}", ".pf .icon-btn.pf-bk:active,.pf .icon-btn.prof-gear:active,.pf-me:active{background:var(--cv-gl-on)}"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: "the open cover's Back: one tap is enough, it grows, its arrow flies off as the sheet comes (row 49; measured in \"every course alike\")", since: '3.312.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of [".pf-bk.sw{transform:scale(1.15)}", ".pf-bk.fly{animation:pf-fly calc(.44 * var(--t-rp-tap)) linear both}.pf-bk.fly .li{animation:pf-fly-a calc(.44 * var(--t-rp-tap)) var(--ease-q-out) both}", "@keyframes pf-fly{0%,45%{opacity:1}100%{opacity:0}}", "@keyframes pf-fly-a{to{transform:translate3d(-40px,0,0)}}", "if (el && el.classList.contains('pf-bk')) PF.fly(); PF.shut(); };", "var TAP1_SEL = NAV_SEL + ', .pf-bk, .prof-gear, .pf-me'", "if (el) swEnd = 0;"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'a page of panels: its border and the rules inside are one line, 2 px as every border (3.322.0, the owner, 30 Dec 2026; 1.6 px before), a row\'s value is short (row 50; measured in "every course alike")', since: '3.309.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ["function courseBrief(id) { var c = courseInfo(id); return !c ? '' : c.exam ? c.exam.name : 'Class ' + c.cls + ', ' + (c.board.short || c.board.name); }", "'cards', 'Course', esc(courseBrief(courseOf(u)))", ".menu-meta{flex:0 1 auto;max-width:52%;white-space:nowrap;"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (!/(^|;)--bw-in:var\(--bw-edge\)(;|$)/.test(root) || !/(^|;)--bw-edge:2px(;|$)/.test(root)) e.push('a panel\'s border and its rules must be --bw-edge, 2px');
        return e;
      } }
    ,{ what: 'the marks of the Course (also Topics) and of Edit, straight edges only, and the thin Achievements tile (row 51; the shapes in step 2e, the rest measured in "every course alike")', since: '3.310.0-3.311.0', status: 'FINAL, the owner, 24 Dec 2026',
      test: () => { const e = [];
        for (const line of ["cards: ['M1.6667 11.4944V6.4907L10.7583 1.2417L12.9282 5H7.9245L5 10.0654V17.2679z', 'M6 19V10.3333L8.5019 6H19V19z']", "pen: 'M2 20L3.8627 13.0483L11.7303 5.1806L16.8194 10.2697L8.9517 18.1373zM12.6973 4.2137L14.911 2H17.4555L20 4.5445V7.089L17.7863 9.3027z'", ".li-q{fill-opacity:.4}", "border-radius:var(--r-lg);padding:8px 16px;text-align:left}"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the panels of a short page stand 24 px apart, a card and a notice too (row 52; measured in "the pages behind the You tab")', since: '3.312.1', status: 'FINAL, the owner, 24 Dec 2026; My Goals and Redeem too at the owner\'s request, 30 Dec 2026',
      test: () => { const e = [];
        for (const line of [".lo-in>.menu-group+.menu-group,.lo-in>.card+*,.lo-in>.alert+*,.lo-in>.goal-card+*,.lo-in>.btn+*{margin-top:24px}"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the head of a result sheet: the flag, "+10 XP", the ? and the replay\'s arrow (row 53; the shapes in step 2e, the line, the flag\'s quiet and its edge measured in "every course alike")', since: '3.314.0', status: 'FINAL, the owner, 25 Dec 2026',
      test: () => { const e = [];
        for (const line of [".qr-head .fb-title,.qr-head .fb-xp,.qr-why:not(.tr-replay) .qr-q{height:1em;line-height:0}.qr-head .fb-title:before,.qr-head .fb-xp:before,.qr-why:not(.tr-replay) .qr-q:before{content:'';display:inline-block;height:.85em}", ".fb-xp .xp-p{display:inline-block;position:relative;top:-.05em;margin-right:-.06em}", "--flag:rgba(255,255,255,.34);", "--flag:rgba(20,20,20,.4);", ".qr-flag{flex:none;width:44px;height:44px;margin-left:4px;margin-right:-16px;", "justify-content:center;color:var(--flag)}", ".qz .q-result.try .qr-flag{color:var(--try-x)}", ".qr-flag .li{width:22px;height:22px}", "flag: 'M5 19V3H17L14.1132 8L17 13H7V19zM7 5V11H13.5359L11.8038 8L13.5359 5z'", `'<span class="fb-xp num"><span class="xp-p">+</span>' + it.xp + ' XP</span>'`, 'M7.097 16.114A6.4 6.4 0 1 0 8.238 6.822" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="butt"', 'M4.581 8.696L7.258 3.082L10.732 9.616Z'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (/class="xp-p">\+<\/span>0 XP/.test(html)) e.push('the XP is written whole from the first picture on, with motion and without: never "+0 XP"');   // (3.340.0 it no longer counts up, so no line has to leave the count out)
        return e;
      } }
    ,{ what: 'the four tabs: no wait at a tap, and one tap is enough (row 54; measured in "the long tabs stand ready" and "one tap on a tab is enough")', since: '3.315.0', status: 'FINAL, the owner, 25 Dec 2026',
      test: () => { const e = [];
        for (const line of ["RDY_TABS = ['topics', 'progress'];", "if (o.words === html && o.key === rdyKey()) return o;", "var TAP1_SEL = NAV_SEL + ', .pf-bk, .prof-gear, .pf-me' + ', .nav-item'", "if (el) swEnd = 0;", ".sm-top .icon-btn[data-act=home],.nav-item{touch-action:none}"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'the DP is Settings\' hexagon in every place and every course (row 55; its shape measured as "3.319.0" on the You tab, Edit profile, the DP editor and the cover\'s page)', since: '3.319.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ["--hex:polygon(0 50%,25% 6.66667%,75% 6.66667%,100% 50%,75% 93.33333%,25% 93.33333%);", "--dp:180px;--dh:156px;--dr:189.23px}", ".dpv,.pf-dp,.pe-pic,.pf-shape i:after,.de-gr{-webkit-clip-path:var(--hex);clip-path:var(--hex)}", ".dp-fly{position:absolute;z-index:45;-webkit-clip-path:var(--hex);clip-path:var(--hex);", ".pf-dp:after,.pe-pic:after{border:0;background:var(--rc);-webkit-clip-path:polygon(evenodd,0 50%,25% 6.66667%,75% 6.66667%,100% 50%,", "var DP_LOW = 114, DP_IN = 75, DP_MIN = 13, DP_MAX = 34, DP_ARC = 'M25 136Q90 168 155 136';"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'every sheet\'s buttons as the Quit sheet\'s: the main one grey where Continue stands, the other above it; their press as Check\'s (row 56; measured in "every sheet as the Quit sheet")', since: '3.321.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ["function one(b, cls) { return '<button type=\"button\" class=\"btn ' + cls + '\" data-act=\"' + b[1] + '\"' + (b[2] || '') + '>' + b[0] + '</button>'; }", "return '<div class=\"m-actions qs\">' + (other ? one(other, 'btn-sec' + (bad ? ' bad' : '')) : '') + one(main, 'btn-neutral') + '</div>';", "(o.danger || o.stay ? mBtns(yes, no, o.danger) : mBtns(no, yes))", "no: 'Stay', yes: 'Leave', act: 'quit-yes', stay: true }", "padding-bottom:calc(20px + env(safe-area-inset-bottom));box-shadow:var(--shadow-sheet)}", ".m-actions.qs{flex-direction:column;margin:24px -8px 0 !important}.m-actions.qs .btn{flex:none;min-height:var(--h-btn);font-size:var(--fs-in);padding:8px 24px;margin:0}.m-actions.qs .btn+.btn{margin:12px 0 0}", ".m-actions.qs .btn-sec.bad{color:var(--red)}", ".btn.sink.sink.gone{opacity:0;"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (/class="m-actions(?! qs)[^"]*"/.test(html)) e.push('a sheet has its buttons side by side again');
        if (/<div class="m-actions[^\n]*btn-(primary|danger)/.test(html)) e.push('a sheet has an orange or a filled red button again');
        return e;
      } }
    ,{ what: 'a message is the cover\'s glass, clearer on a plain page, small, with no line and no shadow (row 58; measured in "messages in glass")', since: '3.321.0, 3.332.0', status: 'FINAL, the owner, 31 Dec 2026; the clearer glass 2 Jan 2027',
      test: () => { const e = [];
        for (const line of [".toast{position:absolute;left:0;right:0;bottom:132px;text-align:center;pointer-events:none;visibility:hidden;transition:visibility var(--t-fade) var(--ease-std);z-index:70}", ".toast.show{visibility:visible}.toast.show>span{opacity:1}", ".toast.at-top{bottom:auto;top:56px;top:calc(56px + env(safe-area-inset-top))}", ".toast>span{display:inline-block;max-width:86%;opacity:0;transition:opacity var(--t-fade) var(--ease-std);background:var(--bg);color:var(--ink);border-radius:var(--r-pill);padding:8px 16px;font-size:var(--fs-sm);font-weight:600;line-height:1.4;letter-spacing:var(--ls-sm)}", "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.toast>span{background:var(--cv-gl);-webkit-backdrop-filter:blur(14px) saturate(180%);backdrop-filter:blur(14px) saturate(180%)}}", ".toast .li{margin:-2px 8px 0 -4px;color:var(--toast-star)}", "if (elToast.classList.contains('show') && elToast.firstChild && elToast.textContent !== msg) over(elToast.firstChild, put); else put();", "toastTimer = setTimeout(function () { elToast.classList.remove('show'); }, 2400);", ".toast.clear>span{background:var(--ms-gl);-webkit-backdrop-filter:blur(10px) saturate(180%);backdrop-filter:blur(10px) saturate(180%)}", ".toast.at-head{bottom:auto;top:52px;top:calc(52px + env(safe-area-inset-top))}", "--ms-gl:rgba(255,255,255,.16);", "--ms-gl:rgba(20,20,20,.08);", "--cv-gl:rgba(40,40,40,.68);", "--cv-gl:rgba(255,255,255,.52);"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'a text under a finger fades into the ground and comes straight back, as fast as a key (row 59; filmed in "a text fades under the finger")', since: '3.327.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ['var TEXTS = \'.link,.au-ghost,.au-tos,.au-priv,.au-fix,.au-fgt button,.au-alt button,.prof-bio,.mat-hero .mh-pill', 'WORDS = \'.modal .sh-b,.modal .btn-sec', ', T_KEY = 40,', '{ duration: T_KEY, easing: \'linear\', fill: \'forwards\' }', 'n = PAD_MIN - (Date.now() - o.t);', 'PAD_MIN = 50;', 'go = b && !!b.animate && !calmMotion() && !qStill(),', 'if (!sinkOn) textDown(ev);', 'window.addEventListener(\'pointerup\', textUp, true); window.addEventListener(\'pointercancel\', textUp, true); window.addEventListener(\'pointermove\', textMove, true);'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'one border in the whole app: 2 px in --edge, a state changes its colour, never its width (row 60; every rule is read in step 2h)', since: '3.322.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ['--edge:#363636;--bw-edge:2px;', '--edge:#E5E5E5;', '--bw:var(--bw-edge);--bw-in:var(--bw-edge);--bw-ctl:var(--bw-edge);--ring:0px;--bw-opt:var(--bw-edge);'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'one heading: every page\'s and every sheet\'s name in Roboto Slab 500, 20 px (row 61; every rule is read in step 2f)', since: '3.320.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ['.h1,.sub-title,.m-title,.au-title,.auth-title,.sum-title,.hi-t:not([aria-label]),.mh-title:not([lang]){font-family:var(--font-head);font-size:var(--fs-xl);font-weight:500;line-height:1.25;letter-spacing:0}', '--font-head:\'IOPET Slab\',var(--font-body)'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'a sheet closes smoothly, as one: the sheet, its veil and its row\'s grey go together, on every way out (row 62; filmed in "a sheet closes without a glitch")', since: '3.320.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ['var MODAL_OUT = 240, MODAL_EASE = \'cubic-bezier(.2,.7,.2,1)\';', 'modalGo(c, sheetFar(c.offsetHeight), MODAL_OUT);', 'function sheetFar(h) { return Math.round((h || 1) + 52); }', 'elModal.classList.add(\'going\'); rowLet();', 'y = zR(c).bottom - zR(elModal).bottom;', 'setTimeout(function () { if (elModal.firstChild === c) hideModal(); }, ms + 40);', '.modal::before{transition:background-color var(--m-ot,0ms) var(--m-oe,var(--ease-sheet)),-webkit-backdrop-filter var(--m-ot,0ms) var(--m-oe,var(--ease-sheet)),backdrop-filter var(--m-ot,0ms) var(--m-oe,var(--ease-sheet))}'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'a mirror\'s and a water image\'s letters show their answer one at a time (row 63; filmed in "a mirror\'s letters come one at a time")', since: '3.328.0', status: 'FINAL, the owner, 1 Jan 2027',
      test: () => { const e = [];
        for (const line of ['if (t.at != null && img.t.charAt(t.at) !== t.ch) { t.at = null; home1 = true; }', 'turnOver(f, was, PICK_POP_MS); return f; }, from,', 'if (calm || i >= wrongs.length) next(); else setTimeout(next, FIT_GAP);', 'if (home1 && !calm) setTimeout(next, FIT_STEP); else next();', 'var FIT_SHOW = 640, FIT_GAP = 360;', 'var FIT_STEP = 300;'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: "the cover stays as sharp as the photo itself (row 65; measured in \"the photo as sharp as it was\")", since: '3.326.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ["function coverPx() { var r = zR(elPhone); return [Math.round(photoPx(r.width)), Math.round(photoPx(r.height))]; }", "go(COVER, 'cover:' + COVER.id, p[0], p[1], function (im) { coverPut(COVER, im, null); });", "photoJpg(d, 1, function (b) {", "K.b = K.b || o.big || null;", "photoTrue(cov ? o.from : o.src, K, photoArea(o, W / H), W, H, function (d) {", "var CROP_PX = 2560;"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: "the DP stays as sharp as the photo itself (row 66; measured in \"the photo as sharp as it was\")", since: '3.326.0', status: 'FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ["function dpPx() { return Math.ceil(photoPx(180) - 0.01) + 1; }", "go(HD, HD.id, S, S, function (im) { hdShow(im, null); });", "photoJpg(d, 1, function (b) {", "K.b = K.b || o.big || null;", "photoTrue(cov ? o.from : o.src, K, photoArea(o, W / H), W, H, function (d) {", "var CROP_PX = 2560;"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'Training: a placed piece is dragged back out by touch as it is dragged in (row 28)', since: '3.228.0', status: 'FINAL, the owner, 13 Dec 2026',
      test: () => { const e = [];
        for (const line of ["area.style.touchAction = 'none';", "area.setPointerCapture(ev.pointerId)", "dragOut(Q.big, function (ev) {"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'Training\'s motion, calm and in hand; Check comes ready softly everywhere (row 29)', since: '3.228.0-3.237.0, rise 3.280.0', status: 'FINAL, the owner, 14 Dec 2026; the rise the owner\'s pick R3, 18 Dec 2026',
      test: () => { const e = [];
        for (const line of ['var LIFT_PX = 16, LIFT_MS = 560;', "if (mid) { start(); d.t0 = Date.now();", '.btn-check.rise{animation:q-on var(--t-snap) linear var(--q-ready) backwards,q-up var(--t-rise) var(--ease-swift) calc(var(--q-ready) + var(--q-flat)) backwards}', '--q-flat:0ms;--t-rise:100ms;', '@keyframes q-up{from{box-shadow:0 0 0 transparent;transform:translateY(4px)}}', '.btn-check[disabled],.btn-check[disabled]:active{transform:translateY(4px)}', '--q-ready:30ms;',
                            '.trm-el.turn svg{animation:trm-turn var(--t-fade) var(--ease-std)}', '@keyframes trm-fin{from{fill-opacity:0}}', "chk.classList.add(chk.disabled ? 'fall' : 'rise')", 'function flyHome(p, a) {', 'function settle(p, a) {', "'qr-why hint tr-replay'", 't = setTimeout(take, 160);'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'Every Training teaches its answer step by step, with the result panel and the replay (row 30)', since: '3.243.0-3.244.0', status: 'FINAL, the owner, 14 Dec 2026; the replay\'s tap at once, its own roll, the answer right after it, at the owner\'s request 19 Dec 2026 (3.284.5); the tap 500 ms with the fade and the panel together, the answer 75 ms later, each piece chosen (pop 1.12, 120 ms), carried, set (90 ms), at the owner\'s request 20 Dec 2026 (3.287.0); its whole round seen before the panel and the answer, as in 3.284.5, at the owner\'s request 24 Dec 2026 (3.313.0; measured in the browser: "the replay is seen"); its arrow\'s line as heavy as the ?, the X and the Back, its size and motion as they were, at the owner\'s request 24 Dec 2026 (3.314.0); tried on the phone and locked as in 3.313.0, the owner, 25 Dec 2026',
      test: () => { const e = [];
        for (const line of ["rb.classList.add('rp-go');", "--t-rp-tap:500ms;", "var TR_RP_MS = 500, TR_FADE_MS = 500, TR_RP_GAP = 75, RP_K = 1.15, RP_UP = 0.22;", "way = 360 - a + (a > 90 ? 360 : 0);", "trAway(r, at);", "elPhone.addEventListener('pointerdown', rpDown, true);", ".trm-el.turn.ccw svg{animation-name:trm-turn-b}", ".qz .q-result.tr-away{transform:translateY(var(--away,100vh));transition:transform var(--t-away) var(--ease-std)}", "function trReplay(rb, r, fig, build, here, play, left) {", "function trCopy(el) {", "(it.demo ? ' tr-away' : it.trBack ? ' tr-back' : '')", "r.classList.remove('tr-away'); r.classList.add('tr-back');", "'qr-why hint tr-replay'", 'data-act="tr-replay"', "ACTIONS['tr-replay'] = function () {", 'var FIT_SHOW = 640, FIT_GAP = 360;', "TURN = calm ? 0 : 520;",
                            'var PICK_POP = 1.12, PICK_POP_MS = 120, PICK_SET_MS = 90,', '.trm-el.turn.slow svg{animation-duration:var(--t-dot)}', "again ? 'Well done!' : 'Nice!'", "it.retry || S.trAll0 ? 'Well done!' : 'Nice!'", 't = setTimeout(take, 160);', 'function trTry(h) {', 'function trRpIcon() {', 'M7.097 16.114A6.4 6.4 0 1 0 8.238 6.822" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="butt"', 'M4.581 8.696L7.258 3.082L10.732 9.616Z', '--t-rp:1600ms;', '@keyframes tr-rp{0%{transform:none}18%,62%{transform:scale(1.15)}80%,100%{transform:none}}', '@keyframes tr-rp-q{0%,18%{transform:none}62%,100%{transform:rotate(-360deg)}}', '.busy .spin{width:26px', '.qz .qr-why.tr-replay,.qz .qr-why.tr-replay:focus,.qz .qr-why.tr-replay:focus-visible{outline:none}'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (/[}\n]\.spin\{/.test(html) || /classList\.add\('spin'\)/.test(html)) e.push('the replay tap must not wear the busy spinner (3.259.0, FINAL)');
        return e;
      } }
    ,{ what: 'A button presses as a real one, everywhere (row 31)', since: '3.248.0-3.253.0, Check 3.280.0, speed 3.282.0', status: 'FINAL, the owner, 14 Dec 2026; Check\'s sink the owner\'s pick S3, 18 Dec 2026; speed (pick A: no rest, Check 100 ms with a ring, Continue at once, a key on Try again kept) at the owner\'s request, 18 Dec 2026; Check still under the finger, grey as it lifts (3.283.0, Brilliant\'s Submit) at the owner\'s request, 18 Dec 2026; the main button of a sheet and of an end page as Check at the owner\'s request, 30 Dec 2026 (3.321.0)',
      test: () => { const e = [];
        for (const line of ['--t-press-dn:90ms;', '.btn:not([disabled]):active,.btn.prs{transition-duration:var(--t-press-dn)}', 'var PRESS_DN = 90, PRESS_WAIT = 0, pressEl = null, pressT0 = 0;',
                            "ev.target.closest('.btn') : null;", "elPhone.addEventListener('pointerdown', pressDown, true);", "elPhone.addEventListener('click', pressClick, true);",
                            'w = Math.max(0, PRESS_DN - (Date.now() - pressT0)) + PRESS_WAIT;', 'var pressPass = null, padT = 0, sinkOn = false, CHECK_SINK = 100;', "if (asCheck(b)) { checkSink(b, 0); return; }", "return b.classList.contains('btn-check') || !!((b.classList.contains('btn-neutral') || b.classList.contains('plain')) && b.closest('.m-actions.qs,.m-col,.end-ck'));",
                            '.btn-check.sink:after{content:"";position:absolute;inset:0;margin:auto;width:18px;height:18px;', "key = act && act.getAttribute('data-act') === 'gk' ? act.getAttribute('data-k') : null;", 'ACTIONS.retry = function (pos, key) {', 'function checkSink(b, w) {', '.sinking>.btn:not(.sink){opacity:.35;pointer-events:none;',
                            '.btn-primary:active,.btn-primary.prs{transform:translateY(4px);box-shadow:0 0 0 var(--purple-dark)}',
                            '.qz .q-dock .btn-check:not([disabled]):active,.qz .q-dock .btn-check.prs{transform:none;box-shadow:0 4px 0 var(--neutral-lip)}', '@keyframes ck-sink{from{transform:none;box-shadow:0 4px 0 var(--neutral-lip)}}', '.qz .q-dock .q-ghost .btn.btn.btn,.btn.btn.btn.btn[disabled]{background-image:none;text-shadow:none}', "if (pressEl && !asCheck(pressEl)) pressEl.classList.add('prs');",
                            '.qr-go.ok:active,.qr-go.ok.prs{transform:translateY(4px);box-shadow:0 0 0 var(--good-lip)}',
                            '.qz .q-dock .q-skip:active,.qz .q-dock .q-skip.prs{transform:translateY(2px);box-shadow:var(--edge-in)}'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (html.includes('PRESS_MIN') || /translateY\(3px\);box-shadow:0 1px 0/.test(html)) e.push('a light tap must press, and a press must go its whole edge');
        return e;
      } }
    ,{ what: 'The XP coin\'s and the keypad\'s sounds, and Continue that moves one step (row 32)', since: '3.264.12-3.264.19, key 3.278.0, soft 3.317.0, a real key 3.323.0', status: 'FINAL, the owner, 16 Dec 2026; the key the owner\'s pick A (Tactile), 17 Dec 2026, made soft at the owner\'s request, 25 Dec 2026, a real key, short, a little heavy and quiet, at the owner\'s request, 29 to 31 Dec 2026; this key FINAL, the owner, 31 Dec 2026',
      test: () => { const e = [];
        for (const line of ["tone(988, 0, 0.11, 0.06, 'sine', 0.002); tone(1976, 0, 0.06, 0.012, 'sine', 0.002); tone(494, 0, 0.1, 0.03, 'sine', 0.003);",
                            "tone(1319, 0.075, 0.5, 0.065, 'sine', 0.002); tone(2638, 0.075, 0.22, 0.012, 'sine', 0.002); tone(3957, 0.075, 0.1, 0.004, 'sine', 0.002);",
                            "tone(659, 0.075, 0.42, 0.04, 'sine', 0.004); tone(330, 0.075, 0.34, 0.035, 'sine', 0.006);",
                            "else if (kind === 'key') playKey();", 'loadSounds(); setTimeout(keyLoad, 200);',
                            'Q_LOCK_MS: 100,', "lock(Math.max(e.s === 'practice' ? CONFIG.Q_LOCK_MS : CONFIG.NAV_LOCK_MS, offMs));"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        const coin = (html.match(/kind === 'coin'\) \{[\s\S]*?\n    \}/) || [''])[0];
        if (!coin || /hiss\(|5340/.test(coin)) e.push('the XP coin has no noise and no metal ring (3.264.19, the owner)');
        /* 3.323.0 (the owner, 29 Dec 2026: "sweet, but not a keypad: a drum, or artificial"; 30 Dec: "very sharp", "no knock-knock"; 31 Dec, on a key he finds sweet: "in that manner, a little
           heavier; its loudness is right, no more") Here the app's own code unpacks and plays the key, and it is listened to: the locked recording; a tick at once and a tock 7 ms after it, one
           press to an ear; its body from 400 to 1,200 Hz; as quiet as it was asked for; over in 30 ms, no way up after it; a new key hushes the last at once, and two thumbs in one
           moment are 20 ms apart; never the same twice running */
        const a = html.indexOf('var KEY_RATE = '), z = html.indexOf('function tone(freq,'), played = [], box = { Math, window: { atob: s => Buffer.from(s, 'base64').toString('latin1') } };
        if (a < 0 || z < a) return e.concat('the key\'s sound was not found');
        box.actx = { currentTime: 0, destination: {}, createBuffer: (n, len, rate) => { const d = new Float32Array(len); return { rate, d, getChannelData: () => d }; },
          createBufferSource: () => { const s = { connect: g => { s.g = g; }, start: t => { s.at = Math.max(t, box.actx.currentTime); played.push(s); } }; return s; },
          createGain: () => { const g = { ev: [], connect: d => { g.out = d; }, gain: { setValueAtTime: (v, t) => g.ev.push([t, v]), linearRampToValueAtTime: (v, t) => g.ev.push([t, v]) } }; return g; } };
        try { require('vm').runInNewContext(html.slice(a, z) + '\nkeyLoad(); this.keys = KEYS; this.data = KEY_DATA; this.play = playKey;', box); box.actx.currentTime = .5; box.play(); box.play(); } catch (x) { return e.concat('the key\'s sound cannot be played: ' + x.message); }
        if (box.keys.length !== 5 || require('crypto').createHash('sha256').update(box.data.join('')).digest('hex') !== '7faec1191a1f74d5906449726e997350ca7842e62b3bdf6852ab978fa7ac0527') e.push('the key is not the five recordings that were locked (KEY_DATA)');
        box.keys.forEach((b, i) => { const d = Array.from(b.d), N = 4096, P = [], abs = d.map(Math.abs), top = Math.max(...abs), at = f => Math.round(f * b.rate / 1000), peak = (f, t) => Math.max(0, ...abs.slice(at(f), at(t))) / top;
          for (let k = 1; k < N / 2; k++) { const c = 2 * Math.cos(2 * Math.PI * k / N); let u = 0, v = 0; for (const x of d) { const t = x + c * u - v; v = u; u = t; } P.push([k * b.rate / N, u * u + v * v - c * u * v]); }   // (its spectrum, a line every 12 Hz)
          const all = P.reduce((t, x) => t + x[1], 0), part = (f, t) => P.reduce((q, x) => q + (x[0] >= f && x[0] < t ? x[1] : 0), 0) / all, tock = abs.indexOf(top) / at(1),
            say = 'key ' + (i + 1) + ': top ' + top.toFixed(3) + ' at ' + tock.toFixed(1) + ' ms, its tick ' + peak(0, 2.5).toFixed(2) + ', from 12 ms on ' + peak(12, 99).toFixed(2) + ', from 18 ms on ' + peak(18, 99).toFixed(2) + ', body ' + (100 * part(400, 1200)).toFixed(0) + ' %, over 4 kHz ' + (100 * part(4000, 24000)).toFixed(0) + ' %';
          if (!(b.rate === 48000 && top > .11 && top < .125 && tock > 7.9 && tock < 8.9 && peak(0, 2.5) > .45 && peak(0, 2.5) < .65 && peak(5, 6.5) < .12 && peak(12, 18) < .35 && peak(18, 99) < .06 && peak(30, 99) < .03 && part(400, 1200) > .5 && part(400, 1200) < .65 && part(4000, 24000) < .22 && d[0] === 0 && d[d.length - 1] === 0)) e.push(say + '; it must stay a tick and a tock, short, a little heavy, quiet (row 32)'); });
        if (played.length !== 2 || played[0].at !== .5 || Math.abs(played[1].at - .52) > 1e-9) e.push('a key sounds in its own moment, and of two thumbs at once the second 20 ms after the first: ' + played.map(s => s.at).join(', '));
        const hush = played[0] && played[0].g.ev; if (!hush || hush.length !== 2 || hush[1][1] !== 0 || Math.abs(hush[0][0] - .52) > 1e-9 || hush[1][0] - hush[0][0] > .0011) e.push('a new key hushes the last one within 1 ms');
        for (const gaps of [[0, 0, 200], [1], [3], [8], [15], [30], [66], [71], [90], [140], [0, 40, 5, 70, 20, 1, 110]]) {   // two thumbs at every distance: what the phone is given, added up
          played.length = 0; box.actx.currentTime = 1; for (let k = 0; k < 40; k++) { box.play(); box.actx.currentTime += gaps[k % gaps.length] / 1000; }
          const sum = new Float64Array(48000 * 7); let same = 0;
          played.forEach((s, k) => { const d = s.buffer.d, n = d.length; if (k && s.buffer === played[k - 1].buffer) same++; if (s.g.out !== box.actx.destination) same += 100;
            for (let i = 0, o = Math.round((s.at - 1) * 48000); i < n; i++) { const t = s.at + i / 48000, q = s.g.ev, g = q.length < 2 || t <= q[0][0] ? 1 : t >= q[1][0] ? q[1][1] : q[0][1] + (q[1][1] - q[0][1]) * (t - q[0][0]) / (q[1][0] - q[0][0]); sum[o + i] += g * d[i]; } });
          const top = sum.reduce((q, x) => Math.max(q, Math.abs(x)), 0); if (top > .14 || same) e.push('keys ' + gaps.join(', ') + ' ms apart: ' + (same ? 'the same key twice running, or not straight to the phone' : 'together ' + top.toFixed(2) + ' of full scale, louder than one key')); }
        if (/keyBurst|thock\(|hiss\(/.test(scripts.join('\n'))) e.push('the harsh key of 3.278.0 stays gone (keyBurst, thock, hiss)');
        return e;
      } }
    ,{ what: 'the four icons of the bottom bar, the owner\'s own drawings: Home, Topics, Progress, You (row 64; as worked out in step 2e, their place and size measured in "every course alike")', since: '3.325.0, You cut below 3.329.0, Brilliant\'s size 3.333.0, You\'s cut 3.335.0', status: 'FINAL, the owner, 31 Dec 2026; You cut below at the owner\'s request, 1 Jan 2027, in the shape he picked, 2 Jan 2027; as large as Brilliant\'s at the owner\'s request, 2 Jan 2027',
      test: () => { const e = [], nav = (html.match(/<nav class="bottom-nav"[\s\S]*?<\/nav>/) || [''])[0];
        for (const [tab, svg] of [
          ['home', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.097L23.8656 9.7178L19.3333 23.6667H14.3333V16.3333H9.6667V23.6667H4.6667L0.1344 9.7178z"/></svg>'],
          ['topics', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path class="li-q" d="M0.3333 13.8517V7.3084L12.2224 0.4442L14.8527 5H8.3094L4.3333 11.8868V20.7799z"/><path d="M6 23.6667V12.3333L9.2717 6.6667H23V23.6667z"/></svg>'],
          ['progress', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M0.6667 23.6667V10.3333H6.3333V23.6667zM8.6667 23.6667V3.6667H15.3333V23.6667zM17.6667 23.6667V10.3333H23.3333V23.6667z"/></svg>'],
          ['profile', '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.7143 0.6667H15.2857L16.9286 4.7738L16.1071 8.2024L13.6429 10.6667H10.3571L7.8929 8.2024L7.0714 4.7738zM9.5357 23.6667L1.3333 15.4643V13.7738L4.6071 9.6667H7.0001L9.6668 12.3333H14.3332L16.9999 9.6667H19.3929L22.6667 13.7738V15.4643L14.4643 23.6667z"/></svg>']])
          if ((nav.match(new RegExp('data-tab="' + tab + '">\\s*<span class="nav-ic"><i class="nv" aria-hidden="true"><i><b></b></i><i><b></b></i></i>(<svg[\\s\\S]*?<\\/svg>)<\\/span>')) || [])[1] !== svg) e.push('the bar\'s ' + tab + ' is not the icon that was locked');
        for (const line of ['.nav-item svg{position:relative;display:block;width:24px;height:24px}'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
    ,{ what: 'A Venn of three in red, green and blue on a space-grey card, matte, the lit parts with one short shadow together (row 33)', since: '3.266.0, premium 3.268.0, refined 3.273.0, zero glow 3.274.0, one shadow 3.281.0', status: 'FINAL, the owner, 17 Dec 2026; refined at the owner\'s request, 17 Dec 2026 (3.273.0); one shadow at the owner\'s request, 18 Dec 2026 (3.281.0); the Training\'s Venn as a counting figure (no card, thin grey circles, bigger, the lit parts one shape with the ink edge and one shadow outside) at the owner\'s request, 20 Dec 2026 (3.291.0); its edge drawn on the circles\' own path, so it meets the grey lines clean, at the owner\'s request, 21 Dec 2026 (3.291.1)',
      test: () => { const e = [];
        for (const line of ['var VN_VB = [45, 20, 150, 144];', '.gv-sel{filter:var(--tr-drop)}', 'for (k = 0; k < 3; k++) h += seg(k, function (pi, po) { return \'gv-ed\' + (lit(pi) !== lit(po) ? \' on\' : \'\'); });', 'function vnTrain(lab, on, live, won) {', '--gv-l0:#EE3B45;--gv-l1:#4CB85A;--gv-l2:#3F63D8;--gv-l3:#F5D547;--gv-l4:#3FC4E0;--gv-l5:#C452C0;--gv-l6:#FFFFFF;--gv-h0:#EE3B45;--gv-h1:#4CB85A;--gv-h2:#3F63D8;--gv-h3:#F5D547;--gv-h4:#3FC4E0;--gv-h5:#C452C0;--gv-h6:#FFFFFF;',
                            '--gv-c1:#33353A;--gv-c2:#2A2C30;',
                            '--fv3-n0:#7A1219;--fv3-n1:#0B5A34;--fv3-n2:#12307A;--fv3-n3:#6B5208;--fv3-n4:#0A5A66;--fv3-n5:#6E1563;--fv3-n6:#4A4A5A;',
                            '.gv-l{font-family:var(--font-body);font-weight:500;letter-spacing:.02em;pointer-events:none;opacity:.85}',
                            '.gv-in{fill:var(--gv-tl);font-weight:600;transition:fill var(--t-dot) var(--ease-std)}.gv-in.on{fill:var(--gv-tx)}', '--gv-tx:#000000;--gv-tl:#E4E5E8;',
                            '<filter id="gvps" x="-10%" y="-10%" width="120%" height="125%"><feGaussianBlur in="SourceAlpha" stdDeviation=".4"/><feOffset dy="1"/><feComponentTransfer><feFuncA type="linear" slope=".3"/></feComponentTransfer></filter>',
                            '\'<g filter="url(#gvps)">\' + layer(function (k) { return \' class="gv-sh\' + (on(k) ? \' on\' : \'\') + \'"\'; }) + \'</g>\' +', '.gv-sh{fill:var(--gv-tx);pointer-events:none}.gv-sh.on{opacity:1}.gv-d.lit,.gv-t.lit.lit{opacity:0;transition:opacity 0s var(--t-dot)}', '[[74, 60], [166, 60], [120, 136]]',
                            '<feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feOffset dy="3"/><feComponentTransfer><feFuncA type="linear" slope=".22"/>',
                            '.gv-r,.gv-b,.gv-sh{opacity:0;transition:opacity var(--t-dot) var(--ease-std)}',
                            "vnBody(l, function () { return true; }, function () { return false; }, v, [-30, 0, 300, 186], 12)",
                            'vnTrain(g.lab, function (k) { return !!it.on[k]; }, function (k) { return ask && !it.lockR[k]; }, won)',
                            '.fig .fv3-n{font-weight:600}', '.q-text .fig .gv-l{font-weight:600}', 'function vnFigFs(f) {', '.qz.fit1>.q-body.kp,.qz.fit2>.q-body.kp{margin-top:16px}'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (/class="gv-e"/.test(html)) e.push('no lines on the circles (3.273.0, the owner)');
        if (/gvps[^']*in="SourceGraphic" stdDeviation/.test(html)) e.push('zero glow: a part\'s shadow is never made of its own colour (3.274.0, the owner)');
        if (/gvps[^']*feMergeNode in="SourceGraphic"/.test(html) || /class="gv-r[^;]*filter="url\(#gvps\)"/.test(html)) e.push('one shadow under the whole figure, none on a part of its own (3.281.0, the owner)');
        return e;
      } }
    ,{ what: 'the sound of Continue: the whole tick of the owner\'s recording, exactly, a little louder; nothing added, nothing left out (row 67; touched and listened to in "Continue is heard")', since: '3.331.0, exactly as the recording 3.338.0', status: 'FINAL, the owner, 2 Jan 2027; changed at the owner\'s request, 2 Jan 2027',
      test: () => { const e = [], a = html.indexOf('function waveSnd('), z = html.indexOf('function playGo()', a), r = 48000;
        for (const line of ['var GO_MS = 50, GO_LOUD = 1.6, GO_SND = null, GO_WAVES = [', 'function goLoad() { if (actx && !GO_SND) GO_SND = waveSnd(GO_WAVES, GO_MS, GO_LOUD); }', 's = actx.createBufferSource(); s.buffer = GO_SND; s.connect(actx.destination); s.start(t);',
                            "else if (kind === 'go') playGo();", "go:        { s: 'go' },", "if (b && on) { goHeard = true; sense('go'); }", 'function pressDown(ev) {\n  goDown(ev);'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (a < 0 || z < a) return e.concat('the sound of Continue was not found');
        let d = []; try { require('vm').runInNewContext(html.slice(a, z) + '\ngoLoad();', { Math, actx: { sampleRate: r, createBuffer: (c, n) => { d = new Float32Array(n); return { getChannelData: () => d }; } } }); } catch (x) { return e.concat('the sound of Continue cannot be made: ' + x.message); }
        // what the owner's four recordings have in common, measured: how high it goes in each of its first 20 ms (at the app's loudness, 1.6 times theirs)
        const rec = [.002, .006, .01, .02, .19, .255, .152, .016, .019, .006, .008, .006, .007, .005, .006, .008, .01, .005, .007, .006];
        rec.forEach((v, i) => { let m = 0; for (let k = i * 48; k < i * 48 + 48; k++) m = Math.max(m, Math.abs(d[k])); if (!(Math.abs(m - v) <= .006)) e.push('the sound of Continue is not the recording\'s: ' + m.toFixed(3) + ' of full scale in its ms ' + (i + 1) + ', the recording has ' + v); });
        if (soundSha('var GO_MS = ', '/* 3.338.0 (the owner, 2 Jan 2027, on a recording of a right answer') !== 'f16b2cf37ac0eeecb799ba1a8518cb60d2dc660cb87e21fa4829a875f9d037e8') e.push('the sound of Continue is not the one that was locked');
        return e;
      } }
    ,{ what: 'the sound of a right answer: the owner\'s recording, exactly, at the loudness they picked; a soft knock and four pairs of notes that rise (row 70; that it is heard once, at Check: "Continue is heard")', since: '3.338.0', status: 'FINAL, the owner, 2 Jan 2027',
      test: () => { const e = [];
        for (const line of ['var OK_MS = 600, OK_LOUD = 3.2, OK_SND = null, OK_WAVES = [', 'function okLoad() { if (actx && !OK_SND) OK_SND = waveSnd(OK_WAVES, OK_MS, OK_LOUD); }',
                            'function playOk() { var s; okLoad(); s = actx.createBufferSource(); s.buffer = OK_SND; s.connect(actx.destination); s.start(actx.currentTime); }', "else if (kind === 'ok') playOk();", "correct:   { s: 'ok',"])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        { const from = html.indexOf('function waveSnd('), to = html.indexOf('function playOk()', from), r = 48000;   // 3.338.0 the sound itself, drawn by the app's own code and listened to
          if (from < 0 || to < from) e.push('the sound of a right answer was not found');
          else { let d = []; const box = { Math, actx: { sampleRate: r, createBuffer: (c, n) => { d = new Float32Array(n); return { getChannelData: () => d }; } } };
            require('vm').runInNewContext(html.slice(from, to) + '\nokLoad();', box);
            const top = (x, y) => { let m = 0; for (let i = Math.round(x * r); i < Math.min(d.length, Math.round(y * r)); i++) m = Math.max(m, Math.abs(d[i])); return m; };
            // the four pairs, each at its moment: how strong a wave of that pitch stands in the 60 ms after it
            const pitch = (hz, at) => { let u = 0, v = 0; for (let i = 0; i < r * .06; i++) { const x = d[i + Math.round(at * r / 1000)] * (1 - Math.cos(2 * Math.PI * i / (r * .06))), w = 2 * Math.PI * hz * i / r; u += x * Math.sin(w); v += x * Math.cos(w); } return Math.hypot(u, v) * 2 / (r * .06); };
            for (const [at, lo, hi] of [[55, 155, 348], [135, 232, 522], [235, 311.5, 391.5], [318, 466, 587]]) for (const hz of [lo, hi]) if (!(pitch(hz, at) > .03)) e.push('the sound of a right answer: its note of ' + hz + ' Hz is not heard at ' + at + ' ms');
            if (Math.abs(top(0, 1) - .78) > .02) e.push('the sound of a right answer must top at .78 of full scale (the owner\'s pick, B), it is ' + top(0, 1).toFixed(3));
            if (top(0, .0003) > .016 || top(.5, 1) > .016 || Math.abs(d[d.length - 1]) > .0016) e.push('the sound of a right answer starts from silence and is over after half a second');
            const sha = soundSha('var OK_MS = ', 'function playOk()'); if (sha !== 'bb50703b0e7c3e165f8e08120f57948c189be2a9cd25466f247b3fc50a7894d3') e.push('the sound of a right answer is not the one that was matched to the owner\'s recording');
          } }
        return e;
      } }
    ,{ what: 'the Back\'s arrow, and its change into the X and back: its strokes only slide, 300 ms (row 68; the drawing, the motion and the hand-over to the pixel measured in "every course alike")', since: '3.305.3, 3.307.1', status: 'FINAL, the owner, 2 Jan 2027',
      test: () => { const e = [];
        for (const line of ['arrow: \'<g stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter"><path d="M11 7.71L6.71 12L11 16.29"/><path d="M6.71 12H18.7"/></g>\'',
                            "var NAV_MS = 300, NAV_EASE = 'cubic-bezier(.35,.1,.55,1)';", 't = { duration: NAV_MS, easing: NAV_EASE, fill: \'both\' };',
                            "var NAV_PART = [['M16.29 7.71L12 12L16.29 16.29', -5.29, 0], ['M7.71 7.71L12 12', -1, 4.29], ['M7.71 16.29L12 12', -1, -4.29]], NAV_SHAFT = ['M6.71 12H18.7', 6.71, 5.29, 11.99];",
                            "end = box.animate([{ visibility: 'visible' }, { visibility: 'visible' }], { duration: ms });", 'if (svg) btn.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms });', 'ms = fly ? TR_RP_MS * 0.44 : NAV_MS;', 'if (nav) { navMorph(nav);'])
          if (!html.includes(line)) e.push('the app must keep: ' + line);
        if (rule('.icon-btn[data-act=back] .li,.icon-btn[data-act=quit] .li,.tr-x .li') !== 'width:30px;height:30px') e.push('the Back must be drawn 30 px, by one rule with the X');
        return e;
      } }
    ,{ what: 'every Back and every X stands alone; its round of glass comes with the finger, and goes with the tap (row 69); the ? and the replay stand in the same glass (rows 13, 30; place, size, glass and motion measured in "every course alike")', since: '3.334.0, 3.337.0, 3.339.0', status: 'FINAL, the owner, 2 Jan 2027; the glass, only on the tap, then simple, at the owner\'s request the same day',
      test: () => { const e = [], of = x => ['.icon-btn[data-act=back]', '.icon-btn[data-act=quit]', '.tr-x', '.sm-top .icon-btn[data-act=home]'].map(m => m + x).join(',');
        if (!html.includes(of('') + '{border:0;background:none;color:var(--ink);transition:transform calc(.22 * var(--t-rp-tap)) var(--ease-std)}')) e.push('every Back and X must stand alone, in ink, by one rule');
        if (!html.includes(of('::before') + "{content:'';position:absolute;top:0;right:0;bottom:0;left:0;border-radius:50%;background:var(--lg);opacity:0;transition:opacity calc(.22 * var(--t-rp-tap)) var(--ease-std)}") || !html.includes(of('.sw::before') + ',' + of('.lit::before') + '{opacity:1}')) e.push('its round of glass must be unseen until the finger is down');
        if (!html.includes('border-radius:var(--r-pill);background:var(--lg);font-size:var(--fs-md);font-weight:700;color:var(--ink)}')) e.push('the ? and the replay must stand in the same glass (--lg)');
        for (const t of ['--lg:radial-gradient(closest-side,rgba(255,255,255,.061) 45%,rgba(255,255,255,.07) 65%,rgba(255,255,255,.089) 78%,rgba(255,255,255,.12) 88%,rgba(255,255,255,.156) 95%,rgba(255,255,255,.19) 100%);', '--nm-lg:radial-gradient(closest-side,rgba(20,20,20,.031) 45%,rgba(20,20,20,.037) 65%,rgba(20,20,20,.051) 78%,rgba(20,20,20,.074) 88%,rgba(20,20,20,.1) 95%,rgba(20,20,20,.125) 100%);', '--lg:var(--nm-lg);']) if (!html.includes(t)) e.push('the glass must stay, clear in its middle, its edge cut clean: ' + t);
        for (const t of ['.hi .au-top .icon-btn::before,.nav-morph .nm-gls{-webkit-backdrop-filter:blur(6px) saturate(180%);backdrop-filter:blur(6px) saturate(180%)}}', "if (!svg) d.className += ' nm-gls';"]) if (!html.includes(t)) e.push('it must blur only where something lies under it: ' + t);
        if (rule('.icon-btn[data-act=back].sw,.icon-btn[data-act=quit].sw,.tr-x.sw,.sm-top .icon-btn[data-act=home].sw') !== 'transform:scale(1.15)') e.push('under the finger they must grow to 1.15, as the cover\'s');
        for (const line of ["elPhone.addEventListener('pointerdown', navSwell, true);", 'ACTIONS.back = function (el) { navTapped(el); appBack(); };', 'ACTIONS.quit = function (el) { navTapped(el); askQuit(); };', "{ transform: 'translate3d(-40px,0,0)' }], { duration: ms, easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }"]) if (!html.includes(line)) e.push('the app must keep: ' + line);
        return e;
      } }
  ];
  // 3.152.0 (the owner, 7 Dec 2026), every course: the page never moves when Check is pressed or Try again goes; the question from the top, the answers at the bottom
  { const P = '.phone:not(.wide) .page.practice.qz:not(.paper)';
    if (!html.includes(P + '>.q-dock.res{margin-top:-100vh;padding:calc(100vh + 88px) 0 calc(20px + env(safe-area-inset-bottom));overflow:hidden;pointer-events:none}') || !html.includes(P + '>.q-dock.res>.q-result{position:absolute;left:0;right:0;bottom:0}') || !html.includes(P + '>.q-body{margin-bottom:auto}' + P + '>.opts,' + P + '>.gm{margin-bottom:24px}')) bad('a set: the dock must keep one height and the answers stand at the bottom (3.152.0)'); else ok('a set: one dock height, the answers at the bottom (3.152.0)'); }
  for (const f of FINAL) { const e = f.test(); if (e.length) bad('FINAL (' + f.since + ', ' + f.status + ') ' + f.what + ': ' + e.join('; ')); else ok('FINAL holds: ' + f.what + ' (' + f.since + ', ' + f.status + ')'); }
})();

// 2e. THE MARKS OF STRAIGHT EDGES (3.311.0, the owner's own drawings, DESIGN.md §12.13 "Sharp edges"): the Course, which is also Topics, and the pencil; the flag, and the replay's arrow (round, as it rolls), since 3.314.0; Home, since 3.316.0
{ const M = require(path.join(ROOT, 'tools', 'icon-kit', 'settings', 'marks.js')), e = [], one = (n, d) => { if (html.split(d).length !== 2) e.push(n + ': not in index.html exactly once as in marks.js'); if (/[^MLHVz\d. ]/.test(d)) e.push(n + ': not straight edges only'); };
  one("a row's back card", M.row[0]); one("a row's front card", M.row[1]); one("the bar's back card", M.bar[0]); one("the bar's front card", M.bar[1]); one('the pencil', M.pen); one('the flag', M.flag); one('Home', M.home); one('You', M.you); one('Progress', M.barsNav); one('Progress on its empty page', M.bars);
  if (!html.includes('<path d="' + M.replay.arc + '" fill="none" stroke="currentColor" stroke-width="' + M.replay.line + '" stroke-linecap="butt"/><path d="' + M.replay.head + '" fill="currentColor"/>')) e.push("the replay's arrow is not as in marks.js");
  for (const line of ["cards: { q: SHARP.cards[0], n: SHARP.cards[1], t: SHARP_T }", "pencil: { n: SHARP.pen, t: SHARP_T }", "flag: { n: SHARP.flag, t: SHARP_T }", "fill-rule=\"evenodd\" stroke=\"none\" d=\"' + SHARP.flag + '\"/>'", 'justify-content:center;color:var(--flag)}', "'cards', 'Course',", ": 'cards', 22)", '.co-ico .li{color:var(--ink)}', '.li-q{fill-opacity:.4}']) if (!html.includes(line)) e.push('the app must keep: ' + line);
  if ((html.match(/li\('book'/g) || []).length !== 1 || (html.match(/M5 18\.5V6a2\.5/g) || []).length !== 1) e.push("the book is Learning's only; the Course and the Topics tab are the two cards");
  if (e.length) bad('the marks of straight edges: ' + e.join('; ')); else ok("the marks of straight edges, the Course, the pencil, the flag, Home, Progress and You, and the replay's arrow are as worked out in marks.js"); }

// 2g. NO SMALL GLITCH (3.320.0, the owner, DESIGN.md §7 "Nothing changes in one picture"): most of it is looked at in the browser below; these are the places a check cannot easily come to (a sheet that asks for the
// password, a code's page, a full paper's Submit sheet, a celebration, the DP editor, a Training's figures). Not FINAL: to do it another way, film it first, then change the line here and in DESIGN.md
{ const e = []; for (const [what, ...lines] of [
    ["a sheet's or a page's line for what is wrong makes room softly", 'function over(el, change) {', 'function modalErr(msg) {', "{ codeErr(el, msg); return; }"],
    ['the "please wait" veil comes softly and late', '.busy.show{display:flex;animation:scr-in var(--t-fade) var(--ease-std) var(--t-state) backwards}', '.busy.show.out{opacity:0;'],
    ["a paper's Submit sheet comes over its buttons and goes down", "paperEnd('ck');", 'function paperShut(old, sc) {', 'paperShut('],
    ['the celebration fades out', "c.classList.add('off'); setTimeout(gone, 240);"],
    ['another message goes over the one that is shown', "if (elToast.classList.contains('show') && elToast.firstChild && elToast.textContent !== msg) over(elToast.firstChild, put); else put();"],
    ["Admin's rows of choices", "segAnew('adm-pack'); };", "segAnew('adm-n'); };"],
    ["the DP editor's words go over from step to step, not as it opens", 'if (D.seen && !calmMotion())'],
    ["a game's pieces go on from what was seen", 'gFly(before); gGoOn(looks);'],
    ["a Training's figure goes on from what was seen; what gives its place up glides home", 'var m = trSeen(); paint(true); trOn(m);', 'flyHome(p, was[k]);', 'goHome(old, was);'],
  ]) for (const l of lines) if (!html.includes(l)) e.push(what + ': ' + l);
  if (e.length) bad('no small glitch: gone from the app: ' + e.join('; ')); else ok('no small glitch: what makes each change go on from what is seen is in its place'); }

// 2g, 2. A PAGE THAT ONLY COMES OR GOES HAS NO WORK INSIDE IT (3.341.0, the owner, 2 Jan 2027: "no lag, no flicker", DESIGN.md §7 "The tabs in motion"): a rule that reaches into a page by the class of its box
// makes the browser look at each of its parts again in the tap (Topics has 2,900), and a second layer on the page's ground is drawn over its whole length. What moves inside a page has a class of its own there
{ const css = ((html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '').replace(/\/\*[\s\S]*?\*\//g, ''), e = [];
  for (const m of css.matchAll(/([^{}]+)\{/g)) for (const q of m[1].split(',')) if (/\.scr-(in|out|off|rdy|up|hold)(?![\w-])[^ >~+]*[ >~+]+\S/.test(q.trim())) e.push(q.trim());
  if (!css.includes('.bg-auth,.bg-dash,.bg-topics,.bg-progress,.bg-profile,.bg-practice{background:var(--bg)}')) e.push("the pages' ground is one plain colour");
  if (e.length) bad('a page that only comes or goes has no work inside it: ' + e.slice(0, 4).join('; ')); else ok('a page that only comes or goes has no work inside it'); }

// 2h. ONE BORDER (3.322.0, the owner, 30 Dec 2026, FINAL 31 Dec 2026, DESIGN.md §0 row 60, §2 "One border"): every border at rest is --bw-edge (2 px) in --edge. A border may take a colour that says something (chosen, right, wrong, in use), never another width
{ const css = ((html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '').replace(/\/\*[\s\S]*?\*\//g, ''), e = [];
  if (!css.includes('--edge:#363636;--bw-edge:2px;') || !/--edge:#E5E5E5;/.test(css)) e.push('--edge must be #363636 (dark) and #E5E5E5 (light), --bw-edge 2px');
  if (css.includes('--g-line:var(--outline)')) e.push('the sign-in buttons by day must be --edge');
  if (!css.includes('--bw:var(--bw-edge);--bw-in:var(--bw-edge);--bw-ctl:var(--bw-edge);--ring:0px;--bw-opt:var(--bw-edge);')) e.push('every other width must be --bw-edge');
  // not borders: glass rims, a spinner, a gap in the page's colour, an icon's own dot, a drawing's dashed line, the line on a photo, an arrow made of borders
  const not = /^(\.phone$|\.cele-badge$|\.toast>span|\.busy \.spin|\.pe-ed$|\.co-state:before|\.course-pill:after|\.trm-mline|\.trm-mfig|\.crop-dp|\.btn-check\.sink:after|\.qz \.q-dock \.q-ghost\.ck)/;
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const n = m[1].trim(); if (not.test(n)) continue; for (const d of m[2].split(';').map(x => x.trim())) {
    const b = /^border(?:-top|-right|-bottom|-left)?:(.+)$/.exec(d); if (b && !/^(0|none)( !important)?$/.test(b[1]) && !/^var\(--bw-(edge|in|ctl|opt)\) |^var\(--bw\) |^2px solid |^4px solid var\(--rl\)/.test(b[1])) e.push(n + ': ' + d);
    if (/^(border|box-shadow)/.test(d) && /var\(--(line|line-2|outline|pg-line)[),]/.test(d)) e.push(n + ': a line that is not --edge: ' + d);
    if (/^box-shadow/.test(d) && /inset 0 0 0 (\.34|1|1\.5|1\.6)px var\(--(edge|good|wrong|right|neutral|primary)/.test(d)) e.push(n + ': another width: ' + d); } }
  if (e.length) bad('one border: ' + e.join('; ')); else ok('one border: every border is 2 px, and --edge at rest'); }

// 2f. ONE HEADING (3.320.0, the owner, FINAL 31 Dec 2026, DESIGN.md §0 row 61, §3 "One heading"): the name of every page and every sheet takes its font, size and weight from one rule, and no other rule gives a heading its own
{ const css = ((html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '').replace(/\/\*[\s\S]*?\*\//g, ''), e = [], H = '.h1,.sub-title,.m-title,.au-title,.auth-title,.sum-title,.hi-t:not([aria-label]),.mh-title:not([lang])';
  if (!css.includes(H + '{font-family:var(--font-head);font-size:var(--fs-xl);font-weight:500;line-height:1.25;letter-spacing:0}')) e.push('the one rule is gone');
  if (!css.includes("--font-head:'IOPET Slab',var(--font-body)")) e.push("--font-head must be 'IOPET Slab'");
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (m[1].trim() !== H && m[1].split(',').some(x => /(\.h1|\.sub-title|\.m-title|\.au-title|\.auth-title|\.sum-title|\.hi-t)(?![\w-]|\[aria-label)[^\s>+~]*$/.test(x.trim())) && /(^|;)\s*(font|letter-spacing|line-height)/.test(m[2])) e.push('a second rule: ' + m[1].trim());
  if (e.length) bad('one heading: ' + e.join('; ')); else ok("one heading: the name of every page and sheet has one look, from one rule"); }

// 2b. THE DESIGN SYSTEM KEEPS ITSELF (3.21.0, DESIGN.md §10). The style sheet is read rule by rule:
//   - a token that is used must exist (a mistyped var(--name) draws nothing and says nothing), and a token of the light
//     look must be one of the dark look's;
//   - whatever is written into a rule instead of coming from the system is DESIGN DEBT: a space off the 4 pt grid, a colour,
//     a corner, a time or a curve that is not a token, a text size outside the scale. Every such line that exists today is
//     listed in .github/design-debt.txt. A line that is not on the list fails the check, so the list can only get
//     shorter: the app cannot drift, whoever changes it.
//   The splash, the celebrations, the sparks and the loading marks are moves made by hand (DESIGN.md §7, "celebrate"):
//   their times and curves are their own. "node .github/scripts/check.js --write-debt" writes the list again (after a
//   clean-up, or for a line that must stay: say why in the pull request); "--design" runs the checks without the browser.
const DEBT_FILE = path.join(ROOT, '.github', 'design-debt.txt');
function designDebt() {
  const css = ((html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '').replace(/\/\*[\s\S]*?\*\//g, ''), rules = [];
  (function walk(s, at) {
    let i = 0;
    while (i < s.length) {
      const o = s.indexOf('{', i); if (o < 0) break;
      const sel = s.slice(i, o).trim().replace(/\s+/g, ' ');
      let d = 1, j = o + 1; while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
      const body = s.slice(o + 1, j - 1);
      if (/^@(media|supports)/.test(sel)) walk(body, sel + ' ');
      else if (!/^@/.test(sel)) rules.push({ sel: at + sel, decls: body.split(';').map(x => x.trim()).filter(Boolean).map(x => { const k = x.indexOf(':'); return [x.slice(0, k).trim(), x.slice(k + 1).trim().replace(/\s+/g, ' ')]; }) });
      i = j;
    }
  })(css, '');
  const isTokens = r => /(^| )(:root|\[data-theme="light"\]|html\.on-splash)$/.test(r.sel);
  const byHand = /\.(sp-|cele|sk-|spark|xp-fly|skel|spin\b|lock-mid|lk-big)|\.screen\.sp-out|\.screen\[data-screen="splash"\]|\.splash\b/;
  const defined = new Set(), dark = new Set(), light = new Set(), used = new Map(), debt = [];
  const inScript = new Set((scripts.join('\n').match(/--[a-z][a-z0-9-]*/g) || []));          // set by the app itself (style="--i:3")
  for (const r of rules) for (const [prop, val] of r.decls) {
    if (prop.startsWith('--')) { defined.add(prop); if (/(^| ):root$/.test(r.sel)) dark.add(prop); if (r.sel === '[data-theme="light"]') light.add(prop); }
    for (const m of val.matchAll(/var\((--[\w-]+)/g)) if (!used.has(m[1])) used.set(m[1], r.sel);
    if (isTokens(r)) continue;
    const add = kind => debt.push(kind + '  ' + r.sel + ' { ' + prop + ':' + val + ' }');
    if (/^(margin|padding)(-(top|right|bottom|left))?$|^(grid-|row-|column-)?gap$/.test(prop) &&
        [...val.matchAll(/(-?\d*\.?\d+)px/g)].some(m => { const v = Math.abs(parseFloat(m[1])); return v > 2 && v % 4 !== 0; })) add('offGrid ');
    if (!/mask/.test(prop) && !prop.startsWith('--') && /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?)\(/.test(val)) add('rawColor');
    if (/^border(-(top|bottom)-(left|right))?-radius$/.test(prop) && /\d+px/.test(val.replace(/calc\([^()]*var\([^)]*\)[^()]*\)/g, '').replace(/var\([^)]*\)/g, ''))) add('rawRadius');   // (a sum made from a token is the system's)
    if (/^(transition|animation)(-duration|-delay)?$/.test(prop) && !byHand.test(r.sel)) {
      const v = val.replace(/var\([^)]*\)/g, '').replace(/cubic-bezier\([^)]*\)/g, 'CB');
      if ((v.match(/(^|[ ,])\d*\.?\d+m?s\b/g) || []).some(t => parseFloat(t.replace(/^[ ,]/, '')) > 0)) add('rawTime ');     // (0s is no time)
      if (/CB|\bease(-in|-out|-in-out)?\b/.test(v)) add('rawEase ');
    }
    if (prop === 'font-size' && /^\d*\.?\d+px$/.test(val)) add('rawSize ');
  }
  const undef = [...used].filter(([t]) => !defined.has(t) && !inScript.has(t)), lightOnly = [...light].filter(t => !dark.has(t));
  return { debt: debt.sort(), undef, lightOnly };
}
{
  const d = designDebt(), count = k => d.debt.filter(x => x.startsWith(k)).length;
  const head = '# IOPET design debt (see .github/scripts/check.js, 2b, and DESIGN.md §10). Written by: node .github/scripts/check.js --write-debt\n' +
    '# Every line is something written into a rule that is not from the system. A line that is not here fails the check.\n';
  if (process.argv.includes('--write-debt')) { fs.writeFileSync(DEBT_FILE, head + d.debt.join('\n') + '\n'); console.log('wrote ' + d.debt.length + ' lines to .github/design-debt.txt'); process.exit(0); }
  if (d.undef.length) bad('design: tokens that are used but do not exist: ' + d.undef.map(([t, sel]) => t + ' (in ' + sel + ')').join(', ')); else ok('design: every token that is used exists');
  if (d.lightOnly.length) bad('design: tokens of the light look that the dark look does not have: ' + d.lightOnly.join(', ')); else ok('design: the light look only redefines tokens of the dark look');
  let listed = null;
  try { listed = fs.readFileSync(DEBT_FILE, 'utf8').split('\n').filter(l => l && l[0] !== '#'); } catch (e) { bad('design: .github/design-debt.txt is missing (node .github/scripts/check.js --write-debt)'); }
  if (listed) {
    const left = listed.slice(), fresh = [];
    for (const x of d.debt) { const i = left.indexOf(x); if (i < 0) fresh.push(x); else left.splice(i, 1); }
    if (fresh.length) bad('design: ' + fresh.length + ' new line(s) outside the system (DESIGN.md §10). Use a token or a value of the scale; a line that must stay goes on the list with --write-debt, with the reason in the pull request:\n      ' + fresh.slice(0, 25).join('\n      ') + (fresh.length > 25 ? '\n      … and ' + (fresh.length - 25) + ' more' : ''));
    else ok('design: nothing new outside the system; debt left: ' + ['offGrid', 'rawColor', 'rawRadius', 'rawTime', 'rawEase', 'rawSize'].map(k => k + ' ' + count(k)).join(', ') + (left.length ? ' (' + left.length + ' listed line(s) are gone: --write-debt shortens the list)' : ''));
  }
  if (process.argv.includes('--design')) { console.log(failed ? '\n' + failed + ' check(s) failed' : '\nstatic checks passed'); process.exit(failed ? 1 : 0); }
}

// 3. in a browser
/* 3.306.1 the motion of the You tab's two hexagons, measured without a clock: right after the tap it is stopped, set to parts of its way (0 to 1), read, and let go from its start.
   3.313.0 (the owner: "0 % lag") first: it has set out within the tap itself, and its page is not built in the tap (that was the wait) but just after the first picture; read when the page is there.
   win: the round window, all its pieces together; hex and turn: the hexagon's middle and how far it has rolled; tx: the words' start and end; edge: where they are cut off; bar: the bottom bar, which stays as it is under the veil (3.306.2) */
const MARK_SEE = () => { window.__mkSee = async (at, was) => {
  const one = q => document.querySelector(q), bk = one('.mk-bk'); if (!bk) return null;
  const held = bk.getAnimations({ subtree: true }), first = held.length > 5 && held.every(a => a.playState === 'running') && (!was || one('#screens > .screen') === was); held.forEach(a => a.pause());
  for (let i = 0; i < 900 && !one('.mk-un'); i++) await new Promise(r => setTimeout(r, 10));
  const pg = one('.mk-pg'), P = one('.phone').getBoundingClientRect(); if (!pg || !one('.mk-un') || one('.mk-bk') !== bk) return null;
  const an = bk.getAnimations({ subtree: true }).concat(pg.getAnimations()), T = an[0].effect.getTiming().duration, not = ['offset', 'computedOffset', 'easing', 'composite'];
  const way = at.map(p => { an.forEach(a => { a.pause(); a.currentTime = p * T; }); let u = null; bk.querySelectorAll('.mk-d, .mk-b').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > .01 && r.height > .01) u = u ? [Math.min(u[0], r.left), Math.min(u[1], r.top), Math.max(u[2], r.right), Math.max(u[3], r.bottom)] : [r.left, r.top, r.right, r.bottom]; });
    const i = one('.mk-gh .mi'), r = i.getBoundingClientRect(), t = getComputedStyle(i).transform, m = t === 'none' ? null : new DOMMatrix(t), w = one('.mk-tx'), x = w && w.getBoundingClientRect();
    return { win: u && [u[0] - P.left, u[1] - P.top, u[2] - u[0], u[3] - u[1]], hex: [r.left + r.width / 2, r.top + r.height / 2], turn: m ? Math.atan2(m.b, m.a) * 180 / Math.PI : 0, tx: x && [x.left, x.right], edge: w && one('.mk-tw').getBoundingClientRect().left }; });
  an.forEach(a => { a.currentTime = 0; a.play(); }); const nav = one('#nav'), nc = getComputedStyle(nav), you = nav.querySelector('[data-tab=profile] .nav-lbl');
  return { first: first, bar: [nc.visibility, nc.opacity, getComputedStyle(you).fontWeight, nav.getAnimations({ subtree: true }).length].join(), T: T, moves: [...new Set(an.flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k))))].filter(k => !not.includes(k)).sort().join(), way: way }; }; };
/* 3.326.0 (the owner, 31 Dec 2026: "this going up and down between the cover image and the DP must be smoother") THE SHEET'S WAY on the You tab.
   PF_LOOK: how the sheet looks now. E, F, D: how much is seen of the blurred copies of its rows (all alike; more toward the foot) and of its picture, by their strength, 2.5, 6 and 12 px; ready: every copy is drawn, lies on
   its rows and cannot be tapped, reached or read out; plain: the rows themselves, the picture, the sheet's shape and the sheet are never blurred or see-through.
   PF_WAY: a tap or a Back, measured without a clock: it sets out within the tap itself and builds nothing in it; only transform and opacity move; stopped at parts of its way, the sheet is seen where the app reckons it, goes one way
   only and never past its end; the blur is at its first quarter after 75 ms; t90: when 90 % of the way is done (§7: 350 ms for a tap, else 260); let go again, the app touches nothing on the way but the three small marks */
const PF_LOOK = () => { const cs = e => getComputedStyle(e), all = q => [...document.querySelectorAll(q)], o = e => +(+cs(e).opacity).toFixed(2), px = e => Math.round(parseFloat((/blur\(([\d.]+)/.exec([...e.querySelectorAll('*')].map(x => x.style.filter).join()) || [0, 0])[1])), box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); };
  const L = all('.pf-lay'), E = L.filter(e => e.querySelector('.pf-in') && e.querySelector('.pf-in').style.filter), F = L.filter(e => !E.includes(e)), D = all('.pf-fl'), row = document.querySelector('.pf-in'), N = L.concat(D);
  return { E: E.map(o).join(), F: F.map(o).join(), D: D.map(o).join(), y: window.__iopetProf.pf().y, ready: N.length === 9 && E.length === 3 && N.every(e => e.childNodes.length && e.getAttribute('aria-hidden') === 'true' && !e.querySelector('[data-act], [data-to]') && [...e.querySelectorAll('button')].every(b => b.tabIndex === -1)) && L.every(e => cs(e).pointerEvents === 'none' && [...e.querySelectorAll('.pf-in')].every(i => box(i) === box(row))) && E.map(px).join() === '3,6,12' && D.map(px).join() === '3,6,12',
    plain: ['.pf-in', '.pf-face', '.pf-shape', '.pf-dp', '.pf-other', '.pf-paper'].every(q => { const c = cs(document.querySelector(q)); return !/blur/.test(c.filter) && c.opacity === '1'; }) }; };
const PF_WAY = async how => { const q = s => document.querySelector(s), P = window.__iopetProf, pg = q('.pf'), oth = q('.pf-other'), seen = () => new DOMMatrix(getComputedStyle(oth).transform).m42, y0 = seen(), M = [], mo = new MutationObserver(r => M.push(...r)), marks = [q('.prof-gear'), q('.pf-me'), q('.pf-bk')], e = [];
  const b = how === 'back' ? q('.pf-bk') : q('.pf-cover'), ev = (t, x) => b.dispatchEvent(new PointerEvent(t, Object.assign({ bubbles: true, isPrimary: true, pointerId: 1, pointerType: 'touch', clientX: 60, clientY: 60 }, x)));
  mo.observe(pg, { subtree: true, childList: true, attributes: true }); ev('pointerdown'); ev('pointerup'); if (how !== 'back') b.click();   // (3.341.0 the cover's Back is heard as the finger lifts)
  const A = document.getAnimations().filter(a => a.effect && a.effect.target && pg.contains(a.effect.target) && !a.animationName && !a.transitionProperty), built = M.concat(mo.takeRecords()).filter(r => r.type === 'childList').length;
  if (!A.length) return { none: true, y: P.pf().y }; if (A.length < 6 || A.some(a => a.playState !== 'running')) e.push('it does not set out within the tap'); if (built) e.push(built + ' parts are built in the tap');
  const T = A[0].effect.getTiming().duration, kinds = [...new Set(A.flatMap(a => a.effect.getKeyframes().flatMap(k => Object.keys(k))))].filter(k => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)).sort().join(); if (kinds !== 'opacity,transform') e.push('more than transform and opacity moves: ' + kinds);
  const at = t => { A.forEach(a => { a.pause(); a.currentTime = t; }); const o = e2 => +getComputedStyle(e2).opacity; return { y: seen(), app: P.pf().y, fog: Math.max(...[...document.querySelectorAll('.pf-lay')].filter(x => x.childNodes.length).map(o)) }; }, W = []; for (let i = 0; i <= 40; i++) W.push(at(T * i / 40)); const end = W[40].y, dir = Math.sign(end - y0), soft = at(75).fog;
  if (Math.abs(W[0].y - y0) > .6) e.push('it does not set out from where the sheet is seen'); const far = Math.max(...W.map(w => Math.abs(w.y - w.app))); if (far > .8) e.push('the sheet is not seen where the app reckons it: ' + far.toFixed(1) + ' px off');
  if (W.some((w, i) => i && (w.y - W[i - 1].y) * dir < -.05)) e.push('it goes back on its way, or past its end'); if (y0 < 1 && soft < .97) e.push('its blur creeps up: ' + soft.toFixed(2) + ' of the first step after 75 ms');
  M.length = 0; mo.takeRecords(); A.forEach(a => { a.currentTime = 16; a.play(); }); await new Promise(r => { const f = () => (A[0].currentTime === null || A[0].currentTime > T * .6 ? r() : requestAnimationFrame(f)); f(); });
  const odd = M.concat(mo.takeRecords()).filter(r => !(r.type === 'attributes' && (marks.includes(r.target) || r.target === pg))); mo.disconnect(); if (odd.length) e.push('on the way the app touches more than its marks: ' + (odd[0].target.className || odd[0].target.nodeName) + ' ' + (odd[0].attributeName || 'parts'));
  return { T: Math.round(T), t90: Math.round(T * W.findIndex(w => Math.abs(w.y - y0) >= .9 * Math.abs(end - y0)) / 40), bad: e.join('; ') }; };
/* 3.326.0 (the owner, 31 Dec 2026: "the quality of both must be exactly as perfect as the original photo's, whatever happens") A PHOTO, as a phone's camera leaves it: a JPEG, w x h points when it stands upright, with fine detail
   everywhere; kept lying on its side, its Exif says turn it, and tells where it was taken. KEPT: what the app keeps of a student's photos on this phone (IndexedDB). KEEN: the cut `k` of the record `id` beside the photo itself
   (its file as it is kept): how much of the photo's own fine detail is in it, against a perfect reduction of the same part (each point the mean of what it covers), in its middle; 1 is all of it */
const PLACE = 'TAKEN-AT-SCHOOL-GATE';
const photoFile = async (page, w, h) => {
  const b = Buffer.from(await page.evaluate(async ([w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h), p = new Uint32Array(d.data.buffer); let s = 7; const r = n => { s = Math.imul(s, 1103515245) + 12345 | 0; return (s >>> 16) % n; }, B = [], z = 3, bw = Math.ceil(w / z);
    for (let j = 0; j < Math.ceil(h / z); j++) for (let i = 0; i < bw; i++) { const l = r(90) - 45; B.push([l + r(24) - 12, l + r(24) - 12, l + r(24) - 12]); }
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const q = B[(j / z | 0) * bw + (i / z | 0)], g = 80 + 90 * j / h, f = 70 + 70 * i / w; p[k] = (255 << 24 | (150 + q[2]) << 16 | g + q[1] << 8 | f + q[0]) >>> 0; }
    x.putImageData(d, 0, 0); const f = await new Promise(r => c.toBlob(r, 'image/jpeg', .95)); return new Promise(r => { const R = new FileReader(); R.onload = () => r(R.result.split(',')[1]); R.readAsDataURL(f); }); }, [h, w]), 'base64');
  const t = Buffer.from(PLACE + '\0', 'latin1'), n = Buffer.alloc(38 + t.length), u16 = (v, a) => n.writeUInt16LE(v, a), u32 = (v, a) => n.writeUInt32LE(v, a); n.write('II', 0, 'latin1'); u16(42, 2); u32(8, 4); u16(2, 8); u16(270, 10); u16(2, 12); u32(t.length, 14); u32(38, 18); u16(274, 22); u16(3, 24); u32(1, 26); u16(6, 30); t.copy(n, 38);
  const e = Buffer.concat([Buffer.from([255, 225, 0, 0]), Buffer.from('Exif\0\0', 'latin1'), n]); e.writeUInt16BE(e.length - 2, 2); return { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.concat([b.subarray(0, 2), e, b.subarray(2)]) };
};
const CUT_PX = async id => { const q = indexedDB.open('iopet.photo', 1), d = await new Promise(r => { q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); if (!d || !d.objectStoreNames.contains('src')) { if (d) d.close(); return ''; } const g = d.transaction('src').objectStore('src').get(id), o = await new Promise(r => { g.onsuccess = () => r(g.result); }); d.close(); return o && o.px || ''; };   // whether its true cut is made
const KEPT = async () => { const q = indexedDB.open('iopet.photo', 1), d = await new Promise(r => { q.onsuccess = () => r(q.result); q.onerror = () => r(null); }), o = {}; if (!d) return o; if (!d.objectStoreNames.contains('src')) { d.close(); return o; }
  const s = d.transaction('src').objectStore('src'), get = q => new Promise(r => { q.onsuccess = () => r(q.result); }), K = await get(s.getAllKeys()), V = await get(s.getAll()); d.close(); const size = v => (v && v.size ? v.size : typeof v === 'string' ? v.length : 0);
  for (let i = 0; i < K.length; i++) { const v = V[i], c = /^cover:/.test(K[i]) ? 'src' : 'hd', b = v[c] && v[c].size ? await createImageBitmap(v[c]) : null, w = v.big ? new TextDecoder('latin1').decode(await v.big.arrayBuffer()) : '', g = v.big ? await createImageBitmap(v.big) : null; o[K[i]] = { px: v.px || '', cut: b ? b.width + ' ' + b.height : '', big: g ? g.width + ' ' + g.height : '', file: size(v.big), told: w.includes('TAKEN-AT') || /Exif[\s\S]{40,}II\*/.test(w.slice(0, 400)), out: size(v.out), z: v.z }; } return o; };
const KEEN = async ([id, w, h]) => { const q = indexedDB.open('iopet.photo', 1), d = await new Promise(r => { q.onsuccess = () => r(q.result); }), g = d.transaction('src').objectStore('src').get(id), o = await new Promise(r => { g.onsuccess = () => r(g.result); }); d.close();
  const cut = await createImageBitmap(/^cover:/.test(id) ? o.src : o.hd), big = await createImageBitmap(o.big), N = 240, x0 = (cut.width - N) >> 1, y0 = (cut.height - N) >> 1, a = w / h, ww = Math.min(o.w, o.h * a) / o.z, wh = ww / a, k = big.width / o.w, X = Math.max(0, Math.min(o.w - ww, o.ix - ww / 2)) * k, Y = Math.max(0, Math.min(o.h - wh, o.iy - wh / 2)) * k, f = ww * k / cut.width;
  const px = (im, x, y, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const t = c.getContext('2d', { willReadFrequently: true }); t.drawImage(im, -x, -y); return t.getImageData(0, 0, n, n).data; }, sx = Math.floor(X + x0 * f), sy = Math.floor(Y + y0 * f), n = Math.ceil(N * f) + 3, S = px(big, sx, sy, n), C = px(cut, x0, y0, N), R = new Float32Array(N * N), G = new Float32Array(N * N);
  const lum = (D, i) => D[i] * .299 + D[i + 1] * .587 + D[i + 2] * .114, part = (t, off) => { const a = off + t * f, b = a + f, L = []; for (let i = Math.floor(a); i < b; i++) L.push([i, Math.min(b, i + 1) - Math.max(a, i)]); return L; };
  for (let j = 0; j < N; j++) { const v = part(j, Y + y0 * f - sy); for (let i = 0; i < N; i++) { let t = 0; for (const [yy, wy] of v) for (const [xx, wx] of part(i, X + x0 * f - sx)) t += lum(S, (yy * n + xx) * 4) * wy * wx; R[j * N + i] = t / f / f; G[j * N + i] = lum(C, (j * N + i) * 4); } }
  const fine = D => { let t = 0; for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; t += Math.pow(D[k] - (D[k - 1] + D[k + 1] + D[k - N] + D[k + N]) / 4, 2); } return Math.sqrt(t); }; let e = 0; for (let i = 0; i < N * N; i++) e += Math.pow(R[i] - G[i], 2);
  return { keen: +(fine(G) / fine(R)).toFixed(3), off: +Math.sqrt(e / N / N).toFixed(2), scale: +f.toFixed(2) }; };
/* 3.319.0 (the owner, 30 Dec 2026: "the DP must be hexagonal too, so that it is consistent") every DP that is seen, and every line round one, has the shape of Settings' own mark, side for side:
   flat side up, sharp corners, its level sides on whole pixels; and no picture of a student stands anywhere without it */
const DP_HEX = () => {
  const o = [], cs = getComputedStyle, near = (a, b, d) => Math.abs(a - b) <= d, seen = e => { const b = e.getBoundingClientRect(); return b.width > 1 && cs(e).visibility === 'visible'; };
  const cut = (e, p, w) => { const v = cs(e, p).clipPath, m = v && /^polygon\((?:(?:evenodd|nonzero), )?(.*)\)$/.exec(v); if (!m) return null;   // its points, from its middle, in halves of its width
    const px = t => { let n = 0; for (const x of t.match(/-?[\d.]+(?:%|px)/g) || []) n += x.endsWith('%') ? parseFloat(x) * w / 100 : parseFloat(x); return n; };
    return m[1].split(/, (?![^(]*\))/).map(q => { const x = q.match(/calc\([^)]*\)|\S+/g); return [px(x[0]) * 2 / w - 1, px(x[1]) * 2 / w - 1]; }); };
  const S = Math.sqrt(3) / 2, G = [[-1, 0], [-.5, -S], [.5, -S], [1, 0], [.5, S], [-.5, S]], hex = (P, d) => P && P.length >= 6 && G.every((g, i) => near(P[i][0], g[0], d) && near(P[i][1], g[1], d));
  const mark = document.querySelector('.prof-gear .mi-n'); if (mark) { const Q = mark.getAttribute('d').split('z')[0].slice(1).split('L').map(x => x.trim().split(/[ ,]+/).map(Number)), mid = k => Q.reduce((t, x) => t + x[k], 0) / Q.length, M = Q.map(x => [(x[0] - mid(0)) / 25, (x[1] - mid(1)) / 25]); if (!G.every(g => M.some(m => near(m[0], g[0], .003) && near(m[1], g[1], .003)))) o.push("Settings' own mark is no longer the hexagon the DP is cut as"); }
  const one = (e, n, p) => { const c = cs(e, p), b = p ? { width: parseFloat(c.width), height: parseFloat(c.height), top: 0 } : { width: e.offsetWidth ? parseFloat(c.width) : 0, height: parseFloat(c.height), top: e.getBoundingClientRect().top }, P = cut(e, p, b.width);
    if (!near(b.width, b.height, .01)) o.push(n + ': its box is not a square (' + b.width + ' x ' + b.height + ')'); if (!hex(P, .0025)) o.push(n + ": not Settings' hexagon"); if (parseFloat(c.borderTopLeftRadius)) o.push(n + ': its corners are rounded'); return b; };
  for (const [q, n, level] of [['.pf-dp', 'the DP on You', 1], ['.pe-pic', 'the DP on Edit profile', 1], ['.de-dp', 'the DP in its editor', 1], ['.de-it .dpv', 'a DP of the font wheel', 0], ['.de-cs .dpv', 'a DP of a shadow colour', 1], ['.crop-dp', "the DP's line on the cover's page", 0], ['.de-rg', "the font wheel's ring", 1]])
    for (const e of [...document.querySelectorAll(q)].filter(seen)) { const b = one(e, n), y = e.getBoundingClientRect().top - (e.closest('.page') || document.body).getBoundingClientRect().top + b.width / 15; if (level && !near(b.width * 13 / 15, Math.round(b.width * 13 / 15), .04)) o.push(n + ': it is not a whole number of pixels high'); if (level && q !== '.pe-pic' && !near(y, Math.round(y), .04)) o.push(n + ': its level sides do not lie on whole pixels (' + y.toFixed(2) + ')'); }
  // only the hexagon is tapped: 3 px inside each of its sides it is the DP, in the empty corners of its box it is not
  for (const [q, n] of [['.pf-dp', 'the DP on You'], ['.pe-pic', 'the DP on Edit profile']]) { const e = document.querySelector(q); if (!e || !seen(e) || document.querySelector('.modal.open, #modal.open')) continue; const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, at = (a, c) => { const h = document.elementFromPoint(a, c); return !!h && (h === e || e.contains(h)); }, R = b.width / 2 * S - 3; if (b.top < 0 || b.bottom > innerHeight) continue;
    const pen = document.querySelector('.pe-ed'); for (const [i, j] of [[0, -1], [S, -.5], [S, .5], [0, 1], [-S, .5], [-S, -.5]]) if (!at(x + i * R, y + j * R) && !(pen && pen.contains(document.elementFromPoint(x + i * R, y + j * R)))) o.push(n + ': a tap just inside its side does not reach it');
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (at(x + i * (b.width / 2 - 5), y + j * (b.width / 2 - 12))) o.push(n + ': a tap in the empty corner of its box is taken for a tap on it'); }
  const rim = document.querySelector('.pf-shape i'), dp = document.querySelector('.pf-dp'); if (rim && dp && seen(dp)) { const b = one(rim, 'the edge round the DP on You', ':after'); if (!near((b.width - dp.offsetWidth) * 13 / 30, 4, .02)) o.push('the edge round the DP on You is not 4 px'); }
  const on = document.querySelector('.de-cs .on'); if (on && seen(on)) { const b = one(on, "the chosen colour's line", ':before'), d = on.querySelector('.dpv'), k = parseFloat(cs(d).width), y = parseFloat(cs(on, ':before').top) + b.width / 2 - d.offsetTop - k / 2; if (!near((b.width - k) * 13 / 30, 4, .02) || !near(y, 0, .6)) o.push("the chosen colour's line does not stand 2 px round its DP"); }
  for (const a of [...document.querySelectorAll('.prof-avatar, .dpv .crop-img')].filter(seen)) { let e = a; while (e && !(cs(e).clipPath || '').startsWith('polygon')) e = e.parentElement; if (!e) o.push('a picture of the student that is not cut as the hexagon: ' + a.parentElement.className); }
  return o;
};
const MARK_LEFT = () => document.querySelectorAll('.mk-pg, .mk-un, .mk-bk, .mk-rd, .mk-no, .mk-hd, .scr-out, .scr-in').length;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
(async () => {
  const { chromium } = require('playwright');
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch();
  /* 3.24.0 Phase 15: the geometry of the system, measured on every page the walk below opens (DESIGN.md §12). A page breaks it
     when a button is not 48 px high with round ends (Brilliant's, 3.40.0 / 3.40.1; 44 for the small button inside a card),
     a docked button is not 20 px over the bottom, a block of the page does
     not stand 24 px from both sides, the top-left mark is not at 12,12 (the X's place; 3.37.0), or a page's header is not 16 px over its first
     block. Each rule was measured on all 74 states of the app before it was written down. */
  const GEO = `(function () {
    var out = [], vw = innerWidth, vh = innerHeight, cs = function (e) { return getComputedStyle(e); };
    function shown(e) { var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= vh) return false;
      for (var p = e; p && p !== document.documentElement; p = p.parentElement) { var s = cs(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return true; }
    function name(e) { return '"' + (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 22) + '"'; }
    var root = document.querySelector('#modal.open') || document.querySelector('#screens > .screen') || document.body;
    Array.prototype.forEach.call(root.querySelectorAll('.btn'), function (b) {
      if (!shown(b)) return; var r = b.getBoundingClientRect(), want = b.classList.contains('sh-btn') ? 44 : 48, corner = '999px';
      if (Math.round(r.height) !== want) out.push('button ' + name(b) + ' is ' + Math.round(r.height) + ' px high, not ' + want);
      if (cs(b).borderTopLeftRadius !== corner) out.push('button ' + name(b) + ' has ' + cs(b).borderTopLeftRadius + ' corners, not ' + corner);
    });
    var page = root.querySelector('.page'), blocks = page ? Array.prototype.slice.call(page.children) : [];
    Array.prototype.forEach.call(root.querySelectorAll('.au-sheet .au-iw, .au-sheet .btn, .au-dock'), function (e) { blocks.push(e); });
    blocks.forEach(function (e) {
      if (!shown(e) || parseFloat(cs(e).marginLeft) < 0) return;            // a gutter wrapper (margin -4 px): its chips stand on the line
      var r = e.getBoundingClientRect(); if (r.width < vw * 0.5 || r.width > vw - 2) return;
      var l = Math.round(r.left), g = Math.round(vw - r.right);
      if (l !== 24 || g !== 24) out.push(String(e.className).split(' ')[0] + ' ' + name(e) + ' stands ' + l + ' / ' + g + ' px from the sides, not 24');
    });
    var back = root.querySelector('.sub-header [data-act=back], .au-top [data-act=back], .sm-top [data-act=home]');
    if (back && shown(back)) { var br = back.getBoundingClientRect(); if (Math.round(br.left) !== 12 || Math.round(br.top) !== 12) out.push('the top-left mark stands at ' + Math.round(br.left) + ',' + Math.round(br.top) + ', not 12,12 (the place of the quiz X, 3.334.0)'); }
    var sh = root.querySelector('.sub-header');
    if (sh && shown(sh)) { var n = sh.nextElementSibling, air = 0; while (n && !shown(n)) { if (n.classList.contains('lo-sp')) air += n.getBoundingClientRect().height; n = n.nextElementSibling; }   // 3.322.0 a page's free room (.lo-sp) under 2 px high is not seen as a block: it is no part of the 16 px
      if (n && !n.classList.contains('sub')) { var gap = Math.round(n.getBoundingClientRect().top - sh.getBoundingClientRect().bottom - air); if (gap !== 16) out.push('the header is ' + gap + ' px over the first block, not 16'); } }
    var chk = root.querySelector('.btn-check[disabled]');
    if (chk && shown(chk)) { var t = document.createElement('i'); t.style.background = 'var(--off)'; document.body.appendChild(t);
      var want = cs(t).backgroundColor; t.remove(); if (cs(chk).backgroundColor !== want) out.push('the not-ready Check is ' + cs(chk).backgroundColor + ', not the one not-ready grey ' + want); }
    Array.prototype.forEach.call(root.querySelectorAll('.q-dock .btn, .sm-dock .btn'), function (b) {
      if (!shown(b)) return; var off = Math.round(vh - b.getBoundingClientRect().bottom + (b.disabled && b.classList.contains('btn-check') ? 4 : 0)), want = 20;   /* 3.246.0 a Check not ready lies 4 px down, where its lip will be (as Brilliant's) */ if (off !== want) out.push('docked button ' + name(b) + ' is ' + off + ' px over the bottom, not ' + want); });
    return out;
  })()`;
  for (const theme of ['dark', 'light']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme, serviceWorkers: 'block' });
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push('script error: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    const step = async (name, fn) => {
      try { await fn(); ok(theme + ': ' + name); return true; } catch (e) {
        bad(theme + ': ' + name + ' — ' + String(e.message).split('\n')[0]);
        try { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, theme + '-' + name.replace(/\W+/g, '-') + '.png') }); } catch (e2) { /* no picture */ }
        return false;
      }
    };
    const click = async (sel, wait) => { await page.locator(sel).first().click({ timeout: 8000 }); await page.waitForTimeout(wait || 700); };
    const geo = async where => { const bad = await page.evaluate(GEO); if (bad.length) throw new Error(where + ': ' + bad.join('; ')); };
    const dpHex = async where => { const bad = await page.evaluate(DP_HEX); if (bad.length) throw new Error('3.319.0 ' + where + ': ' + bad.join('; ')); };
    const go = await step('splash with the name', async () => { await page.goto(base + 'index.html'); await page.locator('.splash .sp-word').waitFor({ state: 'attached', timeout: 5000 }); })
      && await step('Welcome after the splash (3.297.0): the brand once, Start where and as every Continue', async () => {
        await page.locator('.splash').waitFor({ state: 'detached', timeout: 8000 });      // gone (taps wait until then)
        await page.locator('[data-act=guest]').first().waitFor({ state: 'visible', timeout: 3000 }); await page.waitForTimeout(400);
        await geo('Welcome');
        const m = await page.evaluate(() => { const b = document.querySelector('[data-act=guest]').getBoundingClientRect(), a = document.querySelector('[data-act=have-acc]').getBoundingClientRect();
          return { n: document.querySelectorAll('.hi-br').length, at: [b.left, innerHeight - b.bottom, innerWidth - b.right, b.height].map(Math.round).join(), over: a.bottom <= b.top, look: document.querySelector('[data-act=guest]').className }; });
        if (m.n !== 1 || m.at !== '16,20,16,48' || !m.over || m.look !== 'btn btn-neutral') throw new Error('Start is not a Continue in its place, or the brand is not there once: ' + JSON.stringify(m));
      })
      && await step('the sign-in page: the terms line above the way in, with no box (3.46.0)', async () => {
        await click('[data-act=have-acc]'); await geo('the sign-in page');
        if (await page.locator('.au-cb').count()) throw new Error('a terms box is back: the line above the ways in is the agreement');
        const t = await page.evaluate(() => { const l = document.querySelector('.au-terms'), g = document.querySelector('.au-g'); return l && g ? { above: l.getBoundingClientRect().bottom <= g.getBoundingClientRect().top, links: l.querySelectorAll('[data-to=terms],[data-to=privacy]').length } : null; });
        if (!t || !t.above || t.links !== 2) throw new Error('the terms line must stand above Continue with Google and name both pages');
        await click('[data-act=au-open]'); await geo('the email sheet');
        const top = await page.evaluate(() => { const b = document.querySelector('.au-g').getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!(e && e.closest('.au-sheet')); });
        if (!top) throw new Error('the Google button lies over the email sheet');
        await page.keyboard.press('Escape'); await page.waitForTimeout(500); await click('[data-act=back]');
      })
      && await step('Start, the exam, the first set: two taps', async () => {
        await click('[data-act=guest]'); await geo('the exam page');
        await click('[data-act=course-open][data-id=x-nmms]', 1200);
        if (!(await page.locator('.screen[data-screen=practice]').count())) throw new Error('choosing an exam did not open the first set');
        await click('[data-act=quit]', 900);
        await page.locator('[data-act=tab][data-tab=topics]').first().waitFor({ state: 'visible', timeout: 8000 });
      })
      && await step('the four tabs, each in the system', async () => { for (const t of ['topics', 'progress', 'profile', 'home']) { await click('[data-act=tab][data-tab=' + t + ']'); await geo('the ' + t + ' tab'); } })
      && await step("Home's one button clear of the bar, on a tall phone and a short one", async () => {   // 3.28.0: the card is at the bottom
        const vp = page.viewportSize();
        for (const [w, h] of [[390, 844], [360, 640]]) {
          await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300);
          const m = await page.evaluate(() => { const b = document.querySelector('.hm-card .btn, .hm-more .link'), n = document.querySelector('.bottom-nav'); return b && n ? [b.getBoundingClientRect().bottom, n.getBoundingClientRect().top] : null; });
          if (!m) throw new Error('Home has no button');
          if (m[0] > m[1] - 28) throw new Error(w + 'x' + h + ': the button ends at ' + Math.round(m[0]) + ' px, the bar (with its 28 px fade) starts at ' + Math.round(m[1] - 28));
        }
        await page.setViewportSize(vp); await page.waitForTimeout(300);
      })
      && await step('a sheet closes without a glitch: its row, the veil and the sheet go together, on every way out (3.320.0, the owner)', async () => {
        await click('[data-act=tab][data-tab=profile]'); await page.waitForTimeout(500); await click('[data-act=go][data-to=profile-edit]'); await page.waitForTimeout(700);
        for (const [name, wait, how] of [['the page behind', 600, 'tap'], ["the phone's Back", 600, 'back'], ['Save', 600, 'save'], ['Back while it still rises', 60, 'back']]) {
          const e = await page.evaluate(async ([wait, how]) => {
            const M = document.getElementById('modal'), rows = () => [...document.querySelectorAll('#screens .menu-item')], frame = () => new Promise(requestAnimationFrame), red = x => +getComputedStyle(x).backgroundColor.match(/[\d.]+/)[0], F = [];
            const look = () => { const c = M.querySelector('.m-card'), r = rows(), b = /blur\(([\d.]+)/.exec(getComputedStyle(M, '::before').backdropFilter || ''); return { y: new DOMMatrix(getComputedStyle(c).transform).m42 / c.offsetHeight, b: b ? +b[1] : 0, g: Math.abs(red(r[0]) - red(r[r.length - 1])) }; };
            rows()[0].click(); let t = performance.now(); while (performance.now() - t < wait) await frame();
            if (!look().g) return 'the row does not stay grey under its sheet';
            if (how === 'back') document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true })); else if (how === 'save') M.querySelector('[data-act=name-save]').click(); else { M.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); M.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); M.click(); }
            t = performance.now(); while (M.classList.contains('open') && performance.now() - t < 2000) { F.push(look()); await frame(); }
            if (M.classList.contains('open')) return 'it does not close'; if (F.length < 4) return 'it is gone at once';
            const z = F[F.length - 1]; if (z.y < .95 || z.b > .3 || z.g > 1) return 'cut off on its way: ' + JSON.stringify(z);
            for (let i = 1; i < F.length; i++) if (F[i - 1].b > .8 && !F[i].b) return 'the blur goes in one picture';
            if (!F.some(x => x.g > 0 && x.g < F[0].g)) return 'the grey goes in one picture'; return red(rows()[0]) !== red(rows().pop()) ? 'the row stays grey' : '';
          }, [wait, how]);
          if (e) throw new Error('closed by ' + name + ': ' + e); await page.waitForTimeout(400);
        }
        await click('[data-act=back]'); await page.waitForTimeout(400);
      })
      && await step('the pages behind the You tab, each in the system', async () => {
        await click('[data-act=tab][data-tab=profile]');
        for (const way of [['settings'], ['profile-edit', 'account'], ['profile-edit', 'account', 'privacy'], ['profile-edit', 'account', 'terms'], ['settings', 'notifications'], ['settings', 'help'], ['profile-edit']]) {   // 3.294.0 every setting behind the gear; 3.295.0 Edit profile
          for (const to of way) await click('[data-act=go][data-to=' + to + ']');
          await geo('the ' + way[way.length - 1] + ' page');
          // 3.320.0 (the owner) one heading: Roboto Slab 500, 20 px, on one line, its capitals' middle (.66 px under the line's) on the Back arrow's
          const head = await page.evaluate(() => { const o = [], t = [...document.querySelectorAll('.sub-title')].filter(e => e.offsetWidth).pop(); if (!t) return ['none']; const c = getComputedStyle(t), r = t.getBoundingClientRect(), g = t.parentNode.querySelector('.icon-btn svg').getBoundingClientRect(), d = r.top + r.height / 2 + .66 - g.top - g.height / 2;
            if (!/^"?IOPET Slab/.test(c.fontFamily) || c.fontSize !== '20px' || c.fontWeight !== '500') o.push([c.fontFamily.split(',')[0], c.fontSize, c.fontWeight].join(' ')); if (r.height > 26) o.push('on two lines'); if (Math.abs(d) > .8) o.push(d.toFixed(2) + ' px off the arrow\'s line'); return o; });
          if (head.length) throw new Error('the heading of the ' + way[way.length - 1] + ' page: ' + head.join('; '));
          // 3.312.1 (the owner) no two panels of a short page touch: 24 px between them; a second card, as a signed-in student sees on Account, too
          const near = await page.evaluate(() => { const o = [], b = [...document.querySelectorAll('.lo-in')].filter(e => e.offsetWidth).pop(); if (!b) return o; const c = b.querySelector('.card'), k = c && c.cloneNode(true); if (k) c.after(k);
            for (const e of b.querySelectorAll(':scope > .card, :scope > .alert, :scope > .menu-group')) { const n = e.nextElementSibling; if (n && n.matches('.card, .alert, .menu-group')) { const g = n.getBoundingClientRect().top - e.getBoundingClientRect().bottom; if (Math.abs(g - 24) > .6) o.push(e.className + ' to ' + n.className + ': ' + g.toFixed(1) + ' px'); } }
            const L = new Set([...b.querySelectorAll(':scope > .card, :scope > .alert, :scope > .menu-group')].map(e => getComputedStyle(e).borderLeftColor)); if (L.size > 1) o.push('their borders differ: ' + [...L]); if (k) k.remove(); return o; });
          if (near.length) throw new Error('the ' + way[way.length - 1] + ' page, between its panels: ' + near.join('; '));
          for (let i = 0; i < way.length; i++) await click('[data-act=back]');
        }
      })
      && await step('3.298.0 a page changes at the tap and by a fade alone: nothing moves, no layer is left, the row is not waited for', async () => {
        const see = async (sel, to) => {
          await page.evaluate(sel => { const was = document.querySelector('#screens > .screen'), el = document.querySelector(sel); window.__pc = { f: [], wait: null, done: false };
            el.click(); window.__pc.wait = document.querySelector('#screens > .screen') === was;      // still the old page after the tap: it waits
            const t0 = performance.now(), frame = () => { const s = document.querySelector('#screens > .screen'), o = document.querySelector('.scr-out');
              window.__pc.f.push({ out: o ? +getComputedStyle(o).opacity : -1, at: [...s.querySelectorAll('.page > *')].slice(0, 5).map(e => { const r = e.getBoundingClientRect(); return r.left.toFixed(1) + ',' + r.top.toFixed(1); }).join(' '), old: o ? [...o.querySelectorAll('.page > *')].slice(0, 5).map(e => e.getBoundingClientRect().top.toFixed(1)).join(' ') : '' });
              if (performance.now() - t0 < 600) requestAnimationFrame(frame); else window.__pc.done = true; }; requestAnimationFrame(frame); }, sel);
          await page.waitForFunction(() => window.__pc.done, null, { timeout: 5000 });
          const r = await page.evaluate(() => ({ wait: window.__pc.wait, f: window.__pc.f, left: document.querySelectorAll('.scr-out, .scr-in').length, s: window.__iopetProf.screen() }));
          if (r.s !== to) throw new Error(sel + ' opened ' + r.s + ', not ' + to);
          if (r.wait) throw new Error(to + ': the page waits after the tap');
          if (!r.f.some(x => x.out >= 0)) throw new Error(to + ': no fade');
          if (new Set(r.f.map(x => x.at)).size !== 1) throw new Error(to + ': the new page moves as it comes');
          if (new Set(r.f.filter(x => x.old).map(x => x.old)).size > 1) throw new Error(to + ': the page left moves as it goes');
          if (r.left) throw new Error(to + ': the page left is still there after the fade');
        };
        // 3.306.0 (the owner) the one exception: Settings opens out of its hexagon's patch, and Back closes it into the patch again
        // 3.306.1 (the owner: "ultra smooth") ... by transform and opacity alone, so the phone's compositor plays it by itself and nothing is drawn anew on the way
        const mark = async (sel, to, out, press) => {   // press: by a real press, its pieces made ready while it is held (3.313.0); else a tap too short for that
          await page.evaluate(MARK_SEE); const run = page.evaluate(async ([sel, out, press]) => { const p = document.querySelector('.phone').getBoundingClientRect(), home = () => { const e = document.querySelector('.prof-gear'), r = e.getBoundingClientRect(), i = parseFloat(getComputedStyle(e).paddingTop); return [r.left - p.left + i, r.top - p.top + i, r.width - 2 * i, r.height - 2 * i]; }, was = document.querySelector('#screens > .screen'), h0 = out ? null : home();
            const at = [0, .05, .1, .2, .3, .4, .5, .6, .7, .8, .9, .95, 1], got = press && new Promise(r => addEventListener('click', () => r(window.__mkSee(at, was)), { once: true })); let ready = null;
            if (press) addEventListener('pointerup', () => { ready = document.querySelectorAll('.mk-rd').length; }, { once: true, capture: true }); else document.querySelector(sel).click();
            const m = await (got || window.__mkSee(at, was)); return { ready: ready, all: [0, 0, p.width, p.height], home: h0 || home(), m: m }; }, [sel, out, press]);
          if (press) { const b = await page.locator(sel).first().boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(400); await page.mouse.up(); }
          const r = await run; if (press && !out) { const h = r.home, k = .075; r.home = [h[0] - h[2] * k, h[1] - h[3] * k, h[2] * (1 + 2 * k), h[3] * (1 + 2 * k)]; }   // (out of the patch as it is under the finger, grown to 1.15)
          await page.waitForTimeout(900); const z = await page.evaluate(MARK_LEFT), s = await page.evaluate(() => window.__iopetProf.screen()), same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1), m = r.m, w = m && m.way.map(x => x.win);
          if (s !== to) throw new Error(sel + ' opened ' + s + ', not ' + to); if (!m || !m.first) throw new Error(to + ': its motion does not set out in the tap itself'); if (press && r.ready !== 1) throw new Error(to + ': its pieces are not made ready under the finger (' + r.ready + ')'); if (z) throw new Error(to + ': something of the motion is left');
          if (!m || !same(w[out ? w.length - 1 : 0], r.home) || !same(w[out ? 0 : w.length - 1], r.all)) throw new Error(to + ': the page does not ' + (out ? 'close into' : 'open out of') + ' its hexagon: ' + JSON.stringify([w && w[0], w && w[w.length - 1], r.home]));
          if (m.moves !== 'opacity,transform' || m.bar !== 'visible,1,700,0') throw new Error(to + ': more than transform and opacity moves, or the bottom bar by itself, so something is painted anew in every picture: ' + m.moves + ' | ' + m.bar); if (m.T !== (out ? 260 : 300)) throw new Error(to + ': its motion takes ' + m.T + ' ms');
          if (w.some((x, i) => i && [2, 3].some(k => out ? x[k] > w[i - 1][k] + .1 : x[k] < w[i - 1][k] - .1))) throw new Error(to + ': the page does not go one way: ' + JSON.stringify(w.map(x => [Math.round(x[2]), Math.round(x[3])])));
        };
        await mark('.screen [data-act=go][data-to=settings]', 'settings', false); await mark('.screen [data-act=back]', 'profile', true);
        await mark('.screen [data-act=go][data-to=settings]', 'settings', false, true); await mark('.screen [data-act=back]', 'profile', true, true);
        // ... and on a phone whose browser is from before mid-2020 it opens by the fade: it cannot say how far a motion has come, and the page must open all the same
        const aged = await page.evaluate(() => { const K = window.KeyframeEffect; window.KeyframeEffect = undefined; document.querySelector('.prof-gear').click(); const r = [document.querySelectorAll('.mk-pg, .mk-bk').length, document.querySelectorAll('.scr-out').length, window.__iopetProf.screen()].join(); window.KeyframeEffect = K; return r; });
        if (aged !== '0,1,settings') throw new Error("an old phone's browser: Settings must open by the fade: " + aged); await page.waitForTimeout(700); await page.goBack(); await page.waitForTimeout(700);
        await see('.screen [data-act=go][data-to=profile-edit]', 'profile-edit'); await see('.screen [data-act=go][data-to=account]', 'account');
        await see('.screen [data-act=back]', 'profile-edit'); await see('.screen [data-act=back]', 'profile'); await see('[data-act=tab][data-tab=home]', 'home'); await see('[data-act=tab][data-tab=profile]', 'profile');
      })
      && await step('3.299.0 the You tab: the cover behind, the sheet over it; a tap, a pull, Back, and the cover kept on this phone only', async () => {
        const at = () => page.evaluate(() => window.__iopetProf.pf()), near = (a, b) => Math.abs(a - b) < 1, no = (m, v) => { throw new Error(m + ': ' + JSON.stringify(v)); };
        await page.locator('.pf-add').waitFor({ state: 'visible', timeout: 4000 }); await geo('the You tab, no cover');
        await click('.pf-add'); const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-act=cover-pick]').click()]);
        await fc.setFiles(path.join(ROOT, 'icon-512-e.png')); await page.locator('.crop-box.cov').waitFor({ timeout: 6000 }); await page.waitForTimeout(700); await geo('the crop page of the cover'); await dpHex('the crop page of the cover');
        const cw = await page.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect(), x = b('#crop-box'), z = b('.crop-zoom'), n = b('.crop-band'); return { shape: x.width / x.height - innerWidth / innerHeight, zoom: z.top - x.bottom, foot: b('.crop-page .sm-dock .btn').top - z.bottom, band: n.height / x.height * innerHeight, ring: b('.crop-dp').width / x.width * innerWidth }; });   // (3.326.0: what is chosen in the window is what is seen, no longer 6 % larger)
        if (Math.abs(cw.shape) > 0.01 || cw.zoom < 8 || cw.foot < 0 || Math.abs(cw.band - 152) > 2 || Math.abs(cw.ring - 189.23) > 2) no("3.302.0 the cover's window is not the phone's shape with the 152 px band and the DP's own size in it", cw);
        await page.evaluate(() => { const r = document.querySelector('#crop-z'); r.value = '400'; r.dispatchEvent(new Event('input', { bubbles: true })); });
        const z1 = await page.evaluate(() => window.__iopetProf.crop().z); await click('[data-act=crop-use]', 1000); await page.locator('.pf-img').first().waitFor({ state: 'attached', timeout: 6000 }); await page.waitForTimeout(500);
        const g = await page.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect(), d = b('.pf-dp'), p = b('.pf-paper'); return { w: d.width, mid: d.top + d.height / 2 - p.top, line: p.top, gear: b('.prof-gear').top, sent: JSON.stringify(window.__iopetProf.user()).includes('cover') }; });
        if (g.w !== 180 || Math.abs(g.mid) > .1) no("the picture is not 180 px wide with the cover's line through its middle", g); await dpHex('the You tab');
        if (g.line !== 152 || g.gear !== 16) no('the cover is not 152 px high with the gear 16 px from the top (its place to tap 12)', g);
        if (g.sent) no('the cover is in the profile that is backed up: it must stay on this phone', g);
        const cov = async () => { await page.mouse.click(60, 60); await page.waitForTimeout(1100); return at(); };
        let s = await cov(); if (!near(s.y, s.half) || s.u !== 0) no('a tap on the cover did not open it part of the way, blurred toward the foot', s);
        // 3.326.0 (the owner, 31 Dec 2026: "smoother") the sheet's blur is never made on its way: it lies ready drawn (nine copies: the rows all alike, the rows more toward their foot, the picture; by 2.5, 6 and 12 px each), unseen while the
        // sheet is shut. After a tap it is seen more toward the foot; what is under a copy never blurs. (3.313.0 had it so at rest only; under a finger and on its way it was made anew in every picture)
        const pf = () => page.evaluate(PF_LOOK), laid = async (w, E, F, D) => { const v = await pf(); if (v.E !== E || v.F !== F || v.D !== D || !v.plain) no('3.326.0 the blur ' + w + ' is not as it should be', v); };
        await page.waitForFunction(() => { const t = document.querySelector('.toast'); return !t || (!t.classList.contains('show') && (!t.firstChild || +getComputedStyle(t.firstChild).opacity < .01)); }, null, { timeout: 6000 });   // ("Cover saved." has gone)
        await laid('after a tap', '0,0,0', '1,1,1', '1,0,0');
        // 3.330.0 (the owner, 1 Jan 2027: "this blur is not right", his pick of two) a clean blur: each thing has one blur of its own, more the lower it stands; nothing sharp lies under a blurred letter; the picture is blurred about as the name beside it
        { const B = await page.evaluate(() => { const L = [...document.querySelectorAll('.pf-lay')].filter(e => e.querySelector('.pf-in') && !e.querySelector('.pf-in').style.filter), px = e => parseFloat((/blur\(([\d.]+)/.exec(e.style.filter) || [0, 0])[1]), l = L[2], solid = e => getComputedStyle(e).backgroundColor; return { one: L.every(e => e.querySelectorAll('.pf-in').length === 1), solid: l && solid(l) === solid(document.querySelector('.pf-shape')), px: l && [...l.querySelectorAll('.prof-header>*,.ach-strip,.menu-group')].map(px), dp: px(document.querySelector('.pf-fl>*')) }; });
          if (!B.one || !B.solid || !(B.px.length > 2 && B.px.every((v, i) => v >= 2.9 && v <= 12 && (!i || v >= B.px[i - 1]))) || Math.abs(B.dp - B.px[0]) > 1) no('3.330.0 opened by a tap, the blur is not a clean one', B); }
        // ... how it looks: how much of each line's contrast is left, against the sheet shut: the foot's lines less than the top's
        const keen = () => page.evaluate(() => ['.pf-in .prof-name', '.pf-in .prof-edit', '.pf-in .ach-strip-t'].map(q => { const g = document.createRange(); g.selectNodeContents(document.querySelector(q)); const r = g.getBoundingClientRect(); return [r.left - 4, r.top - 4, r.width + 8, r.height + 8].map(Math.round); })).then(async R => { const u = (await page.screenshot()).toString('base64');
          return page.evaluate(async ([u, R]) => { const i = new Image(); i.src = 'data:image/png;base64,' + u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return R.map(r => { const d = x.getImageData(r[0], r[1], r[2], r[3]).data; let a = 0, b = 0, n = d.length / 4; for (let k = 0; k < d.length; k += 4) { a += d[k]; b += d[k] * d[k]; } return Math.sqrt(Math.max(0, b / n - a * a / n / n)); }); }, [u, R]); });
        const l1 = await keen(); await page.mouse.click(195, 640); await page.waitForTimeout(1600);
        s = await at(); if (s.y !== 0) no('a tap on the sheet does not shut it', s); await laid('with the sheet shut', '0,0,0', '0,0,0', '0,0,0'); let rd = await pf(); for (let i = 0; i < 40 && !rd.ready; i++) { await page.waitForTimeout(200); rd = await pf(); } if (!rd.ready) no('3.326.0 the blur does not lie ready drawn while the page rests', rd);
        const l0 = await keen(), part = l1.map((v, i) => +(v / l0[i]).toFixed(2)); if (!(part[0] < .9 && part[0] > part[1] && part[1] > part[2] && part[2] < .35)) no('3.326.0 opened by a tap, the sheet does not blur more toward its foot', part);
        // ... and its way: a tap, a second tap, the cover's Back
        for (const [how, w] of [['tap', 'half'], ['tap', 'full'], ['back', 'shut']]) { const v = await page.evaluate(PF_WAY, how); await page.waitForTimeout(1000); s = await at(); if (v.none || v.bad || !near(s.y, w === 'shut' ? 0 : s[w])) no("3.326.0 the sheet's way (" + how + ', ' + w + ')', [v, s]); }
        s = await cov(); if (!near(s.y, s.half)) no('the cover does not open again', s);
        const m = await page.evaluate(() => ['.prof-gear', '.pf-me'].map(q => getComputedStyle(document.querySelector(q)).visibility).join()); if (m !== 'hidden,visible') no("Edit profile is not in the gear's place on the open cover", m);
        await click('.pf-me', 1200); const e = await page.evaluate(() => [window.__iopetProf.screen(), getComputedStyle(document.querySelector('.bottom-nav')).visibility]); if (e.join() !== 'profile-edit,hidden') no('the mark on the cover did not open Edit profile, or the bar shows on it', e);
        await geo('Edit profile'); await click('[data-act=back]'); s = await at(); if (!near(s.y, s.half)) no('coming back, the cover is not as it was left', s);
        s = await cov(); if (!near(s.y, s.full)) no('a second tap did not open the whole cover', s);
        const gone = async w => { const v = await page.evaluate(() => { const c = q => getComputedStyle(document.querySelector(q)).visibility; return [document.querySelector('.pf-other').inert, c('.pf-bk'), document.querySelector('.pf-dp').getBoundingClientRect().top - document.querySelector('.bottom-nav').getBoundingClientRect().top]; }); if (v[0] !== true || v[1] !== 'visible' || v[2] < 10) no('3.302.0 on the whole cover (' + w + ') something of the sheet is left, or its Back is missing', v); };
        await gone('a tap'); s = await cov(); if (!near(s.y, s.full)) no('3.302.0 a tap on the whole cover moved it: only Back brings the sheet', s);
        await page.goBack(); await page.waitForTimeout(900); s = await at(); if (!s || s.y !== 0 || (await page.evaluate(() => window.__iopetProf.screen())) !== 'profile') no("the phone's Back did not shut the cover", s);
        const pull = async (a, b, mid) => { await page.mouse.move(195, a); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(195, a + (b - a) * i / 10); await page.waitForTimeout(16); } if (mid) await mid(); await page.mouse.up(); await page.waitForTimeout(900); };
        const lay = await page.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect(), n = b('.bottom-nav').top; return [n - b('.pf-in .menu-group').bottom, b('.pf-in .menu-group').top - b('.pf-in .ach-strip').bottom, b('.pf-in .ach-strip').top - b('.prof-edit').bottom]; });
        if (lay[0] < 20 || lay[0] > 60 || Math.abs(lay[1] - 24) > 1 || lay[2] < 60) no('3.305.0 the panels do not stand low, over the bar, apart from the profile', lay);
        await page.locator('.pf-dp').click(); await page.waitForTimeout(500);
        const loud = await page.evaluate(() => { const l = q => { const c = getComputedStyle(document.querySelector('.m-card ' + q)).color.match(/\d+/g); return Math.abs(c[0] - getComputedStyle(document.body).backgroundColor.match(/\d+/g)[0]); }; return [l('.m-title'), l('.sh-b')]; });
        if (loud[1] > loud[0] * 0.85) no('3.305.0 an option on a sheet is as loud as its heading', loud); await page.goBack(); await page.waitForTimeout(500);
        await pull(740, 5, async () => { const v = await page.evaluate(() => [window.__iopetProf.pf().y, document.querySelector('.pf-shape').getBoundingClientRect().bottom - innerHeight]); if (v[0] > -100 || v[1] < 0) no('3.305.0 pulled up, the cover shows under the sheet', v); });
        await pull(400, 660, async () => { const v = await at(); if (v.u !== 1 || v.y < 100) no('pulled by the thumb, the sheet does not follow or does not blur alike', v);
          await laid("under the thumb (3.302.0: what lies on the sheet blurs, all alike; its edge and the half hexagon over it never do, and nothing is see-through)", '1,1,1', '0,0,0', '1,1,1'); });
        s = await at(); if (!near(s.y, s.full)) no('let go low, the cover did not open', s);
        await gone('a pull'); await pull(600, 300); s = await at(); if (!near(s.y, s.full)) no('3.302.0 pulled up on the whole cover, the sheet came: only Back brings it', s);
        await click('.pf-bk', 1000); s = await at(); if (s.y !== 0) no("the cover's Back did not bring the sheet up", s);
        await page.setViewportSize({ width: 320, height: 640 }); await page.waitForTimeout(400); await pull(480, 200); s = await at();
        const end = await page.evaluate(() => document.querySelector('.bottom-nav').getBoundingClientRect().top - document.querySelector('.pf-paper .menu-group').getBoundingClientRect().bottom);
        await pull(200, 480); const t = await at(); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400);
        if (s.y !== s.min || end < 20) no('on a short phone the last row cannot be reached', [s, end]); if (t.y !== 0) no('scrolled back to its top, the sheet did not stop there', t);
        await click('[data-act=go][data-to=profile-edit]'); await click('.menu-item[data-act=cover-ask]'); await click('[data-act=cover-move]', 1000);
        const z2 = await page.evaluate(() => { const C = window.__iopetProf.crop(); return C && C.cover ? C.z : 0; }); if (Math.abs(z2 - z1) > 0.01) no('3.302.0 Move and zoom did not open the cover where it was cut', [z1, z2]); await click('[data-act=back]');
        for (const [n, t] of [['Tuntun', 1], ['Alexandersingh', 1], ['\u091f\u0941\u0928\u091f\u0941\u0928', 0]]) {   // 3.302.0 the DP name
          await click('.menu-item[data-act=dpn-edit]', 900); if (n === 'Tuntun') await geo('the DP editor'); await page.fill('#de-nm', n); for (let i = 0; i < 4; i++) await click('[data-act=de-next]', 450); await page.waitForTimeout(500); await click('[data-act=back]');
          const v = await page.evaluate(() => { const x = document.querySelector('.pf-face .dp-t'), t = x && x.querySelector('text'), d = document.querySelector('.pf-face').getBoundingClientRect(), r = x && x.getBoundingClientRect(); if (!x) return null;
            const B = x.viewBox.baseVal, k = r.width / B.width, fs = parseFloat(t.getAttribute('font-size')), P = []; for (let i = 0; i < t.getNumberOfChars(); i++) for (const p of [t.getStartPositionOfChar(i), t.getEndPositionOfChar(i)]) for (const y of [p.y - fs * .5, p.y]) P.push([r.left + (p.x - B.x) * k, r.top + (y - B.y) * k]);   // (each letter's foot and the top of its small part, on the screen)
            const c = [d.left + d.width / 2, d.top + d.height / 2], far = Math.max(...P.map(([a, b]) => { const p = Math.abs(a - c[0]), q = Math.abs(b - c[1]); return Math.max(q, p * Math.sqrt(3) / 2 + q / 2) / d.width; }));   // (how near to a side of the hexagon: .433 is on it)
            return { t: t.textContent, in: far < .425 && Math.min(...P.map(p => p[1])) > d.top + d.height * .6, far: far, curve: x.getElementsByTagName('textPath').length }; });
          if (!v || v.t !== n || !v.in || v.curve !== t) no('the DP name is not on the picture as it should be, every letter inside its hexagon', [n, v]);
          await click('[data-act=go][data-to=profile-edit]');
        }
        await click('.menu-item[data-act=dpn-edit]', 900); await page.fill('#de-nm', ''); await click('[data-act=de-next]', 900);   // no name at all
        if ((await page.evaluate(() => window.__iopetProf.screen())) !== 'profile-edit' || (await page.evaluate(() => getComputedStyle(document.querySelector('.pe-pic .dp-t')).display)) !== 'none') no('an empty DP name is not used at once, with nothing on the picture', 0);
        await click('.menu-item[data-act=cover-ask]'); await click('[data-act=cover-remove]'); await click('[data-act=back]');
        if (await page.locator('.pf-img').count() || !(await page.locator('.pf-add').isVisible())) no('Remove cover did not remove it', 0);
      })
      && await step('3.295.0, 3.303.0 the DP editor: a picture is moved and zoomed, its name written, and one DP stands still on every step', async () => {
        await click('[data-act=go][data-to=profile-edit]'); await click('.pe-pic');
        const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-act=photo-pick]').click()]);
        await fc.setFiles(path.join(ROOT, 'icon-512-e.png')); await page.waitForTimeout(1500);
        if ((await page.evaluate(() => window.__iopetProf.screen())) !== 'dp-edit') throw new Error('a chosen picture did not open the DP editor');
        await geo('the DP editor, Move and zoom');
        const bb = await page.locator('.de-box').boundingBox();
        await page.evaluate(() => { const r = document.querySelector('#crop-z'); r.value = '600'; r.dispatchEvent(new Event('input', { bubbles: true })); });
        await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.mouse.move(bb.x + bb.width * 0.7, bb.y + bb.height * 0.7, { steps: 6 }); await page.mouse.up();
        const c = await page.evaluate(() => { const C = window.__iopetProf.crop(); return { z: C.z, cx: C.cx, cy: C.cy, w: C.w }; });
        if (!(c.z > 2.5) || !(c.cx < c.w / 2) || !(c.cy < c.w / 2)) throw new Error('zoom or drag did not move the picture: ' + JSON.stringify(c));
        const slide = v => page.evaluate(v => { const r = document.querySelector('#crop-z'); r.value = String(v); r.dispatchEvent(new Event('input', { bubbles: true })); }, v);
        for (const v of [0, 300, 0, 600]) await slide(v);   // 3.295.1 (the owner) zoomed out and in again, the picture comes back to the place chosen
        const c2 = await page.evaluate(() => { const C = window.__iopetProf.crop(); return { cx: C.cx, cy: C.cy }; });   // row 35, FINAL
        if (Math.abs(c2.cx - c.cx) > 1 || Math.abs(c2.cy - c.cy) > 1) throw new Error('zoomed out and in, the picture did not come back to the chosen place: ' + JSON.stringify([c, c2]));
        if (await page.locator('.de .sm-dock .btn-neutral[data-act=de-next]').count() !== 1) throw new Error('the DP editor has no Continue in the dock'); await dpHex('the DP editor, Move and zoom');
        const place = () => page.evaluate(() => { const r = document.querySelector('.de-box').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(); }), at1 = await place(), dp = () => page.evaluate(() => { const D = window.__iopetProf.dp(); return Object.assign({ n: D.n }, D.K); });
        const put = (id, v) => page.evaluate(([id, v]) => { const r = document.querySelector(id); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, [id, String(v)]);
        for (const n of [2, 3, 4, 5]) {
          await click('[data-act=de-next]', 600); const k = await dp(), p = await place(); if (k.n !== n) throw new Error('Continue did not lead to step ' + n); if (p !== at1) throw new Error('the DP moved on step ' + n + ': ' + at1 + ' to ' + p);
          await geo('the DP editor, step ' + n); await dpHex('the DP editor, step ' + n);
          if (n === 2) await page.fill('#de-nm', 'Tuntun');
          if (n === 3) { const w = await page.locator('.de-wh').boundingBox(); await page.mouse.click(w.x + w.width / 2 + 96, w.y + 90); await page.waitForTimeout(900); if ((await dp()).en !== 'dancing') throw new Error('a tap on the next font did not turn the wheel to it'); }
          if (n !== 4) { const q = await page.locator('.de-dp .dp-t').boundingBox(), o = (await dp()).ox; await page.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await page.mouse.down(); await page.mouse.move(q.x + q.width / 2 + (n === 3 ? -24 : 24), q.y + q.height / 2, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400);
            const o2 = await dp(); if (o2.n !== n || !(Math.abs(o2.ox - o) > 1) || !(await page.locator('.de-pop').isVisible())) throw new Error('3.304.0 the name is not moved by touch on step ' + n + ': ' + JSON.stringify([o, o2])); 
            for (const v of ['0', '1']) { await page.locator('.de-pop [data-act=de-cv][data-v="' + v + '"]').click(); await page.waitForTimeout(300); /* 3.320.0 the name goes over in 180 ms: after it only the new one is there */ const c4 = await page.evaluate(() => [window.__iopetProf.dp().K.cv, document.querySelectorAll('.de-dp .dp-t textPath').length, document.querySelectorAll('.seg-btn.on').length]); if (c4.join() !== v + ',' + v + ',2') throw new Error('Curved and Straight with Size and Bold do not turn the name: ' + c4); }
            await page.goBack(); await page.waitForTimeout(450); }
          if (n === 4) {
            const q = await page.locator('.de-dp .dp-t').boundingBox(), b = await page.locator('.de-box').boundingBox(); await page.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await page.mouse.down(); await page.mouse.move(q.x + q.width / 2, q.y - 200, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(450);
            const q2 = await page.locator('.de-dp .dp-t').boundingBox(); if (!(q2.y < q.y) || q2.y < b.y + b.height * 0.55) throw new Error('the name did not follow the finger, or it went onto the face: ' + JSON.stringify([q, q2, b]));
            if (!(await page.locator('.de-pop').isVisible())) throw new Error('Size and Bold did not come after the name was touched'); await put('#de-sz', 30); await page.goBack(); await page.waitForTimeout(450);
            if ((await dp()).n !== 4 || (await page.locator('.de-pop').isVisible())) throw new Error("the phone's Back did not shut Size and Bold first");
          }
        }
        const swipe = async d => { const b = await page.locator('.de-box').boundingBox(), y = b.y + b.height + 8; await page.mouse.move(195 - d / 2, y); await page.mouse.down(); await page.mouse.move(195 + d / 2, y, { steps: 8 }); if (Math.abs(d) < 50) await page.waitForTimeout(150); await page.mouse.up(); await page.waitForTimeout(500); return (await dp()).n; };   // 3.304.0
        const sq = []; for (const d of [-200, 200, 200, 200, 200, 200, -200, -200, -40, -200, -200]) sq.push(await swipe(d));
        if (sq.join() !== '5,4,3,2,1,1,2,3,3,4,5' || (await place()) !== at1) throw new Error('a swipe does not lead from step to step with the DP standing still: ' + sq);
        // 3.307.0 (the owner) a tap on a part of the DP: its settings at once, no step between seen, the DP still; Back returns
        await page.evaluate(() => { window.__sv = new Set(); const f = () => { if (!window.__sv) return; document.querySelectorAll('.de-st').forEach(e => { const s = getComputedStyle(e); if (s.visibility === 'visible' && +s.opacity > 0.02) window.__sv.add(+e.getAttribute('data-s')); }); requestAnimationFrame(f); }; f(); });
        const part = async w => { const b = await page.locator('.de-box').boundingBox(), q = await page.locator('.de-dp .dp-t').boundingBox(); await page.evaluate(() => window.__sv.clear()); if (w === 'name') await page.mouse.click(q.x + q.width / 2, q.y + q.height / 2); else if (w === 'photo') await page.mouse.click(b.x + b.width / 2, b.y + b.height * 0.3); else { const c = b.x + b.width / 2, h = b.width * 0.3, l = q.x - (c - h), r = c + h - q.x - q.width; await page.mouse.click(l > r ? q.x - l / 2 : q.x + q.width + r / 2, b.y + b.height * 0.83); }   // the foot, beside the name
          await page.waitForTimeout(500); return page.evaluate(() => window.__iopetProf.dp().n + ':' + [...window.__sv].sort().join('')); };
        const nameAt = await dp(), tapsDone = []; for (const w of ['photo', 'name', 'photo', 'foot', 'foot', 'name']) tapsDone.push(await part(w));
        await page.goBack(); await page.waitForTimeout(450); tapsDone.push((await dp()).n); const nameNow = await dp();
        if (tapsDone.join() !== '1:15,4:14,1:14,5:15,5:5,4:45,5' || (await place()) !== at1 || nameNow.ox !== nameAt.ox || nameNow.oy !== nameAt.oy || await page.locator('.de-pop').isVisible()) throw new Error('3.307.0 a tap on a part of the DP does not bring its settings at once: ' + tapsDone);
        await page.evaluate(() => { window.__sv = null; });
        await put('#de-ht', 80); await page.waitForTimeout(100); await click('[data-act=de-col][data-v="1"]', 200); await click('[data-act=de-next]', 1000);
        const lk = await page.evaluate(() => window.__iopetProf.user().dps); if (!lk || lk.en !== 'dancing' || lk.sz !== 30 || lk.ht !== 80 || lk.col !== 1) throw new Error('Use it did not keep the look of the name: ' + JSON.stringify(lk));
        const u = await page.evaluate(() => { const u = window.__iopetProf.user(); return { s: window.__iopetProf.screen(), photo: u.photo.length }; });
        if (u.s !== 'profile-edit' || !(u.photo > 100)) throw new Error('Use it did not keep the picture: ' + JSON.stringify(u));
        await geo('Edit profile with a picture'); await dpHex('Edit profile');
        await click('.pe-ed', 1200);   // 3.295.5 (the owner) Edit picture: the same picture, opened where it was cut
        const c3 = await page.evaluate(() => { const C = window.__iopetProf.crop(); return C ? { s: window.__iopetProf.screen(), z: C.z, cx: C.cx, cy: C.cy, w: C.w } : null; });
        if (!c3 || c3.s !== 'dp-edit' || c3.w !== c.w || Math.abs(c3.z - c.z) > 0.01 || Math.abs(c3.cx - c2.cx) > 1 || Math.abs(c3.cy - c2.cy) > 1) throw new Error('Edit picture did not open the picture where it was cut: ' + JSON.stringify([c, c2, c3]));
        await click('[data-act=back]');
        const lo = await page.evaluate(() => { const g = document.querySelector('.page.low .menu-group').getBoundingClientRect(); return { mid: (g.top + g.bottom) / 2, vh: innerHeight }; });
        if (lo.mid < lo.vh / 2) throw new Error('3.295.5 Edit profile: the box stands above the middle, out of the thumb\'s reach: ' + JSON.stringify(lo));
        await click('[data-act=back]');
      })
      && await step('Training (3.211.0): a set of the quiz itself (dots, Skip, Check, result sheet, Try again, Continue) with no words; every level of टुकड़ों से आकृति played by turning and dragging the pieces (one by touch), misses, and the answer shown after two', async () => {
        await click('[data-act=tab][data-tab=topics]'); await click('[data-act=chapter][data-ch=fp]');
        if (!(await page.locator('.mp-n.tr-step.locked').count())) throw new Error('the chapter has no Training row between Mark 1 and Mark 2 (locked until Mark 1 is passed)');
        await page.evaluate(() => window.__iopetOpenTrain('fp')); await page.waitForTimeout(900);
        if (!(await page.locator('.page.qz .q-dots').count()) || !(await page.locator('.page.qz .gm-fit').count())) throw new Error('Training did not open as a set of the quiz (dots and the figure game)');
        await geo('the training');
        const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
        const item = () => page.evaluate(() => window.__iopetFit.item());
        const at = (id, z, r, c) => page.evaluate(([id, z, r, c]) => {   /* where to hold the piece (its first cell) and where to let it go */
          const e = document.querySelector('.gf-tray .gf-pc[data-id="' + id + '"]') || document.querySelector('.gf-zone .gf-pc[data-id="' + id + '"]');
          const bc = window.__iopetFit.item().bc, er = e.getBoundingClientRect(), cr = e.querySelector('rect.gf-c').getBoundingClientRect(), zr = document.querySelector('.gf-zone[data-z="' + z + '"]').getBoundingClientRect();
          const s = cr.width, ux = (cr.left - er.left - 3) / s + 0.5, uy = (cr.top - er.top - 3) / s + 0.5;
          return { gx: cr.left + s / 2, gy: cr.top + s / 2, tx: zr.left + 3 + (c + ux) * bc, ty: zr.top + 3 + (r + uy) * bc, vw: innerWidth, zl: zr.left, zr: zr.right, el: er.left, er: er.right };
        }, [id, z, r, c]);
        const drag = async (a, touch) => {
          if (touch) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a.gx, y: a.gy }] });
            for (let k = 1; k <= 10; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.gx + (a.tx - a.gx) * k / 10, y: a.gy + (a.ty + 28 - a.gy) * k / 10 }] });
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          } else { await page.mouse.move(a.gx, a.gy); await page.mouse.down(); await page.mouse.move(a.tx, a.ty, { steps: 10 }); await page.mouse.up(); }
          await page.waitForTimeout(500);
        };
        const play = async (moves, lv, touchFirst) => {
          for (const st of moves) {
            for (let k = 0; k < st.turns; k++) { const a = await at(st.id, st.z, st.r, st.c); await page.mouse.click(a.gx, a.gy); await page.waitForTimeout(350); }
            const a = await at(st.id, st.z, st.r, st.c);
            if (a.zl < 0 || a.zr > a.vw || a.el < 0 || a.er > a.vw) throw new Error('level ' + lv + ': a figure or a piece is wider than the screen');
            const touch = touchFirst && st === moves[0];
            await drag(a, touch);
            const inn = await page.evaluate(id => !!document.querySelector('.gf-zone .gf-pc[data-id="' + id + '"]'), st.id);
            if (!inn) throw new Error('level ' + lv + ': piece ' + st.id + ' did not go into the figure (' + (touch ? 'a touch drag' : 'a mouse drag') + ', ' + st.turns + ' turn(s)); log: ' + (await page.evaluate(() => (window.__trLog || []).slice(-4).join(' | '))));
          }
          await page.locator('.q-dock .btn-check:not([disabled])').first().waitFor({ state: 'visible', timeout: 3000 });
        };
        const n0 = (await item()).count;
        if (n0 !== 10) throw new Error('the training set has ' + n0 + ' levels, not 10');
        for (let i = 0; i < 10; i++) {
          const it = await item(), lv = i + 1;
          if (!it || it.i !== i || it.n !== i) throw new Error('level ' + lv + ' did not open');
          const words = await page.evaluate(() => ((document.querySelector('.page.qz .q-body') || {}).innerText || '').trim() + ((document.querySelector('.page.qz .gm-fit') || {}).innerText || '').trim());
          if (words) throw new Error('level ' + lv + ' shows words: "' + words.slice(0, 40) + '"');
          if (!(await page.locator('.q-dock .btn-check[disabled]').count()) || !(await page.locator('.q-dock .q-skip').count())) throw new Error('level ' + lv + ': no Skip, or Check is not waiting for a full figure');
          const misses = i === 9 ? 2 : (i === 3 || i === 6 || i === 7) ? 1 : 0;
          for (let m = 0; m < misses; m++) {
            const w = await page.evaluate(() => window.__iopetFit.wrong());
            if (!w) throw new Error('level ' + lv + ': no wrong move to try');
            await play(w, lv, false);
            await click('.q-dock .btn-check', 600);
            if (m === 0 && !(await page.locator('.gf-pc.gf-bad').count())) throw new Error('level ' + lv + ': a wrong piece is not marked after Check');
            if (m === 0) {
              if (!(await page.locator('.qr-try').count())) throw new Error('level ' + lv + ': no Try again after a wrong Check');
              await click('.qr-try', 600);
              const back = await page.evaluate(() => document.querySelectorAll('.gf-tray .gf-pc.gf-out').length + document.querySelectorAll('.gf-zone.gf-zout').length);
              if (!back) throw new Error('level ' + lv + ': after Try again the wrong piece (or figure) is not dimmed');
            }
          }
          if (misses === 2) {
            await page.locator('.gf-zone.gf-won-z').first().waitFor({ state: 'attached', timeout: 5000 });
            await geo('the answer shown');
            await click('.q-dock .qr-go', 900); continue;
          }
          await play(await page.evaluate(() => window.__iopetFit.plan()), lv, i === 0);
          if (i === 0) await geo('a full figure, Check ready');
          await click('.q-dock .btn-check', 600);
          if (!(await page.locator('.gf-zone.gf-won-z').count()) || !(await page.locator('.q-dock .qr-go.ok').count())) throw new Error('level ' + lv + ': Check did not turn the figure green with Correct');
          await click('.q-dock .qr-go', 900);
        }
        await page.waitForTimeout(600);
        if (await page.locator('[data-act=cele-close]').count()) await click('[data-act=cele-close]', 600);
        if (!(await page.locator('.mp-n.tr-step.done').count())) throw new Error('after the last level the chapter page does not show Training done');
        await click('[data-act=back]', 900);
      })
      && await step('Training (3.210.0): दर्पण प्रतिबिंब, गिनती, शृंखला, सादृश्यता: every level played in the browser (letters turned and dragged, a figure\'s parts selected and counted, pieces carried in, one by touch), Check as the quiz\'s, a miss, the answer shown after two', async () => {
        const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
        const drag = async (g, t, touch) => {
          if (touch) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: g.x, y: g.y }] });
            for (let k = 1; k <= 10; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: g.x + (t.x - g.x) * k / 10, y: g.y + (t.y + 28 - g.y) * k / 10 }] });
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          } else { await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(t.x, t.y, { steps: 10 }); await page.mouse.up(); }
          await page.waitForTimeout(500);
        };
        const mid = sel => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, w: innerWidth }; }, sel);
        const tap = async sel => { const a = await mid(sel); await page.mouse.click(a.x, a.y); await page.waitForTimeout(250); };
        const checkOff = async n => { if (!(await page.locator('.trm-bar .btn-check[disabled]').count())) throw new Error(n + ': Check is not waiting (disabled) before an answer'); };
        const press = async () => { await page.locator('.trm-bar .btn-check:not([disabled])').first().waitFor({ state: 'visible', timeout: 3000 }); await click('.trm-bar .btn-check', 700); };
        const won = async (n, ms) => { try { await page.locator('.trm-mfig.won, .trm-cbox.won, .trm-big.won').first().waitFor({ state: 'attached', timeout: ms || 9000 }); } catch (e) { throw new Error(n + ': no green figure'); } };   // 3.243.0 the answer is shown step by step: it takes a few seconds
        /* 3.320.0 Continue: the next level comes in as a set's questions do. Measured only once it stands: 600 ms after the tap it was still 14 px from its place, and every letter was put one place too far.
           3.340.0 Continue takes a tap once it is lit (260 ms after the panel sets out), each of the two levels lies in a box of its own on the way, and the next one's buttons answer 450 ms after Continue (QT_DOCK), so that a second tap on it presses nothing */
        const next = async () => { await page.locator('.tr-res .qr-go').waitFor({ state: 'visible', timeout: 9000 }); await page.waitForTimeout(300); await click('.tr-res .qr-go', 100); await page.waitForFunction(() => !document.querySelector('.scr-out, .scr-in'), null, { timeout: 5000 }); await page.waitForTimeout(250); };
        const v = () => page.evaluate(() => { const w = window.__iopetTrain.view(), l = window.__iopetTrain.data(); return { kind: l.kind, ans: l.ans }; });
        const pickDrag = async (k, touch) => { const g = await mid('.trm-pool .trm-home:nth-child(' + (k + 1) + ') .trm-pc'); const t = await page.evaluate(() => { const f = window.__iopetTrain.view().fig.getBoundingClientRect(); return { x: f.left + f.width / 2, y: f.top + f.height / 2 }; }); await drag(g, t, touch); };
        for (const ch of ['mi', 'cf', 'fs', 'fa']) {
          await page.evaluate(ch => window.__iopetOpenTrain(ch), ch); await page.waitForTimeout(900);
          if (ch === 'mi') await geo('a mirror training');
          const NL = await page.evaluate(() => document.querySelectorAll('.tr-dots .tr-dot').length);   // 3.289.0 a training's own number of levels (counting has 13)
          if (NL < 10) throw new Error(ch + ': only ' + NL + ' levels');
          for (let i = 0; i < NL; i++) {
            const n = ch + ' level ' + (i + 1), lv = await page.evaluate(() => window.__iopetTrain.level());
            if (lv !== i) throw new Error(n + ' did not open');
            const words = await page.evaluate(() => (document.querySelector('.tr-stage').innerText || '').replace(/\s+/g, ''));
            if (/[ऀ-ॿa-z]/.test(words)) throw new Error(n + ' shows words: "' + words.slice(0, 40) + '"');
            await checkOff(n);
            const k = await v(), misses = i === 2 ? 1 : i === 9 ? 2 : 0;
            const wide = await page.evaluate(() => { const st = document.querySelector('.tr-stage'); return [...st.querySelectorAll('.trm-figwrap,.trm-pool,.trm-tray,.trm-brow')].some(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; }); });
            if (wide) throw new Error(n + ': wider than the screen');
            if (k.kind === 'cnum') {   /* 3.285.0 counted part by part: parts selected (a tap, the thumb drawn on), + adds a shape, Check */
              const sh = await page.evaluate(() => window.__iopetTrain.view().all.map(a => a.fs));
              const part = i => page.evaluate(i => { const w = window.__iopetTrain.view(), r = w.board.getBoundingClientRect(), f = w.faces[i]; return { x: r.left + (f.c[0] - (w.ox || 0)) * w.sc, y: r.top + (f.c[1] - (w.oy || 0)) * w.sc }; }, i);
              const found = () => page.evaluate(() => window.__iopetTrain.view().found());
              const addK = async j => {
                if (i < 2) {   /* by hand: one part tapped, or the thumb drawn across a shape's parts */
                  const q = []; for (const f of sh[j]) q.push(await part(f));
                  if (q.length === 1) await page.mouse.click(q[0].x, q[0].y);
                  else { await page.mouse.move(q[0].x, q[0].y); await page.mouse.down(); for (const p of q.slice(1)) await page.mouse.move(p.x, p.y, { steps: 6 }); await page.mouse.up(); }
                } else await page.evaluate(fs => window.__iopetTrain.view().choose(fs), sh[j]);
                await page.waitForTimeout(60);
                const want = sh[j].join('-'), got = await page.evaluate(() => window.__iopetTrain.view().sel());
                if (got !== want) throw new Error(n + ': the parts selected are ' + got + ', not ' + want);
                await page.locator('.trm-add.on').first().click(); await page.waitForTimeout(120);
              };
              const y0 = await page.evaluate(() => window.__iopetTrain.view().board.getBoundingClientRect().top);
              if (i === 0) {   /* a shape already counted does not count again */
                await addK(0); await addK(0); await page.waitForTimeout(800);
                if (await found() !== 1) throw new Error(n + ': a shape counted twice');
              }
              const order = sh.map((x, j) => j).filter(j => !(i === 0 && j === 0));
              if (misses) {
                await addK(order.shift()); await press(); await page.waitForTimeout(700);
                if (!(await page.locator('.tr-try .qr-try').count())) throw new Error(n + ': no Try again when shapes are missing');
                if (misses === 2) { await addK(order.shift()); await press(); await page.waitForTimeout(900); await won(n, 1000 * sh.length + 9000);   // the shapes not found, one at a time
                  if (await found() !== sh.length) throw new Error(n + ': the answer shown counts ' + (await found()) + ' of ' + sh.length);
                  await next(); continue; }
              }
              for (const j of order) await addK(j);
              const y1 = await page.evaluate(() => window.__iopetTrain.view().board.getBoundingClientRect().top);
              if (Math.abs(y1 - y0) > 1) throw new Error(n + ': the figure moved by ' + Math.round(y1 - y0) + ' px while shapes were counted');
              if (await found() !== sh.length) throw new Error(n + ': counted ' + (await found()) + ' of ' + sh.length + ' shapes');
              await press(); await won(n);
              if (i === 0) await geo('a ' + ch + ' level answered');
              await next(); continue;
            }
            if (k.kind === 'mopts' || k.kind === 'fopts') {
              for (let m = 0; m < misses; m++) {
                const w = (k.ans + 1 + m) % 4;
                await pickDrag(w, false); await press(); await page.waitForTimeout(700);
                if (m === 0 && misses === 1) {
                  if (!(await page.locator('.tr-try .qr-try').count())) throw new Error(n + ': no Try again after a wrong answer');
                  if (!(await page.locator('.trm-pool .trm-home:nth-child(' + (w + 1) + ') .trm-pc.tried').count())) throw new Error(n + ': the wrong piece did not go home dimmed');
                }
              }
              if (misses === 2) { await page.waitForTimeout(900); await won(n); await next(); continue; }
              await pickDrag(k.ans, i === 0); await press(); await won(n);
              if (i === 0) await geo('a ' + ch + ' level answered');
              await next(); continue;
            }
            if (misses === 2) { await click('.trm-bar .trm-skip', 900); await won(n); await next(); continue; }   // Skip shows the answer
            if (k.kind === 'mtiles') {
              const plan = await page.evaluate(() => { const w = window.__iopetTrain.view(), z = w.zone.getBoundingClientRect(); return w.img.t.split('').map((ch, i) => ({ id: w.tiles.filter(t => t.ch === ch)[0].id, x: z.left + i * w.s + w.s / 2, y: z.top + w.s * 0.6 })); });
              for (const st of plan) {
                const sel = '.trm-tray .trm-slot[data-id="' + st.id + '"] .trm-pc';
                const need = await page.evaluate(id => { const w = window.__iopetTrain.view(), l = window.__iopetTrain.data(), t = w.tiles[id]; return t.f === 'n' ? 1 : 0; }, st.id);
                if (need) await tap(sel);
                await drag(await mid(sel), st, i === 1 && st === plan[0]);
              }
            } else {   // fbuild
              const plan = await page.evaluate(() => { const w = window.__iopetTrain.view(), b = w.big.getBoundingClientRect(), POS = [[16, 16], [50, 16], [84, 16], [84, 50], [84, 84], [50, 84], [16, 84], [16, 50]];
                return w.pieces.map(p => { const q = p.goal.k === 'arrow' ? [50, 50] : POS[p.goal.p]; return { id: p.id, taps: p.goal.k === 'arrow' ? ((p.goal.a - p.cur.a) / 45 + 8) % 8 : (p.goal.f !== p.cur.f ? 1 : 0), x: b.left + (q[0] + 2) / 104 * w.T, y: b.top + (q[1] + 2) / 104 * w.T }; }); });
              for (const st of plan) {
                const sel = '.trm-tray .trm-slot[data-id="' + st.id + '"] .trm-pc';
                for (let t = 0; t < st.taps; t++) await tap(sel);
                await drag(await mid(sel), st, i === 0 && st === plan[0]);
              }
            }
            await press(); await won(n); await next();
          }
          await page.locator('.tr-medal').first().waitFor({ state: 'visible', timeout: 3000 });
          await click('.tr-dock .btn', 900);
        }
      })
      && await step('a chapter and one question checked', async () => {
        await click('[data-act=tab][data-tab=topics]'); await click('[data-act=chapter][data-ch=cl]'); await geo('a chapter'); await click('.chapter [data-act=start].btn', 1200); await geo('a question before a choice');
        await click('[data-act=pick][data-i="0"]', 400); await click('[data-act=check]', 900);
        await page.locator('#fb').first().waitFor({ state: 'visible', timeout: 5000 });   // the answer's result (3.12.0: the result panel)
      });
    if (errs.length) bad(theme + ': errors in the page:\n      ' + errs.join('\n      ')); else if (go) ok(theme + ': no script errors');
    await ctx.close();
  }

  /* 3.140.0 ONE RULE, EVERY COURSE (the owner, 5 Dec 2026; CLAUDE.md). A feature is built once and works the same in every course:
     the owner found a locked panel's lock still in NEET and the Why? mark not swinging, because each course's page was written apart.
     Here each course is opened as a guest and the same things are measured in both: the locked panel's lock runs its stripes in
     orange (not inside a grey box), the ? by the result swings until its reason is read; and with "Reduce animations" on, both stand
     still in both. A course added later is added to COURSES and must pass the same. */
  const COURSES = [['nmms', 'x-nmms'], ['neet', 'x-neet']];
  /* 3.297.0 (the owner) every course begins the same way: Start, the exam, and at once its first set (two taps); the X then leads Home */
  async function enter(page, id) {
    await page.waitForTimeout(400);   // a new screen takes no tap for 300 ms (NAV_LOCK_MS); with motion reduced the opening is gone before that is over, and Start was tapped too early
    await page.locator('[data-act=guest]').first().click(); await page.waitForTimeout(500);
    await page.locator('[data-act=course-open][data-id=' + id + ']').first().click({ timeout: 8000 });
    await page.locator('.screen[data-screen=practice]').waitFor({ state: 'visible', timeout: 8000 }); await page.waitForTimeout(700);   // (a new page takes no tap for a moment)
    await page.locator('[data-act=quit]').first().click({ timeout: 8000 }); await page.waitForTimeout(900);
    await page.locator('.screen[data-screen=home]').waitFor({ state: 'visible', timeout: 4000 });
  }
  /* 3.300.0 (the owner) the opening is plain: night black with a white lamp and name, day grey with black ones; the lamp 44 px, the letters 30 (3.300.2), on one line */
  for (const [scheme, ground, ink] of [['dark', 'rgb(0, 0, 0)', 'rgb(255, 255, 255)'], ['light', 'rgb(217, 217, 217)', 'rgb(0, 0, 0)']]) for (const w of [320, 412]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, serviceWorkers: 'block', colorScheme: scheme }), page = await ctx.newPage(), label = 'the opening is plain: ' + scheme + ', ' + w + ' px';
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash .sp-word').waitFor({ state: 'attached', timeout: 5000 });
      const m = await page.evaluate(() => { document.getAnimations().forEach(a => { a.pause(); a.currentTime = 2400; });
        const box = q => { const r = [...document.querySelectorAll(q)].map(e => e.getBoundingClientRect()); return [Math.min(...r.map(x => x.left)), Math.min(...r.map(x => x.top)), Math.max(...r.map(x => x.right)), Math.max(...r.map(x => x.bottom))]; };
        const l = box('.sp-tile path'), t = box('.sp-l path'), fill = [...new Set([...document.querySelectorAll('.splash path')].map(e => getComputedStyle(e).fill))].join('|');
        return { g: getComputedStyle(document.querySelector('.splash')).backgroundColor, fill, line: Math.abs(l[3] - t[3]) < .6, mid: Math.abs(l[0] + t[2] - innerWidth) < 1.5, h: Math.round(l[3] - l[1]) + '/' + Math.round(t[3] - t[1]), grad: document.querySelectorAll('.splash linearGradient,.splash radialGradient').length }; });
      if (m.g !== ground || m.fill !== ink || !m.line || !m.mid || m.h !== '44/30' || m.grad) throw new Error(JSON.stringify(m));
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.304.2 (the owner: "why does it go up and then come down?") in the installed app the opening takes the lamp over from the phone's start screen: its size, in its
     place, and still until Chrome's picture of that screen has faded away (450 ms). The lamp's middle never moves up or down, it only gets smaller and goes to the
     left, and no colour changes under that fade; by day the phone's top bar goes from the start screen's black to the grey meanwhile. The place is the whole
     screen's middle, whatever Chrome's version (splashGeom, 3.305.1); on Android 11 and older, and with motion reduced, the lamp has its 44 px from the first */
  for (const [scheme, w, chrome, y, first, os, red] of [['dark', 360, 150, 351.3, 132.7, 16, 0], ['light', 320, 150, 351.3, 132.7, 16, 0], ['light', 412, 159, 351.3, 132.7, 16, 0], ['dark', 360, 159, 351.3, 44.6, 11, 0], ['light', 360, 159, 351.3, 44.6, 16, 1]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 751 }, screen: { width: w, height: 792 }, serviceWorkers: 'block', colorScheme: scheme, reducedMotion: red ? 'reduce' : 'no-preference', userAgent: 'Mozilla/5.0 (Linux; Android ' + os + ') Chrome/' + chrome + ' Mobile' });
    const page = await ctx.newPage(), label = 'the opening stands still: installed, ' + scheme + ', ' + w + ' px, Chrome ' + chrome + ', Android ' + os + (red ? ', motion reduced' : '');
    try {
      await page.addInitScript(() => { const m = window.matchMedia.bind(window); window.matchMedia = q => q === '(display-mode: standalone)' ? { matches: true, addListener() {}, addEventListener() {} } : m(q); window.__bar = [];
        const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(f, t === 2500 || t === 1000 ? 1e7 : t, ...a);      // it stays up while it is measured, its motion held from the first frame
        const hold = () => { window.__a = document.getAnimations(); if (document.querySelector('.sp-tile') && window.__a.length) window.__a.forEach(a => a.pause()); else requestAnimationFrame(hold); }; requestAnimationFrame(hold);
        new MutationObserver(() => { const e = document.querySelector('meta[name="theme-color"]'), b = window.__bar; if (e && b[b.length - 1] !== e.content && !document.querySelector('.sp-out')) b.push(e.content); }).observe(document, { subtree: true, childList: true, attributes: true }); });
      await page.goto(base + 'index.html'); await page.locator('.sp-app .sp-word').waitFor({ state: 'attached', timeout: 5000 }); await page.waitForTimeout(500);
      const f = await page.evaluate(() => { const all = window.__a, o = [];
        for (let t = 0; t <= 2400; t += 40) { all.forEach(a => { a.currentTime = t; });
          const r = [...document.querySelectorAll('.sp-tile path')].map(e => e.getBoundingClientRect()), l = Math.min(...r.map(x => x.left)), g = Math.max(...r.map(x => x.right));
          o.push({ t, w: g - l, x: (l + g) / 2, y: (Math.min(...r.map(x => x.top)) + Math.max(...r.map(x => x.bottom))) / 2, c: getComputedStyle(document.querySelector('.splash')).backgroundColor + getComputedStyle(document.querySelector('.sp-tile path')).fill }); }
        return o; }), bar = await page.evaluate(() => window.__bar.join());
      const at = JSON.stringify(f[0]) + ' ' + JSON.stringify(f[f.length - 1]);
      if (Math.abs(f[0].w - first) > 1) throw new Error("it does not begin with the start screen's lamp: " + at);
      if (f.some(o => Math.abs(o.y - y) > .3)) throw new Error('the lamp moves up or down, or stands elsewhere: ' + JSON.stringify(f.find(o => Math.abs(o.y - y) > .3)));
      if (f.some(o => o.t < 450 && Math.abs(o.w - f[0].w) + Math.abs(o.x - f[0].x) > .1)) throw new Error("the lamp moves while the start screen's picture is still fading");
      if (f.some((o, i) => i && (o.w > f[i - 1].w + .1 || o.x > f[i - 1].x + .1))) throw new Error('the lamp grows or goes back: ' + at);
      if (f.some(o => o.c !== f[0].c) || Math.abs(f[f.length - 1].w - 44.6) > .5) throw new Error('a colour changes, or the lamp does not end at 44 px: ' + at);
      if (bar !== (scheme === 'dark' ? '#000000' : '#000000,#D9D9D9')) throw new Error("the phone's top bar: " + bar);
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.301.0 (the owner) the opening leaves by one calm fade: no colour but its ground's and the page's (the installed app's black first frame came again
     by day), and what matters on the first page comes before the rest */
  for (const [scheme, app, red] of [['dark', 1, 0], ['light', 1, 0], ['light', 0, 0], ['light', 1, 1]]) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, screen: { width: 360, height: 780 }, serviceWorkers: 'block', colorScheme: scheme, reducedMotion: red ? 'reduce' : 'no-preference', userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/140 Mobile' });
    const page = await ctx.newPage(), label = 'the opening leaves by one fade: ' + scheme + (app ? ', installed' : '') + (red ? ', motion reduced' : '');
    try {
      await page.addInitScript(app => {
        if (app) { const m = window.matchMedia.bind(window); window.matchMedia = q => q === '(display-mode: standalone)' ? { matches: true, addListener() {}, addEventListener() {} } : m(q); }
        window.__f = []; const op = q => { const e = document.querySelector(q); return e ? +getComputedStyle(e).opacity : -1; };
        const frame = () => { const o = document.querySelector('.sp-out'); if (o) window.__f.push({ g: getComputedStyle(o.querySelector('.splash')).backgroundColor, l: getComputedStyle(o.querySelector('.sp-tile path')).fill, again: o.getAnimations({ subtree: true }).filter(a => a.animationName !== 'sp-out').length, page: op('#screens'), late: op('.au-ghost'), logo: op('.sp-tile') });
          if (!o && window.__f.length) return; requestAnimationFrame(frame); }; requestAnimationFrame(frame); }, app);
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 });
      const f = await page.evaluate(() => window.__f), g = scheme === 'dark' ? 'rgb(0, 0, 0)' : 'rgb(217, 217, 217)', l = scheme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)', bad1 = f.find(x => x.g !== g || x.l !== l || x.again);
      if (!f.length) throw new Error('the fade was not seen');
      if (bad1) throw new Error('the opening plays again as it leaves: ' + JSON.stringify(bad1));
      if (!red && f.some(x => x.late > x.page + .01 || (x.page > .05 && x.logo > .3))) throw new Error('the page comes before its turn: ' + JSON.stringify(f.find(x => x.late > x.page + .01 || (x.page > .05 && x.logo > .3))));
      if (red && f.some(x => x.page !== 1)) throw new Error('with motion reduced the page is there at once');
      await page.waitForTimeout(1000);
      const end = await page.evaluate(() => ['#screens', '.au-ghost', '.sm-dock'].map(q => getComputedStyle(document.querySelector(q)).opacity).join() + document.querySelectorAll('.scr-in, .sp-out').length);
      if (end !== '1,1,10') throw new Error('something is still hidden: ' + end);
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  for (const reduce of [false, true]) for (const [cname, path3] of COURSES) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(), label = 'every course alike: ' + cname + (reduce ? ', motion reduced' : '');
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 });
      await enter(page, path3);
      // 0. 3.296.0 (the owner) the menu's icons: one drawing kind, 22 px (3.305.2, as the icons before them), ink, no shadow (3.304.1), no circle behind, no other colour
      await page.locator('[data-act=tab][data-tab=profile]').first().click(); await page.waitForTimeout(900);
      const sheet = () => page.evaluate(PF_LOOK), laid = async () => { let v = await sheet(); for (let i = 0; i < 40 && !v.ready; i++) { await page.waitForTimeout(200); v = await sheet(); } if (!v.ready) throw new Error("the sheet's blur does not lie ready drawn while the page rests: " + JSON.stringify(v)); }; await laid();   // 3.326.0 before anything on it is touched
      const mis = async () => page.evaluate(() => { const o = [], ink = getComputedStyle(document.body).getPropertyValue('--ink').trim(), t = document.createElement('i'); t.style.color = ink; document.body.appendChild(t);
        const want = getComputedStyle(t).color; t.remove();
        for (const e of document.querySelectorAll('.menu-item, .prof-gear')) { const m = e.querySelector('svg.mi'), n = e.textContent.trim().slice(0, 20) || 'the gear'; if (!m) { o.push(n + ': no menu icon'); continue; }
          if (Math.round(m.getBoundingClientRect().width) !== 22) o.push(n + ': not 22 px'); if (m.children.length !== 1) o.push(n + ': a shadow under it'); if (getComputedStyle(m.querySelector('.mi-f')).stroke !== want) o.push(n + ': not in ink');
          const b = e.querySelector('.menu-ico'); if (b && getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)') o.push(n + ': a circle behind'); }
        // 3.304.1 a row's name and its value never lie over each other; the letter of a picture not set is big and in the middle
        for (const e of document.querySelectorAll('.menu-item')) { const l = e.querySelector('.menu-lbl'), m = e.querySelector('.menu-meta'), r = document.createRange(); r.selectNodeContents(l); if (m && r.getBoundingClientRect().right > m.getBoundingClientRect().left) o.push(l.textContent + ': its value lies over it'); }
        const f = document.querySelector('.pf-face .prof-avatar:not(.prof-photo)'); if (f) { const c = getComputedStyle(f); if (parseFloat(c.fontSize) < 50 || Math.abs(parseFloat(c.lineHeight) - f.offsetHeight) > 1) o.push('the letter in the picture is small or not in the middle: ' + c.fontSize + ', ' + c.lineHeight); }
        // 3.305.0 (the owner's drawing) Settings is a solid hexagon with a hexagon hole, everywhere it stands
        const gp = document.querySelector('.pf .prof-gear'); if (gp) { const c = getComputedStyle(gp, ':after'); if (gp.offsetWidth !== 36 || gp.offsetHeight !== 36 || c.width !== '44px' || c.height !== '44px') o.push('the patch behind Settings is not 36 px in a 44 px place to tap'); }   // 3.305.4 (the owner)
        for (const q of ['.prof-gear', '.pf-me']) { const e = document.querySelector(q); if (!e) continue; const n = e.querySelector('.mi-n'), c = n && getComputedStyle(n); if (!n || c.fill !== want || c.fillRule !== 'evenodd' || n.getAttribute('d').split('L').length !== 11) o.push(q + ': not the solid hexagon');
          else { const x = n.getAttribute('d').split('z').slice(0, 2).map(s => Math.abs(parseFloat(s.slice(1)) - 32)); if (Math.abs(x[1] / x[0] - .5) > .01) o.push(q + ': the hole is not half the hexagon'); if (Math.round(e.querySelector('.mi').getBoundingClientRect().width) !== 22) o.push(q + ': not 22 px'); } }
        // 3.311.0 (the owner's drawing) the Course: a card in ink before one in the page's quiet grey, the grey of its border; in the bar the same two in the tab's own colour, the back one fainter
        const cq = document.querySelector('.menu-item[data-to=course]'); if (cq) { const f = e => getComputedStyle(e).fill, p = cq.querySelectorAll('.mi path'), t = document.querySelectorAll('.nav-item[data-tab=topics] svg path'), tc = getComputedStyle(document.querySelector('.nav-item[data-tab=topics]')).color;
          if (p.length !== 2 || f(p[0]) !== getComputedStyle(cq.querySelector('.menu-arrow svg')).color || f(p[1]) !== want) o.push('Course: not a card in ink before a grey one'); if (t.length !== 2 || f(t[0]) !== tc || f(t[1]) !== tc || [...t].map(e => getComputedStyle(e).fillOpacity).join() !== '0.4,1') o.push("the bar's Topics tab: not the two cards in its own colour"); }
        // 3.316.0 (the owner's drawing) Home in the bar: one solid pentagon with its door cut out, in the tab's own colour, in the middle of its pill, on the line Topics' cards stand on
        const hm = document.querySelectorAll('.nav-item[data-tab=home] svg path'), tp = document.querySelector('.nav-item[data-tab=topics] svg path:last-child'); if (hm.length !== 1) o.push("the bar's Home: not one shape"); else { const g = hm[0].getBoundingClientRect(), i = hm[0].closest('.nav-ic').getBoundingClientRect(), t = tp.getBoundingClientRect(), c = getComputedStyle(hm[0]);
          if (c.fill !== getComputedStyle(hm[0].closest('.nav-item')).color || c.stroke !== 'none') o.push("the bar's Home: not solid in its own colour"); if (Math.abs(g.left + g.width / 2 - i.left - i.width / 2) > .05) o.push("the bar's Home: not in the middle of its pill");
          if (Math.abs(g.bottom - t.bottom) > .05) o.push("the bar's Home: not on the line of Topics' mark"); if (Math.abs(g.width - 23.731) > .05 || Math.abs(t.width - 17) > .05) o.push("the bar's Home: not as large as worked out, or not beside Topics' mark"); }
        /* 3.333.0 (the owner: "100 % as Brilliant's") the bar by Brilliant's measure: four equal places 8 px apart, a pill 56 by 32, its top 71 px over the foot; one pace, 150 ms, for its two halves, its strength and the colours, which at rest are --ink3 on the bar's ground */
        { const P = document.querySelector('#nav').getBoundingClientRect(), I = [...document.querySelectorAll('#nav .nav-item')].map(e => { const r = e.getBoundingClientRect(), n = e.querySelector('.nav-ic').getBoundingClientRect(), b = [...e.querySelectorAll('.nv b')], v = getComputedStyle(e.querySelector('.nv')), on = e.classList.contains('active'); return { w: r.width, l: r.left, n: [n.width, n.height, P.bottom - n.top, Math.abs(n.left + n.width / 2 - r.left - r.width / 2) < .05].join(), on: v.opacity === (on ? '1' : '0') && b.every((x, k) => getComputedStyle(x).transform === (on ? 'none' : 'matrix(1, 0, 0, 1, ' + (k ? -28 : 28) + ', 0)')), t: [e.querySelector('svg'), e.querySelector('.nav-lbl'), e.querySelector('.nv'), b[0], b[1]].map(x => getComputedStyle(x).transitionDuration).join(), c: [e.querySelector('svg'), e.querySelector('.nav-lbl')].every(x => { const s = getComputedStyle(x), R = getComputedStyle(document.documentElement), u = n => (R.getPropertyValue(n).match(/[0-9a-f]{2}/gi) || []).map(h => parseInt(h, 16)), I = u('--ink'), G = u('--nav'), W = on ? I : u('--ink3'); return W.length === 3 && W.every((w, k) => Math.abs(G[k] + s.opacity * (I[k] - G[k]) - w) < .5); }) }; });
          if (P.height !== 83 || document.querySelector('#nav').scrollWidth > P.width || I.some((x, k) => Math.abs(x.w - (P.width - 24) / 4) > .05 || k && Math.abs(x.l - I[k - 1].l - x.w - 8) > .05 || x.n !== '56,32,71,true' || !x.on || !x.c || !/^(0\.15s(,0\.15s){4}|0s(,0s){4})$/.test(x.t))) o.push("the bottom bar: not by Brilliant's measure " + P.height + ' ' + JSON.stringify(I)); }
        // 3.325.0 (the owner's drawings) Progress and You the same: solid, in the tab's own colour, in the middle of their pills, on the same line, as wide as worked out
        for (const [t, w] of [['progress', 68 / 3], ['profile', 64 / 3]]) { const p = document.querySelectorAll('.nav-item[data-tab=' + t + '] svg path'); if (p.length !== 1) { o.push("the bar's " + t + ': not one shape'); continue; } const g = p[0].getBoundingClientRect(), i = p[0].closest('.nav-ic').getBoundingClientRect(), l = tp.getBoundingClientRect(), c = getComputedStyle(p[0]);
          if (c.fill !== getComputedStyle(p[0].closest('.nav-item')).color || c.stroke !== 'none') o.push("the bar's " + t + ': not solid in its own colour'); if (Math.abs(g.left + g.width / 2 - i.left - i.width / 2) > .05) o.push("the bar's " + t + ': not in the middle of its pill');
          if (Math.abs(g.bottom - l.bottom) > .05) o.push("the bar's " + t + ": not on the line of Topics' mark"); if (Math.abs(g.width - w) > .05) o.push("the bar's " + t + ': not as wide as worked out'); }
        // 3.308.0 (the owner) a row's › is the Back arrow's head turned round, as faint as its panel's border, all in one column and in the middle of their rows
        const col = new Set(); for (const v of document.querySelectorAll('.menu-arrow svg')) { const h = v.querySelector('path'), g = h.getBoundingClientRect(), w = v.closest('button'), q = w.getBoundingClientRect(), c = getComputedStyle(h), bt = parseFloat(getComputedStyle(w).borderTopWidth) - parseFloat(getComputedStyle(w).borderBottomWidth), n = "a row's ›, " + w.textContent.trim().slice(0, 16) + ': ';
          if (h.getAttribute('d') !== 'M9.86 7.71L14.15 12L9.86 16.29' || v.getAttribute('viewBox') !== '4 4 16 16' || v.getBoundingClientRect().width !== 20 || [c.strokeWidth, c.strokeLinecap, c.strokeLinejoin].join() !== '2px,butt,miter') o.push(n + "not the arrow's head"); 
          if (Math.abs(g.top + g.height / 2 - q.top - q.height / 2 - bt / 2) > .1) o.push(n + 'not in the middle of its row'); col.add(Math.round((g.left + g.width / 2) * 10)); } if (col.size !== 1) o.push("the rows' › do not stand in one column: " + [...col]);
        const so = document.querySelector('.sign-out .mi'); if (so && Math.round(so.getBoundingClientRect().width) !== 20) o.push('Sign out: not 20 px');
        return o; });
      // 0. 3.309.0 (the owner) one line on a page of panels: the border and the rules inside are as thick as each other; a row's value is in the quiet grey, on one line; 3.310.0 the border, the rules and the › are in that same grey, the name in ink; the Achievements tile is thin, its star and name in its middle, no count; Achievements opens
      const lines = async at => { const e = await page.evaluate(() => { const o = [], cs = getComputedStyle, w = getComputedStyle(document.querySelector('.menu-group')), seen = e => e.offsetWidth;
        for (const g of [...document.querySelectorAll('.menu-group, .ach-strip')].filter(seen)) { if (cs(g).borderTopWidth !== w.borderTopWidth || /(^|[^.\d])0?\.34px/.test(cs(g).boxShadow)) o.push('a panel has another border'); for (const r of [...g.children].slice(1)) if (g.matches('.menu-group') && (cs(r).borderTopWidth !== cs(g).borderTopWidth || cs(r).borderTopColor !== cs(g).borderTopColor)) o.push('a rule of ' + cs(r).borderTopWidth + ' in a border of ' + cs(g).borderTopWidth); }
        const two = v => { const t = document.createElement('i'); t.style.color = v; document.querySelector('.menu-group').appendChild(t); const q = cs(t).color; t.remove(); return q; }, quiet = two('var(--fld-note)'), ink = two('var(--ink)');
        for (const g of [...document.querySelectorAll('.menu-group, .ach-strip')].filter(seen)) if (cs(g).borderLeftColor !== two('var(--edge)') || cs(g).borderLeftWidth !== '2px') o.push('a border not 2 px in --edge'); for (const g of [...document.querySelectorAll('.menu-arrow svg')].filter(x => x.getBoundingClientRect().width)) if (cs(g).color !== quiet) o.push('a › not in the quiet grey');
        for (const g of [...document.querySelectorAll('.menu-item:not(.danger) .menu-lbl, .ach-strip-t')].filter(seen)) if (cs(g).color !== ink) o.push(g.textContent + ': not in ink');
        const st = document.querySelector('.ach-strip'); if (st && seen(st)) { const b = st.getBoundingClientRect(), mid = q => { const z = st.querySelector(q).getBoundingClientRect(); return Math.abs(z.top + z.height / 2 - b.top - b.height / 2); }; if (st.textContent.trim() !== 'Achievements' || b.height > 60 || mid('.chi') > .6 || mid('.ach-strip-t') > .6) o.push('the Achievements tile: ' + st.textContent + ', ' + b.height + ' px'); }
        for (const m of [...document.querySelectorAll('.menu-meta')].filter(seen)) { const t = document.createElement('i'); t.style.color = 'var(--fld-note)'; m.parentNode.appendChild(t); const q = cs(t).color; t.remove(); if (cs(m).color !== q) o.push(m.textContent + ': not in the quiet grey (--fld-note)'); if (m.offsetHeight > 24) o.push(m.textContent + ': on two lines'); }
        if (cs(document.querySelector('.menu-group')).getPropertyValue('--bw-in').trim() !== cs(document.querySelector('.menu-group')).getPropertyValue('--bw-edge').trim()) o.push('--bw-in is not --bw-edge'); return o; }); if (e.length) throw new Error(at + ': ' + e.slice(0, 4).join('; ')); };
      await lines('the You tab'); await page.locator('.ach-strip').first().click(); await page.waitForTimeout(900);
      const ac = await page.locator('.ach-card').count(); if (ac < 12) throw new Error('Achievements does not open: ' + ac + ' cards'); await page.locator('[data-act=back]:visible').last().click(); await page.waitForTimeout(900);
      let mb = await mis(); const vp = page.viewportSize(); await page.setViewportSize({ width: 320, height: vp.height }); await page.waitForTimeout(300); mb = mb.concat(await mis()); await page.setViewportSize(vp); await page.waitForTimeout(300); await page.locator('.prof-gear').first().click(); await page.waitForTimeout(900); mb = mb.concat(await mis());
      await lines('Settings');
      if (mb.length) throw new Error("the menu's icons: " + mb.slice(0, 4).join('; '));
      // 0. 3.305.3, 3.307.1 (the owner: "100 % consistent") the X and the Back are twins, everywhere: one line, square ends, a sharp point, one grey, as tall as each other, in one place to the pixel
      const twin = (arrow, at) => page.evaluate(([arrow, at]) => { const o = [], t = document.createElement('i'), P = document.querySelector('.phone').getBoundingClientRect(); t.style.color = 'var(--ink)'; document.body.appendChild(t); const x = getComputedStyle(t).color; t.remove();
        const L = [...document.querySelectorAll(at)].filter(e => e.offsetWidth); if (L.length !== 1) o.push(L.length + ' marks'); for (const e of L) { const v = e.querySelector('.li'), b = v.querySelector('g').getBBox(), r = v.getBoundingClientRect(), cover = e.matches('.pf-bk');
          for (const p of v.querySelectorAll('path')) { const c = getComputedStyle(p); if (c.strokeWidth !== '2px' || c.strokeLinecap !== 'butt' || c.strokeLinejoin !== 'miter' || (!cover && c.stroke !== x)) o.push('its line, ends or grey: ' + [c.strokeWidth, c.strokeLinecap, c.strokeLinejoin, c.stroke]); }
          if (Math.abs(b.height - 8.58) > .02 || Math.abs(b.width - (arrow ? 11.99 : 8.58)) > .02) o.push('its size: ' + b.width + ' x ' + b.height);
          if (!cover && [r.left - P.left, r.top - P.top, r.width, r.height].join() !== '19,19,30,30') o.push('its place: ' + [r.left - P.left, r.top - P.top, r.width, r.height]);
          const B = e.getBoundingClientRect(), C = getComputedStyle(e), G = getComputedStyle(e, '::before'); if (!cover && ([B.left - P.left, B.top - P.top, B.width, B.height].join() !== '12,12,44,44' || C.borderRadius !== '50%' || C.borderTopWidth !== '0px' || C.backgroundColor !== 'rgba(0, 0, 0, 0)' || G.opacity !== '0' || [G.width, G.height].join() !== '44px,44px' || !/^radial-gradient\(closest-side, .* 95%, rgba\(.*, 0\.(19|125)\) 100%\)$/.test(G.backgroundImage) || G.backdropFilter !== 'none' || G.boxShadow !== 'none')) o.push('its round of glass, unseen at rest (row 69): ' + [B.left - P.left, B.top - P.top, B.width, B.height, C.borderRadius, C.backgroundColor, G.opacity, G.width, G.height, G.backgroundImage, G.boxShadow, G.backdropFilter]); } return o.join('; '); }, [arrow, at]);
      const same = async (n, arrow, at) => { const e = await twin(arrow, at); if (e) throw new Error(n + ': ' + e); };
      /* the change from the one to the other: only slides and fades (the graphics chip's own work: it goes on while the page is busy), and when the real mark takes over not one pixel changes */
      const carry = async (n, q) => {
        const m = await page.evaluate(q => { [...document.querySelectorAll(q)].find(e => e.offsetWidth).click(); const A = window.__nav = document.getAnimations().filter(x => { const g = x.effect.target; return g && (g.closest('.nav-morph') || g.matches('.icon-btn, .tr-x')); }), k = new Set();
          A.forEach(x => { x.effect.getKeyframes().forEach(f => Object.keys(f).forEach(y => k.add(y))); x.pause(); x.currentTime = x.effect.getComputedTiming().endTime - .01; }); document.getAnimations().forEach(x => { if (!A.includes(x) && x.effect.getComputedTiming().endTime < 1e5) x.finish(); });
          return document.querySelectorAll('.nav-morph svg').length + ' ' + [...k].filter(y => !/^(offset|easing|composite|computedOffset)$/.test(y)).sort(); }, q);
        if (m !== (reduce ? '0 ' : '4 opacity,transform,visibility')) throw new Error(n + ', its motion: ' + m);
        await page.waitForTimeout(200); const clip = { x: 8, y: 8, width: 52, height: 52 }, a = (await page.screenshot({ clip })).toString('base64');
        await page.evaluate(() => window.__nav.forEach(x => x.finish())); await page.waitForTimeout(500); const b = (await page.screenshot({ clip })).toString('base64');
        const d = await page.evaluate(async L => { const D = []; for (const u of L) { const i = new Image(); i.src = 'data:image/png;base64,' + u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); D.push(x.getImageData(0, 0, i.width, i.height).data); }
          return D[0].filter((v, i) => Math.abs(v - D[1][i]) > 3).length + ' ' + document.querySelectorAll('.nav-morph').length; }, [a, b]);
        if (d !== '0 0') throw new Error(n + ', where the real mark takes over: ' + d + ' (pixels that change, drawings left)');
      };
      // 3.312.0 (the owner: "one tap does nothing, it takes two") on every Back and X a tap is a tap though the finger slides 16 px meanwhile, and once only; gone off the mark it is none
      const cdp = await ctx.newCDPSession(page), th = (t, x, y) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x, y }] });
      const slidTap = async (n, q) => { for (const [dx, dy, want] of [[0, 70, 0], [0, 16, 1]]) {
        const b = await page.evaluate(q => { const e = [...document.querySelectorAll(q)].find(e => e.offsetWidth), r = e.getBoundingClientRect(); window.__tap1 = 0; if (!e.__tap1) { e.__tap1 = true; e.addEventListener('click', () => window.__tap1++); } return [r.left + r.width / 2, r.top + r.height / 2]; }, q);
        await th('touchStart', b[0], b[1]); for (let i = 1; i <= 4; i++) await th('touchMove', b[0] + dx * i / 4, b[1] + dy * i / 4); await th('touchEnd'); await page.waitForTimeout(want ? 900 : 300);
        const got = await page.evaluate(() => window.__tap1); if (got !== want) throw new Error(n + ', the finger slid ' + dy + ' px: tapped ' + got + ' times, not ' + want); } };
      await same("Settings' Back", true, '#screens .icon-btn[data-act=back]');
      // 3.334.0, 3.337.0 (row 69) under the finger its glass comes and grows to 1.15; tapped, the mark flies 40 px on, out of it, as the glass thins away, in 220 ms; with motion reduced the glass is simply there
      await th('touchStart', 34, 34); await page.waitForTimeout(250); const grown = await page.evaluate(() => { const b = document.querySelector('#screens .icon-btn[data-act=back]'); return (b.getBoundingClientRect().width / 44).toFixed(2) + ' ' + getComputedStyle(b, '::before').opacity; });
      await page.evaluate(() => { window.__fly = ''; const o = new MutationObserver(() => { const b = document.querySelector('.nav-morph'); if (!b || window.__fly) return; window.__fly = document.getAnimations().filter(a => a.effect.target && a.effect.target.closest('.nav-morph .nm-p')).map(a => a.effect.getComputedTiming().duration + ' ' + (k => k.transform || k.opacity)(a.effect.getKeyframes().slice(-1)[0])).join(); }); o.observe(document.querySelector('.phone'), { childList: true }); window.__flyO = o; });
      await th('touchEnd'); await page.waitForTimeout(900); const fly = await page.evaluate(() => { window.__flyO.disconnect(); return window.__fly + ' ' + document.querySelectorAll('.nav-morph').length; });
      if (grown + ' ' + fly !== (reduce ? '1.00 1  0' : '1.15 1 220 0,220 translate3d(-40px, 0px, 0px) 0')) throw new Error("Settings' Back, its motion: " + grown + ' ' + fly);
      await page.locator('.prof-gear').click(); await page.waitForTimeout(1100);
      await slidTap("Settings' Back", '#screens .icon-btn[data-act=back]'); await same("the open cover's Back", true, '.pf-bk');
      // 3.307.3 (the owner) on the open cover the arrow is as large as every other Back (30 px drawn, see same() above), in the middle of its 44 px round, no line round that
      const cb = await page.evaluate(() => { const o = [], k = document.querySelector('.pf-bk .li').getBoundingClientRect(), y = document.querySelector('.pf-bk'), z = y.getBoundingClientRect(), g = k.width - 30;
        if (Math.abs(g) > .05) o.push('not as large as every other Back: ' + g.toFixed(2) + ' px'); if (Math.abs(k.left + k.width / 2 - z.left - z.width / 2) > .1 || Math.abs(k.top + k.height / 2 - z.top - z.height / 2) > .1) o.push('not in the middle'); if (getComputedStyle(y).borderTopWidth !== '0px' || Math.abs(z.width - 44) > .1 || Math.abs(z.height - 44) > .1) o.push('a line round it, or not 44 px'); return o.join('; '); });
      if (cb) throw new Error("the open cover's Back: " + cb);
      // 3.312.0 (the owner) the three marks on the cover are glass; one tap on the Back is enough though the finger slid 12 px or a pull has just ended; its arrow flies only with motion on
      const gl = await page.evaluate(() => ['.prof-gear', '.pf-me', '.pf-bk'].filter(q => { const c = getComputedStyle(document.querySelector(q)); return !/blur\(14px\)/.test(c.backdropFilter) || !/^rgba\(.*0\.\d+\)$/.test(c.backgroundColor); })); if (gl.length) throw new Error('not glass: ' + gl);
      const pull = async () => { await th('touchStart', 180, 180); for (let i = 1; i <= 8; i++) { await th('touchMove', 180, 180 + i * 45); await page.waitForTimeout(12); } await th('touchEnd'); };
      for (const slid of [12, 0]) {
        await pull(); await page.waitForTimeout(slid ? 900 : 230); if (await page.evaluate(() => window.__iopetProf.pf().y) < 100) throw new Error('a pull did not open the cover');
        await page.evaluate(() => { window.__flew = 0; document.querySelector('.pf-bk').addEventListener('animationstart', e => { if (e.animationName === 'pf-fly') window.__flew++; }); });
        const b = await page.locator('.pf-bk').boundingBox(), x = b.x + 22, y = b.y + 22; await th('touchStart', x, y); if (slid) { await th('touchMove', x + 6, y + 6); await th('touchMove', x + slid, y + slid); } await th('touchEnd');
        await page.waitForTimeout(1100); const flew = await page.evaluate(() => window.__flew > 0); const r = await page.evaluate(() => [window.__iopetProf.pf().y, document.querySelectorAll('.pf-bk.fly').length].join());
        if (r !== '0,0' || flew === reduce) throw new Error("the open cover's Back, one tap" + (slid ? ', the finger slid' : ' right after a pull') + ': ' + [r, flew]); }
      // 0. 3.306.0 (the owner) the You tab's two hexagons grow under the finger and go back if it slides off; their page opens out of them and closes into them; 3.306.1 "Edit profile" first: its words slide left and are gone just before the rolling hexagon (with motion reduced nothing grows, rolls or opens)
      const one = fn => page.evaluate(fn), left = () => one(() => document.querySelectorAll('.mk-pg, .mk-un, .mk-bk, .mk-rd, .mk-no, .mk-hd, .sw, .scr-out, .scr-in').length), scr = () => one(() => document.querySelector('#screens > .screen').getAttribute('data-screen'));
      const hexagon = async (q, to, words) => {
        const box = () => page.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, r: r.right }; }, q), b0 = await box(), no = m => { throw new Error(q + ', its motion: ' + m); };
        await page.mouse.move(b0.x, b0.y); await page.mouse.down(); await page.waitForTimeout(250); const up = await box(), rd = await one(() => [...document.querySelectorAll('.mk-rd')].map(e => getComputedStyle(e).visibility).join()); await page.mouse.move(b0.x - 90, b0.y + 130, { steps: 3 }); await page.waitForTimeout(700); const dn = await box(); await page.mouse.up(); await page.waitForTimeout(700);
        if (rd !== (reduce ? '' : 'hidden')) no('3.313.0 under the finger its pieces must be ready and not yet seen (with motion reduced: none): "' + rd + '"'); if (await left()) no('the finger slid off, and its pieces are left');
        if (Math.abs(up.w / b0.w - (reduce ? 1 : 1.15)) > .01 || up.r > 360) no('under the finger it is ' + (up.w / b0.w).toFixed(3) + ' of its size, its right edge at ' + up.r.toFixed(0)); if (Math.abs(dn.w - b0.w) > .2 || await scr() !== 'profile') no('the finger slid off, and it did not go back, or its page opened');
        await page.evaluate(MARK_SEE); const m = await page.evaluate(q => { const was = document.querySelector('#screens > .screen'); document.querySelector(q).click(); return window.__mkSee([0, .1, .2, .25, .3, .33, .4, .5, 1], was); }, q); if (m && !m.first) no('it does not set out in the tap itself'); if (!m !== reduce) no(reduce ? 'motion is reduced, and its page still moves' : 'its page does not open out of it');
        if (m) { if (m.moves !== 'opacity,transform' || m.bar !== 'visible,1,700,0') no('more than transform and opacity moves, or the bottom bar by itself: ' + m.moves + ' | ' + m.bar); if (m.T !== (words ? 450 : 300)) no('it takes ' + m.T + ' ms'); if (!!m.way[0].tx !== words) no('its words'); }
        if (m && words) { const a = m.way.slice(0, 8), w0 = a[0], gap = w0.edge - w0.hex[0] - 8.6;   // (the hexagon's corner is 8.6 px from its middle)
          if (gap < .5 || gap > 3) no('its words do not end just before the hexagon: ' + gap.toFixed(1) + ' px'); if (Math.abs(w0.turn) > 1 || Math.abs(Math.abs(a[7].turn) - 180) > 1) no('it does not roll as the words come: ' + a.map(x => Math.round(x.turn)));
          if (a.some((x, i) => i && x.tx[1] > a[i - 1].tx[1] + .1) || a[7].tx[1] > w0.edge + .5) no('its words do not slide left and end before it: ' + a.map(x => Math.round(x.tx[1] - w0.edge))); if (a.slice(0, 5).some(x => Math.hypot(x.hex[0] - w0.hex[0], x.hex[1] - w0.hex[1]) > .5)) no('the hexagon moves while the words go in'); }
        const over = m && await page.evaluate(() => new Promise(r => { const f = () => (document.querySelector('.mk-bk') ? requestAnimationFrame(f) : r(getComputedStyle(document.querySelector('#nav')).visibility)); f(); })); if (m && over !== 'hidden') no('the bottom bar fades once more over its page');
        await page.waitForTimeout(900); if (await scr() !== to || await left()) no('its page is ' + await scr() + ', left over: ' + await left());
        const shut = await one(() => new Promise(r => { addEventListener('popstate', () => setTimeout(async () => { const m = await window.__mkSee([0, .5, 1]); r(m && { first: m.first, moves: m.moves, bar: m.bar, T: m.T, win: m.way[2].win }); }, 0), { once: true }); history.back(); })); if (!shut !== reduce) no(reduce ? 'motion is reduced, and Back still moves the page' : 'Back does not close the page into it');
        if (shut && (!shut.first || shut.moves !== 'opacity,transform' || shut.bar !== 'visible,1,700,0' || shut.T !== 260 || Math.abs(shut.win[2] - (words ? b0.w : 36)) > 1)) no('Back: ' + JSON.stringify(shut));
        await page.waitForTimeout(900); const b1 = await box(); if (await scr() !== 'profile' || await left() || Math.abs(b1.w - b0.w) > .2 || Math.abs(b1.x - b0.x) > .2 || (words && await page.locator(q).textContent() !== 'Edit profile')) no('after Back it is not as it was: ' + JSON.stringify([b0, b1]));
      };
      // 0. 3.326.0 (the owner, 31 Dec 2026) the sheet's way: a tap, a second tap, the cover's Back (with motion reduced it is there at once); its blur was ready beforehand
      let sh; await laid();
      for (const [how, w, look] of [['tap', 'half', '0,0,0|1,1,1|1,0,0'], ['tap', 'full', '1,1,1|0,0,0|1,1,1'], ['back', '', '0,0,0|0,0,0|0,0,0']]) { const v = await page.evaluate(PF_WAY, how), at = async () => page.evaluate(w => { const p = window.__iopetProf.pf(); return Math.abs(p.y - (w ? p[w] : 0)); }, w), at0 = await at(); await page.waitForTimeout(reduce ? 60 : 1000); sh = await sheet();
        if (reduce ? !v.none || at0 > .5 : v.none || v.bad || v.t90 > (w === 'half' ? 380 : 290)) throw new Error("the sheet's way (" + how + ', ' + (w || 'shut') + '): ' + JSON.stringify([v, at0])); if (await at() > .5 || !sh.plain || [sh.E, sh.F, sh.D].join('|') !== look) throw new Error("the sheet's way (" + how + ', ' + (w || 'shut') + ') does not end as it should: ' + JSON.stringify(sh)); }
      await hexagon('.prof-gear', 'settings', false); await page.mouse.click(60, 60); await page.waitForTimeout(1200); await hexagon('.pf-me', 'profile-edit', true);
      await one(() => document.querySelector('.prof-edit').click()); if (await one(() => document.querySelectorAll('.mk-pg, .mk-bk').length)) throw new Error('the text link Edit profile must open its page by the fade'); await page.waitForTimeout(700); await page.goBack(); await page.waitForTimeout(700); await page.goBack(); await page.waitForTimeout(900);
      // 0. 3.303.0 the DP editor: the picture travels to its place (with motion reduced it is just there), then stands still while the steps change
      const dps = async where => { const bad = await page.evaluate(DP_HEX); if (bad.length) throw new Error('3.319.0 ' + where + ': ' + bad.join('; ')); }; await dps('the You tab');
      await page.locator('.prof-edit').first().click(); await page.waitForTimeout(700); await dps('Edit profile');
      const de = await page.evaluate(() => { document.querySelector('[data-act=dpn-edit]').click(); const f = document.querySelectorAll('.dp-fly').length, b = document.querySelector('.de-box').getBoundingClientRect(); return { f: f, w: b.width, t: getComputedStyle(document.querySelector('.de-st:not(.on)')).transform }; });
      if (de.f !== (reduce ? 0 : 1) || de.w < 149.9 || (de.t === 'none') !== reduce) throw new Error('the DP editor does not open as it should: ' + JSON.stringify(de));
      await page.waitForTimeout(700); if (await page.locator('.dp-fly').count() || !(await page.locator('.de-box').isVisible())) throw new Error('the travelling picture was not put away');
      await dps('the DP editor'); await page.fill('#de-nm', 'Tuntun'); for (const n of [3, 4, 5]) { await page.locator('[data-act=de-next]').click(); await page.waitForTimeout(500); await dps('the DP editor, step ' + n); } for (let i = 0; i < 3; i++) { await page.goBack(); await page.waitForTimeout(400); }
      await page.goBack(); await page.waitForTimeout(700); await page.goBack(); await page.waitForTimeout(700);
      // 0. 3.298.0 a page changes by the one fade, at the tap (with motion reduced it just changes)
      const pc = await page.evaluate(() => { document.querySelector('[data-act=tab][data-tab=topics]').click(); const s = document.querySelector('#screens > .screen'), o = document.querySelector('.scr-out'), n = document.querySelector('.scr-in');
        return { s: s && s.getAttribute('data-screen'), out: o ? getComputedStyle(o).animationName : '', in: n ? getComputedStyle(n).animationName : '' }; });
      if (pc.s !== 'topics' || pc.out !== (reduce ? '' : 'scr-out') || pc.in !== (reduce ? '' : 'scr-in')) throw new Error('a page must change at the tap, ' + (reduce ? 'with no motion' : 'by one fade') + ': ' + JSON.stringify(pc));
      // 0b. 3.318.0 (the owner, 25 Dec 2026, "as Brilliant's"; it was "what matters comes first", 3.301.0) the page comes in one piece on the soft spring, no part of it by itself, over the one that goes; and nothing stays hidden
      const wv = await page.evaluate(() => { const an = q => { const e = document.querySelector(q), a = e && e.getAnimations().find(x => x.animationName === 'scr-in'); return a ? a.effect.getTiming().delay + '+' + a.effect.getTiming().duration : ''; };
        return [an('#screens'), an('.subj-row') || an('.ch-list') || '', an('.mat-hero'), an('#screens') && +getComputedStyle(document.querySelector('#screens')).zIndex > +getComputedStyle(document.querySelector('.scr-out')).zIndex ? 'over' : ''].join('|'); });
      if (wv !== (reduce ? '|||' : '0+300|||over')) throw new Error('a page must come in one piece over the one that goes: ' + wv);
      await page.waitForTimeout(1300);
      const hid = await page.evaluate(() => document.querySelectorAll('.scr-in').length + '|' + getComputedStyle(document.querySelector('.mat-hero')).opacity);
      if (hid !== '0|1') throw new Error('a part of the page is still hidden: ' + hid);
      // 1. a locked panel's lock: its picture box is not the grey emoji box, and its two orange stripes run (or stand still when reduced)
      const lk = await page.evaluate(() => { const l = document.querySelector('.path .k-locked .lk-big'); if (!l) return null; const ic = l.closest('.chp-ic'), a = getComputedStyle(l, '::before').transform;
        return { grey: getComputedStyle(ic).filter !== 'none' || ic.classList.contains('chp-emo'), a: a, anim: getComputedStyle(l, '::before').animationName }; });
      if (!lk) throw new Error('no locked panel to measure');
      await page.waitForTimeout(260);
      const lk2 = await page.evaluate(() => getComputedStyle(document.querySelector('.path .k-locked .lk-big'), '::before').transform);
      if (lk.grey) throw new Error("the locked panel's lock sits in the grey emoji box: its orange stripes go grey");
      if (!reduce && (lk.anim !== 'lk-mv' || lk2 === lk.a)) throw new Error("the lock's stripes do not run (animation " + lk.anim + ')');
      if (reduce && lk.anim !== 'none') throw new Error('with motion reduced the lock must stand still, it runs ' + lk.anim);
      // 1b. 3.318.0 (the owner, 25 Dec 2026, "as Brilliant's") a panel under a finger, a locked one too: its face goes 4 px down over its lip, on the quick spring (with motion reduced at once), and nothing else answers: no colour, no ring, nothing round it moves
      for (const q of ['.ch-panel:not(.k-locked):not(.k-soon)', '.ch-panel.k-locked']) {
        const at = await page.evaluate(q => { const e = window.__pn = [...document.querySelectorAll('#screens .path')].map(l => l.querySelector(':scope>' + q)).find(Boolean); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q);
        if (!at) throw new Error('no panel to press: ' + q); await page.waitForTimeout(300);
        const look = () => page.evaluate(() => { const e = window.__pn, f = e.querySelector('.chp-f'), c = getComputedStyle(f), n = e.nextElementSibling || e.previousElementSibling, y = x => +x.getBoundingClientRect().top.toFixed(2); return { y: y(f), lip: y(e) + '/' + e.offsetHeight + '/' + y(n) + '/' + n.offsetHeight, look: [c.backgroundColor, c.backgroundImage, c.borderColor, c.boxShadow, c.filter, c.opacity].join(' '), t: c.transitionProperty + ' ' + c.transitionDuration, more: e.querySelectorAll('*').length }; });
        const a = await look(); await page.mouse.move(at[0], at[1]); await page.mouse.down(); await page.waitForTimeout(350); const h = await look(); await page.mouse.move(2, 300); await page.mouse.up(); await page.waitForTimeout(350); const z = await look();
        if (Math.abs(h.y - a.y - 4) > .1 || Math.abs(z.y - a.y) > .1) throw new Error(q + ' must go 4 px down and come back: ' + [h.y - a.y, z.y - a.y]);
        if (h.lip !== a.lip || h.look !== a.look || h.more !== a.more) throw new Error(q + ': something else answers the finger: ' + JSON.stringify([a, h])); if (!reduce && a.t !== 'transform 0.2s') throw new Error(q + ' does not go down on the quick spring: ' + a.t); if (reduce && !/ 0s$/.test(a.t)) throw new Error(q + ' moves with motion reduced: ' + a.t);
      }
      // 1c. 3.318.0 a subject tapped: page and tile are in their new place at once and only seen to come there (transform alone, 280 and 200 ms); the line under the tile never moves; every part's name rests at one height
      if (await page.locator('#screens .subj').count()) {
        const names = [];
        for (const id of ['sci', 'math', 'mat']) {
          const g = await page.evaluate(id => { const s = document.querySelector('#screens > .screen'), l = s.querySelector('.subj-ind'), x0 = l.getBoundingClientRect().left; s.querySelector('.subj[data-id=' + id + ']').click();
            const an = [...s.querySelectorAll('.mat-hero, .path, .subj-tr')].flatMap(e => e.getAnimations()).filter(a => !a.transitionProperty), k = [...new Set(an.flatMap(a => a.effect.getKeyframes().flatMap(Object.keys)))].filter(n => !['offset', 'computedOffset', 'easing', 'composite'].includes(n)).join();
            return new Promise(r => { let still = true; const t0 = performance.now(), f = () => { if (Math.abs(l.getBoundingClientRect().left - x0) > .01) still = false; if (performance.now() - t0 < 500) return requestAnimationFrame(f);
              const on = [...s.querySelectorAll('.subj.on')], pad = parseFloat(getComputedStyle(s.querySelector('.subj-tr')).paddingLeft); r({ n: an.length, k, ms: [...new Set(an.map(a => a.effect.getTiming().duration))].sort().join(), still, on: on.map(e => e.dataset.id).join(), x: on[0].getBoundingClientRect().left - pad, y: s.querySelector('.mat-hero[data-subj=' + id + '] .mh-title').getBoundingClientRect().top,
                left: [...s.querySelectorAll('.mat-hero, .path, .subj-tr')].filter(e => e.getAnimations().length).length }); }; f(); }); }, id);
          names.push(g.y); if (g.on !== id || Math.abs(g.x) > 1 || !g.still || g.left) throw new Error('the tile ' + id + ': ' + JSON.stringify(g)); if (reduce ? g.n : g.k !== 'transform' || g.ms !== '200,280') throw new Error('the tile ' + id + ', its motion: ' + JSON.stringify(g));
        }
        if (Math.max(...names) - Math.min(...names) > 1) throw new Error("the parts' names do not rest at one height: " + names.map(Math.round));
      }
      await page.evaluate(() => { document.querySelector('#screens > .screen').scrollTop = 0; }); await page.waitForTimeout(400);
      // 2. the ? by a result: skip the first question and watch it
      await page.locator(cname === 'neet' ? '[data-act=start]' : '[data-act=chapter]').first().click(); await page.waitForTimeout(1500);
      const ch = !!(await page.locator('#screens .icon-btn[data-act=back]').count()); if (ch) { await same("a chapter's Back", true, '#screens .icon-btn[data-act=back]'); await carry('the arrow into the X', '#screens [data-act=start-smart], #screens [data-act=start]'); await page.waitForTimeout(700); }
      for (let g = 0; g < 3 && !(await page.locator('[data-act=skip]').count()); g++) { await page.locator('[data-act=start-smart], [data-act=start]').first().click(); await page.waitForTimeout(1500); }
      await same("the set's X", false, '#screens .icon-btn[data-act=quit]');
      await page.locator('[data-act=skip]').first().click(); await page.waitForTimeout(1500);
      // 3.314.0 (the owner: "100 % visual perfection, 0 % irregularity") the result's head stands on one line: the middle of the capitals of the word, the ? and the XP, the middle of the
      // flag and of the replay's arrow, each on the middle of the round, measured from the letters' own foot (a phone rounds a line's box its own way, and set them up to 1 px apart)
      const uneven = await page.evaluate(() => { const o = [], h = document.querySelector('.q-result .qr-head').cloneNode(true), q = (e, s) => e.querySelector(s), mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
        h.style.cssText = 'position:absolute;left:0;right:0;top:0;visibility:hidden'; q(document, '.q-result').appendChild(h);
        const w = q(h, '.qr-why'); w.classList.remove('hint'); w.insertAdjacentHTML('afterend', '<button type="button" class="qr-why tr-replay"><span class="qr-q"><svg viewBox="0 0 24 24" width="20" height="20"></svg></span></button><span class="fb-xp num" style="animation:none"><span class="xp-p">+</span>10 XP</span>');
        const [x, y] = mid(w), foot = e => { const i = document.createElement('i'); i.style.cssText = 'display:inline-block;width:0;height:0'; e.appendChild(i); const b = i.getBoundingClientRect().bottom; i.remove(); return b - .35 * parseFloat(getComputedStyle(e).fontSize) - y; };
        const say = (n, v) => { if (Math.abs(v) > .1) o.push(n + ' stands ' + Math.abs(v).toFixed(2) + ' px too ' + (v < 0 ? 'high' : 'low')); };
        say('the word', foot(q(h, '.fb-title'))); say('the ?', foot(q(w, '.qr-q'))); say('the XP', foot(q(h, '.fb-xp'))); say('the flag', mid(q(h, '.qr-flag path'))[1] - y); say("the flag's place", mid(q(h, '.qr-flag path'))[0] - mid(q(h, '.qr-flag'))[0]);
        const past = q(document, '.q-result .qr-flag path').getBoundingClientRect().right - q(document, '.q-result .qr-go').getBoundingClientRect().right; if (Math.abs(past) > .1) o.push("the flag's right edge is " + past.toFixed(2) + " px from Continue's");
        const rp = q(h, '.tr-replay'), a = mid(q(rp, 'svg')), c = mid(rp); say("the replay's arrow", a[1] - c[1]); say("the replay's arrow (sideways)", a[0] - c[0]);
        if (Math.abs(foot(q(h, '.xp-p')) - foot(q(h, '.fb-xp')) + .05 * parseFloat(getComputedStyle(q(h, '.fb-xp')).fontSize)) > .1) o.push("the + is not .05em over the number's foot");
        const l = c => { c = c / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }, Y = c => .2126 * l(c[0]) + .7152 * l(c[1]) + .0722 * l(c[2]), n = s => s.match(/[\d.]+/g).map(Number), g = n(getComputedStyle(q(document, '.q-result')).backgroundColor), f = n(getComputedStyle(q(h, '.qr-flag')).color), k = f.length > 3 ? f[3] : 1;
        const A = Y(g), B = Y([0, 1, 2].map(i => f[i] * k + g[i] * (1 - k))), r = (Math.max(A, B) + .05) / (Math.min(A, B) + .05); if (r < 2.4 || r > 3.1) o.push("the flag is not as quiet as the X on its page (2.5:1): " + r.toFixed(2) + ':1');
        h.remove(); return o; });
      if (uneven.length) throw new Error("the result's head: " + uneven.join('; '));
      const seen = new Set(); for (let i = 0; i < 16; i++) { seen.add(await page.evaluate(() => { const w = document.querySelector('.qr-why.hint'); return w ? getComputedStyle(w).transform : 'none-element'; })); await page.waitForTimeout(150); }
      if (seen.has('none-element')) throw new Error('the ? by the result is missing or not calling (no .hint)');
      if (!reduce && seen.size < 3) throw new Error('the ? by the result does not swing (' + seen.size + ' look(s) in 2.4 s)');
      if (reduce && seen.size > 1) throw new Error('with motion reduced the ? must stand still, it moved');
      if (ch) { await carry('the X into the arrow', '#screens .icon-btn[data-act=quit]'); await same("a chapter's Back, back from a set", true, '#screens .icon-btn[data-act=back]');
        await page.waitForTimeout(500); await page.evaluate(() => window.__iopetOpenTrain('mi')); await page.waitForTimeout(1200); await same("Training's X", false, '#screens .tr-x'); await carry("Training's X into the arrow", '#screens .tr-x');
        // on a slow phone (the next page takes 0.7 s to build) the phone's own click comes after ours, when that page's arrow already stands under the finger: one tap is still one page back
        await page.waitForTimeout(600); await page.locator('#screens [data-act=start-smart], #screens [data-act=start]').first().click(); await page.waitForTimeout(1500);
        await page.evaluate(() => { const busy = ms => { const t = performance.now(); while (performance.now() - t < ms); }; document.addEventListener('pointerup', window.__slowUp = () => busy(90)); document.addEventListener('click', window.__slowPg = e => { if (!e.isTrusted) busy(700); }); });
        const qx = await page.locator('#screens .icon-btn[data-act=quit]').boundingBox(); await th('touchStart', qx.x + 22, qx.y + 22); await th('touchEnd'); await page.waitForTimeout(2200); await page.evaluate(() => { document.removeEventListener('pointerup', window.__slowUp); document.removeEventListener('click', window.__slowPg); });
        if (await scr() !== 'chapter') throw new Error("on a slow phone one tap on the set's X does not go one page back: " + await scr());
        await slidTap("a chapter's Back", '#screens .icon-btn[data-act=back]'); }
      else await slidTap("the set's X", '#screens .icon-btn[data-act=quit]');
      // 3.314.0 a right answer's XP: never "+0 XP" in sight (with motion reduced it stood there for a second), and it ends on its whole number
      const xpAt = () => page.evaluate(() => { const s = window.__iopetQz.s(), it = s.items[s.i]; return it.g || it.card || !it.order ? -1 : it.order.indexOf(it.q.a); });
      await page.locator(cname === 'neet' ? '[data-act=start]' : '[data-act=chapter]').first().click(); await page.waitForTimeout(1500);
      for (let g = 0; g < 3 && !(await page.locator('[data-act=skip]').count()); g++) { await page.locator('[data-act=start-smart], [data-act=start]').first().click(); await page.waitForTimeout(1500); }
      const on = async () => { await page.locator('[data-act=next]').first().click(); await page.waitForTimeout(900); };
      for (let g = 0; g < 8 && await xpAt() < 0; g++) { await page.locator('[data-act=skip]').first().click(); await page.waitForTimeout(700); await on(); }
      await page.locator('[data-act=pick][data-i="' + await xpAt() + '"]').first().click(); await page.waitForTimeout(400);
      const xpSeen = page.evaluate(() => new Promise(done => { const o = [], t0 = performance.now(); (function f() { const e = document.querySelector('.q-result .fb-xp'); if (e) o.push([e.textContent, +getComputedStyle(e).opacity]); if (performance.now() - t0 < 2600) requestAnimationFrame(f); else done(o); })(); }));
      await page.locator('[data-act=check]').first().click(); const xp = await xpSeen, xpEnd = xp[xp.length - 1];
      if (!xpEnd || !/^\+[1-9]\d* XP$/.test(xpEnd[0]) || xpEnd[1] < 1) throw new Error("a right answer's XP does not end on its number: " + JSON.stringify(xpEnd));
      if (xp.some(v => /^\+0 /.test(v[0]) && v[1] > .9)) throw new Error('a right answer shows "+0 XP" for ' + xp.filter(v => /^\+0 /.test(v[0]) && v[1] > .9).length + ' pictures');
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.315.0 (the owner, 24 Dec 2026: "take the delay off all four tabs") THE TWO LONG TABS STAND READY, in every course, with motion on and off. Topics and Progress are
     built beforehand, and a tap on their tab only shows them: in the tap none of their parts is made (the bottom bar waited for all 2,900 of them). Until then nobody sees,
     touches or hears them, nothing in them moves, and at rest the app does nothing at all. Never an old page: what changed just before the tap is in the page that comes.
     (With Progress open, Topics stands ready before it in the document: a check looks for things in #screens.) */
  for (const [cname, path3] of COURSES) for (const reduce of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: 'block', colorScheme: 'dark', reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(); let label = 'the long tabs stand ready: ' + cname + (reduce ? ', motion reduced' : '');
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 }); await enter(page, path3);
      const ready = async n => { await page.waitForTimeout(350);   // (a new page takes no tap for 300 ms)
        await page.waitForFunction(n => [...document.querySelectorAll('.scr-rdy')].filter(o => o.key).length === n && !document.querySelector('.scr-out, .scr-in'), n, { timeout: 9000 }).catch(() => { throw new Error('they are not made ready'); }); };
      // a tap on a tab, what: something that changes just before it. own: the page that comes is the very one that stood ready; made: the parts made within the tap
      const tab = (t, what) => page.evaluate(([t, what]) => {
        const o = document.querySelector('.scr-rdy > .screen[data-screen=' + t + ']'), m = new MutationObserver(() => {}), u = window.__iopetProf.user(), B = window.__iopetQz.bank();
        if (what) Object.keys(B).forEach(k => { const q = B[k].find(q => !u.q[q.id]); if (q) u.q[q.id] = { a: 1, c: 1, ok: 1, t: Date.now(), x: 10 }; });
        m.observe(document.querySelector('#phone'), { childList: true, subtree: true }); document.querySelector('[data-act=tab][data-tab=' + t + ']').click();
        const made = m.takeRecords().reduce((n, r) => n + [...r.addedNodes].reduce((k, e) => k + 1 + (e.querySelectorAll ? e.querySelectorAll('*').length : 0), 0), 0), s = document.querySelector('#screens > .screen'); m.disconnect();
        return { s: s.getAttribute('data-screen'), own: !!o && s === o, made: made, top: s.scrollTop }; }, [t, what]);
      const now = async at => { await page.waitForTimeout(700); if (!(await page.evaluate(() => { const g = () => document.querySelector('#screens > .screen').innerHTML.replace(/(class="[^"]*lk-big[^"]*?) run(?=[ "])/g, '$1') /* (which locks are in view and run, lkRun, is told just after a page is drawn) */, a = g(); document.querySelector('#screens').words = ''; /* (else it is not drawn again: 3.341.0) */ window.__iopetProf.repaint(); return a === g(); }))) throw new Error(at + ': the page that came is not as it is drawn now'); };
      const shown = async (t, at) => { const r = await tab(t); if (r.s !== t || !r.own || r.made > 40) throw new Error(at + ': the tap builds the page anew: ' + JSON.stringify(r)); return r; };
      const wait = async at => { const un = await page.evaluate(() => { const o = [], L = [...document.querySelectorAll('#phone > div')], live = L.indexOf(document.querySelector('#screens')), ids = {};
        document.querySelectorAll('[id]').forEach(e => { if (ids[e.id]) o.push('the id ' + e.id + ' stands twice: a picture may take the colours of another page'); ids[e.id] = 1; });
        for (const b of document.querySelectorAll('.scr-rdy')) { const n = b.firstChild.getAttribute('data-screen'); if (b.getAttribute('aria-hidden') !== 'true') o.push(n + ' is read aloud'); if (getComputedStyle(b).contentVisibility !== 'hidden') o.push(n + ' is drawn'); if (L.indexOf(b) < live) o.push(n + ' stands before the page that is seen'); }
        const a = document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest('.scr-rdy')); if (a.length) o.push(a.length + ' motions in them, the first ' + (a[0].animationName || a[0].transitionProperty));
        for (let y = 20; y < innerHeight; y += 40) { const e = document.elementFromPoint(180, y); if (e && e.closest('.scr-rdy')) { o.push('they take the touch'); break; } } return o.slice(0, 3).join('; '); }); if (un) throw new Error('while they wait, ' + at + ': ' + un); };
      await ready(2); await wait('just built');
      const busy = await page.evaluate(() => new Promise(r => { let n = 0; const st = window.setTimeout, rf = window.requestAnimationFrame; window.setTimeout = function () { n++; return st.apply(window, arguments); }; window.requestAnimationFrame = function () { n++; return rf.apply(window, arguments); };
        st(() => { window.setTimeout = st; window.requestAnimationFrame = rf; r(n); }, 1500); }));
      if (busy) throw new Error('at rest the app goes on working: ' + busy + ' times in 1.5 s');
      await shown('topics', 'Home to Topics'); await now('Topics'); await ready(1); await shown('progress', 'Topics to Progress'); await now('Progress'); await ready(1); await shown('topics', 'Progress to Topics');
      // it stays where it was left, from the first picture on
      await page.waitForTimeout(400); const y = await page.evaluate(() => { const s = window.__left = document.querySelector('#screens > .screen'); s.scrollTop = 420; return s.scrollTop; }); await page.waitForTimeout(500);
      await tab('profile'); await page.waitForTimeout(1500); await ready(2); await wait('seen once'); const back = await shown('topics', 'You to Topics'); if (!y || back.top !== y) throw new Error('Topics was left at ' + y + ' and opens at ' + back.top); if (!(await page.evaluate(() => window.__left === document.querySelector('#screens > .screen')))) throw new Error('nothing changed, and Topics was built once more'); await page.waitForTimeout(400); await page.evaluate(() => { document.querySelector('#screens > .screen').scrollTop = 0; }); await page.waitForTimeout(400);
      // never an old page: answers, the width and the look changed just before the tap
      for (const t of ['topics', 'progress']) { await tab('home'); await ready(2); const r = await tab(t, 'answers'); if (r.own) throw new Error(t + ': answers given just before the tap are not in it'); await now(t + ', with new answers'); }
      await tab('home'); await ready(2); await page.setViewportSize({ width: 412, height: 780 }); if ((await tab('topics')).own) throw new Error('the width changed just before the tap, and Topics comes as it was laid out before'); await now('Topics at 412 px');
      await tab('home'); await ready(2); await page.emulateMedia({ colorScheme: 'light' }); const l = await tab('topics'), c = await page.evaluate(() => [document.documentElement.getAttribute('data-theme'), getComputedStyle(document.querySelector('#screens .ch-panel')).backgroundColor]); await page.waitForTimeout(700);
      const c2 = await page.evaluate(() => getComputedStyle(document.querySelector('#screens .ch-panel')).backgroundColor); if (l.own || c[0] !== 'light' || c[1] !== c2) throw new Error('the look changed just before the tap, and Topics comes in the old one, or turns slowly: ' + JSON.stringify([l.own, c, c2]));
      // whichever box the You tab lies in, the page that opens out of its hexagon is drawn over the hexagon's pieces
      for (const from of reduce ? [] : ['home', 'topics']) { await tab(from); await page.waitForTimeout(700); await tab('profile'); await page.waitForTimeout(700);
        const over = await page.evaluate(() => new Promise(r => { document.querySelector('.prof-gear').click(); const t0 = performance.now(), f = () => { const b = document.querySelector('.mk-bk'), p = document.querySelector('.mk-pg'); if (b && p) r(b.compareDocumentPosition(p) & 4 ? '' : 'its pieces lie over it'); else if (performance.now() - t0 > 2000) r('it does not open out of its hexagon'); else requestAnimationFrame(f); }; f(); }));
        if (over) throw new Error('Settings, the You tab come from ' + from + ': ' + over); await page.waitForTimeout(900); await page.goBack(); await page.waitForTimeout(900); }
      ok(label);
      /* one tap on a tab is enough, and is one tap only: while the page still glides (the phone itself only stops the glide with it), right after a pull on the You tab, and
         though the finger slides 16 px meanwhile (until then each of these taps was lost, every time); gone off the tab it is none */
      label = 'one tap on a tab is enough: ' + cname + (reduce ? ', motion reduced' : '');
      const cdp = await ctx.newCDPSession(page), th = (t, x, y) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x, y }] }), scr = () => page.evaluate(() => document.querySelector('#screens > .screen').getAttribute('data-screen'));
      const swipe = async (y, d, n) => { await th('touchStart', 180, y); for (let i = 1; i <= n; i++) { await th('touchMove', 180, y + d * i); await page.waitForTimeout(8); } await th('touchEnd'); await page.waitForTimeout(60); };
      await page.evaluate(() => { document.querySelector('#nav').addEventListener('click', () => { window.__taps++; }); });
      for (const [from, first, dy, want] of [['topics', [620, -60, 5], 0, 1], ['profile', [300, 12, 6], 0, 1], ['topics', null, -16, 1], ['progress', null, -120, 0]]) {
        await page.waitForTimeout(400); if (await scr() !== from) await tab(from); await page.waitForTimeout(900); await page.evaluate(() => { document.querySelector('#screens > .screen').scrollTop = 0; window.__taps = 0; }); await page.waitForTimeout(300);
        const b = await page.locator('.nav-item[data-tab=home]').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; if (first) await swipe(...first);
        await th('touchStart', x, y); for (let i = 1; dy && i <= 4; i++) await th('touchMove', x, y + dy * i / 4); await page.waitForTimeout(50); await th('touchEnd'); await page.waitForTimeout(700);
        const got = [await scr(), await page.evaluate(() => window.__taps)].join(); if (got !== (want ? 'home,1' : from + ',0')) throw new Error((first ? (from === 'topics' ? 'the page still glides' : 'right after a pull on the You tab') : 'the finger slid ' + -dy + ' px') + ': ' + got); }
      ok(label);
      /* 3.333.0 tabs tapped quickly, each before the page of the one before has come: the bar answers each at once, the last one's page is there in the end, and one tap too many on the tab one is on changes nothing */
      label = 'tabs tapped quickly, none is lost: ' + cname + (reduce ? ', motion reduced' : '');
      for (const [ts, want] of [[['home', 'progress'], 'progress'], [['topics', 'home', 'profile'], 'profile'], [['progress', 'topics', 'home', 'topics'], 'topics'], [['home', 'progress', 'home'], 'home']]) {
        await page.waitForTimeout(700); const got = await page.evaluate(ts => new Promise(r => { const o = []; let i = 0; const go = () => { if (i < ts.length) { document.querySelector('.nav-item[data-tab=' + ts[i] + ']').click(); o.push(document.querySelector('.nav-item.active').dataset.tab === ts[i] && document.querySelectorAll('.nav-item.active').length === 1); i++; setTimeout(go, 90); } else setTimeout(() => r([o.every(Boolean), document.querySelector('#screens > .screen').getAttribute('data-screen'), document.querySelector('.nav-item.active').dataset.tab].join()), 900); }; go(); }), ts);
        if (got !== 'true,' + want + ',' + want) throw new Error(ts.join(' > ') + ': ' + got); }
      ok(label);
      /* 3.341.0 (the owner, 2 Jan 2027, on a recording of Brilliant's tabs: "no lag, no flicker, no flinch"; DESIGN.md §7 "The tabs in motion") */
      label = 'the tabs in motion: ' + cname + (reduce ? ', motion reduced' : '');
      const rest = async (at, want) => { await page.waitForTimeout(700); const r = await page.evaluate(() => { const L = [...document.querySelectorAll('#phone > div')].filter(b => b.id === 'screens' || /^scr-/.test(b.className)), n = document.querySelector('#screens'), ids = {}; let twice = 0;
          document.querySelectorAll('[id]').forEach(e => { if (ids[e.id]) twice++; ids[e.id] = 1; }); return [n.firstChild.getAttribute('data-screen'), document.querySelector('.nav-item.active').dataset.tab, L.length, n.className + (n.getAttribute('style') || ''), L.filter(b => b !== n && (!/^scr-(off|rdy)$/.test(b.className) || b.getAttribute('aria-hidden') !== 'true')).length, twice, n.hasAttribute('aria-hidden')].join(); });
        if (r !== [want, want, 4, '', 0, 0, false].join()) throw new Error(at + ': it does not come to rest: ' + r); };
      const spot = async t => { const b = await page.locator('.nav-item[data-tab=' + t + ']').boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
      // the page of the tab under the finger is there already, drawn and unseen, and takes no touch; a finger that slides off leaves nothing behind; as it lifts, that very page comes
      for (const t of ['topics', 'progress', 'profile']) for (const off of [true, false]) { if (await scr() !== 'home') await tab('home'); await ready(2); const [x, y] = await spot(t); await th('touchStart', x, y); await page.waitForFunction(() => document.querySelector('.scr-up'), null, { timeout: 2000 }).catch(() => {});
        const up = await page.evaluate(() => { const b = document.querySelector('.scr-up'), c = b && getComputedStyle(b); window.__up = b && b.firstChild; return !b ? 'nothing is made ready' : [b.firstChild.getAttribute('data-screen'), +c.opacity < .01, c.contentVisibility === 'visible', b.getAttribute('aria-hidden'), document.elementFromPoint(180, 300) === b, document.querySelector('#screens > .screen').getAttribute('data-screen')].join(); });
        if (up !== [t, true, true, true, true, 'home'].join()) throw new Error('the finger on ' + t + ': ' + up); if (off) { await th('touchMove', x, y - 60); await th('touchMove', x, y - 140); } await th('touchEnd');
        if (!off && !(await page.evaluate(() => window.__up === document.querySelector('#screens > .screen')))) throw new Error(t + ': the page that was ready under the finger is not the one that comes'); await rest(t + (off ? ', the finger slid off it' : ', tapped'), off ? 'home' : t); }
      // every picture of it: how strong each page is seen. L: tabs tapped, each gap ms after the one before; 'ch' a chapter opened; '<' the phone's Back, gap ms after the page has changed. Nothing may jump, and no page on the way is left out
      const film = (L, gap) => page.evaluate(([L, gap]) => new Promise(r => { const F = []; let i = 0, last = performance.now(), on = ''; const now = () => document.querySelector('#screens > .screen').getAttribute('data-screen'), f = () => { const t = performance.now(), o = {};
          document.querySelectorAll('#phone .screen').forEach(e => { const c = getComputedStyle(e.parentNode); if (c.display !== 'none' && c.contentVisibility !== 'hidden' && +c.opacity > .002) o[e.getAttribute('data-screen')] = +c.opacity; }); F.push([t, o]);
          if (L[i] === '<' && on === now()) last = t; if (i < L.length && t - last >= gap) { last = t; on = now(); const s = L[i++]; if (s === '<') history.back(); else document.querySelector(s === 'ch' ? '#screens .ch-panel:not(.k-locked):not(.pack-panel)' : '.nav-item[data-tab=' + s + ']').click(); }
          if (i < L.length || t - last < 600) requestAnimationFrame(f); else r(F); }; requestAnimationFrame(f); }), [L, gap]);
      for (const [from, L, gap, want] of [['home', ['topics', 'progress', 'home'], 110, 'home'], ['home', ['profile', 'home', 'profile'], 70, 'profile'], ['progress', ['topics', 'progress', 'topics', 'home'], 160, 'home'], ['topics', ['ch', '<'], 110, 'topics']]) {
        if (await scr() !== from) { await tab(from); await page.waitForTimeout(900); } await ready(from === 'topics' || from === 'progress' ? 1 : 2); const F = await film(L, gap), way = from + ' > ' + L.join(' > ') + ', ' + gap + ' ms: '; let m = [0, ''];
        for (let i = 1; i < F.length; i++) { const a = F[i - 1][1], b = F[i][1], dt = Math.max(1, (F[i][0] - F[i - 1][0]) / 16.7), full = Object.keys(b).some(k => b[k] > .995); for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = Math.abs((a[k] || 0) - (b[k] || 0)) / dt; if (d > m[0] && (k in b || !full)) m = [d, k + ' ' + (a[k] || 0).toFixed(2) + ' > ' + (b[k] || 0).toFixed(2)]; } }
        if (!reduce && m[0] > .3) throw new Error(way + 'it jumps: ' + m[1]); if (reduce && F.some(f => Object.keys(f[1]).length !== 1)) throw new Error(way + 'motion reduced, and two pages are seen at once');
        for (const t of L) if (!/ch|</.test(t) && !(Math.max(...F.map(f => f[1][t] || 0)) > .1)) throw new Error(way + t + ' is never seen'); await rest(way, want); }
      // drawn anew with nothing new, a page is not touched; with new data it comes over the one that stands still under it, at the same place; the open tab tapped once more runs to its top, the same page
      await tab('progress'); await page.waitForTimeout(900); const anew = what => page.evaluate(what => { const s = document.querySelector('#screens > .screen'), u = window.__iopetProf.user(); s.scrollTop = 150; const y = s.scrollTop; if (what) { u.xp += 777; u.answered += 5; } document.dispatchEvent(new Event('visibilitychange')); const n = document.querySelector('#screens > .screen'), h = document.querySelector('.scr-hold'); return [n === s, !!h && h.firstChild === s && getComputedStyle(h).opacity === '1', n.scrollTop === y && y > 50].join(); }, what);
      let got = await anew(false); if (got !== 'true,false,true') throw new Error('Progress drawn anew with nothing new: ' + got); await page.waitForTimeout(400); got = await anew(true); if (got !== ['false', !reduce, true].join()) throw new Error('Progress with new data: ' + got); await rest('Progress with new data', 'progress');
      for (const t of ['progress', 'topics']) { if (await scr() !== t) { await tab(t); await page.waitForTimeout(900); } const r = await page.evaluate(t => new Promise(r => { const s = document.querySelector('#screens > .screen'), e = s.querySelector(t === 'topics' ? '.path' : '.card'), Y = new Set(); s.scrollTop = 700; const from = s.scrollTop; setTimeout(() => { const y0 = e.getBoundingClientRect().top; document.querySelector('.nav-item[data-tab=' + t + ']').click(); const t0 = performance.now(), f = () => { const y = e.getBoundingClientRect().top; Y.add(Math.round(y)); if (performance.now() - t0 < 600) requestAnimationFrame(f); else r([s === document.querySelector('#screens > .screen'), s.scrollTop, Y.size, Math.round(Math.min(...Y) - y0), from > 50]); }; f(); }, 300); }), t);
        if (!r[0] || r[1] !== 0 || !r[4] || (reduce ? r[2] !== 1 : r[2] < 4 || r[3] > 250)) throw new Error(t + ' tapped once more: ' + JSON.stringify(r)); await rest(t + ' tapped once more', t); }
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  { /* ... and a browser that cannot keep a page unseen and laid out (Chrome before August 2020, an iPhone before iOS 18) builds both at the tap, as it always did */
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: 'block' }), page = await ctx.newPage(), label = 'an old browser builds the long tabs at the tap';
    try {
      await page.addInitScript(() => { const s = CSS.supports.bind(CSS); CSS.supports = function (a, b) { return /content-visibility/.test(a) ? false : arguments.length > 1 ? s(a, b) : s(a); }; });
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 }); await enter(page, COURSES[0][1]); await page.waitForTimeout(1500);
      for (const t of ['topics', 'progress', 'topics', 'profile', 'home']) { const r = await page.evaluate(t => { document.querySelector('[data-act=tab][data-tab=' + t + ']').click(); return document.querySelector('#screens > .screen').getAttribute('data-screen'); }, t);
        await page.waitForTimeout(900); const z = await page.evaluate(() => [document.querySelectorAll('.screen').length, document.querySelector('#screens').className, document.querySelectorAll('#phone > .scr-off').length].join()); if (r !== t || z !== '1,,3') throw new Error(t + ': ' + r + ' | ' + z); }
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.297.0 (the owner: the trial first, the login a day or two later) a guest who finished a set is asked on a later day, once in 3
     days, 3 times at most, and Not now always leads Home */
  for (const [cname, path3] of COURSES) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: 'block' });
    const page = await ctx.newPage(), label = 'save your progress is asked on a later day, never the same day, 3 times at most: ' + cname;
    const day = n => { const d = new Date(Date.now() - n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const open = async () => { await page.evaluate(() => sessionStorage.clear()); await page.reload(); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 }); await page.waitForTimeout(300); return page.locator('#screens > .screen').getAttribute('data-screen'); };
    const setAt = n => page.evaluate(n => { const k = Object.keys(localStorage).find(k => { try { return JSON.parse(localStorage[k]).users; } catch (e) { return false; } }), o = JSON.parse(localStorage[k]);
      o.users.guest.sessions = [{ t: Date.now() - n * 864e5, topic: o.users.guest.lastTopic, n: 5, c: 4, w: 1, s: 0, sec: 60, xp: 40 }]; localStorage[k] = JSON.stringify(o); }, n);
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 });
      await enter(page, path3); const got = [await open()];
      await setAt(0); got.push(await open()); await setAt(1); got.push(await open());
      if (!(await page.locator('.hi-t', { hasText: 'Save your progress' }).count())) throw new Error('the page is not Save your progress');
      await page.locator('.hi-two [data-act=back]').click(); await page.waitForTimeout(500); got.push(await page.locator('#screens > .screen').getAttribute('data-screen')); got.push(await open());
      for (let i = 0; i < 3; i++) { await page.evaluate(d => { const a = JSON.parse(localStorage['iopet.ask']); a.d = d; localStorage['iopet.ask'] = JSON.stringify(a); }, day(3)); got.push(await open()); }
      if (got.join() !== 'home,home,login,home,home,login,login,home') throw new Error(got.join());
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.321.0 (the owner, 30 Dec 2026: "End the session? is perfect; all the panels follow it") every sheet's buttons: the main one in Continue's grey
     where Continue stands, the other above it; it goes down as Check does; the panels of My Goals and Redeem 24 px apart; a message in the cover's glass */
  await Promise.all(COURSES.map(async ([cname, path3], c) => { for (const reduce of [false, true]) {
    const W = c ? 320 : 412, scheme = reduce ? 'light' : 'dark', ctx = await browser.newContext({ viewport: { width: W, height: 792 }, hasTouch: true, colorScheme: scheme, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(), label = 'every sheet as the Quit sheet, its press as Check, equal gaps, messages in glass: ' + cname + (reduce ? ', motion reduced' : '');
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 }); await enter(page, path3);
      const go = async list => { for (let i = 0; i < 4 && !(await page.locator('[data-act=tab][data-tab=profile]').first().isVisible()); i++) { await page.locator('#screens > .screen:not(.scr-rdy) [data-act=back]').first().click(); await page.waitForTimeout(700); } await page.locator('[data-act=tab][data-tab=profile]').first().click(); await page.waitForTimeout(500); for (const x of list) { await page.locator('#screens > .screen:not(.scr-rdy) [data-act=go][data-to=' + x + ']').first().click(); await page.waitForTimeout(700); } };
      const sheet = async (act, words) => {
        await page.locator('#screens > .screen:not(.scr-rdy) [data-act=' + act + ']').first().click(); await page.waitForTimeout(500);
        const m = await page.evaluate(() => { const l = [...document.querySelectorAll('#modal .btn')].map(b => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return { w: b.textContent, at: [r.left, innerWidth - r.right, innerHeight - r.bottom, r.height].map(Math.round).join(), n: b.classList.contains('btn-neutral'), s: s.fontSize }; }); return { l: l, link: document.querySelectorAll('#modal .link, #modal .btn-primary, #modal .btn-danger').length, emoji: document.querySelectorAll('#modal .m-emoji').length, a: getComputedStyle(document.querySelector('#modal .m-title')).textAlign, c: getComputedStyle(document.querySelector('#modal .m-text')).color }; });
        const z = m.l[m.l.length - 1];
        if (m.l.map(x => x.w).join('|') !== words) throw new Error(act + ': ' + m.l.map(x => x.w).join('|'));
        if (z.at !== '16,16,20,48' || !z.n || m.l.length > 1 && (m.l[0].at !== '16,16,80,48' || m.l[0].n || m.l[0].s !== z.s)) throw new Error(act + ' is not laid out as the Quit sheet: ' + JSON.stringify(m.l));
        if (m.c !== (reduce ? 'rgb(208, 208, 208)' : 'rgb(74, 74, 74)')) throw new Error(act + ': its words are ' + m.c + ', not as quiet as Cancel\'s line, 10 % stronger');
        if (m.link || m.emoji || m.a === 'center') throw new Error(act + ': a link, an orange or red button, a picture, or a heading in the middle');
      };
      const shut = async () => { await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('#modal.open'), null, { timeout: 3000 }); };
      await go(['settings']); await sheet('signout-ask', 'Cancel|Sign out'); await shut(); await sheet('reset-ask', 'Reset|Cancel');
      const F = await page.evaluate(async () => { const b = document.querySelector('#modal .btn-neutral'), r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, isPrimary: true, clientX: r.left + 9, clientY: r.top + 9, detail: 1 }, F = [];
        b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); b.dispatchEvent(new MouseEvent('click', o)); const t = performance.now();
        while (performance.now() - t < 700) { if (b.isConnected) { const s = getComputedStyle(b); F.push({ s: b.classList.contains('sink'), g: b.classList.contains('gone'), y: new DOMMatrix(s.transform).m42, o: +s.opacity, out: !!document.querySelector('#modal [data-out]') }); } await new Promise(requestAnimationFrame); } return { F: F, open: document.querySelector('#modal').classList.contains('open') }; });
      if (F.open) throw new Error('Cancel does not close its sheet');
      if (!reduce) {
        const f = F.F, a = f.findIndex(x => x.s), z = f.findIndex(x => x.out);
        if (a < 0 || z <= a || f.slice(a, z).some(x => !x.s) || f[z].y < 3.9) throw new Error('the grey button does not go down as Check does, before its sheet goes');
        if (f.slice(z).some(x => !x.g) || f[f.length - 1].o > .05) throw new Error('the pressed button comes up again on a sheet that goes');
      } else if (F.F.some(x => x.s)) throw new Error('with motion reduced the button must work at once');
      await go(['profile-edit']); await sheet('handle-edit', 'Cancel|Create account'); await shut();
      await go(['goals']);
      const gap = () => page.evaluate(() => { const l = [...document.querySelectorAll('#screens > .screen:not(.scr-rdy) .lo-in > *')].map(e => e.getBoundingClientRect()); return l.slice(1).map((r, i) => Math.round(r.top - l[i].bottom)).join(); });
      const g = await gap(); if (!g || g.split(',').some(x => x !== '24')) throw new Error('My Goals: the panels stand ' + g + ' px apart, not 24');
      await go(['settings', 'redeem']); const g2 = await gap(); if (g2 !== '24') throw new Error('Redeem a code: ' + g2 + ' px, not 24');
      /* 3.332.0 (the owner, 2 Jan 2027) a message on a plain page: the clearer glass, in the free room under the heading, on no row */
      await go(['profile-edit']); await page.locator('#screens > .screen:not(.scr-rdy) [data-act=edit-name]').first().click(); await page.waitForTimeout(500); await page.locator('#modal input').first().fill('Test name'); await page.locator('#modal .btn-neutral').last().click();
      await page.waitForFunction(() => { const s = document.querySelector('.toast.show>span'); return s && s.textContent === 'Name updated.' && +getComputedStyle(s).opacity > .99; }, null, { timeout: 3000 });
      const T = await page.evaluate(() => { const s = document.querySelector('.toast>span'), c = getComputedStyle(s), r = s.getBoundingClientRect(); return { b: c.backgroundColor, f: c.backdropFilter || c.webkitBackdropFilter, top: Math.round(r.top), h: Math.round(r.height), on: [...document.querySelectorAll('#screens > .screen:not(.scr-rdy) [data-act], #screens > .screen:not(.scr-rdy) .sub-title')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.top < r.bottom - .5 && q.bottom > r.top + .5 && q.left < r.right && q.right > r.left; }).length }; });
      if (T.b !== (reduce ? 'rgba(20, 20, 20, 0.08)' : 'rgba(255, 255, 255, 0.16)') || !/blur\(10px\)/.test(T.f) || T.top !== 52 || T.h !== 36 || T.on) throw new Error('3.332.0 a message on a plain page: ' + JSON.stringify(T));
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  } }));
  /* 3.205.0 (the owner, 12 Dec 2026) a wrong option's shadow, every course: Continue's shadow is on the right option and on the
     last, fully wrong pick; a try-again miss (the first wrong pick, under the Try-again sheet, once Try again is tapped, and on the
     result) keeps its plain line with no shadow. Measured in a real browser: a first miss, Try again, a second miss. */
  const outer = bs => bs.split(/,(?![^()]*\))/).filter(x => x.trim() && x.trim() !== 'none' && !/inset/.test(x)).length;
  for (const [cname, path3] of COURSES) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const page = await ctx.newPage(), label = 'every wrong pick has no shadow, the right one has it: ' + cname;
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 });
      await enter(page, path3);
      await page.locator('[data-act=tab][data-tab=topics]').first().click(); await page.waitForTimeout(1300);
      await page.locator(cname === 'neet' ? '[data-act=start]' : '[data-act=chapter]').first().click(); await page.waitForTimeout(1500);
      for (let g = 0; g < 3 && !(await page.locator('[data-act=skip]').count()); g++) { await page.locator('[data-act=start-smart], [data-act=start]').first().click(); await page.waitForTimeout(1500); }
      for (let g = 0; g < 15 && !(await page.locator('.qz .opts .opt-btn').count()); g++) { await page.locator('[data-act=skip]').first().click(); await page.waitForTimeout(900); await page.locator('[data-act=next]').first().click(); await page.waitForTimeout(1200); }
      if (!(await page.locator('.qz .opts .opt-btn').count())) throw new Error('no question with options in reach');
      const look = () => page.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.qz .opts .opt-btn'), b => ({ c: b.className, bs: getComputedStyle(b).boxShadow, ts: getComputedStyle(b).textShadow })));
      const pick = async pos => { await page.locator('[data-act=pick][data-i="' + pos + '"]').first().click(); await page.waitForTimeout(400); await page.locator('[data-act=check]').first().click(); await page.waitForTimeout(1800); };
      const plain = (m, where) => { if (outer(m.bs) || m.ts !== 'none') throw new Error(where + ' has a shadow: ' + m.c + ' / ' + m.bs + ' / ' + m.ts); };
      const shaded = (m, where) => { if (!outer(m.bs) || m.ts === 'none') throw new Error(where + ' has no shadow: ' + m.c + ' / ' + m.bs); };
      /* 19 Dec 2026 (after 3.284.4; the app is unchanged) the two picks are wrong ones by design, read from the question, not options 0 and 1 by luck: a set of 5
         questions (NEET's chapter) could end before luck gave a first and a second miss, and the check then waited 30 s for a
         Skip on the result page (it failed now and then, in CI and on a desk alike) */
      const wrongs = () => page.evaluate(() => { const S = window.__iopetQz.s(), it = S.items[S.i], w = []; it.order.forEach((o, pos) => { if (typeof o === 'number' && o !== it.q.a) w.push(pos); }); return w; });
      let seen = 0;   // 1: a first miss and Try again seen; 2: a fully wrong pick seen too
      for (let n = 0; n < 12 && seen < 2; n++) {
        for (let g = 0; g < 15 && !(await page.locator('.qz .opts .opt-btn').count()) && await page.locator('[data-act=skip]').count(); g++) { await page.locator('[data-act=skip]').first().click(); await page.waitForTimeout(900); await page.locator('[data-act=next]').first().click(); await page.waitForTimeout(1200); }
        if (!(await page.locator('.qz .opts .opt-btn').count())) break;
        const w = await wrongs(); if (w.length < 2) throw new Error('a question with options has fewer than two wrong ones (' + w.length + ')');
        const a = w[0], b2 = w[1];
        await pick(a);
        let v = await look();
        if (!/\bwrong\b/.test(v[a].c)) throw new Error('the first miss is not marked wrong (' + v[a].c + ')');
        plain(v[a], 'the first miss, under the Try-again sheet,');
        await page.locator('[data-act=retry]').first().click(); await page.waitForTimeout(1200);
        v = await look();
        if (!/\bout\b/.test(v[a].c)) throw new Error('after Try again the first miss is not marked out (' + v[a].c + ')');
        plain(v[a], 'after Try again the first miss');
        await pick(b2);
        v = await look();
        plain(v[a], 'on the result the try-again miss');
        const right = v.find(x => /\bcorrect\b/.test(x.c)); if (!right) throw new Error('the right option is not shown on the result');
        shaded(right, 'the right option');
        if (!/\bwrong\b/.test(v[b2].c)) throw new Error('the second miss is not marked wrong (' + v[b2].c + ')');
        plain(v[b2], 'the last, fully wrong pick (3.216.0, the owner: as the first miss)'); seen = 2;
      }
      if (seen < 2) throw new Error('no question in reach gave a try-again miss and then a fully wrong pick (' + seen + ')');
      ok(label);
    } catch (e) {
      bad(label + ' — ' + String(e.message).split('\n')[0]);
      try { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'try-again-shadow-' + cname + '.png') }); } catch (e2) { /* no picture */ }
    }
    await ctx.close();
  }
  /* 3.313.0 (the owner, 24 Dec 2026: "measure everything and make it a rule") the word on a button has one size whatever its length, on every
     button of every page met here, in each course, on the narrowest phone by night and a wide one by day: 16 px, 600, .01em; the face one flat
     colour; no shadow under a word but the faint even one on the green; whole black or white on a button that stands on an edge. A word too long
     for its button goes to a second line and the button grows: it is never made smaller and never cut. */
  for (const [cname, path3] of COURSES) for (const [w, scheme] of [[320, 'dark'], [412, 'light']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, serviceWorkers: 'block', colorScheme: scheme, reducedMotion: 'reduce' });
    const page = await ctx.newPage(), label = 'one size for every button\'s word: ' + cname + ', ' + w + ' px, ' + scheme, met = new Set(); page.setDefaultTimeout(8000);
    const words = async at => { const r = await page.evaluate(() => { const o = [], n = [];
      for (const b of document.querySelectorAll('.btn, .au-go, .sign-out')) { const t = b.textContent.trim(), c = getComputedStyle(b), q = b.getBoundingClientRect(); if (!t || !q.width || c.visibility === 'hidden') continue; n.push(t);
        const say = x => o.push(t.slice(0, 24) + ': ' + x), green = b.matches('.qr-go.ok'), edged = b.matches('.btn-primary, .btn-neutral, .qr-go') && !b.disabled && b.tagName === 'BUTTON';
        if ([c.fontSize, c.fontWeight, c.letterSpacing].join(' ') !== '16px 600 0.16px') say([c.fontSize, c.fontWeight, c.letterSpacing].join(' '));
        if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 || c.textOverflow === 'ellipsis') say('its word is cut');
        if (c.backgroundImage !== 'none') say('its face is not one flat colour');
        if (c.textShadow !== (green ? 'rgba(0, 0, 0, 0.25) 0px 0px 4px' : 'none')) say('a shadow under its word: ' + c.textShadow);
        if (edged) { const m = c.webkitTextFillColor.match(/[\d.]+/g).map(Number), k = m.slice(0, 3).join(); if (m.length > 3 && m[3] < 1 || (k !== '0,0,0' && k !== '255,255,255' && k !== '1,1,1')) say('its word is not whole black or white: ' + c.webkitTextFillColor); } }
      return [o, n]; }); if (!r[1].length) throw new Error(at + ': no button here'); if (r[0].length) throw new Error(at + ': ' + r[0].slice(0, 4).join('; ')); r[1].forEach(x => met.add(x)); };
    /* the last button of the page is given a very long word for a moment: the same size, more lines, a taller button, nothing cut */
    const grows = async at => { const r = await page.evaluate(() => { const b = [...document.querySelectorAll('.btn')].filter(e => e.offsetWidth && !e.disabled).pop(), was = b.innerHTML, h = b.offsetHeight; b.textContent = 'Continue with the next chapter of this whole subject today';
      const r = [h, getComputedStyle(b).fontSize, b.offsetHeight > h, b.scrollWidth <= b.clientWidth].join(); b.innerHTML = was; return r + ',' + (b.offsetHeight === h); }); if (r !== '48,16px,true,true,true') throw new Error(at + ', a long word: ' + r); };
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 }); await words('the first page');
      await enter(page, path3); await words('Home'); await grows('Home');
      await page.locator('[data-act=start-smart]').first().click(); await page.waitForTimeout(900); await words('a question');
      let right = 0, wrong = 0;
      for (let n = 0; n < 24 && !(right && wrong); n++) {   // 3.335.0 through the whole set, not its first 8 questions: a set is made by chance, and games can come first
        const p = await page.evaluate(() => { const S = window.__iopetQz.s(), it = S.items[S.i], r = []; if (!it || it.card || !document.querySelector('.qz .opts .opt-btn')) return null; it.order.forEach((o, i) => { if (typeof o === 'number') r[o === it.q.a ? 'unshift' : 'push'](i); }); return r; });
        if (!p) { const k = page.locator('button.q-skip:visible, .ln-go:visible').first(); await k.click(); await page.waitForTimeout(900); }
        else for (const i of right ? p.slice(1, 3) : p.slice(0, 1)) { const again = page.locator('[data-act=retry]'); if (await again.count()) { await again.first().click(); await page.waitForTimeout(1000); }
          await page.locator('[data-act=pick][data-i="' + i + '"]').first().click(); await page.waitForTimeout(400); await words('a question, chosen'); await page.locator('[data-act=check]').first().click(); await page.waitForTimeout(1500); await words('a question, checked'); }
        if (p) { if (right) wrong++; else right++; }
        const go = page.locator('button.qr-go:visible'); if (await go.count()) { if (right + wrong === 1) await grows('a question, checked'); await go.first().click(); await page.waitForTimeout(900); }
      }
      if (!right || !wrong) throw new Error('no right and wrong answer in reach (' + right + ', ' + wrong + ')');
      await page.locator('[data-act=quit]').first().click(); await page.waitForTimeout(700); await words('the Quit sheet');
      await page.locator('.m-card .btn', { hasText: 'Quit' }).first().click(); await page.waitForTimeout(900);
      await page.locator('[data-act=tab][data-tab=profile]').first().click(); await page.waitForTimeout(900); await page.locator('.prof-gear').first().click(); await page.waitForTimeout(900); await words('Settings');
      for (const t of ['Start', 'Skip', 'Check', 'Continue']) if (!met.has(t)) throw new Error('never met: ' + t + ' (' + [...met].join(', ') + ')');
      ok(label + ' (' + met.size + ' words)');
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.145.3 a group's rows touch (the owner): a gap between two rows of a .menu-group showed the group's own edge as a step on its left
     and right. Every group on the You tab and the pages behind it, in each course, at 320 and 412 px: no gap above, between or below. */
  for (const [cname, path3] of COURSES) for (const w of [320, 412]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, serviceWorkers: 'block' });
    const page = await ctx.newPage(), label = 'a group\'s rows touch: ' + cname + ', ' + w + ' px';
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 });
      await enter(page, path3);
      const gaps = () => page.evaluate(() => { const o = []; document.querySelectorAll('.menu-group').forEach(g => { const gr = g.getBoundingClientRect(), bw = parseFloat(getComputedStyle(g).borderTopWidth); let y = gr.top + bw;
        for (const e of g.children) { const r = e.getBoundingClientRect(); if (Math.abs(r.top - y) > 0.5) o.push('.' + e.className.split(' ')[0] + ' ' + (r.top - y).toFixed(1) + ' px'); y = r.bottom; }
        if (Math.abs(gr.bottom - bw - y) > 0.5) o.push('below the last row ' + (gr.bottom - bw - y).toFixed(1) + ' px'); }); return o; });
      const found = [];
      await page.locator('[data-act=tab][data-tab=profile]').first().click(); await page.waitForTimeout(1200);
      for (const x of await gaps()) found.push('You: ' + x);
      await page.locator('[data-act=go][data-to=settings]').first().click(); await page.waitForTimeout(900);   // 3.294.0 the gear, top right of the You tab
      for (const x of await gaps()) found.push('settings: ' + x);
      for (const to of ['notifications', 'help']) {   // (3.299.0 the account is behind Edit profile)
        if (!(await page.locator('[data-act=go][data-to=help]').count())) { await page.goBack().catch(() => {}); await page.waitForTimeout(800); }
        const b = page.locator('[data-act=go][data-to=' + to + ']'); if (!(await b.count())) throw new Error('no ' + to + ' row on the Settings page');
        await b.first().click(); await page.waitForTimeout(900);
        for (const x of await gaps()) found.push(to + ': ' + x);
      }
      if (found.length) throw new Error('gaps in a group: ' + found.slice(0, 4).join('; '));
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.279.0 (the owner, 18 Dec 2026: "the panel's size was FINAL, how did it change?") a Venn card over the keypad is as wide as the keypad
     (row 33) on a short screen too: the empty room gives way first. Measured in the app, not only in its CSS, with its names and numbers
     at the keys' own size on the screen (16 px), light and dark, motion on and off. */
  for (const [w, h, scheme, reduce] of [[412, 800, 'dark', false], [405, 830, 'light', false], [360, 780, 'dark', true], [412, 905, 'light', true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', colorScheme: scheme, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(), label = 'the Venn card as wide as the keypad: ' + w + ' x ' + h + ', ' + scheme + (reduce ? ', motion reduced' : '');
    try {
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 });
      await enter(page, 'x-nmms');
      await page.locator('[data-act=tab][data-tab=topics]').first().click(); await page.waitForTimeout(900);
      await page.locator('[data-act=chapter]:not(.locked)').first().click(); await page.waitForTimeout(1200);
      for (let i = 0; i < 6 && !(await page.locator('.page.qz').count()); i++) { const b = page.locator('.page .btn-primary:visible').first(); if (await b.count()) await b.click(); await page.waitForTimeout(900); }
      const set = await page.evaluate(() => { const S = __iopetQz.s(), v = __iopetQz.bank().nmvn2.filter(q => q.id === 'nmvn2_10')[0], it = S.items.filter(x => x.g && x.g.t === 'num')[0];
        if (!v || !it) return 'no ' + (v ? 'typed question' : 'nmvn2_10'); S.items[S.i] = it; it.g.stem = v.q; it.q = Object.assign({}, it.q, { q: v.q }); delete it.fz; delete it.tz; __iopetQz.repaint(); return ''; });
      if (set) throw new Error(set);
      await page.waitForTimeout(700);
      const m = await page.evaluate(() => { const sc = document.querySelector('.screen'), pg = document.querySelector('.page.practice.qz'), svg = document.querySelector('.q-text .fig-venn3 svg'), pad = document.querySelector('.gm-pad');
        if (!svg || !pad) return null; const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        return { fits: pg.offsetHeight <= sc.clientHeight, card: svg.getBoundingClientRect().width, pad: pad.getBoundingClientRect().width,
          fs: [].map.call(svg.querySelectorAll('text.gv-l,text.fv3-n'), t => parseFloat(t.getAttribute('font-size')) * k), wt: [].map.call(svg.querySelectorAll('text.gv-l,text.fv3-n'), t => getComputedStyle(t).fontWeight) }; });
      if (!m) throw new Error('no Venn card or no keypad on the page');
      if (!m.fits) throw new Error('the page does not fit the screen');
      if (m.card < m.pad - 1) throw new Error('the card is ' + Math.round(m.card) + ' px, the keypad ' + Math.round(m.pad) + ' px');
      if (m.fs.some(x => Math.abs(x - 16) > 0.6)) throw new Error('names and numbers drawn at ' + m.fs.map(x => x.toFixed(1)).join(', ') + ' px, not the keys\' 16 px');
      if (m.wt.some(x => x !== '600')) throw new Error('names and numbers at weight ' + m.wt.join(', ') + ', not the keys\' 600');
      ok(label);
    } catch (e) { bad(label + ' — ' + String(e.message).split('\n')[0]); }
    await ctx.close();
  }
  /* 3.317.0 (the owner, 25 Dec 2026: "in every question the keyboard's length, its keys' length, its working: 100 % the same"; "the typing was faster, how did it become slow?
     this should have been locked") THE KEYPAD UNDER A FINGER (rows 12 and 32), in every course, with motion on and off. Its code had not changed since it was locked, and yet every
     key hung: row 12 says "up as the finger lifts", but a phone keeps :active on for 150 ms more, and only the code was read here. So now a question of every kind of keypad in the
     bank is drawn: pad, keys and Delete have one size and one place in all of them. A key goes down as it is touched, sounds once, and is home at once when its finger lifts; of two
     fingers each lets its own key up; a key held long types once. A figure, a letter and Delete change their box alone, on the first try and on the second: the keypad on the page
     stays the one that was touched, and the box reads as the whole question drawn anew does; and a key touched on the Try again sheet is typed too */
  {
    const label = 'the keypad under a finger: one size in every question, each key down and up with its finger, typed in place', errs = [], ups = [], T0 = Date.now(), minus = JSON.parse((KEYPADS.figures || { it: '{"g":{}}' }).it); minus.g.key = '-';
    const all = Object.entries(KEYPADS).concat([['figures and −', Object.assign({}, KEYPADS.figures, { it: JSON.stringify(minus) })]]), word = all.filter(x => /^a word of [345] from ([789]|10)/.test(x[0]))[0];
    if (!KEYPADS.figures || !KEYPADS['figures and .'] || !word) errs.push('the bank brings no keypad of some kind: ' + all.map(x => x[0]).join(', '));
    else await Promise.all([['nmms', 'x-nmms', 360, 'dark', ''], ['neet', 'x-neet', 412, 'light', 'Reduce animations'], ['nmms', 'x-nmms', 320, 'light', "the phone's reduced motion"]].map(async ([cname, id, w, scheme, less]) => {
      const still = less[0] === 't', ctx = await browser.newContext({ viewport: { width: w, height: 780 }, hasTouch: true, isMobile: true, colorScheme: scheme, reducedMotion: still ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), on = {}; page.setDefaultTimeout(9000);
      const no = m => { errs.push([cname, w + ' px', scheme, less].filter(Boolean).join(', ') + ': ' + m); }, wait = ms => page.waitForTimeout(ms);
      page.on('pageerror', e => no('error in the page: ' + e.message));
      const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      const down = async (k, f) => { const r = await page.evaluate(k => { const e = document.querySelector('.gm-pad [data-k="' + k + '"]'), r = e && e.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2]; }, k); if (!r) throw new Error('no key ' + k); on[f] = { x: r[0], y: r[1], id: f }; await touch('touchStart', Object.values(on)); };
      const up = async f => { const p = on[f]; delete on[f]; await touch('touchEnd', Object.keys(on).length ? [p] : []); }, tap = async k => { await down(k, 1); await wait(40); await up(1); await wait(120); };
      const say = () => page.evaluate(() => { const S = __iopetQz.s(), it = S.items[S.i]; return { typed: it.g.t === 'num' ? it.typed : it.slots.map(x => x < 0 ? '_' : it.g.tiles[x]).join(''), box: it.g.t === 'num' ? document.querySelector('.gm-val').textContent : [...document.querySelectorAll('.gm-slot')].map(e => e.textContent || '_').join(''), down: [...document.querySelectorAll('.gm-pad .prs')].map(e => e.getAttribute('data-k')).join(' '), sounds: window.__kpRings }; });
      try {
        await page.addInitScript(() => { window.__kpRings = 0; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function () { if (!this.loop) window.__kpRings++; return st.apply(this, arguments); }; });
        await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await wait(400); await page.locator('[data-act=guest]').first().tap(); await wait(500);
        await page.locator('[data-act=course-open][data-id=' + id + ']').first().tap(); await page.locator('.screen[data-screen=practice]').waitFor(); await wait(700);   // its first set
        if (less && !still) await page.evaluate(() => { __iopetProf.user().settings.calm = true; __iopetQz.repaint(); });   // (3.223.0: a question keeps its motions with it)
        await page.evaluate(() => { const S = __iopetQz.s(), B = __iopetQz.bank(), Q = {}, first = S.items[S.i], one = q => document.querySelector(q); for (const k in B) for (const q of B[k]) Q[q.id] = q;
          window.__kpSet = (k, again) => { const it = Object.assign({}, first); for (const x of ['pick2', 'given', 'given2', 'fixed', 'fz', 'tz', 'why', 'sel', 'card']) delete it[x]; Object.assign(it, { pick: null, retry: false, was: '' }, JSON.parse(k.it), { q: Q[k.id], t: k.topic }); if (again) { it.pick = -2; it.retry = true; it.given = '7'; if (it.g.t === 'num') it.was = '7'; }
            S.items[S.i] = it; S.leaving = false; S.keyQ = null; __iopetQz.repaint(); window.__kpPad = one('.gm-pad'); };
          window.__kpSize = () => { const p = one('.gm-pad'), P = p.getBoundingClientRect(), f = x => Math.round(x * 5) / 5, R = e => { const r = e.getBoundingClientRect(); return [r.left - P.left, r.top - P.top, r.width, r.height].map(f).join(); }; return { pad: f(P.width) + ' x ' + f(P.height) + ', Delete ' + R(one('.gm-pad .del')), keys: [...p.querySelectorAll('.gm-keys .gm-key')].map(R), top: [...p.querySelectorAll('.gm-pad-top .gm-key:not(.del)')].map(R).join(' ') }; };
          window.__kpSame = () => { const h = () => (one('.page.qz .gm').outerHTML + one('.page.qz .q-dock').outerHTML).replace(/ (prs|rise)\b/g, ''), a = h(), mine = one('.gm-pad') === window.__kpPad; __iopetQz.repaint(); window.__kpPad = one('.gm-pad'); return (mine ? '' : 'the keypad was drawn anew; ') + (a === h() ? '' : 'the box typed in place is not the one drawn anew'); };
          window.__kpSee = k => new Promise(done => { const e = one('.gm-pad [data-k="' + k + '"] .kf'), t0 = performance.now(), o = { low: 0, dn: -1, up: -1 }; let on = 0, off = 0; addEventListener('pointerdown', () => { on = performance.now(); }, { once: true, capture: true }); addEventListener('pointerup', () => { off = performance.now(); }, { once: true, capture: true });
            (function look() { const t = getComputedStyle(e).transform, y = t === 'none' ? 0 : new DOMMatrix(t).m42, now = performance.now(); o.low = Math.max(o.low, y); if (on && o.dn < 0 && y > 1.9) o.dn = Math.round(now - on); if (off && y < .05) o.up = Math.round(now - off); if (o.up >= 0 || now - t0 > 2500) done(o); else requestAnimationFrame(look); })(); }); });
        // one size and one place, whatever the question types
        let ref = null, beside = ''; for (const [name, k] of all) { await page.evaluate(k => window.__kpSet(k), k); const m = await page.evaluate(() => window.__kpSize()); if (!ref) { ref = m; if (m.keys.length !== 10) no('the figures have ' + m.keys.length + ' keys'); continue; }
          if (m.pad !== ref.pad) no(name + ': the pad is ' + m.pad + ', not ' + ref.pad); m.keys.forEach((x, i) => { if (x !== ref.keys[i]) no(name + ': key ' + (i + 1) + ' is at ' + x + ', not ' + ref.keys[i]); }); if (m.top) { beside = beside || m.top; if (m.top !== beside || !/,42,32$/.test(m.top)) no(name + ': its key beside Delete is at ' + m.top); } }
        // a key the phone still calls :active, its finger gone, looks as it does at rest
        await page.evaluate(k => window.__kpSet(k), KEYPADS.figures); await wait(400); await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); const node = (await cdp.send('DOM.querySelector', { nodeId: (await cdp.send('DOM.getDocument')).root.nodeId, selector: '.gm-pad [data-k="5"]' })).nodeId;
        const looks = async on => { await cdp.send('CSS.forcePseudoState', { nodeId: node, forcedPseudoClasses: on ? ['active'] : [] }); await wait(260); return page.evaluate(() => { const e = document.querySelector('.gm-pad [data-k="5"]'), f = e.querySelector('.kf'); return [[e], [e, '::before'], [f]].map(a => { const c = getComputedStyle(...a); return [c.transform, c.opacity, c.backgroundColor, c.boxShadow, c.filter, c.top].join(' '); }).join(' | ') + ' at ' + f.getBoundingClientRect().top.toFixed(1); }); };
        const rest = await looks(false), act = await looks(true); await looks(false); await cdp.send('CSS.disable'); await cdp.send('DOM.disable'); if (act !== rest) no('a key the phone still holds :active is not at rest: ' + act + ', not ' + rest);
        // down with the finger, up with it (three looks: a busy machine is late with its pictures, but one of them must be in time)
        let best = { up: 1e9 }, s0 = (await say()).sounds; for (let i = 0; i < 3; i++) { const see = page.evaluate(() => window.__kpSee('5')); await wait(60); await down('5', 1); await wait(60); await up(1); const o = await see; if (o.up >= 0 && o.up < best.up) best = o; await wait(200); }
        ups.push(best.up); if (!(best.low > 1.9 && best.dn >= 0 && best.dn < 100 && best.up < 120)) no('a key goes ' + (best.low || 0).toFixed(1) + ' px down (2), ' + best.dn + ' ms after the touch, and is home ' + best.up + ' ms after its finger has lifted (at most 120; it was 199)');
        let v = await say(); if (v.typed !== '555' || v.box !== '555') no('three touches of 5 typed ' + v.typed); if (v.sounds - s0 !== 3) no('three keys sounded ' + (v.sounds - s0) + ' times');
        await down('3', 1); await wait(70); await down('8', 2); await wait(70); const a = (await say()).down; await up(1); await wait(70); const b = (await say()).down; await up(2); await wait(120); v = await say(); if (a !== '3 8' || b !== '8' || v.down !== '' || v.typed !== '55538') no('two fingers on 3 and 8: down "' + a + '", the first lifted "' + b + '", both "' + v.down + '", typed ' + v.typed);
        await down('6', 1); await wait(1700); await up(1); await wait(150); v = await say(); if (v.typed !== '555386') no('a key held for 1.7 s types once, but the box reads ' + v.typed);
        // typed in place, both tries, figures and letters
        for (const [k, again] of [[KEYPADS.figures, false], [KEYPADS.figures, true], [word[1], false], [word[1], true]]) { await page.evaluate(([k, again]) => window.__kpSet(k, again), [k, again]); await wait(250); const what = (k === word[1] ? 'a word' : 'a number') + (again ? ', the second try' : ''), ks = await page.evaluate(() => [...document.querySelectorAll('.gm-pad .gm-keys .gm-key')].slice(0, 2).map(e => [e.getAttribute('data-k'), e.textContent])), first = (await say()).typed;
          for (const [key, reads] of [[ks[0][0], t => t.replace(/_/g, '') === ks[0][1]], [ks[1][0], t => t.replace(/_/g, '') === ks[0][1] + ks[1][1]], ['del', t => t.replace(/_/g, '') === ks[0][1]], ['del', t => t === first]]) { await tap(key); v = await say(); const bad = await page.evaluate(() => window.__kpSame()); if (!reads(v.typed) || v.typed !== v.box) no(what + ': after the key ' + key + ' it holds ' + v.typed + ' and shows ' + v.box); if (bad) no(what + ', the key ' + key + ': ' + bad); } }
        // a key touched on the Try again sheet is not lost (row 31), a letter as little as a figure: heard at the touch, and typed in the new try
        for (const k of [KEYPADS.figures, word[1]]) { const what = k === word[1] ? 'a letter' : 'a figure'; await page.evaluate(k => window.__kpSet(k), k); await wait(250);
          const miss = await page.evaluate(() => { const S = __iopetQz.s(), it = S.items[S.i], g = it.g; if (g.t === 'num') return [g.ans === '9' ? '8' : '9']; const a = it.bank.slice(0, g.n); if (a.map(i => g.tiles[i]).join('') === [].concat(g.ans).join('')) a.reverse(); return a.map(i => 't' + i); });
          for (const key of miss) await tap(key); await page.locator('.q-dock .btn-check').tap(); await page.locator('.qr-try').waitFor(); await wait(600);
          const key = await page.evaluate(() => { const e = document.querySelector('.gm-pad .gm-keys .gm-key:not(.ghost)'), S = __iopetQz.s(); return [e.getAttribute('data-k'), e.textContent, window.__kpRings, S.items[S.i].retry]; }); await tap(key[0]); await wait(700); v = await say();
          const open = await page.evaluate(() => { const S = __iopetQz.s(), it = S.items[S.i]; return { retry: it.retry, first: it.g.t === 'num' ? 0 : it.slots.findIndex((x, i) => !it.lock[i]), sheet: !!document.querySelector('.qr-try') }; });
          if (key[3] || !open.retry || open.sheet || v.typed.charAt(open.first) !== key[1] || v.box !== v.typed || v.sounds - key[2] !== 1) no(what + ' (' + key[1] + ') touched on the Try again sheet: ' + (open.retry ? 'the new try holds ' + v.typed + ' and shows ' + v.box : 'no new try') + ', it sounded ' + (v.sounds - key[2]) + ' times'); }
      } catch (e) { no(String(e.message).split('\n')[0]); }
      await ctx.close();
    }));
    if (errs.length) bad(label + ' — ' + errs.slice(0, 6).join('; ') + (errs.length > 6 ? ' and ' + (errs.length - 6) + ' more' : '')); else ok(label + ': ' + all.length + ' kinds of keypad in both courses, a key home ' + ups.join(', ') + ' ms after its finger, with motion, with Reduce animations, with the phone\'s reduced motion (' + Math.round((Date.now() - T0) / 1000) + ' s)');
  }
  /* 3.331.0 (the owner, 2 Jan 2027, on a recording of a Continue: "this sound for every button that is as Continue, on any page"; "exactly this
     sound, nothing extra"; 3.338.0, on a recording of it once more: "copy exactly this sound, and a little louder") CONTINUE IS HEARD, in every course, with motion on and off: once at every touch, as the finger comes down, never felt; before sign-in too; Check, Skip, Quit, an
     option and a button not ready keep silent; while the phone's sound still sleeps, once at the lift; not at all with Sound effects off. And the sound itself is listened to */
  {
    const label = 'Continue is heard: one sound for every button that is as Continue', errs = [], T0 = Date.now(); let said = '';
    await Promise.all([['nmms', 'x-nmms', 360, 'dark', ''], ['neet', 'x-neet', 412, 'light', 'Reduce animations'], ['nmms', 'x-nmms', 320, 'light', "the phone's reduced motion"]].map(async ([cname, id, w, scheme, less]) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: 780 }, hasTouch: true, isMobile: true, colorScheme: scheme, reducedMotion: less[0] === 't' ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page); page.setDefaultTimeout(9000);
      let now = 'Start'; const no = m => { errs.push([cname, w + ' px', scheme, less].filter(Boolean).join(', ') + ': ' + m); }, wait = ms => page.waitForTimeout(ms); page.on('pageerror', e => no('error in the page: ' + e.message));
      const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      /* one touch: how often Continue's sound came while the finger was down, and after it */
      const tap = async (sel, rest) => { await page.locator(sel).last().waitFor(); const r = await page.locator(sel).last().boundingBox(), n = () => page.evaluate(() => window.__goN); await page.evaluate(() => { window.__goN = 0; window.__goV = 0; });
        await touch('touchStart', [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }]); await wait(70); const d = await n(); await touch('touchEnd', []); await wait(rest || 700); return d + '+' + (await n() - d); };
      const must = async (what, sel, n, rest) => { now = what; const g = await tap(sel, rest); if (g !== n) no(what + ' sounded ' + g + ' times (at the touch + after it), not ' + n); };
      try {
        await page.addInitScript(() => { window.__goN = 0; const V = navigator.vibrate; navigator.vibrate = function () { window.__goV++; return true; }; const st = AudioBufferSourceNode.prototype.start;
          AudioBufferSourceNode.prototype.start = function () { const b = this.buffer; if (!this.loop && Math.abs(b.duration - .05) < .0005) { window.__goN++; window.__goSnd = { r: b.sampleRate, d: Array.from(b.getChannelData(0)) }; window.__goCtx = this.context; window.__goTo = this.__to === this.context.destination; } if (!this.loop && Math.abs(b.duration - .6) < .0005 && this.__to === this.context.destination) window.__okN = (window.__okN || 0) + 1; return st.apply(this, arguments); }; const cn = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to) { this.__to = to; return cn.apply(this, arguments); }; });
        await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await wait(1400);
        let g = await tap('[data-act=guest]', 900); if (g !== '1+0' && g !== '0+1') no('Start, before sign-in, sounded ' + g + ' times');   // (the browser may keep the sound asleep until the lift)
        await must('an exam chosen', '[data-act=course-open][data-id=' + id + ']', '0+0', 100); await page.locator('.screen[data-screen=practice]').waitFor(); await wait(900);
        if (less[0] === 'R') { await page.evaluate(() => { __iopetProf.user().settings.calm = true; __iopetQz.repaint(); }); await wait(300); }
        const opt = ok => page.evaluate(ok => { const S = __iopetQz.s(), it = S.items[S.i]; const e = [...document.querySelectorAll('.qz .opts .opt-btn')]; const i = it.order.findIndex(o => typeof o === 'number' && (o === it.q.a) === ok); e.forEach(x => x.removeAttribute('id')); e[i].id = 'goPick'; }, ok);
        // the first plain question with options: a right answer, then a wrong one twice
        const plain = () => page.evaluate(() => { const S = __iopetQz.s(), i = S.items.findIndex((x, i) => i >= S.i && !x.g && !x.card && x.order && !x.done && i < S.items.length - 1); if (i < 0) return false; const a = S.items[i]; S.items[i] = S.items[S.i]; S.items[S.i] = a; __iopetQz.repaint(); return true; });
        if (!await plain()) no('no question with options in the first set');
        await wait(400); const off = await page.locator('.q-dock .btn-check').boundingBox(); await page.evaluate(() => { window.__goN = 0; }); await touch('touchStart', [{ x: off.x + 30, y: off.y + 20 }]); await wait(60); await touch('touchEnd', []); await wait(300); if (await page.evaluate(() => window.__goN)) no('a Check that is not ready sounded');
        // (its ? counts as read: until then it knocks by itself every 1.5 s, and on a slow machine that knock was taken for Continue's)
        await page.evaluate(() => { const S = __iopetQz.s(); S.items[S.i].whySeen = true; });
        await opt(true); await must('an option', '#goPick', '0+0', 300); await must('Check', '.q-dock .btn-check', '0+0', 1700);
        { const k = await page.evaluate(() => window.__okN || 0); if (k !== 1) no('a right answer\'s own sound was heard ' + k + ' times, not once (3.338.0)'); }
        await must('Continue after a right answer', '.qr-go.ok', '1+0', 1200); if (await page.evaluate(() => window.__goV)) no('Continue was felt: it is heard, never felt');
        // the phone's sound asleep: a touch may not wake it, the lift does
        await must('Skip', '.q-dock .q-skip', '0+0', 400); await page.locator('.qr-go.plain').waitFor({ timeout: 20000 }); await wait(900); await page.evaluate(() => window.__goCtx.suspend());
        await must("Continue after a Skip, the phone's sound asleep", '.qr-go.plain', '0+1', 1200);
        await tap('#screens [data-act=quit]', 900);
        if (await page.locator('.modal .qr-go.plain').count()) { await must('Keep going', '.modal .qr-go.plain', '1+0', 900); await tap('#screens [data-act=quit]', 900); await must('Quit', '.modal [data-act=quit-yes]', '0+0', 1200); }
        else no('the Quit sheet did not open');
        await page.locator('.screen[data-screen=home]').waitFor(); await must("Home's button", '.hm-card .btn-primary', '1+0', 1200);
        await page.evaluate(() => { __iopetProf.user().settings.sound = false; }); await page.locator('.screen[data-screen=practice]').waitFor(); await tap('#screens [data-act=quit]', 1200); if (await page.locator('.modal [data-act=quit-yes]').count()) await must('Keep going, Sound effects off', '.modal .qr-go.plain', '0+0', 900); else await must("Home's button, Sound effects off", '.hm-card .btn-primary', '0+0', 900);
        if (!await page.evaluate(() => window.__goTo)) no('Continue must go straight to the phone: the limiter cuts so short a sound to a sixth');
        const s = await page.evaluate(() => window.__goSnd), d = s.d, N = 8192, P = [], abs = d.map(Math.abs), top = Math.max(...abs), at = f => Math.round(f * s.r / 1000), peak = (f, t) => Math.max(0, ...abs.slice(at(f), at(t))) / top;
        for (let k = 1; k < N / 2; k++) { const c = 2 * Math.cos(2 * Math.PI * k / N); let u = 0, v = 0; for (const x of d) { const t = x + c * u - v; v = u; u = t; } P.push([k * s.r / N, u * u + v * v - c * u * v]); }
        const all = P.reduce((t, x) => t + x[1], 0), part = (f, t) => P.reduce((q, x) => q + (x[0] >= f && x[0] < t ? x[1] : 0), 0) / all;
        const when = abs.indexOf(top) / s.r * 1000, pc = (f, t) => (100 * part(f, t)).toFixed(1) + ' %';
        said = 'top ' + top.toFixed(3) + ' of full scale at ' + when.toFixed(1) + ' ms, its rest from 8 ms on ' + peak(8, 99).toFixed(3) + ' of that, from 20 ms on ' + peak(20, 99).toFixed(3) + '; its knock (1.5-3 kHz) ' + pc(1500, 3000) + ', its high touches (from 5 kHz) ' + pc(5000, 99999) + ', under it (to 1.2 kHz) ' + pc(0, 1200);
        if (!(top > .245 && top < .265 && when > 5.2 && when < 5.8 && peak(0, 2) < .04 && peak(8, 99) > .05 && peak(8, 99) < .1 && peak(20, 99) < .03 && part(1500, 3000) > .85 && part(1500, 3000) < .91 && part(5000, 99999) > .04 && part(5000, 99999) < .08 && part(0, 1200) < .01)) no('the sound: ' + said + '; it must stay the recording\'s whole tick, nothing added and nothing left out (§7b)');
      } catch (e) { no('at or after ' + now + ': ' + String(e.message).split('\n')[0]); }
      await ctx.close();
    }));
    if (errs.length) bad(label + ' — ' + errs.slice(0, 6).join('; ') + (errs.length > 6 ? ' and ' + (errs.length - 6) + ' more' : '')); else ok(label + ', at the touch, once, never felt, in both courses, with motion on and off; ' + said + ' (' + Math.round((Date.now() - T0) / 1000) + ' s)');
  }
  /* 3.313.0 (the owner, 24 Dec 2026: "its patch grew once, its arrow went once round, and then the solution came; now the solution comes at once")
     A TRAINING'S REPLAY, AS IT IS SEEN. Row 30 was FINAL, but only its code was read here: in 3.287.0 the panel was made to go down in the very
     moment the roll began, and nothing said that the roll could no longer be seen. So a finger taps the button in every Training, and every
     picture after it is looked at: first the patch grows and the arrow goes once round, all else standing still; then the panel goes down, the
     figure goes back to its start in its own place, and the panel comes back with the button. Reduce animations leaves the roll on (3.223.0);
     with the phone's reduced motion nothing rolls and the answer comes at once */
  {
    const label = "the replay is seen: in every Training the patch grows and the arrow goes once round, then the solution comes", errs = [], T0 = Date.now(); let n = 0, all = '';
    const SEE = () => { window.__rpSee = () => new Promise(done => {
      const P = document.querySelector('.phone').getBoundingClientRect(), o = { up: 1, round: 0, early: 0, at: [], ms: -1 }, m = e => { const t = getComputedStyle(e).transform; return new DOMMatrix(t === 'none' ? '' : t); };
      let tap = 0, was = null, top = null, moved = false, gone = false; const t0 = performance.now(); addEventListener('pointerdown', () => { tap = performance.now(); }, { once: true, capture: true });
      const f = () => { const now = performance.now(), rb = document.querySelector('.tr-replay'), r = document.querySelector('.q-result'), y = r && r.getBoundingClientRect().top, x = document.querySelector('.tr-xin'),
          g = [...document.querySelectorAll('.qz .gm-vn, .qz .gm-fit, .tr-stage .trm-figwrap')].find(e => !e.closest('.tr-ghost, .scr-out'));
        if (g) { const b = g.getBoundingClientRect(), k = [b.left - P.left, b.top - P.top, b.width, b.height].map(Math.round).join(); if (!o.at.includes(k)) o.at.push(k); }
        if (top === null) top = y; if (tap && (!r || Math.abs(y - top) > 2)) moved = true;
        if (rb && !moved) { const q = m(rb.querySelector('.qr-q')), a = (360 - Math.atan2(q.b, q.a) * 180 / Math.PI) % 360; if (tap && was !== null) { const d = (a - was + 360) % 360; o.round += d > 350 ? d - 360 : d; o.up = Math.max(o.up, m(rb).a); if (x) o.early = Math.max(o.early, +getComputedStyle(x).opacity); } was = a; }
        if (r && r.classList.contains('tr-away')) gone = true; else if (tap && gone && r && rb && Math.abs(y - top) < 2) { o.ms = Math.round(now - tap); done(o); return; }
        if (now - (tap || t0) > 20000) done(o); else requestAnimationFrame(f); }; f(); }); };
    await Promise.all([[320, 'dark', ''], [412, 'light', 'Reduce animations'], [360, 'dark', "the phone's reduced motion"]].map(async ([w, scheme, less]) => {
      const still = less[0] === 't', ctx = await browser.newContext({ viewport: { width: w, height: 780 }, hasTouch: true, colorScheme: scheme, reducedMotion: still ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(); let ch = '';
      const no = m => { errs.push([ch, w + ' px', scheme, less].filter(Boolean).join(', ') + ': ' + m); };
      try {
        const open = async () => { await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 }); await page.waitForTimeout(300); };
        await page.goto(base + 'index.html'); await open(); await enter(page, 'x-nmms');
        if (less && !still) { await page.evaluate(() => { const k = Object.keys(localStorage).find(k => { try { return JSON.parse(localStorage[k]).users; } catch (e) { return false; } }), o = JSON.parse(localStorage[k]); o.users.guest.settings.calm = true; localStorage[k] = JSON.stringify(o); }); await page.reload(); await open(); if (!(await page.evaluate(() => window.__iopetProf.user().settings.calm))) throw new Error('Reduce animations could not be put on'); }
        const L = await page.evaluate(() => window.__iopetOpenTrain()); if (!L || L.length < 6) throw new Error('the Trainings are not listed: ' + L); all = L.length;
        for (ch of L) {
          await page.evaluate(ch => window.__iopetOpenTrain(ch), ch); await page.waitForTimeout(900); await page.locator('.trm-skip:visible, button.q-skip:visible').first().tap(); await page.locator('.tr-replay').waitFor({ timeout: 40000 }); await page.waitForTimeout(1500); await page.evaluate(SEE);
          let o; for (let k = 0; k < 3; k++) {   // (a busy machine can miss pictures of the round: it may try three times, but one of them must show all of it)
            const run = page.evaluate(() => window.__rpSee()), b = await page.locator('.tr-replay').boundingBox(); await page.waitForTimeout(100); await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); o = await run;
            if (o.at.length !== 1) no('the figure does not keep its place: ' + o.at.join(' / ')); if (o.ms < 0) no('the panel does not come back with the button'); if (o.early > .05) no('the figure at its start shows before the round has ended (' + o.early.toFixed(2) + ')');
            if (still || o.ms < 0 || (o.up >= 1.12 && o.round >= 265 && o.round <= 640)) break; await page.waitForTimeout(700); }
          if (still ? o.up > 1.01 || Math.abs(o.round) > 1 : !(o.up >= 1.12 && o.round >= 265 && o.round <= 640)) no((still ? 'nothing may move on the button, but' : 'before the panel goes down') + ' its patch is seen at ' + o.up.toFixed(2) + ' of its size and its arrow has gone ' + Math.round(o.round) + '° round'); n++;
        }
      } catch (e) { no(String(e.message).split('\n')[0]); }
      await ctx.close();
    }));
    if (errs.length) bad(label + ' — ' + errs.slice(0, 6).join('; ') + (errs.length > 6 ? ' and ' + (errs.length - 6) + ' more' : '')); else ok(label + ': ' + n + ' replays, ' + all + ' Trainings with motion, with Reduce animations, with the phone\'s reduced motion (' + Math.round((Date.now() - T0) / 1000) + ' s)');
  }
  /* 3.313.0 (the owner, 24 Dec 2026: "if a motion can vanish like this while the app is made, I shall lose much that I made with hard work"; this check is his yes to it)
     THE OTHER LOCKED MOTIONS OF A SET AND A TRAINING, AS THEY ARE SEEN. Row 30 has shown that a motion's code can stand and the motion be gone from sight, so for these too
     a finger plays: two questions of a set, the dots, a swipe, and a Training's pieces taken in the hand; and every picture after each touch is looked at.
     In a question Reduce animations leaves them all on (3.223.0); with the phone's reduced motion each answer is there at once, and only what the thumb itself moves still
     moves. (The hexagons' opening, the cover's Back and the swing of the ? are looked at in "every course alike", row 30 just above.) A motion locked later gets its look here */
  {
    const label = 'the locked motions are seen under a finger', T0 = Date.now(), errs = [], done = new Set();
    const EYES = () => {
      const one = (q, r) => (r || document).querySelector(q), all = q => [...document.querySelectorAll(q)], cs = getComputedStyle, R = e => e.getBoundingClientRect(), T = (e, ps) => { const t = cs(e, ps).transform; return new DOMMatrix(t === 'none' ? '' : t); }, S = () => window.__iopetQz.s();
      const bare = e => { const r = R(e), s = one('.q-result'), y = r.top + r.height / 2; if (!r.width || y < 0 || y > innerHeight || (s && !s.contains(e) && y > R(s).top)) return false;   // in sight: on the screen, as good as solid, not under the result's sheet
        for (let p = e; p && p.nodeType === 1; p = p.parentElement) if (cs(p).visibility === 'hidden' || +cs(p).opacity < .9) return false; return true; };
      const ring = e => ['::before', '::after'].some(p => { const c = cs(e, p); return c.content !== 'none' && c.animationName !== 'none' && c.borderTopLeftRadius !== '0px'; }), up = s => (s ? innerHeight - R(s).top : 0), line = e => { const s = /rgba?\([^)]*\)/.exec(cs(e).boxShadow); return s ? s[0] : cs(e).borderTopColor; };
      const LOOK = {
        pick: () => { const c = one('.btn-check'); return { at: all('.qz .opt-btn').map(e => [e, one('.opt-txt', e)].map(x => { const r = R(x); return [r.left, r.top, r.width, r.height].map(v => v.toFixed(1)); }).join()).join(' | '), op: all('.qz .opt-btn').map(e => +(+cs(e).opacity).toFixed(2)), y: T(c).f, off: c.disabled }; },
        miss: q => { const c = one('.btn-check'), s = one('.q-result'), o = one(q), t = one('.qr-try'); return { y: c ? T(c).f : 4, ring: !!c && ring(c), h: s ? Math.round(R(s).height) : 0, up: up(s), card: s ? cs(s).backgroundColor : '', ink: t ? cs(t).color : '', line: line(o), op: +(+cs(o).opacity).toFixed(2), bare: bare(o) }; },
        again: q => { const s = one('.q-result'), c = one('.btn-check'); return { sel: one(q).classList.contains('sel'), up: up(s), on: !!c && !c.disabled }; },
        right: q => { const m = one(q + ' .opt-mk'); if (!m) return null; const a = cs(m).backgroundColor.match(/[\d.]+/g); return { a: a.length > 3 ? +a[3] : 1, d: Math.abs(parseFloat(cs(one('path', m)).strokeDashoffset) || 0), bare: bare(m) }; },
        veil: () => { const c = cs(one('.qz>.q-dock'), '::before'), m = /blur\(([\d.]+)px/.exec(c.backdropFilter); return { b: m ? +m[1] : 0, open: one('.q-result').classList.contains('open') }; },
        go: () => { const e = one('.qr-go'); return { y: e ? T(e).f : null, i: S().i }; },
        dot: () => { const d = one('.q-dots .ok-in'); return d && { s: T(d, '::after').a, bare: bare(d) }; },
        dots: () => { const l = one('.dot-lbl.show'), r = l && R(l); return { s: Math.max(...all('.q-dots .qd-b .qd').map(e => T(e).a)), n: r && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && +cs(l).opacity > .9 ? l.textContent : '', x: r ? r.left + r.width / 2 : 0 }; },
        swipe: () => { const e = all('#screens .q-text').pop(); return { x: R(e).left, k: S().i + '/' + S().peek }; },
        hand: g => { const e = all('.gf-float, .trm-float, .trm-fly').pop(), r = e && R(e); return r && { x: r.left + r.width / 2 - window.__at[0], y: window.__at[1] - r.top - r.height / 2 }; },
      };
      const at = e => { window.__at = [e.clientX, e.clientY]; }; for (const n of ['pointerdown', 'pointermove']) addEventListener(n, at, true);
      // each picture is read just after it is drawn (by a message sent from its frame), not before the app has put its things in their places
      window.__look = (k, ms, arg) => new Promise(end => { const P = [], t0 = performance.now(), after = new MessageChannel(); let down = 0, up = 0; addEventListener('pointerdown', () => { down = performance.now(); }, { capture: true, once: true }); for (const n of ['pointerup', 'popstate']) addEventListener(n, () => { up = up || performance.now(); }, { capture: true, once: true });
        const next = () => requestAnimationFrame(() => after.port2.postMessage(0)); after.port1.onmessage = () => { const t = performance.now(); P.push([t, LOOK[k](arg)]); if ((up && t - up > ms) || t - t0 > 8000) end({ under: P.filter(p => down && p[0] > down && (!up || p[0] < up)).map(p => p[1]), after: P.filter(p => up && p[0] >= up).map(p => Object.assign({ t: p[0] - up }, p[1], p[1] ? null : { none: 1 })), first: P[0][1] }); else next(); }; next(); });
    };
    const play = async (cname, id, w, scheme, less) => {
      const still = /phone/.test(less), miss = [], ctx = await browser.newContext({ viewport: { width: w, height: 780 }, hasTouch: true, colorScheme: scheme, reducedMotion: still ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(); page.setDefaultTimeout(9000);
      const see = (row, what, ok, v) => { done.add(row); if (!ok) miss.push(['row ' + row + ': ' + what, JSON.stringify(v)]); }, on = (L, a, b) => L.filter(v => v > a && v < b).length, soft = (n, k) => (still ? n === 0 : n >= k), Z = L => L[L.length - 1] || {};   // on: the pictures on the way from a to b; soft: enough of them, or with the phone's reduced motion none
      try {
        await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await page.waitForTimeout(400); await page.locator('[data-act=guest]').first().click(); await page.waitForTimeout(500);
        await page.locator('[data-act=course-open][data-id=' + id + ']').first().click(); await page.locator('.screen[data-screen=practice]').waitFor(); await page.waitForTimeout(700); await page.evaluate(EYES);
        const has = await page.evaluate(calm => { if (calm) window.__iopetProf.user().settings.calm = true; const S = window.__iopetQz.s(), len = x => (x.q.q + x.q.o.join('')).length + (/\[\[|</.test(x.q.q + x.q.o.join('')) ? 1e4 : 0), a = S.items.filter(x => !x.card && !x.g && (x.order || []).length === 4).sort((x, y) => len(x) - len(y)).slice(0, 2); S.items = a.concat(S.items.filter(x => a.indexOf(x) < 0));   // the two shortest questions with four options come first
          window.__iopetQz.repaint(); return a.length; }, !!less && !still); if (has < 2) throw new Error('its first set has ' + has + ' question(s) with four options'); await page.waitForTimeout(600);
        const cdp = await ctx.newCDPSession(page), th = (t, x, y) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x, y }] }), wait = ms => page.waitForTimeout(ms), mid = async q => { const r = await page.locator(q).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
        const tap = async (q, ms) => { await th('touchStart', ...(await mid(q))); await wait(ms || 60); await th('touchEnd'); }, look = async (k, ms, arg, act) => { const run = page.evaluate(([k, ms, arg]) => window.__look(k, ms, arg), [k, ms, arg]); await wait(60); await act(); return run; };
        const O = i => '.qz .opt-btn[data-i="' + i + '"]', it = () => page.evaluate(() => { const S = window.__iopetQz.s(), i = S.items[S.i]; return i.order.indexOf(i.q.a); });
        let ok = await it(), bad = (ok + 1) % 4, r = await look('pick', 500, 0, () => tap(O(bad))), a = r.after, z = Z(a), n;
        n = on(a.map(v => v.op[ok]), .66, .99); see(11, 'an option chosen: its colour alone answers, nothing moves', a.every(v => v.at === r.first.at), [r.first.at, z.at]);
        see(11, 'an option chosen: the others step back to 65 %', z.op.every((v, i) => Math.abs(v - (i === bad ? 1 : .65)) < .01) && soft(n, 2), [z.op, n]);
        n = on(a.map(v => v.y), .1, 3.9); see(29, 'an option chosen: Check gets ready and rises 4 px', r.first.y === 4 && z.y === 0 && !z.off && soft(n, 1), [r.first.y, z.y, z.off, n]);
        {   // its first Check, wrong: One more try
          r = await look('miss', 1700, O(bad), () => tap('.btn-check', 300)); a = r.after; const w0 = a.filter(v => !v.h), s = a.filter(v => v.h), inks = [...new Set(s.map(v => v.ink))], held = s.filter(v => v.line === v.card), t = held.length ? Z(held).t - held[0].t : 0; z = Z(s);
          see(31, 'Check stays up as long as the finger is on it', r.under.length && r.under.every(v => v.y === 0 && !v.ring), r.under.map(v => v.y));
          see(31, 'let go, Check slides down its 4 px edge with a ring in it, and only then its answer comes', Math.max(...w0.map(v => v.y)) > 3.9 && w0.filter(v => v.ring).length > 1 && soft(on(w0.map(v => v.y), .1, 3.9), 1), w0.map(v => [v.y, v.ring]));
          see(21, 'One more try comes up as its own sheet, 108 px', z.h === 108 && Math.abs(z.up - 108) < 1 && soft(on(s.map(v => v.up), 1, 107), 3), s.slice(0, 20).map(v => Math.round(v.up)));
          see(21, 'Try again comes in bright and settles into its colour', still ? inks.length === 1 : inks[0] === 'rgb(255, 255, 255)' && inks.length > 3, inks);
          see(23, 'an option missed once keeps the sheet\'s colour for about a second, then fades to grey', z.op === .4 && z.line !== z.card && soft(on(s.map(v => v.op), .41, .99), 2) && (still ? !held.length : t > 800 && t < 1300 && held.filter(v => v.op > .99).every(v => v.bare)), [t, z.op, z.line, z.card, held.length]);
        }
        r = await look('again', 600, O(ok), () => tap(O(ok))); a = r.after; z = Z(a); n = on(a.map(v => v.up), 2, 106);
        see(21, 'an option tapped on the Try again sheet is chosen at once as the sheet goes down', a.some(v => v.sel && (still || v.up > 0) && v.t < 150) && soft(n, 2) && z.sel && !z.up && z.on, [a.findIndex(v => v.sel), n, z]);
        await wait(300); r = await look('right', 900, O(ok), () => tap('.btn-check', 90)); a = r.after.filter(v => !v.none); z = Z(a); const disc = a.filter(v => v.a > .02 && v.a < .98), tick = a.filter(v => v.a >= .98 && v.d > .5 && v.d < 22.5);
        see(7, 'the right option: its disc fades in, then its tick writes itself', a.length && a.every(v => v.bare) && z.a > .99 && z.d < .1 && soft(disc.length, 2) && disc.every(v => v.d > 22.5) && soft(tick.length, 2), [disc.length, tick.length, z]);
        await wait(700); for (const open of [true, false]) { r = await look('veil', 500, 0, () => (open ? tap('.qr-why') : page.goBack())); z = Z(r.after); n = on(r.after.map(v => v.b), .1, 5.1);
          see(14, 'the reason ' + (open ? 'opens: the page goes out of' : 'folds: the page comes back into') + ' focus step by step', z.open === open && Math.abs(z.b - (open ? 5.2 : 0)) < .05 && soft(n, 3), [z, n]); await wait(300); }
        const go = async () => { r = await look('go', 300, 0, () => tap('.qr-go', 260)); const y = r.under.map(v => v.y); see(31, 'Continue goes down its whole 4 px edge under the finger', Z(y) === 4 && soft(on(y, .1, 3.9), 1), y); await wait(900); };
        await go(); ok = await it(); await tap(O(ok)); await wait(600); r = await look('dot', 1100, 0, () => tap('.btn-check', 90)); a = r.after.filter(v => !v.none); const s = a.map(v => v.s);
        see(4, 'right at the first go: the green grows out of the dot, a little past it, and settles', a.length && a.every(v => v.bare) && Math.abs(Z(s) - 1) < .01 && (still ? s.every(v => v === 1) : Math.min(...s) < .5 && Math.max(...s) > 1.05), s.map(v => +v.toFixed(2)));
        await wait(700); const d1 = await mid('.q-dots .qd-b >> nth=0'), d2 = await mid('.q-dots .qd-b >> nth=1');
        r = await look('dots', 60, 0, async () => { await th('touchStart', ...d2); await wait(300); for (let i = 1; i <= 6; i++) { await th('touchMove', d2[0] + (d1[0] - d2[0]) * i / 6, d2[1]); await wait(16); } await wait(250); await th('touchEnd'); }); a = r.under; const x = a.filter(v => v.n).map(v => v.x);
        see(18, 'the dot under a finger grows by 45 %, its number beside it, gliding from dot to dot', Math.max(...a.map(v => v.s)) > 1.44 && [...new Set(a.map(v => v.n).filter(Boolean))].join() === '2,1' && soft(on(a.map(v => v.s), 1.05, 1.4), 2) && (still || on(x, Math.min(...x) + 1, Math.max(...x) - 1) > 0), [Math.max(...a.map(v => v.s)), [...new Set(a.map(v => v.n))], x.map(Math.round)]);
        await wait(900); const t = await mid('.q-text'); r = await look('swipe', 500, 0, async () => { await th('touchStart', w - 50, t[1]); for (let i = 1; i <= 8; i++) { await th('touchMove', w - 50 - i * 20, t[1]); await wait(18); } await th('touchEnd'); }); a = r.after; z = Z(a); n = on(a.map(v => v.x), r.first.x + 2, w);
        see(19, 'a swipe: the question follows the thumb, and the next one comes in from its side', r.first.k === '1/0' && z.k !== r.first.k && r.first.x - Math.min(...r.under.map(v => v.x)) > 100 && new Set(r.under.map(v => Math.round(v.x))).size > 4 && n > 2 && Math.abs(z.x - r.first.x) < 1, [r.first, z, r.under.map(v => Math.round(v.x)), n]);
        // a Training's piece in the hand: it follows the thumb and rises 16 px over it (what the thumb moves moves with the phone's reduced motion too)
        for (const ch of cname === 'nmms' ? await page.evaluate(() => window.__iopetOpenTrain()) : []) {
          await page.evaluate(ch => window.__iopetOpenTrain(ch), ch); await wait(1000);
          const g = await page.evaluate(() => { const e = [...document.querySelectorAll('.gf-tray .gf-pc, .trm-tray .trm-slot > *, .trm-pool .trm-home > *')].filter(e => e.getAttribute('aria-disabled') !== 'true' && e.getBoundingClientRect().width > 0).pop(), r = e && e.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2]; }); if (!g) continue;
          let rest; r = await look('hand', 0, 0, async () => { await th('touchStart', ...g); for (let i = 1; i <= 4; i++) { await wait(16); await th('touchMove', g[0], g[1] - i * 4); } await wait(700); for (let i = 1; i <= 5; i++) { await th('touchMove', g[0] + i * 8, g[1] - 16 - i * 8); await wait(16); } await wait(120); await th('touchEnd'); });
          a = r.under.filter(Boolean); z = Z(a); n = on(a.map(v => v.y), 2, 15); rest = Math.max(...a.map(v => v.y));
          see(29, ch + ': a piece in the hand follows the thumb and rises softly to 16 px over it', Math.abs(z.y - 16) < .6 && Math.abs(z.x) < .6 && n > 5 && rest < 17, [z, n, rest]);
        }
      } catch (e) { await ctx.close(); return String(e.message).split('\n')[0]; }
      await ctx.close(); return miss;
    };
    await Promise.all([['nmms', 'x-nmms', 360, 'dark', ''], ['neet', 'x-neet', 412, 'light', 'Reduce animations'], ['nmms', 'x-nmms', 320, 'light', "the phone's reduced motion"]].map(async a => {
      const looks = [], stops = []; for (let k = 0; k < 3; k++) { const m = await play(...a); if (typeof m === 'string') stops.push(m); else { looks.push(m); if (!m.length) return; } }   // (a busy machine can miss the pictures of a motion: three looks, and what is gone is missing in every one)
      const who = [a[0], a[2] + ' px', a[3], a[4]].filter(Boolean).join(', ') + ': '; if (!looks.length) errs.push(who + stops[0]); else for (const m of looks[0]) if (looks.every(L => L.some(x => x[0] === m[0]))) errs.push(who + m[0] + ' ' + m[1].slice(0, 260));
    }));
    if (errs.length) bad(label + ' — ' + errs.slice(0, 6).join('; ') + (errs.length > 6 ? ' and ' + (errs.length - 6) + ' more' : '')); else ok(label + ': rows ' + [...done].sort((a, b) => a - b).join(', ') + ' in both courses, with motion, with Reduce animations, with the phone\'s reduced motion (' + Math.round((Date.now() - T0) / 1000) + ' s)');
  }
  /* 3.320.0 (the owner, 25 Dec 2026: "every small glitch, find it and take it out") NOTHING CHANGES IN ONE PICTURE, NOTHING IS LEFT EMPTY, in both courses. With motion each of these is on its way in
     more than one picture; with the phone's reduced motion it is there at once; in both it ends whole. (The ways out of a sheet are looked at in the walk above.) A glitch found later gets its look here */
  for (const reduce of [false, true]) await Promise.all(COURSES.map(async ([cname, path3], c) => {
    const label = 'no small glitch: ' + cname + (reduce ? ', motion reduced' : ''), errs = [], ctx = await browser.newContext({ viewport: { width: [320, 412][c], height: 780 }, colorScheme: ['dark', 'light'][+(c === +reduce)], reducedMotion: reduce ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(); page.setDefaultTimeout(9000);
    const wait = ms => page.waitForTimeout(ms), click = async (q, ms) => { await page.locator(q).first().click(); await wait(ms || 700); }, see = (what, ok, v) => { if (!ok) errs.push(what + ' ' + JSON.stringify(v).slice(0, 220)); };
    const soft = L => { const a = L[0], z = L[L.length - 1], n = L.filter(v => (v - a) / (z - a) > .02 && (v - a) / (z - a) < .98).length; return a !== z && (reduce ? n === 0 : n > 1); };   // the pictures on the way from the first look to the last: more than one, or with reduced motion none
    try {
      await page.addInitScript(() => {
        window.__film = (read, act, ms) => new Promise((end, no) => { const F = [read()], t0 = performance.now(); act(); (function next() { requestAnimationFrame(() => { try { F.push(read()); } catch (e) { no(e); return; } if (performance.now() - t0 < ms) next(); else end(F); }); })(); });
        window.__op = e => { let v = 1; for (; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); v *= s.display === 'none' || s.visibility === 'hidden' ? 0 : +s.opacity; } return v; };
        window.__bar = []; (function next() { const p = document.querySelector('#screens > .screen[data-screen=home]'), n = document.getElementById('nav'); if (p && n) window.__bar.push([window.__op(p), window.__op(n)]); if (window.__bar.length < 40) requestAnimationFrame(next); })(); });
      const film = (q, act, ms, read) => page.evaluate(([q, act, ms, read]) => { const e = () => document.querySelector(q), rgb = k => getComputedStyle(e())[k].match(/[\d.]+/g).slice(0, 3).reduce((a, b) => a + +b, 0), f = { op: () => window.__op(e()), said: () => (e().textContent ? window.__op(e()) : 0), top: () => Math.round(e().getBoundingClientRect().top * 10) / 10, line: () => rgb('borderTopColor'), ink: () => rgb('color'), left: () => Math.round(e().getBoundingClientRect().left * 10) / 10, low: () => (e() ? Math.max(0, Math.round(innerHeight - e().getBoundingClientRect().top)) : 0), shape: () => { const r = e().getBoundingClientRect(); return Math.round(r.width / r.height / (e().offsetWidth / e().offsetHeight) * 100) / 100; } }; return window.__film(f[read || 'op'], new Function(act), ms); }, [q, act, ms, read]), hit = q => "document.querySelector('" + q + "').click()";
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await wait(500);
      // the "please wait" veil: a step that ends at once (Sign in without internet) never shows it, one that lasts shows it softly; the line under the fields comes softly
      await click('[data-act=have-acc]', 900); await click('[data-act=au-open]', 900); let f = await film('.au-m', hit('[data-act=login]'), 500, 'said'); see('Sign in with nothing written: its line comes', soft(f) && f[f.length - 1] > .99, f);
      await page.locator('#f-email').fill('abc@gmail.com'); await page.locator('#f-pass').fill('abcdefgh1'); await wait(300); await ctx.setOffline(true); for (let k = 0; k < 3; k++) { await page.locator('#f-pass').fill('abcdefgh1'); await wait(k ? 900 : 0); f = await film('#busy', hit('[data-act=login]'), 700); if (Math.max(...f) < .02) break; } await ctx.setOffline(false); see('Sign in without internet: the "please wait" veil is never seen', Math.max(...f) < .02, f);   // (a busy machine can need longer than the veil waits, --t-state, to say that there is no internet; then the veil is right to come: so it is asked up to three times)
      f = await film('#busy', "document.getElementById('busy').classList.add('show')", 700); see('a wait that lasts: the veil comes softly', soft(f) && f[2] < .02 && f[f.length - 1] > .99, f); await page.evaluate(() => document.getElementById('busy').classList.remove('show'));
      // the page opened again without the opening: the bottom bar stands there with it
      await page.goto(base + 'index.html'); await wait(700); await enter(page, path3); await page.reload(); await page.locator('.screen[data-screen=home]').waitFor(); await wait(900); const bar = await page.evaluate(() => window.__bar); see('opened again: the page and the bottom bar come together', bar.length > 5 && bar.every(b => b[0] < .5 || b[1] > .9), bar.slice(0, 8));
      // an option's line, and the set's last page when it is drawn again
      await click('[data-act=start-smart]', 1200);
      // a game with keys, a number and a word: after Check, and at Try again, each piece goes on from where and how it was seen (the keys' own quickness is looked at above, rows 12 and 32)
      const set = async k => { const miss = await page.evaluate(k => { const S = window.__iopetQz.s(), B = window.__iopetQz.bank(), it = Object.assign({}, S.items[S.i]); let q; for (const t in B) for (const x of B[t]) if (x.id === k.id) q = x; for (const x of ['pick2', 'given', 'given2', 'fixed', 'fz', 'tz', 'why', 'sel', 'card']) delete it[x];
          S.items[S.i] = Object.assign(it, { pick: null, retry: false, was: '' }, JSON.parse(k.it), { q, t: k.topic }); S.leaving = false; S.keyQ = null; window.__iopetQz.repaint(); const g = it.g; if (g.t === 'num') return [g.ans === '9' ? '8' : '9']; return it.bank.filter(i => g.tiles[i] !== g.ans[0]).concat(it.bank.filter(i => g.tiles[i] === g.ans[0])).slice(0, g.n).map(i => 't' + i); }, k);
        await wait(300); for (const x of miss) await click('.gm-pad [data-k="' + x + '"]', 120); return miss; };
      for (const [what, k] of [['a number', KEYPADS.figures], ['a word', (Object.entries(KEYPADS).filter(x => /^a word of [345] /.test(x[0]))[0] || [])[1]]]) {
        const miss = await set(k), back = '.gm-key.del', typed = '.gm-was, .gm-val', l0 = '.gm [data-tk="' + miss[0] + '"]:not(.ghost) .gm-l'; f = await (what === 'a number' ? film(typed, hit('.btn-check'), 1000, 'left') : film(back, hit('.btn-check'), 1000)); see(what + ' found wrong: ' + (what === 'a number' ? 'it goes on to its struck place' : 'the keys step back'), soft(f), f); await wait(700);
        f = await film(what === 'a number' ? back : l0, hit('[data-act=retry]'), 900, what === 'a number' ? 'op' : 'shape'); see(what === 'a number' ? 'Try again: the keys come back' : 'Try again: a wrong letter goes home in its own shape', what === 'a number' ? soft(f) : f.every(v => Math.abs(v - 1) < .04), f);
        // a key touched on that sheet is typed after 100 ms, and the sheet still goes its whole way down (it was cut off with 38 px of it to be seen)
        await set(k); await click('.btn-check', 1700); f = await film('.q-result.try, .q-result.leave', hit('.gm-key:not(.del):not(.ghost)'), 500, 'low'); see(what + ', a key touched on the sheet: the sheet goes its whole way down', f[0] > 60 && f[f.length - 1] === 0 && (reduce || Math.min(...f.filter(v => v > 0)) < 20), f); await wait(300);
      }
      const ok4 = await page.evaluate(() => { const S = window.__iopetQz.s(), a = S.items.filter(x => !x.card && !x.g && (x.order || []).length === 4)[0]; if (!a) return -1; S.items = [a]; window.__iopetQz.repaint(); return a.order.indexOf(a.q.a); }); if (ok4 < 0) throw new Error('its set has no question with four options'); await wait(500);
      const Oi = k => '.qz .opt-btn[data-i="' + (ok4 + k) % 4 + '"]'; f = await film(Oi(1), hit(Oi(1)), 500, 'line'); see('an option chosen: its line takes its colour', soft(f), f);
      f = await film(Oi(2), hit(Oi(0)), 500); see('another one chosen: the others stay stepped back', f.every(v => Math.abs(v - .65) < .01), f);
      await click('.btn-check', 1700); await click('[data-act=next]', 1900); for (let k = 0; k < 3 && await page.locator('[data-act=cele-close]').count(); k++) await click('[data-act=cele-close]', 1900);
      const last = () => page.evaluate(() => { const q = s => document.querySelector('#screens ' + s); return q('.end-t') ? [q('.end-t').textContent, +window.__op(q('.end-t')).toFixed(2), q('.end-n').textContent, +window.__op(q('.end-n')).toFixed(2), q('.end-go').disabled].join() : 'none'; }); const e1 = await last();
      await click('#screens [data-act=review]', 900); await click('#screens [data-act=back].btn', 900); const e2 = await last(); see('the last page of a set after Review answers: as it was, not empty', e1 === e2 && /^Perfect!,1,[1-9]\d*,1,false$/.test(e2), [e1, e2]);
      // a row of choices in Settings; Help: what stands under a question goes down as its answer comes; a sheet's line for what is missing
      await page.reload(); await page.locator('.screen[data-screen=home]').waitFor(); await wait(900); await click('[data-act=tab][data-tab=profile]', 900); await click('.prof-gear', 1100);
      const n = await page.locator('[data-act=size]:not(.on)').first().getAttribute('data-n'), N = '[data-act=size][data-n="' + n + '"]'; f = await film(N, hit(N), 500, 'ink'); see('Questions per session: the one chosen takes its colour', reduce || soft(f), f); await click('[data-act=go][data-to=help]', 900);
      f = await film('.faq-item:nth-child(2), .faq-item + .faq-item', hit('[data-act=faq]'), 700, 'top'); see('Help: the next question makes room', soft(f), f);
      await click('[data-act=feedback]', 700); f = await film('#m-err', hit('[data-act=feedback-send]'), 500, 'said'); see('Send feedback with nothing written: its line comes', soft(f) && f[f.length - 1] > .99, f);
      // Training: a dot that was tapped is still that dot, right in its right place (3.320.0: a tap marked it unseen as filled, and its right place was "Not quite")
      for (const ch of cname === 'nmms' ? ['fs', 'fa'] : []) {
        await page.evaluate(ch => window.__iopetOpenTrain(ch), ch); await wait(1000); const lv = await page.evaluate(async () => { const T = window.__iopetTrain; for (let i = 0; i < 40; i++) { try { T.play(i); } catch (e) { return -1; } await new Promise(r => setTimeout(r, 60)); const v = T.view(); if (v && v.pieces && v.pieces.some(p => p.cur && p.cur.k === 'dot')) return i; } return -1; });
        if (lv < 0) { errs.push('Training ' + ch + ': no level with a dot was found'); continue; } await wait(900);
        const g = await page.evaluate(() => { const v = window.__iopetTrain.view(), i = v.pieces.findIndex(p => p.cur && p.cur.k === 'dot'), r = document.querySelector('.trm-tray .trm-slot[data-id="' + i + '"] .trm-pc').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(g[0], g[1]); await wait(400);
        await page.evaluate(() => { const v = window.__iopetTrain.view(); v.pieces.forEach((p, i) => { if (p.cur.k !== 'dot') p.cur = JSON.parse(JSON.stringify(p.goal)); v.put(i, p.goal.p); }); }); await wait(600); await click('.trm-bar .btn-check', 1500);
        const said = await page.evaluate(() => (document.querySelector('.tr-dock .fb-title, .tr-dock .qr-head') || {}).textContent || ''); see('Training ' + ch + ', level ' + (lv + 1) + ': a dot tapped once, then put in its right place', /Nice|Well done|Correct/.test(said), said);
      }
      // Learning: a card that came after another one goes as softly as it came (its way in still held it: it was gone in one picture). 3.340.0 the next one slides in over it, as a question does
      if (cname === 'nmms') { await page.reload(); await page.locator('.screen[data-screen=home]').waitFor(); await wait(900); await click('[data-act=tab][data-tab=topics]', 1000); await click('[data-act=chapter][data-ch=cl]', 900); await click('[data-act=learn]', 1200);
        await page.evaluate(() => { const S = window.__iopetQz.s(), a = S.items.filter(x => x.card).slice(0, 2); S.items = a.concat(S.items.filter(x => !a.includes(x))); window.__iopetQz.repaint(); }); await wait(500);
        await click('.ln-go', 1100); f = await film('#screens .q-body', hit('#screens .ln-go'), 700, 'left'); const way = f.filter(v => v > f[0] + 1); see('Learning: a card goes as softly as it came, the next one slides in over it', f[f.length - 1] === f[0] && (reduce ? !way.length : way.length > 3), f); }
    } catch (e) { errs.push(String(e.message).split('\n')[0]); }
    await ctx.close(); if (errs.length) bad(label + ' — ' + errs.slice(0, 5).join('; ')); else ok(label);
  }));
  /* 3.340.0 (the owner, 2 Jan 2027, on a recording of Brilliant: "make it that smooth, with that order; here everything comes with a bang") THE PANEL COMES AND GOES IN ITS ORDER, in every course and in
     a Training (DESIGN.md §7c). A finger plays and every picture is looked at. It comes: a button stands in Check's place in all of them and does not leave it, the panel rises behind it, only when it has
     come does the button light, and the XP comes last, whole. The ?: the panel goes to its other height, its button stands, and the words of its two sides are never read through one another. Continue:
     the next question slides in over the one that is left, so no picture is empty, and a second tap never skips it. Reduce animations leaves the panel's motion on (3.223.0) and takes the slide; with the
     phone's reduced motion each of them is simply there */
  for (const less of ['', 'Reduce animations', "the phone's reduced motion"]) await Promise.all(COURSES.map(async ([cname, id], c) => {
    const label = 'the panel comes and goes in its order: ' + cname + (less ? ', ' + less : ''), still = less[0] === 't', slides = !less, w = [320, 412][+(c === +!!less)], scheme = ['dark', 'light'][+(c === +still)];
    const REEL = () => {
      const all = q => [...document.querySelectorAll(q)], one = q => all(q)[0], cs = getComputedStyle, R = e => e.getBoundingClientRect(), op = e => { let v = 1; for (; e && e.nodeType === 1; e = e.parentElement) { const c = cs(e); v *= c.display === 'none' || c.visibility === 'hidden' ? 0 : +c.opacity; } return v; };
      const N = '#screens > .screen ', see = q => Math.max(0, ...all(q).map(op)), left = q => { const e = one(q); return e ? R(e).left : null; };
      const shot = () => { const sh = one(N + '.q-result'), b = one(N + '.btn.qr-go'), x = one(N + '.fb-xp'), t = sh && cs(sh, '::before').transform, Z = window.__iopetQz.s();
        return { sheet: !!sh, top: sh ? R(sh).top + (t && t !== 'none' ? new DOMMatrix(t).f : 0) : innerHeight, low: sh ? R(sh).bottom : 0, by: b ? R(b).top : null, lit: b ? op(b) : 0, on: see(N + '.btn-check, ' + N + '.gh-go, ' + N + '.btn.qr-go'), grey: !!one(N + '.gh-go'), xp: x ? x.textContent : '', xo: x ? op(x) : 0,
          head: see(N + '.q-result .qr-head'), text: see(N + '.q-result .qr-text'), x: left(N + '.q-body, ' + N + '.tr-stage'), old: see('.scr-out .q-body, .scr-out .tr-stage'), boxes: all('.scr-out, .scr-in').length, i: one('.tr-stage') ? window.__iopetTrain.level() : Z.i, sk: Z ? Z.skipped : 0 }; };
      // ms from the finger's lift on, with the picture before it first; or, with panel, from the panel's first picture on
      window.__reel = (ms, panel) => new Promise(end => { const P = [], t0 = performance.now(); let from = 0, was = shot(); for (const n of ['pointerup', 'popstate']) addEventListener(n, () => { if (!panel && !from) { from = performance.now(); P.push(was); } }, { capture: true, once: true });
        const f = () => { const v = was = shot(), now = performance.now(); if (panel && v.sheet && !from) from = now; if (from) P.push(v); if ((from && now - from > ms) || now - t0 > 20000) end(P); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    };
    const play = async () => {
      const miss = [], see = (what, ok, v) => { if (!ok) miss.push([what, JSON.stringify(v).slice(0, 240)]); }, R1 = v => Math.round(v * 100) / 100, ctx = await browser.newContext({ viewport: { width: w, height: 780 }, hasTouch: true, colorScheme: scheme, reducedMotion: still ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(); page.setDefaultTimeout(9000);
      const soft = (L, moves) => { const a = L[0], z = L[L.length - 1], n = L.filter(v => (v - a) / (z - a) > .02 && (v - a) / (z - a) < .98).length; return Math.abs(a - z) < 1 || (moves ? n > 1 : n === 0); };   // the pictures on the way from the first look to the last
      try {
        page.on('pageerror', e => miss.push(['script error', e.message])); await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await page.waitForTimeout(400); await page.locator('[data-act=guest]').first().click(); await page.waitForTimeout(500);
        await page.locator('[data-act=course-open][data-id=' + id + ']').first().click(); await page.locator('.screen[data-screen=practice]').waitFor(); await page.waitForTimeout(700); await page.evaluate(REEL);
        const has = await page.evaluate(calm => { if (calm) window.__iopetProf.user().settings.calm = true; const S = window.__iopetQz.s(), len = x => (x.q.q + x.q.o.join('')).length + (/\[\[|</.test(x.q.q + x.q.o.join('')) ? 1e4 : 0), a = S.items.filter(x => !x.card && !x.g && (x.order || []).length === 4).sort((x, y) => len(x) - len(y)).slice(0, 3); S.items = a.concat(S.items.filter(x => a.indexOf(x) < 0));
          window.__iopetQz.repaint(); return a.length; }, less[0] === 'R'); if (has < 3) throw new Error('its first set has ' + has + ' question(s) with four options'); await page.waitForTimeout(600);
        const cdp = await ctx.newCDPSession(page), wait = ms => page.waitForTimeout(ms), mid = async q => { const r = await page.locator('#screens ' + q).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; }, touch = async (x, y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await wait(50); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
        const tap = async q => touch(...(await mid(q))), film = async (ms, act, panel) => { const run = page.evaluate(([ms, p]) => window.__reel(ms, p), [ms, !!panel]); await wait(60); await act(); return run; };
        const comes = (what, F, xp, bare) => { const z = F[F.length - 1], off = F.map(v => v.top - z.top), lit = F.filter(v => v.lit > .05), seen = F.filter(v => v.xo > .05);
          see(what + ': a button stands in its place in every picture', F.every((v, i) => (bare ? !i || v.on >= F[i - 1].on - .01 : v.on > .98) && v.by - z.by > -.6 && v.by - z.by < 4.6), F.map(v => [R1(v.on), R1(v.by - z.by)]).slice(0, 24));   // (bare: a Training's buttons are gone while it shows its answer: there the grey one comes, and stays)
          see(what + ': the panel comes up behind it, without a step back or past its place', (still ? off.every(v => v === 0) : soft(off, true) && off[0] > 60) && off.every((v, i) => v > -.6 && (!i || v <= off[i - 1] + .6)), off.map(R1).slice(0, 30));
          see(what + ': the button lights only when the panel has come', z.lit === 1 && !z.grey && lit.every(v => v.top - z.top < 8) && (still ? F[0].lit === 1 : F[0].lit === 0), F.map(v => [R1(v.top - z.top), R1(v.lit)]).slice(0, 30));
          if (xp) see(what + ': the XP comes last, and whole', /^\+[1-9]\d* XP$/.test(z.xp) && z.xo === 1 && F.every(v => v.xp === z.xp) && seen.every(v => v.lit > .8) && (still ? F[0].xo === 1 : soft(F.map(v => v.xo * 100), true)), F.map(v => [v.xp, R1(v.xo), R1(v.lit)]).slice(0, 30)); };
        const turns = (what, F, K) => { const n = F[0].i, N = F.filter(v => v.i !== n), z = F[F.length - 1]; see(what + ': one step on, and never two', N.length && N.every(v => v.i === n + 1) && z.sk === K && !z.sheet, [n, z.i, z.sk, z.sheet]); if (!N.length) return;
          see(what + ': the next one ' + (slides ? 'slides in over the one that is left' : 'is simply there'), !z.boxes && (slides ? soft(N.map(v => v.x), true) && N[0].x > w * .3 && N.every((v, i) => v.x > z.x - .6 && (!i || v.x <= N[i - 1].x + .6)) : N.every(v => v.x === z.x && !v.boxes)), [N.map(v => R1(v.x)).slice(0, 30), z.boxes]);
          see(what + ': no picture is empty', N.every(v => v.x < z.x + 1 || v.old > .98), N.map(v => [R1(v.x), R1(v.old)]).slice(0, 30)); };
        // right: the panel, its reason opened and folded, Continue tapped twice
        const ok = await page.evaluate(() => { const S = window.__iopetQz.s(), i = S.items[S.i]; return i.order.indexOf(i.q.a); }); await tap('.opt-btn[data-i="' + ok + '"]'); await wait(500); comes('Check', await film(1600, () => tap('.btn-check'), true), true);
        for (const open of [true, false]) { const F = await film(800, () => (open ? tap('.qr-why') : page.goBack())), z = F[F.length - 1]; see('the reason ' + (open ? 'opens' : 'folds') + ': the panel goes to its other height, its button stands', soft(F.map(v => v.top), !still) && F.every(v => Math.abs(v.by - z.by) < .6 && v.lit === 1), F.map(v => [R1(v.top), R1(v.by)]).slice(0, 24));
          see('the reason ' + (open ? 'opens' : 'folds') + ': the words of the two sides never lie on one another', F.every(v => Math.min(v.head, v.text) < .1) && (open ? z.text === 1 && !z.head : z.head === 1 && !z.text), F.map(v => [R1(v.head), R1(v.text)]).slice(0, 24)); await wait(300); }
        const go = await mid('.btn.qr-go'); turns('Continue, tapped twice', await film(1100, async () => { await touch(...go); await wait(110); await touch(...go); }), 0);
        // the answer shown, and Continue again
        comes('Skip', await film(1500, () => tap('.q-skip'), true)); turns('Continue', await film(900, () => tap('.btn.qr-go')), 1);
        // a Training's own page, the same: a level solved, and one skipped
        if (cname === 'nmms') { const T = F => F.map(v => Object.assign(v, { sk: 0 })); await page.evaluate(() => window.__iopetOpenTrain('fs')); await wait(1100);
          const lv = await page.evaluate(async () => { const T = window.__iopetTrain; for (let i = 0; i < 40; i++) { try { T.play(i); } catch (e) { return -1; } await new Promise(r => setTimeout(r, 60)); if ((T.view() || {}).pieces) return i; } return -1; }); if (lv < 0) throw new Error('no level of the Training "fs" is built of pieces'); await wait(700);
          await page.evaluate(() => { const v = window.__iopetTrain.view(); v.pieces.forEach((p, i) => { p.cur = JSON.parse(JSON.stringify(p.goal)); v.put(i, p.goal.p); }); }); await wait(700); comes('a Training, Check', await film(1500, () => tap('.btn-check'), true)); turns('a Training, Continue', T(await film(900, () => tap('.btn.qr-go'))), 0);
          comes('a Training, Skip', await film(1500, () => tap('.trm-skip'), true), false, true); turns('a Training, Continue again', T(await film(900, () => tap('.btn.qr-go'))), 0); }
      } catch (e) { await ctx.close(); return String(e.message).split('\n')[0]; }
      await ctx.close(); return miss;
    };
    const looks = []; let stop = ''; for (let k = 0; k < 3; k++) { const m = await play(); if (typeof m === 'string') stop = stop || m; else { looks.push(m); if (!m.length) { ok(label); return; } } }   // (a busy machine can miss the pictures of a motion: three looks, and what is gone is missing in every one)
    const errs = looks.length ? looks[0].filter(m => looks.every(L => L.some(x => x[0] === m[0]))) : [[stop, '']]; if (errs.length) bad(label + ' — ' + errs.slice(0, 5).map(m => m.join(' ')).join('; ')); else ok(label);
  }));
  /* 3.327.0 (the owner, 31 Dec 2026: "on every such text of the app, Cancel, Quit, Edit profile, and smooth") A TEXT UNDER A FINGER fades into the ground with the touch and comes straight back as the finger lifts, as fast as a key of
     the keypad (gone for PAD_MIN, 50 ms, at least; T_KEY, 40 ms, each way), in more than one picture each way where there is time for it, whether the tap is light or long, or turns into something else; of a sheet's line button the words
     alone. Nothing moves, and its work does not wait. Motion off (the app's or the phone's): no fade. And no page or sheet that is opened here holds a bare text to tap that does not do so */
  await Promise.all(COURSES.flatMap(([cname, path4], c) => ['', "the phone's", "the app's"].map(async (off, m) => {
    const scheme = ['dark', 'light'][(c + m) % 2], w = [320, 412, 360][(c + m) % 3], label = 'a text fades under the finger: ' + cname + ', ' + scheme + ', ' + w + ' px' + (off ? ', ' + off + ' motion off' : ''), errs = [], list = /var TEXTS = '([^']+)', WORDS = '([^']+)'/.exec(html) || [];
    const ctx = await browser.newContext({ viewport: { width: w, height: 792 }, hasTouch: true, isMobile: true, colorScheme: scheme, serviceWorkers: 'block', reducedMotion: m === 1 ? 'reduce' : 'no-preference' }), page = await ctx.newPage(); page.setDefaultTimeout(12000);
    const wait = ms => page.waitForTimeout(ms), seen = q => page.locator(q).filter({ visible: true }).first(), tap = async (q, ms) => { await seen(q).click(); await wait(ms || 700); }, back = () => tap('.screen [data-act=back]');
    const bare = async where => { const l = await page.evaluate(([a, b]) => [...document.querySelectorAll('.screen button, .screen a, .modal.open button, .modal.open a')].filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return t && e.contains(t) && e.textContent.trim() && !e.matches(a + ',' + b) && e.dataset.act && !e.matches('.topic-row') && c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.backgroundImage === 'none' && !parseFloat(c.borderTopWidth) && c.boxShadow === 'none' && !e.querySelector('svg, img') && e.childElementCount < 2; }).map(e => e.className + ' "' + e.textContent.trim().slice(0, 30) + '"'), list.slice(1)); if (l.length) errs.push(where + ': a bare text that does not fade: ' + l.join(', ')); };
    try {
      const cdp = await ctx.newCDPSession(page);
      // every picture from the touch on: [ms since the touch, how much of the text is seen, where it stands]
      const press = async (name, q, ms, end) => {
        const l = seen(q); await l.waitFor(); await l.scrollIntoViewIfNeeded(); await wait(60); const words = await l.evaluate((e, b) => e.matches(b), list[2]), b = await l.boundingBox(), p = await l.elementHandle();
        const film = page.evaluate(([e, words]) => new Promise(done => { const at = () => { const c = getComputedStyle(e), k = c.webkitTextFillColor, a = /\/ ?([\d.]+)\)$/.exec(k) || /^rgba\(.*, ?([\d.]+)\)$/.exec(k); return words ? (a ? +a[1] : 1) : +c.opacity; }, o = at(), r = e.getBoundingClientRect(), F = []; let t0 = 0, up = 0; addEventListener('pointerdown', () => { t0 = performance.now(); }, { capture: true, once: true });
            for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { up = up || performance.now() - t0; }, { capture: true, once: true });
            const from = performance.now(), go = () => { const t = performance.now(), b = e.getBoundingClientRect(); if (t0 && e.isConnected) F.push([Math.round(t - t0), +(at() / o).toFixed(2), +(b.top - r.top).toFixed(2)]); if (up && t - t0 - up > 420 || t - from > 4000) done({ F, up: Math.round(up) }); else requestAnimationFrame(go); }; requestAnimationFrame(go); }), [p, words]);
        await wait(90); const send = (type, on) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: on ? [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] : [] }); await send('touchStart', true); if (ms) await wait(ms); await send(end || 'touchEnd', false); const { F, up } = await film;
        const low = Math.min(...F.map(f => f[1])), late = (F.filter(f => f[1] < 1).pop() || [0])[0], say = JSON.stringify({ up, F: F.slice(0, 20) }); if (process.env.FILM) console.log('FILM', label, '|', name, say);
        if (!F.length) { errs.push(name + ': not seen'); return; }
        if (off ? low < .5 : low > .02) errs.push(name + (off ? ': it fades though motion is off ' : ': it does not go ') + say);
        if (!end) return;                                       // (a real tap: its page or its sheet may already be going)
        if (F[F.length - 1][1] !== 1) errs.push(name + ': it does not come back ' + say); if (F.some(f => f[2])) errs.push(name + ': it moves ' + say);
        if (!off && late > Math.max(PAD_MS, up) + 40 + 70) errs.push(name + ': slower than a key, back after ' + late + ' ms ' + say);   // (70: two pictures, and a machine under load)
      };
      const PAD_MS = 50, x = 'touchCancel';
      page.on('pageerror', e => errs.push('script error: ' + e.message));
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await wait(700);
      if (m < 2) { await press('I have an account', '.au-ghost', 0, x); await bare('the first page'); await tap('[data-act=have-acc]'); await press('Terms of Service', '.au-tos', 0, x); await tap('[data-act=au-open]', 900); await press('Forgot password?', '.au-fgt button', 0, x); await press('Create account', '.au-alt button', 60, x); await bare('sign in'); await tap('.au-alt button', 900); await press('PRIVACY', '.au-priv', 0, x); await bare('Create account'); await page.reload(); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await wait(500); }
      await enter(page, path4); await page.reload(); await page.locator('.screen[data-screen=home]').waitFor(); await wait(900); await bare('Home');
      if (m === 2) { await tap('[data-act=tab][data-tab=profile]'); await tap('[data-act=go][data-to=settings]'); await tap('[data-key=calm]'); await back(); } else { await tap('[data-act=tab][data-tab=topics]'); await bare('Topics'); await tap('[data-act=tab][data-tab=profile]'); }
      await bare('You'); await press('Edit profile', '.prof-edit[data-act]', 0, x); await press('Edit profile, held', '.prof-edit[data-act]', 260, x);
      if (!off) { const b = await seen('.prof-edit[data-act]').boundingBox(), at = d => [{ x: b.x + b.width / 2, y: b.y + b.height / 2 + d }], see = () => seen('.prof-edit[data-act]').evaluate(e => +getComputedStyle(e).opacity), go = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: d === null ? [] : at(d) });
        await go('touchStart', 0); await wait(120); const gone = await see(); await go('touchMove', 8); await go('touchMove', 30); await wait(200); const kept = await see(); await go('touchMove', 0); await go('touchCancel', null); await wait(700); if (gone > .02 || kept !== 1) errs.push('Edit profile, dragged: gone under the finger ' + gone + ', back while it drags ' + kept); }
      await press('Edit profile, a tap', '.prof-edit[data-act]', 40); await wait(700); if (!await seen('.pe-pic[data-act]').isVisible()) errs.push('Edit profile does not open its page'); await bare('Edit profile');
      await press('Add a picture', '.pe-head .link', 0, x); await tap('.pe-pic[data-act]'); await bare('the sheet of the photo'); await press('Choose a photo', '.modal .sh-b', 0, x); await press('Cancel', '.modal .link', 60, x);
      const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-act=photo-pick]').click()]); await fc.setFiles(path.join(ROOT, 'icon-512-e.png')); await page.locator('.de-box .crop-win').waitFor(); await wait(900); await bare('the DP editor');
      const q = '.de-st .link[data-act=photo-pick]'; await press('Choose another photo, let go', q, 60, x);
      for (const [name, ms] of [['Choose another photo, a light tap', 0], ['a long press on it', 350]]) { const open = page.waitForEvent('filechooser', { timeout: 3000 }).catch(() => null); await press(name, q, ms); if (!await open) errs.push(name + ": the phone's pictures do not open"); }
      await page.reload(); await page.locator('.screen[data-screen=home]').waitFor(); await wait(900); await tap('.hm-card .btn', 1200); await page.evaluate(() => { window.__iopetQz.s().wrong = 1; }); await tap('.q-header [data-act=quit]', 600); await bare('End the session?'); await press('Quit', '.modal [data-act=quit-yes]', 60, x); await press('Quit, a tap', '.modal [data-act=quit-yes]', 40); await wait(700); if (await page.locator('.modal.open').count()) errs.push('Quit does not work');
    } catch (e) { errs.push(String(e.message).split('\n').slice(0, 4).join(' ')); }
    await ctx.close(); if (errs.length) bad(label + ' — ' + errs.slice(0, 4).join('; ')); else ok(label);
  })));
  /* 3.328.0 (the owner, 1 Jan 2027: "as the rest of the app") TWO THINGS MADE AS THE REST. A mirror's letters show their answer one at a time, as every Training (§0 row 30): Skip
     on an empty level, Skip with two letters in each other's place, and the replay; every picture is looked at. (A Training's answer plays its steps with motion reduced too, in every one: 3.223.0.) And a Learning card's title is as large as every heading, on every phone */
  {
    const label = 'a mirror\'s letters come one at a time, a Learning card\'s title is a heading', T0 = Date.now(), errs = []; let n = 0;
    const SEE = () => { window.__one = () => new Promise(done => { const o = { most: 0, set: [], home: 0, ms: -1 }, t0 = performance.now(); let was = 0;
      const f = () => { const now = performance.now(), v = window.__iopetTrain.view(), fl = document.querySelectorAll('.trm-float').length; o.most = Math.max(o.most, fl); if (fl && !was) { o.set.push(Math.round(now - t0)); if (o.set.length === 1) o.home = document.querySelectorAll('.trm-zone .trm-pc').length; } was = fl;
        if (document.querySelector('.trm-mfig.won')) { o.ms = Math.round(now - t0); o.word = v.img.t; o.seen = [...document.querySelectorAll('.trm-zone .trm-pc')].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(e => e.textContent).join(''); done(o); } else if (now - t0 > 15000) done(o); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); };
    await Promise.all([[320, 568, 'dark', ''], [412, 892, 'light', 'Reduce animations'], [360, 640, 'light', "the phone's reduced motion"]].map(async ([w, h, scheme, less]) => {
      const still = less[0] === 't', ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, colorScheme: scheme, reducedMotion: still ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(), no = m => { errs.push([w + ' px', scheme, less].filter(Boolean).join(', ') + ': ' + m); };
      const open = async () => { await page.locator('.splash').waitFor({ state: 'detached', timeout: 9000 }); await page.waitForTimeout(300); };
      try {
        await page.goto(base + 'index.html'); await open(); await enter(page, 'x-nmms');
        if (less && !still) { await page.evaluate(() => { const k = Object.keys(localStorage).find(k => { try { return JSON.parse(localStorage[k]).users; } catch (e) { return false; } }), o = JSON.parse(localStorage[k]); o.users.guest.settings.calm = true; localStorage[k] = JSON.stringify(o); }); await page.reload(); await open(); }
        await page.evaluate(() => window.__iopetOpenTrain('mi')); await page.waitForTimeout(900); await page.evaluate(SEE);
        const skip = () => page.locator('.trm-skip:visible').tap(), on = async () => { await page.waitForTimeout(700); await page.locator('.qr-go:visible').tap(); await page.waitForTimeout(900); };
        // the word, the letters that fly, and those still in the image as the first one sets out
        const look = async (what, go, fly, stay) => { const run = page.evaluate(() => window.__one()); await go(); const o = await run, gaps = o.set.slice(1).map((t, i) => t - o.set[i]); n++;
          if (o.ms < 0 || o.seen !== o.word) no(what + ': the answer is not shown (' + o.seen + ')');
          else if (o.most !== 1 || o.set.length !== fly || gaps.some(g => g < 1050 || g > 1900) || o.home !== stay) no(what + ': ' + fly + ' letters, one at a time, about 1.2 s apart, ' + stay + ' left in its place, but ' + JSON.stringify(o)); };
        await skip(); await page.locator('.trm-mfig.won').waitFor({ timeout: 5000 }); await on();                          // the first level is one letter
        await page.evaluate(() => { const v = window.__iopetTrain.view(), at = c => v.img.t.indexOf(c); v.tap(0); v.tap(1); v.tap(2); v.put(1, at('E')); v.put(0, at('N')); v.put(2, at('P')); }); await page.waitForTimeout(500);
        await look('PEN, two letters changed about, Skip', skip, 2, 1);
        await page.waitForTimeout(1200);
        { await page.locator('.tr-replay').tap(); await page.waitForFunction(() => !document.querySelector('.trm-mfig.won') || document.querySelector('.tr-xin'), null, { timeout: 5000 }); await page.waitForFunction(() => !document.querySelector('.trm-mfig.won'), null, { timeout: 5000 }); await look('PEN, the replay', async () => {}, 3, 0); await page.waitForTimeout(900); }
        await on(); await page.locator('.trm-skip:visible').tap(); await page.locator('.qr-go:visible').waitFor({ timeout: 9000 }); await on();   // a level of whole words
        await look('GHOST, Skip', skip, 5, 0);
        // the Learning card
        await page.reload(); await open(); await page.evaluate(() => { const b = document.querySelector('[data-act=tab][data-to=topics],[data-act=tab][data-tab=topics],.nav [data-to=topics]'); if (b) b.click(); }); await page.waitForTimeout(700);
        const t = await page.evaluate(async () => { const b = document.createElement('button'); b.setAttribute('data-act', 'learn'); b.setAttribute('data-ch', 'cl'); document.querySelector('#screens').firstChild.appendChild(b); b.click(); await new Promise(r => setTimeout(r, 900));
          const e = document.querySelector('.qz.ln .ln-t'), r = document.createRange(); if (!e) return null; r.selectNodeContents(e); return { px: +(parseFloat(getComputedStyle(e).fontSize) * (+getComputedStyle(e).zoom || 1)).toFixed(1), wide: r.getBoundingClientRect().width <= innerWidth - 40 }; });
        n++; if (!t || t.px !== 20 || !t.wide) no('a Learning card\'s title is 20 px and inside the page, but ' + JSON.stringify(t));
      } catch (e) { no(String(e.message).split('\n')[0]); }
      await ctx.close();
    }));
    if (errs.length) bad(label + ' — ' + errs.slice(0, 12).join('; ')); else ok(label + ': ' + n + ' looks, with motion, with Reduce animations, with the phone\'s reduced motion (' + Math.round((Date.now() - T0) / 1000) + ' s)');
  }
  /* 3.326.0 (the owner, 31 Dec 2026: "the quality of both must be exactly as perfect as the original photo's, whatever happens") THE PHOTO AS SHARP AS IT WAS, on a phone of three points to the pixel. A photo as a phone's camera leaves it
     is chosen as the cover, and the app closed at once; then as the DP. What is kept is the photo's own file, without where it was taken, and a cut of exactly this phone's points that holds the photo's fine detail; what is seen on the
     screen is that cut, point by point, and it is made once only. The backup's small picture stays under its limit and knows of no cover; taken away while the cut is still made, neither comes back */
  await Promise.all(COURSES.map(async ([cname, path3], c) => {
    const phone = await chromium.launch({ args: ['--force-device-scale-factor=3', '--window-size=360,780'] });   // (its own browser, which draws as a phone of three points does; a page that only says so, deviceScaleFactor, lays a picture on whole px)
    const reduce = c === 1, label = 'the photo as sharp as it was: ' + cname + (reduce ? ', motion reduced' : ''), errs = [], ctx = await phone.newContext({ viewport: null, colorScheme: ['dark', 'light'][c], reducedMotion: reduce ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), page = await ctx.newPage(); page.setDefaultTimeout(12000);
    const wait = ms => page.waitForTimeout(ms), see = (what, ok, v) => { if (!ok) errs.push(what + ' ' + JSON.stringify(v).slice(0, 260)); }, tap = async (q, ms) => { await page.locator(q).first().click(); await wait(ms || 900); }, you = async () => { for (let i = 0; i < 3 && !await page.locator('.pf').count(); i++) { if (await page.locator('#nav').isVisible()) await tap('[data-act=tab][data-tab=profile]'); else { await page.goBack(); await wait(900); } } };
    const cut = async id => { for (let i = 0; i < 90 && !await page.evaluate(CUT_PX, id); i++) await wait(200); await wait(600); return (await page.evaluate(KEPT))[id] || {}; };
    const pick = async (act, f) => { const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator(act).first().click()]); await fc.setFiles(f); };
    const cover = async f => { if (await page.locator('.pf-add').isVisible()) await tap('.pf-add', 500); else { await tap('.prof-edit'); await tap('[data-act=cover-ask]', 500); } await pick('[data-act=cover-pick]', f); await page.locator('.crop-box.cov').waitFor(); await wait(700); await page.locator('[data-act=crop-use]').click(); };
    const face = async f => { await tap('.pf-dp', 500); await pick('[data-act=photo-pick]', f); await page.locator('.de-box .crop-win').waitFor(); await wait(700); for (let i = 0; i < 8 && await page.locator('[data-act=de-next]').count(); i++) await tap('[data-act=de-next]', 600); };
    // the picture q on the screen, its middle, against its own points: the mean difference, 0 to 255
    const same = async (q, shot) => page.evaluate(async ([q, u]) => { const L = document.querySelectorAll(q), e = L[L.length - 1], r = e.getBoundingClientRect(), i = new Image(); i.src = 'data:image/png;base64,' + u; await i.decode(); const W = Math.round(r.width * .5), H = Math.round(r.height * .3), X = Math.round(r.left * 3) + W, Y = Math.round(r.top * 3) + Math.round(r.height), g = (im, x, y) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = c.getContext('2d'); t.drawImage(im, -x, -y); return t.getImageData(0, 0, W, H).data; };
      const a = g(i, X, Y), b = g(e, X - Math.round(r.left * 3), Y - Math.round(r.top * 3)); let d = 0; for (let k = 0; k < a.length; k += 4) d += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]); return { size: e.naturalWidth + ' ' + e.naturalHeight, box: [r.width, r.height].map(v => +v.toFixed(2)).join(' '), off: +(d / a.length * 4 / 3).toFixed(2) }; }, [q, shot.toString('base64')]);
    try {
      page.on('pageerror', e => errs.push('script error: ' + e.message));
      await page.addInitScript(() => { window.__cuts = window.__late = 0; const o = HTMLCanvasElement.prototype.toBlob, m = window.createImageBitmap; HTMLCanvasElement.prototype.toBlob = function () { window.__cuts++; return o.apply(this, arguments); };
        window.createImageBitmap = function () { const a = arguments; return window.__late ? new Promise((r, j) => setTimeout(() => m.apply(window, a).then(r, j), window.__late)) : m.apply(window, a); }; });
      await page.goto(base + 'index.html'); await page.locator('.splash').waitFor({ state: 'detached', timeout: 15000 }); await enter(page, path3); const photo = await photoFile(page, 2400, 3200); await you();
      // the cover, and the app closed right after "Use this picture"
      await cover(photo); await page.locator('.pf-img').first().waitFor({ state: 'attached' }); await page.reload(); await page.locator('#nav').waitFor({ state: 'visible', timeout: 15000 }); await wait(900); await you(); see('closed right after "Use this picture": the cover is not there on the next opening', await page.locator('.pf-img').count() > 0, 0);
      let k = await cut('cover:guest'); see('the cover: kept are not this phone\'s points', k.cut === '1080 2340' && k.px === '1080 2340', k); see('the cover: the photo itself is not kept, the right way up', k.big === '2400 3200' && k.file > 1e6, k); see('the cover: what is kept tells where the photo was taken', k.told === false, k);
      if (k.cut && k.file) { const d = await page.evaluate(KEEN, ['cover:guest', 1080, 2340]); see('the cover has lost fine detail', d.keen > .9 && d.keen < 1.25 && d.off < 6, d); }
      let v = await page.evaluate(() => { const o = []; for (const q of ['.pf-img', '.pf-fs > .pf-face .prof-photo']) for (let e = document.querySelector(q); e && !e.matches('.pf'); e = e.parentElement) if (/blur|bright|contrast/.test(getComputedStyle(e).filter)) o.push(e.className); return o; }); see('at rest a photo is made soft', !v.length, v);
      await page.mouse.click(60, 60); await wait(1100); await page.mouse.click(60, 60); await wait(1100); v = await same('.pf-img', await page.screenshot()); see('the open cover is not the cut itself, point by point', v.size === '1080 2340' && v.box === '360 780' && v.off < 1.5, v); await tap('.pf-bk', 1100);
      // the DP
      await face(photo); k = await cut('guest'); see('the DP: kept are not this phone\'s points', k.cut === '541 541', k); see('the DP: the photo itself is not kept, the right way up', k.big === '2400 3200' && k.file > 1e6, k); see('the DP: what is kept tells where the photo was taken', k.told === false, k); if (k.cut && k.file) { const d = await page.evaluate(KEEN, ['guest', 541, 541]); see('the DP has lost fine detail', d.keen > .9 && d.keen < 1.25 && d.off < 6, d); }
      await page.reload(); await page.locator('#nav').waitFor({ state: 'visible', timeout: 15000 }); await wait(900); await you(); await wait(3000); v = await same('.pf-fs > .pf-face .prof-photo', await page.screenshot()); see('the DP on the You tab is not the cut itself, point by point', v.size === '541 541' && v.box === '180.33 180.33' && v.off < 1.5, v);
      const u = await page.evaluate(() => { const u = window.__iopetProf.user(); return { photo: u.photo.length, cover: /cover/.test(JSON.stringify(u)), cuts: window.__cuts }; }); see('the backup\'s small picture is over its limit, or the backup knows of the cover', u.photo > 999 && u.photo <= 60000 && !u.cover, u); see('opened again, a cut is made anew', u.cuts === 0, u);
      // both taken away while the cut is still made
      await page.evaluate(() => { window.__late = 1500; }); await cover(photo); await wait(900); await you(); await tap('.prof-edit'); await tap('[data-act=cover-ask]', 500); await tap('[data-act=cover-remove]'); await you(); await face(photo); await wait(900); await you(); await tap('.pf-dp', 500); await tap('[data-act=photo-remove]'); await wait(4500);
      v = await page.evaluate(() => ({ kept: 0, seen: document.querySelectorAll('.pf-img, .pf-face .prof-photo').length, photo: window.__iopetProf.user().photo })); v.kept = Object.keys(await page.evaluate(KEPT)).join(); see('taken away while its cut is made, a photo comes back', !v.kept && !v.seen && !v.photo, v);
    } catch (e) { errs.push(String(e.message).split('\n')[0]); }
    await phone.close(); if (errs.length) bad(label + ' — ' + errs.slice(0, 5).join('; ')); else ok(label);
  }));
  await browser.close(); server.close();
  console.log(failed ? '\n' + failed + ' check(s) failed' : '\nall checks passed');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('FAIL  ' + e.stack); process.exit(1); });
