---
name: "vox-archive-collage"
description: "Bikin video explainer 16:9 gaya Vox (kolase kertas) dari bahan ARSIP NYATA domain publik (cetakan, peta, lukisan, foto museum) yang digunting dan dirapatkan, dengan tipografi gunting-tempel, transisi zoom-through, dan gerak yang tenang. Pakai saat diminta video sejarah/dokumenter bergaya Vox yang tidak boleh terasa 'slop' atau clip-art, video panjang 5-10 menit per bab, atau saat gaya 'Pala / Bab 1' disebut."
---

# Vox Archive Collage — kolase kertas dari arsip nyata

Mesin satu halaman HTML/SVG yang digambar per frame (Playwright + ffmpeg), tanpa API berbayar. Yang membedakannya dari kolase vektor biasa: **visual utama adalah arsip nyata yang digunting subjeknya**, bukan gambar buatan kode. Dikembangkan lewat bab 1 "Pala: Pulau Kecil yang Mengubah Peta Dunia" (46,9 detik, 6 beat); file contohnya ada di `engine/ch1.js`.

## Mulai cepat
```bash
bash <skill>/bootstrap.sh ~/proyek-video        # salin engine, ambil tekstur (MIT) + arsip Rijksmuseum, bangun semua aset
cd ~/proyek-video
export PW_MODULE=$(node -e "console.log(require.resolve('playwright'))")   # lokasi Playwright
node rec.mjs timeline > tl.json                 # durasi total + SFX per beat
node rec.mjs stills 8.5 14 21                   # cek still dulu (nama file s-<t>.png)
python3 audio2.py tl.json                       # mix.wav (musik + SFX; tanpa VO)
FPS=30 node rec.mjs render 0 351 q0.mp4         # bagi frame jadi 4 proses paralel (total = detik*30)
ffmpeg -f concat -safe 0 -i list.txt -c copy v.mp4
ffmpeg -i mix.wav -af loudnorm=I=-15:TP=-1.5 mixn.wav
ffmpeg -i v.mp4 -i mixn.wav -map 0:v -map 1:a -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -shortest bab.mp4
```
Wajib baca dulu: `references/style-rules.md` (resep gaya + aturan "tenang") dan `references/sourcing.md` (cara cari arsip + lisensi).

## Alur kerja per bab
1. **Skrip** 5-8 kalimat pendek, satu kalimat = satu beat. Cek fakta dengan web search; angka di layar harus sama dengan sumber. Tandai yang tidak pasti (mis. "diduga").
2. **Cari arsip** di Rijksmuseum (`tools/rijks.py` bikin contact sheet kandidat). Pilih yang punya subjek kuat untuk digunting. Catat sumber di `assets/credits.json`.
3. **Gunting subjek** (`tools/prep2.py`): `inksticker()` untuk ukiran hitam-putih (diberi tinta navy seragam), `tornpiece()` untuk lukisan/peta berwarna, `ellipsecut()` untuk objek bulat. Koordinat crop dibaca dari gambar mentah ber-grid. Lihat contact sheet sebelum dipakai.
4. **Susun beat** di file bab (`ch<N>.js`) dengan fungsi `pc()` (potongan), `sheet()` (lembar warna), `ransom()` (judul gunting-tempel), `typed()`, `hand()`, `stamp()`, `geo()`, `hangPc()` / `hangStar()`. 8-14 lapisan per beat, satu hero besar.
5. **Transisi** lewat properti beat berikutnya: `zin:'in'` (zoom ke portal di beat sebelumnya, `zout:{x,y,r}`), `zin:'out'` (beat lama terlempar), `cut:true` (hard cut). Hanya pakai transisi ini bila memang menambah cerita.
6. **Render still tiap beat**, perbaiki tumpang tindih, baru render penuh. Kirim MP4 dengan daftar kredit gambar.

## Aturan yang tidak boleh dilanggar
- **Tenang di atas ramai.** Satu titik fokus yang bergerak, sisanya diam atau sangat pelan. Penonton pernah pusing karena versi ramai (lihat `style-rules.md` bagian "Kenapa pernah bikin pusing").
- Tanpa logo atau merek hasil gambar sendiri. Nama merek hanya teks. Karakter berhak cipta (film/komik) tidak dipakai, termasuk dari video referensi.
- Gambar domain publik wajib dicatat sumber + lisensinya. Tekstur kertas dari repo MIT: sertakan `LICENSE-paper-collage-video-MIT.txt`.
- Jangan mengklaim identifikasi tanpa sumber kedua. Beri label "diduga".
- Audio tidak bisa didengar Claude: minta pengguna menonton dan mendengar sekali sebelum publikasi.

## Isi folder
- `bootstrap.sh`: salin engine ke folder proyek dan bangun semua aset dari nol.
- `engine/engine.js`: timeline, kamera, transisi (zoom-through, peel-out, hard cut via layer CSS 3D), HUD bab, subtitle, overlay cetak.
- `engine/lib.js`: potongan kolase, tipografi, helper animasi, gerak idle, benda menggantung.
- `engine/ch1.js`: bab contoh (pakai sebagai template). `engine/vox2.html`: halaman pemuat. `engine/rec.mjs`: perekam. `engine/audio2.py`: musik + SFX dari timeline.
- `engine/tools/`: `rijks.py` (pencarian + resolver), `getimgs.py` (unduh + kredit), `prep.py`/`prep2.py` (gunting), `mkpaper.py` (tekstur + indeks ukuran).
- `engine/assets/fonts/`: Anton, Caveat, Playfair Display, Special Elite (semua OFL).
