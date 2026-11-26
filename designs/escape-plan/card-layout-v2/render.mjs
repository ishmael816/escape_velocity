import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const deps=process.env.CODEX_NODE_MODULES||'C:/Users/luozhongqian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium}=require(path.join(deps,'playwright'));
const {PDFDocument}=require(path.join(deps,'pdf-lib'));
const root=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const browser=await chromium.launch({headless:true,args:['--allow-file-access-from-files'],...(process.env.CARD_DESIGN_CHROME?{executablePath:process.env.CARD_DESIGN_CHROME}:{})});
const page=await browser.newPage({viewport:{width:1440,height:1100},deviceScaleFactor:1});
await page.goto(pathToFileURL(path.join(root,'index.html')).href);
await page.locator('main .face svg').first().waitFor();
await page.evaluate(()=>Promise.all([...document.images].map(im=>im.decode().catch(()=>{}))));
const sampleIds=['A01','C06','A10','W13'];
await page.evaluate(ids=>{
 const cards=[...document.querySelectorAll('main figure')];
 const main=document.querySelector('main');
 main.innerHTML='';ids.forEach(id=>main.append(cards.find(c=>c.querySelector('.face').dataset.id===id)));
 document.querySelector('.tools').remove();document.querySelector('aside').remove();
 document.querySelector('header').innerHTML='<div class="eyebrow">ESCAPE VELOCITY / CARD DESIGN 01</div><h1>第二宇宙速度：逃逸计划</h1><p>同宽 63 mm · 2h / 4h / 8h = 44 / 88 / 176 mm · 卡高严格 1 : 2 : 4</p>';
 document.querySelector('main').style.gridTemplateColumns='repeat(4,1fr)';
},sampleIds);
await page.screenshot({path:path.join(root,'representative-cards.png'),fullPage:true});
const proof=await browser.newPage({viewport:{width:1400,height:1400},deviceScaleFactor:1});
const all=manifest.cards;
const packed=[];
for(const c of [...all].sort((a,b)=>b.heightMM-a.heightMM)){
 let dest;
 for(const p of packed){const col=p.used.findIndex(y=>y+c.heightMM<=272);if(col!==-1){dest={p,col};break;}}
 if(!dest){const p={used:[0,0,0],cards:[]};packed.push(p);dest={p,col:0};}
 const {p,col}=dest;p.cards.push({c,x:5.5+67*col,y:10+p.used[col]});p.used[col]+=c.heightMM+4;
}
const pages=packed.map((p,i)=>`<section class="sheet">${p.cards.map(({c,x,y})=>`<div class="slot" data-id="${c.id}" style="left:${x}mm;top:${y}mm;height:${c.heightMM}mm">${fs.readFileSync(path.join(root,c.svg),'utf8').replaceAll('../assets/','assets/')}</div>`).join('')}<footer>第二宇宙速度：逃逸计划 · v0.11 排版校样 · ${i+1} / ${packed.length} · 100% 打印，勿缩放</footer></section>`);
fs.writeFileSync(path.join(root,'print-proof.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>卡牌打印校样</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'Microsoft YaHei',sans-serif;color:#233d59}.sheet{width:210mm;height:297mm;break-after:page;position:relative;background:white}.sheet:last-child{break-after:auto}.slot{width:63mm;position:absolute}.slot > svg{width:63mm;height:100%;display:block}.slot:before{content:'';position:absolute;inset:-.8mm;border:1px solid #bbb;pointer-events:none}footer{position:absolute;bottom:5mm;left:6mm;font-size:7pt}</style>${pages.join('')}</html>`);
await proof.goto(pathToFileURL(path.join(root,'print-proof.html')).href);
await proof.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())));
await proof.pdf({path:path.join(root,'output/pdf/cards-proof-a4.pdf'),format:'A4',preferCSSPageSize:true,printBackground:true});
await proof.locator('.sheet').first().screenshot({path:path.join(root,'print-page-01.png')});
// Validate text boundaries in every editable source, not just the sample.
const audit=await browser.newPage();
const failures=[];
for(const c of all){
 await audit.goto(pathToFileURL(path.join(root,c.svg)).href);
 const issues=await audit.evaluate(()=>{const H=document.documentElement.viewBox.baseVal.height;return [...document.querySelectorAll('text')].filter(t=>t.textContent.trim()).map(t=>({text:t.textContent,box:t.getBBox()})).filter(({box:b})=>b.x<10||b.x+b.width>620||b.y<10||b.y+b.height>H-6).map(t=>({text:t.text,x:t.box.x,y:t.box.y,width:t.box.width,height:t.box.height}));});
 if(issues.length)failures.push({id:c.id,issues});
}
const pdf=await PDFDocument.load(fs.readFileSync(path.join(root,'output/pdf/cards-proof-a4.pdf')));
const checks={cards:all.length,sourceVersion:manifest.version,pageCount:pdf.getPageCount(),a4Points:pdf.getPage(0).getSize(),textBoundsFailures:failures};
fs.writeFileSync(path.join(root,'validation.json'),JSON.stringify(checks,null,2));
await browser.close();
console.log(JSON.stringify(checks));
if(failures.length)process.exitCode=1;
