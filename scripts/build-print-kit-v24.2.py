"""Build the v0.24.2 A4 physical prototype from the live, exported card pool.

Single-sided, 100% scale. Card width 44 mm; heights 58 / 116 mm.
Player board: two A4 tiles, assembled dimensions 400 x 280 mm.
No gameplay data is taken from the archived v0.6 print kit.
"""
import json
import math
from collections import Counter
from pathlib import Path

from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, Color, white
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf/v0.24.2'
TMP = ROOT / 'tmp/pdfs/v0.24.2'
OUT.mkdir(parents=True, exist_ok=True)
TMP.mkdir(parents=True, exist_ok=True)
DATA = json.loads((ROOT / 'docs/cardpool-v0.24.2.json').read_text(encoding='utf-8'))
CARDS = DATA['cards']
assert DATA['version'] == '0.24.2'
assert len(CARDS) == 37 and all(c['copies'] == 4 for c in CARDS)
assert Counter(c['hours'] for c in CARDS) == {4: 28, 8: 9}
assert sum(e['copies'] for e in DATA['events']) == 12
pdfmetrics.registerFont(TTFont('CN', 'C:/Windows/Fonts/msyh.ttc', subfontIndex=0))
pdfmetrics.registerFont(TTFont('B', 'C:/Windows/Fonts/msyhbd.ttc', subfontIndex=0))
MM = 72 / 25.4
INK, MUTED, PAPER, LINE = '#283a3b', '#657373', '#faf6e9', '#c8c4b8'
ROUTE = {'W': '#747c83', 'A': '#c95148', 'B': '#348773', 'C': '#c29528', 'S': '#73739b'}
NAMES = {'W': '职场', 'A': '创作', 'B': '开发', 'C': '商业', 'S': '机会'}
DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
ATLAS = ROOT / 'assets/card-ui/icons-atlas.png'
NUMBERS = ROOT / 'assets/card-ui/number-overlays.png'
ART = ROOT / 'designs/escape-plan/card-layout-v2/assets/landscape-art.png'
IMAGES = {str(p): ImageReader(str(p)) for p in [ATLAS, NUMBERS, ART]}
GLYPHS = dict(zip(['money', 'sanity', 'once', 'repeat', 'inspiration', 'clock'],
                  [(20, 200), (430, 200), (850, 200), (20, 660), (430, 660), (850, 660)]))
MANIFEST = {'version': DATA['version'], 'source': 'docs/cardpool-v0.24.2.json',
            'card_dimensions_mm': {'4h': [44, 58], '8h': [44, 116]},
            'board_dimensions_mm': [400, 280], 'board_tiles': 2,
            'activity_types': 37, 'activity_copies': 148, 'event_copies': 12,
            'activity_cards': [], 'files': {}, 'tokens': {}}


def tint(col, amount=.12):
    c = HexColor(col)
    return Color(1 - (1-c.red)*amount, 1 - (1-c.green)*amount, 1 - (1-c.blue)*amount)


class Sheet:
    def __init__(self, filename, title):
        self.path = OUT / filename
        self.c = canvas.Canvas(str(self.path), pagesize=(210*MM, 297*MM), pageCompression=1)
        self.c.setTitle(title + ' | v0.24.2')
        self.c.setAuthor('Escape Velocity / 逃离工位')
        self.w, self.h, self.page = 210, 297, 0

    def begin(self, title='', subtitle='', landscape=False, chrome=True):
        self.w, self.h = (297, 210) if landscape else (210, 297)
        self.c.setPageSize((self.w*MM, self.h*MM))
        self.page += 1
        if chrome:
            self.text(12, 10, title, 11, 'B')
            self.text(self.w-12, 10, 'EV / 0.24.2', 7, col=MUTED, align='right')
            self.text(12, 16, subtitle, 7, col=MUTED)

    def text(self, x, y, text, size=8, font='CN', col=INK, align='left'):
        missing = [ch for ch in str(text) if ord(ch) not in pdfmetrics.getFont(font).face.charToGlyph]
        if missing:
            raise ValueError(f'Unsupported glyphs {missing} in {self.path.name}: {text}')
        self.c.setFont(font, size)
        self.c.setFillColor(HexColor(col) if isinstance(col, str) else col)
        f = {'left': self.c.drawString, 'right': self.c.drawRightString,
             'center': self.c.drawCentredString}[align]
        f(x*MM, (self.h-y)*MM, str(text))

    def para(self, x, y, text, width, size=9, leading=5, col=INK, max_y=None):
        for paragraph in text.split('\n'):
            line = ''
            for ch in paragraph:
                if line and pdfmetrics.stringWidth(line+ch, 'CN', size) > width*MM:
                    self.text(x, y, line, size, col=col)
                    y += leading
                    line = ''
                line += ch
            self.text(x, y, line, size, col=col)
            y += leading
        if max_y is not None and y-leading > max_y:
            raise ValueError(f'Text overflow on {self.path.name}, page {self.page}: {text}')
        return y

    def rect(self, x, y, w, h, fill=None, stroke=LINE, radius=0, lw=.2):
        c = self.c
        c.setLineWidth(lw*MM)
        if fill: c.setFillColor(HexColor(fill) if isinstance(fill, str) else fill)
        if stroke: c.setStrokeColor(HexColor(stroke) if isinstance(stroke, str) else stroke)
        args = (x*MM, (self.h-y-h)*MM, w*MM, h*MM)
        if radius: c.roundRect(*args, radius*MM, fill=bool(fill), stroke=bool(stroke))
        else: c.rect(*args, fill=bool(fill), stroke=bool(stroke))

    def line(self, x, y, x2, y2, col=LINE, lw=.2):
        self.c.setStrokeColor(HexColor(col) if isinstance(col, str) else col)
        self.c.setLineWidth(lw*MM)
        self.c.line(x*MM, (self.h-y)*MM, x2*MM, (self.h-y2)*MM)

    def circle(self, x, y, r, fill=None, stroke=LINE, lw=.2):
        if fill: self.c.setFillColor(HexColor(fill) if isinstance(fill, str) else fill)
        if stroke: self.c.setStrokeColor(HexColor(stroke) if isinstance(stroke, str) else stroke)
        self.c.setLineWidth(lw*MM)
        self.c.circle(x*MM, (self.h-y)*MM, r*MM, fill=bool(fill), stroke=bool(stroke))

    def polygon(self, points, fill, stroke=None, lw=.2):
        p = self.c.beginPath()
        p.moveTo(points[0][0]*MM, (self.h-points[0][1])*MM)
        for x, y in points[1:]: p.lineTo(x*MM, (self.h-y)*MM)
        p.close()
        self.c.setFillColor(HexColor(fill) if isinstance(fill, str) else fill)
        if stroke: self.c.setStrokeColor(HexColor(stroke))
        self.c.setLineWidth(lw*MM)
        self.c.drawPath(p, fill=1, stroke=bool(stroke))

    def clipped_image(self, image, x, y, w, h, crop, native_w=1280, native_h=1280):
        # PDF clipping only: keep original image files untouched.
        sx, sy, sw, sh = crop
        dw, dh = w*native_w/sw, h*native_h/sh
        self.c.saveState()
        p = self.c.beginPath()
        p.rect(x*MM, (self.h-y-h)*MM, w*MM, h*MM)
        self.c.clipPath(p, stroke=0)
        self.c.drawImage(IMAGES[str(image)], (x-sx*w/sw)*MM,
                         (self.h-(y-sy*h/sh)-dh)*MM, dw*MM, dh*MM, mask='auto')
        self.c.restoreState()

    def art(self, route, x, y, w, h):
        col, row = {'A': (0, 0), 'B': (1, 0), 'C': (0, 1), 'W': (1, 1), 'S': (1, 1)}[route]
        # Center crop within each of the four approved illustrations.
        sw, sh = 768, 512
        if w/h > sw/sh: sh = sw*h/w
        else: sw = sh*w/h
        sx, sy = col*768+(768-sw)/2, row*512+(512-sh)/2
        self.clipped_image(ART, x, y, w, h, (sx, sy, sw, sh), 1536, 1024)

    def crop(self, x, y, w, h):
        for xx, dx in [(x, -1), (x+w, 1)]:
            for yy, dy in [(y, -1), (y+h, 1)]:
                self.line(xx+dx*.45, yy, xx+dx*1.1, yy, MUTED, .12)
                self.line(xx, yy+dy*.45, xx, yy+dy*1.1, MUTED, .12)

    def end(self, footer='A4 / 单面 / 实际大小100% / 不缩放'):
        self.text(12, self.h-5, footer, 6, col=MUTED)
        self.text(self.w-12, self.h-5, self.page, 6, col=MUTED, align='right')
        self.c.showPage()

    def save(self):
        self.c.save()
        MANIFEST['files'][self.path.name] = {'pages': self.page}


def glyph(s, kind, x, y, size=7):
    sx, sy = GLYPHS[kind]
    s.clipped_image(ATLAS, x, y, size, size, (sx, sy, 400, 400))


def number(s, value, x, y, height=4):
    value = str(value).replace('-', '−')
    width = height*205/240
    for ch in value:
        i = '0123456789+−≥'.index(ch)
        sx = [85, 395, 685, 975][i % 4]
        sy = [78, 368, 658, 948][i // 4]
        s.clipped_image(NUMBERS, x, y, width, height, (sx, sy, 205, 240))
        x += width*.78
    return x


def badge(s, kind, value, x, y, size=7, signed=False):
    glyph(s, kind, x, y, size)
    if value is not None:
        # Offset outside the icon's bottom-right, as in the approved coin mock-up.
        label = ('+' if signed and value > 0 else '') + str(value)
        number(s, label, x+size*.73, y+size*.67, size*.53)
    return x+size+(len(str(value))+int(signed and value > 0))*size*.32


def route_icon(s, route, x, y, size=5):
    c = ROUTE[route]
    if route == 'W':
        s.rect(x, y+size*.24, size, size*.66, c, None, .5)
        s.rect(x+size*.28, y+size*.07, size*.44, size*.25, None, c, .2, .3)
        s.line(x, y+size*.52, x+size, y+size*.52, PAPER, .22)
    elif route == 'A':
        s.polygon([(x, y+size), (x+size*.9, y+size*.1), (x+size*.7, y+size*.7)], c)
        s.line(x+size*.21, y+size*.77, x+size*.71, y+size*.27, PAPER, .3)
    elif route == 'B':
        s.rect(x, y, size, size, c, None, .9)
        for dx, sign in [(.2, -1), (.8, 1)]:
            s.line(x+size*dx, y+size*.3, x+size*(dx+sign*.12), y+size*.5, PAPER, .3)
            s.line(x+size*(dx+sign*.12), y+size*.5, x+size*dx, y+size*.7, PAPER, .3)
    elif route == 'C':
        s.circle(x+size*.48, y+size*.48, size*.45, c, None)
        s.circle(x+size*.48, y+size*.48, size*.28, None, PAPER, .25)
        s.line(x+size*.48, y+size*.22, x+size*.48, y+size*.74, PAPER, .3)
    else:
        s.polygon([(x+size*.5, y), (x+size, y+size*.5), (x+size*.5, y+size), (x, y+size*.5)], c)


def symbol(s, kind, x, y, z=5, col=INK):
    if kind == 'exit':
        s.rect(x, y, z*.58, z, None, col, lw=.4)
        s.line(x+z*.2, y+z*.5, x+z, y+z*.5, col, .4)
        s.line(x+z*.75, y+z*.27, x+z, y+z*.5, col, .4)
        s.line(x+z*.75, y+z*.73, x+z, y+z*.5, col, .4)
    elif kind == 'lock':
        s.rect(x, y+z*.4, z, z*.58, col, None, .5)
        s.rect(x+z*.22, y, z*.56, z*.6, None, col, 1, .4)
    elif kind == 'parallel':
        s.rect(x, y, z, z*.4, None, col, .3, .3)
        s.rect(x, y+z*.55, z, z*.4, None, col, .3, .3)
    elif kind == 'work':
        route_icon(s, 'W', x, y, z)
        symbol(s, 'check', x+z*.62, y+z*.55, z*.46, '#32876f')
    elif kind == 'moon':
        s.circle(x+z*.5, y+z*.5, z*.45, col, None)
        s.circle(x+z*.72, y+z*.32, z*.36, PAPER, None)
    elif kind == 'sun':
        s.circle(x+z*.5, y+z*.5, z*.21, col, None)
        for i in range(8):
            a = i*math.pi/4
            s.line(x+z*(.5+.32*math.cos(a)), y+z*(.5+.32*math.sin(a)),
                   x+z*(.5+.47*math.cos(a)), y+z*(.5+.47*math.sin(a)), col, .25)
    elif kind == 'look':
        s.rect(x+.8, y, z*.64, z*.9, PAPER, col, .4)
        s.rect(x, y+.6, z*.64, z*.9, PAPER, col, .4)
        s.circle(x+z*.66, y+z*.62, z*.22, None, col, .35)
        s.line(x+z*.8, y+z*.79, x+z, y+z, col, .45)
    elif kind == 'buy':
        s.rect(x, y+z*.15, z, z*.72, None, col, .4, .3)
        s.line(x+z*.26, y, x+z*.26, y+z*.3, col, .3)
        s.line(x+z*.74, y, x+z*.74, y+z*.3, col, .3)
    elif kind == 'shield':
        s.polygon([(x, y), (x+z, y), (x+z*.88, y+z*.7), (x+z*.5, y+z), (x+z*.12, y+z*.7)], tint(col,.15), col, .3)
        symbol(s, 'check', x+z*.2, y+z*.25, z*.6, col)
    elif kind == 'check':
        s.line(x, y+z*.5, x+z*.34, y+z*.82, col, .45)
        s.line(x+z*.34, y+z*.82, x+z, y+z*.05, col, .45)
    elif kind == 'die':
        s.rect(x, y, z, z, PAPER, col, .8, .3)
        for dx, dy in [(.25,.25),(.75,.25),(.5,.5),(.25,.75),(.75,.75)]:
            s.circle(x+z*dx, y+z*dy, z*.065, col, None)


def card(s, d, x, y, h):
    w, color, body = 44, ROUTE[d['route']], y+h-37
    s.rect(x, y, w, h, PAPER, INK, 1.5, .25)
    s.rect(x+1.2, y+1.2, w-2.4, 7.3, color, None, .8)
    s.rect(x+2, y+2, 5.5, 5.5, PAPER, None, .65)
    route_icon(s, d['route'], x+2.5, y+2.6, 4)
    title_size = min(9, 78/max(1,len(d['name'])))
    s.text(x+8, y+6.4, d['name'], title_size, 'B', '#ffffff')
    s.art(d['route'], x+1.3, y+9, w-2.6, h-46)
    mind = d.get('support', 0)-d.get('stress', 0)
    if mind:
        s.polygon([(x+w-13, y+1.2), (x+w-1.2, y+1.2), (x+w-1.2, y+14)], PAPER)
        badge(s, 'sanity', mind, x+w-10, y+3, 5.4, signed=True)
    s.text(x+w-2, body+5, d['id'], 4.5, col=color, align='right')
    # Placement properties. Mind adjustment belongs to the top-right corner.
    px = x+2.5
    if d.get('professional'):
        symbol(s, 'work', px, body+1, 4.5); px += 7
    if d.get('offHours'):
        symbol(s, 'moon', px, body+1, 4.5)
        symbol(s, 'sun', px+6, body+1, 4.5); px += 13
    if d.get('parallel'):
        symbol(s, 'parallel', px, body+1, 4.5); px += 7
    if d.get('capital'):
        symbol(s, 'lock', px, body+1, 4)
        badge(s, 'money', d['capital'], px+5, body, 5.5); px += 15
    if d.get('sundayRelief'):
        s.text(px, body+4.5, '日', 7, 'B')
        badge(s, 'sanity', d['sundayRelief'], px+4, body, 5.5, True)
    cy = body+8
    # Execution prerequisites: checked once at settlement, never during purchase.
    conditions = []
    if d.get('minSanity', 0): conditions.append(('sanity', d['minSanity']))
    if d.get('inspirationRequired', 0): conditions.append(('inspiration', d['inspirationRequired']))
    cx = x+2.5
    for kind, n in conditions:
        glyph(s, kind, cx, cy-1, 5)
        number(s, '≥'+str(n), cx+5, cy, 3.7)
        cx += 17
    if conditions: cy += 7
    fee = d.get('upkeep', 0)+d.get('cost', {}).get('money', 0)
    profit, cash = d.get('gain', {}).get('profit', 0), d.get('gain', {}).get('cash', 0)
    cx = x+2.5
    if fee:
        badge(s, 'money', -fee, cx, cy-1, 6); cx += 15
    if profit:
        badge(s, 'money', profit, cx, cy-1, 6, True)
        symbol(s, 'exit', cx+10, cy+.7, 4); cx += 18
    if cash and d['kind'] != 'growth':
        badge(s, 'money', cash, cx, cy-1, 6, True)
    if d['kind'] == 'growth':
        glyph(s, 'once', cx, cy-.5, 5)
        s.text(cx+5, cy+3.3, '→', 8, 'B')
        route_icon(s, d['route'], cx+9, cy, 4.5)
        if cash: badge(s, 'money', cash, cx+16, cy-1, 5.5, True)
    if d.get('opportunity'):
        symbol(s, 'look', cx, cy, 5)
        number(s, d['opportunity']['count'], cx+4.1, cy+3.5, 3.5)
        s.text(cx+10, cy+4, '→', 9, 'B')
        symbol(s, 'buy', cx+15, cy, 5)
        number(s, 1, cx+19, cy+3.5, 3.5)
    if d.get('hireFee'):
        s.para(x+2.5, cy+2.5, '明牌成长 → 归档\n原价＋全部执行费＋1', 39, 7, 4.3, max_y=y+h-11)
    if d.get('permission') == 'weekend':
        s.para(x+2.5, cy+6, '完成 → 永久双休\n基础理智＋2', 38, 8, 4.5, max_y=y+h-16)
    elif d.get('permission') == 'protection':
        s.para(x+2.5, cy+3, '完成 → 下周起\n每周保护1张半天牌', 38, 7.5, 4.5, max_y=y+h-11)
    # Completion pips lie above purchase strip; counters stay on the card.
    n = d.get('progress', 1)
    if d['kind'] in ('growth', 'once') and n > 1:
        for i in range(n): s.circle(x+w/2+(i-(n-1)/2)*7, y+h-13, 3, None, color, .2)
    s.line(x+1.3, y+h-9, x+w-1.3, y+h-9, color, .35)
    symbol(s, 'buy', x+2.4, y+h-7, 4)
    badge(s, 'money', d['price'], x+7.5, y+h-8.2, 5.4)
    for i, r in enumerate(d.get('requires', '')):
        route_icon(s, r, x+20+i*5, y+h-6.8, 4)
    lifetime = 'once' if d['kind'] in ('growth', 'once') else 'repeat'
    badge(s, lifetime, n if lifetime == 'once' and n > 1 else None, x+w-9, y+h-8.2, 6.2)
    s.crop(x, y, w, h)


def activity_pdf():
    s = Sheet('01-activity-cards-A4.pdf', '活动牌 / 148张')
    for hours, rows in [(4, 4), (8, 2)]:
        copies = [(d, i+1) for d in CARDS if d['hours'] == hours for i in range(d['copies'])]
        per_page = rows*4
        for start in range(0, len(copies), per_page):
            s.begin(f'活动牌 / {hours}h', f'44 × {58 if hours == 4 else 116} mm；每种4份。卡牌时间仅由高度表示。')
            for j, (d, copy) in enumerate(copies[start:start+per_page]):
                x, y, h = 12.5+(j % 4)*47, 25+(j//4)*(61 if hours == 4 else 119), 58 if hours == 4 else 116
                card(s, d, x, y, h)
                MANIFEST['activity_cards'].append({'id': d['id'], 'copy': copy, 'page': s.page, 'rect_mm': [x,y,44,h]})
            s.end()
    s.save()


def well(s, x, y, w, h, kind, working=False):
    # Inset top/left shadow bands, light bottom/right edge; no outer shadow.
    s.rect(x, y, w, h, '#ddd9cb', '#b3b0a4', 1.5)
    s.rect(x+1, y+1.3, w-2, h-2.6, '#f0eddf', None, 1)
    s.line(x+1, y+1.4, x+w-1, y+1.4, '#aaa89b', .65)
    s.line(x+1.1, y+1.4, x+1.1, y+h-1, '#b4b0a2', .5)
    s.line(x+1.5, y+h-1.2, x+w-1.5, y+h-1.2, '#ffffff', .55)
    if kind == 'night':
        symbol(s, 'moon', x+3, y+4, 4.5, '#a1a998')
        s.circle(x+w/2,y+h/2,5.3,None,'#c1c4b3')
        s.c.saveState();s.c.setFillAlpha(.22)
        glyph(s, 'inspiration', x+w/2-4, y+h/2-4, 8)
        s.c.restoreState()
        s.text(x+w/2, y+h-7, '周末放1枚灵感', 6.5, col='#8b9586', align='center')
    else:
        symbol(s, 'sun', x+3, y+4, 4.5, '#b6aa86')
        s.text(x+9, y+7.5, '上午' if kind == 'am' else '下午', 7, col='#a49e8c')
        if working:
            route_icon(s, 'W', x+w/2-3.5, y+h/2-6, 7)
            s.text(x+w/2, y+h/2+8, '工作白天', 7, col='#a09f94', align='center')
        else:
            s.text(x+w/2, y+h/2+2, '自由时间', 7, col='#a09f94', align='center')


def draw_board(s):
    s.rect(0,0,400,280,'#eee8d7','#ac9a75',2,.4)
    s.rect(3,3,394,274,PAPER,'#c2b492',1.5,.4)
    s.rect(7,7,386,34,INK,None,1.5)
    s.text(13,18,'逃离工位',17,'B','#ffffff')
    s.text(13,26,'ESCAPE VELOCITY',7,col='#c5d3ce')
    s.text(13,35,'工资 3 / 起始现金 8',8,col='#f0e8cf')
    s.text(92,17,'理智',10,'B','#ffffff')
    glyph(s,'sanity',92,23,9)
    for n in range(11):
        x = 105+n*7.6
        s.rect(x,23,7,10,'#759b82' if n>=6 else '#445555',None,.8)
        s.text(x+3.5,30,n,9,'B','#ffffff','center')
    s.text(105,38,'起始 3',7,col='#c5d3ce')
    s.text(181,38,'逃离 ≥6',7,col='#d5e7a8',align='right')
    symbol(s,'exit',207,17,10,'#dfc567')
    s.text(224,24,'本周副业 ≥10',11,'B','#ffffff')
    s.text(224,33,'工资、奖金与返现不计入',7,col='#c5d3ce')
    s.text(358,18,'玩家',8,col='#c5d3ce')
    s.line(358,32,389,32,'#e6e4d7',.3)
    xs = [8,55,102,149,202,249,296]
    for i, x in enumerate(xs):
        col = '#747c83' if i<6 else '#348773'
        s.rect(x,48,46,14,col,None,1)
        s.text(x+23,57,DAYS[i],11,'B','#ffffff','center')
        well(s,x,68,46,60,'am',i<6)
        well(s,x,130,46,60,'pm',i<6)
        well(s,x,199,46,60,'night')
    # Reminder strip stays visible below the cards.
    s.text(8,267,'上午 → 下午 → 夜晚；8h牌跨两个白天槽，下午执行一次。',7,col=MUTED)
    s.text(8,273,'夜间 −2；周日白天排满 −2。牌放入空夜，立即清除该格灵感。',7,col=MUTED)
    s.rect(350,48,42,56,tint(ROUTE['C'],.08),LINE,1)
    s.text(371,57,'现金',10,'B',align='center')
    glyph(s,'money',362,63,18)
    s.text(371,91,'硬币放在这里',7,col=MUTED,align='center')
    s.text(371,98,'本金压在对应牌下',6.5,col=MUTED,align='center')
    s.rect(350,111,42,72,tint(ROUTE['W'],.07),LINE,1)
    s.text(371,121,'永久权限',9,'B',align='center')
    s.circle(361,136,5,None,LINE); s.text(370,138,'双休',8)
    s.circle(361,152,5,None,LINE); s.text(370,154,'保护',8)
    s.text(354,174,'技能牌归档在板外 →',7,col=MUTED)
    for j,r in enumerate('WABC'): route_icon(s,r,354+j*9,160,5)
    s.rect(350,191,42,68,tint(ROUTE['B'],.07),LINE,1)
    s.text(371,201,'周结核算',9,'B',align='center')
    s.para(354,210,'先付负资金\n正资金周末到账\n只加本周成功副业\n理智 ≥6 且收入 ≥10\n可以逃离并退场',34,7,6,max_y=250)
    s.text(371,271,'0.24.2',7,col=MUTED,align='center')


def board_pdf():
    s = Sheet('02-player-board-A4.pdf','玩家板 / 两页拼接')
    for tile in range(2):
        s.begin(chrome=False)
        s.c.saveState()
        p=s.c.beginPath(); p.rect(5*MM,8.5*MM,200*MM,280*MM);s.c.clipPath(p,stroke=0)
        # Keep virtual board coordinates across the two independently printed sheets.
        s.c.translate((5-tile*200)*MM,0)
        old_h=s.h;s.h=288.5
        draw_board(s)
        s.h=old_h;s.c.restoreState()
        s.crop(5,8.5,200,280)
        s.text(105,5,f'玩家板 {"左" if tile==0 else "右"} / 裁下200×280mm；对齐内侧竖边拼接',6,col=MUTED,align='center')
        s.text(105,294,'100%实际大小 / 每位玩家打印这两页各1份',6,col=MUTED,align='center')
        # Alignment ticks lie in the trim margin, not inside a playable well.
        for yy in [18,145,279]: s.line(202 if tile==0 else 5,yy,205 if tile==0 else 8,yy,'#a59470',.25)
        s.c.showPage()
    s.save()


def event_card(s,e,x,y):
    s.rect(x,y,44,58,PAPER,INK,1.5,.25)
    s.rect(x+1.2,y+1.2,41.6,8,INK,None,.8)
    s.text(x+22,y+7,e['name'],9,'B','#ffffff','center')
    if e['inspectionCount']:
        symbol(s,'die',x+13,y+17,15)
        number(s,e['inspectionCount'],x+28,y+27,7)
        s.text(x+22,y+41,'锁定后掷骰',8,'B',align='center')
        s.text(x+22,y+48,'1–6 = 周一至周六白天',6.5,align='center')
    elif e.get('blocked'):
        s.text(x+22,y+27,'周日',13,'B',align='center')
        s.text(x+22,y+37,'上午暂停' if e['blocked']['slot']=='am' else '下午暂停',11,'B',align='center')
        s.text(x+22,y+46,'涉及该时段的活动不执行',6.5,align='center')
    elif e.get('cash'):
        badge(s,'money',e['cash'],x+13,y+19,16,True)
        s.text(x+22,y+47,'周末到账 / 不计逃离收入',6.5,align='center')
    else:
        s.text(x+22,y+29,'周六自由',13,'B',align='center')
        s.text(x+22,y+45,'本周有效 / 基础理智不变',6.5,align='center')
    s.text(x+3,y+55,e['id'],5,col=MUTED)
    s.crop(x,y,44,58)


def token(s,kind,label,x,y,size=12,col=INK):
    s.circle(x+size/2,y+size/2,size/2,PAPER,col,.25)
    if kind in GLYPHS:
        glyph(s,kind,x+2,y+1.5,size-4)
        if label: number(s,label,x+size*.61,y+size*.58,size*.3)
    elif kind=='route':
        route_icon(s,label,x+3,y+3,size-6)
    else:
        s.text(x+size/2,y+size*.65,label,8,'B',col,'center')


def help_card(s,x,y):
    w,h=90,128
    s.rect(x,y,w,h,PAPER,INK,2,.3)
    s.rect(x+2,y+2,w-4,12,INK,None,1)
    s.text(x+6,y+10,'一周怎么过',12,'B','#ffffff')
    yy=y+22
    sections=[
        ('① 安排日程','周一至周日，每人每天1行动：买1张、首次安排1张、或跳过。自己的回合可免费移动／撤回；起点与终点都不能早于今天。'),
        ('② 锁定与查岗','同一天所有在场玩家跳过，立即周结。按事件掷D6：1–6对应周一至周六白天。被查非本职牌暂停，轮到执行时罚1；重复日期不重掷。'),
        ('③ 先付、后执行','按日程先预付理智牌费用；付不起的多次牌撤回。再从周一到周日执行活动：先查理智／灵感线，再付负资金。8h牌下午执行一次。'),
        ('④ 到账与逃离','工资3＋成功活动正资金＋事件奖金。只有出口图标收入计逃离；达到10，且最终理智≥6，可以逃离退场。N−1人逃离即结束。'),
    ]
    for title,body in sections:
        s.text(x+6,yy,title,9,'B');yy+=5
        yy=s.para(x+6,yy,body,w-12,7.5,4.3,max_y=y+111)+3
    s.line(x+6,y+87,x+w-6,y+87)
    s.text(x+6,y+94,'开局 8现金 / 3理智 / 空手牌',7.5,'B')
    s.text(x+6,y+100,'市场 4h×8 / 8h×4；每种固定4份',7.5)
    s.text(x+6,y+106,'周末给锁定时空置的夜晚各放1枚灵感',7.5)
    s.text(x+6,y+112,'理智与灵感只查门槛；不当货币消耗',7.5)
    s.line(x+6,y+116,x+w-6,y+116)
    s.text(x+6,y+123,'夜间 −2 / 周日排满 −2 / 灵感在空夜',7,col=MUTED)
    s.crop(x,y,w,h)


def components_pdf():
    s=Sheet('03-events-tokens-and-aids-A4.pdf','事件、指示物与帮助卡')
    s.begin('事件牌 / 12张','单独洗成一堆，周初公开一张；抽空后洗弃牌。8张查岗，占三分之二。')
    events=[e for e in DATA['events'] for _ in range(e['copies'])]
    for j,e in enumerate(events): event_card(s,e,12.5+(j%4)*47,25+(j//4)*61)
    s.end();MANIFEST['event_cards']=[e['id'] for e in events]
    s.begin('资金标记 / 公共银行','所有资金用同一种硬币；本金从现金区移到活动牌下，撤回时返还。')
    coins=[('money','1')]*60+[('money','5')]*24+[('money','10')]*12+[('money','20')]*8
    for j,(k,v) in enumerate(coins):token(s,k,v,14+(j%12)*15,27+(j//12)*18,12)
    s.text(14,205,'60×1 / 24×5 / 12×10 / 8×20，共460资金。可用其他桌游硬币替代。',8)
    s.text(14,219,'零钱不足时随时兑换；银行数量不构成游戏资源上限。',8)
    s.end();MANIFEST['tokens']['money']={'1':60,'5':24,'10':12,'20':8}
    s.begin('日程标记 / 4人份','进度方片6mm，其余圆片10mm；成长进度放在牌面圆点，灵感只放空夜。')
    blocks=[('成长进度 / 72枚','progress','●',72,INK),('灵感 / 28枚','inspiration','',28,ROUTE['C']),
            ('本周暂停 / 48枚','pause','×',48,'#b95149')]
    yy=27
    for title,k,label,n,col in blocks:
        s.text(14,yy,title,9,'B');yy+=5
        for j in range(n):
            if k=='progress':
                # 6 mm square counters fit the 7 mm pip pitch and are easy to cut.
                x,y=14+(j%15)*12,yy+(j//15)*12
                s.rect(x,y,6,6,INK,INK,lw=.15)
                s.circle(x+3,y+3,.8,PAPER,None)
            else:token(s,k,label,14+(j%15)*12,yy+(j//15)*12,10,col)
        yy+=math.ceil(n/15)*12+8
    s.text(14,217,'成长进度为6mm方片，可用6mm以内的小方块替代；其他标记为10mm圆片。',7.5)
    s.end();MANIFEST['tokens'].update({'progress':72,'inspiration':28,'paused':48})
    s.begin('权限与公共标记','常驻技能使用完成后的成长牌，无需额外技能计数币；同名归档只计一次。')
    s.text(104,26,'并行配对 / 8组',9,'B')
    for j in range(16):
        x,y=104+(j%4)*20,30+(j//4)*19
        s.circle(x+6,y+6,6,PAPER,ROUTE['B'],.25)
        symbol(s,'parallel',x+2,y+2,4,ROUTE['B'])
        s.text(x+8,y+9,j//2+1,8,'B',ROUTE['B'],'center')
    s.para(104,114,'第二张并行牌可摆在板外。\n同号标记连接该牌与原槽。\n只辅助定位，不改变规则。',87,7.5,5,max_y=132)
    groups=[('理智轨道 / 4枚','mind','●',4,INK),('永久双休 / 4枚','weekend','双休',4,ROUTE['W']),
            ('临时双休 / 4枚','temp','本周',4,ROUTE['B']),('弹性保护 / 4枚','protect','盾',4,ROUTE['W']),
            ('市场年龄 1 / 12枚','age','Ⅰ',12,MUTED),('市场年龄 2 / 12枚','age','Ⅱ',12,MUTED),
            ('公共日程 / 3枚','day','日',1,INK),('公共日程 / 3枚','first','先',1,INK),('公共日程 / 3枚','turn','手',1,INK)]
    yy=26
    for title,k,label,n,col in groups:
        if k not in ('first','turn'):s.text(14,yy,title,9,'B')
        for j in range(n):
            if k=='mind':token(s,'sanity','',14+j*14,yy+4,6,col)
            else:token(s,k,label,14+j*14,yy+4,12,col)
        yy+=25
    s.end();MANIFEST['tokens'].update({'sanity':4,'weekend':4,'temporary_weekend':4,'protection':4,'parallel_pairs':8,'age1':12,'age2':12,'day':1,'first':1,'turn':1})
    s.begin('玩家帮助卡 / 4张','90×128mm；每人一张。图标详解与特殊牌处理见规则页。')
    for x,y in [(12,24),(108,24),(12,158),(108,158)]:help_card(s,x,y)
    s.end()
    s.begin('公共控制板','市场在本页旁摆放：4h两行各4张，8h一行4张。另备一枚六面骰。')
    s.rect(12,24,186,39,INK,None,2)
    s.text(20,35,'今天',10,'B','#ffffff')
    for i,d in enumerate(DAYS):
        xx=20+i*24
        s.rect(xx,42,22,14,'#465958',None,1);s.text(xx+11,51,d,9,'B','#ffffff','center')
    for x,title in [(12,'本周事件'),(80,'事件弃牌'),(148,'本周查岗日期')]:
        s.rect(x,72,50,63,PAPER,LINE,1)
        s.text(x+25,81,title,8,'B',align='center')
    for i in range(6):
        x,y=152+(i%3)*14,90+(i//3)*17
        s.circle(x+5,y+5,5,None,LINE);s.text(x+5,y+7,str(i+1),8,'B',align='center')
    s.text(153,129,'重复日期不重掷',6.5,col=MUTED)
    s.text(14,151,'市场',11,'B')
    s.para(14,159,'4h展示8张 / 8h展示4张；买后立即补牌。\n周一无人购买展示牌：整片市场换新。\n连续两周未售：下周初单独换新，不影响其他牌。\n新牌不放年龄标记；第一周结束放Ⅰ，第二周结束换Ⅱ。',180,9,7,max_y=190)
    s.text(14,200,'成长入口',11,'B')
    s.para(14,208,'缺成长牌时可用正常购买行动，从有限牌堆／弃牌中按原价取下一张未持有、未归档的成长牌。每路线先列第一张，再列第二张；无额外免费供给。',180,8.5,5.5,max_y=229)
    for i,r in enumerate('WABC'):
        x=14+i*46;route_icon(s,r,x,237,6)
        names=[c['name'] for c in CARDS if c['kind']=='growth' and c['route']==r]
        s.text(x+8,242,NAMES[r],9,'B');s.text(x,251,names[0],8);s.text(x,258,names[1],8)
    s.end();s.save()


def rule_section(s, y, number_, title, text):
    s.circle(18,y-1,5,INK,None)
    s.text(18,y+1.5,number_,9,'B','#ffffff','center')
    s.text(27,y+1,title,12,'B')
    return s.para(27,y+9,text,166,9.2,5.6,max_y=281)+7


def rules_pdf():
    s=Sheet('04-rules-and-print-guide-A4.pdf','打印与试玩规则')
    s.begin('逃离工位 / 实体试玩套件','v0.24.2 · 2–4人 · 对齐当前网页规则 · 无初始手牌')
    s.art('A',12,24,91,52);s.art('W',107,24,91,52)
    y=91
    y=rule_section(s,y,'1','打印与裁切','打印时选择“实际大小 / 100%”，关闭适合页面和自动缩放。所有文件均A4；推荐不透光的200–250g纸，或贴在硬纸板上。单面打印，不需要对印。先测下方50mm标尺，再批量打印。')
    y=rule_section(s,y,'2','三人整套需要什么','05整套文件已包含全部148张活动、12张事件、3块玩家板、4人份标记和帮助卡、公共控制板与规则。活动牌供给不随人数改变。另备一枚普通D6。四人局再打印02玩家板两页各一份；两人局少用一块板即可。')
    y=rule_section(s,y,'3','玩家板拼接','02的左、右页各沿200×280mm外框裁下，两条内侧竖边对齐，从背面用胶带接合；成品400×280mm。4h放一槽，8h跨两个白天槽。并行可叠牌，或用同号标记将第二张摆在板外，仍算原槽、先放的先执行。归档技能与手牌放在板外。')
    y=rule_section(s,y,'4','组好牌堆','活动按尺寸分为4h、8h两堆，分别洗匀；展示8张4h、4张8h。事件单独洗成12张牌堆。背面必须不透光；若薄纸可看到图案，贴纸板或使用06可选牌背。06不含在05整套中，供需要者另印、背面粘贴。')
    s.line(28,277,78,277,INK,.45)
    s.line(28,274,28,280,INK,.4);s.line(78,274,78,280,INK,.4)
    s.text(83,279,'这条线应为50mm',8)
    s.end()
    s.begin('准备与日程阶段','没有固定周数；成功逃离的玩家依次退出。')
    y=30
    y=rule_section(s,y,'1','开局','每人8现金、基础理智3、空手牌、零技能、零灵感。周一至周六白天为工作，周日与夜晚为自由时间。工资每周固定3，无生活费。随机选起始玩家，公开本周事件；只预告查岗次数，实际日期在日程锁定后掷骰。')
    y=rule_section(s,y,'2','每天各做一次','周一至周日，按顺时针，每人每天一次行动：买1张牌、首次安排1张手牌、或跳过。买牌后立即补市场。只能安排今天及以后的时段；自己的回合可免费移动或撤回已安排的牌，但原位置和新位置都不能早于今天。撤回后重新打出手牌仍耗安排行动。')
    y=rule_section(s,y,'3','什么时候结束安排','所有未逃离玩家同一天都跳过，立刻锁定整周日程并结算；否则周日行动结束时锁定。日程跨周保留。每周起始玩家在仍在场的玩家中顺移一位。若周一没人购买展示牌，周一结束时整体刷新，旧牌归底；定向成长购买不算展示牌购买。')
    y=rule_section(s,y,'4','排程与理智','4h占半天或一个夜晚；8h只可占整天白天，下午执行一次。夜晚最多一张4h，额外理智−2。周日白天排满8h另−2，只占半天不扣。白天有并行图标的4h可与另一张4h同槽，最多两张；8h不可并行。本职仅工作白天；加班仅非上班时间。')
    y=rule_section(s,y,'5','理智是状态，不是钱','理智＝基础3＋永久双休2＋有效正影响−负影响−夜间／周日压力，轨道0–10。禁止安排导致原始值低于0的日程。正影响不逐周累加；撤回、归档、暂停等按规则解除影响。本金按票面从现金锁在牌下，移动不重付，撤回全返；本金不是收入，也不能支付执行费。')
    s.end()
    s.begin('结算阶段与退场','负资金先支付；所有正资金在整周结束后统一到账。')
    y=30
    y=rule_section(s,y,'1','公开骰子与暂停','按事件次数掷公共D6，1–6代表周一至周六白天。重复日期不重掷。标记命中的非本职活动：本周暂停，轮到该活动时罚1，8h只罚一次、现金不低于0；本职免查。团建涉及的活动暂停但不罚款。临时双休只让本周周六自由，不增加基础理智。')
    y=rule_section(s,y,'2','预付理智支持','按日程顺序，先用现有现金预付带正理智影响活动的持续费用。被暂停、团建或灵感不足时，正影响无效且不收费；负影响与占用压力仍在。付不起费用的多次活动撤回手牌、退本金并撤销影响。本周尚未到账的钱不能垫付。')
    y=rule_section(s,y,'3','只执行自定义活动','所有玩家依次结算周一上午、下午、夜晚，再到周日。每张活动先检查此时理智线与灵感线，失败则不执行、不收费且保留。达到门槛后支付负资金并执行效果；正资金暂放一边等周末到账。付不起的成长牌不推进、多次牌撤回。无活动的上班和休息都不用逐槽结算。')
    y=rule_section(s,y,'4','成长与永久权限','成长每周最多推进一次，成功支付一次费用放一枚进度，完成2/2或3/3后归档到对应技能区；完成那次才获得返现。移动或撤回保留进度，同名归档只计一次技能。争取双休完成后永久解放周六、基础＋2；弹性授权从下周起行动前选定一张工作半天4h非本职牌保护，不能保护整个并行叠牌。')
    y=rule_section(s,y,'5','周末到账与逃离','工资3＋本周成功活动正资金＋事件奖金统一入现金区。只有带出口图标的实际成功收入计逃离门槛，不含工资、奖金、返现。本周该收入≥10且最终理智≥6，可以逃离并退出后续行动与结算；N−1人逃离即结束，最后在场者为“究极牛马”。')
    s.end()
    s.begin('图标速查与特殊活动','买价与技能在购买时检查；理智线与灵感线仅在执行时检查。')
    legend=[('money','金币 −N / ＋N：先付／周末收到。出口图标＝逃离收入。'),
            ('sanity','角标 ＋N / −N：日程理智影响。≥N：执行门槛。'),
            ('once','票券：完成后离场；中央票券→只在完成那次生效。角标2／3为所需成功次数。'),
            ('repeat','循环箭头：多次活动，留在日程，下周还能执行。'),
            ('inspiration','灵感星：数空夜的标记；只检查数量，不消耗。')]
    yy=31
    for k,t in legend:
        glyph(s,k,15,yy-5,9);s.para(29,yy,t,167,9,5.5,max_y=yy+10);yy+=18
    for j,r in enumerate('WABC'):
        xx=15+j*46;route_icon(s,r,xx,122,6);s.text(xx+9,127,NAMES[r],9,'B')
    special=[
        ('灵感','周末在锁定日程时空置的夜晚各放1枚，每格最多1枚。标记不逐周堆叠；放牌立即清除，撤回不立即恢复。该周夜间活动完成后腾空，也要等下个周末才能放灵感。'),
        ('过牌轴','看N → 买1：选4h或8h牌堆，公开顶N张，按原价和技能条件买至多1张；不另花日程行动，下周才能安排。其余自动归底，无排回顺序决策。票券牌用完回收，循环牌每周可再用。'),
        ('招募伙伴','可选市场中一张未持有、未归档的4h成长牌，支付该牌买价＋全部执行费＋1，直接归档。不执行返现；也可免费放弃。按购买条件检查，不能绕过技能。'),
        ('出游与权限','出游日程＋4；只有放在周日全天时另补偿＋2，抵消周日排满的−2。本职图标表示工作白天且免查岗；日月图标为加班，仅非上班时间。双休与保护完成后放权限区，技能不增加。')]
    yy=143
    for title,body in special:
        s.text(15,yy,title,10,'B');yy=s.para(42,yy,body,154,8.6,5,max_y=281)+7
    s.end();s.save()


def backs_pdf():
    s=Sheet('06-optional-card-backs-A4.pdf','可选牌背 / 背面粘贴')
    for hours,rows,title,mult in [(4,4,'4h活动牌背',7),(8,2,'8h活动牌背',5),(4,3,'事件牌背',1)]:
        event = title.startswith('事件')
        s.begin(title,f'本页印{mult}份；单面后与正面背靠背粘贴。不是自动双面套印模板。')
        for j in range(rows*4):
            x,y,h=12.5+(j%4)*47,25+(j//4)*(61 if hours==4 else 119),58 if hours==4 else 116
            s.rect(x,y,44,h,INK,INK,1.5,.25)
            s.rect(x+3,y+3,38,h-6,None,'#d2bd85',1,.3)
            for k in range(4):
                s.line(x+7+k*8,y+7,x+7+k*8,y+h-7,'#445958',.18)
            s.circle(x+22,y+h/2,14,INK,'#d2bd85',.35)
            if event: symbol(s,'die',x+16,y+h/2-6,12,'#d2bd85')
            else:
                symbol(s,'exit',x+17,y+h/2-8,11,'#d2bd85')
                s.text(x+22,y+h/2+10,'逃离工位',8,'B','#d2bd85','center')
            s.crop(x,y,44,h)
        s.end()
    s.save()


def merge_complete():
    filename='05-three-player-complete-A4.pdf'
    w=PdfWriter()
    for name,count in [('01-activity-cards-A4.pdf',1),('02-player-board-A4.pdf',3),
                       ('03-events-tokens-and-aids-A4.pdf',1),('04-rules-and-print-guide-A4.pdf',1)]:
        for _ in range(count):w.append(str(OUT/name))
    w.add_metadata({'/Title':'逃离工位 v0.24.2 / 三人完整打印套件','/Author':'Escape Velocity'})
    with (OUT/filename).open('wb') as f:w.write(f)
    MANIFEST['files'][filename]={'pages':len(w.pages),'player_boards':3}


def verify():
    counts=Counter(c['id'] for c in MANIFEST['activity_cards'])
    assert counts == Counter({c['id']:4 for c in CARDS})
    for name,meta in MANIFEST['files'].items():
        reader=PdfReader(OUT/name)
        assert len(reader.pages)==meta['pages']
        for i,p in enumerate(reader.pages):
            w,h=float(p.mediabox.width)/MM,float(p.mediabox.height)/MM
            assert abs(w-210)<.01 and abs(h-297)<.01,(name,i,w,h)
            assert p.get('/Resources') and p.get('/Contents')
    for d in MANIFEST['activity_cards']:
        x,y,w,h=d['rect_mm'];assert x>=5 and y>=5 and x+w<=205 and y+h<=287
    (OUT/'print-manifest.json').write_text(json.dumps(MANIFEST,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'activity_cards':sum(counts.values()),'events':len(MANIFEST['event_cards']),
                      'files':MANIFEST['files']},ensure_ascii=False))


if __name__=='__main__':
    activity_pdf();board_pdf();components_pdf();rules_pdf();backs_pdf();merge_complete();verify()
