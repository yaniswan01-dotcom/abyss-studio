"""tools/compose_footage.py — key the picked stock clips in under the green-plate footage shots.

  python tools/compose_footage.py --project projects/<slug> --video build/video_silent.mp4 --out build/video_footage.mp4
          [--offset <timeline seconds where --video starts, for chunks/samples>] [--threads 2]

Reads story/shots.json; a footage shot has "footage": [{file, ss, at?, len?, zoom?, cx?, cy?, dim?, credit?}].
Clips live in input/footage/. Shots without footage pass through untouched.
"""
import argparse, json, os, subprocess

ap = argparse.ArgumentParser()
ap.add_argument('--project', required=True); ap.add_argument('--video', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--offset', type=float, default=0); ap.add_argument('--threads', default='2')
a = ap.parse_args(); P = a.project
rel = lambda p: p if os.path.isabs(p) else os.path.join(P, p) if not os.path.exists(p) else p
video, out = rel(a.video), rel(a.out)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).decode().strip())
cfg = json.load(open(os.path.join(P, 'config.json'), encoding='utf-8'))
W, H = {'720p': (1280, 720), '1080p': (1920, 1080), '1440p': (2560, 1440), '2160p': (3840, 2160)}[cfg['resolution']]
if cfg.get('aspect') == '9:16': W, H = H, W
shots = json.load(open(os.path.join(P, 'story/shots.json'), encoding='utf-8'))['shots']

segs = []
for s in shots:
    fl = s.get('footage', [])
    for k, f in enumerate(fl):
        st = s['start'] + f.get('at', 0)
        en = st + f['len'] if 'len' in f else (s['start'] + fl[k + 1].get('at', 0) if k + 1 < len(fl) else s['end'])
        lo, hi = max(st, a.offset), min(en, a.offset + dur)
        if hi - lo > 0.02: segs.append(dict(f, ls=lo - a.offset, L=hi - lo, ss=f.get('ss', 0) + (lo - st)))
if not segs:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-c', 'copy', out], check=True); print('no footage in range'); raise SystemExit

args = ['ffmpeg', '-v', 'error', '-y', '-i', video]; fc = []; win = []
for i, sg in enumerate(segs, 1):
    clip = os.path.join(P, 'input', 'footage', sg['file'])
    if not os.path.exists(clip): raise SystemExit(f'missing clip {clip} (download the pick first)')
    args += ['-ss', f"{sg['ss']:.3f}", '-t', f"{sg['L'] + 0.1:.3f}", '-i', clip]
    z = sg.get('zoom', 1.0); cx, cy = sg.get('cx', 0.5), sg.get('cy', 0.5)
    crop = f"crop=iw/{z}:ih/{z}:min(max(iw*{cx}-iw/{z}/2\\,0)\\,iw-iw/{z}):min(max(ih*{cy}-ih/{z}/2\\,0)\\,ih-ih/{z})," if z != 1 else ''
    dim = f",eq=brightness=-{sg['dim']}" if sg.get('dim') else ''
    fc.append(f"[{i}:v]{crop}scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}{dim},fps={cfg.get('fps', 24)},setpts=PTS-STARTPTS+{sg['ls']:.3f}/TB[f{i}]")
    win.append(f"between(t\\,{sg['ls']:.3f}\\,{sg['ls'] + sg['L']:.3f})")
fc.append('[0:v]split[b0][kk]'); prev = 'b0'
for i in range(1, len(segs) + 1):
    fc.append(f"[{prev}][f{i}]overlay=eof_action=pass:enable='{win[i-1]}'[x{i}]"); prev = f'x{i}'
fc.append('[kk]chromakey=0x00ff00:0.30:0.06,despill=type=green[k]')
fc.append(f"[{prev}][k]overlay=enable='{'+'.join(win)}'[v]")
args += ['-filter_complex', ';'.join(fc), '-map', '[v]', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-threads', a.threads, '-pix_fmt', 'yuv420p', out]
subprocess.run(args, check=True); print(f'composited {len(segs)} footage segment(s) -> {out}')
