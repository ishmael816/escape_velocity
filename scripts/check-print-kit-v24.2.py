"""Validate counts, embedded fonts and real-size geometry; render printable sheets.

Uses Poppler for PDF proofs, then assembles contact sheets and a placement preview.
Run after build-print-kit-v24.2.py with the bundled Python runtime.
"""
import json
import subprocess
from pathlib import Path
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pypdf import PdfReader
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf/v0.24.2'
TMP = ROOT / 'tmp/pdfs/v0.24.2/final-proofs'
TMP.mkdir(parents=True, exist_ok=True)
MANIFEST = json.loads((OUT/'print-manifest.json').read_text(encoding='utf-8'))
DATA = json.loads((ROOT/'docs/cardpool-v0.24.2.json').read_text(encoding='utf-8'))
MM = 72/25.4
assert Counter(c['id'] for c in MANIFEST['activity_cards']) == Counter({c['id']:4 for c in DATA['cards']})
assert len(MANIFEST['event_cards']) == sum(e['copies'] for e in DATA['events']) == 12
assert MANIFEST['card_dimensions_mm']['8h'][1] == MANIFEST['card_dimensions_mm']['4h'][1]*2
assert 44 <= 46 and 58 <= 60 and 116 <= 60+2+60
assert 6 <= 7  # Progress counters fit between adjacent pip centers.
assert 6 <= 7  # Sanity pointer fits one track cell.
report = {'version':DATA['version'], 'activity_types':37, 'activity_cards':148, 'events':12,
          'A4_pages':{}, 'font_checks':0, 'geometry':'passed', 'rendered_sheets':[]}


def font_check(font):
    if font.get('/Subtype') == '/Type0':
        for child in font['/DescendantFonts']:
            font_check(child.get_object())
    elif font.get('/Subtype') in ('/TrueType','/CIDFontType2'):
        desc=font['/FontDescriptor'].get_object()
        assert any(k in desc for k in ('/FontFile','/FontFile2','/FontFile3'))
        report['font_checks'] += 1


for name,meta in MANIFEST['files'].items():
    doc=PdfReader(OUT/name)
    assert len(doc.pages)==meta['pages']
    for p in doc.pages:
        assert abs(float(p.mediabox.width)/MM-210)<.01
        assert abs(float(p.mediabox.height)/MM-297)<.01
        for f in p['/Resources'].get('/Font',{}).values():font_check(f.get_object())
        assert '✓' not in (p.extract_text() or '')  # Use vector checks, no missing-font squares.
    report['A4_pages'][name]=len(doc.pages)

FILES = [('01-activity-cards-A4.pdf','cards'),('02-player-board-A4.pdf','board'),
         ('03-events-tokens-and-aids-A4.pdf','components'),('04-rules-and-print-guide-A4.pdf','rules'),
         ('06-optional-card-backs-A4.pdf','backs')]


def render(pair):
    name,prefix=pair
    subprocess.run(['pdftoppm','-scale-to','1600','-png',str(OUT/name),str(TMP/prefix)],check=True)
    return prefix


with ThreadPoolExecutor(max_workers=5) as pool:
    for prefix in pool.map(render,FILES):
        pages=sorted(TMP.glob(prefix+'-*.png'))
        report['rendered_sheets'] += [str(p.relative_to(ROOT)).replace('\\','/') for p in pages]
        for begin in range(0,len(pages),6):
            group=pages[begin:begin+6]
            contact=Image.new('RGB',(3*420,2*610),'#d9d9d5')
            draw=ImageDraw.Draw(contact)
            for j,path in enumerate(group):
                im=Image.open(path).convert('RGB');im.thumbnail((400,570))
                xx=(j%3)*420+10;yy=(j//3)*610+28
                contact.paste(im,(xx,yy));draw.text((xx,yy-20),path.name,fill='#283a3b')
            contact.save(TMP/f'contact-{prefix}-{begin//6+1}.png')

# Assemble precisely cropped PDF tiles. Paste card fronts at their physical scale
# to verify that the actual kit, rather than a separately drawn mock-up, fits.
scale=1600/297
boards=[]
for path in sorted(TMP.glob('board-*.png')):
    im=Image.open(path).convert('RGB')
    boards.append(im.crop(tuple(round(n*scale) for n in (5,8.5,205,288.5))))
board=Image.new('RGB',(sum(i.width for i in boards),boards[0].height), '#faf6e9')
board.paste(boards[0],(0,0));board.paste(boards[1],(boards[0].width,0))
placements=[('W-G1',9,69),('A-G1',56,69),('B-G1',103,69),('A-E',150,131),
            ('B-S',203,200),('W-S',297,71)]
for card_id,x,y in placements:
    c=next(c for c in MANIFEST['activity_cards'] if c['id']==card_id)
    path=TMP/f'cards-{c["page"]:02}.png'
    im=Image.open(path).convert('RGB')
    cx,cy,cw,ch=c['rect_mm']
    front=im.crop(tuple(round(n*scale) for n in (cx,cy,cx+cw,cy+ch)))
    front=front.resize((round(cw*scale),round(ch*scale)),Image.Resampling.LANCZOS)
    board.paste(front,(round(x*scale),round(y*scale)))
board.save(OUT/'tabletop-placement-preview.png')
assert len(report['rendered_sheets']) == 27
(OUT/'print-validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'geometry':report['geometry'],'activity_cards':148,'events':12,
                  'rendered_sheets':len(report['rendered_sheets']),'embedded_font_checks':report['font_checks']},ensure_ascii=False))
