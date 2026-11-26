const fs=require('fs'),path=require('path');
const {chromium}=require('C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const out=path.resolve('output/卡牌PNG-定稿');fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const p=await b.newPage({viewport:{width:1200,height:650},deviceScaleFactor:300/96});const files=[];
 for(const source of ['event-card-ui','schedule-card-backs']){
  await p.goto('file:///'+path.resolve('designs/escape-plan',source,'index.html').replaceAll('\\','/'));await p.evaluate(()=>document.fonts.ready);
  const records=await p.locator('.card').evaluateAll(cs=>cs.map(c=>({id:c.dataset.id,name:c.dataset.name,tall:c.classList.contains('long')})));
  if(source==='schedule-card-backs')await p.locator('.deck').screenshot({path:path.resolve('designs/escape-plan/schedule-card-backs/preview.png')});
  for(const r of records){
   await p.evaluate(r=>{document.body.style.background='transparent';document.querySelectorAll('.card').forEach(c=>c.style.display='none');const c=document.querySelector(`[data-id="${r.id}"]`);Object.assign(c.style,{display:r.id.startsWith('BACK-')?'block':'flex',position:'fixed',left:'0',top:'0',margin:'0',width:'200px',height:r.tall?'560px':'280px'});},r);
   const filename=(r.id==='BACK'?'BACK-EVENT':r.id)+'-'+r.name.replace(/[<>:"/\\|?*]/g,'_')+'.png';
   await p.screenshot({path:path.join(out,filename),omitBackground:true,clip:{x:0,y:0,width:200,height:r.tall?560:280}});files.push(filename);
  }
 }
 await b.close();fs.writeFileSync('output/事件与卡背-导出清单.json',JSON.stringify({dpi:300,files},null,2));console.log(JSON.stringify({count:files.length,files}));
})();
