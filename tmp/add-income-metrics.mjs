import fs from 'node:fs';
for(const file of ['scripts/evaluate-paired.mjs','scripts/evaluate-experience.mjs']){
 let s=fs.readFileSync(file,'utf8');
 const target='advancedIncomeCards:p.cards.filter(c=>E.findPlacement(p,c.uid)&&getCard(c).advanced&&getCard(c).income).length,';
 if(!s.includes(target))throw Error(file);
 s=s.replace(target,target+'successfulGrowthIncomeCards:p.weeklyEarnings.filter(x=>x.profit>0&&getCard(x).requires.length>=2).length,growthIncome:p.weeklyEarnings.filter(x=>getCard(x).requires.length>=2).reduce((n,x)=>n+x.profit,0),');
 fs.writeFileSync(file,s);
}
