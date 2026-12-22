/* look C: each drawing of look B on a 20 x 20 grid (the commonest colour of a cell), its side 2 cells down, a light rim on top */
var SI=require('./icons.js'),pw=require('playwright'),fs=require('fs');
(async function(){var b=await pw.chromium.launch(),p=await b.newPage(),out={};
for(var n of SI.names){ out[n]=await p.evaluate(async function(a){var N=20,K=16,im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(a.svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));await im.decode();
 var c=document.createElement('canvas');c.width=c.height=N*K;var x=c.getContext('2d');x.drawImage(im,0,0,N*K,N*K);var d=x.getImageData(0,0,N*K,N*K).data,g=[],i,j,u,v;
 for(j=0;j<N;j++){g.push([]);for(i=0;i<N;i++){var m={},best=null;for(v=0;v<K;v++)for(u=0;u<K;u++){var q=((j*K+v)*N*K+i*K+u)*4,k=d[q+3]<128?'':'#'+[d[q],d[q+1],d[q+2]].map(function(z){return ('0'+z.toString(16)).slice(-2)}).join('').toUpperCase();m[k]=(m[k]||0)+1;if(best===null||m[k]>m[best])best=k}
  g[j].push(best)}}
 return g},{svg:SI.svg(n,'b','dark',320,true)}); }
await b.close();
var tone={};Object.keys(SI.C).forEach(function(k){var c=SI.C[k];tone[c[0]]=c});var pp=SI.T.dark.paper;tone[pp[0]]=pp;
var res={};Object.keys(out).forEach(function(n){var g=out[n],h='',N=20,D=2,r=[],i,j;
 function at(i,j){return j<0||j>=N?'':g[j][i]}
 for(j=0;j<N;j++)for(i=0;i<N;i++){var c=at(i,j),t=tone[c]||[c];if(c){ if(!at(i,j-1)&&t[1])c=t[1]; }
   else {for(var k=1;k<=D&&!c;k++){var o=at(i,j-k);if(o){t=tone[o]||[o];c=t[k===D?3:2]||(o==='#FFFFFF'?'#C3C8D0':o)}}}
   if(c)r.push([i,j,c])}
 var by={};r.forEach(function(q){(by[q[2]]=by[q[2]]||[]).push('M'+q[0]+' '+q[1]+'h1v1h-1z')});
 Object.keys(by).forEach(function(c){h+='<path fill="'+c+'" d="'+by[c].join('')+'"/>'});res[n]='<svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'+h+'</svg>'});
fs.writeFileSync('pixel.json',JSON.stringify(res));
})();
