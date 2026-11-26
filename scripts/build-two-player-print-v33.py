"""Build the v0.33 two-player print-and-play kit. Unit system: millimetres, top-left origin.
Run print-v33-event-faces.mjs before this script, then inspect the emitted products.
"""
from pathlib import Path
from collections import Counter
import math,json,hashlib,re
from xml.etree import ElementTree as ET
from PIL import Image,ImageOps
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from pypdf import PdfReader,PdfWriter
from pypdf.generic import RectangleObject
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'designs'; DECK=D/'escape-plan/full-deck-v32'
TMP=ROOT/'tmp/pdfs/two-player-v33';TMP.mkdir(exist_ok=True,parents=True)
OUT=ROOT/'output/pdf/two-player-v33'; OUT.mkdir(exist_ok=True,parents=True)
BOOK=OUT/'01-two-player-complete-A4.pdf'; PRESS=OUT/'02-two-player-boards-press.pdf'
for name,f in [('r','msyh.ttc'),('b','msyhbd.ttc'),('s','simsun.ttc')]:
 pdfmetrics.registerFont(TTFont(name,'C:/Windows/Fonts/'+f,subfontIndex=0))
ink='#203648'; muted='#586971'; line='#A9ABA6'; gold='#95672F'; cream='#F4EDD9'; white='#FFFFFF'; dim='#4B5960'
cards=json.loads((DECK/'manifest.json').read_text(encoding='utf8'))
assert cards['sourceSha256'].lower()==hashlib.sha256((ROOT/'data/cardpool-v31.json').read_bytes()).hexdigest()
cards=cards['cards']; byid={a['id']:a for a in cards}
effective_events={q['id'] for q in cards if q['route']=='E' and '追查' in q['rulesHtml']}
for id in effective_events: assert (TMP/'events'/f'{id}.png').exists()
rep=json.loads((ROOT/'output/pdf/print-dimensions-verified.json').read_text(encoding='utf8'))
placements=next(x['placements'] for x in rep if x['cards']==236)
assert Counter(k['id'] for k in placements)==Counter({c['id']:c['copies'] for c in cards})
assert all((p['widthMm'],p['heightMm'])==(63,byid[p['id']]['heightMm']) for p in placements)
# Register the grid to the physical cards. Pixels reference the approved night-window illustration.
CAL_X=[0,68,233,401,571,738,909,1074,1239]; CAL_MM=[0]+[12+63*k for k in range(8)]
CAL_Y=[0,156,190,397,606,865,922]; Y_MM=[0,34.5,47,135,223,311,327]
def register(im,xs,xt,ys,yt,out,scale=4):
 for x,u,X,U in zip(xs,xs[1:],xt,xt[1:]):
  for y,v,Y,V in zip(ys,ys[1:],yt,yt[1:]):
   xx,uu,yy,vv=[round(k*scale) for k in (X,U,Y,V)]
   out.paste(im.resize((uu-xx,vv-yy),Image.Resampling.BICUBIC,box=(x,y,u,v)),(xx,yy))
def artprep():
 im=Image.open(D/'player-panel-window-v33.png').convert('RGB')
 o=Image.new('RGB',(606*4,327*4))
 register(im,CAL_X,CAL_MM,CAL_Y,Y_MM,o)
 register(im,[1239,1282,1472,1485,1673,1706],[453,466,530,535,599,606],
          [0,445,861,922],[0,135,311,327],o)
 # Extend the exterior into the bleed while leaving the approved trim content unchanged.
 bleed=12; w,h=o.size; ex=Image.new('RGB',(w+2*bleed,h+2*bleed));ex.paste(o,(bleed,bleed))
 for top,src in [(True,0),(False,h-bleed)]:
  ex.paste(ImageOps.flip(o.crop((0,src,w,src+bleed))),(bleed,0 if top else h+bleed))
 for left,src in [(True,bleed),(False,w)]:
  ex.paste(ImageOps.mirror(ex.crop((src,0,src+bleed,h+2*bleed))),(0 if left else w+bleed,0))
 ex.save(TMP/'player-bleed.jpg',quality=96,subsampling=0)
 for face in ('permanent','temporary'):
  im=Image.open(D/f'player-panel-window-v33-saturday-{face}.png').convert('RGB')
  o=Image.new('RGB',(252,754))
  register(im,[0,im.width],[0,63],[0,round(0.077*im.height),round(.519*im.height),im.height],[0,12.5,100.5,188.5],o)
  o.save(TMP/f'{face}.png')
artprep()
M=ROOT/'output/pdf/public-market-window-v33.pdf'
pg=PdfReader(M).pages[0]; ops=pg.get_contents().operations
idx=next(i for i,(args,op) in enumerate(ops) if op==b'Do')
mat=next(args for args,op in reversed(ops[:idx]) if op==b'cm')
mw,_,_,mh,mx,my=(float(k)/mm for k in mat)
# Drawing parameters relative to the press TrimBox.
MARKET_ART=(D/'public-market-window-v33.png',mx-10,296-(my-10)-mh,mw,mh)
PLAYER_ART=(TMP/'player-bleed.jpg',-3,-3,612,333)
def plane(canvas,w,h): # native point space for text, coordinates always in mm
 global c,W,H
 c=canvas;W,H=w,h;c.setPageSize((w*mm,h*mm))
def textat(x,y,txt,size=9,font='r',color=ink,align='left'):
 c.setFillColor(HexColor(color));c.setFont(font,size)
 getattr(c,{'left':'drawString','right':'drawRightString','center':'drawCentredString'}[align])(x*mm,(H-y)*mm,str(txt))
def seg(x,y,u,v,color=line,pt=.35,dash=None):
 c.saveState();c.setStrokeColor(HexColor(color));c.setLineWidth(pt)
 if dash:c.setDash(*dash)
 c.line(x*mm,(H-y)*mm,u*mm,(H-v)*mm);c.restoreState()
def rect(x,y,w,h,fc=None,sc=None,pt=.4):
 c.saveState();c.setLineWidth(pt)
 if fc:c.setFillColor(HexColor(fc))
 if sc:c.setStrokeColor(HexColor(sc))
 c.rect(x*mm,(H-y-h)*mm,w*mm,h*mm,fill=int(fc is not None),stroke=int(sc is not None));c.restoreState()
def poly(points,fc=None,sc=None,pt=.4,close=True):
 c.saveState();c.setLineWidth(pt)
 if fc:c.setFillColor(HexColor(fc))
 if sc:c.setStrokeColor(HexColor(sc))
 p=c.beginPath();p.moveTo(points[0][0]*mm,(H-points[0][1])*mm)
 for x,y in points[1:]:p.lineTo(x*mm,(H-y)*mm)
 if close:p.close()
 c.drawPath(p,fill=int(fc is not None),stroke=int(sc is not None));c.restoreState()
def circle(x,y,r,fc=None,sc=None,pt=.4):
 c.saveState();c.setLineWidth(pt)
 if fc:c.setFillColor(HexColor(fc))
 if sc:c.setStrokeColor(HexColor(sc))
 c.circle(x*mm,(H-y)*mm,r*mm,fill=int(fc is not None),stroke=int(sc is not None));c.restoreState()
def imageat(path,x,y,w,h):
 c.drawImage(str(path),x*mm,(H-y-h)*mm,w*mm,h*mm)
def marks(x,y,w,h,reach=2):
 for X,dx in [(x,-1),(x+w,1)]:
  for Y,dy in [(y,-1),(y+h,1)]:
   seg(X+.28*dx,Y,X+reach*dx,Y,dim,.27);seg(X,Y+.28*dy,X,Y+reach*dy,dim,.27)
def clip(x,y,w,h):
 p=c.beginPath();p.rect(x*mm,(H-y-h)*mm,w*mm,h*mm);c.clipPath(p,stroke=0,fill=0)
def fullpress():
 p=Canvas(str(TMP/'single-player-press.pdf'),pageCompression=1);plane(p,626,347)
 bounds=lambda inset:tuple(k*mm for k in (inset,inset,626-inset,347-inset))
 p.setTrimBox(bounds(10));p.setBleedBox(bounds(7));imageat(PLAYER_ART[0],7,7,612,333)
 for x,dx in [(10,-1),(616,1)]:
  for y,dy in [(10,-1),(337,1)]:
   seg(x+dx*4,y,x+dx*9,y,ink,.25);seg(x,y+dy*4,x,y+dy*9,ink,.25)
 p.showPage();p.save()
 w=PdfWriter()
 for file,title in [(TMP/'single-player-press.pdf','玩家一 · 606 × 327 mm'),(TMP/'single-player-press.pdf','玩家二 · 606 × 327 mm'),(M,'公共市场 · 660 × 296 mm')]:
  w.append(file,outline_item=title)
 w.add_metadata({'/Title':'第二宇宙速度 | 双人整板 · 原尺寸大幅面','/Author':'第二宇宙速度'});w.write(PRESS);w.close()
fullpress()
book=Canvas(str(BOOK),pageCompression=1)
book.setTitle('第二宇宙速度 | 双人完整打印套件 · v0.33');book.setAuthor('第二宇宙速度')
def page(w=210,h=297):plane(book,w,h)
def bookmark(tag,label):c.bookmarkPage(tag);c.addOutlineEntry(label,tag,level=0)
def folio(n,section):
 seg(13,H-13,W-13,H-13);textat(13,H-8,'第二宇宙速度   /   双人实体套件     ·     V0.33',7,color=muted)
 textat(W-13,H-8,f'{section}     /     {n:02}',7,color=muted,align='right')
def band(eyebrow,title,subtitle):
 textat(13,18,eyebrow,9,'b',gold);textat(13,35,title,24,'b');seg(13,42,W-13,42,ink,.75);textat(13,51,subtitle,9.4,color=muted)
def scale(x,y):
 seg(x,y,x+50,y,ink,.6)
 for z in (x,x+50):seg(z,y-1.5,z,y+1.5,ink,.55)
 textat(x+25,y-2.5,'50 mm',7,'b',ink,'center')
def wrapped(txt,maxmm,size,font='r'):
 rows=[];buf=''
 for ch in txt:
  if pdfmetrics.stringWidth(buf+ch,font,size)>maxmm*mm and buf:
   rows.append(buf);buf=ch
  else:buf+=ch
 if buf:rows.append(buf)
 return rows
def para(x,y,txt,w=170,size=10.2,step=6.2):
 for row in wrapped(txt,w,size):
  textat(x,y,row,size);y+=step
 return y
def item(y,n,title,body):
 textat(13,y,n,9.5,'b',gold);textat(23,y,title,13,'b')
 y=para(23,y+8,body,w=170,size=11.4,step=7.1);return y+7.8
def finish(n,section):folio(n,section);c.showPage()
page();bookmark('guide','打印目录与点件');band('PRINT & PLAY     /     01','第二宇宙速度','双人打印套件   ·   固定周流程 v0.33   ·   全部页面均为 A4，版图页横向')
textat(13,72,'打印一套即可开局',17,'b')
para(13,82,'选择「实际大小 / 100%」，关闭「适合页面」及缩放，允许自动横竖向。本文件全部单面打印。先印本页，量下方 50 mm 线段，确认比例再印其余页面。',182)
rows=[('02–04','共用规则','开局、安排、查岗与周结'),('05–16','玩家版图 ×2','每人 6 页，拼成 606 × 327 mm'),('17–22','公共市场 ×1','6 页拼成 660 × 296 mm'),('23–24','提示板 ×2 · 双休覆板 ×2','正反分别裁，再背对背贴合'),('25–26','资金和公共配件 · 两只转盘','剪出代币、指针、火箭、价格标记与骰子'),('27–30','四类纯色方块','纸模共 120 块；若备齐木块可跳过'),('31–63','完整牌面 ×236','Ⅰ级 164、Ⅱ级 60、事件 12'),('64–96','对应牌背 ×236','可选；使用不透光牌套时可跳过此段')]
for i,(num,title,desc) in enumerate(rows):
 y=113+i*12;seg(13,y-6,197,y-6);textat(13,y,num,9,'b',gold);textat(35,y,title,10.4,'b');textat(105,y,desc,8.2,color=muted)
textat(13,219,'用纸与装配',12,'b')
para(13,228,'版图可用普通纸拼好后裱硬板；牌面、牌背裁出后对贴或背靠背入套。转盘另备两枚两脚钉。可用两颗标准 D6 和四种纯色 8 mm 木块替代纸模。',182,9.6)
scale(13,258);textat(70,259,'量两端刻线的间距。',8.5,color=muted)
finish(1,'打印目录')
page();bookmark('rules','两人规则');band('RULEBOOK     /     01','开局与一周流程','目标：在同一周的周结时达到副业收入 10、理智 6，并选择逃离。')
y=item(65,'01','布置两张个人版图','每人领一张个人版图、一张双面提示板、一张双休覆板和一个理智转盘。开局每人资金 8、理智 3、没有手牌。覆板先放一旁。选一位先手，把火箭放在其提示板的周一。')
y=item(y,'02','摆公共市场','把Ⅰ级按履职、创意、技术、商业分四堆，各自洗匀；放在右侧四列，每列向下亮两张。Ⅱ级混洗一堆放左下，向右亮四张。左上依次放事件牌堆、本周事件、事件弃牌。洗匀事件，公开第一张；本金价格方块放在 3。')
y=item(y,'03','每天两人都行动后，再移火箭','周一、周二：每人可买一张明牌或自己的待买牌，也可跳过。支付牌底价格，归档技能须满足牌底要求，技能不消耗。市场牌离场后立即从对应堆补牌。周三：任意移动、撤回或弃置自己的活动，不从手牌新出牌。')
y=item(y,'04','周四、周五：每天至多安排一张','可先撤回旧牌腾位，再从手中安排一张；也可跳过。牌能安排到本周任何合法日期。每日从先手开始；两人都跳过也只推进一天。周五过后翻到提示板背面，依次处理锁牌与结算。')
y=item(y,'05','周一均未买牌时','两人按顺序各可刷新一整行Ⅰ级，或一张Ⅱ级，也可放弃。旧牌回各自堆底，立即补新；本周不能重复刷新同一行或同一Ⅱ级展示位，仍可以买或锁。购买待买牌算作购买。')
assert y<277;finish(2,'规则 1 / 3')
page();band('RULEBOOK     /     02','安排与指示物','个人版图从左到右是周一至周日；由上而下是上午、下午、夜晚。')
y=item(65,'01','短牌占一格，长牌只占同日白天两格','Ⅰ级占 4 小时，Ⅱ级占 8 小时。白天同一格可叠两张Ⅰ级，但至少一张有并行图标；夜晚最多一张Ⅰ级。履职限工作白天，加班限非工作时段，团建封锁的格不能安排。')
y=item(y,'02','理智由桌上的日程决定','基础 3；永久双休另加 2；再合计牌面理智与占用压力。每个被占用的夜晚减 1，周日白天两格都被占用再减 2。周六白天没有这项扣减。新安排不能让计算值低于 0；转盘记录 0 至 10。露出的理智条不逐周发放奖励。')
y=item(y,'03','双休覆板与待买','周六放假时，用相应的一面盖住周六查岗带及两个白天格，下边止于夜格上沿。永久面有锁，临时面无锁。周日上午空闲，或永久双休且周六上午空闲，可从市场免费保留一张。两项都满足仍只保留一张，立即补位。待买区已有牌便不能再保留；不得替换、弃置或安排，只有主人可按正常条件购买。')
y=item(y,'04','四种方块','红色灵感由牌效生成，放空夜，可以叠放；占用该夜会清掉其灵感。白色履职在工资区每块加薪 1；附在日程牌上则保护该牌免查岗。赭黄色本金即牌上的货品，放储备或按牌效投入。青绿色自动每张牌最多一块，每次资金费用最多减 1，最低为 0。')
y=item(y,'05','读牌与成长','左、右、下邻只认接触的格，不跨空格。成功执行才推进成长，达到次数后归档；同名技能只计一次。可在牌套或纸面上用铅笔记进度。移位不重复触发「打出时」。每张活动每周最多执行一次。')
assert y<277;finish(3,'规则 2 / 3')
page();band('RULEBOOK     /     03','查岗、周结与逃离','先锁牌，再锁日程。已被占用的格不会因后续查停而重新获得锁牌资格。')
y=item(65,'01','查岗骰决定日期，两人分别判定','按事件规定的轮数共掷 D6；1 至 6 对应周一至周六。检查该日两个工作白天格；履职、受保护活动与非工作时段不受查岗。每一轮中，命中未保护的摸鱼活动者最多再追查一次；落空或本周重复命中日期者退出该轮。追查仍命中也不再加掷。')
y=item(y,'02','查停只暂停本周执行','每张查停活动罚 1 资金；长牌只罚一次。它不收费、不计收入、不推进进度，留在原位，保留已有进度及正负理智影响。查停的支持牌不预付维持费。')
y=item(y,'03','逐格结算，再统一领钱','按日程顺序预付支持牌维持费，再处理低理智事件。从周一上午至周日夜晚逐格执行；长牌在下午结算一次。先核对条件、付费，再执行牌效。付不起费用，无限次牌撤回，成长牌暂停并保留进度。未写即时领取的正资金统一在周末到账。')
y=item(y,'04','结算副业，检查逃离','资金到账＝本周副业＋其他活动收入＋工资＋事件奖金；工资＝3＋工资区白块数。只有本周副业计入门槛，工资、奖金和已有存款都不算。本周副业 ≥10 且理智 ≥6，可选择逃离。两人分别决定后一起揭晓；有人逃离即结束，两人同周逃离则两人都胜利。')
y=item(y,'05','若两人都留下','日程与归档跨周保留。交换先手，清除刷新保护；连续两周未售的明牌逐张换新，旧牌回所属堆底。可用纸笔记各明牌亮出周次。翻开新事件；临时双休只维持当周。牌堆用尽时，洗匀对应弃牌补堆。下一周从周一开始。')
assert y<277;finish(4,'规则 3 / 3')
# Tiles meet with a true 8 mm overlap in each direction, regardless of board width.
def tiles(key,label,w,h,art,start):
  ov=8;cw=(w+2*ov)/3;ch=(h+ov)/2
  for i in range(6):
   row,col=divmod(i,3); page(297,210)
   if i==0:bookmark(key,label)
   tx,ty=col*(cw-ov),row*(ch-ov); lx,ly=(297-cw)/2,(210-ch)/2
   ax,ay,aw,ah=art[1:]
   c.saveState();clip(lx,ly,cw,ch);imageat(art[0],lx+ax-tx,ly+ay-ty,aw,ah);c.restoreState()
   marks(lx,ly,cw,ch,3.2)
   # Edge ticks outside the illustration locate the mating tile's cut edge.
   for X in ([lx+ov] if col else [])+([lx+cw-ov] if col<2 else []):
    for Y,sgn in [(ly,-1),(ly+ch,1)]:seg(X,Y+.2*sgn,X,Y+2.6*sgn,gold,.5)
   for Y in ([ly+ov] if row else [])+([ly+ch-ov] if row<1 else []):
    for X,sgn in [(lx,-1),(lx+cw,1)]:seg(X+.2*sgn,Y,X+2.6*sgn,Y,gold,.5)
   textat(12,9,label+'   /   '+('上排','下排')[row]+' · '+('左','中','右')[col],10,'b')
   textat(285,9,'原尺寸    /    '+str(w)+' × '+str(h)+' mm',8,'r',muted,'right')
   textat(12,203,'沿四角裁线裁外缘，按图案重叠 8 mm；先横拼两排，再上下拼合。',8,color=muted)
   textat(285,203,f'{start+i:02}    /    {i+1} OF 6',8,'b',gold,'right');c.showPage()
   assert (col!=2 or abs(tx+cw-w)<1e-8) and (row!=1 or abs(ty+ch-h)<1e-8)
tiles('player1','玩家一版图',606,327,PLAYER_ART,5)
tiles('player2','玩家二版图',606,327,PLAYER_ART,11)
tiles('market','公共市场',660,296,MARKET_ART,17)
page();bookmark('personal','双面提示板与周六覆板')
# 2x2 panels; leave 5.5 mm side margins and 2 mm horizontal cutting channels.
for i in range(2):
 for j,face in enumerate(['front','back']):
  x=5.5+100*j;y=7.5+142*i
  imageat(D/f'player-aid-flow-v33-{face}.png',x,y,99,140);marks(x,y,99,140,.65)
textat(105,294.5,'23  /  同行左右配成一张，背对背贴合。成品 99 × 140 mm。',7,color=muted,align='center');c.showPage()
page(297,210)
for i,face in enumerate(['permanent','temporary']*2):
 x=16.5+67*i;y=10
 imageat(TMP/f'{face}.png',x,y,63,188.5);marks(x,y,63,188.5,1.7)
 textat(x+31.5,7,('玩家一','玩家二')[i//2]+'  /  '+('永久','临时')[i%2],7.6,color=muted,align='center')
textat(148.5,205,'24  /  相邻两面贴成同一块覆板。成品 63 × 188.5 mm；对齐周六白天，夜格露出。',8,color=muted,align='center');c.showPage()
page();bookmark('cash','资金与桌面散件');band('BANK     /     64','资金代币','共用银行   ·   直径 18 mm   ·   按外圆裁切，单面即可。')
money=[1]*32+[5]*16+[10]*12+[50]*4
for i,v in enumerate(money):
 row,col=divmod(i,8);x=24.5+23*col;y=72+23*row
 circle(x,y,9,cream,ink,.5);circle(x,y,7.7,None,gold,.43)
 textat(x,y+1.8,str(v),14 if v<10 else 12.5,'b',ink,'center')
textat(13,260,'面值 1 ×32     ·     5 ×16     ·     10 ×12     ·     50 ×4',10,'b')
textat(13,269,'每人开局领 8：一枚 5 和三枚 1。其余置公共银行，按等值找零。',9,color=muted);finish(25,'资金')
def hole(x,y):circle(x,y,1.05,white,dim,.4)
def wheel(x,y):
 circle(x,y,24,cream,ink,.55);circle(x,y,22.2,None,gold,.45);hole(x,y)
 for k in range(11):
  a=2*math.pi*k/11;u,v=math.sin(a),-math.cos(a)
  seg(x+u*13.9,y+v*13.9,x+u*16,y+v*16,gold,.52)
  textat(x+u*18.6,y+v*18.6+1.5,str(k),10,'b',ink,'center')
def pointer(x,y):
 pts=[(x-3.6,y+3.2),(x+3.6,y+3.2),(x+2.6,y-7),(x,y-15.3),(x-2.6,y-7)]
 poly(pts,ink,ink,.55);hole(x,y)
def rocket(x,y): # 20 × 28 mm, nose points up the timeline
 points=[(0,-14),(2.4,-12),(5,-8),(6.1,-3),(6.1,.3),(9.8,4.3),(9.8,9),(4.6,6.3),(2.7,8),(.0,14),(-2.7,8),(-4.6,6.3),(-9.8,9),(-9.8,4.3),(-6.1,.3),(-6.1,-3),(-5,-8),(-2.4,-12)]
 poly([(x+a,y+b) for a,b in points],ink,ink,.45);circle(x,y-4,2.65,cream,gold,.55);seg(x-2,y+7,x+2,y+7,gold,.65)
def net(x,y,s,color,dice=False):
 coords={(1,0):2,(0,1):3,(1,1):1,(2,1):4,(3,1):6,(1,2):5}
 def pt(a,b):return (x+a*s,y+b*s)
 def edge(a,b):return tuple(sorted((a,b)))
 tabs={edge((1,0),(2,0)),edge((2,3),(1,3)),edge((1,0),(1,1)),edge((2,0),(2,1)),
       edge((1,2),(1,3)),edge((2,2),(2,3)),edge((4,1),(4,2))}
 for (u,v),n in coords.items():
  rect(*pt(u,v),s,s,color)
 for (u,v),n in coords.items():
  corners=[(u,v),(u+1,v),(u+1,v+1),(u,v+1)]
  for i,(di,dj) in enumerate([(0,-1),(1,0),(0,1),(-1,0)]):
   a,b=corners[i],corners[(i+1)%4];A,B=pt(*a),pt(*b)
   if (u+di,v+dj) in coords:
    if i in (1,2):seg(*A,*B,dim,.28,[1,.9])
   elif edge(a,b) in tabs:
    vx,vy=B[0]-A[0],B[1]-A[1]; d=min(3.6,s*.29)
    v1=(A[0]+vx*.14+di*d,A[1]+vy*.14+dj*d);v2=(B[0]-vx*.14+di*d,B[1]-vy*.14+dj*d)
    poly([A,v1,v2,B],white);poly([A,v1,v2,B],None,dim,.38,False);seg(*A,*B,dim,.28,[1,.9])
   else:seg(*A,*B,dim,.38)
  if dice:
   dots={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(-1,1),(1,-1),(1,1)],5:[(-1,-1),(-1,1),(0,0),(1,-1),(1,1)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}[n]
   for ox,oy in dots:
    px,py=pt(u+.5+.245*ox,v+.5+.245*oy);circle(px,py,.078*s,ink)
page();band('TABLE PIECES     /     SHARED','转盘、火箭与骰子','圆盘沿外圆裁；指针剪出后，在两处白孔穿入两脚钉，留少许松动以便旋转。')
for i,x in enumerate([47,126]):
 wheel(x,88);pointer(x+32,92);textat(x,120,'玩家'+('一','二')[i]+' · 理智 0–10',8,color=muted,align='center')
rocket(31,153);textat(31,174,'共用先手火箭',8,color=muted,align='center')
# Physical three-position base; no added marker for sequence or weekday.
rect(57,144,48,14,cream,ink,.5)
for i,n in enumerate((2,3,4)):
 x=57+i*16
 if i:seg(x,144,x,158,dim,.35)
 textat(x+8,153.1,str(n),11,'b',ink,'center')
textat(81,166,'本金价位条 · 开局指向 3',8,color=muted,align='center');net(137,139,8,'#526371')
textat(152,171,'价格方块 ×1',8,color=muted,align='center')
seg(13,180,197,180);textat(13,190,'标准 D6 ×2',12,'b')
for x in [22,115]:net(x,204,16,cream,True)
textat(13,269,'实线剪开，虚线向内折，白色耳片上胶。骰子成品 16 mm，亦可直接使用常规 D6。',8.6,color=muted)
finish(26,'桌面散件')
cube_counts=[('inspiration','灵感','红色',32),('duty','履职','白色',32),('principal','本金','赭黄色',32),('auto','自动','青绿色',24)]
for pi,(code,title,col,n) in enumerate(cube_counts):
 page()
 if pi==0:bookmark('cubes','纯色方块纸模 · 木块替代用')
 color=ET.parse(DECK/'icons'/f'{code}.svg').getroot().find('{http://www.w3.org/2000/svg}rect').attrib['fill']
 textat(13,16,'WOODEN CUBES     /     '+str(pi+1).zfill(2),8.4,'b',gold);textat(13,32,title+'方块',19,'b')
 textat(197,30,f'{col}   /   {n} 块   /   边长 8 mm',9,'b',ink,'right');seg(13,38,197,38,ink,.6)
 textat(13,47,'已有同色木块可跳过本页。实线剪、虚线折，白色耳片向内粘；成品六面纯色。',8.3,color=muted)
 for i in range(n):
  row,colx=divmod(i,5);net(10+39*colx,56+32*row,8,color)
 finish(27+pi,'指示物')
# One design for every hidden back; print the same number of cuts as the fronts.
def reverse(w,h):
 name='back'+str(int(h))
 c.beginForm(name,0,0,w*mm,h*mm)
 c.saveState();c.setFillColor(HexColor('#263F4D'));c.rect(0,0,w*mm,h*mm,stroke=0,fill=1)
 p=c.beginPath();p.rect(2*mm,2*mm,(w-4)*mm,(h-4)*mm);c.clipPath(p,stroke=0,fill=0)
 c.setStrokeColor(HexColor('#556F78'));c.setLineWidth(.27)
 for k in range(-200,240,9):
  c.line(k*mm,0,(k+h)*mm,h*mm);c.line(k*mm,0,(k-h)*mm,h*mm)
 c.restoreState();c.saveState();c.setStrokeColor(HexColor('#DCC497'));c.setLineWidth(.45)
 for v in (2.8,3.8):c.roundRect(v*mm,v*mm,(w-2*v)*mm,(h-2*v)*mm,1.4*mm,stroke=1,fill=0)
 c.translate(w/2*mm,h/2*mm);c.rotate(29);c.setFillColor(HexColor('#263F4D'))
 c.ellipse(-15*mm,-5.8*mm,15*mm,5.8*mm,stroke=1,fill=1);c.setLineWidth(.7)
 c.circle(0,0,3.7*mm,fill=0);c.setFillColor(HexColor('#DCC497'))
 for sign in [1,-1]:c.circle(sign*11.4*mm,sign*3.8*mm,1*mm,fill=1,stroke=0)
 c.restoreState();c.endForm()
page();reverse(63,88);reverse(63,176)
def card_img(id):
 src=TMP/'events'/f'{id}.png' if id in effective_events else DECK/byid[id]['file']
 dest=TMP/(id+'.jpg')
 with Image.open(src) as im:im.convert('RGB').save(dest,'JPEG',quality=94,subsampling=0,optimize=True)
 return dest
cards_art={a['id']:card_img(a['id']) for a in cards}
for back in [False,True]:
 for k in range(1,34):
  page();nr=(63 if back else 30)+k
  if k==1:bookmark('backs' if back else 'faces','可选统一牌背 · 236 张' if back else '完整牌面 · 236 张')
  textat(7.5,8,'第二宇宙速度   /   '+('对应牌背' if back else '共用牌库'),8.2,'b')
  textat(202.5,8,f'第 {k:02} 纸组   ·   '+('背面' if back else '正面')+f'      /      {nr:02}',7.8,'r',muted,'right')
  for v in [p for p in placements if p['page']==k]:
   w,h=v['widthMm'],v['heightMm'];x,y=v['xMm'],297-v['yMm']-h
   if back:
    c.saveState();c.translate(x*mm,(H-y-h)*mm);c.doForm('back'+str(int(h)));c.restoreState()
   else:imageat(cards_art[v['id']],x,y,w,h)
   marks(x,y,w,h,1.22)
  scale(8,290);textat(65,291,'单面打印，裁后对贴或入套；本组牌面、牌背的裁线相同。',7.2,color=muted);c.showPage()
book.save()
# Read back real page dictionaries, paint operations and physical dimensions.
outdoc=PdfReader(BOOK)
def equal(a,b,tol=.012):return abs(float(a)/mm-b)<tol
assert len(outdoc.pages)==96
for i,p in enumerate(outdoc.pages,1):
 landscape=i in {*range(5,23),24};sx,sy=(297,210) if landscape else (210,297)
 assert equal(p.mediabox.width,sx) and equal(p.mediabox.height,sy),(i,p.mediabox)
for idx,(ww,hh) in enumerate([(606,327),(606,327),(660,296)]):
 p=PdfReader(PRESS).pages[idx];assert equal(p.trimbox.width,ww) and equal(p.trimbox.height,hh)
 assert equal(p.bleedbox.width,ww+6) and equal(p.bleedbox.height,hh+6)
def operations(p):return p.get_contents().operations
fronts=Counter();backs=Counter()
for n in range(33):
 for args,op in operations(outdoc.pages[63+n]):
  if op==b'Do':
   k=str(args[0]);assert k in ('/FormXob.back88','/FormXob.back176')
   backs[int(k.split('back')[1])]+=1
 seq=operations(outdoc.pages[30+n])
 for i,(args,op) in enumerate(seq):
  if op==b'Do':
   mat=next(a for a,o in reversed(seq[:i]) if o==b'cm')
   assert equal(mat[0],63);fronts[round(float(mat[3])/mm)]+=1
assert fronts==backs=={88:176,176:60}
for page_idx,dim,count in [(22,(99,140),4),(23,(63,188.5),4)]:
 seq=operations(outdoc.pages[page_idx]);hits=0
 for i,(args,op) in enumerate(seq):
  if op==b'Do':
   mat=next(a for a,o in reversed(seq[:i]) if o==b'cm')
   assert equal(mat[0],dim[0]) and equal(mat[3],dim[1]);hits+=1
 assert hits==count
assert [CAL_MM[j+1]-CAL_MM[j] for j in range(1,8)]==[63]*7
assert Y_MM[4]-Y_MM[1]==188.5 and Y_MM[5]-Y_MM[2]==264
print(f'{BOOK.name}: {len(outdoc.pages)} A4 pages; {fronts} fronts, {backs} matched backs.')
print(f'{PRESS.name}: 3 plates, 3 mm bleed. Sizes: {BOOK.stat().st_size//1048576}, {PRESS.stat().st_size//1048576} MiB.')
