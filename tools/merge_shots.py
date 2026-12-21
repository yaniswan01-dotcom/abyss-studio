# Merge story/shots_*.json fragments (each {"shots": [...], "music": [...]?}) into story/shots.json, sorted by start.
# Safe to run any time from any agent: it only reads the fragments and atomically replaces shots.json.
import json, glob, os, sys
P = sys.argv[1]; base = json.load(open(f'{P}/story/shots_sample.json'))
shots, music, ids = list(base['shots']), list(base.get('music', [])), set()
for f in sorted(glob.glob(f'{P}/story/shots_[abc].json')):
    d = json.load(open(f)); shots += d.get('shots', []); music += d.get('music', [])
shots.sort(key=lambda s: s['start']); music.sort(key=lambda m: m['start'])
for a, b in zip(shots, shots[1:]):
    assert b['start'] >= a['start'], (a['id'], b['id'])
    if abs(a['end'] - b['start']) > 0.02: print(f"warn: gap/overlap {a['id']} end {a['end']} -> {b['id']} start {b['start']}")
for s in shots: assert s['id'] not in ids, f"duplicate id {s['id']}"; ids.add(s['id'])
base.update(shots=shots, music=music); tmp = f'{P}/story/shots.json.tmp'; json.dump(base, open(tmp, 'w'), indent=1); os.replace(tmp, f'{P}/story/shots.json')
print(f"shots.json: {len(shots)} shots, {shots[0]['start']}-{shots[-1]['end']} s")
