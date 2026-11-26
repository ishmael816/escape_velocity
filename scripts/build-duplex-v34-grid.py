"""Reimpose the approved faces into uniform guillotine-cut grids."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=(root/'scripts/build-duplex-v34.py').read_text(encoding='utf8')
source=source.replace("FILE=OUT/'second-escape-two-player-A3-duplex.pdf'", "FILE=OUT/'second-escape-two-player-A3-duplex-grid.pdf'")
start=source.index('x0=(420-')
end=source.index(' for side in (0,1):',start)
source=source[:start]+'''sheets=[]
# Every card lies horizontally; each sheet contains a single size.
for pool,cols,pw in [(short,5,H),(long,2,2*H)]:
 while pool:
  slots=[]
  x0=(420-cols*pw)/2;y0=(297-5*W)/2
  for row in range(5):
   for col in range(cols):
    if pool:slots.append((x0+col*pw,y0+(4-row)*W,pw,W,True,pool.pop(0)))
  sheets.append(slots)
sheets.append([(220,148.5,146,30,False,{'kind':'track','id':'sanity','back':'II'}),(220,118.5,146,30,False,{'kind':'track','id':'sanity','back':'II'}),
 (45,72.5,W,151.99,False,{'kind':'weekend','id':'saturday','back':'II'}),(45+W,72.5,W,151.99,False,{'kind':'weekend','id':'saturday','back':'II'})])
for slots in sheets:
'''+source[end:]
source=source.replace('len(pdf.pages)==20','len(pdf.pages)==24')
source=source.replace("'pages':20,'sheets':10","'pages':24,'sheets':12")
source=source.replace("OUT/'print-manifest.json'","OUT/'print-manifest-grid.json'")
source=source.replace('for n in [0,1,4,5,18,19]','for n in [4,5,16,17,22,23]')
source=source.replace("TMP/f'page-{n+1:02}.png'","TMP/f'grid-page-{n+1:02}.png'")
source=source.replace("def marks(x,y,w,h):",'''def weekend():
 # Registered Sunday day column, beginning above inspection and ending at night.
 # Compose in PDF coordinates so source artwork and physical scale stay intact.
 h=151.99;source_x=9.78+6*W;source_top=8.65
 cv.saveState();p=cv.beginPath();p.rect(0,0,W*mm,h*mm);cv.clipPath(p,stroke=0)
 cv.drawImage(str(TMP/'board.jpg'),-source_x*mm,(h+source_top-290)*mm,390*mm,290*mm)
 # Saturday has no daytime occupancy penalty. Use the same blank paper artwork
 # from above the Sunday penalty, preserving the outer frame and dotted midline.
 patch_h=25.64;sample_top=108
 cv.saveState();q=cv.beginPath();q.rect(0,0,W*mm,patch_h*mm);cv.clipPath(q,stroke=0)
 cv.drawImage(str(TMP/'board.jpg'),-source_x*mm,(sample_top+patch_h-290)*mm,390*mm,290*mm)
 cv.restoreState();cv.restoreState()
 line(.4,.4,W-.4,.4,'#807a6a',.6)
def marks(x,y,w,h):''')
source=source.replace("   else:func=track", "   elif item['kind']=='weekend':func=weekend\n   else:func=track")
source=source.replace("if a['kind']!='track'", "if a['kind'] in ('card','event')")
source=source.replace("'tracks':2}", "'tracks':2,'saturdayOverlays':2}")
source=source.replace("second-escape-two-player-A3-duplex-grid.pdf", "second-escape-two-player-A3-same-position.pdf")
source=source.replace('placed(420-x-w if side else x,y,w,h,func,rot)', 'placed(x,y,w,h,func,rot)')
source=source.replace('A3 landscape, short edge, 100%', 'A3 landscape, same page coordinates, no mirror, 100%')
source=source.replace('print-manifest-grid.json', 'print-manifest-same-position.json')
source=source.replace("TMP/f'grid-page-{n+1:02}.png'", "TMP/f'same-position-page-{n+1:02}.png'")
exec(compile(source,str(root/'scripts/build-duplex-v34.py'),'exec'))
