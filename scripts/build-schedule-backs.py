from pathlib import Path
root=Path(__file__).resolve().parents[1]
out=root/'designs/escape-plan/schedule-card-backs'
out.mkdir(exist_ok=True)
cards=[]
for key,name,color,tall in [('A','Ⅰ级-创意','#cf2c28',False),('B','Ⅰ级-技术','#207768',False),('C','Ⅰ级-商业','#ab6a15',False),('W','Ⅰ级-履职','#526477',False),('II','Ⅱ级','#252727',True)]:
    # The orbit is invariant under a half turn.
    svg=f'''<svg viewBox="0 0 200 {560 if tall else 280}" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(100 {280 if tall else 140})" stroke="#f5f1e9" fill="none">
    <circle r="36" stroke-width="3"/><ellipse rx="69" ry="21" transform="rotate(-35)" stroke-width="5"/>
    <path d="M-13 0H13M0 -13V13" stroke-width="4"/>
    <circle cx="56.5" cy="-39.6" r="6" fill="#f5f1e9" stroke="none"/><circle cx="-56.5" cy="39.6" r="6" fill="#f5f1e9" stroke="none"/>
    </g></svg>'''
    cards.append(f'<article class="card {"long" if tall else ""}" data-id="BACK-{key}" data-name="{name}卡背" style="--color:{color}"><div class="inner">{svg}</div></article>')
css='''*{box-sizing:border-box}body{margin:0;background:#dededb}.deck{display:flex;gap:24px;padding:24px;align-items:center}.card{width:53mm;height:74mm;flex:none;background:#252727;border-radius:12.5px;padding:11.34px;overflow:hidden}.card.long{height:148mm;background:#526477}.inner{height:100%;width:100%;background:var(--color);border-radius:4px;position:relative}.inner svg{position:absolute;left:0;top:0;width:100%;height:100%}'''
(out/'index.html').write_text('<!doctype html><html><meta charset="utf-8"><title>日程牌卡背</title><style>'+css+'</style><main class="deck">'+''.join(cards)+'</main></html>',encoding='utf8')
print(out)
