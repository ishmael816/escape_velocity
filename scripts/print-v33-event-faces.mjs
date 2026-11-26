// Re-export the existing event designs with the v0.33 inspection limit in their text.
import {createRequire} from 'node:module';
import {pathToFileURL,fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dest=path.join(root,'tmp/pdfs/two-player-v33/events');
fs.mkdirSync(dest,{recursive:true});
const {chromium}=createRequire(import.meta.url)('C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const page=await browser.newPage({viewport:{width:1400,height:1000},deviceScaleFactor:3});
 await page.goto(pathToFileURL(path.join(root,'designs/escape-plan/full-deck-v32/index.html')).href);await page.evaluate(()=>document.fonts.ready);
 await page.addStyleTag({content:'body{background:#fff}.single nav,.single figcaption{display:none}.single main{display:block;padding:0;width:252px}.single .card{zoom:1.0583333333333333}.single main figure{display:none}.single main figure.current{display:block}'});
 await page.evaluate(()=>document.body.classList.add('single'));
 const ids=await page.evaluate(()=>[...document.querySelectorAll('main .card.E')].filter(c=>c.innerText.includes('追查')||c.textContent.includes('追查')).map(c=>c.dataset.id));
 if(!ids.length)throw Error('Missing inspection cards');
 for(const id of ids){
  const ok=await page.evaluate(id=>{
   const c=document.querySelector('main [data-id="'+id+'"]');
   document.querySelectorAll('main figure').forEach(f=>f.classList.toggle('current',f.contains(c)));
   const p=c.querySelector('.rules p');p.innerHTML=p.innerHTML.replace('掷骰查当天白天。查中继续追查；落空或重复，结束本轮。','共掷D6查当天白天。命中最多追查一次；各自落空或重复即停。');
   const rr=c.querySelector('.rules'), bounds=c.getBoundingClientRect();
   return p.textContent.includes('最多追查一次')&&rr.scrollHeight<=rr.clientHeight+2&&p.getBoundingClientRect().bottom<bounds.bottom;
  },id);
  if(!ok)throw Error('Bad event layout '+id);
  await page.screenshot({path:path.join(dest,id+'.png'),clip:{x:0,y:0,width:252,height:352}});
 }
 console.log('Registered event fronts:',ids.join(', '));
}finally{await browser.close();}
