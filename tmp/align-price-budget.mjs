import fs from 'node:fs';
const p='data/cardpool-v24.2.json',d=JSON.parse(fs.readFileSync(p));
const wx=d.cards.find(c=>c.id==='W-X');wx.price=5;wx.reason='4h收入2、支持1：WB、买价5，与AA的同效果牌等额；跨色成长提供另一条路径。';
const ce=d.cards.find(c=>c.id==='C-E');ce.price=0;ce.reason='无技能4h收入1：购价0、锁本金3。以较多暂时占用的现金换取无永久购牌支出；购买仍占行动，撤回才能取回本金。';
fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n');
