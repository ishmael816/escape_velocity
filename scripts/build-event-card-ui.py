from pathlib import Path
import re,html,json
ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'designs/escape-plan/event-card-ui';out.mkdir(exist_ok=True)
source=(ROOT/'designs/escape-plan/user-card-template/全部卡牌文本审阅.md').read_text(encoding='utf8').split('## 事件牌')[1]
icons=ROOT/'designs/escape-plan/user-card-template/icons'
labels={}
for f in icons.glob('*.svg'):
 m=re.search(r'aria-label="([^"]+)"',f.read_text(encoding='utf8'))
 if m:labels[m[1]]=f.stem
labels['一级牌']='card1'
def token(m):
 svg=(icons/(labels[m[1]]+'.svg')).read_text(encoding='utf8')
 return '<span class="resource">'+svg+('<sub>'+m[2]+'</sub>' if m[2] else '')+'</span>'
faces=[]
for i,m in enumerate(re.finditer(r'### ([^\n]+)\n\n([^\n]+)\n\n(.*?)(?=\n### |\Z)',source,re.S),1):
 name,meta,body=m.groups();timing=meta.split('｜')[0];body=body.strip()
 content=re.sub(r'【([^】]+)】(\d+)?',token,html.escape(body))
 content=content.replace('；','；</p><p>')
 content=content.replace('，','，<wbr>')
 content=re.sub(r'(日程牌|手牌)(\d+)',r'<span style="white-space:nowrap">\1\2</span>',content)
 content=content.replace('获得','<span style="white-space:nowrap">获得</span>')
 if name=='发放奖金':content=content.replace('，<wbr>','，</p><p>')
 title=html.escape(name)
 if len(name)>9:
  for sep in ['凌晨','引起','已经','工作','老板']:
   if sep in title:title=title.replace(sep,'<br>'+sep,1);break
 face=f'<article class="card" data-id="EV{i:02d}" data-name="{html.escape(name)}"><div class="top"><span class="event-symbol">!</span><span>{timing}</span></div><header><h2>{title}</h2></header><section><div><p>{content}</p></div></section><footer></footer></article>'
 faces.append(face)
back='''<article class="card back" data-id="BACK" data-name="事件牌卡背"><div class="back-inner"><div class="back-corner">!</div><svg class="orbit" viewBox="0 0 160 160"><circle cx="80" cy="80" r="48" fill="#f5f1e9"/><ellipse cx="80" cy="80" rx="72" ry="25" transform="rotate(-35 80 80)" fill="none" stroke="#f5f1e9" stroke-width="5"/><path d="M73 45h14l-3 48H76Z" fill="#554259"/><circle cx="80" cy="107" r="7" fill="#554259"/></svg><div class="back-corner bottom">!</div></div></article>'''
css='''*{box-sizing:border-box}body{margin:0;background:#dededb;color:#252727;font-family:"Microsoft YaHei",sans-serif}.deck{display:flex;flex-wrap:wrap;gap:8mm;padding:8mm;align-items:flex-start}.card{width:53mm;height:74mm;flex:none;background:#554259;border-radius:3.3mm;padding:2.6mm;overflow:hidden;display:flex;flex-direction:column}.top{height:8mm;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 2mm;color:#fff9ec;font-size:8pt;font-weight:700}.event-symbol{font-family:Arial,sans-serif;font-size:16pt;font-weight:900}header{height:19mm;flex:none;display:flex;align-items:center;justify-content:center;padding:1mm 2mm;background:#252727;color:#fff9ec}h2{font-size:14pt;line-height:1.4;text-align:center;margin:0;font-weight:700}section{flex:1;min-height:0;background:#f5f1e9;display:flex;align-items:center;justify-content:center;padding:3mm 2.5mm;text-align:center}p{font-size:9.5pt;font-weight:700;line-height:1.7;margin:0}p+p{margin-top:2mm}footer{height:5mm;flex:none;text-align:center;color:#fff9ec}footer .event-symbol{font-size:10pt;line-height:5mm}.resource{display:inline-block;position:relative;width:1.12em;height:1.12em;margin:0 .16em;vertical-align:-.13em;white-space:nowrap}.resource svg{width:100%;height:100%}.resource sub{position:absolute;right:-.2em;bottom:-.15em;font:700 .65em/1 Arial}.back{background:#252727;padding:3mm}.back-inner{height:100%;background:#554259;position:relative;border-radius:1mm;display:flex;align-items:center;justify-content:center}.orbit{width:40mm;height:40mm}.back-corner{position:absolute;left:3mm;top:2mm;color:#f5f1e9;font:900 23pt Arial}.back-corner.bottom{left:auto;top:auto;right:3mm;bottom:2mm;transform:rotate(180deg)}'''
(out/'style.css').write_text(css,encoding='utf8')
def page(cards):return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>事件牌</title><link rel="stylesheet" href="style.css"><main class="deck">'+''.join(cards)+'</main></html>'
(out/'index.html').write_text(page(faces+[back]),encoding='utf8')
(out/'examples.html').write_text(page([faces[0],faces[6],faces[12],back]),encoding='utf8')
print('Generated',len(faces),'event faces and one back')
