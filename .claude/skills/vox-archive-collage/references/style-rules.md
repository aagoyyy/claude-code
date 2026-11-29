# Aturan gaya — Vox Archive Collage

## Resep satu beat (urut z, belakang ke depan)
1. Lembar warna dari repo MIT (`sheet('vermilion'|'marigold'|'indigo'|'teal'|'pink'|'ink', ...)`), satu warna per beat, bergantian terang/gelap antar beat.
2. Strip koran/serpihan (`news0-2`) dan bentuk halftone (`geo`: circle/tri/zig/half) di tepi sebagai pengisi.
3. **Hero** besar: subjek hasil guntingan (ukiran, peta, lukisan). Satu per beat.
4. 3-4 pendukung berukuran sangat beda (medali, kapal, peta kecil).
5. Judul **ransom-note** per kata (`ransom()`: Anton, Playfair, Special Elite berganti, tiap kata potongan kertas bersudut acak). Maks 2 baris besar.
6. Anotasi tangan (`hand()` Caveat), panah spidol (`harrow()`), lingkaran spidol (`scribbleCircle()`), catatan mesin tik (`typed()`), stempel (`stamp()`).
7. Lapisan depan: tape dan potongan kertas blur, 1-3 serpihan melayang sangat lambat.

Warna: semua ukiran hitam-putih diberi **tinta navy seragam** (`inksticker`), supaya potongan dari sumber berbeda terasa satu keluarga. Overlay halftone tipis menyatukan seluruh frame.

## Metafora, bukan ilustrasi literal
Satu kalimat boleh jadi objek yang menjelaskan hubungan, bukan sekadar gambar isi kalimatnya (contoh: timbangan, sebutir pala vs kapal + granat + medali).

## Gerak (angka yang dipakai di versi "tenang")
| Hal | Nilai |
|---|---|
| Frame rate | 30 fps (15 fps hanya jika benar-benar mau efek stop-motion di semuanya) |
| Masuknya potongan | jatuh/slap/pop dengan kuantisasi 15 fps (efek stop-motion hanya di sini) |
| Gerak idle | melayang ±2 px, rotasi ±0,3°, periode ±7 detik |
| Wobble stop-motion | ±0,35 px, ±0,1°, 6 fps |
| Kamera | drift linear pelan (zoom +3%), roll hanya 20% dari nilai kunci, goyangan ±2,5 px |
| Benda menggantung | ayun awal ±7°, meredam ke ±1,8°, periode 3,8 detik |
| Serpihan melayang | 3 buah, periode 26-38 detik, tanpa blur |
| Grain kertas | pola **dikunci** (jangan ganti seed per frame) |
| Flash hard cut | opasitas 0,18, ±0,14 detik |

## Transisi (semuanya 0,75 detik, `TZ` di engine.js)
- `zin:'in'`: kamera beat lama zoom eksponensial (pangkat 2,3) ke portal `zout:{x,y,r}`; beat baru masuk sebagai **bidang kertas bertepi sobek**, miring 22° (CSS `perspective(1500px) rotateY`) yang berayun datar, dengan overshoot zoom 4% lalu mendarat. Blur maksimum 5 px.
- `zin:'out'`: beat lama menjadi bidang yang miring -32°, menyusut ke 30%, memudar, membuka beat baru di belakangnya.
- `cut:true`: pindah langsung, konten beat baru sudah terisi (lead 1 detik), flash kecil, thud.
- Portal harus objek yang nyambung secara cerita (medali, pin peta, kaca pembesar, air). Selaraskan posisi portal secara manual.

## Kenapa pernah bikin pusing (jangan diulangi)
Versi "ramai" ditolak penonton karena kombinasi berikut: grain yang di-reroll 12x/detik, kamera roll ±1,5° + goyang + shake saat transisi, semua potongan bergetar, teks yang naik-turun, 9 serpihan berputar cepat, cahaya menyapu, transisi 0,4 detik dengan tilt 44° dan blur 13 px, flash putih 0,6, dan 15 fps untuk gerak kamera pelan. Lebih baik satu hal bergerak jelas daripada semuanya bergerak.

## Pelajaran dari referensi (Instagram, kolase gaya diorama)
Frame rate 15 fps, 0 frame diam dari 431, transisi 2-4 frame, tiap scene hidup di dalam objek (panggung, loket, bingkai) dan zoom in/out antar objek, bidang masuk miring dan berayun datar, lapisan tepi (tirai, rantai) blur, benda menggantung berayun, semuanya perspektif diorama. Gue mengambil strukturnya tapi **tidak** meniru intensitas gerak (median perubahan antar frame referensi 8,9 vs versi tenang 0,94) dan tidak memakai aset karakternya.

## Yang belum dikerjakan
Perspektif diorama sungguhan (lantai dengan titik hilang, objek 3D), depth map 2.5D untuk lukisan (Depth Anything v2 bisa dijangkau dari sandbox), dan gerak di dalam gambar (kapal bergoyang, asap).
