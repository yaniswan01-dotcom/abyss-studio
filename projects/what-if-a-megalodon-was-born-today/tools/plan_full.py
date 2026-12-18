# Builds story/shots.json for the full video: keeps the hand-built sample shots (s01-s11, b01-b03) and adds the template shots (full3d.js).
import json, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(f'{P}/timeline/sentences.json')); S = S if isinstance(S, list) else S['sentences']
old = json.load(open(f'{P}/story/shots.json')); keep = [s for s in old['shots'] if not s.get('tpl')]
DUR = 541.87

def A(n, L, f, t=None, **k): d = {'n': n, 'L': L, 'from': f}; d['to'] = t or f; d.update(k); return d
def meg(L, f, t=None, **k): return A('meg', L, f, t, **k)
st = lambda s, at, **k: {'k': 'stamp', 's': s, 'at': at, **k}
big = lambda s, at, sub='', **k: {'k': 'big', 's': s, 'at': at, 'sub': sub, **k}
nm = lambda s, sub='', at=0.3: {'k': 'name', 's': s, 'sub': sub, 'at': at}
age = lambda s, sub, f, at=0.2: {'k': 'age', 's': s, 'sub': sub, 'f': f, 'at': at}
les = lambda n, s, at=0.15: [{'k': 'les', 'n': n, 's': s, 'at': at}, {'k': 'lesson', 'n': n, 'at': at}]
lead = lambda a, s, at, **k: {'k': 'lead', 'a': a, 's': s, 'at': at, **k}
side = lambda d=2.4, d2=None, up=0.15, fwd=0.0, **k: {'on': 0, 'p': [d, up, fwd], 'p2': [d2 or d, up, fwd], 'l': [0, 0, 0.1], **k}
def board(*acts, kayak=None, cam=None, o=(), props=()):  # studio size board: actors in a row along x, optional empty 4 m kayak behind
    pr = list(props) + ([{'k': 'kayak', 'empty': True, 'at': kayak, 'rot': 1.5708}] if kayak else [])
    return {'w': 'studio', 'a': list(acts), 'props': pr, 'c': cam, 'o': list(o)}
def bc(w, h=0.9, x=0.0): d = w * 1.05 + 2.5; return {'p': [x, h + d * 0.12, d], 'l': [x, h * 0.6, 0], 'fov': 36}

T = []  # (id, first sentence, params)
def add(i, sid, p): T.append((sid, i, p))

# ---- hook, rest of it ----
add(12, 'h12', {'w': 'uw', 'a': [meg(8, [0, -3, -14], [0, -3, -6], turn=3.1416, tt0=0, tt1=1.6)], 'c': {'p': [0, -4, 6], 'l': [0, -3, -8], 'fov': 46}, 'o': [st('IT TURNS AROUND', 0.4, c='#e2352b', y=0.82)]})
add(13, 'h13', {'w': 'beach', 'props': [{'k': 'kayak', 'at': [2, 0, -6], 'to': [2, 0, -1], 'rot': 0}, {'k': 'person', 'at': [-1, 0.1, 3], 'rot': 2.6}], 'c': {'p': [-4, 1.8, 9], 'p2': [-3.5, 1.6, 7], 'l': [1, 0.5, -3]}, 'o': [st('WHO WOULD BELIEVE YOU?', 0.3, y=0.2)]})
add(14, 'h14', {'w': 'shop', 'props': [{'k': 'tooth', 'c': '#7d7b76', 'at': [0, 1.45, 0.2], 's': 0.8}, {'k': 'card', 'lines': ['EXTINCT', 'for over 3 million years', 'Megalodon tooth'], 'at': [0.9, 1.35, 0.6], 'rot': -0.25}],
   'c': {'p': [-1.5, 2.6, 5.5], 'p2': [0.3, 1.7, 2.6], 'l': [0.3, 1.3, 0.2], 'fov': 34}, 'o': [nm('CANNERY ROW', 'gift shop', 0.4)]})
add(15, 'h15', {'w': 'shop', 'props': [{'k': 'tooth', 'c': '#7d7b76', 'at': [0, 1.45, 0.2], 's': 0.8}, {'k': 'card', 'lines': ['EXTINCT', 'for over 3 million years', 'Megalodon tooth'], 'at': [0.9, 1.35, 0.6], 'rot': -0.25}],
   'c': {'p': [0.9, 1.45, 2.0], 'l': [0.9, 1.35, 0.6], 'fov': 30}, 'o': [st('WRONG?', 0.5, c='#e2352b', z=90, x=0.75, y=0.3)]})
add(16, 'h16', {'w': 'uw', 'dark': True, 'canyon': True, 'floor': -80, 'fog': [6, 70], 'a': [meg(2, [0, -30, -4], [0, -30, 0])], 'c': {'p': [0, -2, 14], 'p2': [0, -24, 9], 'l': [0, -12, -10], 'l2': [0, -30, -2], 'fov': 50},
   'o': [big('MONTEREY CANYON', 0.4, '2x as deep as the Grand Canyon', y=0.2), {'k': 'title', 's': 'WHAT IF A MEGALODON', 's2': 'WAS BORN TODAY?', 'at': 4.0, 'to': 6.8, 'y': 0.12}]})
add(17, 'h17', {'w': 'uw', 'dark': True, 'a': [meg(2, [-3, -8, 0], [2, -8, 0.5])], 'c': side(4, 2.2), 'o': [st('THIS IS YOU', 2.5, y=0.82), age('DAY 1', '2 m', 0.1, 2.6)]})
add(20, 'h20', {'w': 'uw', 'dark': True, 'a': [meg(2, [0, -8, -1], [3, -8, 1])], 'c': side(2.2, 1.8, 0.2, 0.6), 'o': [st("DON'T ASK", 1.0, c='#e2352b', x=0.7, y=0.25)]})
# ---- birth: eggs, teeth ----
add(27, 'e27', {'w': 'studio', 'a': [meg(1.2, [-1.2, 0.6, 0.6], [1.2, 0.6, 0.6], sp=0.6)], 'props': [{'k': 'eggs', 'n': 6, 'at': [-0.2, 0, -0.6]}], 'c': {'p': [0, 1.8, 5], 'l': [0, 0.4, 0], 'fov': 36},
   'o': [big('FIRST MEAL', 0.3, 'unhatched eggs inside mom', y=0.18), st('LIKE SOME SHARKS TODAY', 2.5, y=0.82)]})
add(29, 'e29', {'w': 'uw', 'dark': True, 'a': [meg(2, [-2, -8, 0], [1, -8, 0])], 'c': side(1.6, 1.3, 0.1, 0.5), 'o': [st('STRONG START', 3.3, c='#2e9b4f', z=80)]})
add(31, 'e31', {'w': 'studio', 'a': [meg(2, [0, 0.8, 0], yaw=0.9, bite=[0.3, 2.2], sp=0.4)], 'props': [{'k': 'tooth', 'c': '#ffffff', 'at': [0.8, 0.75, 0.75], 's': 0.08, 'fall': [0.9, 1.7, 0.04]}],
   'c': {'p': [2.1, 0.9, 2.0], 'l': [0.6, 0.6, 0.4], 'fov': 36}, 'o': [st('-1 TOOTH', 1.4, c='#e2352b', x=0.75, y=0.25), big('THOUSANDS', 3.4, 'of teeth in a lifetime', x=0.3, y=0.2, z=90), st('REMEMBER THAT', 6.2, y=0.84)]})
# ---- day one: kelp, lesson 1 ----
add(34, 'k34', {'w': 'uw', 'kelp': 40, 'floor': -12, 'a': [meg(2, [-12, -5, 3], [4, -4, 0])], 'c': {'p': [-6, -4, 12], 'p2': [2, -4, 10], 'l': [-6, -5, 0], 'l2': [3, -5, -2], 'fov': 44},
   'o': [age('DAY 1', 'shallow water', 0.1), nm('KELP FOREST', 'Monterey Bay', 3.6)]})
add(36, 'k36', {'w': 'uw', 'kelp': 40, 'floor': -12, 'a': [meg(2, [2, -6, 0], [2.3, -6, 0], yaw=1.4, sp=0.15)], 'c': {'p': [5, -5.2, 3.2], 'l': [2, -6, 0], 'fov': 40}, 'o': [st('MISTAKE', 1.4, c='#e2352b', z=90)]})
add(38, 'k38', {'w': 'studio', 'a': [meg(2, [0, 0.8, 0], yaw=1.5708)], 'c': {'p': [0.4, 1.0, 3.2], 'l': [0.4, 0.8, 0], 'fov': 36},
   'o': [big('BREATHES BY SWIMMING', 0.3, 'water pushed over the gills', y=0.18), lead(0, 'GILLS', 1.2, off=[0.45, 0.85, 0.15]), st('STOP = NO AIR', 4.8, c='#e2352b', y=0.84)]})
add(40, 'l40', {'w': 'uw', 'kelp': 30, 'floor': -12, 'a': [meg(2, [-1.5, -5, 0], [1.5, -5, 0])], 'c': side(3.5), 'o': les(1, 'KEEP MOVING')})
# ---- young great whites ----
add(41, 'g41', {'w': 'uw', 'a': [meg(2, [-6, -5, 0], [2, -5, 0]), A('gw', 2.3, [-2, -3, -5], [7, -3, -4]), A('gw', 2.1, [-9, -7, -7], [0, -6, -6], ph=0.7), A('gw', 2.4, [4, -4, -9], [12, -4, -8], ph=1.3)],
   'c': {'p': [-2, -4, 9], 'p2': [2, -4, 8], 'l': [0, -5, -4], 'fov': 46}, 'o': [nm('YOUNG GREAT WHITES', 'since 2014', 0.4), st('PUSHED NORTH BY WARM WATER', 2.4, y=0.84, z=56)]})
add(43, 'g43', board(A('gw', 2.4, [-1.4, 0.6, 0], yaw=1.5708), meg(2, [1.4, 0.6, 0], yaw=1.5708), cam=bc(4.6), o=[lead(0, 'UNDER 2.5 m', 0.3, dx=-120), lead(1, 'YOU: 2 m', 1.0, dx=120), st('BASICALLY YOUR SIZE', 2.4, y=0.84)]))
add(45, 'g45', {'w': 'uw', 'a': [meg(2, [0, -6, 0], [1, -6, 0]), A('gw', 2.6, [-5, -5, -5], [4, -5.5, -2], scar=False)], 'c': {'p': [-1, -5, 7], 'l': [0, -5.6, -1], 'fov': 44}, 'o': [lead(1, 'THE LOCAL', 0.6), st('IT BITES FIRST', 5.2, c='#e2352b', y=0.84)]})
add(48, 'g48', {'w': 'uw', 'a': [meg(2, [0, -6, 0], [6, -5.5, 1], t0=1.1), A('gw', 2.6, [-4, -6, -1.6], [-1.3, -6, -0.9], t1=1.0, bite=[0.5, 0.6], sp=2)], 'c': {'p': [0, -5.6, 4.5], 'l': [-0.5, -6, 0], 'fov': 46, 'sh': 0.25, 'sht': 0.95, 'shd': 0.6},
   'o': [st('YOU LOSE', 1.4, c='#e2352b', z=90, y=0.25), st('+1 SCAR', 2.8, y=0.84)]})
add(51, 'g51', {'w': 'uw', 'a': [meg(2, [-3, -6, 0], [3, -6, 0], scar=True)], 'c': side(1.4, 1.6, 0.1, 0.45), 'o': [{'k': 'score', 'l': 'LOCALS', 'r': 'YOU', 'a': 1, 'b': 0, 'at': 0.3, 'big': True}]})
# ---- year 1: otters ----
add(52, 'y52', board(meg(2.16, [1.0, 0.6, 0.8], yaw=1.5708, scar=True), kayak=[0, 0.2, -1.2], cam=bc(4.4), o=[age('YEAR 1', '2.16 m', 0.16), big('+16 cm / YEAR', 1.0, 'one fossil megalodon', y=0.18), st('STILL ½ KAYAK', 5.6, y=0.85)]))
add(55, 'f55', {'w': 'uw', 'props': [{'k': 'school', 'n': 140, 'r': 3, 'at': [-3, -5, -4]}], 'a': [A('squid', 0.8, [3, -4, -2], [5, -3.5, -2], ph=0.3), A('otter', 1.3, [-1, 0.05, -3], yaw=0, bob=0.03), A('otter', 1.3, [2, 0.05, -5], yaw=1.2, bob=0.03, ph=1), meg(2.2, [-8, -8, 2], [-2, -7, 1], scar=True)],
   'c': {'p': [0, -6, 9], 'l': [0, -3, -3], 'fov': 50}, 'o': [lead(0, 'SQUID', 3.3), st('FOOD EVERYWHERE', 1.2, y=0.84)]})
add(57, 'f57', {'w': 'uw', 'a': [A('otter', 1.3, [0, 0.05, 0], yaw=1.5708, bob=0.03), meg(2.2, [-1, -6, 0], [0, -0.4, 0], scar=True, e='in', bite=[1.6, 0.9])], 'c': {'p': [4, -4.5, 5], 'l': [0, -2.6, 0], 'fov': 50, 'sh': 0.15, 'sht': 2.0, 'shd': 0.4}, 'o': [st('CHOMP', 2.0, c='#e2352b', z=90, x=0.7, y=0.25)]})
add(58, 'f58', {'w': 'studio', 'a': [A('otter', 1.3, [0, 0.4, 0], yaw=1.5708)], 'c': {'p': [0, 1.2, 2.6], 'l': [0, 0.3, 0], 'fov': 36}, 'o': [lead(0, 'ALL FUR', 0.2, off=[0, 0.1, 0]), lead(0, 'NO FAT', 0.8, dx=-160, off=[0.3, 0.05, 0]), st('WET SWEATER', 1.6, c='#2c6fb0', y=0.84), st('LET GO', 3.6, c='#e2352b', x=0.75, y=0.25)]})
add(61, 'f61', {'w': 'beach', 'a': [A('otter', 1.2, [-2, 0.1, 6], yaw=1.5708, color='#8b7a68'), A('otter', 1.2, [0.5, 0.1, 7], yaw=1.7, color='#8b7a68'), A('otter', 1.2, [3, 0.1, 6.3], yaw=1.3, color='#8b7a68')], 'c': {'p': [0, 3.4, 13], 'l': [0.4, 0, 5], 'fov': 40},
   'o': [{'k': 'count', 'v': 50, 'pre': '> ', 'suf': '%', 'at': 0.5, 'd': 1.2, 'sub': 'of dead sea otters found on beaches: white shark bites', 'y': 0.2}, st('BITE.', 10.2, x=0.25, y=0.84), st('SPIT.', 10.8, y=0.84), st('LEAVE.', 11.4, x=0.75, y=0.84)]})
add(64, 'l64', {'w': 'uw', 'a': [meg(2.2, [-1.5, -5, 0], [1.5, -5, 0], scar=True)], 'c': side(3.5), 'o': les(2, "DON'T BITE WHAT YOU CAN'T EAT")})
add(65, 'f65', {'w': 'sea', 'a': [A('otter_swim', 1.2, [0, 0.02, 0], [3.5, 0.02, -2])], 'props': [], 'c': {'p': [-2, 1.2, 4], 'l': [2, 0, -1], 'fov': 40}, 'o': [st('DEEPLY OFFENDED', 1.0, c='#e2352b', y=0.2)]})
# ---- year 5: warm body, food ----
add(66, 'y66', board(meg(3, [0.6, 0.7, 0.8], yaw=1.5708, scar=True), kayak=[0, 0.2, -1.2], cam=bc(4.4), o=[age('YEAR 5', '~3 m', 0.3), st('⅔ KAYAK', 1.8, y=0.85)]))
add(67, 'w67', {'w': 'studio', 'a': [meg(3, [0, 0.8, 0], yaw=1.5708, color='#e06a3a')], 'c': {'p': [0, 1.3, 5.4], 'l': [0, 0.8, 0], 'fov': 36}, 'o': [st('RUNNING HOT', 0.2, c='#e2352b', y=0.2), big('+7 °C', 1.8, 'warmer than the water', y=0.8, c='#e2352b')]})
add(69, 'w69', {'w': 'uw', 'a': [meg(3, [-14, -5, 0], [14, -5, 0], sp=2.2, e='lin')], 'c': {'p': [0, -4.5, 7], 'l': [0, -5, 0], 'fov': 50}, 'o': [st('FAST', 0.3, c='#2e9b4f', x=0.25, y=0.25), st('HUNGRY', 1.6, c='#e2352b', x=0.75, y=0.25), st('EAT CONSTANTLY', 4.4, y=0.84)]})
add(72, 'w72', {'w': 'studio', 'props': [{'k': 'burgers', 'n': 300}], 'c': {'p': [0, 3.6, 7.5], 'p2': [0, 4.6, 8.5], 'l': [0, 0, 2.2], 'fov': 40},
   'o': [{'k': 'count', 'v': 98000, 'suf': ' cal / day', 'at': 0.2, 'd': 1.4, 'sub': 'a full-grown megalodon, maybe', 'y': 0.16, 'z': 90}, st('≈ 300 CHEESEBURGERS', 4.2, y=0.86, z=70)]})
add(74, 'm74', {'w': 'uw', 'a': [A('sea_lion', 2.1, [-4, -3, -2], [4, -2.5, -1]), A('sea_lion', 1.9, [-6, -4.5, -4], [2, -4, -3], ph=0.6), meg(3, [-12, -7, 2], [-5, -6, 1], scar=True)], 'c': {'p': [0, -4, 8], 'l': [0, -3.5, -2], 'fov': 46}, 'o': [nm('CALIFORNIA SEA LIONS', 'next on the menu', 0.4)]})
add(76, 'm76', {'w': 'beach', 'a': [A('elephant_seal', 4, [-3, 0.6, 7], yaw=1.2), A('elephant_seal', 3.4, [2, 0.5, 9], yaw=2.0), A('elephant_seal', 3, [6, 0.45, 6.5], yaw=1.0)], 'c': {'p': [-6, 3, 18], 'p2': [-4, 2.4, 15], 'l': [1, 0.5, 6], 'fov': 40},
   'o': [nm('AÑO NUEVO', 'elephant seals', 0.4), st('HUGE · SLOW · FAT', 3.5, y=0.2)]})
add(78, 'r78', {'w': 'uw', 'a': [A('gw', 4, [8, -5, -4], [1, -5, -1]), meg(3, [-6, -5, 1], [-1, -5, 0.5], scar=True)], 'c': {'p': [0, -4.5, 10], 'l': [0, -5, -1], 'fov': 46}, 'o': [lead(0, 'THE LOCAL, BIGGER', 0.8), lead(1, 'YOU, BIGGER', 2.4, dx=-150)]})
add(80, 'r80', {'w': 'uw', 'a': [A('gw', 4, [4, -6, 0], orbit=[0, 0, 3.6, 0.45, 0]), meg(3, [-4, -6, 0], orbit=[0, 0, 3.6, 0.45, 3.1416], scar=True), A('elephant_seal', 3, [0, -0.3, 0], yaw=0.5, bob=0.05)],
   'c': {'p': [0, -1.2, 1], 'p2': [0.5, -1.4, 1.2], 'l': [0, -6, 0], 'fov': 70}, 'o': [st('NEITHER BLINKS', 2.0, y=0.84), big('Great whites roll their eyes back', 4.4, '', y=0.18, z=60)]})
add(84, 'r84', {'w': 'uw', 'a': [A('gw', 4, [1, -6, 0], [9, -6, -4]), meg(3, [-1, -6, 0], [-9, -6, -4], scar=True)], 'c': {'p': [0, -5, 9], 'l': [0, -6, -1], 'fov': 50}, 'o': [{'k': 'score', 'l': 'LOCALS', 'r': 'YOU', 'a': 1, 'b': 1, 'at': 2.2, 'big': True}, st('ROUND 2: DRAW', 2.6, y=0.84)]})
# ---- year 10: Cannery Row, sardines, spring ----
add(86, 'y86', board(meg(3.5, [0, 0.75, 0.8], yaw=1.5708, scar=True), A('gw', 3.5, [0, 0.75, 2.6], yaw=1.5708, color='#9fb3bf'), kayak=[0, 0.2, -1.2], cam=bc(4.6, 1.0), o=[age('YEAR 10', '~3.5 m', 0.45), st('= 1 KAYAK', 1.6, y=0.85), lead(1, 'ADULT MALE GREAT WHITE', 3.0, dx=200)]))
add(88, 'c88', {'w': 'sea', 'a': [meg(3.5, [-10, -0.25, -12], [6, -0.25, -13], sp=0.8, scar=True)], 'c': {'p': [-6, 2.2, 0], 'l': [0, 0, -16], 'fov': 40}, 'o': [nm('CANNERY ROW', 'Monterey', 0.4)]})
add(89, 'c89', {'w': 'studio', 'props': [{'k': 'bars', 'v': [2.5, 0.2], 'c': ['#2c6fb0', '#e2352b'], 'at': [-0.8, 0, 0]}], 'c': {'p': [0, 1.6, 6], 'l': [0, 1.1, 0], 'fov': 36},
   'o': [big('SARDINES LANDED', 0.2, 'tons', y=0.12, z=70), big('250,000', 0.8, '1945', x=0.4, y=0.3, z=60), big('< 20,000', 4.8, '1947', x=0.6, y=0.62, z=60, c='#e2352b')]})
add(91, 'c91', {'w': 'sea', 'c': {'p': [0, 6, -190], 'p2': [10, 5, -200], 'l': [0, 4, -282], 'fov': 40}, 'o': [st('CANNERIES CLOSED', 0.4, y=0.2), big('LAST ONE: 1973', 3.0, '', y=0.8, z=70)]})
add(93, 'c93', {'w': 'sea', 'c': {'p': [-10, 4, -200], 'p2': [-14, 3.5, -205], 'l': [-5, 4, -282], 'fov': 40}, 'o': [nm('THE AQUARIUM', 'on the old cannery site', 0.3), st('EMPTIED ONCE', 2.2, y=0.2), st('NOT BY A SHARK', 3.6, c='#e2352b', y=0.84)]})
add(95, 's95', {'w': 'uw', 'a': [A('gray_whale', 13, [-20, -6, -10], [6, -6, -8], sp=0.6), A('gray_whale', 5, [-20, -4, -4], [6, -4, -3], sp=0.8, ph=0.5)], 'c': {'p': [-2, -5, 18], 'l': [-4, -5, -6], 'fov': 50}, 'o': [nm('GRAY WHALES', 'mothers and calves, spring', 0.6)]})
add(97, 's97', {'w': 'uw', 'props': [{'k': 'school', 'n': 160, 'r': 4, 'at': [0, -4, -6], 'sp': 2}], 'a': [A('humpback', 14, [0, -18, -6], [0, -1, -6], yaw=0)], 'c': {'p': [0, -6, 20], 'l': [0, -5, -6], 'fov': 54}, 'o': [nm('HUMPBACKS', 'lunging through anchovies', 0.2)]})
add(98, 's98', {'w': 'uw', 'a': [meg(3.5, [-6, -5, 2], [4, -5, 1], scar=True), A('gray_whale', 13, [-30, -9, -20], [-6, -9, -18], sp=0.6)], 'c': side(2.6, 2.2), 'o': [st('ONE OF THE BIGGEST THINGS HERE', 1.0, y=0.84, z=56)]})
# ---- orcas ----
add(99, 'o99', {'w': 'uw', 'dark': True, 'fog': [3, 30], 'a': [meg(3.5, [0, -5, 0], [0.5, -5, 0], sp=0.3, scar=True)], 'c': {'p': [0, -4.6, 6], 'p2': [0, -4.8, 4.5], 'l': [0, -5, 0], 'fov': 44}, 'o': [st('QUIET', 0.6, c='#2c6fb0', y=0.2)]})
add(100, 'o100', {'w': 'uw', 'a': [A('orca', 8, [-16, -5, -3], [2, -5, -1])], 'c': {'p': [2, -4.6, 10], 'l': [-2, -5, -2], 'fov': 48}, 'o': [nm('ORCAS', 'killer whales', 0.2), lead(0, 'UP TO ~8 m', 1.3)]})
add(101, 'o101', {'w': 'uw', 'dark': True, 'canyon': True, 'floor': -60, 'a': [A('orca', 7, [-14, -8, -6], [10, -8, -6]), A('orca', 6, [-18, -6, -10], [6, -6, -10], ph=0.4), A('orca', 5, [-20, -10, -3], [4, -10, -3], ph=0.9)],
   'c': {'p': [0, -6, 16], 'l': [-2, -8, -6], 'fov': 50}, 'o': [{'k': 'count', 'v': 87, 'suf': ' HUNTS', 'at': 0.3, 'd': 1.2, 'sub': 'watched in Monterey Canyon over 15 years', 'y': 0.18}, st('VICTIMS: SEA LIONS + GRAY WHALE CALVES', 3.8, y=0.85, z=50)]})
add(103, 'o103', {'w': 'uw', 'a': [A('orca', 7, [-10, -5, -3], [6, -5, -3]), A('orca', 6, [-12, -4, 1], [4, -4, 1], ph=0.3), A('orca', 6.5, [-13, -7, 4], [3, -7, 4], ph=0.6), A('orca', 5, [-15, -3, -6], [1, -3, -6], ph=0.9)], 'c': {'p': [-4, -2, 16], 'l': [0, -5, 0], 'fov': 50}, 'o': [st('THEY HUNT AS A TEAM', 0.4, y=0.84)]})
add(104, 'o104', {'w': 'uw', 'a': [A('gw', 4, [0, -5, 0], [14, -5, -10], sp=2, ph=0.2), A('gw', 3.6, [-3, -7, 2], [12, -7, -9], sp=2)], 'c': {'p': [-3, -5, 4], 'l': [3, -5.5, -3], 'fov': 50},
   'o': [st('EVERY GREAT WHITE LEAVES', 0.3, y=0.84), nm('FARALLON ISLANDS', 'tagged white sharks fled within minutes', 2.6)]})
add(106, 'o106', {'w': 'uw', 'a': [meg(3.5, [0, -5, 2], [0.4, -5, 2], sp=0.4, scar=True), A('orca', 7, [-18, -7, -8], [12, -7, -8], ph=0.2)], 'c': {'p': [3, -4.4, 7], 'l': [0, -5, -2], 'fov': 46}, 'o': [st("YOU DON'T LEAVE", 0.2, c='#e2352b', y=0.2), st("YOU'RE BIG NOW", 1.3, y=0.84)]})
add(109, 'o109', {'w': 'uw', 'dark': True, 'a': [meg(3.5, [0, -5, 0], [0.3, -5, 0], sp=0.4, scar=True), A('orca', 7, [-14, -6, -10], [-2, -6, -6])], 'c': {'p': [2.5, -4.6, 3], 'p2': [2.0, -4.7, 2.4], 'l': [0, -5, -2], 'fov': 44}, 'o': [st('WATCH THROUGH YOUR FINGERS', 0.4, y=0.84, z=56)]})
add(110, 'o110', {'w': 'uw', 'a': [meg(3.5, [0, -5, 0], [1.2, -5.2, 0.4], scar=True), A('orca', 7, [-6, -4.8, -2], [-1.5, -4.8, -0.5], t1=0.8, sp=2), A('orca', 6.5, [6, -5.3, -2], [1.8, -5.1, -0.4], t0=0.9, t1=1.7, sp=2)],
   'c': {'p': [0, -3.6, 7], 'l': [0, -5, 0], 'fov': 50, 'sh': 0.3, 'sht': 0.8, 'shd': 1.4}, 'o': [st('SLAM', 0.8, c='#e2352b', x=0.3, y=0.25), st('SLAM', 1.7, c='#e2352b', x=0.7, y=0.3), st('PLANNED.', 3.2, y=0.84)]})
add(112, 'o112', {'w': 'uw', 'a': [meg(3.5, [0, -5, 0], [16, -5, -6], sp=2.2, e='in', scar=True), A('orca', 7, [-4, -5, -1], [-2, -5, -1]), A('orca', 6.5, [-5, -6, 2], [-3, -6, 2], ph=0.4)], 'c': {'p': [-8, -4.5, 6], 'l': [4, -5, -2], 'fov': 50}, 'o': [st('RUN', 0.1, c='#e2352b', z=90, y=0.2), st('THEY LET YOU', 1.1, y=0.84)]})
add(114, 'l114', {'w': 'uw', 'a': [meg(3.5, [-2, -5, 0], [2, -5, 0], scar=True)], 'c': side(3.5), 'o': les(3, 'WHEN THE ORCAS COME, LEAVE')})
# ---- going viral ----
add(115, 'v115', {'w': 'sea', 'props': [{'k': 'boat', 'at': [0, 0, -4], 'rot': 1.5708}], 'a': [meg(3.5, [-12, -0.25, 6], [8, -0.25, 5], scar=True)], 'c': {'p': [-14, 5, 22], 'l': [0, 0, 0], 'fov': 40}, 'o': [nm('MOSS LANDING', 'whale-watching boat', 0.3), st('30 PEOPLE · 30 PHONES', 2.6, y=0.84)]})
add(117, 'v117', {'w': 'sea', 'props': [{'k': 'kayak', 'at': [0, 0, 0], 'rot': 1.5708, 'rate': 0}], 'a': [A('humpback', 14, [-2, -9, -3], [-1, 2.5, -1], yaw=1.2, e='out', t1=2.4)], 'c': {'p': [6, 2.5, 24], 'l': [0, 2, 0], 'fov': 44},
   'o': [big('2015', 0.2, 'a humpback landed on two kayakers', y=0.16, z=80), st('THEY WERE FINE', 5.2, c='#2e9b4f', y=0.84), {'k': 'count', 'v': 600000, 'at': 5.8, 'd': 1.2, 'suf': ' views', 'sub': 'within days', 'x': 0.7, 'y': 0.55, 'z': 70}]})
add(120, 'v120', {'w': 'sea', 'a': [meg(3.5, [-3, -0.25, -2], [0.5, -0.25, -2], scar=True)], 'c': {'p': [2.4, 3, 7], 'l': [2.4, 0, -2], 'fov': 40}, 'o': [{'k': 'phone', 'views': 'more than 600,000 views', 'cm': ['fake', "it's a basking shark", 'AI, look at the fins'], 'cat': 1.8, 'gap': 1.3}]})
add(124, 'v124', {'w': 'sea', 'a': [meg(3.5, [-4, -0.25, 0], [3, -0.25, 0], scar=True)], 'c': {'p': [-8, 16, 14], 'p2': [-5, 14, 10], 'l': [-1, 0, 0], 'l2': [1, 0, 0], 'fov': 34, 'sh': 0.15}, 'o': [{'k': 'live', 'at': 0.4, 's': 'GIANT SHARK IN MONTEREY BAY?'}]})
add(125, 'l125', {'w': 'sea', 'props': [{'k': 'heli', 'at': [-8, 12, -12], 'to': [10, 13, -14]}, {'k': 'boat', 'at': [14, 0, -20], 'rot': 0.4}], 'c': {'p': [0, 3, 14], 'l': [0, 6, -12], 'fov': 44}, 'o': les(4, 'EVERYTHING WITH AN ENGINE HAS A CAMERA')})
add(126, 'v126', {'w': 'uw', 'a': [meg(3.5, [-8, -3.2, 0], [8, -3.2, 0], scar=True)], 'props': [{'k': 'kayak', 'at': [0, 0, 0], 'rot': 0}], 'c': {'p': [2, -9, 8], 'l': [0, -2, 0], 'fov': 52}, 'o': [st('NEVER TOUCHES A KAYAK', 2.2, y=0.84)]})
add(128, 'l128', {'w': 'uw', 'a': [meg(3.5, [-2, -5, 0], [2, -5, 0], scar=True)], 'c': side(3.5), 'o': les(2, "PLASTIC ISN'T FOOD")})
# ---- what to do with you ----
add(129, 'd129', {'w': 'sea', 'c': {'p': [40, 30, 50], 'p2': [30, 24, 40], 'l': [0, 0, -40], 'fov': 42}, 'o': [{'k': 'menu', 'title': "MONTEREY'S CHOICE", 'opts': ['THE AQUARIUM', 'CATCH AND MOVE', 'LEAVE IT ALONE'], 'at': 0.3}]})
add(130, 'd130', {'w': 'tank', 'a': [A('gw', 1.8, [-4, 3, -4], [4, 3, -4], sp=0.8)], 'c': {'p': [0, 2.8, 4.5], 'l': [0, 3, -4], 'fov': 44}, 'o': [{'k': 'menu', 'title': "MONTEREY'S CHOICE", 'opts': ['THE AQUARIUM', 'CATCH AND MOVE', 'LEAVE IT ALONE'], 'pick': 0, 'pickAt': 0.4, 'at': 0, 'to': 2.2}, st('DONE IT BEFORE', 2.4, y=0.84)]})
add(132, 'd132', {'w': 'tank', 'a': [A('gw', 1.9, [-5, 3.2, -4], [5, 2.8, -4], sp=0.8)], 'c': {'p': [-2, 2.6, 7], 'p2': [2, 2.6, 7], 'l': [0, 3, -4], 'fov': 44},
   'o': [big('2004', 0.2, 'a young great white on display', y=0.15, z=80), {'k': 'count', 'v': 198, 'suf': ' DAYS', 'at': 1.6, 'd': 1.2, 'sub': 'world record', 'x': 0.75, 'y': 0.5, 'z': 80}, st('THEN THEY LET HER GO', 5.0, c='#2e9b4f', y=0.86)]})
add(134, 'd134', {'w': 'tank', 'a': [A('gw', 2.4, [-4, 3, -4], [4, 3, -4], bite=[1.6, 0.7]), A('fish', 0.4, [2, 3, -4], [3.5, 3, -4], ph=0.5)], 'c': {'p': [0, 2.6, 6], 'l': [0, 3, -4], 'fov': 40}, 'o': [st('TOO BIG', 0.3, y=0.2), st('ATE HER TANK MATES', 1.6, c='#e2352b', y=0.84)]})
add(135, 'd135', {'w': 'tank', 'a': [meg(3.5, [-2.5, 3, -4], [-2.2, 3, -4], yaw=1.5708, sp=0.2, scar=True)], 'c': {'p': [0, 2.6, 6], 'l': [0, 3, -4], 'fov': 40}, 'o': [st("YOU WOULDN'T LAST", 0.2, c='#e2352b', y=0.2), *les(1, 'A TANK = AN EXPENSIVE WAY TO STOP MOVING', 1.6)]})
add(137, 'd137', {'w': 'sea', 'props': [{'k': 'boat', 'at': [3, 0, -2], 'rot': 1.2}], 'a': [meg(3.5, [-2, -0.25, 4], [0, -0.25, 4], sp=0.4, scar=True)], 'c': {'p': [-9, 4, 14], 'l': [0, 0, 0], 'fov': 40},
   'o': [{'k': 'menu', 'title': "MONTEREY'S CHOICE", 'opts': ['THE AQUARIUM', 'CATCH AND MOVE', 'LEAVE IT ALONE'], 'pick': 1, 'pickAt': 0.3, 'at': 0, 'to': 2.0}, st('MOVE YOU WHERE?', 2.4, y=0.2), st('NOBODY WANTS A KAYAK-SIZED SHARK', 4.2, y=0.84, z=54)]})
add(140, 'd140', {'w': 'sea', 'c': {'p': [60, 70, 70], 'p2': [45, 60, 55], 'l': [0, 0, -60], 'fov': 44},
   'o': [{'k': 'menu', 'title': "MONTEREY'S CHOICE", 'opts': ['THE AQUARIUM', 'CATCH AND MOVE', 'LEAVE IT ALONE'], 'pick': 2, 'pickAt': 0.3, 'at': 0, 'to': 2.4}, nm('MONTEREY BAY', 'National Marine Sanctuary', 2.8), st('BIGGER THAN CONNECTICUT', 7.6, y=0.84)]})
# ---- the white tooth ----
add(143, 't143', {'w': 'beach', 'props': [{'k': 'person', 'look': {'shirt': '#e8562e', 'hair': '#5a3a1e'}, 'at': [0, 0.08, 6], 'rot': 0.3, 's': 0.7}, {'k': 'tooth', 'c': '#fbfbf6', 'at': [0.6, 0.2, 6.6], 's': 0.22}],
   'c': {'p': [-3, 2.4, 11], 'p2': [0.9, 0.7, 7.6], 'l': [0.3, 0.4, 6.2], 'l2': [0.6, 0.2, 6.6], 'fov': 40}, 'o': [st('A TOOTH', 2.4, y=0.2), st('WHITE.', 6.6, c='#e2352b', z=90, y=0.84)]})
add(144, 't144', {'w': 'studio', 'props': [{'k': 'slab', 'at': [0, 1.0, -0.7]}, {'k': 'tooth', 'c': '#6f6d68', 'at': [-0.7, 0.45, 0], 's': 0.8, 'spin': 0.4}, {'k': 'tooth', 'c': '#fbfbf6', 'at': [0.7, 0.45, 0], 's': 0.8, 'spin': -0.4}], 'c': {'p': [0, 0.9, 3.2], 'l': [0, 0.45, 0], 'fov': 36},
   'o': [{'k': 'lead', 'p': 1, 's': 'FOSSIL: GRAY', 'at': 0.4, 'dx': -140}, {'k': 'lead', 'p': 2, 's': 'FRESH: WHITE', 'at': 4.3, 'dx': 140}]})
add(146, 't146', {'w': 'studio', 'props': [{'k': 'strata', 'at': [0, 0, 0]}], 'c': {'p': [0, 2.6, 7], 'p2': [0, 2.0, 5.6], 'l': [0, 1.2, 0], 'fov': 40},
   'o': [nm('SHARKTOOTH HILL', 'near Bakersfield, California', 3.6), big('~15 MILLION YEARS', 7.4, 'when the valley was sea', y=0.15, z=80), st('MEGALODON TEETH: COMMON', 11.8, y=0.86)]})
add(150, 't150', {'w': 'studio', 'props': [{'k': 'slab', 'at': [0, 1.0, -0.7]}, {'k': 'tooth', 'c': '#6f6d68', 'at': [-0.7, 0.45, 0], 's': 0.8, 'spin': 0.3}, {'k': 'tooth', 'c': '#fbfbf6', 'at': [0.7, 0.45, 0], 's': 0.8, 'spin': 0.3}], 'c': {'p': [0, 0.8, 2.8], 'l': [0, 0.45, 0], 'fov': 36},
   'o': [st('REMEMBER THAT?', 0.6, y=0.2), st('SAME SHAPE', 5.8, x=0.3, y=0.84), st('DIFFERENT COLOR', 7.0, c='#e2352b', x=0.7, y=0.84)]})
add(152, 't152', {'w': 'uw', 'a': [meg(3.5, [-3, -5, 0], [3, -5, 0], scar=True, tag=True)], 'c': side(1.5, 1.3, 0.35, 0.0), 'o': [st('OPTION 3', 0.3, y=0.2), lead(0, 'TAGGED', 3.0, off=[0, 0.6, 0])]})
# ---- year 25, 50, adult ----
add(154, 'y154', board(meg(6, [0, 1.2, 1.2], yaw=1.5708, scar=True, tag=True), kayak=[-1, 0.2, -1.8], props=[{'k': 'kayak', 'empty': True, 'at': [3, 0.2, -1.8], 'rot': 1.5708, 's': 0.5}], cam=bc(7, 1.4),
   o=[age('YEAR 25', '~6 m', 0.6), st('1½ KAYAKS', 2.4, y=0.86), lead(0, 'AS BIG AS THE BIGGEST GREAT WHITES', 4.4, dx=0, dy=-220)]))
add(155, 'r155', {'w': 'uw', 'a': [meg(6, [-10, -6, 2], [-2, -6, 1], scar=True, tag=True), A('gw', 4.5, [4, -5.5, -1], [12, -5.5, -8], t0=3.2, scar=True), A('elephant_seal', 3, [1, -1, -2], yaw=0.8, bob=0.05)],
   'c': {'p': [0, -4.5, 14], 'l': [0, -5, -1], 'fov': 46}, 'o': [nm('AÑO NUEVO', 'the old shark from day one', 0.4), st('LEAVES YOU THE SEAL', 3.8, y=0.84)]})
add(158, 'r158', {'w': 'uw', 'a': [meg(6, [-1, -4, 0], [1, -2.5, 0], scar=True, tag=True, bite=[0.4, 0.8]), A('elephant_seal', 3, [1.5, -1, 0], yaw=0.8, bob=0.05)], 'c': {'p': [5, -5, 9], 'l': [0, -3, 0], 'fov': 46}, 'o': [{'k': 'score', 'l': 'LOCALS', 'r': 'YOU', 'a': 1, 'b': 2, 'at': 0.2, 'big': True}]})
add(159, 'y159', board(meg(10, [0, 2, 2], yaw=1.5708, scar=True, tag=True), kayak=[-3, 0.2, -2.5], props=[{'k': 'kayak', 'empty': True, 'at': [1, 0.2, -2.5], 'rot': 1.5708}, {'k': 'kayak', 'empty': True, 'at': [4, 0.2, -2.5], 'rot': 1.5708, 's': 0.5}], cam=bc(11, 2),
   o=[age('YEAR 50', '~10 m', 0.77), st('2½ KAYAKS', 1.4, y=0.86), big('ONE REAL FOSSIL: 9 m AT 46', 4.6, 'and still growing', y=0.15, z=64)]))
add(161, 'y161', board(meg(16, [0, 3, 2], yaw=1.5708, scar=True, tag=True), A('meg', 24, [0, 5, -8], yaw=1.5708, color='#9fb3bf', ol=False), props=[{'k': 'kayak', 'empty': True, 'at': [-6 + 4.1 * i, 0.2, 6], 'rot': 1.5708} for i in range(4)], cam={'p': [0, 6, 34], 'p2': [0, 8, 44], 'l': [0, 3, 0], 'fov': 40},
   o=[big('15–18 m', 0.2, 'adults may have reached', y=0.13, z=90), st('ONE 2025 ESTIMATE: 24 m', 3.6, y=0.86)]))
add(163, 'y163', board(meg(16, [0, 3, -4], yaw=1.5708, scar=True, tag=True), props=[{'k': 'tubs', 'n': 60, 'at': [0, 0, 3]}], cam={'p': [0, 9, 26], 'l': [0, 2, 0], 'fov': 40},
   o=[{'k': 'count', 'v': 9600, 'suf': ' liters', 'at': 0.4, 'd': 1.4, 'sub': 'stomach at ~16 m (one 3D model)', 'y': 0.13}, st('≈ 60 BATHTUBS', 5.6, y=0.88)]))
add(165, 'y165', board(meg(16, [-4, 3, 0], yaw=1.5708, scar=True, tag=True, bite=[1.0, 0.9]), A('orca', 8, [9, 1.6, 0], yaw=-1.5708), cam={'p': [0, 5, 28], 'l': [2, 2, 0], 'fov': 40},
   o=[big('5 BITES', 1.6, 'one whole orca, says the same model', y=0.14, z=100)]))
add(166, 'z166', {'w': 'uw', 'a': [A('orca', 7, [-16, -4, -6], [4, -4, -6]), A('orca', 6, [-18, -6, -2], [2, -6, -2], ph=0.4), meg(16, [0, -9, 6], [30, -9, 18], scar=True, tag=True)], 'c': {'p': [-6, -5, 30], 'l': [4, -6, 0], 'fov': 54},
   'o': [st('EVERY SPRING, THE ORCAS', 0.3, y=0.2), st('EVERY SPRING, YOU LEAVE', 2.8, y=0.84), {'k': 'lesson', 'n': 3, 'at': 2.8}]})
add(168, 'z168', {'w': 'uw', 'a': [meg(16, [-10, -9, -6], [12, -9, -8], scar=True, tag=True)], 'c': {'p': [0, -6, 30], 'l': [0, -8, -6], 'fov': 50}, 'o': [st('SOME RULES YOU NEVER OUTGROW', 0.2, y=0.84, z=60)]})
# ---- close ----
add(169, 'z169', {'w': 'shop', 'props': [{'k': 'tooth', 'c': '#7d7b76', 'at': [0, 1.45, 0.2], 's': 0.8}, {'k': 'card', 'lines': ['EXTINCT', 'for over 3 million years', 'Megalodon tooth'], 'at': [0.9, 1.35, 0.6], 'rot': -0.25}],
   'c': {'p': [2.5, 2.4, 5], 'p2': [1.1, 1.5, 2.2], 'l': [0.6, 1.3, 0.3], 'fov': 34}, 'o': [st('UPDATE THE CARD', 7.2, c='#e2352b', y=0.2, z=80)]})
add(171, 'z171', {'w': 'uw', 'kelp': 20, 'floor': -18, 'fog': [6, 70], 'a': [meg(16, [-30, -8, 10], [6, -8, -30], scar=True, tag=True)], 'c': {'p': [-10, -5, 30], 'p2': [-4, -5, 20], 'l': [-6, -8, -6], 'fov': 54},
   'o': [lead(0, 'TAG + SCAR', 2.0), nm('THE WHITE SHARK CAFÉ', 'open Pacific, between California and Hawaii', 6.0), {'k': 'lesson', 'n': 5, 'at': 11.6}, st('LESSON 5: ?', 12.2, y=0.84)]})
add(174, 'q174', {'w': 'sea', 'props': [{'k': 'kayak', 'at': [0, 0, 0], 'rot': 0.4, 'rate': 0.4}], 'c': {'p': [6, 2.2, 7], 'l': [0, 0.6, -2], 'fov': 40}, 'o': [st('WOULD YOU STILL KAYAK HERE?', 0.3, y=0.2, z=62), st('COMMENT ↓', 3.4, c='#2c6fb0', y=0.84)]})
add(176, 'q176', {'w': 'studio', 'a': [A('mammoth', 4.4, [-4.2, 0.5, 0], yaw=0.5, ground=True), A('titanoboa', 6, [0, 0.55, 0.3], yaw=1.5708, ground=True), A('spinosaurus', 8, [4.4, 0.5, 0], yaw=-0.9, ground=True)],
   'props': [{'k': 'ped', 'at': [-4.2, 0, 0], 's': 2.2}, {'k': 'ped', 'at': [0, 0, 0.3], 's': 2.2}, {'k': 'ped', 'at': [4.4, 0, 0], 's': 2.2}], 'c': {'p': [0, 3.2, 12], 'l': [0, 1.4, 0], 'fov': 40},
   'o': [big('WHO IS BORN NEXT?', 0.2, 'vote in the comments', y=0.12, z=80), lead(0, '1. WOOLLY MAMMOTH', 1.6, dy=-140), lead(1, '2. TITANOBOA', 2.6, dy=-200, dx=0), lead(2, '3. SPINOSAURUS', 3.6, dy=-140, dx=-140)]})
add(178, 'q178', {'w': 'uw', 'a': [meg(10, [-20, -6, 0], [16, -6, 0], scar=True, tag=True)], 'c': {'p': [0, -5, 18], 'l': [0, -6, 0], 'fov': 50}, 'o': [st('SUBSCRIBE', 0.2, c='#e2352b', z=96, y=0.5)]})

# times from the voice: a shot runs from its first sentence to the next shot (sample shots keep theirs)
T.sort(key=lambda x: x[1]); starts = {sid: (35.08 if i == 12 else 82.36 if i == 27 else S[i]['start']) for sid, i, p in T}
bounds = sorted([(s['start'], s['id']) for s in keep] + [(starts[sid], sid) for sid, i, p in T])
new = []
for k, (sid, i, p) in enumerate(T):
    a = starts[sid]; nxt = [b for b, _ in bounds if b > a + 1e-6]; e = min(nxt) if nxt else DUR
    j = i; line = []
    while j < len(S) and S[j]['start'] < e - 0.05: line.append(S[j]['text']); j += 1
    new.append({'id': sid, 'start': round(a, 2), 'end': round(e, 2), 'line': ' '.join(line), 'tpl': 1, 'p': p, 'sfx': [{'at': 0.1, 'name': 'whoosh', 'gain': -16}]})
SND = {'stamp': 'pop', 'big': 'pop', 'count': 'counter', 'les': 'ding', 'score': 'stinger', 'live': 'blip', 'menu': 'blip', 'lead': 'tick', 'name': 'swish', 'age': 'pop', 'phone': 'phonebuzz', 'title': 'impact'}
for sh in new:  # sound follows what's on screen
    p = sh['p']; fx = [{'at': 0.05, 'name': 'whoosh', 'gain': -18}]
    fx += [{'at': round(q.get('at', 0), 2), 'name': SND[q['k']], 'gain': -16 if q['k'] == 'lead' else -12} for q in p.get('o', []) if q['k'] in SND]
    fx += [{'at': x['bite'][0], 'name': 'hit', 'gain': -10} for x in p.get('a', []) if x.get('bite')]
    if (p.get('c') or {}).get('sh'): fx.append({'at': p['c'].get('sht', 0), 'name': 'impact', 'gain': -9})
    sh['sfx'] = [x for x in fx if x['at'] < sh['end'] - sh['start'] - 0.1]
    if p.get('w') in ('sea', 'beach'): sh['amb'] = {'name': 'wind', 'gain': -30}
shots = sorted(keep + new, key=lambda s: s['start'])
for x, y in zip(shots, shots[1:]): assert abs(x['end'] - y['start']) < 0.02, (x['id'], x['end'], y['id'], y['start'])
assert abs(shots[-1]['end'] - DUR) < 0.02 and shots[0]['start'] == 0
old['shots'] = shots; old['duration'] = DUR; old['title'] = 'What If a Megalodon Was Born Today?'
json.dump(old, open(f'{P}/story/shots.json', 'w'), indent=1)
print(len(shots), 'shots;', len(new), 'template shots')
