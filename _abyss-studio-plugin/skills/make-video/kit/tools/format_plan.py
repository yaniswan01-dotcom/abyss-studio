"""tools/format_plan.py — draft story/shots.json in the ocean-documentary FORMAT (Abyss Studio).

  python tools/format_plan.py --project projects/my-video [--force] [--cold 60] [--target 3.8]

Reads timeline/words.json (from transcribe.py / parse_script.py), splits the narration into beats with the measured
pacing of the reference channel, and tags every beat with a suggested SHOT TYPE from references/format-map.md:

  cold open (first --cold seconds):  2.5–3.5 s cuts, surface → under → era title → predator → size → threat → freeze
  body:                               ~4 s median, 1.5 s minimum, 7 s maximum (long holds only for slow suspense)
  keyword triggers:   "<n> million/billion years ago"  → eraTitle      metres/feet/tonnes/"long"/"size of" → sizeCompare
                      newtons/force/psi/"bite"         → barChart       °C/degrees/temperature           → stat
                      "years old"/"lived"/year numbers → bigStat        "in 10"/percent/"out of"         → bigStat
                      "never filmed"/"no one has seen"/"hypothes" → stamp     "you are here"/map words  → mapPin
                      "we'll come back"/"remember"     → polaroid freeze     deep/dark/abyss/"no light" → deepTorch
                      sense/electric/sonar/heartbeat   → sonar
World triggers (jungle, sky, city, desert, savanna, snow, cave, space words) switch the set; untyped beats
that follow stay in that world. Shots the planner cannot classify get the type cycle of the reference (wide → close → reaction/POV → insert).
Every shot gets: id, start, end, line, type, scene (TODO + hint), set mood, transition, sfx hints.
The AI then rewrites scene descriptions concretely; types are suggestions, not rules.
"""
import argparse, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import load_json, save_json, ts

ap = argparse.ArgumentParser()
ap.add_argument("--project", required=True)
ap.add_argument("--cold", type=float, default=60.0, help="length of the cold open in seconds")
ap.add_argument("--target", type=float, default=3.8, help="median shot length in the body")
ap.add_argument("--cold-target", type=float, default=3.0)
ap.add_argument("--min", type=float, default=1.5)
ap.add_argument("--max", type=float, default=7.0)
ap.add_argument("--lead", type=float, default=0.15)
ap.add_argument("--tail", type=float, default=1.5)
ap.add_argument("--force", action="store_true")
a = ap.parse_args()

cfg = load_json(os.path.join(a.project, "config.json"))
words = load_json(os.path.join(a.project, "timeline", "words.json"))["words"]
end_all = max(cfg.get("duration") or 0, words[-1]["end"] + a.tail)

# ---- 1) phrases → beats with zone-dependent target lengths ----
def dur(p): return p[-1]["end"] - p[0]["start"]
phr, cur = [], []
for i, w in enumerate(words):
    cur.append(w); nxt = words[i + 1] if i + 1 < len(words) else None
    gap = nxt["start"] - w["end"] if nxt else 9
    if re.search(r"[.?!…:;]['\"”’)]*$", w["word"]) or gap > 0.6 or not nxt:
        phr.append(cur); cur = []
CONJ = ("and", "but", "then", "so", "because", "while", "when", "until", "which", "where", "as")
def split(p, mx):
    if dur(p) <= mx or len(p) < 4: return [p]
    c = [k for k in range(2, len(p) - 1) if re.search(r"[,–—]$", p[k - 1]["word"]) or p[k]["word"].lower().strip(",") in CONJ]
    mid = p[0]["start"] + dur(p) / 2
    k = min(c or range(2, len(p) - 1), key=lambda k: abs(p[k]["start"] - mid))
    return split(p[:k], mx) + split(p[k:], mx)
beats = []
for p in phr:
    cold = p[0]["start"] < a.cold
    tgt = a.cold_target if cold else a.target
    for q in split(p, max(tgt * 1.6, a.min + 0.5) if cold else a.max):
        if beats and (dur(q) < a.min or (cold and dur(q) < tgt * 0.55)) and dur(beats[-1]) + dur(q) <= (tgt * 1.7 if cold else a.max):
            beats[-1] = beats[-1] + q
        else:
            beats.append(q)

# ---- 2) tag shot types ----
RULES = [
    ("eraTitle",    r"\b\d[\d,.]*\s*(million|billion|thousand)\s+years\s+ago\b|\b(million|billion)\s+years\s+ago\b|\bcretaceous|jurassic|triassic|devonian|permian|ice age\b"),
    ("barChart",    r"\bnewtons?\b|\bpsi\b|\bbite force\b|\bforce\b|\bstronger than\b|\btimes (more|stronger|faster|bigger)\b|\bcompared (to|with)\b"),
    ("sizeCompare", r"\b\d[\d,.]*\s*(m|metres?|meters?|feet|ft|tonnes?|tons?|kg|kilograms?)\b|\b(long|tall|heavy|weigh(s|ed)?)\b|\bsize of\b|\blength of\b|\bas big as\b|\blonger than\b"),
    ("stat",        r"°|\bdegrees?\b|\bcelsius\b|\bfahrenheit\b|\btemperature\b|\bkm/h\b|\bmph\b|\bknots\b|\bdepth of\b|\bmetres? down\b"),
    ("bigStat",     r"\b(\d+)\s+(in|out of)\s+(\d+|ten|a hundred)\b|\bpercent\b|%|\byears old\b|\b1[5-9]\d\d\b|\b20\d\d\b|\bcenturies\b|\blived\b"),
    ("stamp",       r"\bnever (been )?(filmed|seen|verified|confirmed|recorded)\b|\bno one has\b|\bhypothes|\bunconfirmed\b|\brumou?r\b|\bmyth\b"),
    ("mapPin",      r"\byou are here\b|\bwhat will (one day )?be\b|\bcoast of\b|\bnorth|south (america|pole)\b|\barctic\b|\bgreenland\b|\batlantic|pacific|indian ocean\b|\bmap\b"),
    ("polaroid",    r"\bcome back to (this|that)\b|\bremember (this|that)\b|\bhold (that|this) thought\b|\bkeep (this|that) in mind\b"),
    ("sonar",       r"\belectric(al)? field\b|\bsenses?\b|\bsonar\b|\becholocat|\bheartbeat\b|\bvibrations?\b|\bsmell\b"),
    ("space",       r"\bspace\b|\bplanet|\borbit\b|\bastronaut|\bgalax|\bmars\b|\bnebula|\bstars\b"),
    ("cave",        r"\bcaves?\b|\bcavern|\bunderground\b|\btunnel|\bstalact|\bstalagm|\bglow ?worms?"),
    ("snowPeaks",   r"\bsnow|\bmountains?\b|\bpeaks?\b|\beverest\b|\bglacier|\bblizzard|\bfrozen\b|\btundra"),
    ("desert",      r"\bdesert|\bdunes?\b|\bsahara|\bsand\b|\bcamels?\b|\bscorching"),
    ("savanna",     r"\bsavann?ah?\b|\bserengeti|\bgrassland|\blions?\b|\bzebras?\b|\bacacia|\bsafari"),
    ("jungle",      r"\bjungle|\brainforest|\bamazon|\bcanopy|\bvines?\b|\bjaguar|\bmonkeys?\b|\bforest"),
    ("skyWorld",    r"\bsky\b|\bclouds?\b|\bflying\b|\bplane\b|\bairplane|\baltitude|\beagles?\b|\bglides?\b|\bparachut|\bskydiv"),
    ("city",        r"\bcity|\bstreets?\b|\bdowntown|\bskyscraper|\btraffic|\bneighbou?rhood|\bnew york|\btokyo|\blondon"),
    ("deepTorch",   r"\bdark(ness)?\b|\bdeep(er|est)?\b|\babyss\b|\bno light\b|\bpitch black\b|\btorch\b|\bflashlight\b|\bgives out\b"),
    ("creatureClose", r"\bteeth\b|\bjaws?\b|\beyes?\b|\bmouth\b|\bbite\b|\bhunts?\b|\bpredator\b|\bstares?\b"),
    ("breach",      r"\bsurface[sd]?\b|\bbreach|\blunges?\b|\bstrikes?\b|\bsnaps?\b|\bfor air\b|\bbreathe\b"),
    ("topDown",     r"\bfloating\b|\bon your back\b|\bdrifting\b|\bbelow you\b|\bunder you\b|\bbeneath\b"),
    ("splitLevel",  r"\bsea\b|\bocean\b|\bwater\b|\bwaves?\b|\bswim(ming)?\b|\bsurface\b"),
    ("seaHorizon",  r"\bsun\b|\bsky\b|\bhorizon\b|\bmoon\b|\bsunset\b|\bsunrise\b|\bbright(er)?\b|\blight\b"),
]
HINT = {
    "space": "SPACE: worlds.space - nebula, planet (ring optional), astronaut 'you' (KITS.astronaut) floating, slow roll",
    "cave": "CAVE: worlds.cave - stalactites, glow-worms, light from the mouth, explorer silhouette",
    "snowPeaks": "SNOW PEAKS: worlds.snowPeaks - layered peaks, snowfall, KITS.arctic walker for scale",
    "desert": "DESERT: worlds.desert - dune layers, sun, blowing sand, KITS.explorer walking; stat with plate:true",
    "savanna": "SAVANNA: worlds.savanna - acacias, swaying grass, low sun, birds, explorer walking",
    "jungle": "JUNGLE: worlds.jungle - misty canopy layers, light shafts, palms, ferns, front() vines + blurred leaves, explorer",
    "skyWorld": "SKY: worlds.skyWorld - cloud sea, sun, birds/plane, KITS.pilot or skydiver, front() haze",
    "city": "CITY: worlds.city - view 'street' (lamps, traffic, KITS.city walker) or 'skyline'; mood cityDay/cityDusk/cityNight",
    "eraTitle": "ERA TITLE: spaced caps '<N> YEARS AGO' + sub (period name) over a wide of that era's sea; dip to black in",
    "barChart": "BAR CHART on grid board: title caps, coral bar (subject) vs blue bar (comparison), values count up on the word",
    "sizeCompare": "SIZE COMPARE on grid board: 'YOU' diver on orange base (left), creature to scale, gold measure line + caps label, optional bus/car outline",
    "stat": "STAT callout next to the subject (white number + small caps caption), subject lit by torch or rays",
    "bigStat": "BIG STAT centred on the dark board (number counts up / short phrase), nothing else on screen",
    "stamp": "Grid board: measured silhouette vs dashed-outline claim + red slanted stamp ('NEVER VERIFIED' / 'HYPOTHESIS')",
    "mapPin": "MAP: era map / globe region with pulsing 'YOU ARE HERE' pin, slow push-in (user image or drawn)",
    "polaroid": "FREEZE the last frame → shrinks into a pinned polaroid with caps caption on the dark board (chapter out)",
    "sonar": "SENSING: creature silhouette + concentric rings from the source + caps label of what it senses",
    "deepTorch": "THE DEEP: near-black water, diver torch beam (volumetric), motes, creature emerging from fog",
    "creatureClose": "CREATURE CLOSE-UP: head fills half the frame, slow pass, glowing eye or jaw opening on the word",
    "breach": "SPLIT LEVEL ACTION: diver treading at surface, creature rises/lunges, splash, camera shake on impact",
    "topDown": "TOP-DOWN: diver spread-eagle on the water, ripple rings, creature shadow sliding underneath",
    "splitLevel": "SPLIT LEVEL wide: sky above, diver at the waterline, rays + motes below, slow push-in",
    "seaHorizon": "ABOVE WATER wide: sky + sun/moon, glinting sea, tiny diver, slow drift (or over-the-shoulder diverBack)",
    "underwater": "UNDERWATER medium: creature cruising past through rays, diver small for scale",
    "diverBack": "OVER-THE-SHOULDER: diverBack bust in the foreground looking at the horizon / the threat",
}
CYCLE = ["underwater", "creatureClose", "splitLevel", "diverBack", "underwater", "topDown"]
MOOD = {"space": "space", "cave": "cave", "snowPeaks": "snow", "desert": "desert", "savanna": "savanna", "jungle": "jungle", "skyWorld": "sky", "city": "cityDusk", "deepTorch": "deep", "sonar": "deep", "eraTitle": "surface", "seaHorizon": "surface", "topDown": "surface", "splitLevel": "surface", "breach": "surface",
        "barChart": "info", "sizeCompare": "info", "bigStat": "info", "stamp": "info", "mapPin": "info", "polaroid": "info", "creatureClose": "midwater", "underwater": "midwater", "diverBack": "sunsetSea", "stat": "deep"}
SFX = {"eraTitle": [{"at": 0.1, "name": "riser", "gain": -16}], "barChart": [{"at": 0.4, "name": "blip", "gain": -14}, {"at": 0.8, "name": "counter", "gain": -18}],
       "sizeCompare": [{"at": 0.5, "name": "swish", "gain": -14}], "stamp": [{"at": 0.4, "name": "hit", "gain": -10}], "polaroid": [{"at": 0.3, "name": "flash", "gain": -12}, {"at": 0.9, "name": "swish", "gain": -14}],
       "breach": [{"at": 0.6, "name": "impact", "gain": -6}], "bigStat": [{"at": 0.15, "name": "pop", "gain": -14}], "creatureClose": [{"at": 0.2, "name": "whoosh", "gain": -14}], "mapPin": [{"at": 0.3, "name": "blip", "gain": -14}]}
AMB = {"jungle": {"name": "wind", "gain": -32}, "sky": {"name": "wind", "gain": -26}, "cityDusk": {"name": "city", "gain": -26}, "desert": {"name": "wind", "gain": -28}, "savanna": {"name": "wind", "gain": -30}, "snow": {"name": "wind", "gain": -24}, "cave": {"name": "roomtone", "gain": -28}, "space": {"name": "hum", "gain": -30}, "surface": {"name": "wind", "gain": -30}, "midwater": {"name": "hum", "gain": -28}, "deep": {"name": "hum", "gain": -24}, "sunsetSea": {"name": "wind", "gain": -30}}

shots, prev, cyc, world = [], None, 0, None
for i, p in enumerate(beats):
    txt = " ".join(w["word"] for w in p); low = txt.lower()
    typ = next((k for k, rx in RULES if re.search(rx, low)), None)
    if typ == prev and typ in ("splitLevel", "seaHorizon", "topDown", "deepTorch", "creatureClose"): typ = None
    if typ in ("jungle", "skyWorld", "city", "desert", "savanna", "snowPeaks", "cave", "space"): world = typ
    elif typ in ("splitLevel", "seaHorizon", "topDown", "deepTorch", "underwater", "breach"): world = None
    if typ is None and world: typ = world
    if typ is None: typ = CYCLE[cyc % len(CYCLE)]; cyc += 1
    start = 0.0 if i == 0 else max(0.0, p[0]["start"] - a.lead)
    md = MOOD.get(typ, "midwater")
    tr = {"type": "cut"}
    if typ == "eraTitle": tr = {"type": "dip", "dur": 0.6}
    if i == 0: tr = {"type": "fade", "dur": 0.4}
    shots.append({"id": f"s{i + 1:03d}", "start": round(start, 3), "end": None, "line": txt, "type": typ, "mood": md,
                  "scene": f"TODO — {HINT.get(typ, typ)}", "in": tr, "sfx": SFX.get(typ, []), "amb": AMB.get(md), "zone": "cold" if p[0]["start"] < a.cold else "body", "notes": ""})
    prev = typ
# data beats that follow each other stay on ONE board (the channel holds a chart across sentences)
merged = []
for s in shots:
    m = merged[-1] if merged else None
    if m and s["type"] == m["type"] and s["type"] in ("sizeCompare", "barChart", "bigStat", "stamp", "polaroid", "timeline") and s["start"] - m["start"] < a.max + 2:
        m["line"] += " " + s["line"]; continue
    merged.append(s)
shots = merged
for i, s in enumerate(shots):
    s["id"] = f"s{i + 1:03d}"
    s["end"] = round(shots[i + 1]["start"] if i + 1 < len(shots) else end_all, 3)
# the cold open ends on a freeze → polaroid (insert type on the last cold shot if none present)
cold = [s for s in shots if s["zone"] == "cold"]
if cold and not any(s["type"] == "polaroid" and s["start"] < a.cold + 15 for s in shots) and len(cold) > 4:
    cold[-1]["type"] = "polaroid"; cold[-1]["scene"] = "TODO — " + HINT["polaroid"]; cold[-1]["mood"] = "info"
music = [{"start": 0, "end": round(min(a.cold, end_all), 2), "mood": "mystery", "intensity": 0.35}]
if end_all > a.cold: music.append({"start": round(a.cold, 2), "end": round(end_all, 2), "mood": "tension", "intensity": 0.4})

path = os.path.join(a.project, "story", "shots.json")
if os.path.exists(path) and not a.force:
    sys.exit(f"{path} exists — not overwritten (use --force)")
save_json(path, {"title": cfg.get("title"), "duration": round(end_all, 3), "shots": shots, "music": music})
ds = sorted(s["end"] - s["start"] for s in shots); med = ds[len(ds) // 2]
from collections import Counter
print(f"wrote {path}: {len(shots)} shots | median {med:.2f}s  min {ds[0]:.2f}s  max {ds[-1]:.2f}s | {len(shots) / (end_all / 60):.1f} shots/min | length {ts(end_all)}")
print("types:", ", ".join(f"{k} {v}" for k, v in Counter(s['type'] for s in shots).most_common()))
for s in shots[:14]:
    print(f"  {s['id']} [{ts(s['start'])}-{ts(s['end'])}] {s['type']:13s} {s['line'][:64]}")
