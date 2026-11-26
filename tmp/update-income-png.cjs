const fs=require('fs'),path=require('path');
const {chromium}=require('C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
const rows=JSON.parse(fs.readFileSync('tmp/card-file-map.json','utf8'));
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:1200,height:900},deviceScaleFactor:300/96});
await p.goto('file:///'+path.resolve('designs/escape-plan/user-card-template/index.html').replaceAll('\\','/'));await p.evaluate(()=>document.fonts.ready);
const ids=await p.locator('.card').evaluateAll(cs=>cs.filter(c=>c.querySelector('[title="income"]')).map(c=>c.dataset.id));
for(const id of ids){
 const row=rows.find(r=>r.id===id);if(!row)throw Error(id);
 const tall=await p.locator(`[data-id="${id}"]`).evaluate(e=>e.classList.contains('long'));
 await p.evaluate(({id,tall})=>{document.body.style.background='transparent';document.querySelectorAll('.card').forEach(c=>c.style.display='none');Object.assign(document.querySelector(`[data-id="${id}"]`).style,{display:'flex',position:'fixed',left:0,top:0,margin:0,width:'200px',height:tall?'560px':'280px'});},{id,tall});
 await p.screenshot({path:path.resolve('output/卡牌PNG-定稿',row.file),omitBackground:true,clip:{x:0,y:0,width:200,height:tall?560:280}});
}
await b.close();fs.writeFileSync('tmp/updated-income-ids.json',JSON.stringify(ids));console.log(ids);
})();
