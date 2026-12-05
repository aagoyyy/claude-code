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
- `references/engine-api.md` — kontrak shot, semua helper, transisi, SFX/musik. **Baca sebelum menulis segmen.**
- `references/craft.md` — apa yang bikin video terlihat "slop" vs bagus (dari feedback user). **Baca sebelum storyboard.**
- `references/sources.md` — sumber aset gratis + lisensi + jebakan jaringan (Wikimedia 429), suara VO.

## Alur kerja

### 1. Siapkan proyek
```bash
mkdir -p proj && cd proj && cp -r <skill>/assets/template/* . && mkdir -p img cut clips3 music raw dl
```
Tanya user seperlunya (format sudah 16:9; durasi mengikuti script). Script user dipakai **verbatim** —
tiap kalimat jadi satu baris caption/VO. Cek fakta penting dengan web search; kalau versi cerita
berbeda-beda antar sumber, beri label jujur di layar ("menurut banyak versi kisah").

### 2. Kumpulkan aset (lihat references/sources.md)
- Foto: `locsearch.py`, Commons; simpan ke `img/<nama>.jpg`, daftarkan ukurannya di `PH`.
- Cutout tokoh: `python3 scripts/cutout.py isnet-general-use raw/x.jpg:cut/nama.png` → daftarkan di `IMG`. Siapkan 2–3 variasi per tokoh utama.
- Footage: unduh film PD dari archive.org → `clipcut.sh` → `CLIPN`.
- SFX: `bash scripts/oga_fetch.sh && python3 scripts/build_sfx.py dl/oga sfx`.
- Musik: WAV stereo ke `music/` (lihat pemetaan cue di engine-api.md §6).
- Catat sumber & lisensi tiap aset sejak awal — nanti jadi file kredit dan deskripsi YouTube.

Ganti tabel `IMG`/`PH`/`CLIPN` bawaan (milik proyek Lustig) dengan aset proyek baru.

### 3. Storyboard = file segmen
Tulis `segs_*.js` (satu `seg()` per bab + `shot()` per ide visual), lalu daftarkan di `anim.html`
sebelum `vo_timing.js`. Bab 1 biasanya hook tanpa kartu bab. Prinsip dari craft.md, singkatnya:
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
sheet dan spektrogram (craft.md §Verifikasi) dan lihat sendiri sebelum mengirim.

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
