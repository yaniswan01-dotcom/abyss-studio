---
name: write-creature-script
description: "This skill should be used when the user wants a full narrated script for a \"What If\" animal/insect video or a \"why you'd never want to meet / survive X\" creature or nature explainer in the Abyss Studio format, e.g. \"what if lions were 100x faster\", \"write a script about the sperm whale\", \"script for why you can't survive a hippo\", \"make a 10-minute script about the Greenland shark\", \"write the narration first\", or \"give me the full script with hook and CTA\". It writes the complete script in the 14-beat structure (an original cold open with a planted callback, misdirection, escalating sections, survival-options test, twist, human-impact turn, wonder, closing callback, the channel CTA), fact-checked, original in wording, in the user's own words, ready to record.\n"
metadata:
  version: "0.2.0"
  author: Abyss Studio
---

# Write a creature explainer script (full delivery)

Output is ONE complete, ready-to-record narration script: every line written out, nothing summarised, no "[insert fact]"
placeholders. The structure below was broken down from a high-performing reference script (a ~1,900-word,
~12.5-minute sperm-whale episode). **Copy the structure, never the wording.** Every sentence is new and about the
user's creature; never mention the reference channel by name. The beats are an invisible skeleton: the script must read
as a natural story, not a filled-in template (see **Originality rules**).

## Intake (ask once, skip what is given)
- **Creature / topic** (required). If the title starts with "What If…", use **What If mode** (below).
- **Length:** short (≈60–90 s, ~200 words), mid (≈5 min, ~750 words), long (≈9–12 min, 1,500–1,800 words; default).
- **Opening line:** if the user gives their own opening, use it word for word (fix only obvious typos).
- **CTA type** (see the CTA section): channel CTA (default) / comment + vote + subscribe / channel sign-off / short and simple / own CTA (used word for word). When run from `new-video`, take it from `flow.json` and don't ask.
- **Next video** to point to (optional).

## Research first (facts are the spine)
Search reliable sources (encyclopaedias, university/government/zoo/aquarium pages, peer-reviewed news) for: size and
weight, body plan oddities, diet and how it hunts, records (fastest / loudest / largest), senses, intelligence or
social life, any documented incidents with humans (with dates), myths that turned out false, threats from humans
(numbers, years), and its role in the ecosystem. Note conflicting numbers and use cautious wording ("around",
"up to", "one estimate"). Keep a short source list to give the user after the script (not read aloud).

## Opening (beat 1): original openers only
**Banned opening phrases:** "Picture this", "Imagine this", "Imagine you're", "That's the rule". Rotate opener types so
consecutive videos never start the same way (check the last script in `projects/*/script_marked.md` or ask).

| Opener | Example |
|---|---|
| **Live scene** (default) | "Right now, somewhere on a quiet river in [place], a group of people is floating past a [creature] without knowing it's there." |
| **Clock time** | "It's six in the morning on the Amazon, and the river is perfectly flat." |
| **Number hook** | "Every year, around [number] people walk past a [creature] without ever noticing it." |
| **Everyday moment** | "You've probably killed one of these with a slipper." |
| **User's own line** | Used word for word. |

The comforting "false rule" is still planted in the opening, but stated in plain story words ("Nobody is scared,
because everyone knows one thing about [creature]: [the comforting belief]."), never as a tagline.

## The 14-beat structure (with share of total length)
| # | Beat | Share | What it does |
|---|---|---|---|
| 1 | **Cold open: the false belief** | 4% | An original opener (above), a calm real scene, then the comforting belief everyone holds |
| 2 | **The disruption + plant** | 3% | One sense breaks the calm; name the creature; a menace line. **Plant a detail you will pay off later.** In What If mode, end on the What If question itself |
| 3 | **Misdirection + thesis** | 5% | What people usually fear instead, concede it, then why this creature would be worse + **3 superlative teasers** + the thesis line |
| 4 | **Size** | 7% | Numbers + two everyday comparisons; walk through the weirdest body part; contrast with a familiar animal; end on a 2–4-word punch |
| 5 | **Diet** | 8% | What it eats and why that's scary; physical **evidence** (scars, remains, a relative that already does it); one joke built on the evidence |
| 6 | **Ability 1 (extreme record)** | 6% | A record stat vs **you** ("you'd struggle to…"); escalate; end on a question that opens the next ability |
| 7 | **Ability 2 + payoff** | 9% | Explain the mechanism with one simple metaphor; superlative + number; **pay off the plant from beat 2**; handle one myth honestly ("never been proven, but…") |
| 8 | **Escalation: the worst part** | 8% | Intelligence/social life; one recent study (year, place, number); a short re-run of the scene; a self-aware aside |
| 9 | **History: has it ever…?** | 9% | Ask, answer "Yes." Tell the documented incident(s) with dates and outcome; end with a line that is fair to the animal |
| 10 | **The survival test** | 10% | **Four options** (run / hide / freeze / fight), each knocked down with a fact + a punchline; then the **honest verdict** |
| 11 | **The twist** | 7% | The real animal almost never harms people; calm/curious behaviour; one strange everyday behaviour |
| 12 | **The real danger flips** | 9% | Humans are the threat: historical numbers, peak years, protection, today's threats; a callback joke to another video of the channel |
| 13 | **Wonder: why it matters** | 6% | Its hidden role in the ecosystem, one study number, a reframing image |
| 14 | **Closing callback** | 4% | Return to the opening scene and belief, then the final image of the creature out there; a light last line |
| — | **CTA** (see below) | 5% | |

Beats 8 and 9 (and 5 and 6) may swap order between videos so the template isn't identical every time.
For **short** scripts keep beats 1–3, 4 (one stat), 10 (two options), 11, 14 and a one-line CTA. For **mid** scripts drop beat 12 to one paragraph and merge 6+7.

## What If mode (titles that start with "What If…")
- Beat 2 ends with the question itself: "What if [creature] were [twist]?" (or the user's own wording).
- Beat 3 sets up why the changed creature would be worse than the animals people already fear.
- Beats 4–10 describe the **changed** creature, always starting from a real fact ("Today it eats 30 kg of leaves a day. As a carnivore…"). Clearly speculative numbers are framed as estimates ("somewhere in that range").
- Beats 11–14 return to the **real** animal (the twist, the human threat, why it matters, the callback).
- Title options use the "What If…" pattern.

## Voice and devices (apply throughout)
- **Second person** in the open, the survival test and the close ("you'd struggle…"), unless the user asks for no "you".
- **Numbers always get an everyday comparison** (bus, grown men, a doorway, your thumb, a swimming pool).
- **Bridges between sections are original and rotated.** Retired (never use): "Which raises the obvious question", "I know the question we're all thinking", "in a different category", "genuinely unsettling", "walking into its kitchen", "Read that again", "Hold that thought". Examples to rotate (no bridge used in two videos in a row): "So what's on the menu?", "Here's where it gets worse.", "Now for the part nobody likes.", "Let's say you're unlucky enough to meet one.", "So who's actually in danger here?", "And it doesn't stop there."
- **Rule of three** for teasers and lists; **short punch sentence after a long one**.
- **A joke every ~60–90 seconds**: deadpan understatement, an everyday-life comparison, or a self-aware aside. Never mock real victims.
- **At least one personal reaction** in the narrator's own voice ("Honestly, this is the part that keeps me up.").
- **Honesty markers**: "that's never been properly measured", "to be fair to the [creature]", "one widely cited estimate". Never invent facts or quotes.
- **One plant → payoff** (beat 2 → beat 7) and **one belief → callback** (beat 1 → beat 14).
- Spoken style: contractions, plain words, sentences under ~25 words, numbers written the way they're said ("around 16 metres", "two kilometres").

## CTA — five types, the user chooses
| Type | What it is |
|---|---|
| **Channel CTA** (default once set) | The user's own standard channel line, word for word, with only the creature-specific part swapped |
| **Comment + vote + subscribe** | Three short lines: a comment question tied to the episode, a next-creature vote, subscribe + end screen (≤ 45 words) |
| **Channel sign-off** | One line of comment hook, then the user's channel name + tagline as the last words |
| **Short and simple** | One line: *"Subscribe for more creatures like this, and the next one's right here."* |
| **Own CTA** | The user's text, word for word (fix only obvious typos, and ask before changing anything else) |

Channel CTA: the first time, ask the user for their standard channel line (or offer to polish one they type) and save it
in `flow.json` (`cta_text`) and memory, so every later script ends with it word for word. If the line names creatures,
mark the one to swap as `[creature]` and fill it with this video's creature (with "a/an"); never repeat a creature
already in the line.
Never use another channel's name. Never promise a schedule the user hasn't stated.

## Full script delivery (what to hand back)
1. **Title options** (3, ≤ 60 characters; "What If…" in What If mode, otherwise "Why You'd Never…" / "Why You Can't…").
2. **The full script**, every word, split by the beat headings as bracketed markers (e.g. `[1 · COLD OPEN]`) so it is easy to record and to cut shots against. Markers are not read aloud.
3. **Stats**: word count and estimated runtime (150 wpm by default; once the user has recorded a voiceover, use their measured pace from `timeline/words.json`).
4. **On-screen facts list**: every number/name said, in order (feeds the size boards, bar charts, stamps and era titles of `make-video`).
5. **Sources** (links) and any number that sources disagree on.
Save it as `projects/<slug>/input/script.txt` (markers removed) and `script_marked.md` (with markers) when a project exists; otherwise save next to the user's other scripts and say where.

## Hand-off to the video pipeline
After the user records the voiceover: `/plan-video` with `--script input/script.txt`. The beat markers map to the format: beat 1–2 → cold open (wide establishing shot / plant), beat 3 → era-style title, beat 4 → size board, beats 5–8 → creature shots + bar charts + sense trails, beat 9 → map pin / polaroid of the incident, beat 10 → four quick "option" shots, beat 11–13 → calm scene + big stat + infographic, beat 14 → callback to the opening shot, then the polaroid freeze.

## Quality check before handing over
- [ ] Every beat present (or intentionally dropped for short/mid) and in order (allowed swaps only).
- [ ] Plant (beat 2) is paid off (beat 7); opening belief is called back (beat 14).
- [ ] Every number is sourced and has a comparison; conflicting figures are hedged.
- [ ] At least one joke per section and one personal reaction; no joke at real victims' expense.
- [ ] None of the banned opening phrases or retired bridges appear; the opener type differs from the last video's.
- [ ] No sentence copied from any reference script; no other channel named.
- [ ] Word count matches the requested length (±10%).
