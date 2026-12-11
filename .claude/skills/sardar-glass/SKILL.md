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
- **Layout S5**: the key word, number or date in a big capsule (Black, about 150px at 1080 wide), and under it a small capsule with the caption (Regular, about 48px), 2 words at most. When there is no key word to lift, the plain speech subtitle is a single capsule (Black, about 62px).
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

## When the user invokes the style

1. **Gather the brief.** Ask what the video is, its length, the music or beat, the voice or text, and the footage. If footage or text is attached, work from it and skip the questions it already answers. Footage arrives already cut, ordered and coloured: keep it as it is.
2. **Edit plan.** A timeline table with:
   - timecode;
   - the shot;
   - shot length: the user's own cut when the clips arrive cut; R4 only when the user asks me to cut;
   - the capsule text, split to 2 words at most;
   - the sound cue, hit or riser.
3. **Subtitles.** Give the full list of capsules in order. Mark the big S5 capsules, and keep every one to one line of 2 words at most.
4. **Graphics or rendering.** When titles or motion are wanted, build the page with `assets/glass.css` and these fonts. Where the `deni-motion` skill is available, use its pipeline (HyperFrames to MP4) and apply this style's rules to it. Then check the frames: no capsule wraps, none has more than 2 words, and all sit in the lower third.
5. **Manual editing.** If the user edits by hand (CapCut, Premiere, DaVinci), give the settings:
   - Font: KZ Unbounded Black.
   - Text background: warm grey of about #6E655D at about 45% opacity, corner rounding at maximum.
   - Animation: rise from below over 0.3s.
   - Colour: leave the clips' colour exactly as delivered. Add no filter or adjustment layer.
   - Position: lower third.

   CapCut's text background has no blur. For the real glass look, render the capsules from step 4 as a transparent overlay.

## Changing the style
When the user changes a rule ("бұдан былай...", "енді ... болсын"), edit this file, tell the user exactly what changed, and offer to commit it.
