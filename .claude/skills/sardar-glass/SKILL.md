---
name: sardar-glass
description: "Sardar Glass is the user's personal video editing style: KZ Unbounded text in frosted glass capsules, one line with at most 2 words per capsule, a big accent capsule with a small caption under it in the lower third, the user's footage is never colour graded or re-cut, mixed tempo, hard cuts only, hit and riser sounds, no outro. Use it whenever the user names it: Sardar Glass, Сардар Глас, сардар гласс, \"менің стилім\", \"өз стилімде\", \"в моём стиле\", or asks for an edit, subtitles, titles, a reel or motion graphics in their own style."
---

# Sardar Glass

The user's personal editing style. The user shoots video on camera and phone, mostly 9:16 Reels and TikTok. Speak with the user in Kazakh unless they write in another language.

Files:
- `fonts/`: KZ Unbounded, ExtraLight 200, Regular 400, Black 900. It has all the Kazakh letters.
- `assets/glass.css`: ready-made capsule, sizes, position and animation for 1080x1920.
- `assets/reference-subtitle.jpg`: the user's own example of the capsule look. Match it.
- `assets/preview-s5.jpg`: a 1080x1920 sample frame of the S5 layout built from `glass.css`.

## Rules

Apply every rule below unless the user changes one for a given video.

### Text: glass capsule
- **Font**: KZ Unbounded only. Black 900 for the main word, Regular 400 (or ExtraLight 200) for the caption.
- **Every text** sits in a glass capsule: a frosted, blurred background (backdrop blur), a warm grey semi-transparent gradient, rounded corners of about 0.75em, white text, no stroke and no text shadow. Values are in `assets/glass.css`.
- **One line, always.** A capsule never wraps onto a second line.
- **At most 2 words in a capsule.** Split a longer phrase into several capsules shown one after another, following the speech:
  «28 декабря пройдёт концерт» → [28 декабря] → [пройдёт концерт].
- **Layout S5**: the key word, number or date in a big capsule (Black, about 150px at 1080 wide), and under it a small capsule with the caption (Regular, about 48px), 2 words at most. When there is no key word to lift, the plain speech subtitle is a single capsule (Black, about 44px), anchored to the left margin.
- **Position P2**: lower third. The centre of the group is at about 66–72% of the frame height, with at least 80px side margins. Keep clear of the bottom 300px used by the Reels and TikTok interface.
- **Animation A2**: the capsule rises from below. It moves 40px up and fades in over 300ms (ease-out). The small capsule follows 80ms later. It leaves with a 200ms fade.
- **Accent font**: the user will provide it, with its own colour and glow. Until then, do not invent one. Use KZ Unbounded only, and leave the `.sg-accent` slot empty. When it arrives, add it to `fonts/` and fill in this section.

### Picture: never colour the user's footage
- **Never colour grade the files the user sends.** No LUT, no colour correction, no white balance, exposure, contrast or saturation change, no filter, on any clip. The user's colour is final. This holds even when a shot looks too warm or too dark: at most mention it in one line, and change nothing.
- **No frame effects**: no grain, vignette, letterbox bars, frames or date stamps.
- **The user usually sends clips already cut and in order.** Keep their order and their in and out points. Do not re-cut, re-order or crop them unless the user asks. The work is to add capsules, graphics and sound on top.
- Only what this style adds (capsules, panels, infographics) is drawn over the footage. The footage itself stays untouched; the one exception is the blur behind an I3-style full-screen panel, and only when that layout is chosen.

### Editing
- **Tempo R4, mixed** (applies only when the user asks me to cut; their own cut stays as delivered):
  - First ~20%: calm shots of 2–4 seconds.
  - Middle: fast, 0.4–1 second per shot, cut on the beat.
  - Last ~20%: slows down again to 2–3.5 seconds, and the final shot holds.
- **Transitions**: hard cuts only. No zoom, whip, flash or slide.
- **Hook**: the first second shows the strongest shot, with the S5 big capsule on it (the date, the number or the key word).

### Sound
- **Hit/impact** on the key cuts, on the music drop, and when the big S5 capsule appears.
- **Riser**: 1–2 seconds before the climax, ending exactly on the hit.
- Music leads. The hit and riser sit under it and do not drown out the voice.

### Ending
- **No outro, no logo, no signature.** The video ends on its last shot.

## Talking-head (speaker) videos

Apply these on top of the rules above whenever the video is a person talking to camera.

### Frame zones (9:16)
- **Face**: never put text over it. The speaker's eyes sit at about 40% of the height.
- **Subtitles**: lower third (P2).
- **Keep empty**: the bottom 15% and the right-hand column of buttons (about the right 13%, 44–82% of the height). The TikTok and Reels interface covers them.

### Subtitles: K1, full
- The whole speech is subtitled, 2 words per capsule, one line, following the voice.
- **Small, on the left, not centred.** The speech capsule (`.sg-sub`, Black, about 44px at 1080 wide) sits on the left margin, 80px from the edge, at about 68% of the height, inside the `.sg-subs` block. It never reaches the right-hand interface column.
- **Fixed left anchor.** Every capsule starts at exactly the same left edge, throughout the video. Only its right end moves with the length of the words; the start never jumps or re-centres.
- **Animation stays A2**: each capsule rises from below. It does not slide in from the left.
- Keep the S5 big capsule for the hook.
- Sample frame: `assets/preview-sub-left.jpg`.

### Punch-in: Z2
- On a key phrase, the shot scales to 115–120% with a hard step, centred on the face, and drops back at the next cut.
- This is a scale only. It is not a transition, and it changes neither the colour nor the user's cut.
- Never punch in during an infographic.

### Infographics: two tiers

Every infographic is either **major** or **minor**. Decide by weight: is this the point of the video, or a supporting detail?

| | Major | Minor |
|---|---|---|
| What | The video's main fact: the headline number, the result, a decisive percentage, a quote | Supporting details: address, time, price, secondary numbers, a list item, a small trend |
| Where | I3 full-screen glass panel, speaker blurred behind it | A small capsule directly under the subtitle, on the same left anchor |
| How often | Rarely: 1–3 per video, at least 10–15 seconds apart, spread through it | Where the speech gives one, but never several in a row |
| Duration | 3–5 seconds, then back to the sharp speaker | 2–3 seconds, leaves together with its subtitle |
| Subtitles | Pause while the panel is on screen | Keep running; the minor capsule rides under them |
| Sound | Hit; a riser may lead into the biggest one | None |

When unsure, make it minor. Major panels lose their punch if they come often.

#### Major: I3 full-screen panel
- The speaker's shot behind it is blurred. Blur only: no darkening or colour change (see the colour rule).
- A glass panel sits in the middle of the frame. Never punch in during a panel.

| The speaker says (main fact) | Major infographic |
|---|---|
| The headline number | **N1 counter**: a big number counting up to its value, a 2-word caption under it |
| Several values to compare | **N4 bar chart**: labelled bars that grow in turn |
| A decisive percentage | **N5 progress**: the % big, a bar filling to it |
| A quote, a review | **N6 quote panel**: KZ Unbounded Regular, the author in a small capsule |
| The full list, when the list is the point | **N2 list** in the panel, items appearing with their words |

#### Minor: under the subtitle
- A single small glass capsule (`.sg-mini`) directly under the speech capsule, 12px below it, on the same left anchor (80px).
- One level smaller than the subtitle: KZ Unbounded Regular about 32px at 1080 wide, the number or value in Black.
- It rises from below 0.25s after its subtitle, and leaves with it.
- One line, short: a value and at most 2–3 words of label.
- It must stay above the bottom 15% interface zone.

| The speaker mentions (detail) | Minor capsule |
|---|---|
| A secondary number | **500+** адам |
| A percentage, progress | дайындық ▬▬▬ **80%** (a small bar inside the capsule) |
| A place or time (N8) | Алматы · 19:00 |
| A price | **5 000 ₸**-ден |
| One item of a list | **2/3** · Шоу |
| A small trend | four tiny bars **+40%** |

Not used: before/after comparison, step timelines, a name card for the speaker. Use them only if the user asks.

Sample page of both tiers: https://claude.ai/artifact/772mMrr4ZZwLhqqL1CFN8G

### B-roll: B1
- Short inserts of 1–2 seconds, cut in on the words they illustrate, from clips the user provides.
- Subtitles carry on over the B-roll. B-roll clips are not colour graded either.
- If no B-roll is provided, do not invent any. Say where an insert would help.

### Sound
- A **hit** each time a major panel appears. Minor capsules make no sound.
- A **riser** before the biggest number or the key moment.

## When the user invokes the style

1. **Gather the brief.** Ask what the video is, its length, the music or beat, the voice or text, and the footage. If footage or text is attached, work from it and skip the questions it already answers. Footage arrives already cut, ordered and coloured: keep it as it is.
2. **Edit plan.** A timeline table with:
   - timecode;
   - the shot;
   - shot length: the user's own cut when the clips arrive cut; R4 only when the user asks me to cut;
   - the capsule text, split to 2 words at most;
   - the sound cue, hit or riser.
3. **Subtitles.** Give the full list of capsules in order. Mark the big S5 capsules, and keep every one to one line of 2 words at most.
4. **Graphics or rendering.** When titles or motion are wanted, build the page with `assets/glass.css` and these fonts. Where the `deni-motion` skill is available, use its pipeline (HyperFrames to MP4) and apply this style's rules to it. Then check the frames: no capsule wraps, none has more than 2 words, subtitles sit in the lower third, no text covers a face, and nothing sits in the interface zones.
5. **Manual editing.** If the user edits by hand (CapCut, Premiere, DaVinci), give the settings:
   - Font: KZ Unbounded Black.
   - Text background: warm grey of about #6E655D at about 45% opacity, corner rounding at maximum.
   - Animation: rise from below over 0.3s.
   - Colour: leave the clips' colour exactly as delivered. Add no filter or adjustment layer.
   - Position: lower third.

   CapCut's text background has no blur. For the real glass look, render the capsules from step 4 as a transparent overlay.

## Changing the style
When the user changes a rule ("бұдан былай...", "енді ... болсын"), edit this file, tell the user exactly what changed, and offer to commit it.
