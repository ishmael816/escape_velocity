import fs from 'node:fs';
let s=fs.readFileSync('src/engine.js','utf8');
s=s.replace('p.protectedSlot=null;p.protectionChosen','p.protectedSlot=null;delete p.protectedUid;p.protectionChosen');
s=s.replace('const count=g.inspection.inspectionCount||0;',`for(const p of g.players){p.protectedUid=p.protectedSlot?cardsInSlot(p,p.protectedSlot).find(c=>getCard(c).hours<=4&&!getCard(c).professional)?.uid??null:null;}const count=g.inspection.inspectionCount||0;`);
fs.writeFileSync('src/engine.js',s);
