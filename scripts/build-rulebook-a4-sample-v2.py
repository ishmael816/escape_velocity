"""Wrap the three unmodified, whole-page illustration samples for reading/printing."""
from pathlib import Path
import json

from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "designs/escape-plan/rulebook-a4-v2"
OUT = ROOT / "output/pdf"
PAGES = [ART / name for name in (
    "page-01-cover.png", "page-02-prologue.png", "page-03-rules-v3.png"
)]
A4 = (210 * mm, 297 * mm)
A3 = (420 * mm, 297 * mm)


def put_page(pdf, source, x=0):
    # Preserve the generated artwork in full; add neither text nor ornaments.
    with Image.open(source) as image:
        ratio = image.width / image.height
        page_ratio = A4[0] / A4[1]
        if abs(ratio - page_ratio) > 0.005:
            raise ValueError(f"Unexpected A4 artwork ratio: {source} {image.size}")
        width = min(A4[0], A4[1] * ratio)
        height = width / ratio
        pdf.drawImage(ImageReader(image), x + (A4[0] - width) / 2,
                      (A4[1] - height) / 2, width=width, height=height)


def build():
    OUT.mkdir(parents=True, exist_ok=True)
    reading = OUT / "escape-velocity-rulebook-a4-sample-v3.pdf"
    imposed = OUT / "escape-velocity-rulebook-a3-fold-sample-v3.pdf"
    pdf = canvas.Canvas(str(reading), pagesize=A4, pageCompression=1)
    pdf.setTitle("第二宇宙速度：逃逸计划 - A4三页设计样张")
    pdf.setAuthor("逃逸计划")
    for source in PAGES:
        put_page(pdf, source)
        pdf.showPage()
    pdf.save()

    # A single A3 sheet folds into four A4 pages. Page 4 is intentionally blank.
    # Front: [4, 1]; back: [2, 3]. Duplex on the short edge, then centre fold.
    pdf = canvas.Canvas(str(imposed), pagesize=A3, pageCompression=1)
    pdf.setTitle("第二宇宙速度：逃逸计划 - A3对折试印")
    pdf.setAuthor("逃逸计划")
    put_page(pdf, PAGES[0], A4[0])
    pdf.showPage()
    put_page(pdf, PAGES[1], 0)
    put_page(pdf, PAGES[2], A4[0])
    pdf.showPage()
    pdf.save()

    checks = []
    for path, size, count in ((reading, A4, 3), (imposed, A3, 2)):
        reader = PdfReader(path)
        assert len(reader.pages) == count
        for page in reader.pages:
            actual = (float(page.mediabox.width), float(page.mediabox.height))
            assert all(abs(a - b) < 0.01 for a, b in zip(actual, size))
        checks.append({"path": str(path), "pages": count,
                       "millimetres": [round(p / mm, 3) for p in size]})
    (ART / "print-notes.md").write_text(
        "# 三页设计打样\n\n"
        "成品为 A4 竖版 210 × 297 mm。整页由生图模型生成，"
        "PDF 仅封装原图，不叠加文字或装饰。\n\n"
        "- 阅读版：3 页 A4，依次为封面、开篇漫画、规则教学。\n"
        "- 对折试印版：2 面 A3 横版，正面为〔空白第4页｜封面〕，"
        "背面为〔漫画｜规则〕。A3 原尺寸、双面短边翻转，居中对折。\n"
        "- 本文件为视觉打样，未增加出血和裁切线。正式印刷需制作高分辨率出血稿。\n",
        encoding="utf-8",
    )
    print(json.dumps(checks, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    build()
