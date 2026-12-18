"""tools/verify_kit.py — confirm every studio file was written exactly (run right after installing).

  python tools/verify_kit.py
Prints MISMATCH/MISSING for any file that differs from the tested version; copy those files again from the plugin kit folder.
(Line endings and leading/trailing blank lines are ignored. Files you customise later, e.g. engine/styles.js, will of course differ.)
"""
import hashlib, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPECTED = {
    "audio/dsp.py": "589d305d94d8acc3",
    "audio/mix.py": "a48273c523b68c3b",
    "audio/music.py": "2fb3ce1df2fe5c7d",
    "audio/sfx.py": "2fa56141e2423718",
    "engine/core.js": "79583df8f719acdd",
    "engine/creatures.js": "f57a5c9d281bad9b",
    "engine/detail.js": "5d4a9c9eef6ef999",
    "engine/diver.js": "c5ac64d0092ca500",
    "engine/footage.js": "02f41f3c1c88f368",
    "engine/fx2d.js": "d09f93f6d44366fa",
    "engine/infographic.js": "c9897e507b5c540d",
    "engine/ocean.js": "71d2655b38e6af96",
    "engine/player.js": "bb19c291721cc35e",
    "engine/rig2d.js": "ec2a665e0aa8ffed",
    "engine/stage.js": "3e51671531737866",
    "engine/styles.js": "7e377874818c3549",
    "engine/three-kit.js": "02e249e302b95420",
    "engine/toon3d.js": "ba9efdf1a2f2c231",
    "engine/ui2d.js": "babd2978a5d2a6db",
    "engine/worlds.js": "b0847970af75e1d5",
    "examples/ocean-demo/config.json": "d872654a36781974",
    "examples/ocean-demo/scenes/shots/01_cold_open.js": "4352a334c448d416",
    "examples/ocean-demo/scenes/shots/02_deep_and_data.js": "769c537d1c2f5508",
    "examples/ocean-demo/story/shots.json": "a113616905e212b4",
    "examples/worlds-demo/config.json": "1eb1622264a6a163",
    "examples/worlds-demo/scenes/shots/01_worlds.js": "b982395651ec56d0",
    "examples/worlds-demo/story/shots.json": "f61574a1249ea1b4",
    "package.json": "c18aea2eb82a8b60",
    "player.html": "5ffdd7da4a48cd4b",
    "render.mjs": "923ae483eeab3915",
    "tools/beats.py": "eb42a8aef4d87584",
    "tools/common.py": "e237321f2f12416e",
    "tools/compose_footage.py": "f039cd8690a45057",
    "tools/doctor.py": "ef1666d6146359c2",
    "tools/footage_sheet.mjs": "0ae9ae3789d098a7",
    "tools/format_plan.py": "f5f56110ff94ea1a",
    "tools/new_project.py": "86d31e293b87b8f7",
    "tools/parse_script.py": "5163cf3162b2579b",
    "tools/qc_check.py": "519c43e753879f15",
    "tools/stock_footage.py": "eab0654c41ecc613",
    "tools/transcribe.py": "ecd48d05a6655d13",
}
bad = 0
for rel, want in EXPECTED.items():
    p = os.path.join(ROOT, *rel.split("/"))
    if not os.path.exists(p):
        print(f"MISSING   {rel}"); bad += 1; continue
    got = hashlib.sha256(open(p, "rb").read().replace(b"\r\n", b"\n").strip()).hexdigest()[:16]
    if got != want:
        print(f"MISMATCH  {rel}"); bad += 1
print(f"{len(EXPECTED) - bad}/{len(EXPECTED)} files verified." + ("" if not bad else "  Copy the files listed above again from the plugin's kit folder, then run this again."))
sys.exit(1 if bad else 0)
