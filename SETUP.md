# Abyss Studio: setup in a fresh session
This repo is the studio (engine, tools, audio, projects' code, scripts, timelines and 3D models).
Rendered videos (build/, out/, *.mp4) are not in git; the finished videos live in the delivery folders.

## 1. Install
```bash
npm install                      # three.js etc. for render.mjs
apt-get install -y ffmpeg espeak-ng
pip install faster-whisper       # word timing (tools/transcribe.py)
```
Render: `CHROMIUM_PATH=/opt/pw-browsers/chromium node render.mjs --project projects/<slug> ...`

## 2. Voice: Kokoro (George, British male)
```bash
python3 -m venv ~/.kvenv && ~/.kvenv/bin/pip install kokoro-onnx soundfile
mkdir -p ~/kokoro && cd ~/kokoro
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```
Use voice `bm_george`, `lang='en-gb'`, speed ~0.95 (`voices/george sample.wav`). Licence: Apache 2.0.
The `kokoro` pip package fails on Python 3.13 (spacy); use `kokoro-onnx`.

## 3. Keys (environment settings → Network secrets)
- `api.sketchfab.com`: header `Authorization`, prefix `Token` (Sketchfab → Settings → Password & API).
  Also allow hosts `media.sketchfab.com`, `sketchfab-prod-media.s3.amazonaws.com`.
- `generativelanguage.googleapis.com`: header `x-goog-api-key`, no prefix (Gemini, optional).

## 4. Rules for models and images
- Only CC0 / CC BY (or bought) 3D models; credit them in the upload kit. No ripped game/movie files,
  no Jurassic World / Indominus designs.
- No model for a character: use a licensed full-body image (never cropped), remove the background, animate the cut-out.
- `labrador.glb` and `coyote_sf.glb` were removed (no licence); the dinosaur project now uses the Grey Wolf (`coyote_rig`, `ranchdog_rig`).

## 5. Plugin + skills
- `_abyss-studio-plugin/`: the Abyss Studio skills (new-video, write-creature-script, upload-kit...).
- YouTube skills: `git clone https://github.com/Jakeschincariol/youtube-agent-skill` and copy `skills/yt-*` to `~/.claude/skills/`.

## 6. Channel state (Primal Theory, @primaltheory1-y5u)
- Last upload: "What If a Dinosaur Had Every Animal's Superpower?" (unlisted, https://www.youtube.com/watch?v=KlNpEcqjO1s).
- Settings used: 1080p, 16:9, ~10 min, CTA comment + vote + subscribe. Last vote: Spinosaurus vs Argentinosaurus.
- Best thumbnail style: black-and-white night trail-camera photo, 2-line red headline top-left (Giganotosaurus, 950 views).
- Next video: animal not chosen yet; voice = Kokoro George; models from the Sketchfab API.
