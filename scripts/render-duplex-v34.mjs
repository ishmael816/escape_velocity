import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const {chromium}=createRequire(import.meta.url)('C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.cwd()+'/tmp/pdfs/duplex-v34';
const m=JSON.parse(fs.readFileSync(root+'/manifest.json'));
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const p=await browser.newPage({viewport:{width:800,height:900},deviceScaleFactor:3});
 await p.goto(pathToFileURL(root+'/faces.html').href);await p.evaluate(()=>document.fonts.ready);
 const checks=[];
 for(const c of m.cards){
  await p.evaluate(id=>document.querySelectorAll('.card').forEach(e=>e.classList.toggle('current',e.dataset.id===id)),c.id);
  const el=p.locator('.card.current');
  const check=await el.evaluate(e=>({id:e.dataset.id,overflow:e.scrollHeight>e.clientHeight+2,art:e.querySelector('.art').getBoundingClientRect().height,titleOverflow:e.querySelector('h2').scrollWidth>e.querySelector('h2').clientWidth+1}));
  checks.push(check);await el.screenshot({path:root+'/'+c.id+'.png'});
 }
 fs.writeFileSync(root+'/layout-check.json',JSON.stringify(checks,null,2));
 console.log(JSON.stringify({faces:checks.length,errors:checks.filter(x=>x.overflow||x.titleOverflow),minArt:Math.min(...checks.map(x=>x.art))}));
}finally{await browser.close()}
