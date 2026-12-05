# Visual craft: not slop (lessons from the user's feedback)

This video went through v1–v4. The user called v2 "slop". Below are the causes and what fixed them, so a new project can skip straight to the v4 quality level.

## What made it look like slop (avoid these)
1. **The picture only repeated the text.** For example "luxury house" became a house icon, and three identical businessmen in different colours. Every shot needs a visual idea of its own, not a literal illustration of the sentence.
2. **Text piled up.** One sentence appeared 3–4 times on a screen: as a label, a big title, handwriting and the caption. Use at most one label per screen, and it must **add information** (a date, a name, a number, a place), not copy the narration.
3. **One template for every scene**: torn panel on the left, title on the right, the same entrance animation, ~8 s per shot. There was no rhythm.
4. **Flat cartoon characters next to real archival photos.** They clash. Use photo cutouts of real people, animated like paper puppets (`boil`, slide, flip, silhouette→photo).
5. **Decoration as filler**: fake clippings with grey lines, random sticky notes.
6. **The real photos were small stickers**, even though they are the strongest asset.
7. Cream paper for 10 minutes straight, a looping synth score, and a whoosh on every shot.

## What made v4 work
- **Each person is a real photo cutout with a white border.** Use 2–3 variants per main character: mugshot front and profile, a newspaper clipping, a silhouette for the mystery stage, and a close-up crop.
- **Show anonymous people as an "ILLUSTRATIVE PHOTO"** (a 1920s businessman), with an honest label.
- **Vary the composition every 3–4 shots**:
  - full photo + slow camera;
  - zoom into a document (WANTED poster → highlight the line "confidence game");
  - map with a pin;
  - split screen or grid;
  - moving footage;
  - a single object in the middle with lots of empty space;
  - quick 1-second cuts ("not this, not this, not this");
  - a silent shot with no text.
- **Rhythm follows the narration**: quick cuts on short sentences, a silent pause on dramatic lines ("IMPOSSIBLE?"), and a camera that pushes into a face and then pulls back.
- **Moving footage for breathing room** between chapters (the city, the tower, the crowd), with a sepia or bw filter and flicker.
- **Torn paper on transitions, not on every shot.** Roughly half the shots should be plain cuts.
- **Handwritten scribbles give the editorial voice**: "they say...", "?", "crisis!". Don't overdo them.
- **Be honest about facts**: when a story has several versions, add a label such as "according to many versions of the story" or "\"reportedly\"". Mark documents, newspapers and contracts as reconstructions in the description.
- **Chapter card**: red circle with the number, a title strip, 3.2 s, with a chapter SFX and thud.

## Audio
- Real foley (paper, typewriter, stamp, coins, cell door), plus ambience under footage (street, crowd, projector).
- Public-domain music per mood: ragtime for the "con man in action" parts, Satie for tension, calm and sadness, a drone for the hook, and a stinger at the twist.
- Aim for about −16 LUFS. Lower the music (ducking) under the chapter card. Once a VO exists, also lower the music under the narration (about −8 dB).

## Verification
- Make a contact sheet after rendering: `ffmpeg -i v.mp4 -vf "fps=1/12,scale=284:160,tile=6x8" -frames:v 1 sheet.jpg`, then look at it.
  - Check for repeated compositions, cropped text, empty frames and broken assets.
- Before a full render, use stills of key moments (`node rec.mjs stills 12.5 86.3 ...`), because they are cheap.
- A spectrogram of one minute of audio (`showspectrumpic`) is a quick way to see whether the SFX are there and are not clipping.
