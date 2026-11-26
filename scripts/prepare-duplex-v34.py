from pathlib import Path
import ast,json,re,html,hashlib
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/'designs/escape-plan/full-deck-v32'
OUT=ROOT/'tmp/pdfs/duplex-v34';OUT.mkdir(parents=True,exist_ok=True)
data=json.loads((ROOT/'data/cardpool-v31.json').read_text(encoding='utf8'))
src=(P/'build.py').read_text(encoding='utf8')
scope={'html':html}
for node in ast.parse(src).body:
 if isinstance(node,ast.FunctionDef) and node.name in ['ic','amt','rules','paragraphs']:
  code=ast.get_source_segment(src,node)
  if node.name=='rules':
   code=code.replace("    assert not set(m)-known-{'encore','fullSale','relayBelow','autoRestock','automatedLook'},(c['id'],set(m)-known)","")
   code=code.replace("if m.get(key):execute.append", "if m.get(key) and not (key=='capital' and m.get('goodsIncome') is False):execute.append")
   code=code.replace("f'转入至多{T(\"inspiration\",m[\"artist\"])}；撤回时移除'", "f'从不同空夜各转入1枚，至多{T(\"inspiration\",m[\"artist\"])}；撤回时移除'")
   code=code.replace("execute.append(f'每件{rate}，可{action}至多{T(\"principal\",t[\"limit\"])}')", "execute.append((f'支付{rate}，整批买入{T(\"principal\",t[\"limit\"])}' if t.get('bundle') else f'卖本牌{T(\"principal\")}得{rate}；售前装满则{M(t[\"fullPrice\"])}' if t.get('own') else f'每件{rate}，可{action}至多{T(\"principal\",t[\"limit\"])}'))")
   code=code.replace("view+'，'", "(('看'+ic(o['route'])+'牌堆'+str(o['count'])+'张') if o.get('route') else view)+'，'")
   code=code.replace("    if play:rows.append", "    if m.get('playResources'):play.append('消耗'+'＋'.join(T(k,n) for k,n in m['playResources'].items()))\n    if play:rows.append")
   code=code.replace("    if execute:rows.append", "    if m.get('discardHand'):execute.append('可弃手牌1，获得'+M(m['discardHand']))\n    if m.get('inspirationDice'):execute.append('可消耗'+T('inspiration')+'掷骰：4–6点'+M(m['inspirationDice'])+'，1–3点无收益')\n    if m.get('goods'):execute.append('获得'+T('principal',m['goods']))\n    if execute:rows.append")
  exec(code,scope)
scope['svgs']={f.stem:f.read_text(encoding='utf8') for f in (P/'icons').glob('*.svg')}
scope['labels']={k:k for k in scope['svgs']}
ic=scope['ic'];amt=scope['amt'];scope.update(M=lambda n:amt('coin',n),I=lambda n:amt('income',n),T=lambda k,n=1:amt(k,'×'+str(n)),H=ic('heart'))
old=(P/'index.html').read_text(encoding='utf8')
faces=[];manifest=[]
for c in data['cards']:
 original=re.search(r'<article[^>]*data-id="'+c['id']+r'".*?</article>',old,re.S).group()
 art=original[original.index('<div class="art">'):original.index('<header>')]
 # Restriction badges follow the current rule, not the saved face.
 art=re.sub(r'<div class="restriction">.*?</div>','',art,flags=re.S)
 art=re.sub(r'<div class="slots">.*?</div>','',art,flags=re.S)
 m=c.get('mechanic',{})
 cap=m.get('capital') or m.get('artist') or m.get('salaryTransfer') or (c.get('progress') if m.get('projectDuty') else 0)
 if cap:
  slots=ic('inspiration') if isinstance(cap,str) else '<span></span>'*cap
  art=art[:-6]+'<div class="slots">'+slots+'</div></div>'
 badge=ic('shield') if c['professional'] else ic('off') if c['offHours'] else ''
 if badge:art=art[:-6]+'<div class="restriction">'+badge+'</div></div>'
 rows=scope['rules'](c)
 count=str(c['progress'])+'/'+str(c['progress']) if c.get('progress') else '1/1' if c['kind']=='once' else '∞'
 mind=c['support']-c['stress']
 foot='<span class="price">'+scope['M'](c['price'])+'</span><span class="needs">'+''.join(ic(x) for x in c['requires'])+'</span>'
 if mind:foot+='<span class="mind">'+ic('heart')+('+' if mind>0 else '−')+str(abs(mind))+'</span>'
 rules=scope['paragraphs'](rows)
 face=f'<article class="card {c["route"]} {"long" if c["hours"]==8 else "short"}" data-id="{c["id"]}">{art}<header><h2>{html.escape(c["name"])}</h2><b class="count">{count}</b></header><div class="rules">{rules}</div><footer>{foot}</footer></article>'
 faces.append(face);manifest.append({**c,'rulesHtml':rules,'printCopies':2 if c['hours']==8 else 3})
css=(P/'style.css').read_text(encoding='utf8')+' body{background:white}.card{margin:0;border-radius:0}.card .art{flex-shrink:1;min-height:22mm}.card.long .art{min-height:80mm}.rules{font-size:10.6pt}.rules .icon{width:4.2mm;height:4.2mm}h2{font-size:13pt}.card{display:none}.card.current{display:flex}'
base=P.as_uri()+'/'
(OUT/'faces.html').write_text('<!doctype html><meta charset="utf-8"><base href="'+base+'"><style>'+css+'</style>'+''.join(faces),encoding='utf8')
(OUT/'manifest.json').write_text(json.dumps({'version':data['version'],'sourceSha256':hashlib.sha256((ROOT/'data/cardpool-v31.json').read_bytes()).hexdigest(),'cards':manifest,'events':data['events']},ensure_ascii=False,indent=2),encoding='utf8')
print('Prepared',len(faces),'current faces')
