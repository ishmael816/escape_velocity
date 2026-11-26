import {detailText,spliceHelp} from './splice-ui.js';
import {schools} from './splice-cards.js';
import {trackScores} from './score-tracks.js';
import {eventReveal} from './event-presentation.js';
import {upgradeEvents} from './event-effects.js';
import {mountResolutionLayout} from './resolution-layout.js';
import {targetContext,rememberTarget,repeatedTarget} from './choice-memory.js';
import {escapeRecap} from './escape-recap.js';
import {mountTabletop,focusTable} from './tabletop-ui.js';
import {resourceAdvice,placementRelation,remainingSteps,nextResolutionAction,captureForecast} from './interaction-feedback.js';
import { cardImage } from './card-images.js';
import {playOptions,restoreArtistInspiration} from './engine-v32.js';
import {markerValue,placementPanel,placementValue} from './marker-ui.js';
import { minimalPage } from './minimal-ui.js';
import {rulesV31} from './rules-v31.js';
import {opportunityPanel} from './opportunity-ui.js';
import { DAYS, cardLevel, DEFAULTS, ROUTES, archiveText, SPLICE_CARDS, MARKET_LIMITS, getCard, cardPhases, slotKey, slotLabel, inspectionText } from './cards.js';
import * as E from './engine.js';
import { FAMILIES, familyOf, hours, specialRules } from './card-visuals.js';
import { icon } from './icons.js';
import { cardFace as face, iconHelp, badge } from './card-face.js';
const STORAGE='escape-velocity-splice-v1', app=document.querySelector('#app');
let game;try{const saved=JSON.parse(localStorage.getItem(STORAGE));if(saved?.config?.edition==='splice'&&saved.version===32&&saved.planningModel==='fixed-week-v1'&&saved.sanityModel==='support-v1'&&[2,3].includes(saved.progressModel))game=saved;}catch{}
if(!game){game=E.createGame({edition:'splice'});game.eventRevealPending=true;}
delete game.exchangeRate; // Discard the retired track when resuming an older save.
for(const player of game.players)restoreArtistInspiration(player);
E.upgradeFinance(game);
E.upgradeMarket(game);
E.upgradeProcurement(game);
upgradeEvents(game);
// Fill new options when resuming an earlier v0.36.0 test save.
game.config={...DEFAULTS,...game.config,inspectionFine:0,sundayStress:1};
// Recompute the schedule and archive bonuses after loading.
for(const p of E.playingPlayers(game)) E.syncSanity(game,p);
let pendingPlacement=null, autoResolving=false, refreshSelection=null;
let playerId=game.opportunity?.player??(game.phase==='planning'?E.activeBuyer(game):0), selected=null, selectedSlot=null, shelf=game.players[playerId].cards.length?'hand':'market', dialog=game.eventRevealPending?'event':game.opportunity?'opportunity':null, detail=null, detailOwned=false, detailUid=null, botTimer, autoPlanningPaused=game.players.some(p=>E.planningDone(game,p.id));
if(autoPlanningPaused)playerId=game.players.find(p=>E.planningDone(game,p.id)).id;
if(game.players[playerId].bot)playerId=game.players.find(p=>!p.bot)?.id??playerId;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const resourceNames={money:'资金',sanity:'排程余量',inspiration:'灵感'};
const colors=['#42786b','#aa7650','#7766a0','#667f9b'];
const phaseNames={planning:'日程阶段',resolving:'结算阶段',escape:'周末复盘',ended:'终局'};
const current=()=>game.players[playerId];
const editable=p=>!game.weekendReserve&&!game.marketRefresh&&!p.escaped&&game.phase==='planning'&&E.activeBuyer(game)===p.id&&!p.bot&&!E.planningDone(game,p.id);
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(game));}catch{}}
function clearToast(){clearTimeout(toast.timer);const t=document.querySelector('#toast');t.textContent='';t.classList.remove('visible');}
function toast(message){clearToast();const t=document.querySelector('#toast');t.textContent=message;t.classList.add('visible');toast.timer=setTimeout(clearToast,3500);}
function tokens(values={},sign='+'){return Object.entries(values).filter(([,n])=>n).map(([key,n])=>`<span class="effect-token ${key}" title="${resourceNames[key]} ${sign}${n}">${icon(key,14)}<b>${sign}${n}</b></span>`).join('');}
function skillSymbols(pattern){return [...pattern].map(r=>`<span class="skill-symbol family-${ROUTES[r].family}" title="${ROUTES[r].name}">${icon(ROUTES[r].icon,12)}</span>`).join('');}
function cardReference(d){
 if(d.splice)return detailText(d);
 const {purchase,play,settlement}=cardPhases(d),owned=detailOwned;
 const line=[settlement.sanity.min?'≥'+settlement.sanity.min:'',settlement.sanity.max<10?'≤'+settlement.sanity.max:''].filter(Boolean).join(' / ');
 const notes=resourceAdvice(game,current(),d,owned),money=n=>`${icon('money',16)} 资金 ${n}`;
 return `<div class="card-reference family-${familyOf(d)}"><div class="card-reference-art">${cardImage(d)?`<button class="art-preview" data-action="detail-art" aria-label="放大${esc(d.name)}卡面"><img class="card-reference-image" src="${cardImage(d)}" alt="${esc(d.name)}完整卡面"><small>点击放大卡面</small></button>`:`<button class="art-preview" data-action="detail-art" aria-label="放大${esc(d.name)}卡面">${face(d)}<small>点击放大卡面</small></button>`}</div><div class="card-phase-help"><p class="detail-level">${cardLevel(d.hours)} · ${d.hours}h · ${d.progressTarget?d.progressTarget+' 次完成':d.once?'一次完成':'每周执行'}</p><dl class="decision-facts"><dt>购买费用</dt><dd>${money(purchase.price.money)} ${skillSymbols(purchase.skills)}</dd><dt>打出影响</dt><dd>${icon('sanity',16)} 排程余量 ${play.sanity>0?'+':''}${play.sanity||0}${d.mechanic?.playFee?' · 资金 −'+d.mechanic.playFee:''}</dd><dt>每次执行费用</dt><dd>${money('−'+(d.cost?.money||0))}</dd><dt>维护费</dt><dd>${money('−'+(d.upkeep||0))}</dd><dt>固定收益</dt><dd>${icon('exit',16)} 活动营收 +${d.fixedProfit||0} · ${money('+'+Math.max(0,(d.gain.money||0)-(d.fixedProfit||0)))}<small>活动营收在活动执行时产生等额资金；工资和其他资金不计活动营收，但可积攒至现金逃离门槛。</small></dd><dt>结算排程余量</dt><dd>${line||'无限制'}</dd><dt>使用限制</dt><dd>${d.professional?'仅工作白天 · 免查岗':d.offHours?'仅非工作时间':'无时段限制'}</dd></dl><div class="detail-rules">${specialRules(d).map(t=>`<p>${esc(t.replaceAll('$','资金'))}</p>`).join('')}</div>${notes.length?`<aside class="resource-advice"><b>当前资源提醒</b>${notes.map(n=>`<p>${esc(n)}</p>`).join('')}<small>仅作提醒，仍可提前购买。</small></aside>`:''}</div></div>`;
}
function helpStart(){return `<div class="help-start"><section><h3>怎么赢</h3><p>星际信用与精神健康各从 3 分起步。每周三可交付一次组合，周末两轨各满 10 分可逃离。</p></section><section><h3>每周做什么</h3><p>周一、周二买牌；周三移动或撤回；周四、周五各安排一张。周末锁牌，再查岗和结算。</p></section><section><h3>当前能做什么</h3><p>${game.phase==='planning'?esc(E.planningLabel(game))+'：'+(game.day<2?'购买或跳过。':game.day===2?'调整已有日程，完成后确认。':'安排手牌，或跳过。'):game.phase==='resolving'?'日程已锁定，推进结算；需要选择时会停下。':game.phase==='escape'?'查看实际结算；符合条件可选择逃离，随后进入下一周。':'本局已结束，可查看结果或开始新游戏。'}</p></section></div>`;}

function cardTile(c,context,p){const d=getCard(c),where=context==='hand'?E.findPlacement(p,c.uid):null,can=editable(p),available=context==='market'?can&&!E.canBuy(game,p,d):can&&(!where||where.day>=game.day);
 return `<article class="game-card family-${familyOf(d)} ${selected===c.uid?'card-selected':''}" data-hours="${hours(d.size)}" style="--card-hours:${hours(d.size)}"><div class="card-paper">${face(d,false,c)}</div><div class="card-bottom"><button class="detail-button" data-action="detail" data-type="${d.id}" aria-label="${esc(d.name)}详情">${icon('info',15)}</button>${context==='market'?`<button data-action="buy" data-uid="${c.uid}" ${available?'':'disabled'} title="${esc(E.canBuy(game,p,d)||'购买：价格、技能已满足')}">购买</button>`:`<button data-action="select" data-uid="${c.uid}" ${available?'':'disabled'}>${selected===c.uid?'已选':where?'移动':'安排'}</button>${where?`<button data-action="unplace" data-uid="${c.uid}" ${can&&where.day>=game.day?'':'disabled'} title="免费撤回未过去的日程">${icon('undo',14)}</button>`:''}`}</div>${where?`<small class="card-location">${slotLabel(where)}</small>`:''}</article>`;
}
function slotTile(p,s){const initial=E.cardsInSlot(p,s),merged=s.period===0&&initial.some(c=>getCard(c).hours===8),list=merged?[...new Map([...initial,...E.cardsInSlot(p,{day:s.day,period:1})].map(c=>[c.uid,c])).values()]:initial,full=list.some(c=>hours(getCard(c).size)===8),h=full?8:E.slotHours(p,s),work=E.workType(p,s),past=game.phase==='planning'&&s.day<game.day,blocked=(full?E.coveredSlots(getCard(list.find(c=>getCard(c).hours===8)),s):[s]).some(t=>E.eventBlocksSlot(game,p,t)),caught=list.some(c=>!getCard(c).professional&&E.coveredSlots(getCard(c),s).some(t=>E.inspected(game,p,t)&&!E.protectedActivity(p,c,t))),allowed=selected&&editable(p)&&!E.canPlace(game,p,selected,s),chosen=selectedSlot&&slotKey(selectedSlot)===slotKey(s),isNight=s.period===2;
 return `<div class="slot-track ${isNight?'night-track':''} ${full?'full-day-track':''}" style="--slot-hours:${full?8:4}"><span class="slot-caption">${icon(isNight?'moon':'sun',12)} ${full?'上午—下午':['上午','下午','夜晚'][s.period]}<b>${h||0}/${full?8:4}h</b></span><div class="physical-well ${caught?'inspected':''} ${allowed?'placeable':''} ${chosen?'selected-slot':''} ${past?'past-slot':''} ${blocked?'blocked-slot':''}"><button class="slot v7-slot ${isNight?'night-slot':''}" data-action="slot" data-day="${s.day}" data-period="${s.period}" aria-label="${full?DAYS[s.day]+'全天':slotLabel(s)}${caught?'，查岗命中':''}${blocked?'，团建占用':''}" ${past?'disabled':''}>${list.length?'<div class="'+(full&&list.length===2?'full-parallel-stack':list.length===2&&list.some(c=>getCard(c).parallel)?'parallel-stack':'activity-stack')+'">'+[...list].sort((a,b)=>full?getCard(b).hours-getCard(a).hours:0).map(c=>face(getCard(c),true,c)).join('')+'</div>':`<div class="${isNight?'night-rest-content':work?'work-content':'free-content'}">${isNight&&p.inspirationSlots.includes(slotKey(s))?`<span class="inspiration-marker" aria-label="灵感指示物1" title="放牌清除此灵感；同流派邻接或周三兑换获得">${badge('inspiration',1,'此空置夜晚有1灵感')}</span>`:icon(isNight?'moon':work||'leaf',28)}<strong>${isNight?'休息':work==='meeting'?'开会':work?'坐班':'自由时光'}</strong><small>${isNight?'安排4h后排程余量 −'+game.config.nightStress4:work?'可直接安排摸鱼':'可安排一张活动'}</small></div>`}</button>${caught?`<span class="slot-badge danger">${icon('eye',12)} 查岗 · 结算暂停</span>`:blocked?'<span class="slot-badge danger">团建 · 本周暂停</span>':isNight&&h>2?`<span class="slot-badge danger">熬夜排程余量 −${E.nightStress(game,h)}</span>`:h&&work?`<span class="slot-badge">${list.every(c=>getCard(c).professional)?'履职 · 免查岗':'摸鱼 '+h+'h · '+(game.inspectionResolved?'未命中':'日期未知')}</span>`:''}</div></div>`;
}
function resources(p){const state=E.sanityState(game,p),impact=state.raw-state.baseline;return `<div class="resources">${[['money',p.money,'资金'],['sanity',p.sanity,'排程余量'],['lock',p.principal||0,'库存货品']].map(([k,n,label])=>`<div class="resource"><span class="resource-icon ${k}">${icon(k,22)}</span><div><span>${label}</span><strong>${n}</strong></div></div>`).join('')}</div><div class="sanity-track" aria-label="排程余量指标 ${p.sanity}，范围 0 到 10"><span>${icon('sanity',16)} 排程余量</span><div class="sanity-scale" style="--sanity-fill:${p.sanity*10}%">${Array.from({length:11},(_,n)=>`<span class="sanity-tick ${n===p.sanity?'current':''}" ${n===p.sanity?'aria-current="true"':''}>${n}</span>`).join('')}</div><small>≥ 门槛 · 处境决定状态</small></div><p class="sanity-explanation">起点 ${state.base} · 自主 +${state.freedom} · 日程排程余量 ${impact>=0?'+':'−'}${Math.abs(impact)} · 支持资金 −${state.upkeep}${p.escaped?'（获胜时记录，后续不结算）':game.phase==='planning'?'（随活动执行逐张付费）':''}</p>`;}
function board(p){const counts=E.skillCounts(p);return `<section class="calendar-panel"><div class="panel-heading"><div><span class="section-kicker">PERSONAL PLAYER BOARD</span><h2>${esc(p.name)}的工位之外</h2></div><span class="subtle">${p.escaped?`第 ${p.escapedWeek} 周获胜 · 已退出`:p.weekend?'永久双休':p.tempWeekend?'本周双休':'周一至周六工作'}</span></div>${resources(p)}<div class="calendar-scroll"><div class="calendar-grid">${DAYS.map((day,i)=>`<div class="day-lane ${!E.workType(p,{day:i,period:0})?'free-day':''} ${game.phase==='planning'&&i===game.day?'current-day':''}"><div class="day-heading"><span class="day-number">${i+1}</span><strong>${day}</strong>${game.phase==='planning'&&i<game.day?icon('lock',12):''}${i===6&&E.sundayStress(game,p)?`<span class="sunday-pressure" title="周日白天排满：排程余量 −1" aria-label="周日白天排满，排程余量减1">${icon('sanity',12)} −1</span>`:''}</div>${[0,1,2].map(period=>period===1&&E.cardsInSlot(p,{day:i,period:0}).some(c=>hours(getCard(c).size)===8)?'':slotTile(p,{day:i,period})).join('')}</div>`).join('')}</div></div><div class="calendar-footer">∥ 仅白天两张I级牌同槽 · 夜间单张4h排程余量 −${game.config.nightStress4} · 周日白天排满排程余量 −1 · II级牌独占全天 · ${badge('inspiration',E.inspirationCount(p),'空置夜晚灵感总数')}</div><section class="skill-tray">${Object.entries(ROUTES).filter(([r])=>r!=='S').map(([r,info])=>`<details class="skill-stack family-${info.family}"><summary>${icon(info.icon,20)} ${info.name} <b>${counts[r]}</b></summary>${p.skills.filter(c=>getCard(c).skill===r).map(c=>`<span class="skill-slip">${getCard(c).name}</span>`).join('')||'<small>完成一次性活动留下经历</small>'}</details>`).join('')}</section>${p.upgrades.length?`<div class="upgrades-tray">${p.upgrades.map(c=>`<button class="upgrade-plaque family-${familyOf(getCard(c))}" data-action="detail" data-type="${c.type}">${icon('achievement',20)}${getCard(c).name} · ${c.activeFrom>game.week?'下周生效':'已生效'}</button>`).join('')}</div>`:''}</section>`;}
function editor(p){if(pendingPlacement&&selected)return placementPanel(game,p,selected,pendingPlacement);if(!selectedSlot)return '';const s=selectedSlot,cards=E.cardsInSlot(p,s);return `<section class="slot-editor"><h3>${slotLabel(s)}</h3>${cards.map(c=>`<div class="edit-row"><button data-action="detail" data-type="${c.type}">${esc(getCard(c).name)}</button><button data-action="select" data-uid="${c.uid}" ${editable(p)&&game.day===2?'':'disabled'}>移动</button><button data-action="unplace" data-uid="${c.uid}" ${editable(p)&&[2,3,4].includes(game.day)?'':'disabled'}>撤回</button></div>`).join('')||'<p>从手牌选一张，再点此时段安排。</p>'}<small>周三调度已有日程；周四、周五各安排一张，可撤回旧牌腾位置。</small></section>`;}
function marketRefreshNotice(){return 'I级四流派各2张；II级混合展示4张。周一、周二每次购买一张，或刷新横向／纵向相邻两张I级牌、或一张II级牌。刷新占用当天行动；刷新的位置本周受保护，仍可购买。市场不按展示周数自动换牌。';}
function rememberedProtection(p){if(!p.lastProtectedSlot)return null;const [day,period]=p.lastProtectedSlot.split('-').map(Number);return E.workType(p,{day,period})?p.lastProtectedSlot:null;}
function protectionName(p){const c=E.cardsInSlot(p,p.protectedSlot).find(c=>getCard(c).hours===4&&!getCard(c).professional);return c?esc(getCard(c).name):'该格最先安排的I级非履职牌';}
function planningFinishControls(p){if(game.phase!=='planning'||p.bot||p.escaped)return '';return E.planningDone(game,p.id)?'<p>本周剩余行动自动跳过；周末锁牌仍由你选择。</p>'+(autoPlanningPaused?'<button data-action="resume-auto">继续自动跳过</button>':'')+'<button data-action="cancel-done">取消自动跳过</button>':editable(p)?'<button class="outline-button" data-action="finish-planning">跳过本周剩余行动</button>':'';}
function finishPlanningNotice(p){const pred=E.preview(game,p.id),unfunded=E.supportPlan(game,p).filter(x=>!x.active).length;return '<p>将跳过：'+remainingSteps(game.day).join('、')+'。</p><p>仅自动跳过你本周剩余的购买和安排机会，不替你买牌，周一默认保留市场。其他玩家仍正常行动。</p><p>当前试算：收入 '+pred.income+'、排程余量 '+pred.sanity+'。'+(pred.uncertain?'查岗日期或搜索结果尚未确定，试算不保证达标。':'')+'</p><p>未安排手牌 '+E.unplacedCards(p).length+' 张；当前失效的正排程余量影响 '+unfunded+' 项。'+(p.protectionFrom<=game.week&&!p.actedThisWeek&&!p.protectionChosen?'本周保护尚未选择，继续将放弃本次选择机会。':'')+'</p><p>期间可取消；自动流程在周末锁牌或结算前停止，锁牌、搜索、逃离和进入下周仍由你操作。刷新后暂停，需点击继续。</p><button class="primary-button" data-action="confirm-done">确认风险，本周剩余行动跳过</button>';}
function sidebar(p){
 const prediction=game.phase==='planning'&&!p.escaped?E.preview(game,p.id):null;
 const diceLogs=game.logs.filter(l=>l.week===game.week&&l.tone==='dice').slice(-5);
 return `<aside class="sidebar"><section class="phase-card"><span class="section-kicker">WEEK ${game.week}</span><h3>${phaseNames[game.phase]}</h3>${game.phase==='planning'?`<p><b>${DAYS[game.day]} · ${esc(game.players[E.activeBuyer(game)].name)}</b>行动</p><p>① 买一张牌<br>② 首次安排一张（移动、撤回免费）<br>③ 躺平：跳过行动</p><p>今日躺平 ${game.dayPasses||0}/${E.playingPlayers(game).length} 人；全员跳过进入下一阶段。</p><button class="primary-button" data-action="pass" ${editable(p)?'':'disabled'}>躺平 · 跳过行动</button>${planningFinishControls(p)}`:game.phase==='resolving'?`<p>日程已锁定 · 已结算 ${game.cursor}/${game.timeline.length} 时段</p>${game.opportunity?'<button class="primary-button" data-action="opportunity">处理寻找机会</button>':''}<button class="primary-button" data-action="step" ${game.opportunity?'disabled':''}>${game.inspectionResolved?'下一时段':'掷公共查岗骰'}</button><button class="outline-button" data-action="resolve" ${game.opportunity?'disabled':''}>结算至下一次选择</button>`:`<button class="primary-button" data-action="summary">查看结算</button>`}</section>
 <section class="phase-card"><h3>市场流动</h3><p>${marketRefreshNotice()}</p></section>
 <section class="inspection-card"><span class="section-kicker">公共事件 · ${game.inspectionResolved?'已揭晓':'日期隐藏'}</span><h3>${esc(game.inspection.name)}</h3><p>${esc(game.inspection.text)}</p>${game.inspectionResolved?`<div class="inspection-dice">${game.inspection.rolls.map(n=>`<span title="${DAYS[n-1]}">${'⚀⚁⚂⚃⚄⚅'[n-1]}<small>${DAYS[n-1]}</small></span>`).join('')||'本周无查岗'}</div>`:`<p class="dice-hidden">${'□ '.repeat(game.inspection.inspectionCount||0)}${game.inspection.inspectionCount?'排完后掷骰，全体共用':'本周无查岗'}</p>`}<small>抓包：暂停本周结算，不罚现金，排程余量影响保留。</small></section>
 <section class="escape-card"><h3>双轨逃离</h3><p>星际信用 ${trackScores(p).credit} · 精神健康 ${trackScores(p).health}</p><p>周末两轨各满 10 分可逃离。</p></section>
 ${p.protectionFrom<=game.week&&!p.escaped?`<section class="phase-card"><h3>弹性保护</h3>${p.protectionChosen?`本周保护：${slotLabel({day:Number(p.protectedSlot[0]),period:Number(p.protectedSlot[2])})} · ${protectionName(p)}`:!p.actedThisWeek?`<select id="protection-slot" aria-label="保护时段"><option value="" ${rememberedProtection(p)?'':'selected'} disabled>选择时段与目标牌</option>${DAYS.slice(0,6).flatMap((_,day)=>[0,1].filter(period=>E.workType(p,{day,period})).map(period=>`<option value="${day}-${period}" ${rememberedProtection(p)===`${day}-${period}`?'selected':''}>${slotLabel({day,period})} · ${esc(getCard(E.cardsInSlot(p,{day,period}).find(c=>getCard(c).hours===4&&!getCard(c).professional))?.name||'当前无I级非本职牌')}</option>`)).join('')}</select><button data-action="protect" ${editable(p)?'':'disabled'}>锁定保护（不耗行动）</button>`:'本周未指定保护'}<p>保护该格最先安排的一张I级牌；首次行动前选定。</p></section>`:''}
 ${diceLogs.length?`<section class="phase-card"><h3>最近骰子记录</h3>${diceLogs.map(l=>`<p>${esc(l.text)}</p>`).join('')}</section>`:''}${editor(p)}</aside>`;
}
function shelfPanel(p){return `<section class="shelf-panel" id="shelf"><div class="shelf-header"><div class="shelf-tabs">${[['hand','我的卡牌'],['market','公共市场'],['log','本周记录']].map(([id,name])=>`<button data-action="shelf" data-tab="${id}" class="${shelf===id?'active':''}">${name}</button>`).join('')}</div><span class="shelf-hint">${shelf==='market'?`I级牌 ×${MARKET_LIMITS[4]} · II级牌 ×${MARKET_LIMITS[8]} · 买后立即补位`:'图标说明见玩家帮助 · 悬停可查看含义'}</span></div>${shelf==='hand'?`<p class="hand-hint">选择卡牌，再点击绿色时段。手牌 ${E.unplacedCards(p).length} 张；已安排牌也显示在这里，便于移动。</p><div class="hand-grid">${p.cards.map(c=>cardTile(c,'hand',p)).join('')}</div>${p.completedActivities.length?`<section class="permanent-effects"><h3>永久效果</h3>${p.completedActivities.map(c=>`<button data-action="detail" data-type="${c.type}">${icon(getCard(c).icon,18)} ${getCard(c).name} · 已完成</button>`).join('')}</section>`:''}`:shelf==='market'?`<p class="hand-hint">${marketRefreshNotice()}</p><div class="market-groups">${Object.entries(MARKET_LIMITS).map(([h,n])=>`<section class="duration-market"><div class="market-label"><span>${cardLevel(h)}</span><small>${n} 展示位 · 牌堆 ${game.decks[h].length} · 弃牌 ${game.discard[h].length}</small></div><div class="market-grid">${game.market[h].map(c=>cardTile(c,'market',p)).join('')}</div></section>`).join('')}</div>`:`<div class="log-panel"><div class="log-list">${game.logs.filter(l=>l.week===game.week).slice().reverse().map(l=>`<div class="log-row"><span class="log-dot ${l.tone}"></span><strong>${l.player===null?'全体':esc(game.players[l.player].name)}</strong><p>${esc(l.text)}</p></div>`).join('')}</div><div class="notes-panel"><h3>测试笔记</h3><textarea id="notes" placeholder="记录卡手、策略与节奏…">${esc(game.notes||'')}</textarea><button data-action="export">导出整局记录</button></div></div>`}</section>`;}
function rules(){return rulesV31(game);}
function settings(){const fields={startMoney:'起始资金',startSanity:'起始排程余量',salary:'每周工资',nightStress4:'4h 熬夜排程余量扣减',seed:'随机种子'};return `<p>星际信用和精神健康各从 3 分开始。完成组合交付可永久推进轨道，5、7、9 分开启更高档奖励。</p><form id="settings-form"><div class="setup-row"><label>人数<select name="playerCount">${[2,3,4].map(n=>`<option ${n===game.config.playerCount?'selected':''}>${n}</option>`).join('')}</select></label><label>方式<select name="mode"><option value="bots" ${game.config.mode==='bots'?'selected':''}>你 + 自动玩家</option><option value="hotseat" ${game.config.mode==='hotseat'?'selected':''}>同机轮流</option></select></label></div><p>开局无活动手牌；从公共市场购买，再花行动安排。</p><div class="settings-grid">${Object.entries(fields).map(([key,name])=>`<label>${name}<input type="number" name="${key}" min="${key==='escapeIncome'?1:0}" max="${['startSanity','escapeIncome','escapeSanity'].includes(key)?10:4294967295}" step="1" required value="${game.config[key]}"></label>`).join('')}</div><button class="primary-button" type="submit">开始新游戏</button></form>`;}
function weeklyBill(p){
 const b=p.settlement;if(!b)return '';
 const forecast=game.uiForecast?.week===game.week&&game.uiForecast.players.find(q=>q.id===p.id);
 const logs=game.logs.filter(l=>l.week===game.week&&(l.player===p.id||l.player===null)&&['warning','danger','caught'].includes(l.tone));
 return `<div class="weekly-bill">${forecast?`<p>结算前试算：活动营收 ${forecast.low===forecast.high?forecast.high:forecast.low+'–'+forecast.high} · 排程余量 ${forecast.sanity}（未计随机查岗和事件）</p><p>实际：活动营收 ${b.sideIncome} · 排程余量 ${p.sanity}</p>`:''}<p>${icon('exit',16)} 本周活动营收 <b>${b.sideIncome}</b> · 活动资金 ${b.activityMoney??b.total-b.salary-b.eventMoney} 已到账 · 工资 ${b.salary}${p.salaryAdvance?'（另已预领 '+p.salaryAdvance+'）':''} · 信用分红 ${b.dividend||0} · 事件 ${b.eventMoney}</p><strong>${icon('money',16)} 本周累计收入 ${b.total} 资金</strong><small>活动资金已逐张结清，周末发放工资、信用分红与未发事件资金；双轨各满 10 分可逃离。</small><details><summary>收入明细与变化原因</summary>${p.weeklyEarnings.filter(x=>x.money||x.profit).map(x=>`<p><button data-action="detail" data-type="${x.type}">${esc(getCard(x.type).name)}</button>：资金 +${x.money}${x.profit?`（其中活动营收 ${x.profit}）`:''}</p>`).join('')||'<p>本周无活动资金收入。</p>'}${logs.map(l=>`<p>${esc(l.text)} ${SPLICE_CARDS.filter(d=>l.text.includes(d.name)).map(d=>`<button data-action="detail" data-type="${d.id}">查看${esc(d.name)}</button>`).join('')}</p>`).join('')}</details></div>`;
}

function summary(){return `${game.players.filter(p=>p.escaped||game.escapeDecisions?.[p.id]).map(p=>escapeRecap(game,p)).join('')}<div class="summary-dice"><strong>本周查岗骰：</strong>${game.inspection.rolls.map(n=>'⚀⚁⚂⚃⚄⚅'[n-1]+' '+DAYS[n-1]).join(' / ')||'无查岗'}<p>固定收入、维护与查岗损失见周结总账；刷新可继续本局。</p></div>${game.players.map(p=>`<section class="summary-player"><h3>${esc(p.name)} · ${p.escaped?`第 ${p.escapedWeek} 周获胜 · 已退出`:game.phase==='ended'?'究极牛马':`活动营收 ${p.income}`}</h3>${weeklyBill(p)}<p>星际信用 ${trackScores(p).credit} · 精神健康 ${trackScores(p).health} · 技能 ${Object.entries(E.skillCounts(p)).map(([r,n])=>schools[r]+' '+n).join(' ')}</p>${p.drafts.map(d=>`<p>「${esc(d.source)}」的候选 · 选择 1 张</p><div class="draft-options">${d.options.map(c=>`<article class="draft-card family-${familyOf(getCard(c))}">${face(getCard(c))}<button class="primary-button" data-action="draft" data-id="${p.id}" data-draft="${d.id}" data-uid="${c.uid}" ${p.bot?'disabled':''}>保留</button></article>`).join('')}</div>`).join('')}${game.phase==='escape'&&!p.escaped&&!Object.hasOwn(game.escapeDecisions,p.id)&&!p.bot?`<div class="split-buttons"><button class="primary-button" data-action="escape" data-id="${p.id}">逃离工位</button><button class="outline-button" data-action="stay" data-id="${p.id}">本周留下</button></div>`:''}${game.escapeDecisions[p.id]?'已选择逃离':''}</section>`).join('')}${game.phase==='escape'?`<button class="primary-button" data-action="next-week" ${E.playingPlayers(game).some(p=>p.drafts.length||!Object.hasOwn(game.escapeDecisions,p.id))?'disabled':''}>${game.players.filter(p=>p.escaped||game.escapeDecisions[p.id]).length>=game.players.length-1?'结束本局':'进入下一周，公开新事件'}</button>`:'<p>逃离者获胜；没有额外终轮。周末两轨各满 10 分即可逃离。</p><button class="primary-button" data-action="settings">再玩一局</button>'}`;}
function scheduleCardActions(){
 const p=current(),c=detailUid&&E.cardAt(p,detailUid),slot=c&&E.findPlacement(p,c.uid);
 if(!slot)return '';
 const can=editable(p);
 return `<div class="card-detail-actions"><p>${esc(slotLabel(slot))} · 点击移动后，在日程中选择新位置。</p><div><button data-action="select" data-uid="${c.uid}" ${can&&game.day===2?'':'disabled'}>移动这张牌</button><button data-action="unplace" data-uid="${c.uid}" ${can&&[2,3,4].includes(game.day)?'':'disabled'}>撤回手牌</button>${can&&game.day===2&&p.tokens.W&&!c.brace&&slot.period<2?'<button data-action="install" data-kind="W" data-uid="'+c.uid+'">装支护</button>':''}${can&&game.day===2&&p.tokens.B&&!c.weld&&getCard(c).hours===4?'<button data-action="install" data-kind="B" data-uid="'+c.uid+'">装焊件</button>':''}${c.uiTargetChoice?`<button data-action="forget-target" data-uid="${c.uid}">取消沿用目标，下次询问</button>`:''}</div>${!can||game.day!==2?'<small>周三可移动；周三至周五可撤回，均须轮到你。</small>':''}</div>`;
}
function exchangeForm(p){
 const cards=p.cards.map(c=>{
  const s=E.findPlacement(p,c.uid);
  return '<label><input type="checkbox" name="exchange-card" value="'+esc(c.uid)+'"> '+esc(getCard(c).name)+' · '+(s?slotLabel(s):'手牌')+'</label>';
 }).join('');
 return '<div class="marker-form" id="exchange-form">'+cards+
  '<label>指示物 <select id="exchange-kind"><option value="inspiration">灵感</option><option value="auto">焊件</option><option value="principal">货箱</option><option value="duty">支护</option></select></label>'+
  '<label>放置位置 <select id="exchange-target"></select></label><button data-action="exchange-confirm" disabled>确认兑换</button></div>';
}
function updateExchangeForm(){
 const form=document.getElementById('exchange-form');if(!form)return;
 const p=current(),checks=[...form.querySelectorAll('[name="exchange-card"]')],uids=checks.filter(el=>el.checked).map(el=>el.value);
 for(const el of checks)el.disabled=!el.checked&&uids.length>=2;
 const remaining={...p,cards:p.cards.filter(c=>!uids.includes(c.uid)),schedule:uids.reduce((schedule,uid)=>E.without(schedule,uid),p.schedule)};
 const kind=form.querySelector('#exchange-kind').value,dest=form.querySelector('#exchange-target');
 dest.replaceChildren(...E.markerDestinations(remaining,kind).map(key=>{
  const c=remaining.cards.find(c=>c.uid===key),s=c&&E.findPlacement(remaining,key);
  const label=c?getCard(c).name+' · '+slotLabel(s):key==='reserve'?'库存':slotLabel({day:Number(key[0]),period:2});
  return new Option(label,key);
 }));
 form.querySelector('[data-action="exchange-confirm"]').disabled=uids.length!==2||!dest.options.length;
}
app.addEventListener('change',event=>{if(event.target.matches('[name="exchange-card"],#exchange-kind'))updateExchangeForm();});
function modal(){if(dialog==='event')return eventReveal(game,current());let content,title;if(dialog==='exchange'){title='弃两张换指示物';content=exchangeForm(current());}else if(dialog==='finish-planning'){title='跳过本周剩余行动';content=finishPlanningNotice(current());}else if(dialog==='opportunity'){title='寻找机会';content=opportunityPanel(game);}else if(dialog==='detail'){const d=getCard(detail);title=d.name;content=cardReference(d)+scheduleCardActions();}else if(dialog==='art'){title=getCard(detail).name;content=cardImage(getCard(detail))?`<img class="full-card-art" src="${cardImage(getCard(detail))}" alt="${esc(title)}">`:`<div class="full-generated-art">${face(getCard(detail))}</div>`;}else if(dialog==='rules'){title='拼接试玩版 · 规则';content=spliceHelp;}else if(dialog==='settings'){title='开始新游戏';content=settings();}else if(dialog==='catalogue'){title='公开卡牌图鉴';content=`<p>只展示牌的定义，不展示暗牌顺序。I级牌占用4h，II级牌占用8h；技能要求另见卡牌。</p><div class="catalogue-v7">${SPLICE_CARDS.map(d=>`<button class="family-${familyOf(d)}" data-action="detail" data-type="${d.id}">${icon(d.icon,18)}<b>${d.name}</b><span>${cardLevel(hours(d.size))} · ${d.price.money}元 ${d.skillCount?'需归档×'+d.skillCount:d.progressTarget?'归档×'+d.progressTarget:''}</span></button>`).join('')}</div>`;}else{title=game.phase==='ended'?'工位之外 · 最终结果':`第 ${game.week} 周结算`;content=summary();}return `<div class="dialog-backdrop"><section class="dialog-panel ${dialog==='catalogue'?'catalogue-dialog':''} ${dialog==='rules'?'help-dialog':''} ${dialog==='detail'?'card-detail-dialog':''}" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1"><button class="dialog-close icon-button" data-action="close" aria-label="关闭">${icon('x',20)}</button><h2 id="dialog-title">${title}</h2>${game.opportunity&&dialog!=='opportunity'?'<button class="outline-button" data-action="opportunity">返回寻找机会</button>':''}${content}</section></div>`;}
function render(){
 const scroll=document.querySelector('.calendar-scroll')?.scrollLeft||0;
 const marketScroll=document.querySelector('.route-market-scroll')?.scrollLeft||0;
 const overlay=dialog&&!['summary','opportunity'].includes(dialog);
 app.innerHTML=minimalPage({game,playerId,selected,editable,summary,opportunity:opportunityPanel,finishControls:planningFinishControls,editor,marketNotice:marketRefreshNotice,autoResolving,refreshSelection})+(overlay?modal():'');
 mountTabletop(game,current(),selected);
 mountResolutionLayout(game);
 if(dialog==='exchange')updateExchangeForm();
 if(dialog==='detail'&&detailUid)document.querySelector('[data-card-uid="'+detailUid+'"]')?.classList.add('inspected');
 const calendar=document.querySelector('.calendar-scroll');if(calendar)calendar.scrollLeft=scroll;
 const market=document.querySelector('.route-market-scroll');if(market)market.scrollLeft=marketScroll;
 if(overlay)document.querySelector('.dialog-close')?.focus({preventScroll:true});
}
function act(fn){try{fn();refreshSelection=null;clearToast();selected=null;selectedSlot=null;pendingPlacement=null;if(game.phase==='planning'&&!game.players[E.activeBuyer(game)].bot)playerId=E.activeBuyer(game);if(['escape','ended'].includes(game.phase))dialog='summary';if(game.opportunity){dialog=game.eventRevealPending?'event':'opportunity';if(!game.players[game.opportunity.player].bot)playerId=game.opportunity.player;}else if(dialog==='opportunity')dialog=null;if(game.phase!=='resolving')autoResolving=false;save();render();if(game.opportunity&&!game.players[game.opportunity.player].bot)document.querySelector('.inline-resolution')?.scrollIntoView({block:'nearest'});if(game.marketRefresh&&!game.players[game.marketRefresh.player].bot)document.querySelector('.market-refresh-choice')?.scrollIntoView({block:'nearest'});runBots();}catch(error){autoResolving=false;clearTimeout(botTimer);render();toast(error.message);}}
function runBots(){
 clearTimeout(botTimer);
 if(dialog&&!['summary','opportunity'].includes(dialog)||game.phase==='planning'&&autoPlanningPaused)return;
 if(game.phase==='planning'&&game.opportunity){if(game.players[game.opportunity.player].bot)botTimer=setTimeout(()=>act(()=>E.botOpportunity(game)),420);return;}
 const next=nextResolutionAction(game,autoResolving);
 const repeat=autoResolving&&game.opportunity&&!game.players[game.opportunity.player].bot?repeatedTarget(game):null;
 if(repeat){botTimer=setTimeout(()=>act(()=>{const choice=repeatedTarget(game);if(choice)E.chooseActivity(game,game.opportunity.player,choice);}),650);return;}
 if(next){botTimer=setTimeout(()=>act(()=>next==='bot'?E.botOpportunity(game):E.step(game)),180);return;}
 if(game.phase==='planning'&&!game.weekendReserve&&E.planningDone(game,E.activeBuyer(game))&&!game.players[E.activeBuyer(game)].bot)botTimer=setTimeout(()=>act(()=>E.autoPassPlanning(game)),420);
 else if(game.phase==='planning'&&game.players[E.activeBuyer(game)].bot)botTimer=setTimeout(()=>act(()=>E.botAct(game)),420);
 else if(game.phase==='escape'&&E.playingPlayers(game).some(p=>p.bot&&(p.drafts.length||!Object.hasOwn(game.escapeDecisions,p.id))))botTimer=setTimeout(()=>act(()=>{for(const p of E.playingPlayers(game).filter(p=>p.bot)){E.botDraft(game,p.id);if(!Object.hasOwn(game.escapeDecisions,p.id))E.chooseEscape(game,p.id);}}),250);
}

function dismissDialog(){if(dialog==='event'){game.eventRevealPending=false;save();}dialog=game.opportunity?'opportunity':null;if(game.opportunity&&!game.players[game.opportunity.player].bot)playerId=game.opportunity.player;}
function exportGame(){const url=URL.createObjectURL(new Blob([JSON.stringify({appVersion:'0.37.0',rulesVersion:'splice-v1',exportedAt:new Date().toISOString(),game},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`逃离工位-拼接版-第${game.week}周.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
app.addEventListener('click',event=>{const t=event.target.closest('[data-action]');if(!t||t.disabled)return;const a=t.dataset.action,p=current();
 if(['settings','rules','catalogue','summary','opportunity','event'].includes(a)){dialog=a;clearTimeout(botTimer);render();return;}
 if(a==='close'){dismissDialog();render();runBots();return;}if(a==='detail'){detailUid=t.closest?.('[data-card-uid]')?.dataset.cardUid||null;detailOwned=t.closest?.('[data-owned]')?.dataset.owned==='true'||!!t.closest?.('[data-card-uid]');detail=t.dataset.type;dialog='detail';clearTimeout(botTimer);render();return;}if(a==='detail-art'){dialog='art';render();return;}if(a==='export'){exportGame();return;}
 if(a==='player'){refreshSelection=null;playerId=Number(t.dataset.id);selected=null;selectedSlot=null;render();return;}
 if(a==='shelf'){shelf=t.dataset.tab;render();document.querySelector('#shelf').scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(a==='opp-event'){act(()=>E.chooseActivity(game,game.opportunity.player,Number(t.dataset.index)));return;}
 if(a==='opp-week-event'){act(()=>E.chooseActivity(game,game.opportunity.player,t.dataset.value??null));return;}
 if(a==='opp-duty'){act(()=>E.chooseActivity(game,game.opportunity.player,t.dataset.uid??null));return;}
 if(a==='deliver'){const key=document.getElementById('delivery-choice')?.value;act(()=>E.deliver(game,p.id,key));return;}
 if(a==='install'){act(()=>{E.installMarker(game,p.id,t.dataset.uid,t.dataset.kind);dialog=null;});return;}
 if(a==='exchange'){if(!editable(p)||game.day!==2)return;dialog='exchange';render();return;}
 if(a==='exchange-confirm'){
  const uids=[...app.querySelectorAll('[name="exchange-card"]:checked')].map(el=>el.value);
  act(()=>{E.exchangeCards(game,p.id,uids,document.getElementById('exchange-kind').value,document.getElementById('exchange-target').value);dialog=null;});
  return;
 }
 if(a==='refresh-start'){if(!editable(p)||game.day>1)return;refreshSelection=[];render();focusTable('market');return;}
 if(a==='refresh-cancel'){refreshSelection=null;render();return;}
 if(a==='refresh-pick'){
  if(refreshSelection===null||!editable(p)||game.day>1)return;
  const c=Object.values(game.market).flat().find(c=>c.uid===t.dataset.uid);if(!c||E.marketCardProtected(game,c))return;
  if(refreshSelection.includes(c.uid))refreshSelection=refreshSelection.filter(uid=>uid!==c.uid);
  else if(getCard(c).hours===8)refreshSelection=[c.uid];
  else {const first=game.market[4].find(x=>x.uid===refreshSelection[0]);refreshSelection=first&&E.adjacentMarketCards(first,c)?[first.uid,c.uid]:[c.uid];}
  render();return;
 }
 if(a==='refresh-confirm'){act(()=>E.refreshMarket(game,p.id,refreshSelection));return;}
 if(a==='market-row'||a==='market-card'||a==='market-keep'){act(()=>E.chooseMarketRefresh(game,p.id,a==='market-keep'?null:a==='market-card'?3:Number(t.dataset.row),a==='market-card'?t.dataset.route:null));return;}
 if(a==='reserve'||a==='reserve-skip'){act(()=>E.chooseReserve(game,p.id,a==='reserve'?t.dataset.uid:null));return;}
 if(a==='forget-target'){const c=E.cardAt(p,t.dataset.uid);if(c)delete c.uiTargetChoice;save();render();return;}
 if(a==='select'){dialog=null;pendingPlacement=null;selected=selected===t.dataset.uid?null:t.dataset.uid;selectedSlot=null;render();if(selected){focusTable('board');document.querySelector('.calendar-panel')?.focus?.({preventScroll:true});}return;}
 if(a==='cancel'){selected=null;pendingPlacement=null;render();return;}
 if(a==='slot'){const s={day:Number(t.dataset.day),period:Number(t.dataset.period)};if(selected){const uid=selected,o=playOptions(p,E.cardAt(p,uid),game);if(o.spend||o.resources||o.capital||o.artist||o.salaryTransfer||(!E.findPlacement(p,uid)&&p.auto>0)){pendingPlacement=s;render();document.querySelector('.marker-form')?.scrollIntoView({block:'nearest'});}else act(()=>E.place(game,p.id,uid,s));}else{selectedSlot=s;render();}return;}
 if(a==='place-marker'){act(()=>E.place(game,p.id,selected,pendingPlacement,placementValue(p)));return;}
 if(a==='finish-planning'){if(!editable(p))return;clearTimeout(botTimer);dialog='finish-planning';render();return;}if(a==='confirm-done'){act(()=>{E.setPlanningDone(game,p.id,true);autoPlanningPaused=false;dialog=null;});return;}if(a==='cancel-done'){act(()=>{E.setPlanningDone(game,p.id,false);autoPlanningPaused=false;});return;}if(a==='resume-auto'){autoPlanningPaused=false;render();runBots();return;}if(a==='protect'){const value=document.querySelector('#protection-slot').value;if(!value){toast('请先选择时段与目标牌。');return;}const [day,period]=value.split('-').map(Number);act(()=>E.setProtection(game,p.id,{day,period}));return;}if(a==='buy'){act(()=>E.buy(game,p.id,t.dataset.uid));return;}if(a==='pass'){act(()=>E.pass(game,p.id));return;}if(a==='unplace'){act(()=>{E.unplace(game,p.id,t.dataset.uid);dialog=null;});return;}
 if(a.startsWith('opp-')){act(()=>{
  const id=game.opportunity?.player;if(id===undefined||game.players[id].bot)throw Error('请等待自己的找牌选择。');
  if(a==='opp-marker'){
   const value=markerValue(game),context=targetContext(game),remember=!!document.querySelector('#remember-target')?.checked;
   const previous=context?.c.uiTargetChoice;
   rememberTarget(game,value,remember);
   try{E.chooseActivity(game,id,value);}catch(error){if(context)context.c.uiTargetChoice=previous;throw error;}
  }
  else if(a==='opp-inspire')E.chooseActivity(game,id,Array.from({length:game.opportunity.count},(_,i)=>document.querySelector('#inspire-'+i).value));
  else if(a==='opp-token')E.chooseActivity(game,id,t.dataset.key);
  else if(a==='opp-discard')E.chooseActivity(game,id,t.dataset.uid);
  else if(a==='opp-activity-skip')E.chooseActivity(game,id);
  else if(a==='opp-hire')E.chooseHire(game,id,t.dataset.uid);
  else if(a==='opp-hire-skip')E.chooseHire(game,id);
  else if(a==='opp-lane')E.chooseOpportunityLane(game,id,Number(t.dataset.lane));
  else if(a==='opp-buy')E.chooseOpportunity(game,id,t.dataset.uid);
  else if(a==='opp-skip')E.chooseOpportunity(game,id);
 });return;}
 if(a==='pause-resolution'){autoResolving=false;clearTimeout(botTimer);render();return;}if(a==='step'){autoResolving=false;captureForecast(game);act(()=>E.step(game));return;}if(a==='resolve'){captureForecast(game);autoResolving=true;render();runBots();return;}if(a==='draft'){act(()=>E.chooseAdvanced(game,Number(t.dataset.id),t.dataset.draft,t.dataset.uid));return;}
 if(a==='escape'||a==='stay'){act(()=>E.chooseEscape(game,Number(t.dataset.id),a==='escape'));return;}if(a==='next-week'){act(()=>{E.closeWeek(game);game.eventRevealPending=game.phase!=='ended';dialog=game.phase==='ended'?'summary':'event';});return;}
});
app.addEventListener('submit',event=>{if(event.target.id!=='settings-form')return;event.preventDefault();const data=Object.fromEntries(new FormData(event.target));for(const key of Object.keys(data))if(key!=='mode')data[key]=Number(data[key]);clearTimeout(botTimer);game=E.createGame({...data,edition:'splice'});autoResolving=false;autoPlanningPaused=false;clearToast();playerId=0;selected=null;selectedSlot=null;game.eventRevealPending=true;dialog='event';shelf='market';save();render();runBots();});
app.addEventListener('input',event=>{if(event.target.id==='notes'){game.notes=event.target.value;save();}});
// Trap keyboard focus inside open dialogs; Escape resumes any paused bot turn.
app.addEventListener('keydown',event=>{if(event.key==='Tab'&&document.querySelector('.dialog-panel')){const items=[...document.querySelectorAll('.dialog-panel button:not(:disabled),.dialog-panel input,.dialog-panel select')];const first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){dismissDialog();selected=null;selectedSlot=null;render();runBots();}});
function previewRelation(event){
 const target=event.target.closest?.('.slot-target');if(!selected||!target)return;
 const relation=placementRelation(current(),selected,{day:Number(target.dataset.day),period:Number(target.dataset.period)});
 const hint=document.querySelector('.relation-hint');if(hint)hint.textContent=relation?.text||'';
 for(const el of document.querySelectorAll('[data-card-uid]'))el.classList.toggle('relation-target',!!relation?.targets.includes(el.dataset.cardUid));
}
app.addEventListener('mouseover',previewRelation);
app.addEventListener('focusin',previewRelation);
if(game.eventRevealPending)save();
render();runBots();
