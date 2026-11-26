"""Re-impose the approved game art and original card fronts for two portrait A4s per board."""
from io import BytesIO
from pathlib import Path
from collections import Counter
from itertools import combinations
import json, math
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/two-player-v33'
TMP=ROOT/'tmp/pdfs/two-player-v33'
FINAL=OUT/'04-two-player-double-size-20p-A4.pdf'
ART=ROOT/'designs'
P=6
BW,BH=392.,285.8
TW=199.
OV=6.
S=.84
W,H=round(63*S,2),round(88*S,2)
assert 2*TW-OV==BW
R=Image.Resampling.LANCZOS
def px(v):return round(v*P)
def pb(v):return tuple(px(x) for x in v)
def put(dest,part,x,y,w,h):
    box=pb((x,y,x+w,y+h))
    dest.paste(part.resize((box[2]-box[0],box[3]-box[1]),R),box)
def inkpaste(dest,art,cx,cy,w,h):
    ow,oh=art.size
    sc=min(px(w)/ow,px(h)/oh)
    img=art.resize((max(1,round(ow*sc)),max(1,round(oh*sc))),R)
    arr=np.asarray(img.convert('RGB'),dtype=np.float32)
    lum=arr@np.array([.299,.587,.114])
    alpha=np.clip((223-lum)/67,0,1)
    mask=Image.fromarray(np.uint8(alpha*255))
    dest.paste(img,(px(cx)-img.width//2,px(cy)-img.height//2),mask)
def rule(d,pts,color='#ab9781',width=.24):
    d.line(pb(pts),fill=color,width=max(1,px(width)))
def outline(d,box,color='#a8957d',width=.23,radius=1):
    d.rounded_rectangle(pb(box),radius=px(radius),outline=color,width=max(1,px(width)))
def paper(w,h):
    # A single quiet field, sampled from the approved empty archive bay.
    patch=rawcrop((605,215,666,268))
    patch=patch.resize((px(26),px(23)),R)
    im=Image.new('RGB',(px(w),px(h)))
    for y in range(0,im.height,patch.height):
        for x in range(0,im.width,patch.width):
            pt=patch if (x//patch.width)%2==0 else ImageOps.mirror(patch)
            if (y//patch.height)%2:pt=ImageOps.flip(pt)
            im.paste(pt,(x,y))
    return im
raw=Image.open(ART/'player-panel-window-v33.png').convert('RGB')
def rawcrop(b):
    return raw.crop(tuple(round(v*scale) for v,scale in zip(b,(raw.width/685,raw.height/370)*2)))
# The press plates hold the registered three-row grid: 63 by 88 mm per cell.
press=PdfReader(OUT/'02-two-player-boards-press.pdf')
xp=next(iter(press.pages[0]['/Resources']['/XObject'].values())).get_object()
registered=Image.open(BytesIO(xp.get_data())).convert('RGB')
assert registered.size==(612*4,333*4)
def reg(b):return registered.crop(tuple(round((v+3)*4) for v in b))
def player():
    im=paper(BW,BH);d=ImageDraw.Draw(im)
    x=(BW-7*W)/2;y=10.7
    # Retain the actual registered calendar in one piece incl. Sunday's lock,
    # the dotted midline, the printed +2, and all seven night cost strips.
    put(im,reg((12,47,453,311)),x,y,7*W,3*H)
    put(im,reg((0,47,12,311)),0,y,x,3*H)
    # Original outer illustration, without the old resource bay.
    put(im,rawcrop((675,77,685,347)),x+7*W,y,x,3*H)
    # Render original glyphs at their natural aspect ratios; the two weekend
    # days share one v0.33 action, while the Saturday inspection is independent.
    action=[(48,30,74,54),(116,30,141,54),(182,30,208,54),
            (249,30,275,54),(318,30,344,54),(419,30,442,54)]
    for i,b in enumerate(action):
        a=x+i*W
        end=x+(i+1 if i<5 else 7)*W
        inkpaste(im,rawcrop(b),(a+end)/2,3.47,9.8,6)
        rule(d,(a,.55,end,.55))
        rule(d,(a,6.65,end,6.65))
        rule(d,(a,.55,a,6.65))
    rule(d,(x+7*W,.55,x+7*W,6.65))
    for a,b in [(x,x+5*W),(x+5*W,x+6*W)]:
        cx=(a+b)/2
        rule(d,(a+1,10.25,a+1,8.72,cx-2.7,8.72))
        rule(d,(cx+2.7,8.72,b-1,8.72,b-1,10.25))
        inkpaste(im,rawcrop((185,60,205,74)),cx,8.68,5.2,3.7)
    # Drawers below the calendar. Two long cards can lie here independently.
    fy=232.70; fw=148.80; fh=53.10
    for bx,source,mark in [(9.4,(466,135,530,311),(544,160,562,177)),
                            (166.5,(535,135,599,311),(624,159,645,177))]:
        well=reg(source).transpose(Image.Transpose.ROTATE_90)
        put(im,well,bx,fy,fw,fh)
        inkpaste(im,rawcrop(mark),bx-4.25,fy+fh/2,7.4,7.4)
    # Keep all three printed cues with their original icons and formulae,
    # alongside separate open space for money/resources and wage cubes.
    ax=319.0;end=390.
    for box in ((ax,241.7,end,262.2),(ax,263.2,end,284.8)):
        outline(d,box,radius=1.6)
    inkpaste(im,rawcrop((518,26,667,49)),(ax+end)/2,236.95,67,7.65)
    inkpaste(im,rawcrop((516,53,540,75)),ax+6.8,247.1,8.8,8.6)
    inkpaste(im,rawcrop((518,108,664,130)),(ax+end)/2,268.4,63,8)
    rule(d,(ax+1,273.4,end-1,273.4))
    inkpaste(im,rawcrop((521,135,539,152)),ax+6.5,279,5,5)
    assert fy>=y+3*H and fy+fh<=BH and fw>=2*H and fh>=W
    return im

def market():
    art=Image.open(ART/'public-market-window-v33.png').convert('RGB')
    layout=json.loads((ROOT/'tmp/pdfs/market-compact-geometry.json').read_text())
    sx,sy=art.width/666,art.height/302
    dark=np.asarray(art.convert('L'))<159
    def edge(center,profile,rev):
        cand=range(round(center)-6,round(center)+7)
        return next(i for i in (reversed(cand) if rev else cand) if profile[i]>.28)
    im=paper(BW,BH);d=ImageDraw.Draw(im)
    rule(d,(158.55,2.7,158.55,283.1),'#aa9b82',.32)
    rule(d,(160.1,230.14,389.8,230.14),'#aa9b82',.32)
    wells=[]
    for well in layout['wells']:
        name=well['name'];x=(well['x']+3)*sx;y=(well['y']+3)*sy
        w=well['width']*sx;h=well['height']*sy
        v=dark[round(y+.19*h):round(y+.81*h),:].mean(axis=0)
        z=dark[:,round(x+.19*w):round(x+.81*w)].mean(axis=1)
        l,r=edge(x,v,False),edge(x+w,v,True)
        t,b=edge(y,z,False),edge(y+h,z,True)
        patch=art.crop((l-1,t-1,r+2,b+2))
        if name.startswith('II '):
            i=0 if 'draw' in name else int(name[-1])
            dest=(4.3,4.65+55.5*i,149.8,54.5);cw,ch=2*H,W
            patch=patch.transpose(Image.Transpose.ROTATE_90)
        elif name.startswith('event'):
            i=['event draw','event active','event discard'].index(name)
            dest=(160.55+76.0*i,231.4,74.95,54.08);cw,ch=H,W
            if i==1:patch=patch.transpose(Image.Transpose.ROTATE_90)
        else:
            col='WABC'.index(name[0])
            row=0 if 'draw' in name else int(name[-1])
            dest=(165.8+56.3*col,2.35+76.04*row,54.45,75.25);cw,ch=W,H
        a,b,w,h=dest
        assert w-.85>=cw and h-.85>=ch and a>=0 and b>=0 and a+w<=BW and b+h<=BH
        put(im,patch,*dest);wells.append(dest)
    assert len(wells)==20
    for (a,b,w,h),(A,B,F,G) in combinations(wells,2):
        assert a+w<=A or A+F<=a or b+h<=B or B+G<=b
    return im

def get_faces():
    cards=json.loads((ART/'escape-plan/full-deck-v32/manifest.json').read_text(encoding='utf8'))['cards']
    old=next(z['placements'] for z in json.loads((ROOT/'output/pdf/print-dimensions-verified.json').read_text(encoding='utf8')) if z['cards']==236)
    full=PdfReader(OUT/'01-two-player-complete-A4.pdf')
    faces={}
    for n in range(1,34):
        page=full.pages[29+n]
        ops=page.get_contents().operations; objs=page['/Resources']['/XObject']
        draw=[(i,a[0]) for i,(a,op) in enumerate(ops) if op==b'Do']
        planned=[v for v in old if v['page']==n]
        assert len(planned)==len(draw)
        for (i,key),v in zip(draw,planned):
            m=next(a for a,o in reversed(ops[:i]) if o==b'cm')
            assert max(abs(float(m[k])/mm-v[name]) for k,name in ((0,'widthMm'),(3,'heightMm'),(4,'xMm'),(5,'yMm')))<.002
            if v['id'] not in faces:
                data=objs[key].get_data();assert data.startswith(b'\xff\xd8')
                faces[v['id']]=ImageReader(BytesIO(data))
    assert set(faces)=={c['id'] for c in cards}
    return cards,faces

cv=Canvas(str(FINAL),pagesize=(210*mm,297*mm),pageCompression=1)
cv.setTitle('第二宇宙速度 · 双人拼接版（20 页 A4）')
cv.setAuthor('第二宇宙速度')
def line(x,y,u,v,weight=.24):
    cv.setLineWidth(weight);cv.setStrokeColorRGB(.36,.39,.41)
    cv.line(x*mm,y*mm,u*mm,v*mm)
def book(i,label):
    cv.bookmarkPage('pg'+str(i));cv.addOutlineEntry(label,'pg'+str(i))
def tile(img,label,tag,n):
    yy=(297-BH)/2;xx=(210-TW)/2
    for side in range(2):
        book(n+side,label+(' · 左' if side==0 else ' · 右'))
        k=0 if side==0 else TW-OV
        cv.saveState()
        path=cv.beginPath();path.rect(xx*mm,yy*mm,TW*mm,BH*mm)
        cv.clipPath(path,stroke=0,fill=0)
        cv.drawImage(img,(xx-k)*mm,yy*mm,BW*mm,BH*mm)
        cv.restoreState()
        for a,dx in ((xx,-1),(xx+TW,1)):
            for b,dy in ((yy,-1),(yy+BH,1)):
                line(a+.20*dx,b,a+1.60*dx,b)
                line(a,b+.20*dy,a,b+1.60*dy)
        # Top/bottom marks identify the *same* joint on both pages.
        k2=xx+(TW-OV if side==0 else 0)
        for b,dy in ((yy,-1),(yy+BH,1)):
            line(k2,b+.12*dy,k2,b+2.15*dy,.39)
        cv.setFillColorRGB(.29,.32,.35);cv.setFont('Helvetica',5)
        cv.drawCentredString(105*mm,(yy-1.85)*mm,tag+'   /   '+('L' if side==0 else 'R')+'   /   '+str(n+side).zfill(2))
        cv.showPage()

player_art=player();market_art=market()
for name,img in [('player',player_art),('market',market_art)]:
    thumb=img.copy();thumb.thumbnail((790,575),R);thumb.save(TMP/f'spread-{name}-proof.jpg',quality=90)
player_img=ImageReader(player_art);market_img=ImageReader(market_art)
tile(player_img,'玩家一','PLAYER 01',1);tile(player_img,'玩家二','PLAYER 02',3);tile(market_img,'公共市场','MARKET',5)

cards,faces=get_faces()
byid={c['id']:c for c in cards}
def copies(c):
    if c['route']=='E':return c['copies']
    assert c['copies']==4;return 2
def grp(fn):return [c['id'] for c in cards if fn(c) for _ in range(copies(c))]
longs=grp(lambda c:c['heightMm']==176)
shorts=grp(lambda c:c['heightMm']==88 and c['route']!='E')
events=grp(lambda c:c['route']=='E')
assert (len(shorts),len(longs),len(events))==(82,30,12)
shorts+=events
allplans=[]
def place(id,x,y,rot,plan):
    h=byid[id]['heightMm']*S
    ww,hh=(h,W) if rot else (W,h)
    assert min(x,y,210-x-ww,297-y-hh)>5
    for _,a,b,aw,ah,_ in plan:
        assert min(a+aw,x+ww)-max(a,x)<.00001 or min(b+ah,y+hh)-max(b,y)<.00001
    cv.saveState()
    cv.translate((x+(ww if rot else 0))*mm,y*mm)
    if rot:cv.rotate(90)
    cv.drawImage(faces[id],0,0,W*mm,h*mm)
    cv.restoreState()
    cv.setStrokeColorRGB(.48,.50,.50);cv.setLineWidth(.15)
    cv.rect(x*mm,y*mm,ww*mm,hh*mm,stroke=1,fill=0)
    plan.append((id,x,y,ww,hh,rot))
def ticks(x,y,columns,rows,w,h):
    for i in range(columns+1):
        for a,s in ((y,-1),(y+rows*h,1)):
            line(x+i*w,a+s*.12,x+i*w,a+s*.96)
    for i in range(rows+1):
        for a,s in ((x,-1),(x+w*columns,1)):
            line(a+s*.12,y+i*h,a+s*.96,y+i*h)
for n in range(14):
    book(7+n,'牌面 · '+str(n+1)+' / 14')
    plan=[];nlong=2 if n<12 else 3
    x=(210-3*W)/2;bot=(297-(3*H+2+W))/2;gy=bot+W+2
    for col in range(3):
        if col<nlong:
            place(longs.pop(0),x+col*W,gy+H,False,plan)
            place(shorts.pop(0),x+col*W,gy,False,plan)
        else:
            for row in reversed(range(3)):
                place(shorts.pop(0),x+col*W,gy+row*H,False,plan)
    bx=x
    for j in range(2):place(shorts.pop(0),bx+H*j,bot,True,plan)
    ticks(x,gy,3,3,W,H);ticks(bx,bot,2,1,H,W)
    # Calibration and folio in the blank outer margin, not on a face.
    cv.saveState();cv.translate(189*mm,(297/2)*mm);cv.rotate(90)
    cv.setFillColorRGB(.31,.33,.34);cv.setFont('Helvetica',6)
    cv.drawCentredString(0,5*mm,f'A4   /   100%   /   {7+n:02d} OF 20')
    line(-25,0,25,0,.45)
    for a in (-25,25):line(a,-.8,a,.8,.4)
    cv.setFont('Helvetica',6);cv.drawCentredString(0,1.1*mm,'50 mm')
    cv.restoreState()
    allplans.append(plan);cv.showPage()
cv.save()
assert not shorts and not longs
assert Counter(it[0] for pg in allplans for it in pg)==Counter({c['id']:copies(c) for c in cards})
# Independently inspect the physical coordinates of the written PDF, including
# every rotated face; do not rely on print-dialog or image DPI metadata.
def product(m,n):
    a,b,c,d,e,f=m;A,B,C,D,E,F=n
    return (a*A+c*B,b*A+d*B,a*C+c*D,b*C+d*D,a*E+c*F+e,b*E+d*F+f)
def boxes(pg):
    stack=[];m=(1,0,0,1,0,0);out=[]
    for a,op in pg.get_contents().operations:
        if op==b'q':stack.append(m)
        elif op==b'Q':m=stack.pop()
        elif op==b'cm':m=product(m,tuple(map(float,a)))
        elif op==b'Do':
            A,B,C,D,E,F=m
            xx=[E,E+A,E+C,E+A+C];yy=[F,F+B,F+D,F+B+D]
            out.append((min(xx)/mm,min(yy)/mm,(max(xx)-min(xx))/mm,(max(yy)-min(yy))/mm))
    return out
doc=PdfReader(FINAL)
assert len(doc.pages)==20
for i,pg in enumerate(doc.pages):
    assert abs(float(pg.mediabox.width)/mm-210)<.001 and abs(float(pg.mediabox.height)/mm-297)<.001
    got=boxes(pg)
    if i<6:
        assert len(got)==1
        checks=[((210-TW)/2-(TW-OV if i%2 else 0),(297-BH)/2,BW,BH)]
    else:checks=[p[1:5] for p in allplans[i-6]]
    assert len(got)==len(checks)
    for a,b in zip(got,checks):assert max(abs(u-v) for u,v in zip(a,b))<.002
print(FINAL,FINAL.stat().st_size,'bytes; 20 A4 pages; 124 calibrated fronts; 6 mm shared seams.')
