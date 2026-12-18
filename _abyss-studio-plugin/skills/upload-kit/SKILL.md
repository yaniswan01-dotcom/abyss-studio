---
name: upload-kit
description: This skill should be used when the user wants the YouTube upload package for a finished Abyss Studio video, e.g. "make the upload kit", "write the description and tags", "thumbnail prompt", "pinned comment", "package the video for YouTube", or at the end of the new-video flow. It writes one file with a thumbnail image prompt in the dark teal "creature in the dark" style (stacked headline, red last word, flashlight silhouette), 3 headline options, the description with chapters and sources, tags, and a pinned comment. Text only; it never generates or uploads anything.
---

# Upload kit: thumbnail prompt + description + tags + pinned comment

Read the project first: `flow.json` (title, animal, angle, CTA, facts with sources), `story/bible.md` (chapters), `timeline/sentences.json` (exact chapter times) and `input/footage/credits.txt` if it exists. Never invent facts: every number in the description must be in the script.

Save to `projects/<slug>/out/upload_kit.md` and copy it into the video's own delivery folder (`<main folder>/<Title>/<Title> - upload kit.md`, see the new-video flow, Stage 7), next to the MP4. Show the whole kit in the reply, with each part in its own code block so it can be copied.

## 1. Thumbnail prompt (the "creature in the dark" look)
Follow the `thumbnail-prompt` skill of this plugin (its `reference.jpg` is the style reference): dark teal night grade, the animal coming out of the darkness with glowing eyes, the video's "you" as a silhouette on the right edge with a flashlight, a huge stacked headline on the left with the last word in red (#E3262B), 3 headline options, a negative prompt and the tips line. The old black-and-white engraving style is retired.

## 2. Title options
The approved title first, then 2 alternatives under 60 characters (same premise, different format), so the user can A/B test.

## 3. Description
1. **Hook (2 lines):** the premise as a question + the most surprising true number.
2. **What you'll learn (3–4 bullets)** in plain words.
3. **Chapters:** `0:00 …` first, then one per chapter from the bible, times from `timeline/sentences.json` (round down to the second, each ≥ 10 s apart, 6–14 chapters).
4. **Sources:** the links from `flow.json` facts, one per line, with a short label.
5. **Footage credits** (if any): "Stock footage: Pexels (pexels.com)" + the creators from `credits.txt`.
6. **Ending line** that repeats the CTA question, then 3 hashtags (#animal #ocean/world #shorts-free topic).
Under 5,000 characters; no fake claims, no "link in bio" unless the user has one.

## 4. Tags
15–25 tags, comma-separated, under 480 characters total: the animal (common + scientific name), the title phrase, the format ("what if", "why you'd never survive"), the habitat, 3–5 key facts as phrases ("mantis shrimp punch"), and broad ones ("animal facts", "ocean documentary", "animated explainer").

## 5. Pinned comment
2–4 short lines in the channel voice: the CTA question from the script (word for word if the user wrote their own CTA), the next-animal vote with 3–4 suggested animals, and one fun fact that wasn't in the video's on-screen boards (only if sourced). No links unless the user gives them.

## Checks
- [ ] Every number matches the script and has a source in the description.
- [ ] Chapters start at 0:00, ascend, ≥ 10 s apart.
- [ ] Tags under 480 characters.
- [ ] Thumbnail prompt passes the thumbnail-prompt checks (true anatomy, teal grade, original headline, last word red).
