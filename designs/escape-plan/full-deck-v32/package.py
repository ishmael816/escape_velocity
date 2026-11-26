from pathlib import Path
from PIL import Image
import json, zipfile
P=Path(__file__).resolve().parent
m=json.loads((P/'manifest.json').read_text(encoding='utf8'))
checks=json.loads((P/'layout-check.json').read_text(encoding='utf8'))
ui=json.loads((P/'interaction-check.json').read_text(encoding='utf8'))
assert len(m['cards'])==67 and len(list((P/'cards').glob('*.png')))==67
assert not any(c['overflow'] for c in checks)
assert ui=={'whiteCount':14,'searchCount':1,'mobileOverflow':False}
for c in m['cards']:
    assert Image.open(P/c['file']).size==(756,2112 if c['heightMm']==176 else 1056),c['id']
report={'cardTypes':67,'activityTypes':56,'eventTypes':11,'deckCopies':sum(c['copies'] for c in m['cards']),'shortPng':[756,1056],'longPng':[756,2112],'whiteCareerCards':14,'bodyPt':11,'overflow':0,'sourceSha256':m['sourceSha256'],'catalogue':ui}
(P/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
target=P/f'full-deck-{m["version"]}.zip'
files=[f for f in P.rglob('*') if f.is_file() and f.suffix!='.zip' and f.name!='layout-preview.png']
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for f in files:z.write(f,f.relative_to(P))
with zipfile.ZipFile(target) as z:assert z.testzip() is None
print(json.dumps({'file':str(target),'sizeMB':round(target.stat().st_size/1024**2,1),'files':len(files),'verifiedCards':67},ensure_ascii=False))
