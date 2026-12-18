---
name: animal-title-generator
description: "This skill should be used when the user wants video title ideas about animals: their capabilities, danger, size, senses, records or survival odds, e.g. \"give me animal title ideas\", \"generate titles for an ocean animal video\", \"titles about dangerous land animals\", \"what should my next creature video be\", \"title generator\", or \"What If / Why / How titles about sharks\". It runs a habitat-first intake (ocean, land, sky, underground, freshwater, polar, desert, prehistoric, insects, mythical), then generates numbered title lists by angle in the chosen formats (What If / What / Why / How / The Reason Why), checks the picked title for uniqueness, and hands off to write-creature-script and the video pipeline.\n"
metadata:
  version: "0.1.0"
  author: Abyss Studio
---

# Animal title generator: habitat → intake → titles → uniqueness check → hand-off

Titles for animal explainer videos in the Abyss Studio format: the animal's **capabilities, danger, size, senses and records**, told against "you". The user decides the focus; Claude does the research and writing. Ask as little as possible: **habitat (one message), one intake round, then the title pick.** Everything else uses defaults stated in one line.

## 0. Defaults (never ask unless the user brings it up)
- **Audience:** Tier-1 viewers (US, UK, Canada, Australia), ages 13–45. Simple spoken American English. US units first, metric in brackets only when it helps.
- **Viewpoint:** the viewer is "you" (the diver / explorer in the videos). Titles are about the animal *and* you: meeting it, surviving it, out-running it, having its power.
- **Truth rule:** titles may be hypothetical ("What If…") but never state a false fact. "Why You'd Never Survive a Sperm Whale" is fine as a framing; "Orcas Kill 100 People a Year" is not. If a claim in a title can't be verified, reword it or drop it.
- **Length:** under 60 characters; understood in under 3 seconds.

## 1. Habitat (first message; skip if the user already named an animal or habitat)
AskUserQuestion fits only 4 options, so send the habitats as a numbered list in one short message:

1. Ocean & deep sea
2. Land: forests, jungles & savanna
3. Sky: birds, bats & flying insects
4. Underground: burrowers & caves
5. Rivers, lakes & swamps
6. Polar & ice
7. Desert
8. Prehistoric & extinct
9. Insects & tiny creatures
10. Mythical & folklore creatures (kraken, thunderbird, …)

End with one line: "Reply with a number (or two), or type your own (e.g. a specific animal)." Do nothing else in this message.

## 2. Intake (ONE AskUserQuestion call, max 4 questions)
1. **Animals (multiSelect):** the 4 suggested animals for the chosen habitat from the table below; the user can type others in Other. If two habitats were chosen, take the 2 strongest from each.
2. **Angle (multiSelect):** these become the title categories:
   - *Danger & survival* (could you survive it / escape it?)
   - *Capabilities & superpowers* (speed, strength, senses, venom, armour)
   - *Size, records & scale* (giant versions, "the size of a school bus", world records)
   - *Weird biology & behaviour* (strange bodies, hunting tricks, intelligence, the twist that it's harmless)
3. **Title format (multiSelect):** *Mix all five (Recommended)* / *What If* / *Why or The Reason Why* / *What or How*. (The five formats are What If, What, Why, How and The Reason Why; "Mix all five" spreads them evenly.)
4. **How many:** *10 per angle (Recommended)* / *5 per angle* / *20 per angle*.
No second round; fill any gap with the defaults and state them in one line.

| Habitat | Suggested animals | Video world (Abyss Studio) |
|---|---|---|
| Ocean & deep sea | Orca / Sperm whale / Great white shark / Colossal squid | ocean sets, the deep |
| Land | Hippo / Tiger / Komodo dragon / Gorilla | jungle, savanna |
| Sky | Golden eagle / Peregrine falcon / Cassowary-sized prehistoric birds / Vampire bat | sky, city, mountains |
| Underground | Naked mole-rat / Giant earthworm / Antlion / Cave olm | cave, desert pit cross-sections |
| Rivers, lakes & swamps | Saltwater crocodile / Electric eel / Piranha / Hippo | jungle river, underwater |
| Polar & ice | Polar bear / Leopard seal / Greenland shark / Walrus | snow peaks, arctic style, ice ceiling |
| Desert | Deathstalker scorpion / Camel / Sand cat / Thorny devil | desert |
| Prehistoric & extinct | Megalodon / Mosasaur / T. rex / Dunkleosteus | prehistoric style, era titles |
| Insects & tiny creatures | Bullet ant / Bombardier beetle / Mantis shrimp / Tardigrade | any world, scaled up |
| Mythical & folklore | Kraken / Wendigo / Thunderbird / Bunyip | the creature's home world |

## 3. Title list
First research briefly (browser or web search) for each chosen animal: 3–5 standout, verifiable facts (size, speed, bite, senses, records, documented incidents, the "harmless twist"). Titles are built on those facts.

**Output titles only, grouped by angle.** One heading per chosen angle; the chosen count per angle, numbered continuously across all angles so the user can reply with one number. Spread the chosen animals and formats across each list. No descriptions under the titles. Mark the 3 strongest overall with ⭐. End with: "Reply with a number (or two to merge), ask for more in any angle, or paste your own title."

### Format patterns (use the chosen formats; vary them inside every list)
| Format | Patterns | Examples |
|---|---|---|
| **What If** | What If a [animal] Was the Size of a [object]? / What If You Had a [animal]'s [power]? / What If You Were Trapped With a [animal] for [time]? / What If [animal]s Hunted Humans? | What If an Antlion Was the Size of a School Bus? · What If You Had a Mantis Shrimp's Punch? |
| **What** | What Happens If You Fall Into a [animal]'s [place]? / What a [animal] Sees When It Looks at You / What It's Like Inside a [animal]'s [hunt] | What Happens If a Sperm Whale Scans You? |
| **Why** | Why You'd Never Survive a [animal] / Why You Can't Outrun a [animal] / Why Nothing Hunts the [animal] / Why You'd Never Want to Meet a [animal] | Why You Can't Survive Orcas · Why Nothing Hunts the Orca |
| **How** | How Long Would You Survive Against a [animal]? / How a [animal] Finds You in Total Darkness / How a [animal] Kills Something [N]x Its Size | How Long Would You Last Against a Hippo? |
| **The Reason Why** | The Reason Why [animal]s Never Attack Humans / The Reason Why the [animal] Has No Predators / The Reason Why You Should Never [action] Near a [animal] | The Reason Why Wild Orcas Don't Attack People |

### Angle recipes
- **Danger & survival:** you vs the animal; a time limit or a place ("trapped", "fall into", "out-swim"); one escape option implied.
- **Capabilities & superpowers:** one measurable power, ideally with a number or multiplier; "you" gaining it, or facing it.
- **Size, records & scale:** one clean absurd scale ("the size of a school bus", "10x bigger") or a superlative ("loudest", "deepest", "oldest").
- **Weird biology & behaviour:** the strangest true fact as the hook; the "harmless twist" titles live here.

### Mass-appeal test (every title)
- [ ] Understood in under 3 seconds by a Tier-1 viewer; the animal is one most people know or can picture.
- [ ] About **you** or your world, or a superlative that makes you ask "how?".
- [ ] One clean number, scale or power where possible.
- [ ] A built-in fear, fantasy or "wait, really?".
- [ ] Under 60 characters, no "Part 2", no clickbait that the video can't pay off, no false fact.
- [ ] Not already made in this workspace (`_dev/studio/projects/*`, `scripts/*`).

If the user asks for more, give another batch in that angle.

## 3b. Uniqueness check (every picked or pasted title)
Search YouTube in the browser for the same title and the same premise in other wording.
- **Only same-format videos count:** a title is blocked only by a video that is BOTH the same animal + premise AND the same style (cartoon / illustrated animal explainer with a diver or person for scale and infographic boards, like the reference ocean channel). Real footage, documentaries, compilations, Shorts reposts and talking heads don't block; mention the biggest one in one line.
- **Not taken** (no same-format video with ~100K+ views or a clear outlier): approve.
- **Taken:** bend one element and re-check: a different animal of the same habitat, a different angle (danger → harmless twist), a different scale or number, or a different format (Why → The Reason Why). Approve the clear one and name the video it bends (title, channel, views). If that is taken too, give 3–5 checked alternatives.
State the result in one or two lines.

## 4. Hand-off
After the title is approved, say so in one line and continue with **write-creature-script** (use the facts already gathered; the title's angle becomes the script's thesis line and its habitat sets the video worlds from the table above). After the voiceover, continue with **make-video** / **/plan-video**.
Save the approved title, its format, angle, habitat and the facts with links to `scripts/<slug>/title.md`.
