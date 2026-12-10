# Icon kit (style B, approved by the owner, 10 Dec 2026)

Tools for IOPET's chapter drawings in style B. Nothing here is used by the app yet: the Maths chapters are not in the app.
Every drawing here is IOPET's own; no other product's artwork is kept in this folder or anywhere in the repo.

## The rules of style B
1. **Grid**: a 960 box. Every shape comes from a number: a circle from its centre and radius, a tile from one size `T` and
   one gap `G`. Nothing is placed by eye.
2. **Colours**: an orange body, a blue accent (the one part the meaning points at). Each colour is a ramp of four steps:
   side `#A55307` / side-top `#CE6809` / face `#FF8D23` / light `#FFA95A`; blue `#223B9F` / `#294BC6` / `#456DFF` / `#7591FF`.
3. **Depth**: every solid has its side to the left, the same shape moved `D` left. The side has two tones: lighter
   above the middle, darker below. All sides are drawn first, then all faces, so a side never covers another face.
4. **Light** from the top right: a light band on the top and right edges (the rim), and one diagonal band at the same
   place for the whole drawing.
5. **Cuts are real gaps** (empty, not lines). Parts of one object are cut out of one shape, so their outer edge stays
   on that shape.
6. **Marks** (arrows, a hole in a pin) are flat.
7. **Meaning first**, and it must read at 48 px, in light and dark.

## Files
| File | What it does |
|---|---|
| `lib.js` | rounded box, solid, slab, the ramps |
| `bhinn.js` | Fractions: one circle, cut into quarters, ¼ lifted out (blue) |
| `build-maths.js` | Squares and roots, Mensuration, Rational numbers; writes `svg/` and `svg/geo.json` |
| `render.js` | `node render.js in.svg out.png W H` (Playwright) |
| `circcheck.py` | `python3 circcheck.py img.png "name,cx,cy,a0,a1,r"`: finds the edge every ¼° from the centre and prints how far it strays from the radius |

## The check before a drawing is shown
Render at 960; run `circcheck.py` on every circle (1.25 px or less is anti-aliasing, i.e. exact); read `svg/geo.json`
(equal tiles, bottoms on one line, the pin at ½); look at it at 160 and 48 px, on light and dark.
