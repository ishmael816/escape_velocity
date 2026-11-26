from pathlib import Path
import json
p=Path('data/cardpool-v31.json'); data=json.loads(p.read_text(encoding='utf-8'))
cards={c['id']:c for c in data['cards']}
def focus(id,**kw): cards[id].setdefault('mechanic',{})['focus']=kw
cards['A06']['gain']['profit']=1; focus('A06',min=6,profit=1)
cards['A10']['opportunity']['count']=2; focus('A10',min=6,look=4)
cards['A08']['gain']['profit']=2; focus('A08',min=6,profit=2)
focus('A09',min=8,cash=1)
cards['B04']['gain']={};cards['B04']['opportunity']['count']=2;focus('B04',min=6,look=4,cash=1)
cards['B06']['mechanic']['belowBonus']=1;focus('B06',min=6,belowBonus=2)
cards['B09']['maturation'].update(initial=1,mature=3);focus('B09',min=6,profit=1)
cards['B10']['minSanity']=4;cards['B10']['mechanic']['agent']=3;focus('B10',min=8,profit=1)
cards['W06']['gain']['cash']=1;cards['W06']['price']=4;cards['W06']['opportunity']={'count':2,'free':False};focus('W06',min=6,cash=1)
cards['W08']['minSanity']=4
focus('C03',min=6,cash=1)
cards['C04']['gain']['profit']=1;focus('C04',min=6,profit=1)
cards['C06']['price']=6;focus('C06',min=8,profit=1)
cards['C13']['gain']['profit']=2;focus('C13',min=6,profit=1)
# Painting branch: use the existing art card, no new sub-type or supply increase.
cards['A11']['gain']={};cards['A11']['dice']={'resource':'profit','faces':[0,0,1,1,2,2]};focus('A11',min=8,reroll=True)
data['events'][0]['copies']=2;data['events'][1]['copies']=1
data['events'][2]['wellbeing']={'max':0,'effect':'discard'}
data['events'] += [
 {'id':'E08','name':'巡查与精力涣散','copies':1,'inspectionCount':1,'exchangeDelta':0,'wellbeing':{'max':3,'effect':'hand'}},
 {'id':'E09','name':'巡查与临时就医','copies':1,'inspectionCount':1,'exchangeDelta':0,'wellbeing':{'max':2,'effect':'hospital'}},
 {'id':'E10','name':'赶工与无力维持','copies':1,'inspectionCount':2,'exchangeDelta':1,'wellbeing':{'max':2,'effect':'withdraw'}},
 {'id':'E11','name':'赶工与临时就医','copies':1,'inspectionCount':2,'exchangeDelta':1,'wellbeing':{'max':2,'effect':'hospital'}},
]
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def edit(path,old,new):
 p=Path(path);s=p.read_text(encoding='utf-8');assert old in s,(path,old);p.write_text(s.replace(old,new),encoding='utf-8')
edit('src/engine.js',"import * as V32", "import * as Wellbeing from './wellbeing.js';\nimport * as V32")
edit('src/engine.js',"export function activityDanger(g,p,c,s){const d=getCard(c);return", "export function activityDanger(g,p,c,s){if(Wellbeing.hospitalPaused(g,p,c,s))return true;const d=getCard(c);return")
edit('src/engine.js',"g.inspectionResolved=false;g.mondayMarketBought", "g.inspectionResolved=false;g.wellbeingQueue=[];g.mondayMarketBought")
edit('src/engine.js',"for(const p of players)settleSupport(g,p);return rolls;", "for(const p of players)settleSupport(g,p);Wellbeing.beginWellbeing(g);return rolls;")
edit('src/engine.js',"const d=getCard(c),coverage=coveredSlots(d,s),incoming=p.pendingBoost;", "if(Wellbeing.hospitalPaused(g,p,c,s)){log(g,p,getCard(c).name+'：就医，当天暂停。','warning',s);continue;}\n const d=getCard(c),coverage=coveredSlots(d,s),incoming=p.pendingBoost;")
edit('src/engine.js',"if(g.opportunity?.stage==='v32')", "if(g.opportunity?.stage==='wellbeing')return Wellbeing.chooseWellbeing(g,id,value);\n if(g.opportunity?.stage==='v32')")
edit('src/engine.js',"if(q.stage==='v32'){const c=cardAt", "if(q.stage==='wellbeing'){const candidates=Wellbeing.wellbeingCandidates(g,p.id,q.effect).sort((a,b)=>botValue(g,p,a)-botValue(g,p,b));chooseActivity(g,p.id,candidates[0]?.uid);return;}\n if(q.stage==='v32'){const c=cardAt")
edit('src/engine.js',"export {log,pay,die,changeSchedule,without,returnToHand,fillMarket};", "export {log,pay,die,changeSchedule,without,returnToHand,fillMarket,recycle};")
edit('src/engine.js',"uncertain:!!g.inspection.inspectionCount||g.players", "uncertain:!!g.inspection.inspectionCount||!!g.inspection.wellbeing||g.players")
# Effective mechanics are evaluated at execution; mandatory choices cannot alter sanity.
edit('src/engine-v32.js',"import {getCard", "import {focusedMechanic} from './sanity-rules.js';\nimport {getCard")
edit('src/engine-v32.js',"const d=getCard(c),m=d.mechanic,s=findPlacement", "const d=getCard(c),m=focusedMechanic(d,p),s=findPlacement")
edit('src/engine-v32.js',"const d=getCard(c),m=d.mechanic,f=selection(g,p,c);", "const d=getCard(c),m=focusedMechanic(d,p),f=selection(g,p,c),focus=m.focus&&p.sanity>=m.focus.min?m.focus:null;")
edit('src/engine-v32.js',"if(d.income&&c.bonusWeek===g.week)", "if(focus){profit+=focus.profit||0;cash+=focus.cash||0;}\n if(d.income&&c.bonusWeek===g.week)")
edit('src/engine-v32.js',"const face=die(g);value=d.dice.faces[face-1];g.diceRolls.push({week:g.week,kind:'activity',player:p.id,uid:c.uid,type:c.type,face,value});", "const face=die(g),second=focus?.reroll?die(g):null;value=Math.max(d.dice.faces[face-1],second?d.dice.faces[second-1]:0);g.diceRolls.push({week:g.week,kind:'activity',player:p.id,uid:c.uid,type:c.type,face,second,value});")
edit('src/engine-v32.js',"...d.opportunity,stage:'lane',options:[]", "...d.opportunity,count:focus?.look||d.opportunity.count,stage:'lane',options:[]")
edit('src/marker-rules.js',"const names=", "import {focusText} from './sanity-rules.js';\nconst names=")
edit('src/marker-rules.js',"return [\n", "return [\n  focusText(d),\n")
edit('src/cards.js',"import design", "import {riskText} from './sanity-rules.js';\nimport design")
edit('src/cards.js',"name:e.name,kind:", "name:e.name,wellbeing:e.wellbeing,kind:")
edit('src/cards.js',"text:e.inspectionCount?", "text:(e.inspectionCount?")
edit('src/cards.js',"`周末发放奖金 ${e.cash}，不计副业收入。`,", "`周末发放奖金 ${e.cash}，不计副业收入。`)+(e.wellbeing?' '+riskText(e.wellbeing):''),")
