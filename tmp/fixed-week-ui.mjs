import fs from 'node:fs';
const edit=(file,fn)=>fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8')));
edit('src/minimal-ui.js',s=>{
 s=s.replace("const d=getCard(c),error=market?E.canBuy(g,p,d):null;",`const d=getCard(c),reserving=market&&g.weekendReserve?.player===p.id&&!p.bot&&!p.reserved,error=market&&!reserving?E.canBuy(g,p,d):null;
 can=reserving||(can&&(market?E.planningStage(g)==='purchase':E.planningStage(g)==='arrange'));`);
 s=s.replace("${market?'buy':'select'}","${reserving?'reserve':market?'buy':'select'}").replace("${market?'购买':selected===c.uid?'取消':'安排'}","${reserving?'保留':market?'购买':selected===c.uid?'取消':'安排'}");
 s=s.replace("${g.phase==='planning'&&g.day===i?'today':''} ${g.phase==='planning'&&i<g.day?'past':''}",'');
 s=s.replaceAll("can&&i>=g.day?'':'disabled'","can&&[2,3,4].includes(g.day)?'':'disabled'");
 s=s.replace("${can&&[2,3,4].includes(g.day)?'':'disabled'}>${selected===c.uid?'取消':'移动'}","${can&&g.day===2?'':'disabled'}>${selected===c.uid?'取消':'移动'}");
 s=s.replace("`${DAYS[g.day]} · ${esc(g.players[E.activeBuyer(g)].name)}行动`","`${E.planningLabel(g)} · ${esc(g.players[E.activeBuyer(g)].name)}行动`");
 s=s.replace("${g.phase==='planning'?`<button data-action=\"pass\" ${can?'':'disabled'}>躺平</button>${finishControls(p)}`", "${g.phase==='planning'?g.weekendReserve?`<button data-action=\"reserve-skip\" ${g.weekendReserve.player===p.id&&!p.bot?'':'disabled'}>跳过锁牌</button>`:`<button data-action=\"pass\" ${can?'':'disabled'}>${g.day===2?'完成调度':g.day<2?'跳过采购':'跳过安排'}</button>${finishControls(p)}`");
 s=s.replace(' <div class="simple-event">',` <ol class="week-steps" aria-label="每周流程">\${['周一 采购','周二 采购','周三 调度','周四 安排','周五 安排','周末 锁牌 / 结算'].map((label,i)=>\`<li \${(g.phase==='planning'?Math.min(5,g.day):5)===i?'aria-current="step"':''}>\${label}</li>\`).join('')}</ol>
 <div class="simple-event">`);
 s=s.replace("can?'买牌 / 首次安排耗行动；移动、撤回免费。'", "can?(g.day<2?'从市场或待买区购买一张，也可跳过。':g.day===2?'移动、撤回已有日程，可调整多张；完成后确认。':'安排一张手牌到整周任意合法时段，可先撤回旧牌腾位置。')");
 s=s.replace("g.marketRefresh?'请刷新", "g.weekendReserve?'周末空闲上午可保留一张市场牌；未买下前不能替换或丢弃。':g.marketRefresh?'请刷新");
 s=s.replace(' <section class="simple-hand"',` <section class="reserved-tray" aria-label="待买区"><div class="section-head"><h2>待买区</h2><span>限一张 · 购买后腾空</span></div>\${p.reserved?miniCard(g,p,p.reserved,true,can,selected):\`<p>\${p.weekend?'周六或周日':'周日'}上午空闲时，周末可保留一张市场牌。无需满足价格和技能，购买时照常检查。</p>\`}</section>
 <section class="simple-hand"`);
 return s;
});
edit('src/app.js',s=>s.replace('其他玩家仍正常行动，已过去的日程不能再改。','其他玩家仍正常行动。')
 .replace('自动流程在结算前停止，搜索、逃离和进入下周仍由你操作。','自动流程在周末锁牌或结算前停止，锁牌、搜索、逃离和进入下周仍由你操作。')
 .replace('本周剩余行动自动跳过；仍会停在结算前。','本周剩余行动自动跳过；周末锁牌仍由你选择。'));
edit('src/rules-v31.js',s=>s.replace("['行动','每天依次买牌、首次安排或躺平。移动、撤回今天及之后的牌沿用免费整理。所有未逃离玩家同日躺平立即周结；逃离者退出后续行动。'],", "['固定流程','周一、周二各买一张；周三移动、撤回已有日程，完成后确认；周四、周五各安排一张手牌，可撤回旧牌腾位置。各阶段依次轮到所有未逃离玩家，可跳过；全员跳过只进入下一阶段。安排和调度可涉及整周，不受阶段名称日期限制。周末锁牌后查岗、结算。'],\n ['待买区','周日上午空闲，或永久双休后周六上午空闲，周末可从市场保留一张，立即补牌。每人最多一张，无需先满足价格和技能；只能自己在采购阶段正常购买，购买前不能丢弃、替换、安排或转化。两个上午空闲也只保留一张。临时双休不增加周六锁牌资格。'],"));
edit('src/minimal.css',s=>s+'\n.week-steps{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin:12px 0;padding:0}.week-steps li{padding:7px 10px;border:1px solid #d8d9d0;border-radius:5px;font-size:13px;color:#59635d}.week-steps li[aria-current]{background:#315d50;color:#fff;border-color:#315d50}.reserved-tray{margin:18px 0;padding:12px;border:1px dashed #9ca99f;border-radius:6px;background:#f5f5ee}.reserved-tray .mini-card{max-width:340px}.reserved-tray p{font-size:14px;line-height:1.6;margin:8px 0}.reserved-tray .section-head{margin-bottom:8px}\n');
edit('package.json',s=>s.replace('0.32.2','0.33.0'));
