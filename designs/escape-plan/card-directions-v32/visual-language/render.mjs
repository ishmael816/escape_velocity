import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const require=createRequire(import.meta.url);
const {chromium}=require('C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1280,height:1000},deviceScaleFactor:1.5});
await page.goto(pathToFileURL(path.join(root,'index.html')).href);
await page.evaluate(()=>document.fonts.ready);
const audit=[];
for(const width of [1280,390]){
 await page.setViewportSize({width,height:1000});
 audit.push(await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('.example,.formula,.legend-item')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)})));
 await page.screenshot({path:path.join(root,width===1280?'reference.png':'reference-mobile.png'),fullPage:true});
 if(width===1280){const height=await page.locator('.examples').evaluate(e=>Math.floor(e.getBoundingClientRect().top));await page.screenshot({path:path.join(root,'quick-reference.png'),clip:{x:0,y:0,width:1280,height}});}
}
fs.writeFileSync(path.join(root,'layout-check.json'),JSON.stringify(audit,null,2));
await browser.close();console.log(JSON.stringify(audit));
if(audit.some(x=>x.documentWidth>x.width||x.overflow.length))process.exitCode=1;
