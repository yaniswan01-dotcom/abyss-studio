"""One continuous background-sound track (river, birds, night insects, underwater, wind), cross-faded when the place changes.
Run after shots.json changes: python3 story/ambience.py  ->  input/sfx/ambience_bed.wav (added to shots.json as one cue)."""
import json, os, sys
import numpy as np
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(P, '../../audio'))
from mix import load_any, SR
from scipy.io import wavfile
story = json.load(open(P + '/story/shots.json')); shots = story['shots']; ids = [s['id'] for s in shots]
# place: day river, night river, underwater, wind, silent (boards, maps, studio)
MAP = '''s1-s3 day|s4 water|p01-p08 day|p09 day|p10 night|p11 day|p12 water|p13 quiet|p14-p16 water|p17 day|p18 water|p19-p21 day|p22 night
a01-a24 night|a25-a28 water|a29-a35 night|a36-a50 day|b01-b02 day|b03 water|b04 day|b05-b28 water|d01-d09 day|d10-d11 water|d12-d17 quiet|d18-d26 day
e01-e02 quiet|e03 wind|e04-e13 quiet|e14-e15 water|e16 day|e17-e22 quiet
b001 day|b002-b004 night|b005 quiet|b006-b007 day|b008-b010 night|b011-b013 day|b014 water|b015-b018 day|b019 quiet|b020-b029 day|b030-b032 night|b033-b054 water|b055 water|b056 night|b057-b063 water|b064 quiet|b065-b066 water|b067-b075 night
b076-b081 day|b082-b088 wind|b089 quiet|b090 wind|b091-b092 day|b093-b094 water|b095-b096 wind|b097 wind|b098-b103 day|b104-b106 day|b107-b111 water
c01-c16 day|c17-c18 night|c19-c21 quiet|c22-c23 day|c24-c25 night|c26-c28 day|c29-c30 night|c31-c33 day|c34-c35 quiet|c36-c37 day|c38-c40 water|c41 day|c42-c44 water|c45-c54 day|c55-c56 water|c57 wind|c58 day'''
place = {}
for part in MAP.replace('\n', '|').split('|'):
    r, k = part.split(); a, b = (r.split('-') * 2)[:2]
    for i in range(ids.index(a), ids.index(b) + 1):
        assert ids[i] not in place, ids[i]; place[ids[i]] = k
assert set(place) == set(ids), sorted(set(ids) - set(place))
n = int(story['duration'] * SR)
def loop(name, dur):  # seamless: crossfades its own tail into its head
    x = load_any(f'{P}/input/sfx/{name}.wav'); x = np.repeat(x[:, None], 2, 1) if x.ndim == 1 else x[:, :2]
    f = SR // 2; k = np.sqrt(np.linspace(0, 1, f))[:, None]; h = x[:-f].copy(); h[:f] = h[:f] * k + x[-f:] * k[::-1]
    return np.resize(h, (dur, 2)) if len(h) >= dur else np.concatenate([h] * (dur // len(h) + 1))[:dur]
db = lambda v: 10 ** (v / 20)
BED = {'day': [('river', -8), ('dawn_birds', -6)], 'night': [('river', -11), ('crickets', -3)], 'water': [('underwater_a', -4), ('underwater_b', -8)], 'wind': [('grass_wind', -4)]}
out = np.zeros((n, 2), np.float32); f = int(0.15 * SR); ker = np.ones(f) / f
for k, L in BED.items():
    g = np.zeros(n)
    for s in shots:
        if place[s['id']] == k: g[int(s['start'] * SR):int(s['end'] * SR)] = 1
    c = np.cumsum(np.concatenate([np.full(f, g[0]), g])); g = ((c[f:] - c[:-f]) / f).clip(0, 1)  # 0.15 s fade at each change of place
    for name, v in L: out += loop(name, n) * (g * db(v))[:, None]
assert np.abs(out).max() < 1.5; wavfile.write(P + '/input/sfx/ambience_bed.wav', SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
story['sfx'] = [c for c in story.get('sfx') or [] if 'ambience_bed' not in c['name']] + [{'t': 0, 'name': 'input/sfx/ambience_bed.wav', 'gain': -6}]
json.dump(story, open(P + '/story/shots.json', 'w'), indent=1)
print({k: round(sum(s['end'] - s['start'] for s in shots if place[s['id']] == k)) for k in [*BED, 'quiet']}, 'peak', round(float(np.abs(out).max()), 2))
