const L=require('./lib.js'),{rr,svg,OR,BL,f}=L,fs=require('fs');
let uid=0;
// pieces: [{face(dx), C, mid, rim}] -> saare side pehle, phir saare face (gehraai kabhi doosre face par nahi chadhti)
let SN=0;function scene(pieces,D){return L.sceneC(pieces,D,'m'+(SN++)+'_');}
function sceneOld(pieces,D){let sides='',faces='';
 for(const p of pieces){const id='p'+(uid++);
  sides+=`<path d="${p.path(-(p.D||D))}" fill="${p.C.side}"/><clipPath id="u${id}"><rect x="-99" y="-99" width="1200" height="${f(p.mid+99)}"/></clipPath><path d="${p.path(-(p.D||D))}" fill="${p.C.sideHi}" clip-path="url(#u${id})"/>`;
  faces+=`<clipPath id="c${id}"><path d="${p.path(0)}"/></clipPath><path d="${p.path(0)}" fill="${p.C.face}"/><g clip-path="url(#c${id})">${p.rim?p.rim:''}<path d="${L.BAND_FOR?L.BAND_FOR:BAND}" fill="${p.C.hi}" opacity=".55"/></g>`;}
 return sides+faces;}
const BAND='M-200 760L760 -200L880 -200L-200 880Z';
const tile=(x,y,w,h,r,C,R=Math.round(w*0.16))=>({C,mid:y+h/2,path:dx=>rr(x+dx,y,w,h,r),
 rim:`<path d="${rr(x,y,w,h,r)}" fill="${C.hi}"/><path d="${rr(x,y+R,w-R,h-R,Math.max(r-R/2,2))}" fill="${C.face}"/>`});
const out={},geo={};
// 1 Varg: 1x1, 2x2, 3x3; T,G same everywhere; bottoms on one line
{const T=104,G=10,GG=44,D=22; const W=6*T+3*G+2*GG; let x=(960-W)/2+D/2, yb=480+(3*T+2*G)/2; const P=[];
 geo.varg=[];
 for(const n of [1,2,3]){for(let i=0;i<n;i++)for(let j=0;j<n;j++){const tx=x+j*(T+G),ty=yb-(n-i)*T-(n-i-1)*G;P.push(tile(tx,ty,T,T,14,n==1?BL:OR));geo.varg.push([tx,ty,T,T]);}
  x+=n*T+(n-1)*G+GG;}
 out.varg=svg(scene(P,D));}
// 2 Kshetramiti: 4x3 tiles + blue dimension arrows (flat marks)
{const T=132,G=10,c=4,r=3,D=26,W=c*T+(c-1)*G,H=r*T+(r-1)*G,x0=(960-W)/2-30,y0=(960-H)/2+40; const P=[];
 for(let i=0;i<r;i++)for(let j=0;j<c;j++)P.push(tile(x0+j*(T+G),y0+i*(T+G),T,T,18,OR));
 const C=BL.face,s=20,a=44,ay=y0-64,ax=x0+W+64;
 out.kshetra=svg(scene(P,D)
  +`<path d="M${x0-D+a-2} ${ay}H${x0+W-a+2}" stroke="${C}" stroke-width="${s}"/><path d="M${x0-D} ${ay}l${a} ${-a*.6}v${a*1.2}zM${x0+W} ${ay}l${-a} ${-a*.6}v${a*1.2}z" fill="${C}"/>`
  +`<path d="M${ax} ${y0+a}V${y0+H-a}" stroke="${C}" stroke-width="${s}"/><path d="M${ax} ${y0}l${-a*.6} ${a}h${a*1.2}zM${ax} ${y0+H}l${-a*.6} ${-a}h${a*1.2}z" fill="${C}"/>`);
 geo.kshetra={W,H,x0,y0};}
// 3 Parimey: number line bar + 3 integer posts; blue pin exactly at 1/2
{const x0=130,x1=860,y=620,h=84,D=24,pad=110,sp=(x1-x0-2*pad)/2; const P=[];
 P.push({C:OR,mid:y+h/2,path:dx=>rr(x0+dx,y,x1-x0,h,h/2),rim:`<path d="${rr(x0,y,x1-x0,h,h/2)}" fill="${OR.hi}"/><path d="${rr(x0,y+18,x1-x0-18,h-18,(h-18)/2)}" fill="${OR.face}"/>`});
 for(const k of [0,1,2]){const tx=x0+pad+k*sp;P.push({C:OR,D:10,mid:y-30,path:dx=>rr(tx-18+dx,y-80,36,80+h/2,18)});}
 // pin: vritt (mx,cy,R) + nok P; sparsh-rekhaen ganit se
 const mx=x0+pad+sp/2,R=88,cy=y-250,tip=y-6,dd=tip-cy,al=Math.acos(R/dd); // kendra se nok ki doori, sparsh kon
 const tx1=mx+R*Math.sin(al),ty1=cy+R*Math.cos(al),tx2=mx-R*Math.sin(al);
 P.push({C:BL,mid:cy,path:dx=>`M${f(mx+dx)} ${tip}L${f(tx2+dx)} ${f(ty1)}A${R} ${R} 0 1 1 ${f(tx1+dx)} ${f(ty1)}Z`});
 out.parimey=svg(scene(P,D)+`<circle cx="${mx}" cy="${cy}" r="${R*0.38}" fill="#FFFFFF"/>`);
 geo.parimey={mx,cy,R,tip,half:(mx-(x0+pad))/sp};}
for(const k in out) fs.writeFileSync(__dirname+'/svg/'+k+'.svg',out[k]);
fs.writeFileSync(__dirname+'/svg/geo.json',JSON.stringify(geo));
