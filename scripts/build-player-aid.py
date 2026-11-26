from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
import pypdfium2 as pdfium

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/player-aid-105x148mm.pdf'
PNG=ROOT/'designs/player-aid-105x148mm.png'
pdfmetrics.registerFont(TTFont('Hei','C:/Windows/Fonts/simhei.ttf'))
c=canvas.Canvas(str(OUT),pagesize=(105*mm,148*mm))
c.setTitle('第二宇宙速度 · 玩家说明卡')
def box(x,y,w,h,color):
    c.setFillColor(HexColor(color));c.rect(x*mm,y*mm,w*mm,h*mm,fill=1,stroke=0)
def text(x,y,s,size=8,color='#242826'):
    c.setFillColor(HexColor(color));c.setFont('Hei',size);c.drawString(x*mm,y*mm,s)
box(0,0,105,148,'#f4f0e7')
box(0,130,105,18,'#242826')
text(6,140,'第二宇宙速度',14,'#ffffff')
text(6,134,'玩家速查 / 每周流程',8,'#d6c9a7')
def heading(y,num,title):
    box(6,y-1,5,5,'#267867');text(7,y,num,9,'#ffffff');text(14,y,title,10)
heading(123,'1','公开事件')
text(14,118,'处理即时效果；清除上周市场刷新保护。')
heading(110,'2','依次行动')
for y,day,desc in [(104,'周一、周二','各买1张，或刷新，或跳过。'),(99,'周三','自由调度：移动、撤回、弃置。'),(94,'周四、周五','各安排1张；可先撤回旧牌。')]:
    text(14,y,day,8,'#267867');text(38,y,desc,7.7)
text(14,88,'刷新：相邻2张Ⅰ级 / 任意1张Ⅱ级。',7.5)
text(14,83,'每阶段全员完成再前进；星期不限制放牌日期。',7.5)
heading(75,'3','锁牌 → 查岗 → 执行')
text(14,69,'锁牌：待买区空，且休息日上午空闲，保留1张。',7.5)
text(14,64,'随后锁定日程，按事件处理骰前效果与查岗。',7.5)
text(14,59,'查岗：D6查工作白天；首查命中者最多追查1次。',7.5)
text(14,54,'掷完后可消耗履职，每枚保护1张；再处理事件。',7.5)
text(14,49,'执行：周一至周日，上午 → 下午 → 夜晚。',7.5)
text(14,44,'先查条件、付费用，再获收益；Ⅱ级只在下午执行。',7.5)
text(14,39,'成功执行推进1次；次数满，领完成奖励并归档。',7.5)
heading(31,'4','发薪 → 检查逃离 → 轮换先手')
text(14,25,'工资＝3＋工资区剩余履职；活动收益不重复领取。',7.5)
box(6,10,93,11,'#242826')
text(10,16,'逃离：理智 ≥6，且满足以下任一项',9,'#ffffff')
text(10,12,'本周实际副业 ≥10   /   当前现金 ≥50',8,'#ffffff')
text(6,5,'查停不撤牌：不执行、不付费、不推进；理智影响仍在。',7)
c.showPage();c.save()
doc=pdfium.PdfDocument(str(OUT));doc[0].render(scale=3).to_pil().save(PNG)
print(OUT);print(PNG)
