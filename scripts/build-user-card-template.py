from pathlib import Path
import json,re,html
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'designs/escape-plan/user-card-template'
OUT.mkdir(parents=True,exist_ok=True)
data=json.loads((ROOT/'tmp/pdfs/duplex-v34/manifest.json').read_text(encoding='utf8'))
icons=OUT/'icons'
review=(OUT/'全部卡牌文本审阅.md').read_text(encoding='utf8')
review_rules={}
for match in re.finditer(r'^### ([ABCW]\d+) ([^\n]+)\n(.*?)(?=^### |^## |\Z)',review,re.M|re.S):
 review_rules[match[1]]=[line[2:].strip() for line in match[3].splitlines() if line.startswith('- ')]
icon_names={}
for path in icons.glob('*.svg'):
 label=re.search(r'aria-label="([^"]+)"',path.read_text(encoding='utf8'))
 if label:icon_names[label[1]]=path.stem
icon_names.update({'一级牌':'card1','二级牌':'card2'})
def ic(n):return '<span class="icon" title="'+n+'">'+(icons/(n+'.svg')).read_text(encoding='utf8')+'</span>'
def resource(icon,value):
 return '<span class="resource">'+icon+'<sub>'+html.escape(str(value).replace('×',''))+'</sub></span>'
def amt(n,v):return resource(ic(n),v)
def typeset(s):
 # Only text nodes: never touch SVG attributes or quantity markup.
 parts=re.split(r'(<[^>]+>)',s)
 in_sub=False
 for i,part in enumerate(parts):
  if part.startswith('<sub'):in_sub=True
  elif part.startswith('</sub'):in_sub=False
  elif not part.startswith('<') and not in_sub:
   parts[i]=re.sub(r'([，。；：、！？])',r'<span class="punct">\1</span>',part)
 result=''.join(parts)
 result=re.sub(r'(<span class="resource">(?:(?!</sub>).)*</sub></span>)(<span class="punct">[^<]+</span>)',r'<span class="keep">\1\2</span>',result)
 return result
triggers={'打出时':'<rect x="3" y="2" width="14" height="22" rx="1"/><path d="M23 8h4v11h5l-7 8-7-8h5ZM3 28h27v3H3Z"/>','执行时':'<path d="M20 1 5 19h10l-3 12L28 12H18z"/>','归档时':'<path d="M13 1h6v10h6l-9 9-9-9h6ZM2 18h7l4 5h6l4-5h7v12H2Z"/>'}
def trigger(n):return '<span class="trigger" title="'+n+'"><svg viewBox="0 0 32 32" fill="currentColor">'+triggers[n]+'</svg></span>'

def rules(c):
 if c['id'] in review_rules:
  rows=[]
  for line in review_rules[c['id']]:
   timing=next((n for n in triggers if line.startswith(n+'：')),None)
   if timing:line=line[len(timing)+1:]
   def token(m):
    name=icon_names.get(m[1])
    if not name:raise ValueError('Unknown icon: '+m[1])
    return amt(name,m[2]) if m[2] else ic(name)
   content=re.sub(r'【([^】]+)】(\d+)?',token,html.escape(line))
   if c['id']=='B04':content=content.replace('，原价','，<br>原价')
   if c['id']=='C04':content=content.replace('，不足','，<br>不足').replace('；售前','；<br>售前')
   if not timing and line.startswith('【理智】'):
    content=content[len(ic('heart')):]
    rows.append('<p class="condition"><span class="trigger">'+ic('heart')+'</span><span>'+content+'</span></p>')
    continue
   rows.append('<p>'+trigger(timing)+'<span>'+content+'</span></p>' if timing else '<p class="plain">'+content+'</p>')
  return ''.join(rows)
 if c['id']=='A04':return '<p>'+trigger('执行时')+'<span>支付'+amt('coin',1)+'，获得'+amt('inspiration',1)+'</span></p>'
 s=c['rulesHtml']
 s=re.sub(r'<span class="amount">(<span class="icon".*?</svg></span>)([^<]+)</span>',lambda m:resource(m[1],m[2]),s)
 def row(m):
  content=m[1]
  for n in triggers:
   if content.startswith(n+'：'):return '<p>'+trigger(n)+'<span>'+content[len(n)+1:]+'</span></p>'
  return '<p class="plain">'+content+'</p>'
 return re.sub(r'<p[^>]*>(.*?)</p>',row,s,flags=re.S)
css='''*{box-sizing:border-box}body{margin:0;background:#dededb;color:#252727;font-family:"Microsoft YaHei",sans-serif}.deck{display:flex;flex-wrap:wrap;align-items:flex-start;gap:8mm;padding:8mm}.card{--faction:#cf2c28;width:53mm;height:74mm;position:relative;flex:none;overflow:hidden;border-radius:3.3mm;background:var(--faction);padding:2.6mm 3.5mm 1.2mm;display:flex;flex-direction:column}.card.long{height:148mm}.visual{height:27mm;flex:none;position:relative;padding-top:9mm;background:#252727}.illustration{height:100%;background:repeating-linear-gradient(135deg,#fff 0,#fff 3.8mm,#b9b9b9 3.8mm,#b9b9b9 7.6mm);overflow:hidden}.illustration img{width:100%;height:100%;object-fit:cover;display:block}.tag{position:absolute;left:2.2mm;top:0;width:9.3mm;height:12mm;background:var(--faction);clip-path:polygon(0 0,100% 0,100% 82%,50% 100%,0 82%);display:flex;justify-content:center;padding-top:.5mm;color:#fff9ec}.tag .icon{width:6.8mm;height:8mm}.secondary{position:absolute;right:1.5mm;top:1mm;color:#fff9ec}.secondary .icon{width:6mm;height:6mm}.title{display:flex;gap:.8mm;height:9.5mm;flex:none;margin:0 -2.2mm 0 -2.2mm}.title h2{background:#252727;color:#fff9ec;flex:1;margin:0;min-width:0;font-size:17pt;line-height:9.5mm;padding:0 3mm;white-space:nowrap;font-weight:800}.count{width:11.3mm;flex:none;text-align:center;font-size:23pt;line-height:9.5mm;font-weight:800;color:#fff9ec}.effects{background:#f5f1e9;flex:1;min-height:0;padding:5.5mm 1.2mm 2mm}.effects p{display:grid;grid-template-columns:4mm 1fr;gap:1mm;margin:0 0 2mm;font-size:9pt;line-height:1.6;font-weight:600}.effects p.plain{display:block}.trigger{display:inline-flex;width:4mm;height:5mm}.trigger svg{width:100%;height:100%}.icon{display:inline-flex;vertical-align:-.7mm;width:4.5mm;height:4.5mm}.icon svg{width:100%;height:100%}.resource{position:relative;display:inline-block;white-space:nowrap;vertical-align:baseline;margin-right:.8mm}.resource sub{position:absolute;right:-.6mm;bottom:-.5mm;font-size:7pt;line-height:1;font-weight:800;text-shadow:-.4px -.4px #f5f1e9,.4px .4px #f5f1e9}.icon[title="inspiration"] svg rect{fill:#cf2c28;stroke:#cf2c28}.footer{height:9mm;flex:none;margin:0 -2.2mm;display:flex;align-items:center;gap:2mm;padding:1mm 3mm;background:#252727;color:#fff9ec}.footer .resource sub{text-shadow:-.4px -.4px #252727,.4px .4px #252727}.needs{display:flex;gap:.4mm}.needs .icon{width:3.5mm;height:3.5mm}.mind{margin-left:auto;display:flex;align-items:center;font-size:9pt}.long .visual{height:86mm}.long .effects{padding-top:4mm}.long .title h2{font-size:14pt}.slots{display:flex;gap:2mm;margin:2mm 0}.slots i{width:7mm;height:7mm;border:.3mm solid #252727}.long .effects p{font-size:9pt}.title h2.small{font-size:12pt}@media print{@page{size:A4;margin:6mm}body{background:white}.deck{padding:0;gap:3mm}.card{break-inside:avoid;print-color-adjust:exact}}'''
css+=' .icon[title="coin"]{color:#252727}.icon[title="inspiration"] svg rect{fill:var(--faction);stroke:var(--faction)}.card[data-id="C04"] .effects,.card[data-id="C07"] .effects,.card[data-id="C10"] .effects,.card[data-id="W04"] .effects,.card[data-id="W15"] .effects{padding-top:1.5mm;padding-bottom:1mm}.card[data-id="C04"] .effects p,.card[data-id="C07"] .effects p,.card[data-id="C10"] .effects p,.card[data-id="W04"] .effects p,.card[data-id="W15"] .effects p{font-size:8.5pt;line-height:1.4;margin-bottom:1mm}'
css+='''
/* Category colour never changes resource semantics. */
.card[data-route="A"]{--faction:#cf2c28}
.card[data-route="B"]{--faction:#207768}
.card[data-route="C"]{--faction:#ab6a15}
.card[data-route="W"]{--faction:#526477}
.card{font-family:"Microsoft YaHei","Noto Sans CJK SC",sans-serif;font-synthesis:none}
.title h2{font-weight:700;font-size:18pt}
.count{font-family:"Arial",sans-serif;font-weight:700;font-size:24pt}
.effects p{font-weight:700}
.resource{display:inline-block;width:4.8mm;height:4.8mm;vertical-align:-1mm;margin:0 .5mm;line-height:1}
.resource>.icon{display:block;width:100%;height:100%;vertical-align:initial}
.resource>sub{font-family:Arial,sans-serif;font-size:7pt;font-weight:700;position:absolute;right:-.1mm;bottom:-.1mm;line-height:1;vertical-align:initial;text-shadow:none;color:inherit}
.resource:has(.icon[title="inspiration"])>sub{color:#fff9ec;right:.55mm;bottom:.5mm;font-size:6.5pt}
.icon[title="inspiration"] svg rect{fill:#cf2c28;stroke:#cf2c28}
.footer .resource{width:5.2mm;height:5.2mm;margin:0}
.footer .resource>sub{text-shadow:none}
.card[data-id="A04"] .effects{padding:6mm 1mm 2mm}
.card[data-id="A04"] .effects p{font-size:12pt;grid-template-columns:4.5mm 1fr;gap:.5mm;line-height:1.5;white-space:nowrap}
.card[data-id="A04"] .trigger{width:4.5mm;height:6mm}
.card[data-id="A04"] .resource{width:5.2mm;height:5.2mm;margin:0 .1mm;vertical-align:-1mm}
.card[data-id="A10"] .effects,.card[data-id="C12"] .effects{padding-top:1.5mm;padding-bottom:1mm}
.card[data-id="C04"] .effects p,.card[data-id="C10"] .effects p{line-height:1.65}
.card[data-id="C04"] .resource,.card[data-id="C10"] .resource{width:4.2mm;height:4.2mm;vertical-align:-.7mm}
/* Text punctuation stays on the text baseline, not on the quantity baseline. */
.effects .punct{font-family:inherit;font-size:1em;font-weight:inherit;line-height:inherit;vertical-align:baseline;position:static}
.card.brief .effects{padding:6mm 1mm 2mm}
.card.brief .effects p{font-size:12pt;line-height:1.5;grid-template-columns:4.5mm 1fr;gap:.5mm}
.card.brief .trigger{width:4.5mm;height:6mm}
.card.brief .resource{width:5.2mm;height:5.2mm;margin:0 .2mm;vertical-align:-1mm}
.resource>sub{font-size:7.5pt;right:-.45mm;bottom:-.35mm}
.resource:has(.icon[title="inspiration"])>sub{font-size:7pt;right:.45mm;bottom:.4mm}
.footer .resource>sub{font-size:7.5pt}
.card[data-id="C04"] .effects{padding-top:.5mm;padding-bottom:0}.card[data-id="C04"] .effects p{font-size:8.5pt;line-height:1.45;margin-bottom:0}.keep{white-space:nowrap}.card[data-id="W12"] .effects p{line-height:1.8}
'''
css+=' .resource:has(.icon[title="inspiration"])>sub{color:#fff9ec;right:.45mm;bottom:.4mm;font-size:7pt}'
css+='''
/* Shared effect typography: icon size follows body size, with an aligned timing column. */
.card .effects{display:flex;flex-direction:column;justify-content:center;gap:1.6mm;padding:2mm 1.8mm}
.card .effects p{margin:0;font-size:9pt;line-height:1.65;grid-template-columns:3.3mm minmax(0,1fr);column-gap:1mm;white-space:normal}
.card .effects .trigger{width:3.3mm;height:3.3mm;margin-top:.45mm}
.card .effects .icon{width:1.08em;height:1.08em;vertical-align:-.13em;margin:0 .08em}
.card .effects .trigger .icon{width:100%;height:100%;margin:0;vertical-align:initial}
.card .effects .resource{width:1.16em;height:1.16em;vertical-align:-.16em;margin:0 .18em 0 .08em}
.card .effects .resource>.icon{width:100%;height:100%;margin:0}
.card .effects .resource>sub{font-size:.65em;right:-.18em;bottom:-.12em}
.card .effects .resource:has(.icon[title="inspiration"])>sub{font-size:.6em;right:.08em;bottom:.04em}
.card.brief .effects p{font-size:11pt}
.card[data-id="A04"] .effects p{font-size:11pt}
.card[data-id="C04"] .effects{padding:1.5mm 1.4mm;gap:1.4mm}
.card[data-id="C04"] .effects p{font-size:8.5pt;line-height:1.55}
.card[data-id="W04"] .effects{gap:2mm}
'''
css+=' .footer .needs{align-items:center;gap:1mm}.footer .needs .icon{width:5.2mm;height:5.2mm;vertical-align:initial}'
css+='''
.card:has(.mind)::after{content:"";position:absolute;right:1.2mm;bottom:1.2mm;width:13mm;height:13mm;background:var(--faction);clip-path:polygon(100% 0,100% 100%,0 100%);pointer-events:none;z-index:1}
.footer .mind{position:absolute;right:1.8mm;bottom:1.2mm;width:8.8mm;height:8.5mm;display:block;z-index:2;margin:0;color:#ffffff}
.footer .mind .icon{position:absolute;left:-.7mm;top:0mm;width:9.2mm;height:9.2mm}
.footer .mind svg{overflow:visible;stroke:none;filter:none}
.footer .mind sub{position:absolute;right:.4mm;bottom:.7mm;font-family:Arial,sans-serif;font-size:11pt;font-weight:900;line-height:1;color:#fff9ec;-webkit-text-stroke:1.1mm #252727;paint-order:stroke fill}
'''
css+='''
/* Give the wide banknote the same visual weight as solid resource markers. */
.card .effects .resource:has(.icon[title="income"]){width:1.4em;height:1.4em;vertical-align:-.24em}
.card .effects .icon[title="income"]:not(.resource>.icon){width:1.4em;height:1.4em;vertical-align:-.24em}
'''
(OUT/'template.css').write_text(css,encoding='utf8')
faces=[]
for c in data['cards']:
 sub='shield' if c.get('professional') else 'off' if c.get('offHours') else None
 count='' if c['kind']=='repeat' else str(c.get('progress') or 1)
 mind=c['support']-c['stress']
 artwork=c.get('artwork')
 art='<img src="'+html.escape(artwork,quote=True)+'">' if artwork else ''
 slots=c.get('mechanic',{}).get('artist',0)
 face=f'''<article class="card {'long' if c['hours']==8 else ''}" data-id="{c['id']}"><div class="visual"><div class="illustration">{art}</div><div class="tag">{ic(c['route'])}</div>{'<div class="secondary">'+ic(sub)+'</div>' if sub else ''}</div><div class="title"><h2 class="{'small' if len(c['name'])>4 else ''}">{html.escape(c['name'])}</h2>{'<div class="count">'+count+'</div>' if count else ''}</div><div class="effects">{rules(c)}{'<div class="slots">'+('<i></i>'*slots)+'</div>' if slots else ''}</div><div class="footer">{amt('coin',c['price'])}<span class="needs">{''.join(ic(x) for x in c['requires'])}</span>{'<span class="mind">'+ic('heart')+f'<sub>{mind:+d}</sub></span>' if mind else ''}</div></article>'''
 face=face.replace('data-id="'+c['id']+'"','data-id="'+c['id']+'" data-route="'+c['route']+'"')
 # A single short instruction uses the sample's full body size across categories.
 plain=re.sub(r'【[^】]+】','图标',''.join(review_rules.get(c['id'],[])))
 plain=re.sub(r'^(执行时|打出时|归档时)：','',plain)
 if len(plain)<=14 and len(re.findall(r'<p(?:\s|>)',rules(c)))==1:
  face=face.replace('class="card ', 'class="card brief ',1)
 face=typeset(face)
 faces.append((c['id'],face))
def page(items):return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>日程卡模板</title><link rel="stylesheet" href="template.css"><main class="deck">'+''.join(items)+'</main></html>'
(OUT/'index.html').write_text(page([f for _,f in faces]),encoding='utf8')
short=[c['id'] for c in data['cards'] if c['route']=='A' and c['hours']==4 and c['id']!='A04'][:2]
sample=['A04']+[next(c['id'] for c in data['cards'] if c['route']==r and c['hours']==4) for r in ['B','C','W']]
sample=['A04','A07','B04','C04','W04','W13']
(OUT/'examples.html').write_text(page([dict(faces)[k] for k in sample]),encoding='utf8')
(OUT/'cards.json').write_text(json.dumps(data['cards'],ensure_ascii=False,indent=2),encoding='utf8')
(OUT/'README.md').write_text('''# 用户样稿模板

原样稿是唯一布局依据，斜纹仅作插画占位。所有 56 种日程卡已套用模板，不代表印刷定稿。

- template.css：尺寸、布局与颜色；创意红 #cf2c28、技术绿 #207768、商业赭金 #ab6a15、履职蓝灰 #526477。外框、旗标、次数区共享同一个流派色。资源颜色独立，灵感始终为红色。
- 资源图标与数量统一由 resource() 组装；数量锚定图标右下角，不随正文基线漂移。灵感数量为方块内部白色角标，金币数量为右下角角标；页脚自动适配深底。
- index.html：全部卡牌；examples.html：四张代表样例。
- cards.json：当前数据快照；生成来源为 tmp/pdfs/duplex-v34/manifest.json。
- 重建命令：python scripts/build-user-card-template.py。
- 插画：在数据中设置 artwork（相对模板目录路径或图片 URL），将替代斜纹占位。正式插画可直接放入 .illustration img，不改变 UI。
- 主标记来自 route，副标记仅在 professional/offHours 存在时显示；重复执行不显示次数；理智净影响为 0 时不显示。
- 效果文案直接读取全部卡牌文本审阅.md；图标及数字角标由同一组件转换，不覆盖审阅稿。其他属性来自印刷清单。
- 标准短牌 52.92 × 73.92 mm；长牌 52.92 × 147.84 mm，主要扩展插画窗口。
''',encoding='utf8')
print('Generated',len(faces),'cards. Examples:',sample)
