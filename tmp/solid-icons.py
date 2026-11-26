from pathlib import Path
import re
root=Path('designs/escape-plan/user-card-template/icons');root.mkdir(exist_ok=True)
shapes={
'A':'<path d="M16 2a10 10 0 0 0-7 17c2 2 3 3 3 6h8c0-3 1-4 3-6A10 10 0 0 0 16 2Z"/><rect x="12" y="27" width="8" height="3" rx="1"/>',
'B':'<path d="M10 2h3v5h6V2h3v5h3v3h5v3h-5v6h5v3h-5v3h-3v5h-3v-5h-6v5h-3v-5H7v-3H2v-3h5v-6H2v-3h5V7h3Z"/>',
'C':'<path fill-rule="evenodd" d="M10 9V7a6 6 0 0 1 12 0v2h5l3 21H2L5 9Zm3 0h6V7a3 3 0 0 0-6 0Z"/>',
'W':'<path fill-rule="evenodd" d="M10 2h12v5h5v23H5V7h5Zm3 3v2h6V5Zm3 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-7 15h14a7 7 0 0 0-14 0Z"/>',
'heart':'<path d="M16 29 4 17C-5 7 8-4 16 6c8-10 21 1 12 11Z"/>',
'shield':'<path fill-rule="evenodd" d="m16 1 13 5v10c0 7-7 12-13 15C10 28 3 23 3 16V6Zm0 7-2.5 5-5.5.8 4 4-1 5.5 5-2.7 5 2.7-1-5.5 4-4-5.5-.8Z"/>',
'off':'<path fill-rule="evenodd" d="M7 2h3v5h12V2h3v5h4v23H3V7h4Zm2 12 6 6 8-9 3 3-11 12-9-9Z"/>',
'eye':'<path fill-rule="evenodd" d="M1 16S7 5 16 5s15 11 15 11-6 11-15 11S1 16 1 16Zm15-7a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z"/><circle cx="16" cy="16" r="4"/>',
'coin':'<circle cx="16" cy="16" r="14" fill="#e9b94f"/><rect x="9" y="14" width="14" height="4" rx="1" fill="#252727"/>',
'income':'<path d="M7 2h23v18h-3V5H7Z"/><path fill-rule="evenodd" d="M2 8h23v22H2Zm11.5 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z"/>',
'dice':'<path fill-rule="evenodd" d="M5 2h22a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3ZM7 7v5h5V7Zm13 0v5h5V7ZM7 20v5h5v-5Zm13 0v5h5v-5ZM14 14v4h4v-4Z"/>',
'E':'<path d="m18 1-6 11H3l8 7-3 12 11-11h10l-9-7 3-12Z"/>',
'card1':'<path fill-rule="evenodd" d="M5 2h22v28H5Zm9 7v14h4V9Z"/>',
'card2':'<path fill-rule="evenodd" d="M5 2h22v28H5Zm5 7v14h4V9Zm8 0v14h4V9Z"/>',
}
for name,color in {'inspiration':'#cf2c28','auto':'#207768','principal':'#b77b22','duty':'#bdbdb3'}.items():shapes[name]=f'<rect x="3" y="3" width="26" height="26" fill="{color}"/>'
old=Path('designs/escape-plan/full-deck-v32/icons')
for name,body in shapes.items():
 label=re.search(r'aria-label="([^"]+)"',(old/(name+'.svg')).read_text(encoding='utf8'))[1]
 (root/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="currentColor" role="img" aria-label="{label}">{body}</svg>',encoding='utf8')
p=Path('scripts/build-user-card-template.py');s=p.read_text(encoding='utf8').replace("icons=ROOT/'designs/escape-plan/full-deck-v32/icons'","icons=OUT/'icons'")
a=s.index('triggers={');b=s.index('\ndef rules(c):',a)
s=s[:a]+'''triggers={'打出时':'<rect x="3" y="2" width="14" height="22" rx="1"/><path d="M23 8h4v11h5l-7 8-7-8h5ZM3 28h27v3H3Z"/>','执行时':'<path d="M20 1 5 19h10l-3 12L28 12H18z"/>','归档时':'<path d="M13 1h6v10h6l-9 9-9-9h6ZM2 18h7l4 5h6l4-5h7v12H2Z"/>'}
def trigger(n):return '<span class="trigger" title="'+n+'"><svg viewBox="0 0 32 32" fill="currentColor">'+triggers[n]+'</svg></span>'
''' +s[b:]
p.write_text(s,encoding='utf8')
print('Created',len(shapes),'solid icons and 3 timing icons')
