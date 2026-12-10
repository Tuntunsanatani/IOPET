// usage: node rsvg.js in.svg out.png W H  (renders an svg at exact pixel size)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [i,o,W,H]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:1});
await p.setContent('<style>*{margin:0}svg{display:block;width:'+W+'px;height:'+H+'px}</style>'+fs.readFileSync(i,'utf8'));await p.screenshot({path:o});await b.close();})();
