"""tools/qc_check.py — pre-delivery visual QC for an Abyss Studio project.

  python tools/qc_check.py --project projects/<slug> [--scale 0.3] [--from A --to B] [--skip-render]

Renders 3 stills per shot (start / middle / end), then:
  * automatic checks: render errors, green plates outside footage shots, near-empty frames, boards that stay empty
    for a long time, and hard cuts with a big visual jump inside the same scene (teleport / pop risk);
  * labelled QC sheets build/qc/sheet_NN.png: one row per shot = [start | middle | end] + id, type, transition,
    the narration line and any flags (red) — for the eye-check in the video-qc skill (poses vs. narration, ground
    contact, continuity, framing, readable text);
  * build/qc/qc_report.md with every flag, worst first.
Exit code 1 when any ERROR is found.
"""
import argparse, glob, json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageStat, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--project', required=True); ap.add_argument('--scale', type=float, default=0.3)
ap.add_argument('--from', dest='t0', type=float, default=0); ap.add_argument('--to', dest='t1', type=float, default=1e9)
ap.add_argument('--skip-render', action='store_true'); ap.add_argument('--jump', type=float, default=48.0, help='mean pixel diff that counts as a visual jump on a hard cut')
a = ap.parse_args()
P = a.project if os.path.isabs(a.project) else os.path.join(ROOT, a.project)
plan = json.load(open(os.path.join(P, 'story', 'shots.json'), encoding='utf-8'))
shots = [s for s in plan['shots'] if s['end'] > a.t0 and s['start'] < a.t1]
if not shots: sys.exit('no shots in range')
SCENE_TYPES = ('anim', 'close')
times = []
for s in shots:
    d = s['end'] - s['start']; s['_t'] = [round(s['start'] + min(0.15, d * 0.1), 2), round(s['start'] + d / 2, 2), round(s['end'] - min(0.15, d * 0.1), 2)]
    if s['type'] in ('board', 'card', 'cta') and d > 3: s['_t'].insert(1, round(s['start'] + 1.6, 2))
    times += s['_t']
times = sorted(set(times))
stills = os.path.join(P, 'build', 'stills'); out = os.path.join(P, 'build', 'qc'); frames = os.path.join(out, 'frames'); os.makedirs(frames, exist_ok=True)
log = ''
if not a.skip_render:
    for f in glob.glob(os.path.join(frames, '*.png')): os.remove(f)
    for i in range(0, len(times), 120):   # batches keep the command line short
        chunk = times[i:i + 120]
        r = subprocess.run(['node', 'render.mjs', '--project', os.path.relpath(P, ROOT), '--stills', ','.join(f'{t:.2f}' for t in chunk), '--scale', str(a.scale)], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')
        log += r.stdout + r.stderr
        for f in glob.glob(os.path.join(stills, '*_*.png')): os.replace(f, os.path.join(frames, os.path.basename(f)))   # render.mjs clears build/stills per run
open(os.path.join(out, 'render_log.txt'), 'w', encoding='utf-8').write(log)
def still(t):
    m = glob.glob(os.path.join(frames, f'*_{t:.2f}.png')); return Image.open(m[0]).convert('RGB') if m else None
flags = []   # (level, shot id, message)
def flag(lv, sid, msg): flags.append((lv, sid, msg))
for ln in log.splitlines():
    m = re.search(r'shot error: (\S+?)@([\d.]+): (.*)', ln)
    if m: flag('ERROR', m.group(1), f'render error at {m.group(2)} s: {m.group(3)}')
    if 'no scene file' in ln: flag('ERROR', '-', ln.strip())
def green(im):
    sm = im.resize((96, 54)); px = sm.getdata(); return sum(1 for r, g, b in px if g > 190 and r < 90 and b < 90) / len(px)
def spread(im): return sum(ImageStat.Stat(im.resize((96, 54)).convert('L')).stddev) if im else 0
def diff(x, y): return sum(ImageStat.Stat(ImageChops.difference(x.resize((96, 54)), y.resize((96, 54)))).mean) / 3
prev = None
for s in shots:
    ims = [still(t) for t in s['_t']]; s['_ims'] = ims; sid = s['id']
    if any(im is None for im in ims): flag('ERROR', sid, 'still missing (render failed?)'); prev = s; continue
    if s['type'] != 'footage' and max(green(im) for im in ims) > 0.25: flag('ERROR', sid, 'green chroma plate in a non-footage shot')
    if s['type'] == 'footage' and not s.get('footage'): flag('ERROR', sid, 'footage shot without a clip')
    if s['type'] == 'footage' and s.get('in', {}).get('type', 'cut') not in ('cut',): flag('ERROR', sid, 'transition into a footage shot blends the green plate (use a cut)')
    if s['type'] != 'footage' and min(spread(im) for im in ims) < 5: flag('WARN', sid, 'near-empty / flat frame (nothing on screen?)')
    if s['type'] in ('board', 'card') and len(ims) > 3 and spread(ims[1]) < 9: flag('WARN', sid, 'board still mostly empty 1.6 s in (content appears late)')
    if prev is not None and prev.get('_ims') and all(prev['_ims']):
        tr = s.get('in', {}).get('type', 'cut'); dj = diff(prev['_ims'][-1], ims[0])
        if tr == 'cut' and prev['type'] in SCENE_TYPES and s['type'] in SCENE_TYPES and dj > a.jump:
            flag('WARN', sid, f'hard cut from {prev["id"]} with a big jump (diff {dj:.0f}): check for teleporting characters / pose pops; use a continuous camera or a fade/whip')
        s['_jump'] = dj
    prev = s
# labelled sheets
try: F = ImageFont.truetype('arial.ttf', 15); FB = ImageFont.truetype('arialbd.ttf', 16)
except Exception: F = FB = ImageFont.load_default()
tw = int(1920 * a.scale * 0.55); th = int(tw * 9 / 16); rowh = th + 46; per = 8; W = tw * 4 + 40
byid = {}
for lv, sid, msg in flags: byid.setdefault(sid, []).append(f'{lv}: {msg}')
pages = [shots[i:i + per] for i in range(0, len(shots), per)]
for n, page in enumerate(pages, 1):
    sheet = Image.new('RGB', (W, rowh * len(page) + 10), (18, 18, 18)); dr = ImageDraw.Draw(sheet)
    for r, s in enumerate(page):
        y = r * rowh + 5; ims = [im for im in s['_ims'] if im][:4]
        for c, im in enumerate(ims): sheet.paste(im.resize((tw, th)), (10 + c * (tw + 6), y))
        head = f"{s['id']}  {s['start']:.2f}-{s['end']:.2f}s  {s['type']}  in:{s.get('in', {}).get('type', 'cut')}"
        dr.text((10, y + th + 3), head, fill=(242, 207, 91), font=FB)
        dr.text((10, y + th + 23), (s.get('line') or '')[:170], fill=(225, 225, 225), font=F)
        for k, fl in enumerate(byid.get(s['id'], [])[:3]): dr.text((10 + 3 * (tw + 6), y + 4 + k * 20), fl[:60], fill=(255, 80, 70), font=FB)
    sheet.save(os.path.join(out, f'sheet_{n:02d}.png'))
order = {'ERROR': 0, 'WARN': 1}
flags.sort(key=lambda f: order.get(f[0], 2))
rep = [f"# QC report — {plan.get('title', '')}", f"{len(shots)} shots checked ({shots[0]['start']:.1f}–{shots[-1]['end']:.1f} s). Sheets: build/qc/sheet_01..{len(pages):02d}.png", '']
rep += [f'- **{lv}** `{sid}` — {msg}' for lv, sid, msg in flags] or ['- no automatic flags']
rep += ['', 'Next: open every sheet and run the eye-check list in the video-qc skill (poses vs. narration, ground contact, continuity, framing, text).']
open(os.path.join(out, 'qc_report.md'), 'w', encoding='utf-8').write('\n'.join(rep))
e = sum(1 for f in flags if f[0] == 'ERROR'); w = sum(1 for f in flags if f[0] == 'WARN')
print(f'QC: {len(shots)} shots, {e} error(s), {w} warning(s) -> {os.path.relpath(out, ROOT)}/qc_report.md + {len(pages)} sheet(s)')
sys.exit(1 if e else 0)
