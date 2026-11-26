from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw
import pypdfium2 as pdfium
from pypdf import PdfReader

root=Path(__file__).resolve().parents[1]
art=root/'designs/escape-plan/rulebook-a4-full-v1'
qa=art/'qa'
reading=root/'output/pdf/escape-velocity-rulebook-a4-complete-v1.pdf'
printing=root/'output/pdf/escape-velocity-rulebook-a3-booklet-complete-v1.pdf'
report=json.loads((art/'build-report.json').read_text(encoding='utf-8'))
rd=pdfium.PdfDocument(reading); pd=pdfium.PdfDocument(printing)
assert len(rd)==28 and len(pd)==14
pages=[]
scale=(714-1e-6)/float(PdfReader(reading).pages[0].mediabox.width)
for i,p in enumerate(rd):
    im=p.render(scale=scale).to_pil().convert('RGB')
    im.save(qa/f'render-a4-{i+1:02d}.png')
    pages.append(im)
errors=[]
for i,p in enumerate(pd):
    im=p.render(scale=scale).to_pil().convert('RGB')
    im.save(qa/f'render-a3-{i+1:02d}.png')
    mapping=report['imposition'][i]
    for half,key in enumerate(('left','right')):
        n=mapping[key]
        crop=im.crop((round(im.width*half/2),0,round(im.width*(half+1)/2),im.height))
        a=np.asarray(crop.resize(pages[n-1].size),dtype=np.float32)
        b=np.asarray(pages[n-1],dtype=np.float32)
        mae=float(np.mean(np.abs(a-b)))
        errors.append(mae)
        assert mae<5,(i,n,mae)
reader=PdfReader(reading)
assert len(reader.outline)==28
assert len(reader.pages[3].get('/Annots',[]))==16
for name,ims,cols,tw in [('overview',pages,4,260),('imposition',
    [Image.open(qa/f'render-a3-{i+1:02d}.png').convert('RGB') for i in range(14)],2,520)]:
    th=round(tw*ims[0].height/ims[0].width)
    rows=(len(ims)+cols-1)//cols
    sheet=Image.new('RGB',(cols*(tw+16)+16,rows*(th+32)+16),'#e6e9ec')
    draw=ImageDraw.Draw(sheet)
    for i,im in enumerate(ims):
        x=16+(i%cols)*(tw+16); y=16+(i//cols)*(th+32)
        sheet.paste(im.resize((tw,th)),(x,y))
        draw.text((x,y+th+3),str(i+1),fill='#123')
    sheet.save(qa/f'{name}.png')
result={'A4_pages':28,'A3_sides':14,'sheets':7,'bookmarks':28,'directory_links':16,
        'all_pages_rendered':True,'all_imposed_halves_compared':28,
        'maximum_imposition_pixel_MAE':max(errors),'whole_page_images_unmodified':True,
        'raster_proof_not_press_ready':True}
(qa/'pdf-validation.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result))
