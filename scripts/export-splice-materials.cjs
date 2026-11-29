// The offline studio works without Node. This optional batch entry also saves
// a proof and the default print run using its actual export routines.
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const source=path.join(root,'designs/splice-print');
const out=path.join(root,'output/拼接卡牌物料');
const pdfDir=path.join(root,'output/pdf');

async function main() {
  await Promise.all([fs.mkdir(out,{recursive:true}),fs.mkdir(pdfDir,{recursive:true})]);
  let html=await fs.readFile(path.join(source,'index.html'),'utf8');
  for(const file of ['../../src/marker-art.js','../../src/delivery-art.js','../../src/splice-activities.js','deck.js','faces.js','studio.js']) {
    const code=await fs.readFile(path.join(source,file),'utf8');
    html=html.replace(`<script src="${file}"></script>`,()=>'<script>'+code+'</script>');
  }
  const standalone=path.join(out,'拼接卡牌工坊.html');
  await fs.writeFile(standalone,html);
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try {
    const page=await browser.newPage({viewport:{width:1200,height:920}});
    await page.goto(pathToFileURL(standalone).href);
    await page.evaluate(()=>{cards.forEach(validate);});
    const dl=page.waitForEvent('download');
    await page.locator('#all').click();
    await (await dl).saveAs(path.join(out,'56张拼接卡牌-300dpi.zip'));
    await page.pdf({path:path.join(pdfDir,'逃逸计划-新版拼接卡牌-A4.pdf'),preferCSSPageSize:true,printBackground:true});
    await page.locator('#pick').selectOption({label:'Ⅱ · 歌者　工棚剧场'});
    await page.locator('#preview g[aria-label="可选交付"]').screenshot({path:path.join(out,'工棚剧场-交付实样.png')});
    // Crop real card edges in trim coordinates, exactly as they meet on the table.
    const seams=await page.evaluate(()=>Object.keys(markers).map(mark=>{
      const above=cards.find(c=>c.bottom===mark),below=cards.find(c=>c.top===mark);
      const left=socketFrame.left-20, width=630-left, height=socketFrame.depth+10;
      const edge=(c,bottom)=>`<svg width="${width}" height="${height}" viewBox="${left} ${bottom?880*c.tier-height:0} ${width} ${height}">${face(c).replace('<svg ','<svg width="630" height="'+880*c.tier+'" ')}</svg>`;
      return '<div>'+edge(above,true)+edge(below,false)+'</div>';
    }).join(''));
    const proof=await page.evaluate(()=>{
      const columns=[['活接支架','轨道验收'],['井口互助社'],['即兴对唱','码头问价']];
      return columns.map(names=>'<div>'+names.map(name=>face(cards.find(c=>c.name===name))).join('')+'</div>').join('');
    });
    await page.setContent('<style>*{box-sizing:border-box}body{margin:0}main{display:inline-flex;gap:14px;padding:14px;background:#e7e8e2}svg{display:block;width:310px;height:auto}</style><main>'+proof+'</main>');
    await page.locator('main').screenshot({path:path.join(out,'拼接实样.png')});
    await page.setContent('<style>body{margin:0}main{display:inline-flex;gap:12px;padding:12px;background:#e7e8e2}svg{display:block}</style><main>'+seams+'</main>');
    await page.locator('main').screenshot({path:path.join(out,'四种指示物拼接实样.png')});
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
