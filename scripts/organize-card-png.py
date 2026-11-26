from pathlib import Path
from PIL import Image
import json, csv, hashlib

ROOT=Path(__file__).resolve().parents[1]
folder=(ROOT/'output/卡牌PNG-定稿').resolve()
cards=json.loads((ROOT/'designs/escape-plan/user-card-template/cards.json').read_text(encoding='utf-8'))
by_id={c['id']:c for c in cards}
routes={'A':'creative','B':'technology','C':'commerce','W':'work'}
back_groups={'A':'level_1_creative','B':'level_1_technology','C':'level_1_commerce','W':'level_1_work','II':'level_2','EVENT':'event'}
counts={}
plans=[]
for src in sorted(folder.glob('*.png'),key=lambda p:p.name):
    stem=src.stem
    back=stem.startswith('BACK-')
    if back:
        group=back_groups[stem.split('-')[1]]
        card_id='BACK-'+stem.split('-')[1]
    else:
        card_id=stem.split('-')[0]
        if card_id.startswith('EV'):group='event'
        else:
            c=by_id[card_id]
            group='level_2' if c['advanced'] else 'level_1_'+routes[c['route']]
    with Image.open(src) as im:
        w,h=im.size
        dpi=im.info.get('dpi',(300,300))
        assert abs(dpi[0]-300)<.1 and abs(dpi[1]-300)<.1
    size=f'{w/300*25.4:.2f}mmx{h/300*25.4:.2f}mm'
    if group.startswith('level_1_'):
        prefix=f'level_1_card_{size}_{group.removeprefix("level_1_")}'
    else:prefix=f'{group}_card_{size}'
    if back:suffix='back'
    else:
        counts[group]=counts.get(group,0)+1
        suffix=f'{counts[group]:03d}'
    dest=folder/group/f'{prefix}_{suffix}.png'
    assert dest.resolve().is_relative_to(folder)
    assert src.resolve().is_relative_to(folder)
    assert not dest.exists(),dest
    plans.append((src,dest,card_id,w,h,hashlib.sha256(src.read_bytes()).hexdigest()))
assert len(plans)==77, len(plans)
assert len({p[1] for p in plans})==len(plans)
for src,dest,*_ in plans:
    dest.parent.mkdir(exist_ok=True)
    src.rename(dest)
for src,dest,card_id,w,h,digest in plans:
    assert hashlib.sha256(dest.read_bytes()).hexdigest()==digest
with (folder/'文件名对照.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['原文件名','新文件路径','卡牌ID','像素宽','像素高','DPI'])
    for src,dest,card_id,w,h,_ in plans:writer.writerow([src.name,dest.relative_to(folder).as_posix(),card_id,w,h,300])
(folder/'README.txt').write_text('尺寸顺序：宽 × 高；尺寸按 PNG 像素和 300 DPI 换算，保留两位小数。\n每种牌面一张 PNG，不按游戏中的印刷份数重复。每个子文件夹包含对应卡背（_back.png）。\n原牌名与新编号见 文件名对照.csv。\n',encoding='utf-8')
(ROOT/'output/卡牌PNG-整理后清单.json').write_text(json.dumps({'dpi':300,'count':len(plans),'files':[d.relative_to(folder).as_posix() for _,d,*_ in plans]},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'fronts':counts,'total':len(plans),'folder':str(folder)},ensure_ascii=False))
