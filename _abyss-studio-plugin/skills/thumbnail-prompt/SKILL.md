---
name: thumbnail-prompt
description: This skill should be used when the user wants a YouTube thumbnail prompt or thumbnail idea for an animal / creature / dinosaur video, e.g. "make the thumbnail prompt", "thumbnail for this video", "write the thumbnail", "new thumbnail headline", or as the thumbnail part of an upload kit. It writes one copy-ready image prompt in the dark teal "creature in the dark" look (creature coming out of the darkness with glowing eyes, a silhouette with a flashlight on the right, a huge stacked headline on the left with the last word in red), 3 headline options, a negative prompt and tips. Text only; it never generates images.
---

# Thumbnail prompt: the "creature in the dark" look

The style reference is `reference.jpg` in this skill's folder. Look at it before writing. **Copy the look only: never its words, its creature or its exact layout of rocks and body.**

## Read first
- The title, the animal, its world (ocean, desert, jungle, snow, cave…) and who "you" is in the video (a diver, a boy, a herder, a ranger). In an Abyss Studio project read `flow.json`, `input/script.txt` and `out/upload_kit.md`.
- 2–3 real traits that make the animal recognisable (from the script's sources). Ask nothing the project already answers; with no project and no animal, ask for the title once.

## The look (from the reference)
- **Grade:** deep teal and cyan, near-black shadows, fog and drifting particles (marine snow underwater, dust or snow on land), heavy vignette. Night, even on land.
- **Creature:** centre or centre-right, coming out of the darkness straight at the camera, head close to the viewer, **glowing eyes**, body fading back into the dark. Semi-realistic digital painting, detailed face.
- **"You":** a dark silhouette on the **right edge**, seen from behind and cut off by the frame, holding a flashlight. The beam hits the creature's face or signature feature and is the brightest spot in the picture.
- **Headline:** the left ~45% of the frame, **2–3 short words stacked on 2–3 lines**, huge heavy condensed sans-serif, title case, white, **last word bright red (#E3262B)**, soft dark shadow. No ".." ending, no arrow, no other text.

## Template (fill every bracket)
```
YouTube thumbnail, 16:9, 1280x720. Dark, moody, semi-realistic digital painting, cinematic. Colour grade: deep teal and cyan with near-black shadows, light fog and drifting [marine snow | dust | snow] in the air, heavy vignette.
Scene: [WORLD at night, 1 background detail from the story].
Subject: a [ANIMAL] coming out of the darkness straight toward the camera, in the centre, [POSE], glowing [COLOUR] eyes, its body fading back into the dark. [2–3 KEY TRAITS]. Accurate anatomy: [WHAT IT MUST NOT HAVE, e.g. no fangs on a plant-eater].
Right edge: the dark silhouette of [YOU-CHARACTER], seen from behind and cut off by the frame, holding a flashlight; its bright white beam hits [FACE / SIGNATURE FEATURE], the brightest spot in the picture.
Left 45% of the frame: a huge headline stacked on [2 | 3] lines, heavy condensed sans-serif, title case, white, with the last word in bright red (#E3262B) and a soft dark shadow behind the letters: "[LINE 1 / LINE 2 / LINE 3]"
High contrast, sharp focus on the face, no other text, no arrow, no logo.
Negative prompt: cartoon, 3D render, flat colours, daylight, extra text, watermark, logo, extra fingers, deformed [YOU-CHARACTER], blurry face[, plus the anatomy errors to avoid]
```

## Headlines
- Give **3 options**, each 2–4 words on 2–3 lines, written as `Line / Line / Red`. The red last word is the payoff.
- Tie them to the video's hook (the twist, the number, "you"). Write new ones; never reuse the reference's or another channel's headline.

## Tips line (always add)
- If the tool takes an image reference (ChatGPT, Midjourney `--sref`, Ideogram), attach `reference.jpg` as a style reference only.
- If the AI garbles the text, make the picture without the headline and add it in Canva (Anton, title case, stacked, last word red).

## Output
Show the prompt and the other headlines, each in its own code block, then the tips. In an Abyss Studio project, replace section `## 1. Thumbnail prompt` of `out/upload_kit.md` and of its copy in the video's delivery folder.

## Checks
- [ ] The animal's anatomy is true (no invented teeth, horns or limbs); the traits come from the research.
- [ ] Only teal/cyan, black, white, the flashlight's white and the red word.
- [ ] Headline is original, 2–4 words, last word red.
- [ ] "You" matches the video's own character and world.
