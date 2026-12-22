var SI=require('./icons.js'),pw=require('playwright'),out=process.argv[2];
(async function(){var b=await pw.chromium.launch(),p=await b.newPage({viewport:{width:1000,height:1010}}),h='<body style="margin:0;font:12px sans-serif">';
[['a','light'],['a','dark'],['b','light'],['b','dark']].forEach(function(x){h+='<div style="padding:10px;background:'+(x[1]=='dark'?'#141414;color:#fff':'#fff')+'">'+SI.names.map(function(n){return '<span style="display:inline-block;width:96px;text-align:center">'+SI.svg(n,x[0],x[1],80)+n+' '+SI.svg(n,x[0],x[1],36)+'</span>'}).join('')+'</div>'});
await p.setContent(h);await p.screenshot({path:out,fullPage:true});await b.close()})();
