"""Current-rule player aid: vector A5 card and two-up A4 print sheet."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4, landscape

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
pdfmetrics.registerFont(TTFont('CN', 'C:/Windows/Fonts/msyh.ttc', subfontIndex=0))
pdfmetrics.registerFont(TTFont('CNB', 'C:/Windows/Fonts/msyhbd.ttc', subfontIndex=0))
GREEN = '#234B42'
CREAM = '#F8F3E5'
INK = '#243C35'
MUTED = '#607269'
GOLD = '#B59A5E'
W, H = 148, 210

def draw_card(c):
    def rect(x, y, w, h, color, stroke=None):
        c.setFillColor(HexColor(color))
        if stroke: c.setStrokeColor(HexColor(stroke))
        c.setLineWidth(.35)
        c.rect(x*mm, (H-y-h)*mm, w*mm, h*mm, fill=1, stroke=bool(stroke))
    def text(x, y, s, size=9, bold=False, color=INK):
        c.setFont('CNB' if bold else 'CN', size)
        c.setFillColor(HexColor(color))
        c.drawString(x*mm, (H-y)*mm, s)
        assert x*mm+pdfmetrics.stringWidth(s,'CNB' if bold else 'CN',size)<(W-5)*mm, s
    def line(x,y,x2,y2,color=GOLD):
        c.setStrokeColor(HexColor(color));c.setLineWidth(.4)
        c.line(x*mm,(H-y)*mm,x2*mm,(H-y2)*mm)
    def section(y, number, title, note=''):
        text(8,y,number,9,True,GOLD)
        text(16,y,title,11,True)
        if note:text(78,y,note,7.2,color=MUTED)
        line(8,y+2,140,y+2)

    rect(0,0,W,H,CREAM)
    rect(0,0,W,24,GREEN)
    text(8,9,'逃离工位',9,True,'#DFD1AD')
    text(8,19,'玩家流程速查',20,True,CREAM)
    text(113,10,'每周一循环',8,color=CREAM)
    text(113,18,'先安排 · 后结算',7,color='#DFD1AD')
    rect(8,28,132,15,'#EAE3CD')
    text(12,34,'逃离条件',8,True)
    text(12,40,'理智 ≥6  ＋ 〔本周副业 ≥10  或  现金 ≥50〕',11,True)

    section(50,'01','安排一周','每阶段轮流；所有人完成再推进')
    text(8,58,'周初',9,True)
    text(28,58,'公开事件，先处理“立即生效”。',9)
    text(8,66,'周一／二',9,True)
    text(28,66,'各买 1 张，或刷新市场，或跳过。',9)
    text(28,72,'刷新：横／竖相邻 2 张 I 级，或 1 张 II 级。',8.4)
    text(28,77,'刷新位置本周受保护，仍可购买；空位立即补牌。',7.7,color=MUTED)
    text(8,85,'周三',9,True)
    text(28,85,'调度：可多次移动、撤回；也可弃牌。',9)
    text(8,93,'周四／五',9,True)
    text(28,93,'各安排 1 张手牌；可先撤回旧牌腾位置。',9)
    text(8,100,'可安排整周任意合法位置；跳过无奖励，只推进当前阶段。',8,color=MUTED)

    section(109,'02','周末结算','按以下顺序处理')
    steps=[
        ('1','锁牌 → 锁定日程',
         '周日上午空闲可锁 1 张；永久双休后，周六上午也可。'),
        ('2','事件 → 查岗 → 保护',
         '先处理事件替换及骰前效果；首查命中最多追查一次。'),
        ('3','精神状态事件',
         '处理查岗后事件，再检查一次理智；支持费随牌支付。'),
        ('4','顺序执行日程',
         '按周一至周日执行，先付费后立刻领钱；II级在下午执行。'),
        ('5','领工资 → 判断逃离',
         '活动资金此前已收；领工资与未发事件资金，核对副业。'),
    ]
    for i,(num,title,detail) in enumerate(steps):
        y=117+i*11
        text(8,y,num,10,True,GOLD)
        text(16,y,title,9,True)
        text(16,y+4.5,detail,7.6)
    text(8,172,'工资＝3＋工资区履职。逃离者退出；N−1 人逃离后结束。',8,color=MUTED)

    line(8,176,140,176)
    text(8,182,'理智与时间',9,True)
    text(78,182,'别忘了',9,True)
    text(8,188,'每个占用夜晚 −1；周日白天全占 −1。',7.4)
    text(8,193,'I 级占一格；II 级占全天，不能放夜晚。',7.4)
    text(8,198,'安排后理智不能低于 0。',7.4)
    text(78,188,'查停：不罚钱，保留理智，不执行。',7.4)
    text(78,193,'履职 −1：保护一张被查中的牌。',7.4)
    text(78,198,'待买仅 1 张；购买前不能替换或弃置。',7.4)
    line(8,202,140,202)
    text(8,206,'现行 Demo · 2026.11.06',6.5,color=MUTED)
    text(89,206,'特殊效果按牌面；完整细则见说明书',6.5,color=MUTED)

single=OUT/'player-flow-aid-current-A5.pdf'
c=canvas.Canvas(str(single),pagesize=(W*mm,H*mm))
c.setTitle('逃离工位 · 玩家流程速查卡')
draw_card(c);c.showPage();c.save()

sheet=OUT/'player-flow-aid-current-A4.pdf'
c=canvas.Canvas(str(sheet),pagesize=landscape(A4))
c.setTitle('逃离工位 · 玩家流程速查卡 · A4两张')
scale=140/148
cw,ch=W*scale,H*scale
for x in (6.5,150.5):
    y=(210-ch)/2
    c.saveState();c.translate(x*mm,y*mm);c.scale(scale,scale);draw_card(c);c.restoreState()
    c.setStrokeColor(HexColor('#A8AEA7'));c.setLineWidth(.3)
    for xx,dx in ((x,-1),(x+cw,1)):
        for yy,dy in ((y,-1),(y+ch,1)):
            c.line((xx+dx*.6)*mm, yy*mm,(xx+dx*2)*mm,yy*mm)
            c.line(xx*mm,(yy+dy*.6)*mm,xx*mm,(yy+dy*2)*mm)
c.showPage();c.save()
print(single)
print(sheet)
