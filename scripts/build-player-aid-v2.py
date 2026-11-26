from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
import pypdfium2 as pdfium

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/player-aid-v2-148x210mm-duplex.pdf'
pdfmetrics.registerFont(TTFont('Hei','C:/Windows/Fonts/simhei.ttf'))
c=canvas.Canvas(str(OUT),pagesize=(148*mm,210*mm))
c.setTitle('第二宇宙速度 · 玩家说明卡 · 流程与指示物')
style=ParagraphStyle('body',fontName='Hei',fontSize=10,leading=14,textColor=HexColor('#242826'),wordWrap='CJK')
def rect(x,y,w,h,color):
    c.setFillColor(HexColor(color));c.rect(x*mm,y*mm,w*mm,h*mm,fill=1,stroke=0)
def txt(x,y,s,size,color='#242826'):
    c.setFillColor(HexColor(color));c.setFont('Hei',size);c.drawString(x*mm,y*mm,s)
def page(title,subtitle):
    rect(0,0,148,210,'#f4f0e7');rect(0,192,148,18,'#242826')
    txt(6,201,title,14,'#ffffff');txt(6,195,subtitle,8,'#d6c9a7')
    return 187*mm
def section(y,title,body,color='#267867'):
    txt(6,y/mm-3,title,11,color);y-=5*mm
    p=Paragraph(body,style);w,h=p.wrap(136*mm,1000)
    p.drawOn(c,6*mm,y-h);return y-h-3*mm
y=page('每周行动流程','第二宇宙速度 / 正面')
for title,body in [
('01  公开本周事件','先处理事件的立即效果，其余效果在指定时点处理。清除上周的市场刷新保护。每个阶段都由先手开始，全员完成后再进入下一阶段。'),
('02  周一、周二：采购','每人每天可购买1张牌，或刷新横向、纵向相邻的2张Ⅰ级牌，或刷新1张Ⅱ级牌，也可以跳过。刷新不另付费；旧牌放回对应牌堆底，立即补牌。被刷新的位置本周不能再次刷新，但可以购买。购买后也立即补牌。'),
('03  周三调度；周四、周五安排','周三可多次移动、撤回或弃置自己的活动。周四、周五，每人每天可从手牌安排1张，也可跳过；安排前可以撤回旧牌腾出位置。行动阶段的星期不限制卡牌放在哪一天。'),
('04  保留市场牌，然后锁定日程','待买区为空，且周日上午空闲时，可免费保留1张市场牌，之后仍须付费购买。永久双休生效后，周六上午空闲也符合条件。随后锁定日程，处理事件的查岗前效果。'),
('05  处理查岗与事件','事件要求查岗时，掷公共六面骰检查对应的工作日白天。该日未受保护的摸鱼活动被查中，本周暂停。首查命中的玩家最多再接受1次追查。掷完后可消耗履职保护活动，再处理查岗后事件和精神状态事件。'),
('06  执行活动，领取工资，检查逃离','按周一至周日、每天上午→下午→夜晚执行；Ⅱ级只在下午执行1次。满足条件后先付费用，再领取收益。有完成次数的牌推进1次，达到次数便领取完成奖励并归档。最后领取工资（3＋工资区剩余履职数量）及尚未领取的事件资金。'),
]: y=section(y,title,body)
y=section(y,'逃离条件','理智至少为6是必需条件。在此基础上，本周实际副业至少为10，或当前现金至少为50，满足其中一项即可选择逃离。工资和普通卖货收入不计入副业。若游戏继续，轮换先手，开始下一周。')
assert y>3*mm, y/mm
c.showPage()
y=page('四种指示物','第二宇宙速度 / 背面 · 均使用纯色木块')
for title,body,color in [
('灵感｜放在空白夜晚','#',''),
]: pass
for title,body,color in [
('灵感｜放在空白夜晚','通过卡牌效果获得，可以在同一个空白夜晚叠放并跨周保留；空白夜晚不会自动产生灵感。在该夜晚安排活动时，清除那里的全部灵感。消耗时按牌面要求移除。转入特定活动的灵感只用于该牌，不能再支付其他灵感消耗。','#cf2c28'),
('履职｜默认放在工资区','工资区每枚履职使周薪增加1。首查、追查结束后，可消耗1枚履职，保护1张被查中的活动。只有牌面允许时才能转入活动；转入后不再增加工资，也不能用于查岗保护。撤回该活动时，履职回到工资区。','#526477'),
('自动｜每张活动最多1枚','由卡牌效果获得。该牌每次执行所需支付的资金费用合计减少1，最低为0；支持费与执行费不能分别减免。不降低购买价、打出费用或货品交易单价，也不提供普通查岗保护。移动活动时保留，撤回活动时移除。','#207768'),
('货品｜放在库存或有容量的活动上','安排有货品容量的活动时，可选择装入数量：先用库存，不足部分按每件3资金购买。新获得的货品可放库存或尚未满容量的合法活动上。已放好的货品不能随意搬运；按牌面效果移动，或撤回活动时收回库存。卖价按牌面处理；只有明确写明的牌才让货品计入副业，库存货品不产生副业。','#ab6a15'),
]: y=section(y,title,body,color)
y=section(y,'理智是当前状态，不是每周重复增减','以基础3计算，加永久双休加成2及有效牌面理智影响；每占用1个夜晚减1，周日白天全部占满再减1。周六双休白天全占不扣理智。显示范围为0—10；安排或移动后，按上述公式计算的原始理智不得低于0。')
y=section(y,'暂停与撤回不同','被查停的牌本周不执行、不付执行费用，也不推进完成次数，但仍保留理智影响和占用压力。撤回才解除这些影响；日程牌通常跨周保留，不必每周重新安排。')
assert y>3*mm,y/mm
c.showPage();c.save()
doc=pdfium.PdfDocument(str(OUT))
for i,p in enumerate(doc):
    p.render(scale=3).to_pil().save(ROOT/f'designs/player-aid-v2-{i+1}.png')
print(OUT)


