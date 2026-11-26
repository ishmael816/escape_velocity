from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4
import pypdfium2 as pdfium

root = Path(__file__).resolve().parents[1]
source = root / 'designs/player-panel-v34-no-monkey-heart-subscript.png'
out = root / 'output/pdf/player-panel-390x290-two-A4.pdf'
out.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(out), pagesize=A4)
c.setTitle('Player panel 390 x 290 mm - two A4 sheets')
for i, start in enumerate((0, 190)):
    c.saveState()
    p = c.beginPath()
    p.rect(5*mm, 3.5*mm, 200*mm, 290*mm)
    c.clipPath(p, stroke=0)
    c.drawImage(str(source), (5-start)*mm, 3.5*mm, width=390*mm, height=290*mm)
    c.restoreState()
    # Marks outside artwork: outer trim edges and common seam at board x=195 mm.
    c.setLineWidth(0.25)
    seam = 5 + 195 - start
    for x in (5, 205, seam):
        c.line(x*mm, 0.7*mm, x*mm, 3*mm)
        c.line(x*mm, 294*mm, x*mm, 296.3*mm)
    for y in (3.5, 293.5):
        c.line(0.7*mm, y*mm, 4.5*mm, y*mm)
        c.line(205.5*mm, y*mm, 209.3*mm, y*mm)
    c.setFont('Helvetica', 5)
    c.drawCentredString(105*mm, 1.2*mm, f'{i+1}/2  |  {"LEFT" if i == 0 else "RIGHT"}  |  100%  |  overlap 10 mm')
    c.showPage()
c.save()
doc = pdfium.PdfDocument(str(out))
assert len(doc) == 2
preview = root / 'tmp/pdfs/player-panel-a4-v34'
preview.mkdir(parents=True, exist_ok=True)
for i, page in enumerate(doc):
    assert abs(page.get_width() - A4[0]) < .01
    assert abs(page.get_height() - A4[1]) < .01
    page.render(scale=1).to_pil().save(str(preview / f'page-{i+1}.png'))
print(out)

