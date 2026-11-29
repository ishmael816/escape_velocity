import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {spliceEvents} from '../src/public-commissions.js';
import {delivery} from '../src/splice-ui.js';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const {marked}=await import(pathToFileURL(require.resolve('marked')));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
try{
 const page=await browser.newPage();
 const style=`@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#242b28;font:11pt/1.52 "Microsoft YaHei",sans-serif}section{width:210mm;height:296.8mm;break-after:page;position:relative;padding:12mm 15mm}section:last-child{break-after:auto}header,footer{font-size:9pt;color:#53675d;display:flex;justify-content:space-between}header{border-bottom:1px solid #86a195;padding-bottom:2mm}footer{position:absolute;bottom:9mm;left:15mm;right:15mm;border-top:1px solid #a5b5af;padding-top:2mm}h1{font-size:21pt;margin:3mm 0}h2{color:#165c51;font-size:17pt;margin:4mm 0 2mm}h3{font-size:12pt;margin:3mm 0 1mm}p,ul,ol{margin:1.7mm 0}ul,ol{padding-left:6mm}table{border-collapse:collapse;width:100%}th,td{border:1px solid #becbc4;text-align:left;padding:1mm 2mm}th{background:#edf3ee}td:first-child{min-width:27mm}strong{font-weight:700}
 .sheet{display:grid;align-content:start;justify-content:center;grid-template-columns:repeat(3,53mm);grid-auto-rows:74mm;padding:18mm 0 0}.card{border:.2mm solid #66716d;padding:4mm;display:flex;flex-direction:column;gap:3mm}.card b{font-size:10pt}.card h2{font-size:15pt;line-height:1.3;margin:0}.inspection h2,.inspection b{color:#86492e}.card p{font-size:11.5pt;margin:0}.card em{margin-top:auto;font-style:normal;font-size:13pt;color:#165c51;font-weight:bold}.card small{border-top:.25mm solid #a5b5af;padding-top:2mm;font-size:9pt}.inspection small{margin-top:auto}`;
 async function print(content,path){
  const recipeStyle='.commission .splice-delivery{margin:auto 0;display:grid;gap:3mm}.commission .splice-delivery svg{width:100%;height:auto}.commission .splice-delivery b{font-size:13pt;color:#165c51}';
  const checkStyle='.card.inspection{display:block;padding:0}.inspection-face{height:100%;border-radius:3.3mm;padding:2.6mm;background:#554259;display:flex;flex-direction:column;color:#fff9ec}.check-time{height:8mm;display:flex;align-items:center;justify-content:space-between;padding:0 2mm;font-size:8pt;font-weight:700}.check-time strong{font:bold 16pt Arial}.inspection-face h2{height:19mm;display:grid;place-items:center;background:#252727;color:#fff9ec;font-size:15pt}.inspection-face p{flex:1;display:grid;align-content:center;justify-items:center;background:#f5f1e9;text-align:center;color:#252727;font-size:9pt;font-weight:700;line-height:1.8}.check-price{margin-top:1.8mm;text-align:center;font-size:8pt;font-weight:700}';
  await page.setContent('<meta charset="utf-8"><style>'+style+recipeStyle+checkStyle+'</style>'+content);
  await page.evaluate(()=>document.fonts.ready);
  const overflow=await page.locator('section').evaluateAll(pages=>pages.some(p=>{
   const footer=p.querySelector('footer');
   if(footer&&p.querySelector('main').getBoundingClientRect().bottom>footer.getBoundingClientRect().top-5)return true;
   return [...p.querySelectorAll('.card')].some(c=>c.scrollHeight>c.clientHeight+1);
  }));
  if(overflow)throw Error('Print layout overflow: '+path);
  await page.pdf({path,preferCSSPageSize:true,printBackground:true});
 }
 const cards=spliceEvents.map(e=>{
  const price='本周行情　'+e.freightPrice+' 金币／箱';
  if(e.kind==='inspection')return '<article class="card inspection"><div class="inspection-face"><div class="check-time"><strong>!</strong>结算时</div><h2>'+e.name+'</h2><p>'+e.text.split('。').filter(Boolean).map(s=>'<span>'+s+'</span>').join('')+'</p><div class="check-price">'+price+'</div></div></article>';
  return '<article class="card commission"><b>公共委托</b><h2>'+e.name+'</h2>'+delivery(e)+'<small>'+price+'</small></article>';
 });
 const sheets=[];
 for(let i=0;i<cards.length;i+=9)sheets.push('<section class="sheet">'+cards.slice(i,i+9).join('')+'</section>');
 await print(sheets.join(''),'output/pdf/events-v0.37.pdf');
 const md=await readFile('docs/rulebook-v0.37.md','utf8'),[intro,...chapters]=md.split(/^(?=## [1-4]　)/m);
 const rules=chapters.map((chapter,i)=>'<section><header>第二宇宙速度：逃逸计划<span>双轨拼接版　/　v0.37</span></header><main>'+marked.parse((i===0?intro:'')+chapter)+'</main><footer>游戏说明书　/　2–4 人　/　默认规则<span>'+(i+1)+' / '+chapters.length+'</span></footer></section>');
 await print(rules.join(''),'output/pdf/rulebook-v0.37.pdf');
}finally{await browser.close();}
