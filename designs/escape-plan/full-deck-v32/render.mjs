import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const require=createRequire(import.meta.url);
const {chromium}=require('C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=import.meta.dirname;
const manifest=JSON.parse(fs.readFileSync(root+'/manifest.json','utf8'));
const only=process.argv.find(arg=>arg.startsWith('--cards='))?.slice(8).split(',');
if(only?.some(id=>!manifest.cards.some(c=>c.id===id)))throw Error('Unknown card ID');
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1400,height:1000},deviceScaleFactor:3});
await page.goto(pathToFileURL(root+'/index.html').href);await page.evaluate(()=>document.fonts.ready);
const checks=await page.locator('main .card').evaluateAll(cards=>cards.map(c=>{
 const b=c.getBoundingClientRect(),art=c.querySelector('.art').getBoundingClientRect(),scene=c.querySelector('.scene').getBoundingClientRect();
 const overflow=[...c.querySelectorAll('.rules,header,footer,h2')].filter(e=>{const r=e.getBoundingClientRect();return e.scrollWidth>e.clientWidth+1||r.bottom>b.bottom+1}).map(e=>e.className||e.tagName);
 return {id:c.dataset.id,width:b.width,height:b.height,artHeight:art.height,artRetained:Math.round(art.width*art.height/(scene.width*scene.height)*1000)/1000,bodyFont:getComputedStyle(c.querySelector('.rules')).fontSize,titleFont:getComputedStyle(c.querySelector('h2')).fontSize,routeColor:getComputedStyle(c).getPropertyValue('--route'),overflow};
}));
if(!only)fs.writeFileSync(root+'/layout-check.json',JSON.stringify(checks,null,2));
console.log(JSON.stringify({count:checks.length,overflow:checks.filter(c=>c.overflow.length),minArt:Math.min(...checks.map(c=>c.artHeight))}));
if(process.argv.includes('--check')){await page.locator('main [data-id="A10"]').screenshot({path:root+'/layout-preview.png'});await browser.close();process.exit(checks.some(c=>c.overflow.length)?1:0)}
for(const r of ['A-v3','B-v3','C-v3','W-v3','II-v2'])if(!fs.existsSync(root+'/assets/atlas-'+r+'.png'))throw Error('Missing atlas '+r);
await page.addStyleTag({content:'body{background:#fff}'});
await page.addStyleTag({content:'.single nav,.single figcaption{display:none}.single main{display:block;padding:0;width:252px}.single .card{zoom:1.0583333333333333}.single main figure{display:none}.single main figure.current{display:block}'});
await page.evaluate(()=>document.body.classList.add('single'));
for(const card of manifest.cards.filter(c=>!only||only.includes(c.id))){
 await page.evaluate(id=>document.querySelectorAll('main figure').forEach(f=>f.classList.toggle('current',f.querySelector('article').dataset.id===id)),card.id);
 await page.screenshot({path:root+'/'+card.file,clip:{x:0,y:0,width:63*4,height:card.heightMm*4}});
}
if(only){await browser.close();if(checks.some(c=>only.includes(c.id)&&c.overflow.length))process.exitCode=1;process.exit();}
await page.evaluate(()=>document.body.classList.remove('single'));
await page.addStyleTag({content:'body{background:#e6e5df}'});
await page.evaluate(()=>document.body.classList.add('export'));
await page.setViewportSize({width:1350,height:1000});
await page.evaluate(()=>{document.querySelector('main').style.width='1350px';});
for(const route of ['A','B','C','W','E','II','I']){
 await page.evaluate(r=>document.querySelectorAll('main figure').forEach(f=>f.classList.toggle('hidden',r==='II'?!f.querySelector('.long'):r==='I'?(!f.querySelector('.short')||f.dataset.route==='E'):f.dataset.route!==r)),route);
 await page.locator('main').screenshot({path:root+'/overview-'+route+'.png'});
}
await page.evaluate(()=>{document.querySelector('main').style.alignItems='flex-end';document.querySelectorAll('main figure').forEach(f=>f.classList.toggle('hidden',!['A04','B05','C12','W06','W09'].includes(f.querySelector('article').dataset.id)))});
await page.locator('main').screenshot({path:root+'/preview.png'});
await page.evaluate(()=>document.querySelectorAll('main figure').forEach(f=>f.classList.toggle('hidden',!['A04','B05','C07','W06','W15'].includes(f.querySelector('article').dataset.id))));
await page.locator('main').screenshot({path:root+'/preview-I.png'});
// Exercise real catalogue controls and responsive layout.
await page.evaluate(()=>{document.body.classList.remove('export');document.querySelector('main').removeAttribute('style')});
await page.locator('button[data-route="W"]').click();
const whiteCount=await page.locator('main figure:not(.hidden)').count();
await page.locator('input').fill('工作交接');
const searchCount=await page.locator('main figure:not(.hidden)').count();
await page.setViewportSize({width:390,height:844});
const mobileOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
fs.writeFileSync(root+'/interaction-check.json',JSON.stringify({whiteCount,searchCount,mobileOverflow},null,2));
await browser.close();
if(checks.some(c=>c.overflow.length)||whiteCount!==14||searchCount!==1||mobileOverflow)process.exitCode=1;
