// Ek hi vritt (cx,cy,r). Kat = mask mein gap-rekha, isliye har tukde ka bahari kinara usi vritt par.
const cx=440,cy=520,r=300,d=40,gap=20,lift=110; // lift: 1/4 tukda 45deg disha mein bahar
const f=n=>+n.toFixed(2);
const pt=(a,R,x,y)=>[f(x+R*Math.cos(a*Math.PI/180)),f(y+R*Math.sin(a*Math.PI/180))];
function sector(x,y,a0,a1){const [x0,y0]=pt(a0,r,x,y),[x1,y1]=pt(a1,r,x,y),big=(a1-a0)>180?1:0;
 return `M${x} ${y}L${x0} ${y0}A${r} ${r} 0 ${big} 1 ${x1} ${y1}Z`;}
// ek "body": sector + gehraai + rim + band, sab usi kendra se
function body(id,x,y,a0,a1,C,cuts){
 const face=sector(x,y,a0,a1), side=sector(x-d,y,a0,a1);
 const m=cuts.map(a=>{const [ex,ey]=pt(a,r+60,x,y);return `<line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#000" stroke-width="${gap}"/>`}).join('');
 return `<mask id="m${id}"><rect width="960" height="960" fill="#fff"/>${m}
</mask>
 <clipPath id="c${id}"><path d="${face}"/></clipPath>
 <clipPath id="u${id}"><rect width="960" height="${y}"/></clipPath>
 <g mask="url(#m${id})">
  <path d="${side}" fill="${C[0]}"/><path d="${side}" fill="${C[1]}" clip-path="url(#u${id})"/>
  <path d="${face}" fill="${C[2]}"/>
  <g clip-path="url(#c${id})">
   <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C[3]}" stroke-width="56" stroke-dasharray="${f(Math.PI*2*r*110/360)} 9999" transform="rotate(-80 ${x} ${y})"/>
   <path d="M${x-r} ${y+40}L${x+40} ${y-r}L${x+130} ${y-r}L${x-r} ${y+130}Z" fill="${C[3]}"/>
  </g></g>`;}
const OR=['#A55307','#CE6809','#FF8D23','#FFA95A'], BL=['#223B9F','#294BC6','#456DFF','#7591FF'];
const L=lift/Math.SQRT2;
let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 960">`
 +body('o',cx,cy,0,270,OR,[90,180])
 +body('b',f(cx+L),f(cy-L),270,360,BL,[])+`</svg>`;
require('fs').writeFileSync(process.argv[2]||__dirname+'/svg/bhinn.svg',s);
