from pathlib import Path
import json,runpy
from html.parser import HTMLParser
root=Path.cwd()
g=runpy.run_path(str(root/'scripts/build-user-card-template.py'))
d=json.loads((root/'tmp/pdfs/duplex-v34/manifest.json').read_text(encoding='utf8'))
class Text(HTMLParser):
 def __init__(self): super().__init__();self.out=[];self.svg=0
 def handle_starttag(self,t,a):
  a=dict(a)
  if t=='svg':
   self.svg+=1
   if True:
    label=a.get('aria-label')
    if label:self.out.append('【'+label+'】')
  elif t=='span' and a.get('class')=='trigger':self.out.append(a.get('title','')+'：')
 def handle_endtag(self,t):
  if t=='svg':self.svg-=1
  if t=='p':self.out.append('\n')
 def handle_data(self,s):
  if not self.svg:self.out.append(s)
def txt(s):
 p=Text();p.feed(s);return ''.join(p.out).strip()
names={'A':'创意','B':'技术','C':'商业','W':'履职'}
lines=['# 全部卡牌文本审阅稿','', '本稿对应当前 UI 模板及其数据源，包含 56 种日程牌、15 种事件牌。图标还原为【文字】，图标后的数字代表数量角标；以下栏目名仅供审阅，不会全部印在牌面上。未改写卡牌效果。','', '《阅读》采用你已确认的简化文案。事件文本取自当前印刷清单，本轮 UI 模板尚未重做事件牌。','']
for route,name in names.items():
 cards=[c for c in d['cards'] if c['route']==route]
 lines+=['## '+name+'（'+str(len(cards))+' 种）','']
 for c in cards:
  level='Ⅱ' if c.get('advanced') else 'Ⅰ'
  duration='重复执行' if c['kind']=='repeat' else str(c.get('progress') or 1)+' 次'
  cond='、'.join(names[r]+'归档 ×'+str(c['requires'].count(r)) for r in names if r in c['requires']) or '无'
  sub='专业' if c.get('professional') else '下班后' if c.get('offHours') else '无'
  mind=c['support']-c['stress']
  lines+=['### '+c['id']+' '+c['name'],'',f'{level}级｜{c["hours"]} 小时｜{duration}｜购买：资金 {c["price"]}｜购买所需归档：{cond}｜副标记：{sub}｜理智影响：{mind:+d}' if mind else f'{level}级｜{c["hours"]} 小时｜{duration}｜购买：资金 {c["price"]}｜购买所需归档：{cond}｜副标记：{sub}｜理智影响：无','']
  for line in txt(g['rules'](c)).splitlines():lines+=['- '+line]
  lines+=['']
lines+=['## 事件牌（'+str(len(d['events']))+' 种）','']
for e in d['events']:
 lines+=['### '+e['name'],'',('揭示时' if e['timing']=='reveal' else '结算时')+'｜数量 '+str(e['copies']),'',e['text'],'']
out=root/'designs/escape-plan/user-card-template/全部卡牌文本审阅.md'
out.write_text('\n'.join(lines),encoding='utf8')
print(out)
print('\n'.join(lines[:24]))

