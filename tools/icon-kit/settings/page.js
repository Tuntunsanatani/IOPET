/* builds the prototype page: node page.js out.html */
var fs=require('fs'),R=__dirname+'/../../../',f=function(w){return '@font-face{font-family:F;font-weight:'+w+';src:url(data:font/woff2;base64,'+fs.readFileSync(R+'figtree-'+w+'.woff2').toString('base64')+')}'};
fs.writeFileSync(process.argv[2],`<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>IOPET Settings icons</title>
<meta name="claude:search" content="Three looks for the Settings icons of the IOPET learning app, shown in its real rows: grey with orange, full colour, and pixel art. Buttons switch the look and the light or dark theme.">
<style>${[400,500,600,700].map(f).join('')}
*{box-sizing:border-box}:root{--bg:#fff;--ink:#141414;--ink2:#5c5c5c;--edge:#e5e5e5;--fill:#f2f2f2;--red:#c23535}
.dark{--bg:#141414;--ink:#f2f2f2;--ink2:#b0b0b0;--edge:#2c2c2c;--fill:#202020;--red:#ff6b60}
body{margin:0;font:400 16px/1.4 F,sans-serif;background:var(--bg);color:var(--ink);letter-spacing:.01em}
.w{max-width:440px;margin:0 auto;padding:12px 24px 48px}
.top{position:sticky;top:0;z-index:2;background:var(--bg);padding:12px 0;display:grid;gap:8px}
.seg{display:flex;background:var(--fill);border-radius:18px;padding:4px;gap:4px}.seg button{flex:1;min-height:44px;border:0;border-radius:14px;background:none;color:var(--ink2);font:600 14px F;cursor:pointer}.seg button[aria-pressed=true]{background:var(--bg);color:var(--ink);box-shadow:0 0 0 1px var(--edge)}
h2{font:500 15px F;color:var(--ink2);margin:28px 0 8px}
.g{border:2px solid var(--edge);border-radius:24px;overflow:hidden}.r{display:flex;align-items:center;min-height:76px;padding:12px 16px}.r+.r{border-top:1px solid var(--edge)}
.i{flex:none;width:40px;height:40px;margin-right:16px}.i svg,.gr svg{display:block;width:100%;height:100%}.l{flex:1;font-weight:600}.m{color:var(--ink2);font-size:15px;text-align:right}.c{width:20px;height:20px;margin-left:8px;color:var(--ink2);flex:none}.red .l{color:var(--red)}
.out{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;border:1.5px solid var(--ink2);border-radius:99px;font-weight:700;font-size:17px;color:var(--ink2);margin-top:24px}.out .i{width:32px;height:32px;margin:0}
.gr{width:44px;height:44px;margin:12px 0 0 auto}
</style></head><body><div class="w"><div class="top"><div class="seg" id="lk"><button data-v="a">A · Orange</button><button data-v="b">B · Colour</button><button data-v="c">C · Pixel</button></div><div class="seg" id="th"><button data-v="light">Light</button><button data-v="dark">Dark</button></div></div><div id="o"></div></div>
<script>${fs.readFileSync(__dirname+'/icons.js','utf8')}
var PX=${fs.readFileSync(__dirname+'/pixel.json','utf8')},look='a',theme='dark',q=location.hash.slice(1).split('-');if(/^[abc]$/.test(q[0]))look=q[0];if(q[1]==='light')theme='light';
var G=[['You',[['book','Course','NMMS Bihar, Hindi'],['target','My goal','26 days left']]],['Edit profile',[['pencil','Name',''],['at','IOPET ID','Not set'],['idcard','Bio','Add']]],['Account',[['cloud','Account & backup','On'],['bell','Notifications','2 of 2 on']]],['More',[['ticket','Redeem a code',''],['wrench','Admin','codes · content'],['help','Help & Support','']]],
['Account & backup',[['pencil','Edit name',''],['key','Change password',''],['shield','Privacy policy',''],['doc','Terms of Service','']]],['Help & Support',[['chat','Send feedback',''],['flag','Reported questions','0'],['lock','Check cloud security','']]],['Data',[['reset','Reset progress','',1],['trash','Delete account','',1]]]];
function ic(n){return look==='c'?PX[n]:SI.svg(n,look,theme,40)}
function draw(){document.documentElement.className=theme;document.querySelectorAll('.seg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===look||b.dataset.v===theme)});
document.getElementById('o').innerHTML='<div class="gr">'+ic('gear')+'</div>'+G.map(function(g){return '<h2>'+g[0].replace('&','&amp;')+'</h2><div class="g">'+g[1].map(function(r){return '<div class="r'+(r[3]?' red':'')+'"><span class="i">'+ic(r[0])+'</span><span class="l">'+r[1].replace('&','&amp;')+'</span><span class="m">'+r[2]+'</span><svg class="c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></svg></div>'}).join('')+'</div>'}).join('')+'<div class="out"><span class="i">'+ic('logout')+'</span>Sign out</div>'}
document.querySelector('.top').onclick=function(e){var v=e.target.dataset.v;if(!v)return;if(v.length===1)look=v;else theme=v;draw()};draw();
</script></body></html>`);
