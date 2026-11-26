from pathlib import Path
import json, re, difflib, sys
from rapidocr_onnxruntime import RapidOCR

root=Path(__file__).resolve().parents[1]
art=root/'designs/escape-plan/rulebook-a4-full-v1'
out=art/'qa'
out.mkdir(exist_ok=True)
ocr=RapidOCR()
manifest={p['page']:p for p in json.loads((art/'manifest.json').read_text(encoding='utf-8'))}
def norm(s): return ''.join(re.findall(r'[\u4e00-\u9fffA-Za-z0-9]',s)).lower()
for path in sorted(art.glob('page-*.png')):
    n=int(path.stem.split('-')[1])
    suffix=path.stem.removeprefix('page-')
    dest=out/f'ocr-{suffix}.json'
    if dest.exists():continue
    result,elapsed=ocr(str(path))
    rows=[dict(box=b,text=t,confidence=float(c)) for b,t,c in result or []]
    dest.write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
    text='\n'.join(r['text'] for r in rows)
    (out/f'ocr-{suffix}.txt').write_text(text,encoding='utf-8')
    if n in manifest:
        a=norm(manifest[n]['content']); b=norm(text)
        missing=[]
        for tag,i,j,k,l in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
            if tag in ('delete','replace') and j-i>=2:missing.append(a[i:j])
        (out/f'diff-{suffix}.txt').write_text('\n'.join(missing),encoding='utf-8')
    print(f'OCR {n:02d} {len(rows)} lines',flush=True)
