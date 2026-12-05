# Engine API (assets/template)

Video = one deterministic function `render(t)` that builds a 1280x720 SVG for any second `t`.
Playwright takes a screenshot of each frame (24 fps) and ffmpeg encodes it. No React or Remotion, and no randomness that depends on wall-clock time.

## Contents
1. Files and load order
2. Segments and shots
3. Shot functions: the return contract
4. Helpers (core.js, core2.js, core3.js)
5. Transitions
6. SFX events and music cues
7. Timeline from the script
8. Asset tables

## 1. Files and load order
`anim.html` loads, in order: `core.js` → `core2.js` → `core3.js` → segment files (`seg1.js`, `segs_*.js`) → `engine.js`.
- `core.js`: constants `W,H,C` (palette), easing (`K, eo, ei, eio, eob, lerp, clamp`), `rnd(seed)`, `boil()` (12 fps stop-motion wobble), `DEFS` (SVG filters), the asset tables `IMG`/`PH`, and the base primitives.
- `core2.js`: `SEGS`, `seg()`, `shot()`, plus higher-level collage props.
- `core3.js`: footage (`film`, `filmPrint`), `src()` source labels, transitions (`TRN`, `compose`), and the extra asset tables (`CLIPN`, more `IMG`/`PH` entries).
- `engine.js`: chapter cards, `build()` (the timeline), captions, and `render(t)` / `renderAsync(t)`.

A revision file such as `segs_v4.js` is loaded after the main segment files. Use `rep(n,i,...)` to replace shot i of chapter n and `setTr(n,i,'wipe')` to force a transition. This lets you revise without touching the original segment files.

## 2. Segments and shots
```js
seg(2,'SIAPA VICTOR LUSTIG?',[ 'Kalimat 1.', 'Kalimat 2.', ... ],
    {extra:{3:.2, 11:.8},          // extra seconds after line i (a breath / dramatic pause)
     music:[[0,'sunflower'], [7,'tension',.5]]});  // music cue at line index, optional lead time
shot(a, b, fn, sfx=[], o={});     // the shot starts at line a (b = last line, documentation only)
```
- The script text is the source of truth. Each array element is one caption / VO line, verbatim.
- A shot starts 0.12 s before line `a` and runs until the next shot starts. One shot can cover several lines.
- `o.tr` forces a transition (`'cut'|'push'|'whip'|'wipe'|'slide'|'zoom'`).

## 3. Shot functions: the return contract
`fn(t, D, L, E)` → `{bg, cam, body, over, top}`
- `t`: seconds since the shot started; `D`: shot duration.
- `L(k)` / `E(k)`: start / end time of line k relative to the shot. Use these to sync a pop to a word, e.g. `K(t, L(3)+.4, .35)`.
- `bg`: background colour. `cam: [zoom, cx, cy, rotation]` is the camera on the "board". `body` is the SVG the camera moves over.
- `over`: SVG above the body that still follows the camera (anything that must not be cropped: strips, labels).
- `top`: screen-fixed SVG drawn after grain and caption (source labels, a frame).
- Keep shots pure: the same output for the same `t`. For randomness use `rnd(seed)`, never `Math.random()`.

## 4. Helpers
Base (core.js):
- `photo(src,x,y,w,h,filter='duoN',align)`: a full photo from `img/<src>.jpg`, size from `PH[src]`. Filters: `duoN` (navy duotone), `bw`, `sep`.
- `cut(name,cx,by,h,{t,seed,boil,flip,sil,mix})`: cutout PNG `cut/<name>.png`, bottom-centre at (cx,by), height h, white border and shadow. `sil:true` gives a black silhouette; `mix` cross-fades silhouette→photo (good for a reveal).
- `torn(x,y,w,h,seed,fill)`: torn paper. `strip(txt,x,y,size,{rot,bg,col,seed,anchor})`: label strip.
- `text(s,x,y,size,{font,col,anchor,ls})`: fonts are `Archivo Black` (default), `Special Elite`, `Caveat`, `Permanent Marker`, `Franklin`.
- `hand(s,x,y,size,k,{rot})`: handwriting that writes in. `stamp(s,x,y,size,k,rot,col)`: rubber stamp. `stroke`, `bigX`, `scribbleCircle(cx,cy,rx,ry,k)`, `pin`, `envelope`, `bill`.

Props (core2.js):
- Annotation: `arrow`, `bubble`, `tag`, `check`, `cross`, `hilite(x,y,w,h,k)`, `quote`.
- Paper and furniture: `folder`, `notebook`, `docpaper`, `receipt`, `idcard`, `meter`, `balance`, `bars` (prison bars), `curtain`, `spotlight`.
- `print(src,x,y,w,h,rot,{cap,pin,s,filter})`: a photo print on the table. Also `magnifier`, `route` (a map path), `gridbg()`.

Footage (core3.js):
- `film(name,x,y,w,h,t,{from,to,hold,fps,filter,align})`: frames from `clips3/<name>/%04d.jpg` (12 fps, 640x460) with a ping-pong loop and flicker. `hold:true` stops on the last frame.
- `filmPrint(...)`: the same footage shown as a framed print.
- `src('Le Tour, 1928')`: a small source label at the top-right corner. Put it in `top`.

## 5. Transitions
`TRN = {push:.5, whip:.32, wipe:.55, slide:.45, zoom:.4, cut:0}`.
- During the transition window the engine renders the previous shot and the current one, then `compose()` combines them. `wipe` is a torn paper edge; `slide` is a new sheet rising.
- Automatic assignment: chapter card → `whip`; after a card → `wipe`; otherwise the `AUTO` pattern in `engine.js`. A shot that is too short (< d + 0.6 s) is downgraded to `cut`.
- About half of all shots should be a cut. Too many effects starts to look templated.

## 6. SFX events and music cues
`sfx`: `[[time, type, len?], ...]`. The time can be seconds (a negative value counts back from the end of the shot) or `'L3+0.4'` (line 3 plus 0.4 s).
- Types handled by `audio.py`: `whoosh paper slide marker slash cut boom pen rip thud pop riser hit zoom flutter chapter curtain spot alarm poof horn end stamp tear slidepaper whip shutter jail cash coins ding`.
- Special types: `type` (typing bed + ding, use len), `crowd`/`street`/`clock`/`projector` (ambience for the length of the shot), `clatter`.
- Every transition automatically adds its own SFX (push→whoosh, whip→whip, wipe→tear, slide→slidepaper, zoom→zoom).
- Music cues come from `seg(..., {music})`. Built-in cues in `audio.py`:
  - `drone` and `stinger` are synthesized.
  - `tension`/`calm`/`sad` map to WAV tracks in `music/` (default Satie: gnoss1/gnoss3/gymno).
  - Other names (`sunflower`, `crazybone`, `soldiers`) are WAV files in `music/`.
  - Change the mapping in `track(...)` and the gains in `MG` near the end of audio.py.

## 7. Timeline from the script
Line duration = words × 0.39 s + punctuation pause (… .8, ? .6, . .45, otherwise .12) + 0.15 per comma + `extra[i]`. A chapter card is 3.2 s.
- These durations are only an estimate of narrator pace. Once a real VO exists, the timeline must follow the VO; see SKILL.md, "VO sync".

## 8. Asset tables
Each asset must be registered with its pixel size:
- `IMG = {name:[w,h]}`: cutouts in `cut/`.
- `PH = {name:[w,h]}`: photos in `img/`.
- `CLIPN = {name:frameCount}`: footage in `clips3/`.

The template still holds the tables from the Lustig project. Replace them for a new project; missing files show up as `ERRS` in rec.mjs.
