---
name: archival-doc-video
description: Bikin video dokumenter sejarah/true-crime YouTube 16:9 (5–15 menit) gaya kolase arsip ala Vox — cutout foto asli tokoh berbingkai putih, foto & film arsip public domain (Library of Congress, Internet Archive), kertas sobek, stabilo, stempel, transisi push/whip/sobekan, kartu bab, caption — dirender deterministik dari script (SVG + Playwright + ffmpeg), lengkap foley CC0 asli, musik public domain per mood, SRT, chapters, thumbnail, deskripsi YouTube, naskah VO siap ElevenLabs (polos & beremosi), dan sinkron ulang ke VO. Pakai skill ini setiap kali user minta video dokumenter/explainer sejarah panjang dari script, kisah tokoh/penipuan/kriminal/peristiwa lama, "gaya Vox tapi 16:9", video YouTube berbab dari naskah, atau mau lanjut/revisi proyek "Menjual Menara Eiffel / Victor Lustig" — walau user tidak menyebut nama skill ini. Bukan untuk Shorts 9:16 (pakai vox-collage / museum-doc-video).
---

# Archival Doc Video (16:9, gaya kolase arsip)

Mengubah script narasi (biasanya Bahasa Indonesia, per bab) menjadi video YouTube 16:9 yang terasa
seperti dokumenter Vox: potongan foto asli dianimasikan seperti boneka kertas di atas papan, diselingi
footage 1920-an, dengan ritme mengikuti narasi. Semua visual dibuat dari kode, jadi bisa diulang,
direvisi per shot, dan dirender ulang kapan saja.

Proyek acuan yang sudah lolos review user: "PRIA YANG BERHASIL MENJUAL MENARA EIFFEL" (9 bab, 9 menit,
105 shot) — storyboard lengkapnya ada di `assets/example-lustig/` dan menjadi contoh terbaik cara
menulis shot. Baca beberapa shot di sana sebelum menulis shot baru.

## Isi skill
- `assets/template/` — engine: `anim.html`, `core.js`, `core2.js`, `core3.js`, `engine.js`, `vo_timing.js`, `thumb.html`, `fonts/` (OFL/Apache), `tex/` (grain & kertas).
- `assets/example-lustig/` — segmen proyek acuan (`seg1.js`, `segs_a.js`, `segs_b.js`, `segs_v4.js`).
- `scripts/` — `export.js`, `rec.mjs`, `render.sh`, `audio.py`, `vo_script.py`, `vo_align.py`, `cutout.py`, `clipcut.sh`, `locsearch.py`, `commons_cat.py`, `oga_fetch.sh`, `build_sfx.py`, `aud_an.py`, `thumb.mjs`.
- Lampiran A (engine API) — kontrak shot, semua helper, transisi, SFX/musik. **Baca sebelum menulis segmen.**
- Lampiran B (craft) — apa yang bikin video terlihat "slop" vs bagus (dari feedback user). **Baca sebelum storyboard.**
- Lampiran C (sumber aset) — sumber aset gratis + lisensi + jebakan jaringan (Wikimedia 429), suara VO.

## File pendukung (kalau hanya SKILL.md ini yang terpasang)
Skill ini memakai engine, script, font, dan tekstur yang tidak muat di satu file. Kalau folder
`assets/` dan `scripts/` tidak ada di samping SKILL.md ini, ambil dari repo GitHub user:
```bash
git clone --depth 1 -b claude/gifted-maxwell-qktziz https://github.com/aagoyyy/claude-code /tmp/adv-src
SK=/tmp/adv-src/.claude/skills/archival-doc-video     # pakai $SK sebagai <skill> di bawah
```
Di sesi cloud, pasang dulu repo aagoyyy/claude-code dengan `add_repo` bila belum ada. Kalau branch itu
sudah di-merge, ambil dari branch default. Referensi lengkap (engine, craft, sumber) ada di lampiran
di akhir file ini.

## Alur kerja

### 1. Siapkan proyek
```bash
mkdir -p proj && cd proj && cp -r <skill>/assets/template/* . && mkdir -p img cut clips3 music raw dl
```
Tanya user seperlunya (format sudah 16:9; durasi mengikuti script). Script user dipakai **verbatim** —
tiap kalimat jadi satu baris caption/VO. Cek fakta penting dengan web search; kalau versi cerita
berbeda-beda antar sumber, beri label jujur di layar ("menurut banyak versi kisah").

### 2. Kumpulkan aset (lihat Lampiran C)
- Foto: `locsearch.py`, Commons; simpan ke `img/<nama>.jpg`, daftarkan ukurannya di `PH`.
- Cutout tokoh: `python3 scripts/cutout.py isnet-general-use raw/x.jpg:cut/nama.png` → daftarkan di `IMG`. Siapkan 2–3 variasi per tokoh utama.
- Footage: unduh film PD dari archive.org → `clipcut.sh` → `CLIPN`.
- SFX: `bash scripts/oga_fetch.sh && python3 scripts/build_sfx.py dl/oga sfx`.
- Musik: WAV stereo ke `music/` (lihat pemetaan cue di Lampiran A §6).
- Catat sumber & lisensi tiap aset sejak awal — nanti jadi file kredit dan deskripsi YouTube.

Ganti tabel `IMG`/`PH`/`CLIPN` bawaan (milik proyek Lustig) dengan aset proyek baru.

### 3. Storyboard = file segmen
Tulis `segs_*.js` (satu `seg()` per bab + `shot()` per ide visual), lalu daftarkan di `anim.html`
sebelum `vo_timing.js`. Bab 1 biasanya hook tanpa kartu bab. Prinsip dari Lampiran B, singkatnya:
satu ide visual per shot (bukan ikon literal), maksimal satu label yang *menambah* info, variasi
komposisi tiap 3–4 shot, footage sebagai napas antar bab, separuh transisi tetap cut biasa.

### 4. Cek murah dulu, baru render penuh
```bash
node <skill>/scripts/export.js                       # timeline, tl.json, subs.srt, chapters.txt, lines.json
node <skill>/scripts/rec.mjs stills 3.5 15.2 86.3    # PNG s-<t>.png di momen penting; lihat dengan Read
```
`ERRS` di output = aset hilang atau error JS — perbaiki sebelum lanjut.

### 5. Audio & render
```bash
SFXD=sfx python3 <skill>/scripts/audio.py            # mix.wav (SFX + musik [+ VO bila ada])
P=4 SCALE=0.6667 bash <skill>/scripts/render.sh      # draft 480p -> v.mp4 -> final.mp4 (loudnorm -16 LUFS)
```
Render 9 menit 480p ≈ 8–10 menit dengan 4 proses. Untuk 720p pakai `SCALE=1`. Setelah render: buat contact
sheet dan spektrogram (Lampiran B, bagian Verifikasi) dan lihat sendiri sebelum mengirim.

### 6. Paket YouTube
- `subs.srt` dan `chapters.txt` dari export.js (judul bab bisa dirapikan manual).
- Thumbnail: sesuaikan `thumb.html` (cutout tokoh + judul besar + aksen merah), `node scripts/thumb.mjs` → `thumbnail.png`. Jangan tulis klaim yang menyesatkan di thumbnail.
- Deskripsi: ringkasan 2–3 kalimat, catatan versi cerita/rekonstruksi, daftar bab, sumber & lisensi (wajib kredit untuk CC BY).
- File kredit lengkap per aset.

### 7. VO
1. Naskah ElevenLabs: `python3 scripts/vo_script.py lines.json naskah [tags.json]` →
   - `naskah-polos.txt` — Multilingual v2, bagian < 5.000 karakter, `<break time="1.5s" />` antar bab.
   - `naskah-emosi.txt` — Eleven v3, satu blok per bab dengan audio tag (`[curious]`, `[whispers]`, `[sarcastic]`, `[serious]`, `[short pause]`, ...). Tag diarahkan lewat `tags.json` (`{"awal kalimat": "[tag]"}`); pilih tag per kalimat sesuai emosi cerita: misterius di hook, nakal/sarkas saat trik, tegang saat terbongkar, muram di akhir hidup tokoh, bisik di kalimat penutup.
   Angka otomatis jadi huruf ("1925" → "seribu sembilan ratus dua puluh lima"). Ingatkan user soal nama asing yang mungkin salah ucap (mis. "Poisson") dan kuota karakter.
   Tampilkan naskah di chat dalam blok kode per bab/bagian supaya mudah dicopas.
2. User generate per bab → `vo/bab1.mp3 … bab9.mp3`.
3. Sinkron: `python3 scripts/vo_align.py lines.json vo/` → `vo_timing.js` + `vo_slices.json`; lalu `node export.js`, `audio.py` (VO ditaruh per baris, musik di-duck ±8 dB), `render.sh`.
   Baca output "cek" dari vo_align (baris dengan durasi janggal) dan periksa stills — animasi yang memakai waktu absolut di shot yang jadi lebih pendek bisa terpotong; utamakan `L(k)`/`E(k)` di shot.

## Hal yang perlu diingat
- Claude tidak bisa mendengar audio: pilih SFX lewat nama + `aud_an.py`, lalu minta user mendengarkan momen kunci dan sebut menitnya bila janggal.
- upload.wikimedia.org sering 429 dari server cloud — jangan habiskan waktu me-retry; pakai LoC, archive.org, OpenGameArt.
- Jangan gambar logo/merek; jangan buat dokumen palsu terlihat asli tanpa catatan "rekonstruksi".
- Simpan hasil (mp4, srt, thumbnail, deskripsi, kredit, naskah VO) ke folder output repo dan commit; kirim ke user dengan file card.

---

## Lampiran A — Engine API

Video = one deterministic function `render(t)` that builds a 1280x720 SVG for any second `t`.
Playwright takes a screenshot of each frame (24 fps) and ffmpeg encodes it. No React or Remotion, and no randomness that depends on wall-clock time.

### Contents
1. Files and load order
2. Segments and shots
3. Shot functions: the return contract
4. Helpers (core.js, core2.js, core3.js)
5. Transitions
6. SFX events and music cues
7. Timeline from the script
8. Asset tables

### 1. Files and load order
`anim.html` loads, in order: `core.js` → `core2.js` → `core3.js` → segment files (`seg1.js`, `segs_*.js`) → `engine.js`.
- `core.js`: constants `W,H,C` (palette), easing (`K, eo, ei, eio, eob, lerp, clamp`), `rnd(seed)`, `boil()` (12 fps stop-motion wobble), `DEFS` (SVG filters), the asset tables `IMG`/`PH`, and the base primitives.
- `core2.js`: `SEGS`, `seg()`, `shot()`, plus higher-level collage props.
- `core3.js`: footage (`film`, `filmPrint`), `src()` source labels, transitions (`TRN`, `compose`), and the extra asset tables (`CLIPN`, more `IMG`/`PH` entries).
- `engine.js`: chapter cards, `build()` (the timeline), captions, and `render(t)` / `renderAsync(t)`.

A revision file such as `segs_v4.js` is loaded after the main segment files. Use `rep(n,i,...)` to replace shot i of chapter n and `setTr(n,i,'wipe')` to force a transition. This lets you revise without touching the original segment files.

### 2. Segments and shots
```js
seg(2,'SIAPA VICTOR LUSTIG?',[ 'Kalimat 1.', 'Kalimat 2.', ... ],
    {extra:{3:.2, 11:.8},          // extra seconds after line i (a breath / dramatic pause)
     music:[[0,'sunflower'], [7,'tension',.5]]});  // music cue at line index, optional lead time
shot(a, b, fn, sfx=[], o={});     // the shot starts at line a (b = last line, documentation only)
```
- The script text is the source of truth. Each array element is one caption / VO line, verbatim.
- A shot starts 0.12 s before line `a` and runs until the next shot starts. One shot can cover several lines.
- `o.tr` forces a transition (`'cut'|'push'|'whip'|'wipe'|'slide'|'zoom'`).

### 3. Shot functions: the return contract
`fn(t, D, L, E)` → `{bg, cam, body, over, top}`
- `t`: seconds since the shot started; `D`: shot duration.
- `L(k)` / `E(k)`: start / end time of line k relative to the shot. Use these to sync a pop to a word, e.g. `K(t, L(3)+.4, .35)`.
- `bg`: background colour. `cam: [zoom, cx, cy, rotation]` is the camera on the "board". `body` is the SVG the camera moves over.
- `over`: SVG above the body that still follows the camera (anything that must not be cropped: strips, labels).
- `top`: screen-fixed SVG drawn after grain and caption (source labels, a frame).
- Keep shots pure: the same output for the same `t`. For randomness use `rnd(seed)`, never `Math.random()`.

### 4. Helpers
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

### 5. Transitions
`TRN = {push:.5, whip:.32, wipe:.55, slide:.45, zoom:.4, cut:0}`.
- During the transition window the engine renders the previous shot and the current one, then `compose()` combines them. `wipe` is a torn paper edge; `slide` is a new sheet rising.
- Automatic assignment: chapter card → `whip`; after a card → `wipe`; otherwise the `AUTO` pattern in `engine.js`. A shot that is too short (< d + 0.6 s) is downgraded to `cut`.
- About half of all shots should be a cut. Too many effects starts to look templated.

### 6. SFX events and music cues
`sfx`: `[[time, type, len?], ...]`. The time can be seconds (a negative value counts back from the end of the shot) or `'L3+0.4'` (line 3 plus 0.4 s).
- Types handled by `audio.py`: `whoosh paper slide marker slash cut boom pen rip thud pop riser hit zoom flutter chapter curtain spot alarm poof horn end stamp tear slidepaper whip shutter jail cash coins ding`.
- Special types: `type` (typing bed + ding, use len), `crowd`/`street`/`clock`/`projector` (ambience for the length of the shot), `clatter`.
- Every transition automatically adds its own SFX (push→whoosh, whip→whip, wipe→tear, slide→slidepaper, zoom→zoom).
- Music cues come from `seg(..., {music})`. Built-in cues in `audio.py`:
  - `drone` and `stinger` are synthesized.
  - `tension`/`calm`/`sad` map to WAV tracks in `music/` (default Satie: gnoss1/gnoss3/gymno).
  - Other names (`sunflower`, `crazybone`, `soldiers`) are WAV files in `music/`.
  - Change the mapping in `track(...)` and the gains in `MG` near the end of audio.py.

### 7. Timeline from the script
Line duration = words × 0.39 s + punctuation pause (… .8, ? .6, . .45, otherwise .12) + 0.15 per comma + `extra[i]`. A chapter card is 3.2 s.
- These durations are only an estimate of narrator pace. Once a real VO exists, the timeline must follow the VO; see SKILL.md, "VO sync".

### 8. Asset tables
Each asset must be registered with its pixel size:
- `IMG = {name:[w,h]}`: cutouts in `cut/`.
- `PH = {name:[w,h]}`: photos in `img/`.
- `CLIPN = {name:frameCount}`: footage in `clips3/`.

The template still holds the tables from the Lustig project. Replace them for a new project; missing files show up as `ERRS` in rec.mjs.

---

## Lampiran B — Craft: supaya tidak terlihat slop

This video went through v1–v4. The user called v2 "slop". Below are the causes and what fixed them, so a new project can skip straight to the v4 quality level.

### What made it look like slop (avoid these)
1. **The picture only repeated the text.** For example "luxury house" became a house icon, and three identical businessmen in different colours. Every shot needs a visual idea of its own, not a literal illustration of the sentence.
2. **Text piled up.** One sentence appeared 3–4 times on a screen: as a label, a big title, handwriting and the caption. Use at most one label per screen, and it must **add information** (a date, a name, a number, a place), not copy the narration.
3. **One template for every scene**: torn panel on the left, title on the right, the same entrance animation, ~8 s per shot. There was no rhythm.
4. **Flat cartoon characters next to real archival photos.** They clash. Use photo cutouts of real people, animated like paper puppets (`boil`, slide, flip, silhouette→photo).
5. **Decoration as filler**: fake clippings with grey lines, random sticky notes.
6. **The real photos were small stickers**, even though they are the strongest asset.
7. Cream paper for 10 minutes straight, a looping synth score, and a whoosh on every shot.

### What made v4 work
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

### Audio
- Real foley (paper, typewriter, stamp, coins, cell door), plus ambience under footage (street, crowd, projector).
- Public-domain music per mood: ragtime for the "con man in action" parts, Satie for tension, calm and sadness, a drone for the hook, and a stinger at the twist.
- Aim for about −16 LUFS. Lower the music (ducking) under the chapter card. Once a VO exists, also lower the music under the narration (about −8 dB).

### Verification
- Make a contact sheet after rendering: `ffmpeg -i v.mp4 -vf "fps=1/12,scale=284:160,tile=6x8" -frames:v 1 sheet.jpg`, then look at it.
  - Check for repeated compositions, cropped text, empty frames and broken assets.
- Before a full render, use stills of key moments (`node rec.mjs stills 12.5 86.3 ...`), because they are cheap.
- A spectrogram of one minute of audio (`showspectrumpic`) is a quick way to see whether the SFX are there and are not clipping.

---

## Lampiran C — Sumber aset & lisensi

Note the license of every asset as you download it, then write it into the credits file. Do not use images with a personal or photographer copyright watermark.

### Archival photos
- Library of Congress (best; many items are "no known restrictions"): `python3 scripts/locsearch.py "paris 1920" "hotel crillon"` gives the pk, title, date and full image URL.
  - Download the largest file.
  - The item page is `loc.gov/item/<id>`; put it in the credits.
  - Collections that are almost always safe: Bain, Harris & Ewing, National Photo Company, Detroit Publishing.
- Wikimedia Commons: `python3 scripts/commons_cat.py cat "Victor Lustig"` / `sub <category>`.
  - The API host (commons.wikimedia.org) is usually reachable.
  - **upload.wikimedia.org often answers 429 to cloud servers, even with a polite user agent.** Do not loop retries for long: try 2–3 times with a pause, then switch sources.
- US National Archives, and pre-1930 US government works (FBI/BOI posters, mugshots): public domain.

### Moving footage
- Internet Archive / Prelinger Archives: silent films from before 1929 are public domain in the US (1928 entered the PD on 1 Jan 2024). Use the images only; drop the audio track.
- Already proven: *La Tour* (René Clair, 1928), the Eiffel Tower in close-up; *Seeing Paris* (Burton Holmes, ±1920), Paris streets, cafés, traffic; *Ménilmontant* (1926).
- Cut clips with `scripts/clipcut.sh` (12 fps, 640x460) and enter the frame counts in `CLIPN`.
- YouTube is usually blocked from cloud servers. Do not rely on it.

### Music (public domain recordings)
- United States Marine Band (a US government work): ragtime and marches, e.g. "Sun Flower Slow Drag" and "Parade of the Wooden Soldiers". Find them on archive.org.
- LoC National Jukebox recordings before 1925 via archive.org (for example "Crazy Bone Rag", 1914).
- Erik Satie, played by Rafi Simcha (Wikimedia Commons, **CC BY 3.0, credit required**): Gnossienne 1 & 3 and Gymnopédie 1. These are ideal beds for tension, calm and sad scenes.
  - If upload.wikimedia.org is blocked, look for the same recordings on archive.org.

### SFX (CC0)
- OpenGameArt.org can be reached from cloud servers. `bash scripts/oga_fetch.sh` downloads everything, then `python3 scripts/build_sfx.py dl/oga sfx` assembles the named files that `audio.py` expects.
- Packs used, all CC0:
  - Kenney: "50 RPG sound effects" (page flips, book thumps, coins, latch, door) and "Interface Sounds".
  - artisticdude: "RPG Sound Pack" (coins) and "Swishes Sound Pack".
  - Cassie-OrbitGames: "Typewriter sounds".
  - Luckius: "Various paper sound effects" (ripping, crumpling, paper).
  - OwlishMedia: "202 More Sound Effects" (Stationery, Money, Camera, Key_Lock_Door).
  - rubberduck: "100 CC0 SFX" and "#2" (bells, air whoosh, loop_machine as a projector).
  - bart: "Ticking clock". themightyglider: "Camera" (shutter).
  - StarNinjas: "Crowd shouting/speaking ambience" (lowpassed into a murmur).
  - IgnasD: "High traffic road sounds" (modern; lowpassed, low level).
- Check the license on each OGA page: the `license-name'>CC0` element.
- Avoid archive.org "sound effects" items labelled PD that are really commercial libraries (Sound Ideas, Universal, Valentino, BBC).
- Claude cannot listen to audio. Use `scripts/aud_an.py "<glob>"` to read duration, envelope and spectral centroid:
  - a short, low transient → thump or stamp;
  - a long broadband sound → tear or crumple;
  - a ~0.1 s low swish → whip.
  - Ask the user to listen and confirm the key moments.
- Sounds still missing from CC0 (ship horn, braam or stinger) fall back to the synth in `audio.py`.

### Voice-over
- ElevenLabs, the user's account. Free tier: 10,000 characters per month. A 9-minute script is about 8,400 characters, so check the quota before generating.
- The Indonesian voice proven earlier is **Fikri – Warm & Steady Storyteller** (`uzkxbhFCx9Ni2LANf1zB`), suited to documentary or historical narration. Backup: Deden Cahya (`3rL9ZxRgBgIkh4tcbrEH`).
  - Fikri is a professional voice clone, which ElevenLabs has not fully optimised for v3. Test one chapter first.
- edge-tts is usually not reachable from cloud servers.
