---
name: sardar-glass
description: "Sardar Glass is the user's personal video editing style: KZ Unbounded text, subtitles in frosted glass capsules (one line, at most 2 words, left-anchored in the lower third), all other text plain without a capsule, a big accent word with a small caption for the hook, a gold Playfair Display italic accent word with glow, the user's footage is never colour graded or re-cut, mixed tempo, hard cuts only, hit and riser sounds, no outro. Use it whenever the user names it: Sardar Glass, Сардар Глас, сардар гласс, \"менің стилім\", \"өз стилімде\", \"в моём стиле\", or asks for an edit, subtitles, titles, a reel or motion graphics in their own style."
---

# Sardar Glass

The user's personal editing style. The user shoots video on camera and phone, mostly 9:16 Reels and TikTok. Speak with the user in Kazakh unless they write in another language.

Files:
- `fonts/`: KZ Unbounded (ExtraLight 200, Regular 400, Black 900) and the accent font Playfair Display Bold Italic. Both have all the Kazakh letters.
- `assets/glass.css`: ready-made subtitle capsule, plain titles, sizes, position and animation for 1080x1920.
- `assets/reference-subtitle.jpg`: the user's own example of the capsule look. Match it.
- `assets/preview-s5.jpg`: a 1080x1920 sample frame of the plain S5 hook.
- `assets/preview-accent-hook.jpg`, `assets/preview-accent-sub.jpg`: the gold accent word in the hook and inside a subtitle.

## Rules

Apply every rule below unless the user changes one for a given video.

### Text: glass for subtitles only
- **Font**: KZ Unbounded only. Black 900 for the main word, Regular 400 (or ExtraLight 200) for the caption.
- **Only the subtitles sit in a glass capsule**: a frosted, blurred background (backdrop blur), a warm grey semi-transparent gradient, rounded corners of about 0.75em, white text, no stroke and no text shadow. Values are in `assets/glass.css` (`.sg-cap`, `.sg-sub`).
- **All other text is plain, with no capsule and no glass**: the S5 hook, infographic numbers and labels, lists, quotes, locations and the accent font. It is white KZ Unbounded set straight on the picture, with only a soft shadow for legibility (`0 2px 16px rgba(0,0,0,.28)`, class `.sg-plain`). The accent font keeps its own colour and glow.
- **One line, always.** No text, capsule or plain, wraps onto a second line.
- **At most 2 words at a time.** Split a longer phrase into several subtitles shown one after another, following the speech:
  «28 декабря пройдёт концерт» → [28 декабря] → [пройдёт концерт].
- **Layout S5 (hook)**: the key word, number or date big and plain (Black, about 150px at 1080 wide), and under it a plain caption (Regular, about 48px), 2 words at most. No capsule. Speech subtitles are a single glass capsule each (Black, about 44px), anchored to the left margin.
- **Position P2**: lower third. The centre of the group is at about 66–72% of the frame height, with at least 80px side margins. Keep clear of the bottom 300px used by the Reels and TikTok interface.
- **Animation A2**: subtitles and plain text rise from below. They move 40px up and fade in over 300ms (ease-out). A caption under a big word follows 80ms later. Everything leaves with a 200ms fade.
- **Accent font: Playfair Display Bold Italic** (`fonts/PlayfairDisplay-BoldItalic.ttf`, full Kazakh support), class `.sg-accent`.
  - Colour: gold **#ffc94d**, with a glow of the same gold (`text-shadow: 0 0 .12em #ffc94d, 0 0 .45em rgba(255,201,77,.6)`). The letters are a touch lighter than the glow.
  - About 1.2× the size of the text around it.
  - **One key word at a time**: the emotional or main word of the phrase, never a whole phrase. Numbers, dates and prices stay in KZ Unbounded Black.
  - Use it sparingly: in the hook caption, and in a subtitle only on the word the speaker stresses, a few times per video. Inside a subtitle it sits in the same glass capsule; everywhere else it is plain like all other text.
  - CapCut/Premiere: Playfair Display Bold Italic, colour #FFC94D, glow or outer shadow in the same colour, blur about 20–30%.

### Picture: never colour the user's footage
- **Never colour grade the files the user sends.** No LUT, no colour correction, no white balance, exposure, contrast or saturation change, no filter, on any clip. The user's colour is final. This holds even when a shot looks too warm or too dark: at most mention it in one line, and change nothing.
- **No frame effects**: no grain, vignette, letterbox bars, frames or date stamps.
- **The user usually sends clips already cut and in order.** Keep their order and their in and out points. Do not re-cut, re-order or crop them unless the user asks. The work is to add capsules, graphics and sound on top.
- Only what this style adds (subtitle capsules, text, infographics) is drawn over the footage. The footage itself stays untouched; the one exception is the blur behind an I3 full-screen infographic.

### Editing
- **Tempo R4, mixed** (applies only when the user asks me to cut; their own cut stays as delivered):
  - First ~20%: calm shots of 2–4 seconds.
  - Middle: fast, 0.4–1 second per shot, cut on the beat.
  - Last ~20%: slows down again to 2–3.5 seconds, and the final shot holds.
- **Transitions**: hard cuts only. No zoom, whip, flash or slide.
- **Hook**: the first second shows the strongest shot, with the S5 big plain word on it (the date, the number or the key word).

### Sound
- **Hit/impact** on the key cuts, on the music drop, and when the big S5 word appears.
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
- The hook uses the plain S5 layout, not a capsule.
- Sample frame: `assets/preview-sub-left.jpg`.

### Punch-in: Z2
- On a key phrase, the shot scales to 115–120% with a hard step, centred on the face, and drops back at the next cut.
- This is a scale only. It is not a transition, and it changes neither the colour nor the user's cut.
- Never punch in during an infographic.

### Infographics: always I3, full screen
- When an infographic appears, the speaker's shot behind it is blurred, and the infographic sits in the middle of the frame as plain text and shapes. There is no glass panel or capsule behind it.
- Blur only: no darkening or colour change (see the colour rule).
- The infographic stays 3–5 seconds, then the frame returns to the sharp speaker.
- Speech subtitles pause while the infographic is on screen.
- Infographics appear only where the speech means something (F3): never on a timer, never as decoration.

### Which infographic, when

| The speaker says | Infographic |
|---|---|
| A number, price or quantity | **N1 counter**: a big number that counts up to its value, a 2-word caption under it |
| A list ("first… second…") | **N2 list**: one plain line per item, each appearing with its word |
| Several values to compare | **N4 bar chart**: labelled bars that grow in turn |
| A percentage, a share, progress | **N5 progress bar**: a bar that fills to the value, the % big and plain |
| A quote, a review | **N6 quote**: the quote set in KZ Unbounded Regular, the author smaller under it |
| A place or an address | **N8 location**: the name big, the address smaller under it |

Not used: before/after comparison, step timelines, and a name card for the speaker. Use them only if the user asks.

### B-roll: B1
- Short inserts of 1–2 seconds, cut in on the words they illustrate, from clips the user provides.
- Subtitles carry on over the B-roll. B-roll clips are not colour graded either.
- If no B-roll is provided, do not invent any. Say where an insert would help.

### Sound
- A **hit** each time an infographic appears.
- A **riser** before the biggest number or the key moment.

## When the user invokes the style

1. **Gather the brief.** Ask what the video is, its length, the music or beat, the voice or text, and the footage. If footage or text is attached, work from it and skip the questions it already answers. Footage arrives already cut, ordered and coloured: keep it as it is.
2. **Edit plan.** A timeline table with:
   - timecode;
   - the shot;
   - shot length: the user's own cut when the clips arrive cut; R4 only when the user asks me to cut;
   - the subtitle and title text, split to 2 words at most;
   - the sound cue, hit or riser.
3. **Subtitles.** Give the full list of subtitles in order. Mark the S5 hook words, and keep every one to one line of 2 words at most.
4. **Graphics or rendering.** When titles or motion are wanted, build the page with `assets/glass.css` and these fonts. Where the `deni-motion` skill is available, use its pipeline (HyperFrames to MP4) and apply this style's rules to it. Then check the frames: only subtitles have a capsule, nothing wraps, none has more than 2 words, subtitles sit in the lower third, no text covers a face, and nothing sits in the interface zones.
5. **Manual editing.** If the user edits by hand (CapCut, Premiere, DaVinci), give the settings:
   - Font: KZ Unbounded Black.
   - Subtitle background: warm grey of about #6E655D at about 45% opacity, corner rounding at maximum. Subtitles only.
   - Animation: rise from below over 0.3s.
   - Colour: leave the clips' colour exactly as delivered. Add no filter or adjustment layer.
   - Position: lower third.

   CapCut's text background has no blur. For the real glass look, render the subtitle capsules from step 4 as a transparent overlay. Other text in CapCut: no background, white, a light shadow.

## Changing the style
When the user changes a rule ("бұдан былай...", "енді ... болсын"), edit this file, tell the user exactly what changed, and offer to commit it.
