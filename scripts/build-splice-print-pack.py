"""Assemble the two-player physical print order at the original trim sizes."""
import re
from io import BytesIO
from pathlib import Path

import pdfplumber
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
from reportlab.graphics import renderPDF
from reportlab.graphics.shapes import Drawing
from reportlab.graphics.svgpath import SvgPath
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "output/pdf"
OUT = ROOT / "output/项目二送印"
INK, GREEN, RULE = "#253533", "#19655E", "#CAD4CF"
for name, filename in [("Aid", "msyh.ttc"), ("AidBold", "msyhbd.ttc")]:
    pdfmetrics.registerFont(TTFont(name, str(Path("C:/Windows/Fonts") / filename)))

# Share silhouettes and colours with the joints printed on the activity cards.
art = (ROOT / "src/marker-art.js").read_text(encoding="utf8")
markers = {name: (color, path) for name, color, path in
           re.findall(r"(\w+):\s*\{color:'([^']+)', path:'([^']+)'", art)}


def glyph(c, name, x, y, size):
    color, outline = markers[name]
    drawing = Drawing(64, 64)
    drawing.add(SvgPath(outline, fillColor=HexColor(color), strokeColor=None))
    c.saveState()
    c.translate(x * mm, y * mm)
    c.scale(size * mm / 64, -size * mm / 64)
    renderPDF.draw(drawing, c, 0, 0)
    c.restoreState()


def text(c, x, y, value, size=10, bold=False, color=INK, end=139):
    font = "AidBold" if bold else "Aid"
    assert pdfmetrics.stringWidth(value, font, size) <= (end - x) * mm, value
    c.setFont(font, size)
    c.setFillColor(HexColor(color))
    c.drawString(x * mm, y * mm, value)


def line(c, y):
    c.setStrokeColor(HexColor(RULE))
    c.setLineWidth(.5)
    c.line(9 * mm, y * mm, 139 * mm, y * mm)


def header(c, title, subtitle):
    text(c, 9, 197, "逃逸计划  /  玩家帮助", 9, True, GREEN)
    text(c, 9, 183, title, 24, True)
    text(c, 9, 174, subtitle, 10)
    line(c, 168)


def entry(c, y, label, *lines):
    text(c, 9, y, label, 10, True, GREEN, end=36)
    for i, body in enumerate(lines):
        text(c, 38, y - 5.8 * i, body, 10)


def front(c):
    header(c, "一周怎么走", "开局领 8 金币，排程余量为 3。两条轨道都从 3 分开始。")
    entry(c, 159, "周初", "翻事件、公开行情。新委托替换旧委托，本周免查岗。", "翻到查岗牌时，桌上的委托保留。")
    entry(c, 142, "周一、二", "每天买一张、刷新一次或跳过。买Ⅱ级须有两张归档。", "刷新可换相邻两张Ⅰ级或一张Ⅱ级，同一位置每周限刷一次。")
    entry(c, 125, "周三", "移动、撤回、装头盔或零件。撤回会清空进度和装备。", "可反复弃两张手牌或日程牌，任选一枚指示物。")
    entry(c, 108, "周四、五", "每天可免费安排一张手牌，可先撤回旧牌腾位置。", "可选整周任一合法空格。Ⅰ级占一格，Ⅱ级占同日早、午。")
    entry(c, 91, "周末", "待买区为空且周日上午空闲，可预留一张市场牌。", "日后买下仍须用一次采购机会，按原价付款。")
    line(c, 79)
    text(c, 9, 69, "周末结算顺序", 14, True)
    entry(c, 59, "1  拼接", "锁定日程。同日上下接出同一图标，领对应指示物一枚。", "每张牌每周限配一对。保留到下周的组合可再领。")
    entry(c, 43, "2  查岗", "查岗周按事件掷骰，1–6 对应周一至周六。", "命中的工作白天暂停，首次命中最多追查一次。")
    entry(c, 28, "3  执行", "从周一上午到周日夜晚依次执行。Ⅱ级牌在下午结算。")
    entry(c, 18, "4  收尾", "可交公共委托，再领周薪 3 金币及信用分红。", "此时星际信用与精神健康都达到 10，即可宣布逃离。")
    c.showPage()


def back(c):
    header(c, "交付与双轨", "每次交付选两张不同的材料，支付牌面金币，再推进指定轨道。")
    entry(c, 158, "Ⅱ级牌", "执行自身效果后可交付一次，轨道按牌面加 2 或 3。", "轴留在日程，下周可再次执行和交付。")
    entry(c, 143, "公共委托", "周末全部活动执行完，可按当前委托交付，轨道加 2。", "每人对同一张留场委托限交一次。已满的轨道不能交付。")
    entry(c, 128, "档案盒", "选一张未结算归档，移到已结算区，继续提供技能。")
    entry(c, 118, "Ⅰ级牌背", "弃掉一张在场Ⅰ级牌。材料有流派标记时须符合该流派。")
    line(c, 111)
    text(c, 9, 101, "指示物怎么用", 14, True)
    for y, (name, body) in zip((91, 81, 71, 61), [
        ("头盔", "装在白天活动上。被查到才消耗，保住该牌本周执行。"),
        ("灵感", "可归档牌执行推进 1 格后，若未满可消耗一枚再推 1 格。"),
        ("零件", "装在场上Ⅰ级牌上，交付该牌时可充任任意流派。"),
        ("货箱", "执行出货效果时出售，每箱按本周行情收款。"),
    ]):
        glyph(c, name, 13, y + 1.4, 7)
        text(c, 19, y, name, 10, True)
        text(c, 34, y, body, 10)
    line(c, 54)
    text(c, 9, 44, "当前档位", 14, True)
    for x, value in [(9, "分数"), (34, "信用 · 周末分红"), (73, "健康 · 周初看同流派Ⅰ级牌")]:
        text(c, x, 36, value, 9, True, GREEN)
    for y, score, coins, cards in [(30, "3–4", "0 金币", "不选牌"), (24, "5–6", "1 金币", "看 2 张"), (18, "7–8", "2 金币", "看 3 张"), (12, "9–10", "3 金币", "看 4 张")]:
        text(c, 9, y, score, 9)
        text(c, 34, y, coins, 9)
        text(c, 73, y, cards, 9)
    text(c, 9, 5.5, "健康选牌须待买区为空，可预留一张，采购时照价支付。", 8, color=GREEN)
    c.showPage()


def repeat_pdf(source, destination, copies):
    reader, writer = PdfReader(SOURCE / source), PdfWriter()
    for _ in range(copies):
        for page in reader.pages:
            writer.add_page(page)
    writer.write(OUT / destination)


FACTIONS = {(82, 100, 119): "work", (184, 59, 66): "creative",
            (32, 119, 104): "technology", (153, 96, 25): "commerce"}
BACKS = ROOT / "output/卡牌PNG"
MERGED = "01-A4合印-卡牌双面及配件说明书.pdf"


def back_pages(fronts, events=False):
    # Use the trim contours from the exported PDF, including partially filled sheets.
    stream = BytesIO()
    c = Canvas(stream, pagesize=A4)
    count = 0
    with pdfplumber.open(fronts) as document:
        for page in document.pages:
            for shape in page.rects if events else page.curves:
                w, h = shape["width"], shape["height"]
                if events:
                    if not (52 < w/mm < 54 and 73 < h/mm < 75 and shape["stroke"]):
                        continue
                    image = BACKS / "event/event_card_53mmx74mm_back.png"
                else:
                    if abs(w/mm - 47.25) > .1 or round(h/mm) not in (66, 132):
                        continue
                    if round(h/mm) == 132:
                        image = BACKS / "level_2/level_2_card_53mmx148mm_back.png"
                    else:
                        rgb = tuple(round(v * 255) for v in shape["non_stroking_color"])
                        suit = FACTIONS[rgb]
                        image = BACKS / f"level_1_{suit}/level_1_card_53mmx74mm_{suit}_back.png"
                c.drawImage(str(image), A4[0] - shape["x1"], shape["y0"], w, h, mask="auto")
                count += 1
            c.showPage()
    assert count == (15 if events else 56), count
    c.save()
    return PdfReader(stream)


def build_a4():
    writer = PdfWriter()
    writer.create_viewer_preferences()
    writer.viewer_preferences.duplex = "/DuplexFlipLongEdge"
    writer.viewer_preferences.print_scaling = "/None"

    def add(page):
        result = writer.add_page(page)
        result.mediabox = RectangleObject([0, 0, *A4])
        result.cropbox = result.mediabox

    for filename, copies, events, title in [
        ("逃逸计划-新版拼接卡牌-A4.pdf", 4, False, "活动牌"),
        ("events-v0.37.pdf", 1, True, "事件牌"),
    ]:
        path = SOURCE / filename
        fronts, backs = PdfReader(path), back_pages(path, events)
        first = len(writer.pages)
        for _ in range(copies):
            for front_page, back_page in zip(fronts.pages, backs.pages, strict=True):
                add(front_page)
                add(back_page)
        writer.add_outline_item(title, first)
    start_rules = len(writer.pages)
    for page in PdfReader(SOURCE / "rulebook-v0.37.pdf").pages:
        add(page)
    writer.add_outline_item("游戏说明书", start_rules)
    writer.add_metadata({"/Title": "逃逸计划 · A4 双面合印稿"})
    writer.write(OUT / MERGED)


def build():
    OUT.mkdir(parents=True, exist_ok=True)
    build_a4()
    c = Canvas(str(OUT / "03-玩家帮助卡-A5双面-2份.pdf"), pagesize=(148 * mm, 210 * mm))
    c.setTitle("逃逸计划 · 玩家帮助卡")
    for _ in range(2):
        front(c)
        back(c)
    c.save()
    repeat_pdf("逃逸计划-玩家版图-A3.pdf", "04-玩家版图-A3单面-2份.pdf", 2)
    (OUT / "打印说明.txt").write_text(
        "逃逸计划｜双人送印清单\n\n所有 PDF 各打印 1 次，文件内已排好所需份数。"
        "选择实际大小 / 100%，关闭适应页面和多页合一。\n\n"
        "01　A4 合印稿　竖向，长边翻转双面，48 页共 24 张纸。\n"
        "　　第 1–40 页　活动牌正反面，56 种各 4 张，共 224 张。"
        "从正面沿裁切标记裁。Ⅰ级成品 47.25 × 66 mm，Ⅱ级 47.25 × 132 mm。\n"
        "　　第 41–44 页　事件牌正反面，9 张查岗和 6 张公共委托，沿正面牌框裁。\n"
        "　　第 45–48 页　说明书，双面 2 张。\n"
        "　　先试印第 1–2 页，对光检查正反边缘，量正面 50 mm 标尺。\n"
        "03　玩家帮助卡　A5 竖向，长边翻转双面。4 页依次为正、反、正、反，成品 2 张。\n"
        "04　玩家版图　A3 横向，单面 2 页，每人一张。先量一下 50 mm 校准线，再裁下两根指针。"
        "在十字与对应盘心穿孔，用双脚钉固定。开局两针都拨到 3。\n"
        "另备 1 枚六面骰、4 枚双脚钉（每张版图 2 枚）。\n", encoding="utf-8-sig")


if __name__ == "__main__":
    build()
