"""Build the illustrated reading edition and A4 saddle-stitch imposition.

Uses the current Markdown as its rules source. Crops only at comic gutters;
never replaces or paints over the integrated illustration lettering.
"""
from __future__ import annotations

import copy
import html
import json
import math
import re
from pathlib import Path

from PIL import Image as PILImage
from pypdf import PdfReader, PdfWriter, Transformation
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import (
    BaseDocTemplate, Flowable, Frame, Image, KeepTogether, NextPageTemplate,
    PageBreak, PageTemplate, Paragraph, Spacer, Table, TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf'
TMP = ROOT / 'tmp/pdfs/rulebook'
ART = ROOT / 'designs/escape-plan'
OUT.mkdir(parents=True, exist_ok=True)
TMP.mkdir(parents=True, exist_ok=True)
W, H = 148.5 * mm, 210 * mm
INNER, OUTER, TOP, BOTTOM = 16 * mm, 12 * mm, 15 * mm, 15 * mm
CW = W - INNER - OUTER

NAVY = colors.HexColor('#17334D')
BLUE = colors.HexColor('#DBEDF5')
CORAL = colors.HexColor('#DF7C65')
CREAM = colors.HexColor('#FCF8EF')
INK = colors.HexColor('#263E50')
MUTED = colors.HexColor('#627987')
LINE = colors.HexColor('#D4E0E4')
TEAL = colors.HexColor('#398B83')
PALE = colors.HexColor('#F1F6F7')

pdfmetrics.registerFont(TTFont('Book', 'C:/Windows/Fonts/msyh.ttc', subfontIndex=0))
pdfmetrics.registerFont(TTFont('BookBold', 'C:/Windows/Fonts/msyhbd.ttc', subfontIndex=0))
pdfmetrics.registerFontFamily('Book', normal='Book', bold='BookBold', italic='Book', boldItalic='BookBold')

ST = {
    'body': ParagraphStyle('body', fontName='Book', fontSize=9.4, leading=14.8,
                           textColor=INK, spaceAfter=5.5, wordWrap='CJK',
                           splitLongWords=True, allowWidows=0, allowOrphans=0),
    'h3': ParagraphStyle('h3', fontName='BookBold', fontSize=11.3, leading=17,
                         textColor=NAVY, spaceBefore=11, spaceAfter=6, keepWithNext=True,
                         wordWrap='CJK'),
    'small': ParagraphStyle('small', fontName='Book', fontSize=8.2, leading=12.7,
                            textColor=MUTED, spaceAfter=5, wordWrap='CJK'),
    'table': ParagraphStyle('table', fontName='Book', fontSize=8.6, leading=13.3,
                            textColor=INK, wordWrap='CJK', spaceAfter=0),
    'tablehead': ParagraphStyle('tablehead', fontName='BookBold', fontSize=8.5, leading=13,
                                textColor=NAVY, wordWrap='CJK'),
    'bullet': ParagraphStyle('bullet', fontName='Book', fontSize=9.4, leading=14.8,
                             textColor=INK, leftIndent=10, firstLineIndent=-9,
                             spaceAfter=4, wordWrap='CJK', allowWidows=0, allowOrphans=0),
    'quote': ParagraphStyle('quote', fontName='BookBold', fontSize=14.5, leading=24,
                            textColor=NAVY, wordWrap='CJK', spaceAfter=12),
    'toc': ParagraphStyle('toc', fontName='Book', fontSize=9.5, leading=17.2,
                          textColor=NAVY, leftIndent=0, rightIndent=14),
    'event': ParagraphStyle('event', fontName='Book', fontSize=9.1, leading=14.4,
                            textColor=INK, wordWrap='CJK', spaceAfter=6),
    'question': ParagraphStyle('question', fontName='BookBold', fontSize=9.4, leading=15.1,
                               textColor=NAVY, wordWrap='CJK', spaceBefore=6, spaceAfter=3,
                               keepWithNext=True),
}


def markup(text):
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    text = html.escape(text)
    text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
    text = re.sub(r'`([^`]+)`', r'\1', text)
    return text


def para(text, style='body'):
    return Paragraph(markup(text), ST[style])


def label(c, text, x, y, size=9, color=NAVY, bold=False):
    c.setFont('BookBold' if bold else 'Book', size)
    c.setFillColor(color)
    c.drawString(x, y, text)


def wrap_label(c, text, x, y, width, size=8.5, color=INK, bold=False):
    sty = ParagraphStyle('vectorlabel', fontName='BookBold' if bold else 'Book',
                         fontSize=size, leading=size*1.5, textColor=color, wordWrap='CJK')
    p = Paragraph(markup(text), sty)
    _, hh = p.wrap(width, 1000)
    p.drawOn(c, x, y-hh)
    return hh


class Chapter(Flowable):
    def __init__(self, number, title):
        Flowable.__init__(self)
        self.number, self.title = number, title
        self.width, self.height = CW, 61
        self.keepWithNext = True

    def draw(self):
        c = self.canv
        c.setStrokeColor(LINE)
        c.setLineWidth(.7)
        c.line(0, 10, CW, 10)
        label(c, f'{self.number:02d}', 0, 26, 29, CORAL, True)
        label(c, self.title, 50, 29, 17, NAVY, True)


class Diagram(Flowable):
    def __init__(self, kind):
        Flowable.__init__(self)
        self.kind = kind
        self.width = CW
        self.height = {'goal':122, 'week':121, 'schedule':146, 'sanity':108,
                       'inspection':136, 'archive':91, 'tokens':75}.get(kind,110)

    def draw(self):
        c, h = self.canv, self.height
        c.setFillColor(PALE)
        c.roundRect(0, 9, CW, h-12, 7, fill=1, stroke=0)
        if self.kind == 'goal':
            label(c, '每周结算后', 13, h-25, 8, MUTED)
            label(c, '理智 ≥6', 13, h-50, 19, NAVY, True)
            label(c, '且满足任一项', 13, h-70, 8.5, MUTED)
            x, bw = 136, (CW-155)/2
            for k, (value, title) in enumerate([('10','本周实际副业'),('50','当前现金')]):
                xx=x+k*(bw+9)
                c.setFillColor(colors.white)
                c.roundRect(xx, 36, bw, 58, 4, fill=1, stroke=0)
                label(c, title, xx+8, 77, 8, MUTED)
                label(c, '≥'+value, xx+8, 48, 22, TEAL if k==0 else CORAL, True)
            label(c, '达到条件后，可选择逃离并获胜。', 13, 20, 8, MUTED)
        elif self.kind == 'week':
            steps=[('周一','采购'),('周二','采购'),('周三','调度'),('周四','安排'),('周五','安排')]
            gap=5; bw=(CW-24-gap*4)/5
            for i,(a,b) in enumerate(steps):
                x=12+i*(bw+gap)
                c.setFillColor(BLUE if i!=2 else colors.HexColor('#F7E8D6'))
                c.roundRect(x, 65, bw, 43, 4, fill=1, stroke=0)
                label(c,a,x+10,94,8,MUTED)
                label(c,b,x+10,77,11,NAVY,True)
            label(c,'采购：买 1 张；或刷新相邻 2 张 I 级／1 张 II 级。',12,51,8,NAVY)
            label(c,'调度：移动、撤回或弃置；安排：每个阶段新安排 1 张。',12,35,8,NAVY)
            label(c,'周末：锁牌 → 锁定日程 → 查岗与执行 → 算账 → 判断逃离',12,19,7.6,NAVY)
        elif self.kind=='schedule':
            x0,y0=42,34; gw=(CW-54)/7; gh=27
            for j,t in enumerate(['夜晚','下午','上午']):
                label(c,t,11,y0+j*gh+9,8,MUTED)
            for i,d in enumerate(['一','二','三','四','五','六','日']):
                label(c,'周'+d,x0+i*gw+7,124,7.7,MUTED)
                for j in range(3):
                    c.setFillColor(colors.white)
                    c.setStrokeColor(LINE)
                    c.rect(x0+i*gw,y0+j*gh,gw,gh,fill=1,stroke=1)
            c.setFillColor(CORAL)
            c.rect(x0+3, y0+gh*2+3, gw-6, gh-6, fill=1,stroke=0)
            label(c,'4h',x0+9,y0+gh*2+10,9,colors.white,True)
            c.setFillColor(TEAL)
            c.rect(x0+2*gw+3,y0+gh+3,gw-6,gh*2-6,fill=1,stroke=0)
            label(c,'8h',x0+2*gw+8,y0+gh*2-4,9,colors.white,True)
            label(c,'I 级占一格；II 级占同日白天两格，下午仅执行一次。',11,18,7.8,MUTED)
        elif self.kind=='sanity':
            terms=[('3','基础'),('+4','正理智'),('−1','负理智'),('−1','夜占用'),('−1','周日全占'),('=4','当前理智')]
            bw=(CW-24)/6
            for i,(a,b) in enumerate(terms):
                x=12+i*bw
                label(c,a,x+6,62,21,TEAL if i in (1,5) else NAVY,True)
                label(c,b,x+1,43,7.5,MUTED)
            label(c,'由当前版图计算；显示范围 0–10，不逐周累计。',12,20,8,MUTED)
            label(c,'理智计算示例',12, h-19,8,MUTED)
        elif self.kind=='inspection':
            label(c,'公共骰：1–6 对应周一至周六',12,h-23,9,NAVY,True)
            c.setFillColor(BLUE); c.roundRect(12,63,95,35,4,fill=1,stroke=0)
            label(c,'首查工作白天',21,77,9,NAVY,True)
            c.setStrokeColor(MUTED);c.line(107,80,133,80)
            label(c,'命中',139,94,8,CORAL,True)
            label(c,'最多追查 1 次',139,76,10,NAVY,True)
            label(c,'落空',139,51,8,TEAL,True)
            label(c,'退出本轮，不再追查',139,33,9,NAVY,True)
            c.line(120,80,120,40);c.line(120,40,131,40)
            label(c,'掷完后：1 枚履职保护 1 张牌；不掷第三次。',12,17,7.8,MUTED)
        elif self.kind=='archive':
            nodes=[('安排','放进日程'),('成功执行','推进次数'),('完成归档','收回进度钱币')]
            bw=(CW-44)/3
            for i,(a,b) in enumerate(nodes):
                x=12+i*(bw+10)
                c.setFillColor(BLUE if i<2 else colors.HexColor('#DDEDE5'))
                c.roundRect(x,29,bw,48,4,fill=1,stroke=0)
                label(c,a,x+8,58,10,NAVY,True)
                label(c,b,x+8,41,7.4,MUTED)
            label(c,'归档要求按不同名计算；不消耗归档。',12,15,8,MUTED)
        elif self.kind=='tokens':
            items=[('灵感','空夜'),('履职','工资区'),('自动','活动牌'),('货品','库存／活动牌')]
            bw=(CW-24)/4
            for i,(a,b) in enumerate(items):
                x=12+i*bw
                token(c,i,x+10,51,8)
                label(c,a,x+25,48,10,NAVY,True)
                label(c,b,x+2,24,7.8,MUTED)


def token(c, kind, x, y, r=7):
    c.setStrokeColor([CORAL,NAVY,TEAL,MUTED][kind]);c.setLineWidth(1.3)
    c.setFillColor(colors.white)
    p=c.beginPath()
    if kind==0:
        for i in range(8):
            a=math.pi/2+i*math.pi/4;rr=r if i%2==0 else r*.35
            xx,yy=x+math.cos(a)*rr,y+math.sin(a)*rr
            p.moveTo(xx,yy) if i==0 else p.lineTo(xx,yy)
        p.close();c.drawPath(p,fill=1,stroke=1)
    elif kind==1:
        p.moveTo(x-r,y+r);p.lineTo(x+r,y+r);p.lineTo(x+r*.8,y-r*.3)
        p.lineTo(x,y-r);p.lineTo(x-r*.8,y-r*.3);p.close();c.drawPath(p,fill=1,stroke=1)
    elif kind==2:
        c.circle(x,y,r,fill=1,stroke=1);c.circle(x,y,r*.38,fill=0,stroke=1)
        for i in range(8):
            a=i*math.pi/4;c.line(x+math.cos(a)*r,y+math.sin(a)*r,x+math.cos(a)*(r+2),y+math.sin(a)*(r+2))
    else:
        c.rect(x-r,y-r,r*2,r*2,fill=1,stroke=1)
        c.line(x,y-r,x,y+r);c.line(x-r,y+r*.35,x+r,y+r*.35)


class FullPage(Flowable):
    def __init__(self, kind, payload=None):
        Flowable.__init__(self);self.kind=kind;self.payload=payload
        self.width=CW;self.height=H-TOP-BOTTOM-1

    def draw(self):
        # Draw in physical page coordinates, independent of mirrored frame origin.
        c=self.canv;c.saveState()
        c.translate(-self._frame_x, -BOTTOM)
        if self.kind=='cover':
            c.setFillColor(CREAM);c.rect(0,0,W,H,fill=1,stroke=0)
            image_path=ART/'cover-concept-v2.png'
            aw=W-12*mm
            c.drawImage(str(image_path),6*mm,H-9*mm-aw,width=aw,height=aw)
            label(c,'游戏说明书',17*mm,44*mm,19,NAVY,True)
            label(c,'2–4 人  /  默认规则',17*mm,34*mm,9,MUTED)
            c.setStrokeColor(CORAL);c.setLineWidth(2);c.line(17*mm,26*mm,W-17*mm,26*mm)
            label(c,'白天给公司画饼，晚上给自己造船。',17*mm,17*mm,9,NAVY)
        elif self.kind=='comic':
            path,title=self.payload
            image=PILImage.open(path);iw,ih=image.size
            aw=W-20*mm;ah=H-32*mm
            scale=min(aw/iw,ah/ih);dw,dh=iw*scale,ih*scale
            x=(W-dw)/2;y=(H-dh)/2-1*mm
            label(c,title,10*mm,H-11*mm,8,MUTED)
            c.drawImage(str(path),x,y,width=dw,height=dh)
        elif self.kind=='worksheet':
            label(c,'日程草案',16*mm,H-24*mm,22,NAVY,True)
            label(c,'记录用；正式活动仍按每周阶段安排。',16*mm,H-34*mm,8.5,MUTED)
            x0=22*mm;y0=H-102*mm;gw=(W-34*mm)/7;gh=17*mm
            for i,d in enumerate('一二三四五六日'):
                label(c,'周'+d,x0+i*gw+4,H-45*mm,8,MUTED)
                for j in range(3):
                    c.setStrokeColor(LINE);c.rect(x0+i*gw,y0+j*gh,gw,gh,fill=0,stroke=1)
            for j,t in enumerate(['夜晚','下午','上午']):label(c,t,8*mm,y0+j*gh+7*mm,8,MUTED)
            for i,t in enumerate(['当前现金','预计支持费用','预计执行费用','原始理智','本周实际副业']):
                yy=H-121*mm-i*12*mm
                label(c,t,16*mm,yy,9,NAVY)
                c.setStrokeColor(LINE);c.line(57*mm,yy-1*mm,W-16*mm,yy-1*mm)
        elif self.kind=='ledger':
            label(c,'周末账本',16*mm,H-24*mm,22,NAVY,True)
            label(c,'先付费用，后领总账；副业与现金分别核对。',16*mm,H-34*mm,8.5,MUTED)
            heads=['周次','副业','其他现金','工资','现金余额','理智']
            widths=[15,19,24,17,24,18];x=15*mm;y=H-51*mm;rh=12*mm
            for title,ww in zip(heads,widths):
                label(c,title,x+2*mm,y,8,NAVY,True);x+=ww*mm
            for i in range(10):
                c.setStrokeColor(LINE);c.line(15*mm,y-4*mm-i*rh,W-15*mm,y-4*mm-i*rh)
            label(c,'逃离：理智 ≥6，且本周实际副业 ≥10 或当前现金 ≥50。',15*mm,24*mm,8,NAVY)
        elif self.kind=='notes':
            label(c,'下一周的计划',16*mm,H-24*mm,22,NAVY,True)
            label(c,'给工作留一格，也给自己留一点余地。',16*mm,H-35*mm,8.5,MUTED)
            for i in range(13):
                yy=H-50*mm-i*10*mm;c.setStrokeColor(LINE);c.line(16*mm,yy,W-16*mm,yy)
        elif self.kind=='back':
            c.setFillColor(CREAM);c.rect(0,0,W,H,fill=1,stroke=0)
            # Keep the back quiet: just the approved final space panel and a small colophon.
            path=TMP/'galaxy.png';iw,ih=PILImage.open(path).size
            aw=W-28*mm;dh=aw*ih/iw
            c.drawImage(str(path),14*mm,H-42*mm-dh,width=aw,height=dh)
            label(c,'愿下一次晨会，少一只猴。',16*mm,67*mm,14,NAVY,True)
            label(c,'第二宇宙速度：逃逸计划',16*mm,40*mm,9,NAVY,True)
            label(c,'游戏说明书  /  规则对照 2026.11.06',16*mm,32*mm,8,MUTED)
            label(c,'A4 对折 · 骑马钉 · 成品约 148.5 × 210 mm',16*mm,24*mm,7.6,MUTED)
        c.restoreState()

    def drawOn(self, c, x, y, _sW=0):
        self._frame_x=x
        # Normal flowable origin is at bottom margin; compensate exact allocation.
        self._saved_height=self.height
        # Use page coordinates directly so artwork is stable for left/right pages.
        c.saveState();c.translate(0,BOTTOM-y)
        super().drawOn(c,x,y,_sW)
        c.restoreState()


class BookDoc(BaseDocTemplate):
    def __init__(self,path):
        super().__init__(str(path),pagesize=(W,H),leftMargin=INNER,rightMargin=OUTER,
                         topMargin=TOP,bottomMargin=BOTTOM,title='第二宇宙速度：逃逸计划 · 游戏说明书',
                         author='第二宇宙速度：逃逸计划',allowSplitting=True)
        # Frame position is mirrored dynamically for every page in beforeDrawPage.
        self.main_frame=Frame(INNER,BOTTOM,CW,H-TOP-BOTTOM,leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0,id='body')
        self.chapter_pages={};self.current_chapter='出发之前';self.last_page=0
        self.addPageTemplates([PageTemplate('art',[Frame(OUTER,BOTTOM,CW,H-TOP-BOTTOM,leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0,id='art')],onPage=self.art_page),
                               PageTemplate('body',[self.main_frame],onPage=self.decorate)])

    def beforePage(self):
        self.last_page=self.page

    def beforeDocument(self):
        self.current_chapter='阅读导航'
        self.chapter_pages={}

    def afterPage(self):
        if self.pageTemplate.id=='body':
            x=INNER if self.page%2 else OUTER
            self.canv.saveState()
            self.canv.setFont('Book',7)
            self.canv.setFillColor(MUTED)
            self.canv.drawRightString(x+CW,H-9*mm,self.current_chapter)
            self.canv.restoreState()

    def decorate(self,c,doc):
        x=INNER if doc.page%2 else OUTER
        self.main_frame._x1=x;self.main_frame._x2=x+CW;self.main_frame._geom()
        c.saveState()
        label(c,'第二宇宙速度 / 逃逸计划',x,H-9*mm,7,MUTED)
        c.setStrokeColor(LINE);c.setLineWidth(.5);c.line(x,11*mm,x+CW,11*mm)
        label(c,'游戏说明书',x,7*mm,6.8,MUTED)
        c.setFont('BookBold',8.5);c.setFillColor(NAVY)
        c.drawRightString(x+CW,6.8*mm,f'{doc.page:02d}')
        c.restoreState()

    def art_page(self,c,doc):
        if doc.page==1:return
        c.saveState();c.setFont('Book',7.5);c.setFillColor(MUTED)
        c.drawCentredString(W/2,6*mm,f'{doc.page:02d}');c.restoreState()

    def afterFlowable(self,f):
        if isinstance(f,FullPage) and f.kind=='comic':
            stem=f.payload[0].stem
            titles={'prologue-1':'序章  工区的引力','epilogue-1':'终章  时间属于自己'}
            if stem in titles:
                key=f'comic-{stem}'
                self.canv.bookmarkPage(key)
                self.canv.addOutlineEntry(titles[stem],key,0,False)
                self.notify('TOCEntry',(0,titles[stem],self.page,key))
        if isinstance(f,Chapter):
            self.current_chapter=f.title
            key=f'chapter-{f.number}'
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(f'{f.number:02d}  {f.title}',key,0,False)
            self.chapter_pages[f.number]=self.page
            self.notify('TOCEntry',(0,f'{f.number:02d}  {f.title}',self.page,key))


def table(rows):
    cols=len(rows[0]);head=rows[0]
    if cols==2:
        widths=[CW*.31,CW*.69]
        if head[0]=='骰面':widths=None
    elif cols==3:widths=[CW*.20,CW*.22,CW*.58]
    elif cols==4:widths=[CW*.12,CW*.17,CW*.31,CW*.40]
    elif cols==7:widths=[CW*.16]+[CW*.14]*6
    else:widths=[CW/cols]*cols
    data=[[para(v,'tablehead' if i==0 else 'table') for v in row] for i,row in enumerate(rows)]
    t=Table(data,colWidths=widths,repeatRows=1,hAlign='LEFT',spaceBefore=3,spaceAfter=9)
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,0),BLUE),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,PALE]),
        ('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),
        ('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),5),
        ('BOTTOMPADDING',(0,0),(-1,-1),5),('LINEBELOW',(0,0),(-1,0),.5,LINE),
        ('LINEBELOW',(0,-1),(-1,-1),.5,LINE),
    ]))
    return t


def parse_blocks(lines,chapter=0):
    result=[];i=0
    while i<len(lines):
        s=lines[i].strip()
        if not s or s=='---':i+=1;continue
        if s.startswith('### '):
            sub=s[4:]
            forced={2:['2.2'],6:['6.2'],7:['7.2'],9:['9.2'],10:['10.3'],11:['11.2'],12:['12.3'],13:['13.3'],15:['15.3','15.4']}
            if any(sub.startswith(prefix+' ') for prefix in forced.get(chapter,[])):
                result.append(PageBreak())
            result.append(para(s[4:],'h3'));i+=1;continue
        if s.startswith('|'):
            rows=[]
            while i<len(lines) and lines[i].strip().startswith('|'):
                cells=[v.strip() for v in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-+:?',v) for v in cells):rows.append(cells)
                i+=1
            if chapter==14:
                for name,copies,when,effect in rows[1:]:
                    heading=Paragraph(f'<b>{html.escape(name)}</b> <font size="7.5" color="#627987">{copies} 张 / {html.escape(when)}</font>',ST['question'])
                    result.append(KeepTogether([heading,para(effect,'event')]))
            elif chapter==4:
                # The phase graphic carries every operation from this table.
                result.append(Diagram('week'))
            elif len(rows[0])==5:
                for name,where,execute,sanity,tokens in rows[1:]:
                    result.append(KeepTogether([para(name,'h3'),para(f'**{where}**；{execute}。原放置理智影响：{sanity}。'),para(f'指示物与进度：{tokens}。','small')]))
            else:result.append(table(rows))
            continue
        if re.fullmatch(r'\*\*.+[？?]\*\*',s):
            result.append(para(s.strip('*'),'question'));i+=1;continue
        if s.startswith('- '):
            if chapter==4 and s.startswith('- 周五结束后，进入周末：'):
                # This sequence is already displayed in the weekly flow graphic.
                i+=1;continue
            result.append(para('• '+s[2:],'bullet'));i+=1;continue
        if re.match(r'^\d+\. ',s):
            result.append(para(s,'bullet'));i+=1;continue
        text=s;i+=1
        while i<len(lines) and lines[i].strip() and not re.match(r'^(### |\||- |\d+\. )',lines[i].strip()):
            text+=' '+lines[i].strip();i+=1
        # Screen-only helper text is excluded from the print edition.
        if text.startswith('网页版的「跳过本周剩余行动」'):continue
        text=text.replace('。带选择的活动，在网页版中也可以跳过本次执行。','。带选择的活动，也可以跳过本次执行。')
        result.append(para(text))
    return result


def crops():
    specifications=[
        ('comic-prologue-v2.png','prologue-1.png',(7,7,786,911)),
        ('comic-prologue-v2.png','prologue-2.png',(7,914,786,1977)),
        ('comic-epilogue-v1.png','epilogue-1.png',(7,6,786,947)),
        ('comic-epilogue-v1.png','epilogue-2.png',(7,951,786,1978)),
        ('comic-epilogue-v1.png','galaxy.png',(9,1589,783,1975)),
    ]
    for source,name,box in specifications:
        PILImage.open(ART/source).crop(box).save(TMP/name)


def full_page(story,kind,payload=None,next_template='art'):
    story += [NextPageTemplate(next_template),PageBreak(),FullPage(kind,payload)]


def build_story(padding=0):
    raw=(ROOT/'docs/rulebook-current.md').read_text(encoding='utf-8')
    chunks=re.split(r'^## (\d+)\. (.+)$',raw,flags=re.M)
    chapters=[(int(chunks[i]),chunks[i+1],chunks[i+2].split('## 附录：')[0].splitlines()) for i in range(1,len(chunks),3)]
    story=[NextPageTemplate('art'),FullPage('cover')]
    full_page(story,'comic',(TMP/'prologue-1.png','序章  /  工区的引力'))
    full_page(story,'comic',(TMP/'prologue-2.png','序章  /  逃逸计划启动'))
    story += [NextPageTemplate('body'),PageBreak(),para('出发前，先看这里','quote'),
              para('从工位到星海，每一步都藏在你的日程里。','small'),para('目录','h3')]
    toc=TableOfContents();toc.levelStyles=[ST['toc']];toc.dotsMinLevel=0
    toc.tableStyle=TableStyle([('LEFTPADDING',(0,0),(-1,-1),0),
                               ('RIGHTPADDING',(0,0),(-1,-1),0),
                               ('TOPPADDING',(0,0),(-1,-1),1),
                               ('BOTTOMPADDING',(0,0),(-1,-1),1)])
    story += [toc,Spacer(1,9),para('首次阅读：先看 1–4 节，再按流程学习；对局中从第 15 节速查。','small')]
    diagrams={1:'goal',6:'schedule',7:'sanity',9:'inspection',11:'archive',12:'tokens'}
    for num,title,lines in chapters:
        story += [PageBreak(),Chapter(num,title)]
        if num==1:
            story.append(para('你是 996 号星球上的一只猴子。工牌还挂在脖子上，逃逸计划已经藏进日程表：经营副业、积累经验，也给自己保留一点清醒与余地。'))
        if num in diagrams:story.append(Diagram(diagrams[num]))
        story += parse_blocks(lines,num)
    story += [PageBreak(),Chapter(16,'实体试玩与版本')]
    story += [para('本册采用默认参数；自定义对局以该局设置为准。卡牌明确写出的特殊效果优先于一般规则。'),
              para('漫画中的造船与起飞，是达成逃离条件后的故事，不另设造船行动、材料清单或共享建造进度。'),
              para('实体试玩要记住的四件事','h3')]
    for a,b in [
        ('市场牌龄','分别记录每张牌进入市场的周数；连续两周未售出才替换。'),
        ('混合随机','未限定流派的 I 级抽选，须覆盖全部 I 级剩余牌，不能改成自选流派。'),
        ('待收收入','先记录活动所得，全部日程执行后统一领取。待收资金不能提前支出。'),
        ('钱币的位置','支持费按时支付；进度钱币仍在牌上时不算现金，完成时才收回。'),
    ]:story += [para(a,'h3'),para(b)]
    story += [para('规则范围','h3'),para('本册依据 2026 年 11 月 6 日现行规则编制。单张牌的费用、收益与明确例外，以现行卡牌文字为准。','small'),
              para('当前版：周一、周二可主动刷新；查岗为首查一次、命中者最多追查一次；周日全占与夜晚占用分别计算理智。请勿混用早期版本。','small')]
    for kind in ['worksheet','ledger','notes'][:padding]:full_page(story,kind)
    full_page(story,'comic',(TMP/'epilogue-1.png','终章  /  亲手造一条出路'))
    full_page(story,'comic',(TMP/'epilogue-2.png','终章  /  时间终于属于自己'))
    full_page(story,'back')
    return story


def impose(source,dest):
    reader=PdfReader(source);n=len(reader.pages)
    assert n%4==0
    writer=PdfWriter();mapping=[]
    for sheet in range(n//4):
        for side,pair in [('正面',(n-2*sheet,1+2*sheet)),('背面',(2+2*sheet,n-1-2*sheet))]:
            target=writer.add_blank_page(width=W*2,height=H)
            for index,pageno in enumerate(pair):
                page=copy.deepcopy(reader.pages[pageno-1])
                # Interactive reading links do not apply to imposed physical sheets.
                if '/Annots' in page:del page['/Annots']
                target.merge_transformed_page(page,Transformation().translate(tx=index*W,ty=0))
            mapping.append({'sheet':sheet+1,'side':side,'left':pair[0],'right':pair[1]})
    writer.add_metadata({'/Title':'第二宇宙速度：逃逸计划 · A4 双面骑马钉拼版','/Author':'第二宇宙速度：逃逸计划',
                         '/Subject':'A4 横向，100% 原始大小，双面短边翻转；按顺序叠放后对折骑马钉。'})
    with open(dest,'wb') as f:writer.write(f)
    return mapping


def main():
    crops()
    reading=OUT/'escape-velocity-rulebook-reading.pdf'
    printing=OUT/'escape-velocity-rulebook-a4-booklet.pdf'
    # Pagination/TOC settle before determining optional record-sheet count.
    doc=BookDoc(reading);doc.multiBuild(build_story())
    base=len(PdfReader(reading).pages);padding=(-base)%4
    if padding:
        doc=BookDoc(reading);doc.multiBuild(build_story(padding))
    count=len(PdfReader(reading).pages)
    assert count%4==0,(base,padding,count)
    order=impose(reading,printing)
    info={'pages':count,'a4_sheets':count//4,'print_pdf_pages':len(order),
          'record_pages':padding,'chapters':doc.chapter_pages,'imposition':order,
          'trim_mm':[148.5,210]}
    (TMP/'build-report.json').write_text(json.dumps(info,ensure_ascii=False,indent=2),encoding='utf-8')
    (OUT/'printing-instructions.md').write_text(
        f'# 《第二宇宙速度：逃逸计划》小册子\n\n'
        f'共 {count} 页，A4 双面打印需 {count//4} 张纸，折后约 148.5 × 210 mm。\n\n'
        '## 阅读版\n\n`escape-velocity-rulebook-reading.pdf` 按页顺读，带可点击目录和 PDF 书签。\n\n'
        '## 拼版打印\n\n'
        '1. 打开 `escape-velocity-rulebook-a4-booklet.pdf`。\n'
        '2. 纸张设为 A4、横向、实际大小／100%，使用双面短边翻转。\n'
        '3. 文件已经完成左右页拼版，打印机不要再选“小册子”或“每张多页”。\n'
        '4. 按输出顺序叠放，让封面／封底一张位于最外侧；沿中心对折，在折线骑马钉装订。\n'
        '5. 建议先试印第一页和第二页，确认反面方向及页面位置，再打印整册。\n\n'
        '正文内侧装订边 16 mm，外侧 12 mm；漫画四周留边至少 10 mm，保留原始图中文字，按原有格缝拆成跨页，无出血裁切要求。\n'
        '这是可供实体打样的文件；尚未实测具体打印机的双面套准或纸张厚度。\n',encoding='utf-8')
    print(json.dumps(info,ensure_ascii=False,indent=2))


if __name__=='__main__':main()
