"""Static PDF checks and contact sheets for manual visual review."""
from pathlib import Path
import json
from PIL import Image, ImageOps, ImageDraw, ImageFont, ImageChops, ImageStat
from pypdf import PdfReader
import pdfplumber
import pypdfium2 as pdfium

root=Path(__file__).resolve().parents[1]
tmp=root/'tmp/pdfs/rulebook'
reading=root/'output/pdf/escape-velocity-rulebook-reading.pdf'
printing=root/'output/pdf/escape-velocity-rulebook-a4-booklet.pdf'
reader=PdfReader(reading);printer=PdfReader(printing)
font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',18)
paths=sorted(tmp.glob('page-*.png'))[:len(reader.pages)]
for start in range(0,len(paths),8):
    group=paths[start:start+8]
    contact=Image.new('RGB',(1200,940),'#dce4e7')
    d=ImageDraw.Draw(contact)
    for k,path in enumerate(group):
        im=Image.open(path).convert('RGB');im.thumbnail((280,415))
        x=(k%4)*300+(300-im.width)//2;y=(k//4)*470+29
        contact.paste(im,(x,y));d.text(((k%4)*300+12,(k//4)*470+6),path.stem,fill='#17334d',font=font)
    contact.save(tmp/f'contact-{start//8+1}.png')
preview=Image.new('RGB',(1640,640),'#dce4e7')
draw=ImageDraw.Draw(preview)
cnfont=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',18)
for k,(number,title) in enumerate([(1,'封面'),(2,'开篇漫画'),(10,'规则与图解'),(35,'结尾漫画')]):
    im=Image.open(tmp/f'page-{number:02d}.png').convert('RGB')
    im.thumbnail((380,560))
    x=k*410+(410-im.width)//2
    preview.paste(im,(x,52))
    draw.text((k*410+17,17),title,fill='#17334d',font=cnfont)
preview.save(root/'output/pdf/rulebook-preview.png')
issues=[];pages=[]
with pdfplumber.open(reading) as pdf:
    for i,page in enumerate(pdf.pages,1):
        text=page.extract_text() or ''
        bad=[c for c in page.chars if c['x0'] < -0.5 or c['x1'] > page.width+.5 or c['top'] < -.5 or c['bottom'] > page.height+.5]
        if bad:issues.append({'page':i,'outside':len(bad)})
        if '\ufffd' in text or '\x00' in text:issues.append({'page':i,'replacement_character':True})
        pages.append({'page':i,'characters':len(text),'first':text[:100].replace('\n',' / ')})
assert len(reader.pages)%4==0
assert len(printer.pages)==len(reader.pages)//2
build=json.loads((tmp/'build-report.json').read_text(encoding='utf-8'))
assert sorted(n for side in build['imposition'] for n in (side['left'],side['right']))==list(range(1,len(reader.pages)+1))
source_doc=pdfium.PdfDocument(str(reading));print_doc=pdfium.PdfDocument(str(printing))
pixel_checks=[]
for i,side in enumerate(build['imposition']):
    merged=print_doc[i].render(scale=1).to_pil().convert('RGB')
    for half,key in enumerate(('left','right')):
        pageno=side[key]
        original=source_doc[pageno-1].render(scale=1).to_pil().convert('RGB')
        crop=merged.crop((half*original.width,0,(half+1)*original.width,original.height))
        difference=sum(ImageStat.Stat(ImageChops.difference(original,crop)).mean)/3
        assert difference<3,(i,pageno,difference)
        pixel_checks.append(round(difference,4))
fonts={}
for page in reader.pages:
    for name,fontref in page['/Resources'].get('/Font',{}).items():
        f=fontref.get_object();desc=f.get('/FontDescriptor')
        if desc:
            desc=desc.get_object()
            fonts[str(f.get('/BaseFont'))]=any(k in desc for k in ('/FontFile','/FontFile2','/FontFile3'))
assert fonts and all(fonts.values()),fonts
assert not issues,issues
report={'page_count':len(reader.pages),'print_sides':len(printer.pages),'bounds_issues':issues,
        'pages':pages,'bookmarks':len(reader.outline),'links':sum(len(p.get('/Annots',[])) for p in reader.pages),
        'embedded_fonts':fonts,'imposition_max_pixel_difference':max(pixel_checks),
        'bookmark_pages':{str(d.title):reader.get_destination_page_number(d)+1 for d in reader.outline}}
(tmp/'validation-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=True,indent=2))
