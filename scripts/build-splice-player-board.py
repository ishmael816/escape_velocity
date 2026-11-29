"""Print the seven-day splice board and its two movable scoring needles."""
from math import cos, radians, sin
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

from reportlab.lib.colors import HexColor
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output/pdf"
PREVIEW = ROOT / "output/拼接卡牌物料/玩家版图.png"
CARD_W, CARD_H = 47.25, 66
GRID_X, GRID_Y = 8.75, 34
SEAM = GRID_X + 4 * CARD_W
BODY, HEIGHT, RADIUS = 351.5, 249, 36.5
WIDTH = BODY + RADIUS
INK, PAPER, GOLD = "#243332", "#FCF9EF", "#E9B64F"
MUTED, LINE = "#536564", "#9AA6A0"
TRACKS = [(81, "星际信用", "#945020", "#F3D4A6"),
          (172, "精神健康", "#19655E", "#BADED2")]
CJK = Path("C:/Windows/Fonts")
for name, file in [("Board", "msyh.ttc"), ("BoardBold", "msyhbd.ttc")]:
    pdfmetrics.registerFont(TTFont(name, str(CJK / file)))


def paint(c, fill=None, stroke=None, width=.25):
    if fill:
        c.setFillColor(HexColor(fill))
    if stroke:
        c.setStrokeColor(HexColor(stroke))
    c.setLineWidth(width)


def shape(c, points, fill=None, stroke=None, width=.25, close=True):
    paint(c, fill, stroke, width)
    p = c.beginPath()
    p.moveTo(*points[0])
    for pt in points[1:]:
        p.lineTo(*pt)
    if close:
        p.close()
    c.drawPath(p, fill=bool(fill), stroke=bool(stroke))


def rect(c, x, y, w, h, fill):
    paint(c, fill)
    c.rect(x, y, w, h, stroke=0, fill=1)


def line(c, x1, y1, x2, y2, color=LINE, width=.24):
    paint(c, stroke=color, width=width)
    c.line(x1, y1, x2, y2)


def dot(c, x, y, r, fill, stroke=None):
    paint(c, fill, stroke)
    c.circle(x, y, r, fill=1, stroke=bool(stroke))


def label(c, x, y, text, size, color=INK, bold=False, align="left"):
    c.saveState()
    c.translate(x, y)
    c.scale(1, -1)
    paint(c, color)
    c.setFont("BoardBold" if bold else "Board", size)
    {"left": c.drawString, "center": c.drawCentredString,
     "right": c.drawRightString}[align](0, 0, text)
    c.restoreState()


def at(cx, cy, r, degrees):
    a = radians(degrees)
    return cx + r*cos(a), cy + r*sin(a)


def arc(cx, cy, r, start, end, steps=64):
    return [at(cx, cy, r, start + (end-start)*i/steps) for i in range(steps+1)]


def pivot(c, x, y):
    dot(c, x, y, 1.35, PAPER, INK)
    line(c, x-.75, y, x+.75, y, INK, .15)
    line(c, x, y-.75, x, y+.75, INK, .15)


def needle(c, x, y, color, angle=0):
    c.saveState()
    c.translate(x, y)
    c.rotate(angle)
    shape(c, [(-3.2,-1.9),(-1.7,-3.1),(2.8,-2.6),(25,0),(2.8,2.6),
              (-1.7,3.1),(-3.2,1.9)], color, INK, .33)
    line(c, 3.5, 0, 19.5, 0, PAPER, .42)
    pivot(c, 0, 0)
    c.restoreState()


def dial(c, cy, name, dark, light, assembled):
    shape(c, arc(BODY,cy,RADIUS,-90,90), light)
    for i, score in enumerate(range(3,11)):
        start = -90 + i*22.5
        band = dark if score in (5,7,9) else light
        shape(c, arc(BODY,cy,35,start,start+22.5,12) +
              arc(BODY,cy,27,start+22.5,start,12), band)
        x,y = at(BODY,cy,31,start+11.25)
        label(c,x,y+1.6,str(score),4.35,PAPER if band==dark else INK,True,"center")
        x1,y1 = at(BODY,cy,23.5,start+11.25)
        x2,y2 = at(BODY,cy,26.2,start+11.25)
        line(c,x1,y1,x2,y2,dark,.55)
    for i,ch in enumerate(name):
        label(c,BODY-5.1,cy-7.2+i*5.8,ch,4.3,dark,True,"center")
    shape(c,arc(BODY,cy,21,-90,90),stroke=dark,width=.23,close=False)
    pivot(c,BODY,cy)
    if assembled:
        needle(c,BODY,cy,dark,-78.75)


def board(c, assembled=False):
    outline = [(0,0),(BODY,0)]
    for cy,*_ in TRACKS:
        outline.extend(arc(BODY,cy,RADIUS,-90,90))
    outline.extend([(BODY,HEIGHT),(0,HEIGHT)])
    shape(c,outline,PAPER)
    rect(c,0,0,BODY,16.2,INK)
    rect(c,0,0,3.4,16.2,GOLD)
    label(c,8.75,11.1,"逃逸计划",7.1,PAPER,True)
    line(c,42.5,4,42.5,12,GOLD,.35)
    label(c,46.5,10.6,"个人日程表",4.25,PAPER)
    label(c,211,10.3,"双轨起点  3",3.75,PAPER,True)
    label(c,343,10.3,"周末双轨均达 10 可逃离",3.75,PAPER,False,"right")
    for i,day in enumerate("一二三四五六日"):
        x = GRID_X+i*CARD_W
        rect(c,x,16.2,CARD_W,9.8,"#E4E4D8" if i<5 else "#F1D99F")
        label(c,x+CARD_W/2,23,"周"+day,4.25,INK,True,"center")
    for first,count,action in [(0,2,"采购"),(2,1,"调度"),(3,2,"安排"),(5,2,"周末预留一次")]:
        x=GRID_X+(first+count/2)*CARD_W
        label(c,x,31,action,3.15,MUTED,True,"center")
        half=pdfmetrics.stringWidth(action,"BoardBold",3.15)/2+2.5
        line(c,GRID_X+first*CARD_W+3,29.8,x-half,29.8)
        line(c,x+half,29.8,GRID_X+(first+count)*CARD_W-3,29.8)
    for i,(name,color) in enumerate([("上午","#F7F5EC"),("下午","#F1F0E6"),("夜晚","#E6EFED")]):
        y=GRID_Y+i*CARD_H
        rect(c,GRID_X,y,7*CARD_W,CARD_H,color)
        for j,ch in enumerate(name):
            label(c,4.4,y+CARD_H/2+j*4.7-1.4,ch,3.4,MUTED,True,"center")
        line(c,GRID_X,y,GRID_X+7*CARD_W,y,LINE,.25)
    gy_end = GRID_Y+3*CARD_H
    line(c,GRID_X,gy_end,GRID_X+7*CARD_W,gy_end)
    for i in range(8):
        x=GRID_X+i*CARD_W
        line(c,x,GRID_Y,x,gy_end)
        if i<7:
            # Small corner marks locate trim edges even when adjacent slots are occupied.
            for j in range(3):
                y=GRID_Y+j*CARD_H
                line(c,x,y,x+3,y,MUTED,.43)
                line(c,x,y,x,y+3,MUTED,.43)
    for cy,name,dark,light in TRACKS:
        dial(c,cy,name,dark,light,assembled)
    for x,title in [(GRID_X,"待买区"),(GRID_X+2*CARD_W,"未结算归档"),(GRID_X+5*CARD_W,"已结算归档")]:
        shape(c,[(x,239.2),(x+3.2,239.2),(x+1.6,241.5)],MUTED)
        label(c,x+5.1,241.8,title,3.75,INK,True)
    shape(c,outline,stroke=INK,width=.38)


def page(c, height):
    c.translate(0,height*mm)
    c.scale(mm,-mm)
    c.setLineJoin(1)


def key(c,x,y):
    line(c,x,y,x+50,y,INK,.25)
    for d in (0,50):
        line(c,x+d,y-1,x+d,y+1,INK,.25)
    label(c,x+25,y-1.5,"50 mm",2.6,MUTED,False,"center")


def parts(c,x,y,index):
    cy,name,color,_ = TRACKS[index]
    needle(c,x,y,color)
    label(c,x+29,y+1.2,name+"指针",3.15,color,True)


def assembly_note(c,x,y):
    label(c,x,y,"沿指针外轮廓裁下，在十字处穿孔，用双脚钉连到同色盘心。",3.1)
    label(c,x,y+5.3,"开局两针指向 3，深色刻度表示 5、7、9 分奖励门槛。",3.1)


def tiled_pdf(path):
    c=Canvas(str(path),pagesize=(210*mm,297*mm))
    c.setTitle("逃逸计划 · 玩家版图 · 双页 A4")
    for index,(start,end) in enumerate([(0,SEAM),(SEAM-5,WIDTH)]):
        page(c,297)
        c.saveState()
        c.translate(6-start,12)
        clip=c.beginPath()
        clip.rect(start-.25 if index==0 else start,-.25,
                  end-start+.25,HEIGHT+.5)
        c.clipPath(clip,stroke=0,fill=0)
        board(c)
        c.restoreState()
        seam_x=6+SEAM-start
        for a,b in [(8,11),(262,265)]:
            line(c,seam_x,a,seam_x,b,INK,.23)
        label(c,6,271.5,["左页　沿右侧定位线裁齐","右页　保留左侧 5 mm 搭边；将左页贴至定位线"][index],3.35,INK,True)
        parts(c,11,279,index)
        if index:
            assembly_note(c,77,277.5)
        else:
            key(c,145,280)
        label(c,6,290,"A4 · 实际大小 100%",2.7,MUTED)
        label(c,203,290,str(index+1)+" / 2",2.7,MUTED,False,"right")
        c.showPage()
    c.save()


def full_pdf(path, preview=False):
    w,h=(WIDTH+1,HEIGHT+1) if preview else (420,297)
    c=Canvas(str(path),pagesize=(w*mm,h*mm))
    c.setTitle("逃逸计划 · 玩家版图")
    page(c,h)
    c.saveState()
    c.translate((w-WIDTH)/2,.5 if preview else 12)
    board(c,preview)
    c.restoreState()
    if not preview:
        parts(c,20,274,0)
        parts(c,86,274,1)
        assembly_note(c,159,273)
        key(c,348,276)
        label(c,16,287,"A3 · 实际大小 100%",2.7,MUTED)
    c.showPage()
    c.save()


if __name__=="__main__":
    OUT.mkdir(parents=True,exist_ok=True)
    PREVIEW.parent.mkdir(parents=True,exist_ok=True)
    tiled_pdf(OUT/"逃逸计划-玩家版图-A4拼接.pdf")
    full_pdf(OUT/"逃逸计划-玩家版图-A3.pdf")
    with TemporaryDirectory() as tmp:
        proof=Path(tmp)/"proof.pdf"
        full_pdf(proof,preview=True)
        run(["pdftoppm","-singlefile","-png","-r","105",str(proof),
             str(PREVIEW.with_suffix(""))],check=True)
