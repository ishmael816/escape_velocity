from pathlib import Path
import json,math,collections
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfReader
import pypdfium2 as pdfium
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];TMP=ROOT/'tmp/pdfs/duplex-v34'
OUT=ROOT/'output/pdf/two-player-v34';OUT.mkdir(parents=True,exist_ok=True)
FILE=OUT/'second-escape-two-player-A3-duplex.pdf'
data=json.loads((TMP/'manifest.json').read_text(encoding='utf8'))
for c in data['cards']:Image.open(TMP/(c['id']+'.png')).convert('RGB').save(TMP/(c['id']+'.jpg'),quality=96,subsampling=0)
Image.open(ROOT/'designs/player-panel-390x290-v33.png').convert('RGB').save(TMP/'board.jpg',quality=96,subsampling=0)
pdfmetrics.registerFont(TTFont('CN','C:/Windows/Fonts/msyh.ttc'))
pdfmetrics.registerFont(TTFont('CNB','C:/Windows/Fonts/msyhbd.ttc'))
W,H=52.92,73.92
cv=Canvas(str(FILE),pagesize=(420*mm,297*mm),pageCompression=1)
cv.setTitle('第二宇宙速度 · 双人 A3 双面打印 · 0.34.0')
palette={'W':'#354b60','A':'#944e3d','B':'#22675e','C':'#916722','II':'#263e37','E':'#55465f'}
def fill(col):cv.setFillColor(HexColor(col))
def stroke(col):cv.setStrokeColor(HexColor(col))
def rect(x,y,w,h,col):fill(col);cv.rect(x*mm,y*mm,w*mm,h*mm,fill=1,stroke=0)
def line(x,y,xx,yy,col='#b6a78b',width=.4):stroke(col);cv.setLineWidth(width);cv.line(x*mm,y*mm,xx*mm,yy*mm)
def text(s,x,y,size=10,font='CN',col='#2b3430'):
 fill(col);cv.setFont(font,size);cv.drawCentredString(x*mm,y*mm,s)
def para(s,x,top,w,size=9.5,bold=False,center=False):
 p=Paragraph(s,ParagraphStyle('p',fontName='CNB' if bold else 'CN',fontSize=size,leading=size*1.52,textColor=HexColor('#303731'),alignment=1 if center else 0,wordWrap='CJK'))
 aw,ah=p.wrap(w*mm,500*mm);p.drawOn(cv,x*mm,top*mm-ah);return ah/mm
def orbit(x,y,scale=1):
 cv.saveState();cv.translate(x*mm,y*mm);cv.rotate(29);cv.scale(scale,scale)
 stroke('#dec9a0');cv.setLineWidth(.7);cv.ellipse(-14*mm,-5*mm,14*mm,5*mm,stroke=1,fill=0);cv.circle(0,0,3.8*mm,stroke=1,fill=0)
 fill('#dec9a0');cv.circle(11*mm,3.2*mm,.85*mm,fill=1,stroke=0);cv.circle(-11*mm,-3.2*mm,.85*mm,fill=1,stroke=0);cv.restoreState()
def back(w,h,kind):
 bg=palette[kind];rect(0,0,w,h,bg)
 rgb=HexColor(bg);muted='#'+''.join(f'{round(v*255*.82+255*.18):02x}' for v in (rgb.red,rgb.green,rgb.blue))
 cv.saveState();p=cv.beginPath();p.rect(2*mm,2*mm,(w-4)*mm,(h-4)*mm);cv.clipPath(p,stroke=0)
 for a in range(-200,250,8):
  line(a,0,a+h,h,muted,.27);line(a,0,a-h,h,muted,.27)
 cv.restoreState()
 for inset in (2.5,3.5):
  stroke('#cbb78e');cv.setLineWidth(.38);cv.rect(inset*mm,inset*mm,(w-2*inset)*mm,(h-2*inset)*mm,stroke=1,fill=0)
 rect(w/2-17,h/2-12,34,24,bg);orbit(w/2,h/2)
def boardback():
 rect(0,0,390,290,'#233734')
 stroke('#68796d');cv.setLineWidth(.65);cv.rect(6*mm,6*mm,378*mm,278*mm,fill=0,stroke=1)
 orbit(195,152,1.7);text('第二宇宙速度',195,128,17,'CN','#cabb9d')
events={}
for s in (ROOT/'docs/rulebook-current.md').read_text(encoding='utf8').splitlines():
 cols=[v.strip() for v in s.split('|')]
 if len(cols)==6 and cols[2].isdigit():events[cols[1]]=(cols[3],cols[4])
def eventface(e):
 rect(0,0,W,H,'#fbf5e8');stroke('#a795b0');cv.setLineWidth(.65);cv.rect(2.5*mm,2.5*mm,(W-5)*mm,(H-5)*mm,fill=0,stroke=1)
 timing,body=events[e['name']]
 if e['id']=='inspection':body='锁定日程后掷 D6，检查对应工作日白天。首查命中者最多追查一次；落空或重复即停止，各玩家分别判定。'
 if e['id'] in ['screenshot','tea']:body='先进行普通查岗。'+body
 text(timing,W/2,H-9,7.3,'CN','#76627b')
 titles={'frontdesk':'前台说领导<br/>已经进电梯了','tea':'检查完了<br/>老板请喝奶茶','midnight':'制作人凌晨三点<br/>的顿悟','void':'突如其来的<br/>巨型虚无感','screenshot':'幸好提前<br/>截了工作截图','legs':'带薪拉屎超时<br/>引起腿麻'}
 th=para(titles.get(e['id'],e['name']),5,H-16,W-10,11.8,True,True)
 ruley=H-18-th;line(12,ruley,W-12,ruley,'#b9a38d',.6)
 bh=para(body.rstrip('。')+'。',5.5,ruley-5,W-11,9.1)
 assert ruley-5-bh>7,(e['id'],bh)
def track():
 rect(0,0,146,30,'#f6ecd9');stroke('#827d6d');cv.setLineWidth(.5);cv.rect(0,0,146*mm,30*mm,fill=0,stroke=1)
 text('理智',73,23,10,'CNB')
 for i in range(11):
  x=7+i*12
  rect(x,6,12,12,'#e3ece1' if i>=6 else '#fbf7ec')
  stroke('#aaa18c');cv.rect(x*mm,6*mm,12*mm,12*mm,fill=0,stroke=1)
  text(str(i),x+6,10,11,'CNB')
 text('起始',49,2.1,6.4)
def marks(x,y,w,h):
 for a,b,dx,dy in [(x,y,-1,-1),(x+w,y,1,-1),(x,y+h,-1,1),(x+w,y+h,1,1)]:
  line(a+dx*.18,b,a+dx*.65,b,'#777777',.2);line(a,b+dy*.18,a,b+dy*.65,'#777777',.2)
def placed(x,y,w,h,func,rot=False):
 cv.saveState();cv.translate(x*mm,y*mm)
 if rot:cv.translate(w*mm,0);cv.rotate(90)
 func();cv.restoreState();marks(x,y,w,h)
def victory():
 rect(333,50,69,9,'#f3e7d0')
 def coin(x,y):
  fill('#e9b94f');stroke('#293631');cv.setLineWidth(.7);cv.circle(x*mm,y*mm,1.7*mm,fill=1,stroke=1);line(x-.8,y,x+.8,y,'#293631',.65)
 for dx,dy in [(1,1),(0.5,.5),(0,0)]:
  fill('#f3e7d0');stroke('#293631');cv.rect((338+dx)*mm,(52.5+dy)*mm,5*mm,3.4*mm,fill=1,stroke=1)
 coin(340.5,54.2);text('≥10',350,53.2,8.5);text('或',358,53.2,7.5);coin(363,54.3);text('≥50',371,53.2,8.5)
 line(378,51.5,378,57,'#8b7d67',.5)
 cv.saveState();cv.translate(381*mm,52*mm);cv.scale(mm,mm);p=cv.beginPath();p.moveTo(2.5,0);p.curveTo(-3,3,0,7,2.5,4.4);p.curveTo(5,7,8,3,2.5,0);stroke('#bc6547');cv.setLineWidth(.4);cv.drawPath(p,stroke=1,fill=0);cv.restoreState()
 text('≥6',393,53.2,8.5)
for player in range(2):
 placed(15,3.5,390,290,lambda:cv.drawImage(str(TMP/'board.jpg'),0,0,390*mm,290*mm))
 # Update the small victory cue to both current alternatives.
 victory()
 cv.showPage();placed(15,3.5,390,290,boardback);cv.showPage()
short=[{'kind':'card','card':c,'id':c['id'],'back':c['route']} for c in data['cards'] if c['hours']==4 for _ in range(3)]
long=[{'kind':'card','card':c,'id':c['id'],'back':'II'} for c in data['cards'] if c['hours']==8 for _ in range(2)]
short += [{'kind':'event','card':e,'id':e['id'],'back':'E'} for e in data['events'] for _ in range(e['copies'])]
assert len(short)==144 and len(long)==30
record=[]
x0=(420-(7*W+6))/2;y0=8.66;gridy=y0+W+3
for sn,nlong in enumerate([5,5,4,4,4,4,4,0]):
 slots=[]
 for col in range(7):
  x=x0+col*(W+1)
  if col<nlong:
   item=long.pop(0);slots.append((x,gridy+H+1,W,2*H,False,item))
   rows=[0]
  else:rows=[0,1,2]
  for row in rows:
   if short:slots.append((x,gridy+row*(H+1),W,H,False,short.pop(0)))
 for col in range(5):
  if short:slots.append(((420-(5*H+4))/2+col*(H+1),y0,H,W,True,short.pop(0)))
 if sn==7:
  for i in range(2):slots.append((100+i*150,y0+10,146,30,False,{'kind':'track','id':'sanity','back':'II'}))
 for side in (0,1):
  for x,y,w,h,rot,item in slots:
   if side:func=lambda item=item,w=w,h=h,rot=rot:back(h if rot else w,w if rot else h,item['back'])
   elif item['kind']=='card':func=lambda item=item:cv.drawImage(str(TMP/(item['id']+'.jpg')),0,0,W*mm,(2*H if item['card']['hours']==8 else H)*mm)
   elif item['kind']=='event':func=lambda item=item:eventface(item['card'])
   else:func=track
   placed(420-x-w if side else x,y,w,h,func,rot)
  cv.showPage()
 record.append([{'id':a[5]['id'],'kind':a[5]['kind'],'x':a[0],'y':a[1],'w':a[2],'h':a[3],'rotated':a[4],'back':a[5]['back']} for a in slots])
assert not short and not long
cv.save()
pdf=PdfReader(FILE);assert len(pdf.pages)==20
for p in pdf.pages:assert abs(float(p.mediabox.width)/mm-420)<.001 and abs(float(p.mediabox.height)/mm-297)<.001
counts=collections.Counter(a['id'] for sheet in record for a in sheet if a['kind']!='track')
for c in data['cards']:assert counts[c['id']]==(2 if c['hours']==8 else 3)
for e in data['events']:assert counts[e['id']]==e['copies']
for sheet in record:
 for i,a in enumerate(sheet):
  assert a['x']>=0 and a['y']>=0 and a['x']+a['w']<=420 and a['y']+a['h']<=297
  for b in sheet[i+1:]:assert not(a['x']<b['x']+b['w']-.01 and b['x']<a['x']+a['w']-.01 and a['y']<b['y']+b['h']-.01 and b['y']<a['y']+a['h']-.01),(a,b)
(OUT/'print-manifest.json').write_text(json.dumps({'version':data['version'],'sourceSha256':data['sourceSha256'],'pages':20,'sheets':10,'duplex':'A3 landscape, short edge, 100%','counts':counts,'placements':record},ensure_ascii=False,indent=2),encoding='utf8')
doc=pdfium.PdfDocument(FILE)
for n in [0,1,4,5,18,19]:doc[n].render(scale=1.2).to_pil().save(TMP/f'page-{n+1:02}.png')
print(json.dumps({'path':str(FILE),'pages':20,'sheets':10,'cards':sum(counts.values()),'boards':2,'tracks':2},ensure_ascii=False))
