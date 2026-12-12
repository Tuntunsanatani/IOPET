// IOPET icon lib (study). 960 grid. Roshni oopar-daayein; gehraai baayein D; side 2 tone; rim band oopar+daayein; ek global tircha band.
const D=40, RIM=26, f=n=>+(+n).toFixed(2);
const OR={side:'#A55307',sideHi:'#CE6809',face:'#FF8D23',hi:'#FFA95A'};
const BL={side:'#223B9F',sideHi:'#294BC6',face:'#456DFF',hi:'#7591FF'};
let uid=0;
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);return `M${f(x+r)} ${f(y)}H${f(x+w-r)}A${r} ${r} 0 0 1 ${f(x+w)} ${f(y+r)}V${f(y+h-r)}A${r} ${r} 0 0 1 ${f(x+w-r)} ${f(y+h)}H${f(x+r)}A${r} ${r} 0 0 1 ${f(x)} ${f(y+h-r)}V${f(y+r)}A${r} ${r} 0 0 1 ${f(x+r)} ${f(y)}Z`;}
// band: global diagonal light stripe (same for whole icon) given as polygon in 960 space
const BAND='M-200 700L700 -200L820 -200L-200 820Z';
function solid(face,side,C,opt={}){ // face, side: path strings (side = face shifted left D)
  const id='s'+(uid++); const cy=opt.mid; // y where side tone switches
  return `<clipPath id="c${id}"><path d="${face}"/></clipPath>
<path d="${side}" fill="${C.side}"/>${cy!=null?`<clipPath id="u${id}"><rect x="-99" y="-99" width="1200" height="${f(cy+99)}"/></clipPath><path d="${side}" fill="${C.sideHi}" clip-path="url(#u${id})"/>`:''}
<path d="${face}" fill="${C.face}"/>
<g clip-path="url(#c${id})">${opt.rim||''}${opt.band===false?'':`<path d="${BAND}" fill="${C.hi}" opacity=".55"/>`}</g>`;}
function slab(x,y,w,h,r,C,opt={}){ // rounded box: rim = L-shape on top & right edge
  const rim=`<path d="${rr(x,y,w,h,r)}" fill="${C.hi}"/><path d="${rr(x,y+RIM,w-RIM,h-RIM,Math.max(r-RIM/2,2))}" fill="${C.face}"/>`;
  return solid(rr(x,y,w,h,r),rr(x-D,y,w,h,r),C,{mid:y+h/2,rim:opt.rim===false?'':rim,band:opt.band});}
const svg=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 960">${b}</svg>`;
module.exports={D,RIM,f,OR,BL,rr,solid,slab,svg};
// Style C (the owner, 12 Dec 2026, "right wala naya tarika"): the depth is inside the shape, as Brilliant draws it.
// Each solid: the whole shape in the side tone, a strip along its left in side-top, and the face moved s right and s up,
// cut to the shape. No outer side, no rim, no diagonal band. Flat marks (D 0) stay flat.
function sceneC(pieces, D, pre) {
  let o = '', n = 0;
  for (const p of pieces) {
    const id = (pre || 'c') + (n++), d = p.D != null ? p.D : D, s = f(d * 0.75);
    if (p.sw) {
      o += d ? `<path d="${p.path(0)}" fill="none" stroke="${p.C.sideHi}" stroke-width="${p.sw}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${p.path(0)}" fill="none" stroke="${p.C.face}" stroke-width="${f(p.sw - s)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${f(s / 2)} ${f(-s / 2)})"/>`
        : `<path d="${p.path(0)}" fill="none" stroke="${p.C.face}" stroke-width="${p.sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
      o += p.mark || ''; continue;
    }
    if (!p.path(0)) { o += p.mark || ''; continue; }
    if (!d) { o += `<path d="${p.path(0)}" fill="${p.C.face}"/>` + (p.mark || ''); continue; }
    o += `<clipPath id="k${id}"><path d="${p.path(0)}"/></clipPath><g clip-path="url(#k${id})">` +
      `<path d="${p.path(0)}" fill="${p.C.side}"/><path d="${p.path(0)}" fill="${p.C.sideHi}" transform="translate(0 ${-s})"/>` +
      `<path d="${p.path(0)}" fill="${p.C.face}" transform="translate(${s} ${-s})"/></g>` + (p.mark || '');
  }
  return o;
}
module.exports.sceneC = sceneC;
