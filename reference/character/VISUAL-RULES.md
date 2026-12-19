# Approved character reference

`approved-character.png` is the identity reference for PRERNAVERSE. It is not a production animation frame and must not be copied into `public/avatar/`.

The hand-on-chin pose, laptop, book, and circular backdrop in that image are not required in the animation. Production frames use one neutral, upright, professional pose unless a state specifically needs movement. The background of every production frame is transparent.

## Identity

Keep the same person in every frame:

- The face matches the approved reference: same face shape and proportions.
- Long, dark brown, naturally wavy hair, with the same hairline, style, and volume.
- Warm, natural skin tone.
- Cream blazer over a deep plum inner top.
- Small pearl earrings.
- A friendly, intelligent, approachable expression.
- A premium, Pixar-inspired 3D finish.

Do not redesign the face or substitute a different character.

## Eyes

The idle pose looks straight ahead, relaxed.

- Both pupils point the same way.
- Eyes sit at a natural spacing. Do not enlarge them.
- Do not turn the pupils inward or outward from each other.
- Eye size and placement stay the same in every expression.
- Check both eyes before accepting a frame.

## States

All seven states are the same character, camera, crop, scale, and lighting. Expressions stay small and believable.

| State | Frames | Playback | First frame, also used when motion is reduced |
| --- | --- | --- | --- |
| idle | 24 | loop | Calm forward gaze. This pose must meet the pose after frame 24. |
| listening | 24 | loop | Attentive, still approachable. Frame 24 returns to frame 1. |
| thinking | 24 | loop | Thoughtful, not strained. Frame 24 returns to frame 1. |
| speaking | 24 | loop | Natural speech shapes. Frame 24 returns to frame 1. |
| greeting | 17 | once | Already a warm welcome. The smile is present on frame 1. |
| wink | 3 | once | Open eyes, then one subtle wink, then both eyes open again. |
| blink | 2 | once | Eyes open, then a brief natural closure. |

Blink and wink are full-figure frames, not separate eye layers. When either one ends, playback cuts back to the current presence clip at its first frame. The open eyes on blink frame 1 and wink frame 3 should match that resting face, so the cut does not jump.

A click plays greeting, not wink. Greeting outranks wink, which outranks blink, which outranks idle, listening, thinking, and speaking.

At 12 fps the controller keeps blink visible for 140ms, wink for 230ms, and greeting for 1400ms. Those windows match 2, 3, and 17 frames. Do not add extra frames; they will not be accepted.

## Frame contract

- File names run `frame-001.webp`, `frame-002.webp`, and so on, listed in that order.
- 1080×1350 pixels, 4:5, sRGB, no embedded ICC profile.
- Still WebP with an alpha channel. Not an animated WebP, sprite sheet, or video.
- The character occupies the same place in every frame, with the same padding.
- Looping clips begin and end on the same pose.
- Do not duplicate one image to fill a count.

Until a state has its real frames, the site keeps the existing illustration for that state.
