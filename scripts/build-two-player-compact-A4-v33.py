"""A4 reduced two-player table set. Use the already registered v0.33 press plates
and the actual current card faces (including corrected v0.33 inspection events).
"""
from io import BytesIO
from collections import Counter
from pathlib import Path
import json
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader,PdfWriter,Transformation
from pypdf.generic import RectangleObject

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/two-player-v33'
FINAL=OUT/'03-two-player-compact-6p-A4.pdf'
S=.42
W,H=63*S,88*S
full=PdfReader(OUT/'01-two-player-complete-A4.pdf')
press=PdfReader(OUT/'02-two-player-boards-press.pdf')
cards=json.loads((ROOT/'designs/escape-plan/full-deck-v32/manifest.json').read_text(encoding='utf8'))['cards']
byid={c['id']:c for c in cards}
verified=json.loads((ROOT/'output/pdf/print-dimensions-verified.json').read_text(encoding='utf8'))
old=next(z['placements'] for z in verified if z['cards']==236)
face={}
for n in range(1,34):
 p=full.pages[29+n];ops=p.get_contents().operations
 objs=p['/Resources']['/XObject']
 draws=[(i,a[0]) for i,(a,op) in enumerate(ops) if op==b'Do']
 plans=[v for v in old if v['page']==n]
 assert len(draws)==len(plans)
 for (i,key),v in zip(draws,plans):
  m=next(a for a,o in reversed(ops[:i]) if o==b'cm')
  assert max(abs(float(m[k])/mm-v[name]) for k,name in ((0,'widthMm'),(3,'heightMm'),(4,'xMm'),(5,'yMm')))<.002
  if v['id'] in face:continue
  jpg=objs[key].get_data()
  assert jpg.startswith(b'\xff\xd8')
  face[v['id']]=ImageReader(BytesIO(jpg))
assert set(face)==set(byid)
def copies(c):
 if c['route']=='E':return c['copies']
 assert c['copies']==4;return c['copies']//2
def group(fn):
 return [c['id'] for c in cards if fn(c) for i in range(copies(c))]
short=group(lambda c:c['heightMm']==88 and c['route']!='E')
long=group(lambda c:c['heightMm']==176)
events=group(lambda c:c['route']=='E')
assert (len(short),len(long),len(events))==(82,30,12)
mem=BytesIO()
cv=Canvas(mem,pagesize=(297*mm,210*mm),pageCompression=1)
for n in range(3):
 cv.setPageSize((297*mm,210*mm));cv.showPage()
def line(x,y,u,v,weight=.18):
 cv.setLineWidth(weight);cv.setStrokeColorRGB(.42,.44,.45)
 cv.line(x*mm,y*mm,u*mm,v*mm)
def cutrect(x,y,w,h):
 cv.setLineWidth(.15);cv.setStrokeColorRGB(.49,.50,.51)
 cv.rect(x*mm,y*mm,w*mm,h*mm,stroke=1,fill=0)
def guides(x,y,cols,rows,w,h):
 for i in range(cols+1):
  X=x+i*w
  for Y,sgn in [(y,-1),(y+rows*h,1)]:
   line(X,Y+sgn*.15,X,Y+sgn*.85)
 for i in range(rows+1):
  Y=y+i*h
  for X,sgn in [(x,-1),(x+w*cols,1)]:
   line(X+sgn*.25,Y,X+sgn*1.35,Y)
def place(id,x,y,rot,placed):
 height=byid[id]['heightMm']*S
 ww,hh=(height,W) if rot else (W,height)
 assert x>=5 and y>=5 and x+ww<=205 and y+hh<=292
 for _,a,b,aw,ah,_ in placed:
  assert min(a+aw,x+ww)-max(a,x)<.0001 or min(b+ah,y+hh)-max(b,y)<.0001
 cv.saveState()
 if rot:
  cv.translate((x+ww)*mm,y*mm);cv.rotate(90)
 else:cv.translate(x*mm,y*mm)
 cv.drawImage(face[id],0,0,W*mm,height*mm)
 cv.restoreState();cutrect(x,y,ww,hh)
 placed.append((id,x,y,ww,hh,rot))
# Seven columns of upright cards; turn the 1–3 remaining cards across the foot
# of each sheet. Every sheet keeps design pairs intact, all events stay upright.
sheets=[]
x=(210-7*W)/2
bottom=(297-(7*H+.9+W))/2
y=bottom+W+.9
for n in range(3):
 cv.setPageSize((210*mm,297*mm))
 placed=[];reserved={};cc=long[n*10:n*10+10]
 for i,id in enumerate(cc):
  col,row=(i,0) if i<7 else (i-7,2)
  reserved[row,col]=id;reserved[row+1,col]=None
 if n==2:
  for i,id in enumerate(events):reserved[5+i//6,i%6]=id
 sn=[30,32,20][n];active=short[:sn];del short[:sn]
 for row in range(7):
  for col in range(7):
   id=reserved[(row,col)] if (row,col) in reserved else active.pop(0)
   if id is None:continue
   h=byid[id]['heightMm']*S
   place(id,x+col*W,y+(7-row)*H-h,False,placed)
 # Ticks outside the grid; the bottom strip has its own cutting lines.
 guides(x,y,7,7,W,H)
 assert len(active)==[1,3,3][n]
 for i,id in enumerate(active):place(id,x+i*H,bottom,True,placed)
 guides(x,bottom,len(active),1,H,W)
 cv.setFont('Helvetica',6);cv.setFillColorRGB(.31,.34,.35)
 cv.drawRightString(197.5*mm,(bottom+13.4)*mm,'A4   /   100%   /   '+str(n+4)+' OF 6')
 xx=177.5; yy=bottom+7.1
 line(xx,yy,xx+20,yy,.38)
 for t in (xx,xx+20):line(t,yy-.8,t,yy+.8,.38)
 cv.setFont('Helvetica',5.8);cv.drawCentredString((xx+10)*mm,(yy+1.5)*mm,'20 mm')
 sheets.append(placed);cv.showPage()
cv.save();mem.seek(0)
assert not short
expected=Counter({c['id']:copies(c) for c in cards})
assert Counter(z[0] for sheet in sheets for z in sheet)==expected
r=PdfReader(mem);out=PdfWriter()
names=['玩家版图 · 1','玩家版图 · 2','公共市场','卡牌 · 1','卡牌 · 2','卡牌 · 3（含事件）']
for n,p in enumerate(r.pages):
 dest=out.add_page(p)
 if n<3:
  src=press.pages[n]; trim=src.trimbox
  w,h=float(trim.width)/mm,float(trim.height)/mm
  left,bottom=float(trim.left),float(trim.bottom)
  assert abs(w-[606,606,660][n])<.001
  src.cropbox=RectangleObject(trim)
  transform=Transformation((S,0,0,S,(297-w*S)/2*mm-left*S,(210-h*S)/2*mm-bottom*S))
  dest.merge_transformed_page(src,transform,over=False,expand=False)
 out.add_outline_item(names[n],n)
out.add_metadata({'/Title':'第二宇宙速度 · 双人精简 A4（6 页）','/Author':'第二宇宙速度'})
with FINAL.open('wb') as f:out.write(f)
out.close()
# Independently read the rendered placement matrices from the finished PDF.
def mul(a,b):
 a1,b1,c1,d1,e1,f1=a; A,B,C,D,E,F=b
 return (a1*A+c1*B,b1*A+d1*B,a1*C+c1*D,b1*C+d1*D,a1*E+c1*F+e1,b1*E+d1*F+f1)
def boxes(p):
 stack=[];m=(1,0,0,1,0,0);found=[]
 for v,k in p.get_contents().operations:
  if k==b'q':stack.append(m)
  elif k==b'Q':m=stack.pop()
  elif k==b'cm':m=mul(m,tuple(map(float,v)))
  elif k==b'Do':
   a,b,c,d,e,f=m
   px=[e,e+a,e+c,e+a+c];py=[f,f+b,f+d,f+b+d]
   found.append((min(px)/mm,min(py)/mm,(max(px)-min(px))/mm,(max(py)-min(py))/mm))
 return found
final=PdfReader(FINAL)
assert len(final.pages)==6
for i,p in enumerate(final.pages):
 size=(float(p.mediabox.width)/mm,float(p.mediabox.height)/mm)
 assert all(abs(a-b)<.002 for a,b in zip(size,(297,210) if i<3 else (210,297)))
 actual=boxes(p)
 if i<3:assert len(actual)==1
 else:
  plan=sheets[i-3];assert len(actual)==len(plan)
  for a,(_,x,y,w,h,_) in zip(actual,plan):
   assert max(abs(u-v) for u,v in zip(a,(x,y,w,h)))<.002
print(FINAL,FINAL.stat().st_size)
print('Sheets by actual card count:', [len(s) for s in sheets],'; days / events: 112 / 12.')
print('Shared scale:',S,'; physical wells and cards (mm):',W,H,2*H)
