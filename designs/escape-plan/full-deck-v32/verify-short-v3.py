from pathlib import Path
import json

p = Path(__file__).resolve().parent
read = lambda name: json.loads((p / name).read_text(encoding='utf8'))
assert read('manifest.json') == read('manifest-before-short-v3.json'), 'Card rules or dimensions changed'
before = {c['id']: c for c in read('layout-before-short-v3.json')}
after = read('layout-check.json')
short = [c for c in after if c['height'] < 600 and not c['id'].startswith('E')]
assert len(short) == 41
assert all(not c['overflow'] for c in after)
assert all(c['bodyFont'] == before[c['id']]['bodyFont'] for c in after)
assert all(abs(c['artHeight']/c['height'] - (112.26/176 if c['height'] > 500 else 33.2/88)) < .0001 for c in after)
report = {'tierICards': 41, 'rulesDimensionsAndFontsUnchanged': True,
          'minimumRetainedArtAreaBefore': min(before[c['id']]['artRetained'] for c in short),
          'minimumRetainedArtAreaAfter': min(c['artRetained'] for c in short),
          'fixedArtRatio': 33.2/88, 'overflow': 0, 'tool': 'built-in image_gen'}
(p / 'short-art-verification-v3.json').write_text(json.dumps(report, indent=2), encoding='utf8')
print(json.dumps(report))
