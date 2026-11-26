from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import json

ROOT=Path(__file__).parent
im=Image.new('RGB',(1700,1180),'#f4f1e9'); d=ImageDraw.Draw(im)
regular='C:/Windows/Fonts/msyh.ttc'; bold='C:/Windows/Fonts/msyhbd.ttc'
ink='#26342f'; muted='#69716a'; failures=[]
def font(size,b=False): return ImageFont.truetype(bold if b else regular,size)
def text(x,y,s,size=20,b=False,color=ink):
    d.text((x,y),s,font=font(size,b),fill=color)
def line(x,y,x2,y2,color='#b8bcb2',width=1):d.line((x,y,x2,y2),fill=color,width=width)
def card(x,y,h):
    d.rounded_rectangle((x,y,x+315,y+h),radius=12,fill='#fffdf5',outline=ink,width=2)
def row(x,y,s,size=20,b=False):
    if d.textbbox((0,0),s,font=font(size,b))[2]>275: failures.append(s)
    text(x+20,y,s,size,b)
text(60,30,'卡面分区 · 比例与文字容量',30,True)
text(60,82,'统一宽 63 mm     4h：88 mm     8h：176 mm     正文 11 pt 起',21)
text(60,116,'浅色分区仅用于说明；正式卡面靠留白与位置组织，不绘制六个框。',20,color=muted)
bottom=1080
def skeleton(x,h,zones,label):
    y=bottom-h; text(x,y-40,label,23,True);card(x,y,h)
    cur=y
    fills=['#e1e7db','#edf0e6','#f0e7d6','#fffdf5','#e9eee4','#e1e7db']
    for i,(mm,title,desc) in enumerate(zones):
        height=mm*5
        d.rectangle((x+2,cur+2,x+313,cur+height-1),fill=fills[i])
        text(x+20,cur+5,title,21,True)
        if height>=60:text(x+20,cur+33,desc,20,color=muted)
        cur+=height
    d.rounded_rectangle((x,y,x+315,y+h),radius=12,outline=ink,width=2)
    line(x-16,y,x-16,bottom);line(x-22,y,x-10,y);line(x-22,bottom,x-10,bottom)
    text(x+98,bottom+14,'63 mm',20)
skeleton(65,440,[(12,'牌头 · 名称 / 时长','路线只用统一徽记'),(8,'安排 · 理智 / 限制',''),(12,'插画 · 可让位','复杂短牌可取消'),(36,'效果 · 主要阅读区','门槛、支出、收益、例外'),(12,'操作 · 指示物 / 进度','无需要时不印空槽'),(8,'购买 · 价格 / 技能','')],'4h · 63 × 88 mm')
skeleton(465,880,[(12,'牌头 · 名称 / 时长','同字号，不放大一倍'),(12,'安排 · 理智 / 限制','打出动作也放在这里'),(72,'插画 · 弹性空间','长牌多出的空间优先给画面'),(52,'效果 · 主要阅读区','每次效果与完成奖励分开'),(20,'操作 · 指示物 / 进度','存放资源与计数轨道分开'),(8,'购买 · 价格 / 技能','')],'8h · 63 × 176 mm')
def sample_head(x,name,subtitle,price,require):
    y=bottom-440;card(x,y,440)
    d.rectangle((x+3,y+3,x+312,y+54),fill='#dfe6e8')
    row(x,y+10,name,26,True);text(x+257,y+14,'4h',23,True)
    row(x,y+64,subtitle,20)
    line(x+20,bottom-41,x+295,bottom-41)
    row(x,bottom-33,'买价 '+price+'     技能 '+require,20,True)
    return y
x=875;text(x,600,'复杂短牌 · 无插画',23,True)
y=sample_head(x,'例行汇报','工作白天 · 免查岗','4','—')
row(x,y+96,'日程理智 −1',20,True)
line(x+20,y+132,x+295,y+132)
row(x,y+145,'每次：奖金 +1',25,True)
row(x,y+185,'看 2 张，原价买至多 1 张',20)
row(x,y+240,'理智 ≥6 时',20,True)
row(x,y+275,'另得奖金 +1',23,True)
row(x,y+313,'改为看 4 张',23,True)
row(x,y+365,'每周执行',20)
x=1275;text(x,600,'特殊触发 · 无插画',23,True)
y=sample_head(x,'砸烂地球','锁定后 · 查岗前','4','WW')
row(x,y+105,'理智 ≤1 时触发',23,True)
line(x+20,y+143,x+295,y+143)
for i,s in enumerate(['揭示 2 张事件。','选 1 张替换自己的事件，','另1张替换其余玩家事件。','公共汇率不变。']):row(x,y+161+i*39,s,20)
row(x,y+351,'生效后弃置本牌',21,True)
text(875,220,'先保证复杂短牌能读清',24,True)
for i,s in enumerate(['牌名约 15 pt，正文至少 11 pt。','每行约 14 个汉字，不靠缩字塞满。','主收益突出，条件紧贴对应效果。','购买固定底部，执行费用留在中部。','徽章、按钮、嵌套面板全部取消。','这两张为文字容量样张，非美术定稿。']):text(875,270+i*42,s,21,color=muted)
im.save(ROOT/'layout-zones-v2.png')
audit={'scalePxPerMM':5,'shortPx':[315,440],'longPx':[315,880],'heightRatio':2,'bodyPt':20/5/25.4*72,'textWidthFailures':failures,'scope':'two short-card text samples and dimensioned zoning; not full deck'}
(ROOT/'layout-check.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(audit,ensure_ascii=False))
assert not failures

