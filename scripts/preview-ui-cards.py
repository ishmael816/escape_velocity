from pathlib import Path
import json
import re

root=Path(__file__).resolve().parents[1]
out=root/'designs/escape-plan/ui-card-preview'
out.mkdir(parents=True,exist_ok=True)
icons=root/'designs/escape-plan/full-deck-v32/icons'
def icon(name):
 return '<span class="icon">'+(icons/(name+'.svg')).read_text(encoding='utf8')+'</span>'
trigger_paths={
 '打出时':'<rect x="5" y="3" width="13" height="18" rx="1"/><path d="M23 9v17m-4-4 4 4 4-4M4 28h24"/>',
 '执行时':'<path d="M18 3 7 18h8l-1 11 11-16h-9z"/>',
 '归档时':'<path d="M5 17h22v11H5zM3 17l4-6h5m8 0h5l4 6M16 3v17m-4-4 4 4 4-4"/>'
}
def trigger(name):
 return '<span class="trigger" title="'+name+'"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="'+name+'">'+trigger_paths[name]+'</svg></span>'
def rule_icons(markup):
 for name in trigger_paths:
  markup=re.sub(r'(<p[^>]*>)'+name+'：',lambda m:m[1]+trigger(name)+'<span class="effect">',markup)
 return markup.replace('</p>','</span></p>')
cards=json.loads((root/'tmp/pdfs/duplex-v34/manifest.json').read_text(encoding='utf8'))['cards']
css='''
*{box-sizing:border-box}body{margin:0;background:#e6e8e7;color:#243431;font-family:"Microsoft YaHei",sans-serif}.sheet{display:flex;align-items:flex-start;gap:14mm;padding:12mm;width:max-content}.card{width:52.92mm;height:73.92mm;background:#faf9f5;border:0.45mm solid #29433e;display:flex;flex-direction:column;overflow:hidden;position:relative}.card.long{height:147.84mm}.top{height:23mm;flex-shrink:0;padding:3mm;display:flex;justify-content:space-between;align-items:flex-start;border-top:1.7mm solid #b35b48;background:#f0eee7}.badge{width:9mm;height:9mm;background:#b35b48;color:white;display:flex;align-items:center;justify-content:center}.badge .icon{width:6mm;height:6mm}.secondary{border:0.35mm solid #b35b48;color:#a74937;width:8mm;height:8mm;display:grid;place-items:center;font-size:13pt;font-weight:700}.name{display:flex;min-height:11mm;border-top:0.35mm solid #29433e;border-bottom:0.35mm solid #29433e;align-items:stretch}h2{font-size:13pt;margin:0;padding:2.6mm 2.4mm;flex:1;line-height:1.2;letter-spacing:.1mm}.count{border-left:0.35mm solid #29433e;min-width:11mm;display:grid;place-items:center;font-size:14pt;font-weight:600}.rules{padding:3mm 2.6mm;font-size:9pt;line-height:1.6}.rules p{margin:0 0 2.2mm}.rules p:last-child{margin:0}.icon{display:inline-flex;width:4mm;height:4mm;vertical-align:-.8mm}.icon svg{width:100%;height:100%}.amount{white-space:nowrap}footer{margin-top:auto;min-height:10mm;border-top:0.35mm solid #29433e;display:flex;align-items:center;padding:2mm 2.5mm;gap:2mm;font-size:11pt;font-weight:600}.needs{display:flex;gap:.3mm}.needs .icon{width:3.7mm;height:3.7mm}.mind{margin-left:auto;display:flex;align-items:center;gap:.7mm}.long .top{height:56mm}.long .rules{font-size:10.5pt;line-height:1.75;padding-top:5mm}.long .rules p+p{border-top:.25mm solid #c9ceca;padding-top:4mm;margin-top:4mm}.storage{position:absolute;top:33mm;left:3mm;display:flex;gap:3mm}.storage span{display:block;width:9mm;height:9mm;border:.35mm solid #b35b48;background:#faf9f5}.long .name{min-height:13mm}.long h2{padding-top:3.5mm}.long footer{min-height:12mm}@media print{@page{size:A4;margin:10mm}body{background:white}.sheet{padding:0;gap:10mm}.card{print-color-adjust:exact}}
'''
parts=[]
css+=' .rules p{display:grid;grid-template-columns:5mm 1fr;gap:1.5mm;align-items:start}.trigger{display:inline-flex;width:5mm;height:5mm;color:#29433e;margin-top:.3mm}.trigger svg{width:100%;height:100%}.effect{min-width:0}.secondary .icon{width:5mm;height:5mm}'
for c in cards:
 if c['id'] not in ['A04','A09']:continue
 long=c['hours']==8
 count='' if c['kind']=='repeat' else '<div class="count">'+str(c['progress'])+'</div>'
 storage='<div class="storage"><span></span><span></span></div>' if long else ''
 mind=c['support']-c['stress']
 mind_html=f'<span class="mind">{icon("heart")}{mind:+d}</span>' if mind else ''
 subtag='shield' if c.get('professional') else 'off' if c.get('offHours') else None
 subtag_html=f'<div class="secondary">{icon(subtag)}</div>' if subtag else ''
 parts.append(f'<article id="{c["id"]}" class="card {"long" if long else ""}"><div class="top"><div class="badge">{icon(c["route"])}</div>{subtag_html}</div>{storage}<div class="name"><h2>{c["name"]}</h2>{count}</div><div class="rules">{rule_icons(c["rulesHtml"])}</div><footer><span class="amount">{icon("coin")}{c["price"]}</span><span class="needs">{"".join(icon(x) for x in c["requires"])}</span>{mind_html}</footer></article>')
(out/'index.html').write_text('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>日程牌 · 纯 UI 样稿</title><style>'+css+'</style><main class="sheet">'+''.join(parts)+'</main></html>',encoding='utf8')
print(out/'index.html')
