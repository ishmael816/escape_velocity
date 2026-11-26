from pathlib import Path
from collections import Counter
import json
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[3]
SOURCE = Path(__file__).resolve().parent
OUT = ROOT / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
cards = json.loads((SOURCE/'manifest.json').read_text(encoding='utf8'))['cards']

def arrange(items):
    short = [c for c in items if c['heightMm']==88]
    long = [c for c in items if c['heightMm']==176]
    pages=[]
    for start in range(0,len(long),3):
        row=long[start:start+3]
        page=[(c,7.5+66*i,14) for i,c in enumerate(row)]
        # Short cards fit beneath the long row at their unchanged physical size.
        for i in range(3):
            if short: page.append((short.pop(0),7.5+66*i,193))
        pages.append(page)
    for start in range(0,len(short),9):
        pages.append([(c,7.5+66*(i%3),14+91*(i//3)) for i,c in enumerate(short[start:start+9])])
    return pages

def generate(full):
    items=[c for c in cards for _ in range(c['copies'] if full else 1)]
    pages=arrange(items)
    name='escape-plan-full-deck-236-A4.pdf' if full else 'escape-plan-all-designs-67-A4.pdf'
    target=OUT/name
    pdf=canvas.Canvas(str(target),pagesize=A4,pageCompression=1)
    pdf.setTitle('Escape Plan - '+('Full deck 236 cards' if full else 'All 67 card designs')+' - Actual size')
    pdf.setAuthor('Escape Plan')
    placements=[]
    for number,page in enumerate(pages,1):
        pdf.setFillColorRGB(.2,.23,.21)
        pdf.setFont('Helvetica',8)
        pdf.drawString(7.5*mm,289*mm,'ESCAPE PLAN | '+('FULL DECK - 236 CARDS' if full else 'ALL DESIGNS - 67 CARDS'))
        pdf.drawRightString(202.5*mm,289*mm,f'A4 / 100% ACTUAL SIZE / {number:02d} of {len(pages):02d}')
        for c,left,top in page:
            width,height=63,c['heightMm']
            bottom=297-top-height
            assert left>=7.5 and left+width<=202.5 and bottom>=13
            pdf.drawImage(str(SOURCE/c['file']),left*mm,bottom*mm,width*mm,height*mm)
            pdf.setStrokeColorRGB(.45,.45,.45)
            pdf.setLineWidth(.2)
            for x,sx in [(left,-1),(left+width,1)]:
                for y,sy in [(bottom,-1),(bottom+height,1)]:
                    pdf.line((x+sx*.3)*mm,y*mm,(x+sx*1.3)*mm,y*mm)
                    pdf.line(x*mm,(y+sy*.3)*mm,x*mm,(y+sy*1.3)*mm)
            placements.append({'id':c['id'],'page':number,'xMm':left,'yMm':bottom,'widthMm':width,'heightMm':height})
        pdf.setStrokeColorRGB(.2,.23,.21)
        pdf.setLineWidth(.4)
        pdf.line(7.5*mm,7*mm,57.5*mm,7*mm)
        for x in [7.5,57.5]:pdf.line(x*mm,6*mm,x*mm,8*mm)
        pdf.setFont('Helvetica',6.5)
        pdf.drawString(60*mm,6*mm,'50 mm check - Print at 100%, disable Fit / Shrink. Fronts only, no bleed.')
        pdf.showPage()
    pdf.save()
    reader=PdfReader(target)
    assert len(reader.pages)==len(pages)
    for page in reader.pages:
        assert abs(float(page.mediabox.width)/mm-210)<.001
        assert abs(float(page.mediabox.height)/mm-297)<.001
    assert Counter(p['id'] for p in placements)==Counter(c['id'] for c in items)
    # Read back PDF drawing transforms: each image must retain the specified size.
    dimensions=[]
    for page in reader.pages:
        operations=page.get_contents().operations
        for index,(args,op) in enumerate(operations):
            if op==b'Do':
                matrix=next(a for a,o in reversed(operations[:index]) if o==b'cm')
                dimensions.append((round(float(matrix[0])/mm,3),round(float(matrix[3])/mm,3)))
    assert Counter(dimensions)==Counter((63.,float(c['heightMm'])) for c in items)
    return {'file':str(target),'pages':len(pages),'cards':len(items),'pageMm':[210,297],'placements':placements}

reports=[generate(False),generate(True)]
(OUT/'print-dimensions-verified.json').write_text(json.dumps(reports,indent=2),encoding='utf8')
print(json.dumps([{k:v for k,v in r.items() if k!='placements'} for r in reports]))
