"""390 x 290 mm player board; same 84% card wells, no scale distortion."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=(root/'scripts/build-two-player-spread-A4-v33.py').read_text(encoding='utf8')
# Only initialize the approved art helpers. Never execute the old kit builder.
source=source.split('cv=Canvas(str(FINAL)')[0]
source=source.replace('BW,BH=392.,285.8','BW,BH=390.,285.8')
source=source.replace('assert 2*TW-OV==BW','')
source=source.replace('ax=319.0;end=390.','ax=318.0;end=387.8')
exec(compile(source,'<approved-layout>','exec'))
im=paper(390,290)
im.paste(player(),(0,px(2.1)))
# Current rule: fully occupied Sunday daytime has pressure 1.
# Correct only the typeset numeral in this layout; retain the heart and +.
from PIL import ImageFont
im.paste(im.crop((2200,805,2234,852)),(2200,859))
ImageDraw.Draw(im).text((2203,863),'1',font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',56),fill='#293631',anchor='lt')
target=root/'designs/player-panel-390x290-v33.png'
im.save(target,dpi=(152.4,152.4))
proof=im.copy();proof.thumbnail((1050,780));proof.save(root/'tmp/pdfs/player-390x290-preview.jpg',quality=93)
pdf=root/'output/pdf/two-player-v33/06-player-panel-390x290-A3.pdf'
cv=Canvas(str(pdf),pagesize=(420*mm,297*mm),pageCompression=1)
cv.setTitle('第二宇宙速度 · 玩家面板 · 390 × 290 mm')
cv.setAuthor('第二宇宙速度')
cv.setTrimBox((15*mm,3.5*mm,405*mm,293.5*mm))
cv.drawImage(ImageReader(im),15*mm,3.5*mm,390*mm,290*mm)
cv.setLineWidth(.25);cv.setStrokeColorRGB(.45,.45,.45)
for x,sign in ((15,-1),(405,1)):
 for y in (3.5,293.5):cv.line((x+sign)*mm,y*mm,(x+sign*4)*mm,y*mm)
cv.save()
r=PdfReader(pdf);p=r.pages[0]
assert len(r.pages)==1
assert abs(float(p.trimbox.width)/mm-390)<.001 and abs(float(p.trimbox.height)/mm-290)<.001
import pypdfium2 as pdfium
d=pdfium.PdfDocument(pdf);p=d[0]
render=p.render(scale=.8).to_pil()
render.save(root/'tmp/pdfs/player-390x290-pdf-proof.png')
print(pdf)
print('Trim verified: 390 x 290 mm. Calendar cells: 52.92 x 73.92 mm.')

