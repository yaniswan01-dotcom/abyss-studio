---
name: video-qc
description: "This skill should be used before ANY sample or full video from an Abyss Studio project is sent or delivered, and when the user asks to \"check the video\", \"QC the shots\", \"look for mistakes before rendering\", \"make sure nothing teleports\", \"check the poses\", or complains that a character \"isn't sitting\", \"teleported\", \"floats\", \"disappeared\" or \"doesn't match what the narration says\". It runs tools/qc_check.py (automatic checks + labelled per-shot sheets with the narration line), then an eye-check of every sheet against a fixed list (pose vs. narration, ground contact, continuity across cuts, framing, readable text), fixes what it finds, and re-checks until clean.\n"
metadata:
  version: "0.2.0"
  author: Abyss Studio
---

# Video QC: catch it before the user does

Run this **before every sample and before the full render**, and again on the shots you changed. A delivery is
blocked until the report has 0 errors and the eye-check below finds nothing to fix. Work inside `abyss-studio/`.

## 1. Automatic pass
```
python tools/qc_check.py --project projects/<slug> --scale 0.3            # whole video
python tools/qc_check.py --project projects/<slug> --from 0 --to 60       # just the sample range
```
It renders 3–4 stills per shot and writes `build/qc/qc_report.md` and `build/qc/sheet_NN.png` (one row per shot:
start | middle | end, with id, type, transition and the narration line; flags in red). Fix every **ERROR**:
- `render error` → the shot code throws; open the shot and fix it.
- `green chroma plate in a non-footage shot` / `transition into a footage shot` → a fade/whip blends the green plate
  of a footage shot; footage shots must be entered and left with a **cut**.
- `still missing` → the shot didn't render; check `build/qc/render_log.txt`.
Treat **WARN** as things to look at: `hard cut … big jump` (likely a teleport), `board still mostly empty`
(content arrives late — show something by ~1 s), `near-empty frame`.

## 2. Eye-check every sheet (open each PNG; read the narration line under each row)
For each row ask, and write down every miss as `shot id → problem → fix`:
1. **Pose matches the words.** "sitting" = hips on the ground, knees up or legs along the ground, feet touching the
   ground — never sitting on an invisible chair. "crouch", "climb", "run", "freeze", "look at" — the body does it.
2. **Ground contact.** Feet, knuckles, hips and shadows touch the floor; nobody floats or sinks; contact shadow present.
3. **Continuity across cuts (start of a row vs. end of the row above).** Same characters stay in the same place, size,
   facing and clothes unless the narration moves them; nobody appears, disappears or swaps pose between two shots of
   the same scene. If a scene is shown in several shots, it should be one world with a moving camera (see fixes).
4. **The subject is in frame.** Heads, faces and the thing being talked about aren't cut off by the frame edge,
   hidden behind foreground leaves or overlapped by a label.
5. **Literal visuals.** What the line names is on screen at that moment (the number, the animal, the object, the action).
6. **Readable text.** Labels don't overlap each other or the subject, aren't hidden by canopy/foreground layers, and
   stay on screen long enough to read (≥ 1.5 s).
7. **Camera life.** Scene shots move (push, drift, pan); nothing is a frozen still for more than ~2 s.
8. **Transitions.** Same scene → cut with a continuous camera; scene change → fade; into boards → whip/zoom;
   footage → cut only.

## 2b. Bugs that slip past a quick look (check these every time)
- **Two labels in the same spot overlapping** for a moment (the first one's `dur` runs past the second one's start).
- **Labels shown twice** at the start of a split part (b/c…): a fade between two framings of the same shot doubles every overlay. Scene parts use a cut (punch-in).
- **Faded emoji / icons**: an inherited semi-transparent `fillStyle` (from a texture drawn earlier) makes colour emoji translucent. Set an opaque `fillStyle` before drawing them.
- **Green plates in the final**: any fade/whip touching a footage shot.
- **Text over the busiest part of the frame** (canopy, foreground leaves, a character's face).
- **Long static stretches**: more than ~20 s of consecutive boards with no scene, footage or camera life.
- **Stale or failed render segments**: after stopping a render, or when a sample's segments differ in size by an order of magnitude, delete `build/sample/*` or the bad `build/chunks/*` and render again. Always check the finished sample's own contact sheet before sending it.

## 3. Fix patterns (Abyss engine)
- **Teleporting between shots of one scene:** build the scene once (a world function with fixed positions) and
  register its shots with absolute time (`regAbs` in `engine/stage.js`), moving only the camera between keyframes
  (`camAt(T, keys)`); see `make-video/references/continuity.md`. Pose changes are blended (`lerpPose`) or covered by a 0.4–0.5 s fade on the same spot.
- **Not sitting on the ground:** use `SEATED` / `SEATED_SCARED` with `y = ground − SEATED_HY·s` (`engine/stage.js`)
  + a contact shadow; space seated people so knees don't overlap.
- **Floating feet / wrong depth:** draw ground props and characters at the depth that matches their ground line
  (`groundPlane(...).atY`), not on a flat layer.
- **Label hidden:** move it below the canopy band or use a pill with a dark plate.
After fixing, re-run `qc_check.py` on the changed range and re-open those sheets. Only then render/send.

## 4. Report to the user
In the delivery message, say in one line that QC ran (shots checked, errors fixed). Never claim a check that
wasn't run; if something could not be fixed, say what and where.
