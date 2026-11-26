from pathlib import Path
import ast,json
from io import BytesIO
from collections import Counter
from PIL import Image
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader,PdfWriter,Transformation
from pypdf.generic import RectangleObject
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/two-player-v33';ART=ROOT/'designs'
source=ast.parse((ROOT/'scripts/build-two-player-spread-A4-v33.py').read_text(encoding='utf8'))
exec(compile(ast.Module(body=[n for n in source.body if isinstance(n,ast.FunctionDef) and n.name in ('get_faces','boxes','product')],type_ignores=[]),'<shared>','exec'))
cards,faces=get_faces();byid={c['id']:c for c in cards}
def copies(c):return c['copies'] if c['route']=='E' else c['copies']//2
longs=[c['id'] for c in cards if c['heightMm']==176 for _ in range(copies(c))]
shorts=[c['id'] for c in cards if c['heightMm']==88 for _ in range(copies(c))]
buf=BytesIO();cv=Canvas(buf,pagesize=(297*mm,420*mm))
press=PdfReader(OUT/'02-two-player-boards-press.pdf')
tiles=[]
for b in range(3):
 w,h=[(606,327),(606,327),(660,296)][b];tw=(w+16)/3
 for j in range(3):
  x=(297-tw)/2;y=(420-h)/2;start=j*(tw-8)
  cv.setPageSize((297*mm,420*mm))
  cv.setFont('Helvetica',8);cv.drawCentredString(148.5*mm,(y-7)*mm,f'{"PLAYER "+str(b+1) if b<2 else "MARKET"} / {j+1} OF 3 / 100%')
  cv.setLineWidth(.3)
  for X in (x,x+tw):
   for Y in (y,y+h):
    cv.line((X-2)*mm,Y*mm,(X+2)*mm,Y*mm);cv.line(X*mm,(Y-2)*mm,X*mm,(Y+2)*mm)
  tiles.append((b,x,y,start,tw,h));cv.showPage()
plans=[]
for n in range(9):
 cv.setPageSize((420*mm,297*mm));plan=[]
 for col in range(6):
  x=21+col*63;y=16.5
  if col<(3 if n<8 else 6):
   id=longs.pop(0);cv.drawImage(faces[id],x*mm,(y+88)*mm,63*mm,176*mm);plan.append((id,x,y+88,63,176))
   rows=[0]
  else:rows=[2,1,0]
  for row in rows:
   if not shorts:continue
   id=shorts.pop(0);Y=y+row*88
   cv.drawImage(faces[id],x*mm,Y*mm,63*mm,88*mm);plan.append((id,x,Y,63,88))
 for id,x,y,w,h in plan:
  cv.setLineWidth(.15);cv.rect(x*mm,y*mm,w*mm,h*mm)
 cv.setFont('Helvetica',7);cv.drawString(21*mm,9*mm,f'A3 / 100% / {10+n} OF 18')
 cv.line(320*mm,9*mm,370*mm,9*mm)
 for xx in (320,370):cv.line(xx*mm,8*mm,xx*mm,10*mm)
 cv.drawString(338*mm,11*mm,'50 mm')
 plans.append(plan);cv.showPage()
cv.save();assert not longs and not shorts
assert Counter(x[0] for p in plans for x in p)==Counter({c['id']:copies(c) for c in cards})
r=PdfReader(buf);out=PdfWriter()
for i,p in enumerate(r.pages):
 dest=out.add_page(p)
 if i<9:
  b,x,y,start,tw,h=tiles[i];src=press.pages[b]
  t=src.trimbox;left=float(t.left)+start*mm;bottom=float(t.bottom)
  src.cropbox=RectangleObject((left,bottom,left+tw*mm,bottom+h*mm))
  dest.merge_transformed_page(src,Transformation((1,0,0,1,x*mm-left,y*mm-bottom)),over=False)
 out.add_outline_item(('玩家 '+str(i//3+1) if i<6 else '市场')+' · '+str(i%3+1) if i<9 else '牌面 · '+str(i-8),i)
out.add_metadata({'/Title':'第二宇宙速度 · 原尺寸 A3 · 双人 18 页'})
final=OUT/'05-two-player-original-size-18p-A3.pdf'
out.write(final);out.close()
check=PdfReader(final);assert len(check.pages)==18
for i,pg in enumerate(check.pages):
 size=(297,420) if i<9 else (420,297)
 assert max(abs(float(v)/mm-s) for v,s in zip((pg.mediabox.width,pg.mediabox.height),size))<.002
 if i>=9:
  got=boxes(pg);assert len(got)==len(plans[i-9])
  for a,b in zip(got,plans[i-9]):assert max(abs(v-u) for v,u in zip(a,b[1:]))<.002
import pypdfium2 as pdfium
pdf=pdfium.PdfDocument(final)
contact=Image.new('RGB',(900,720),'white')
for i,pg in enumerate(pdf):
 im=pg.render(scale=.5).to_pil().convert('RGB');im.thumbnail((148,235))
 contact.paste(im,((i%6)*150,(i//6)*240))
contact.save(ROOT/'tmp/pdfs/a3-original-proof.jpg')
print(final,'18 pages; 124 fronts; original dimensions verified')

