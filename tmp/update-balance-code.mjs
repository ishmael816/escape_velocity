import fs from 'node:fs';
function edit(path,from,to){const s=fs.readFileSync(path,'utf8');if(!s.includes(from))throw Error(path+': missing '+from);fs.writeFileSync(path,s.replaceAll(from,to));}
edit('src/card-studio-model.js',"'optionalInspirationProfit'];","'optionalInspirationProfit','optionalInspirationCash'];");
edit('scripts/generate-v31.mjs',"c.minSanity?'理智≥'+c.minSanity:'',","c.minSanity?'理智≥'+c.minSanity:'',c.maxSanity<10?'理智≤'+c.maxSanity:'',");
edit('scripts/generate-v31.mjs',"c.dice?'骰面收益 '+c.dice.faces.join('/'):'',","c.dice?'骰面'+(c.dice.resource==='profit'?'副业':'资金')+' '+c.dice.faces.join('/'):'',");
edit('scripts/generate-v31.mjs',"c.maturation.steps+'枚成熟进度':'重复'","c.maturation.steps+'枚成熟进度':c.kind==='once'?'一次性（执行后弃置）':'重复'");
edit('src/rules-v31.js','流窜艺人打出时封存至多3枚，每枚副业1','流窜艺人基础副业1，打出时封存至多3枚，每枚再加副业1');
edit('src/rules-v31.js','仅标为副业的数额计逃离；奖金、卖课、变现和交易均不计。','仅按成功执行的牌面与卡上指示物合计本周副业，不积累、不领取副业指示物；奖金、卖课、变现和交易均不计。');
edit('scripts/audit-cardpool-v32.mjs','const result={','const faces=pool.cards.find(c=>c.id===\'A11\').dice.faces;\nconst result={');
edit('scripts/audit-cardpool-v32.mjs','paintingDice:{normal:mean([0,0,1,1,2,2]),highSanity:mean([0,0,1,1,2,2].flatMap(a=>[0,0,1,1,2,2].map(b=>Math.max(a,b))))}','paintingDice:{resource:pool.cards.find(c=>c.id===\'A11\').dice.resource,normal:mean(faces),highSanity:mean(faces.flatMap(a=>faces.map(b=>Math.max(a,b))))}');
