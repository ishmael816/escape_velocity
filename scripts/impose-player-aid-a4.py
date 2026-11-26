from pathlib import Path
from pypdf import PdfReader, PdfWriter, Transformation
import pypdfium2 as pdfium

root = Path(__file__).resolve().parents[1]
src = root / 'output/pdf/player-aid-v2-148x210mm-duplex.pdf'
out = root / 'output/pdf/player-aid-v2-A4-front-and-back.pdf'
mm = 72 / 25.4
reader = PdfReader(src)
writer = PdfWriter()
sheet = writer.add_blank_page(width=297*mm, height=210*mm)
for i, page in enumerate(reader.pages):
    sheet.merge_transformed_page(page, Transformation().translate(tx=(0.5+148*i)*mm, ty=0))
writer.add_metadata({'/Title': '玩家说明卡 · 正反面并排 · A4横向'})
with out.open('wb') as f:
    writer.write(f)
check = PdfReader(out)
assert len(check.pages) == 1
doc = pdfium.PdfDocument(str(out))
doc[0].render(scale=1.5).to_pil().save(root/'designs/player-aid-v2-A4-preview.png')
print(out)
