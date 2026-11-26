import {readFileSync,writeFileSync} from 'node:fs';
function edit(path,fn){const before=readFileSync(path,'utf8'),after=fn(before);if(after===before)throw Error('No changes: '+path);writeFileSync(path,after);}
edit('src/engine.js',s=>s
 .replace("config.maxSanity=10;","config.maxSanity=10;config.escapeSanity=Math.min(10,config.escapeSanity);")
 .replace("function advance(g){", "function advance(g){for(const p of g.players)syncSanity(g,p);")
 .replace("const after=sanityState(g,p,schedule).raw;", "const state=sanityState(g,{...p,money:p.money-(!old?(d.capital||0):0)},schedule),after=state.value;if(state.raw<0)return '安排后的理智不能低于 0。';")
 .replace("'dice');return rolls;", "'dice');for(const p of g.players)settleSupport(g,p);return rolls;")
 .replace("if(g.inspectionResolved)return g.inspection.rolls;", "if(g.inspectionResolved){for(const p of g.players)settleSupport(g,p);return g.inspection.rolls;}")
 .replace("export const eligible=(g,p)=>!p.escaped&&p.income>=g.config.escapeIncome;", "export const eligible=(g,p)=>!p.escaped&&p.income>=g.config.escapeIncome&&sanityState(g,p).value>=g.config.escapeSanity;")
 .replace("clone.inspection.times=[];resetExecution(p);", "clone.inspection.times=[];clone.phase='resolving';delete p.supportWeek;resetExecution(p);settleSupport(clone,p);")
 .replace(" if(d.project)return", " if(d.support)return p.sanity>=g.config.escapeSanity||owned? -5 : p.money>=d.price.money+d.upkeep?32:2;\n if(d.project)return")
 .replace("if(!d.once&&!d.income&&!d.boost){", "if(d.support)return p.sanity<g.config.escapeSanity&&p.money>=d.upkeep;if(!d.once&&!d.income&&!d.boost){")
 .replace("return d.tier==='advanced'?45:", "return d.support?44:d.tier==='advanced'?45:"));
edit('src/cards.js',s=>s.replace('escapeIncome:10,','escapeIncome:10,escapeSanity:6,'));
edit('scripts/design-cardpool-v10.mjs',s=>s
 .replace('// Design data only. This does not replace the playable v0.9 engine or card pool.', '// Source for the playable pool, including the v0.11 support-card experiment.')
 .replace('const projects=[', `// Support is a reversible schedule contribution, never a resource gain.
add('A13','公园写生',2,2,0,any,'','repeat',{}, {},'',{support:1,upkeep:1});
add('B13','手作工坊',4,3,0,any,'','repeat',{}, {},'',{support:2,upkeep:1});
add('C13','健身私教',2,3,0,any,'','repeat',{}, {},'',{support:2,upkeep:2});
add('W13','心理咨询',4,4,0,any,'','repeat',{}, {},'',{support:3,upkeep:2});

const projects=[`)
 .replace("version:'0.10.0'", "version:'0.11.0'")
 .replace('escapeIncomeAtLeast:10,','escapeIncomeAtLeast:10,escapeSanityAtLeast:6,')
 .replace('无任何理智恢复收益。','支持牌提供可逆理智状态，结算前付维持费，不累加；被查停、团建阻断、4h 熬夜或付不起费用时失效。多张按日程顺序付费，当周收入与工资不能补缴。')
 .replace('达到 ${design.baseline.escapeIncomeAtLeast} 逃离','达到 ${design.baseline.escapeIncomeAtLeast} 且理智 ≥${design.baseline.escapeSanityAtLeast} 才可逃离')
 .replace("${d.effect||'—'}", "${d.support?'理智支持 +'+d.support+'；每周维持费 '+d.upkeep+' 钱':d.effect||'—'}"));
edit('src/card-face.js',s=>s
 .replace("d.maxSanity<10||d.stress?", "d.maxSanity<10||d.stress||d.support?")
 .replace('<div class="mind-corner">', '<div class="mind-corner">${d.support?badge(\'sanity\',\'+\'+d.support,`付费后本周理智支持 +${d.support}，撤回解除，不逐周累加`,\'reversible\'):\'\'}')
 .replace("${resources(d.cost,'−')}", "${d.upkeep?badge('money','−'+d.upkeep,`结算前每周支付 ${d.upkeep} 资金维持支持`,'spend'):''}${resources(d.cost,'−')}")
 .replace("  [badge('once',null", "  [badge('sanity','+2','可逆支持','reversible'),'右上心智 +2 与回转箭头：占用日程提供支持，每周先付效果区金币费用；不累加，撤回解除，查停、团建、4h 熬夜或未付费则失效。'],\n  [badge('once',null"));
edit('src/card-visuals.js',s=>s.replace('  const rules = [];', '  const rules = [];\n  if(def.support)rules.push(`占用日程提供理智支持 +${def.support}；查岗揭晓后、普通活动前每周付 ${def.upkeep} 钱。多张按日程顺序支付；付不起、查停、团建或同晚超过 2h 时失效且不收费。撤回解除，不跨周累加`);'));
edit('src/app.js',s=>s
 .replaceAll('escape-velocity-game-v10','escape-velocity-game-v11')
 .replace('saved?.version===10', 'saved?.version===11').replace("saved.sanityModel==='circumstances-v1'", "saved.sanityModel==='support-v1'")
 .replaceAll('v0.10','v0.11').replace("rulesVersion:'0.10'","rulesVersion:'0.11'").replace('逃离工位-v10','逃离工位-v11')
 .replace(' · 日程压力 ${E.sanityState(game,p).pressure}', ' · 支持 +${E.sanityState(game,p).support} · 日程压力 ${E.sanityState(game,p).pressure} · 支持费 ${E.sanityState(game,p).upkeep}/周${game.phase===\'planning\'?\'（按当前资金试算，查岗后确认）\':\'\'}')
 .replace('达到 ${game.config.escapeIncome} 逃离','达到 ${game.config.escapeIncome} 且理智至少 ${game.config.escapeSanity} 才可逃离')
 .replace('<h3>逃离门槛 ≥ ${game.config.escapeIncome}</h3>', '<h3>逃离：副业 ≥${game.config.escapeIncome} · 理智 ≥${game.config.escapeSanity}</h3><p>当前理智 ${E.sanityState(game,p).value}/10${E.sanityState(game,p).value<game.config.escapeSanity?\' · 尚未达标\':\' · 已达标\'}</p>')
 .replace('不影响理智。</small>', '无额外理智惩罚；支持牌被查停则失去支持。</small>')
 .replace('起点＋自主－日程压力。没有理智恢复牌。', '起点＋自主＋有效支持－日程压力。支持不累加；揭晓查岗后、活动前，按日程顺序付每周维持费。付不起、查停、团建或同晚超过2h则失效；当周工资与活动收入不能补缴。')
 .replace('市场 48 种','市场 52 种（含4种付费支持牌）')
 .replace("+' 可逃离，轨道最高 10'", "+' 且理智至少 '+game.config.escapeSanity+' 可逃离，轨道最高 10'")
 .replace("+' 可逃离，轨道最高 10；", "+' 且理智至少 '+game.config.escapeSanity+' 可逃离，轨道最高 10；")
 .replace("escapeIncome:'逃离门槛（达到）',", "escapeIncome:'逃离收入门槛',escapeSanity:'逃离理智门槛',")
 .replace("['startSanity','escapeIncome']", "['startSanity','escapeIncome','escapeSanity']")
 .replace('四色卡池、隐藏查岗、活动骰。旧存档单独保留。', '新增4张付费理智支持牌；逃离需要收入与理智同时达标。旧存档单独保留。')
 .replace('资金 ${p.money} · 理智 ${p.sanity}/10', '资金 ${p.money} · 理智 ${p.sanity}/10（逃离 ≥${game.config.escapeSanity}）'));
edit('tests/engine.test.mjs',s=>s.replace('assert.equal(g.version,10)','assert.equal(g.version,11)').replace('assert.equal(CARDS.length,32)','assert.equal(CARDS.length,36)').replace("test('income ten qualifies; N−1 ends same week',()=>{const g=make()", "test('income ten and sanity six qualify; N−1 ends same week',()=>{const g=make({startSanity:6})"));
edit('scripts/check-cardpool-v10.mjs',s=>s.replace('assert.equal(cards.size,48)','assert.equal(cards.size,52)').replace('assert.equal(group.length,12)','assert.equal(group.length,13)').replace("!c.advanced&&c.kind==='repeat').length,4", "!c.advanced&&c.kind==='repeat').length,5").replace('[[2,12],[4,16],[8,20]]','[[2,14],[4,18],[8,20]]'));
edit('package.json',s=>s.replace('"0.10.0"','"0.11.0"'));
