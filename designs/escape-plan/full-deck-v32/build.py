from pathlib import Path
import json, hashlib, html, sys
from PIL import Image
P=Path(__file__).resolve().parent
ROOT=P.parents[2]
source=((P/'cardpool-snapshot.json') if '--snapshot' in sys.argv else (ROOT/'data/cardpool-v31.json')).read_bytes()
data=json.loads(source)
(P/'cardpool-snapshot.json').write_bytes(source)
for folder in ['assets','cards','icons']: (P/folder).mkdir(exist_ok=True)
names={'A':'创意','B':'技术','C':'商业','W':'履职','E':'事件'}
colors={'A':'#bc513e','B':'#207768','C':'#ab6a15','W':'#fffdf7','E':'#584a63'}
paths={
'A':'<path d="M11 23v-3a9 9 0 1 1 10 0v3M11 24h10M13 28h6"/>',
'B':'<rect x="8" y="8" width="16" height="16" rx="1"/><path d="M12 3v5m8-5v5M12 24v5m8-5v5M3 12h5m-5 8h5m16-8h5m-5 8h5"/>',
'C':'<path d="M6 11h20l2 17H4zM11 11V8a5 5 0 0 1 10 0v3"/>',
'W':'<rect x="5" y="7" width="22" height="22" rx="2"/><path d="M12 7V3h8v4M10 25v-2a6 6 0 0 1 12 0v2"/><circle cx="16" cy="15" r="3"/>',
'coin':'<circle cx="16" cy="16" r="12" fill="#e9b94f"/><path d="M11 16h10"/>',
'income':'<path d="M8 5h21v17M5 8h21v17"/><rect x="2" y="11" width="21" height="17" rx="1" fill="#e9b94f"/><circle cx="12.5" cy="19.5" r="4"/>',
'heart':'<path d="M16 28 4 16C-3 6 9-1 16 8 23-1 35 6 28 16Z"/>',
'eye':'<path d="M2 16Q16-3 30 16Q16 35 2 16Z"/><circle cx="16" cy="16" r="4"/>',
'card1':'<rect x="6" y="3" width="20" height="26" rx="1"/><path d="M16 10v12"/>',
'card2':'<rect x="6" y="3" width="20" height="26" rx="1"/><path d="M12 10v12m8-12v12"/>',
'shield':'<path d="M16 2 29 7v12q-2 7-13 12Q5 26 3 19V7Z"/><circle cx="16" cy="14" r="5"/><path d="M16 5v3m0 12v3M7 14h3m12 0h3M10 8l2 2m8 8 2 2M22 8l-2 2m-8 8-2 2"/>',
'off':'<rect x="5" y="8" width="22" height="21" rx="2"/><path d="M10 4v7m12-7v7M5 15h22M11 21l4 4 7-7"/>',
'dice':'<rect x="4" y="4" width="24" height="24" rx="3"/><circle cx="10" cy="10" r="1" fill="currentColor"/><circle cx="22" cy="10" r="1" fill="currentColor"/><circle cx="16" cy="16" r="1" fill="currentColor"/><circle cx="10" cy="22" r="1" fill="currentColor"/><circle cx="22" cy="22" r="1" fill="currentColor"/>',
'E':'<path d="M5 5h22v22H5zM10 11h12m-12 5h12m-12 5h7"/>',
}
labels={**names,'coin':'资金','income':'副业收入','heart':'理智','eye':'观看','card1':'一级牌','card2':'二级牌','shield':'仅工作白天，免查岗','off':'仅非上班时间','dice':'六面骰','inspiration':'灵感指示物','auto':'自动指示物','principal':'货品指示物','duty':'履职指示物'}
for k,col in [('inspiration','#cf5945'),('auto','#237c6b'),('principal','#b87822'),('duty','#fffdf7')]:
    paths[k]=f'<rect x="5" y="5" width="22" height="22" fill="{col}" stroke="{col if k!="duty" else "#8a8a7d"}" stroke-width="1.3"/>'
svgs={}
for k,p in paths.items():
    svgs[k]=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="{labels[k]}">{p}</svg>'
    (P/'icons'/f'{k}.svg').write_text(svgs[k],encoding='utf8')
def ic(k):return f'<span class="icon" title="{labels[k]}">{svgs[k]}</span>'
def amt(k,n):return f'<span class="amount">{ic(k)}{n}</span>'
M=lambda n:amt('coin',n)
I=lambda n:amt('income',n)
T=lambda k,n=1:amt(k,'×'+str(n))
H=ic('heart')
def rules(c):
    m=c.get('mechanic',{}); rows=[]; play=[]; execute=[]; end=[]; focus=[]
    if m.get('playFee'):play.append('支付'+M(m['playFee']))
    if m.get('playSpend'):play.append('消耗'+T(m['playSpend']))
    if m.get('capital'):play.append(f'装入至多{T("principal",m["capital"])}，不足每件付{M(3)}')
    if m.get('artist')=='onePerNight':play.append(f'从自己每个有{ic("inspiration")}的空夜各移1枚到本牌；撤回时移除')
    elif m.get('artist')=='all':play.append(f'将自己空夜上的全部{ic("inspiration")}移到本牌；撤回时移除')
    elif m.get('artist'):play.append(f'转入至多{T("inspiration",m["artist"])}；撤回时移除')
    if m.get('salaryTransfer'):play.append(f'从工资区转入至多{T("duty",m["salaryTransfer"])}；撤回时返还')
    if c.get('minSanity'):rows.append(('condition',f'{H}≥{c["minSanity"]}才能执行。'))
    if c.get('maxSanity',10)<10:rows.append(('condition',f'{H}≤{c["maxSanity"]}才能生效。'))
    if play:rows.append(('', '打出时：'+'；'.join(play)+'。'))
    if c.get('upkeep'):rows.append(('', '维持时：支付'+M(c['upkeep'])+'。'))
    if m.get('leftAuto'):execute.append('左邻须有'+ic('auto'))
    if c.get('cost',{}).get('money'):execute.append('支付'+M(c['cost']['money']))
    if m.get('spend'):execute.append('消耗'+T(m['spend']))
    gain=c.get('gain',{})
    gains=[I(gain['profit'])] if gain.get('profit') else []
    cash=gain.get('cash',0)+gain.get('salary',0)
    if cash:gains.append(M(cash))
    if gains:execute.append('获得'+'＋'.join(gains))
    if m.get('generate'):execute.append(f'在空夜放{T("inspiration",m["generate"])}，可叠加')
    if m.get('wholeNight'):execute.append(f'消耗一个夜晚的全部{ic("inspiration")}，每枚换{M(m["wholeNight"])}')
    if m.get('convert'):execute.append(f'可消耗任意枚{ic("inspiration")}，每枚换{M(m["convert"])}')
    for key,token in [('capital','principal'),('artist','inspiration'),('salaryTransfer','duty')]:
        if m.get(key):execute.append(f'本牌每枚{ic(token)}'+'计入牌面副业'+I(1))
    if m.get('agent'):execute.append(f'日程中每张有{ic("auto")}的牌额外{I(1)}，至多{I(m["agent"])}')
    if m.get('rightAuto'):execute.append(f'选右邻一张没有{ic("auto")}的牌，放{T("auto")}')
    if m.get('belowBonus'):execute.append(f'选下邻一张有{ic("income")}的牌，本周成功执行时{I("+"+str(m["belowBonus"]))}')
    if m.get('autoProfit'):execute.append(f'本牌有{ic("auto")}'+('且装满槽位' if m.get('autoRequiresFull') else '')+'：额外'+I(m['autoProfit']))
    if m.get('optionalInspirationProfit'):execute.append(f'可消耗空夜{T("inspiration")}，本次牌面副业{I("+"+str(m["optionalInspirationProfit"]))}')
    if m.get('optionalInspirationCash'):execute.append(f'可额外消耗{T("inspiration")}，获得{M(m["optionalInspirationCash"])}')
    if m.get('encore'):execute.append(f'可将一个空夜已有的{ic("inspiration")}翻倍，最多添{T("inspiration",m["encore"])}')
    if m.get('fullSale'):execute.append(f'满架可卖架上{T("principal")}得{M(m["fullSale"])}')
    if m.get('autoRestock'):execute.insert(0,f'有{ic("auto")}时先免费补{T("principal")}到空架位')
    if m.get('relayBelow'):execute.append(f'给下邻无{ic("auto")}的牌放{T("auto")}')
    if m.get('duty'):execute.append('获得'+T('duty',m['duty']))
    if m.get('projectDuty'):execute.append(f'本牌放{T("duty")}，仅记次数，不可转移')
    if m.get('sellCourse'):execute.append(f'每张已归档牌获得{M(m["sellCourse"])}')
    if m.get('salaryDice'):execute.append(f'掷{ic("dice")}：获得当前工资；4–6点再加{M(2)}')
    if c.get('maturation'):
        q=c['maturation'];execute.append(f'前{q["steps"]}次获得{I(q["initial"])}，之后{I(q["mature"])}；撤回保留进度')
    if c.get('dice'):
        d=c['dice'];f=d['faces'];execute.append(f'掷{ic("dice")}：1–3点{M(f[0])}，4–6点{M(f[3])}')
    if m.get('trade'):
        t=m['trade'];action={'buy':'买入','sell':'卖出','either':'买入或卖出'}[t['mode']]
        rate=M(t['price'])
        execute.append(f'每件{rate}，可{action}至多{T("principal",t["limit"])}')
        if m.get('advanceCash'):execute.append('本次所得可立即用于买入')
    if c.get('opportunity'):
        o=c['opportunity']
        view='<span class="amount">'+ic('eye')+' '+amt('card1' if o['lane']==4 else 'card2','×'+str(o['count']))+'</span>' if o.get('lane') else '任选'+ic('card1')+'/'+ic('card2')+'牌堆，'+ic('eye')+str(o['count'])+'张'
        execute.append(view+'，'+('免费取' if o.get('free') else '原价买')+'至多1张')
    if m.get('hire'):
        execute.append(f'选市场中一张其他流派的可归档牌。支付牌价＋全部执行费＋{M(c["hireFee"])}，直接归档，不发完成奖励')
    if execute:rows.append(('', '执行时：'+'；'.join(execute)+'。'))
    if m.get('eventSplit'):rows.append(('', '锁定后、查岗前：揭示2张事件，选1张替换自己的事件，另1张替换其他所有玩家的事件。弃置本牌。'))
    f=m.get('focus',{})
    if f.get('cash'):focus.append('额外'+M(f['cash']))
    if f.get('profit'):focus.append('额外'+I(f['profit']))
    if f.get('look'):focus.append('改看'+str(f['look'])+'张')
    if f.get('belowBonus'):focus.append('下邻加成改为'+I('+'+str(f['belowBonus'])))
    if f.get('reroll'):focus.append('收益骰掷2次取高')
    if focus:rows.append(('extra',f'{H}≥{f["min"]}：'+'；'.join(focus)+'。'))
    if m.get('focusDraw'):rows.append(('extra',f'{H}≥{m["focusDraw"]}：抽{ic("card1")}×1'+(f'；有{ic("auto")}则看{m["automatedLook"]}张，免费选1张满足技能的牌' if m.get('automatedLook') else '')+'。'))
    e=m.get('completion',{})
    if e.get('cash'):end.append('获得'+M(e['cash']))
    if e.get('duty'):end.append('获得'+T('duty',e['duty']))
    if e.get('weekend'):end.append(f'下周起永久双休，基础{H}+2')
    if end:rows.append(('extra','归档时：'+'；'.join(end)+'。'))
    if m.get('replay'):rows.append(('extra','可从归档区再次安排。'))
    known={'playFee','optionalInspirationProfit','playSpend','capital','artist','salaryTransfer','leftAuto','spend','generate','wholeNight','convert','agent','rightAuto','belowBonus','autoProfit','autoRequiresFull','optionalInspirationCash','duty','projectDuty','sellCourse','salaryDice','trade','advanceCash','hire','eventSplit','focus','focusDraw','completion','replay'}
    assert not set(m)-known-{'encore','fullSale','relayBelow','autoRestock','automatedLook'},(c['id'],set(m)-known)
    return rows
def event_rules(c):
    rows=[]
    n=c.get('inspectionCount',0)
    if n:rows.append(('',f'查岗{n}轮：掷骰查当天白天。查中继续追查；落空或重复，结束本轮。'))
    if c.get('blocked'):rows.append(('', '在职玩家：周日'+('上午' if c['blocked']['slot']=='am' else '下午')+'不可安排活动。'))
    if c.get('cash'):rows.append(('',f'周末获得{M(c["cash"])}，不计入{ic("income")}。'))
    if c.get('temporaryWeekend'):rows.append(('', '本周周六放假；不获得永久双休奖励。'))
    if c.get('wellbeing'):
        w=c['wellbeing'];effect={'hand':'自选弃1张手牌','hospital':f'掷{ic("dice")}决定周一至周六，当天全部活动暂停','withdraw':f'自选1张{H}≤0的多次活动，撤回手牌','discard':f'自选弃置1张{H}≤0的多次活动'}[w['effect']]
        rows.append(('extra',f'{H}≤{w["max"]}：{effect}。'))
    return rows
def paragraphs(rows):return ''.join(f'<p class="{cl}">{s}</p>' for cl,s in rows)
cards=sorted(data['cards'],key=lambda c:c['id']);events=sorted(data['events'],key=lambda c:c['id'])
assert len(cards)==56 and len(events)==11
art_index={c['id']:i for r in 'ABCW' for i,c in enumerate([c for c in cards if c['route']==r])}
portrait_index={c['id']:i for i,c in enumerate([c for c in cards if c['hours']==8])}
portrait_size=Image.open(P/'assets/atlas-II-v2.png').size
portrait_aspect=portrait_size[0]/portrait_size[1]
short_aspects={r:Image.open(P/f'assets/atlas-{r}-v3.png').width/Image.open(P/f'assets/atlas-{r}-v3.png').height for r in 'ABCW'}
manifest=[]
def face(c,event=False):
    r='E' if event else c['route'];cid=c['id'];long=not event and c['hours']==8
    rows=event_rules(c) if event else rules(c)
    art_r='W' if event else r
    panel=({'E01':14,'E02':14,'E03':14,'E04':15,'E05':15,'E06':5,'E07':6,'E08':1,'E09':2,'E10':3,'E11':2}[cid] if event else art_index[cid])
    if long:
        art_r='II-v2';panel=portrait_index[cid]
    else:
        art_r+='-v3'
    slots='';m=c.get('mechanic',{})
    cap=m.get('capital') or m.get('artist') or m.get('salaryTransfer') or (c.get('progress') if m.get('projectDuty') else 0) or c.get('maturation',{}).get('steps',0)
    if cap in ('onePerNight','all'):slots='<div class="slots">'+ic('inspiration')+'</div>'
    elif cap:slots='<div class="slots">'+'<span></span>'*cap+'</div>'
    badge=''
    if c.get('professional'):badge='<div class="restriction">'+ic('shield')+'</div>'
    elif c.get('offHours'):badge='<div class="restriction">'+ic('off')+'</div>'
    count='' if event else str(c['progress'])+'/'+str(c['progress']) if c.get('progress') else '1/1' if c['kind']=='once' else '∞'
    if event:
        footer=''
    else:
        mind=c['support']-c['stress'];footer='<span class="price">'+M(c['price'])+'</span><span class="needs">'+''.join(ic(x) for x in c['requires'])+'</span>'
        if mind:footer+='<span class="mind">'+H+('+' if mind>0 else '−')+str(abs(mind))+'</span>'
    manifest.append({'id':cid,'name':c['name'],'route':r,'copies':c['copies'],'widthMm':63,'heightMm':176 if long else 88,'file':f'cards/{cid}.png','rulesHtml':paragraphs(rows)})
    return f'<article class="card {r} {"long" if long else "short"}" data-id="{cid}" aria-label="{c["name"]}"><div class="art"><div class="scene" style="--atlas:url(assets/atlas-{art_r}.png);--x:{panel%4};--y:{panel//4}"></div><div class="type">{ic(r)}</div>{badge}{slots}</div><header><h2>{html.escape(c["name"])}</h2><b class="count">{count}</b></header><div class="rules">{paragraphs(rows)}</div><footer>{footer}</footer></article>'
faces={c['id']:face(c) for c in cards};faces.update({c['id']:face(c,True) for c in events})
css='''*{box-sizing:border-box}body{margin:0;background:#e6e5df;color:#252d2a;font-family:"Microsoft YaHei",sans-serif}nav{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:18px 24px;background:#faf9f5;border-bottom:1px solid #c5c3ba}nav h1{font-size:19px;margin:0 16px 0 0;font-weight:600}button,input,nav a{font:inherit;font-size:14px;padding:9px 12px;border:1px solid #bbb9b1;background:#fff;color:inherit;border-radius:3px;text-decoration:none}button{cursor:pointer}button[aria-pressed=true]{background:#283c34;color:white}input{width:180px}.deck{display:grid;grid-template-columns:repeat(auto-fill,238.11px);gap:28px 24px;align-items:start;padding:24px}figure{margin:0;width:63mm}figcaption{font-size:13px;margin:8px 0 0;color:#555}figcaption a{color:inherit;text-decoration:none}.card{--route:#bc513e;--onroute:#fffaf0;display:flex;flex-direction:column;width:63mm;height:88mm;background:#fffaef;border:1.4px solid #28382f;border-radius:3mm;overflow:hidden;flex-shrink:0}.B{--route:#207768}.C{--route:#ab6a15}.W{--route:#fffdf7;--onroute:#29312c;background:#fffdf7}.E{--route:#584a63}.card.long{height:176mm}.art{position:relative;flex:1;min-height:13mm;overflow:hidden}.scene{position:absolute;width:100%;height:100%;background-image:var(--atlas);background-size:400% 400%;background-position:calc(var(--x)*100%/3) calc(var(--y)*100%/3)}.type{position:absolute;left:2mm;top:2mm;padding:1mm;background:var(--route);color:var(--onroute);border-radius:1.5mm;border:1px solid #29382f55}.restriction{position:absolute;right:2mm;top:2mm;background:#fffdf7;color:#29312c;padding:.7mm;border-radius:1.5mm}.restriction .icon{width:8mm;height:8mm}.type .icon{width:9mm;height:9mm}.icon{display:inline-flex;vertical-align:-.2em;width:4.8mm;height:4.8mm;flex-shrink:0}.icon svg{width:100%;height:100%}.amount{white-space:nowrap;display:inline-block}header{display:flex;align-items:center;background:var(--route);color:var(--onroute);min-height:9.5mm;padding:1.7mm 2.5mm;gap:1mm;border-top:1px solid #26372e22;border-bottom:1px solid #26372e22;flex-shrink:0}h2{font-size:14pt;line-height:1.2;margin:0;flex:1;white-space:nowrap;letter-spacing:-.4px}.count{font-size:13pt;white-space:nowrap}.rules{padding:2.3mm 2.7mm;font-size:11pt;line-height:1.42;flex-shrink:0;font-weight:500;overflow-wrap:anywhere}.rules p{margin:0 0 1.2mm}.rules p:last-child{margin-bottom:0}.rules .extra{border-top:1px solid #c3c2b4;padding-top:1.5mm;margin-top:1.5mm}.condition{font-weight:700}.rules .icon{margin:0 .15mm}footer{display:flex;align-items:center;gap:2mm;min-height:9mm;margin:0 2.7mm;padding:1mm 0 1.5mm;border-top:1px solid #c3c2b4;flex-shrink:0;font-size:14pt;font-weight:700}.price,.needs,.mind{display:flex;gap:.7mm;align-items:center}.needs{color:#29312c}.mind{margin-left:auto}.slots{position:absolute;bottom:3mm;left:3mm;display:flex;gap:2mm;background:#fffaefe8;padding:1.2mm}.slots span{width:7mm;height:7mm;border:1.8px solid #29312c}.long .rules{padding-top:3mm;padding-bottom:3mm;line-height:1.55}.long .rules p{margin-bottom:2mm}.exchange{font-size:12pt}.guide{max-width:800px;padding:24px;font-size:16px;line-height:1.8}.guide table{border-collapse:collapse;width:100%}.guide td{border-bottom:1px solid #c8c7bd;padding:8px}.guide .icon{width:24px;height:24px}.hidden{display:none!important}.export nav,.export figcaption{display:none}.export .deck{display:flex;flex-wrap:wrap;align-items:flex-start;width:1350px;padding:24px}.export figure{width:63mm}.print-sheet{display:none}@media(max-width:540px){.deck{justify-content:center;padding:20px 12px}nav{padding:12px;gap:7px}nav h1{width:100%;margin:0}input{width:100%}}@media print{@page{size:A4;margin:8mm}body{background:white}nav,.deck,.guide{display:none}.print-sheet{display:flex;gap:4mm;align-content:flex-start;flex-wrap:wrap;break-after:page}.print-sheet:last-child{break-after:auto}.card{break-inside:avoid;print-color-adjust:exact;-webkit-print-color-adjust:exact}}'''
css += '.amount{display:inline}.rules{overflow-wrap:normal;line-break:strict}.art{container-type:size}.scene{width:max(100cqw,100cqh);height:max(100cqw,100cqh);left:50%;top:50%;transform:translate(-50%,-50%)}@media print{@page{size:A4;margin:6mm}}'
css += f'.long .scene{{width:max(100cqw,calc(100cqh * {portrait_aspect}));height:max(100cqh,calc(100cqw / {portrait_aspect}))}}'
for r in 'ABCWE':
    ratio=short_aspects['W' if r=='E' else r]
    css += f'.{r}.short .scene{{width:max(100cqw,calc(100cqh * {ratio}));height:max(100cqh,calc(100cqw / {ratio}))}}'
wide_size=Image.open(P/'assets/W15-wide-v3.png').size
wide_ratio=wide_size[0]/wide_size[1]
css += f'.card[data-id="W15"] .scene{{background-image:url(assets/W15-wide-v3.png);background-size:100% 100%;background-position:center;width:max(100cqw,calc(100cqh * {wide_ratio}));height:max(100cqh,calc(100cqw / {wide_ratio}))}}'
# Fix each card format independently to its smallest original artwork window.
css += '.card .art{flex:0 0 33.2mm;min-height:0}.card.long .art{flex-basis:112.26mm}.card footer{margin-top:auto}'
css+='.card.long .art{flex-shrink:1}'
(P/'style.css').write_text(css,encoding='utf8')
head='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>完整卡池 · '+data['version']+'</title><link rel="stylesheet" href="style.css">'
nav='<nav><h1>完整卡池</h1>'+''.join(f'<button data-route="{r}" aria-pressed="{str(r=="all").lower()}">{label}</button>' for r,label in [('all','全部'),*names.items()])+'<input placeholder="搜索卡名或编号" aria-label="搜索卡牌"><a href="guide.html">图标与共通规则</a><button onclick="window.print()">打印全套</button></nav>'
figures=''.join(f'<figure data-route="{x["route"]}" data-search="{x["id"]} {x["name"]}">{faces[x["id"]]}<figcaption><a href="{x["file"]}">{x["id"]} · {x["name"]} · ×{x["copies"]}</a></figcaption></figure>' for x in manifest)
printpages=''
for height,perpage in [(88,9),(176,3)]:
    ids=[x['id'] for x in manifest if x['heightMm']==height]
    for start in range(0,len(ids),perpage):printpages+='<section class="print-sheet">'+''.join(faces[i] for i in ids[start:start+perpage])+'</section>'
js='''<script>let route='all';const field=document.querySelector('input');function filter(){const q=field.value.trim().toLowerCase();document.querySelectorAll('figure').forEach(f=>f.classList.toggle('hidden',(route!=='all'&&f.dataset.route!==route)||!f.dataset.search.toLowerCase().includes(q)))}document.querySelectorAll('[data-route]').forEach(b=>{if(b.tagName!=='BUTTON')return;b.onclick=()=>{route=b.dataset.route;document.querySelectorAll('button[data-route]').forEach(x=>x.setAttribute('aria-pressed',x===b));filter()}});field.oninput=filter;</script>'''
(P/'index.html').write_text(head+nav+'<main class="deck">'+figures+'</main>'+printpages+js+'</html>',encoding='utf8')
guide=[('coin','可用来支付的资金'),('income','副业收入；同时计入周末到账'),('A','创意'),('B','技术'),('C','商业'),('W','履职，白色类别'),('inspiration','灵感指示物'),('auto','自动指示物'),('principal','货品指示物'),('duty','履职指示物，纯白方块'),('heart','理智：右下角为日程影响；正文为条件'),('card1','一级牌'),('card2','二级牌'),('eye','观看；不等于抽入手牌'),('shield','仅工作白天，免查岗；放假时暂停'),('off','仅非上班时间'),('dice','六面骰')]
common=['右上次数用尽后归档，默认获得左上流派技能；同名只计一次。∞表示无次数上限。一次事件牌按牌面弃置，不获归档技能。','底部金币是牌价；旁边的流派图标是购买所需技能，不消耗。没有理智影响时不显示心形。','每张活动每周至多执行一次。执行条件或必要资源不满足，整项跳过，不付费、不推进。','观看后至多取1张，仍需满足技能；余牌弃置，新牌下周可安排。观看、购买、免费取得、抽入手牌互不等同。','右邻是次日同时段，左邻是前日同时段，下邻是当天下一时段。有多个目标时选一张。','打出时是从未安排状态放入日程时，移动已有日程不再次触发。撤回时，货品回库存；灵感槽按牌面移除。','归档奖励仅写额外部分。白色方块属于履职指示物，与白色履职类别图标区分；记录次数的方块不可转移。','事件查岗逐人判定。精神状态事件每周检查一次，无合法目标则略过。','打印页面每种牌1张；按卡池组完整牌库需活动牌各4张，例行巡查2张，其余事件各1张，共236张。卡面无出血，打印选100%实际大小。']
(P/'guide.html').write_text(head+'<nav><h1>图标与共通规则</h1><a href="index.html">返回卡池</a></nav><main class="guide"><table>'+''.join('<tr><td>'+ic(k)+'</td><td>'+v+'</td></tr>' for k,v in guide)+'</table>'+''.join('<p>'+t+'</p>' for t in common)+'</main></html>',encoding='utf8')
(P/'manifest.json').write_text(json.dumps({'version':data['version'],'sourceSha256':hashlib.sha256(source).hexdigest(),'cards':manifest},ensure_ascii=False,indent=2),encoding='utf8')
print(f'Built {len(manifest)} faces, version {data["version"]}')
