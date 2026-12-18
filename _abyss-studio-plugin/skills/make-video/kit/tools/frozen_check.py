"""tools/frozen_check.py — find stretches of a rendered video where nothing on screen moves.

  python tools/frozen_check.py VIDEO.mp4 [--min 1.0]

The reference videos have ~0.1–0.3 frozen 1-second stretches per minute (B, D); our Megalodon v3 had 4.1 (studio boards
with a still shark). Target: <= 0.3 per minute, end card excepted. Exit code 1 when over target.
"""
import argparse, subprocess, sys
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--min', type=float, default=1.0); ap.add_argument('--fps', type=float, default=24)
a = ap.parse_args()
W, H = 160, 90
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-vf', f'fps={a.fps},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
diff = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))  # mean pixel change frame to frame
still = diff < 0.25
runs, i = [], 0
while i < len(still):
    if still[i]:
        j = i
        while j < len(still) and still[j]: j += 1
        if (j - i) / a.fps >= a.min: runs.append((i / a.fps, (j - i) / a.fps))
        i = j
    else: i += 1
mins = len(f) / a.fps / 60
for t, d in runs: print(f'  frozen {int(t // 60)}:{t % 60:05.2f}  for {d:.1f} s')
rate = len(runs) / mins
print(f'{len(runs)} frozen stretches (>= {a.min} s), {rate:.2f} per minute, {sum(d for _, d in runs):.1f} s total. Target <= 0.3/min.')
sys.exit(1 if rate > 0.3 else 0)
