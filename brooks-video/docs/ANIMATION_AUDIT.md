# Audit Animation System — Brooks's Law / "The Professional" (Phase 1, read-only)

Tidak ada kode yang diubah untuk audit ini (hanya file dokumen ini yang ditambahkan).
Dasar temuan: pembacaan kode (`src/*.ts[x]`, `src/character/spike/*`), `proRig.json`, `public/pro/*`, dan pengukuran dari render `out/BrooksLawPro.mp4`.
Angka bertanda **(estimasi)** dihitung dari konstanta kode, bukan diukur dari render; akan diverifikasi dengan metrik foot-slide di Phase 5.

## 1. Existing architecture

### 1.1 Ada 4 generasi karakter / sistem animasi yang hidup berdampingan

| # | Sistem | File (LoC) | Cara karakter dibuat | Model pose |
|---|---|---|---|---|
| 1 | **Puppet25D / PuppetPro** (boneka stickman + versi "Professional") | `Puppet25D.tsx` 362, `PuppetPro.tsx` 214 | SVG prosedural: skeleton 3D (f,l,u) → ortho-projection `project(p,yaw)` → tube/taper shape, depth-sorted tiap frame. Tidak ada transform-origin (geometri dibangun ulang) | `P3`: yaw, lean, twist, side, hYaw/hPitch/hRoll, 4 `Limb {s,ab,s2,ab2,fp}` (sudut 3D) |
| 2 | **ProRig** (cut-out PNG) | `ProRig.tsx` 231, `public/pro/*.png` (±60 PNG) | `<image>` per bagian, `rotate(a cx cy)` di sekitar joint dari `proRig.json` | `ProPose`: torso, head, uA/fA/uB/fB, tA/sA/tB/sB, ftA/ftB, dx, dy, hand sprite |
| 3 | **ProVec** (vector, karakter yang disetujui) | `ProVec.tsx` 203, `ProBody.tsx` 128, `ProFront.tsx` 100, `proVec.json` | SVG: kepala/kemeja/sepatu/tangan hasil trace (path statis per view) + **tube** variabel-lebar (chaikin) untuk kaki; lengan = sleeve+forearm rigid. 5 view tangan-gambar: front, q_front, side, q_back, back | Sama dengan `ProPose` (ProVec memakai FK/penempatan ProRig) |
| 4 | **Spike B** (3D→flat vector, hanya kepala+torso) | `character/spike/*` | Mesh 3D di-render ke SVG flat | Hanya yaw; belum punya lengan/kaki |

Lapisan koreografi yang memakai sistem di atas:

* `BrooksLaw25D.tsx` (582): koreografi Puppet25D (`Pose`/`Fig`, `paintBack`, `teachP`, `listenP`, `proudP`, `mainFig`, `helperFig`, `withFollow`).
* `BrooksLawPro.tsx` (685): **salinan** `BrooksLaw25D` + *adapter* yang memproyeksikan sendi Puppet ke 2D lalu menggerakkan ProVec (`proPoseFor`, `buildPose`, `ik2`, `smoothPose`).
* `BrooksLaw.tsx`/`BrooksLawMG.tsx`/`BrooksLaw3D.tsx`: versi lama (MG = motion graphic, 3D = three.js). Pustaka UI bersama (Background, Cap, Words, Picket) ada di `BrooksLaw.tsx`.
* `ProCharacterSheet.tsx`/`CharacterSheet.tsx`: sheet, turntable, strip gait (satu-satunya tempat library pose Pro dipakai penuh).

### 1.2 Komponen & pivot (ProRig/ProVec)
* Bagian: head, torso (1 bagian rigid), uarm×2, farm×2 (+varian tanpa tangan), hand sprite (relax/open/point/fist/up), thigh/shin×2 (di ProVec kaki = tube), shoe (trace).
* Pivot = koordinat joint **terukur dari sheet** (`proRig.json`: pel, neck, chest, sh/el/wr, hi/kn/an per view). Tidak ada hierarki objek: urutan transform ditulis manual per bagian (`torsoT` → `rotate(shoulder, uA)` → `rotate(elbow, fA)`). Pelvis = satu titik; panggul/tulang belakang tidak terpisah.
* Penempatan di layar: `proPlace()` — kaki terendah ditempel ke tanah tiap frame (`gy = restAn − lowAn`). Ini kontak kaki **implisit** (heuristik), bukan foot-lock.
* Pergantian view: `viewBlend(yaw)` memilih 2 view bertetangga + crossfade `smootherstep` (`half=0.22`); front/back tidak pernah di-mirror, side/q di-flip.

### 1.3 Cara animasi dihitung
* Semua fungsi murni terhadap frame (`t = frame/FPS`): **tidak ada** `Math.random`, `Date.now`, timer, CSS keyframes/transition (diperiksa dengan grep) → render deterministik. Poin bagus yang harus dipertahankan.
* `interpolate()` hanya dipakai untuk kamera/teks/fade; `spring()` 1× per komposisi (badge). **Gerakan karakter sepenuhnya custom**: sin/cos, smoothstep, `easeBack`, kurva bezier (`ProMotion.easeInOut`).
* Pose library Pro (`ProMotion.ts` + `ProRig.tsx`): `proIdle`, `proWalk`, `proRun`, `proLoco`, `proPaint`, `proTeach`, `proConfused`, `proProud` — fungsi periodik fase `u` (harmonik 1–2, loop mulus). Gait memakai foot-path Hermite C1 + 2-bone IK (`legIK`), foot roll, pelvis bounce — **bagus**.
* Blending: `blendPose` (lerp per-key) dan `mixLoco` (idle fade vs gait). Tidak ada state machine, tidak ada anticipation/settle terstruktur.

## 2. Root causes (urut dampak)

1. **Tidak ada Motion Controller / state machine.** Tiap adegan menulis sendiri "pose = lerp(lerp(lerp(base,a,w1),b,w2),c,w3)" dengan bobot dari `smooth()` waktu (`BrooksLaw25D.mainFig/helperFig`). Bobot tidak dinormalisasi dan saling menimpa, sehingga pose bergantian dengan blending sudut absolut — bukan transisi yang tersambung (tidak ada pose-akhir → pose-awal yang dijamin sama). Hasil: patah/mengambang saat bobot bertabrakan.
2. **Jalan dipicu oleh kecepatan hasil posisi, bukan dikendalikan.** Posisi `x` diinterpolasi `easeInOut` antar titik berhenti; "sedang jalan" = `|dx/dt|/40` (beda hingga). Karakter tidak punya akselerasi/deselerasi, start, stop, atau settling; hanya "geser lalu berhenti" → kesan **objek digeser**.
3. **Kadens & panjang langkah tidak cocok dengan gerak adegan.** `WALK.stride = 27` (setengah-langkah, px sheet) → 1 siklus (2 langkah) hanya menggerakkan badan ≈ 87 px sheet ≈ 0.22× tinggi badan (**estimasi**; manusia ≈ 0.8× tinggi). Di adegan, perpindahan pelukis = 78–156 px layar dalam **0.42 s (≈12.5 frame)** → ≈ 3.6–7 siklus/detik (≈ 4 frame per langkah) vs wajar ≈ 1/detik **(estimasi)**. Kaki berkedip (strobing) pada 30 fps dan terasa "meluncur"; ini penyebab "walking cycle tidak natural" yang paling besar, bukan kesalahan rig.
4. **Foot contact implisit + fase jalan tidak dikunci ke tanah.** `proPlace` hanya menempelkan kaki terendah ke ketinggian tanah; arah horizontal kaki tidak dikunci. Fase gait di `BrooksLawPro` diturunkan dari `x` (`gaitPhase`) sehingga seharusnya selaras, tetapi (a) smoothing yang saya tambahkan menggeser sudut kaki dari lintasan IK (berpotensi melanggar foot plant), (b) `gaitGain(proj)` memudarkan gerak kaki di front/back (kaki 2D tak bisa bergerak di kedalaman) → karakter yang berjalan menuju/menjauhi kamera **meluncur tanpa langkah**. Di sistem Puppet25D, fase = `x*0.09` rad/px (1 siklus = 70 px) sedangkan kaki menyapu ≈ 75 px per stance → kaki meluncur ≈ 2× **(estimasi)**.
5. **Putaran badan = crossfade antar-view, bukan rotasi.** Yaw painter 176°→90° terjadi dalam ≈ 6 frame (≈ 14°/frame) sedangkan zona crossfade view hanya 2–3 frame; swap sprite tangan di `blendPose` terjadi mendadak pada k≥0.5; ada ghosting (terlihat pada frame saat blend front/q view).
6. **Sendi dari proyeksi 2D pose boneka (BrooksLawPro).** Sudut lengan diturunkan dari proyeksi skeleton Puppet → lengan lurus/T-pose, tanpa tekukan siku wajar, tidak sinkron dengan gambar karakter. Perbaikan parsial yang sudah ada (IK pegangan roller + smoothing kausal 12 sampel + gait Pro) bersifat tambal sulam dan **merupakan sistem animasi ke-4 (duplikat)**; dipakai hanya sebagai jembatan sementara.
7. **Secondary motion tidak punya model fisik.** Follow-through saat ini = rata-rata eksponensial kausal dari beberapa sampel masa lalu (`withFollow`, `smoothPose`). Ini hanya low-pass: tidak ada overshoot/settle, tidak ada massa/momentum, dan melag semua gerak termasuk gerak yang harusnya tajam (kontak kaki).
8. **Tidak ada weight/COM.** Pelvis dy/dx hanya sin ringan; tidak ada perpindahan berat ke kaki tumpu, tidak ada kemiringan akselerasi/rem, tidak ada langkah pengaman saat berhenti. Torso/hips/kepala = 1 rigid piece masing-masing (tidak ada spine lag).
9. **Tidak ada konflik transform CSS**, tapi ada konflik *logika*: poses berlapis dengan bobot saling menimpa (poin 1), `sy` squash dan flip di group yang sama dengan `viewBlend` squash `(2−squash)`; roller & tangan dihitung terpisah dari rig.

### Discontinuity yang terukur
Frame-diff render `BrooksLawPro.mp4` pada panel pelukis tunggal (870 frame): 8 lonjakan > 2.2× median lokal. Lonjakan terbesar di frame 414 (8.8×) dan 750 (8.9×) berkaitan dengan efek (flash/jam) dan perpindahan pelukis; tidak berasal dari jitter sendi. Metrik ini kasar (campur efek latar) → untuk Phase 5 akan memakai metrik per-sendi langsung dari pose, bukan pixel diff.

## 3. Pertahankan vs perbaiki

**Pertahankan (kualitas tinggi, jangan ditulis ulang)**
* Art & identitas: `ProVec.tsx`, `ProBody.tsx`, `ProFront.tsx`, `proVec.json`, `proRig.json`, `public/pro/*` — 5 view gambar tangan; desain disetujui.
* `proFK`/`proPlace` (FK + grounding), `viewBlend`, `legIK` dan foot-path `foot()` di `ProMotion.ts` (C1-continuous), fungsi periodik `proIdle/proPaint/proTeach/...` sebagai *clip* mentah.
* Determinisme penuh berbasis frame; tidak ada runtime random.
* Pustaka UI adegan (`BrooksLaw.tsx`), koreografi/timeline `BrooksLaw25D.tsx` (storytelling, jadwal picket, caption).
* Seluruh file lama (Puppet25D, BrooksLaw25D/MG/3D) sebagai legacy yang tetap bisa dirender.

**Perlu diperbaiki / diganti**
* Pemilihan & pencampuran pose (`lerpP` berantai di `mainFig`/`helperFig`) → state machine + blending ternormalisasi.
* Penggerak posisi (x lerp easeInOut) → controller kecepatan (accel/decel) yang *menghasilkan* x dan fase gait.
* Parameter gait (stride/kadens) dan pelepasan fase dari `x` → fase terintegrasi dari kecepatan dengan stride ≈ 0.25–0.3× tinggi per setengah-langkah.
* Foot contact implisit → foot-lock eksplisit (pelvis diturunkan dari posisi kaki tumpu).
* Secondary motion berbasis low-pass → spring-damper (overshoot/settle) per rantai sendi.
* Adapter proyeksi Puppet→Pro di `BrooksLawPro.tsx` → dihapus setelah engine terintegrasi (agar tidak ada dua sistem).

## 4. Arsitektur yang direkomendasikan (`src/anim/`, rig-agnostik)

```
Character Rig        rig/        Skeleton+pivot dari proRig.json (FK, IK 2-bone, batas sendi). Interface CharacterRig { views, joints, render(view,pose) } agar karakter lain bisa dipasang.
Motion Controller    control/    State machine deterministik: IDLE→ANTICIPATE→START→WALK→DECEL→SETTLE→IDLE, dan GESTURE (anticipate→stroke→follow-through→recover) sebagai layer terpisah (additive) di atas locomotion.
Motion Interpolation curves/     Kurva hermite/bezier, critically-damped spring (closed form), kurva kecepatan; menggantikan lerp linear & smoothstep ad-hoc.
Secondary Animation  secondary/  Spring-damper: torso, head, forearm, hand (lag + overshoot), breathing, weight shift, kemiringan akselerasi.
Transition Blending  blend/      Inertialization (offset pose lama meluruh ke pose baru) + sinkronisasi fase kaki saat start/stop → pose akhir klip A = pose awal klip B tanpa pop.
Character Renderer   render/     Memakai ProVecFigure + viewBlend yang ada; hanya menerima ProPose (tidak ada logika gerak di renderer).
```

**Deterministik tanpa timer:** controller dijalankan sebagai simulasi *forward* dengan dt tetap (1/30 s) dari frame 0, di-memoize per (scene,character), sehingga frame `f` = `sim[f]`. Ini membolehkan spring/momentum nyata dan tetap murni-fungsi-frame (aman untuk render paralel — setiap worker menghitung hasil identik).

**Strategi rigging:** karakter sudah punya bagian independen (ProRig/ProVec) → **tidak perlu rigging ulang**. Tambahan kecil: pelvis offset (dx/dy sudah ada) dijadikan bone terpisah, dan spine lag diberikan melalui rotasi torso + head ber-spring (tanpa memecah gambar torso).

**Keterbatasan yang harus diputuskan:** view front/back tidak bisa menunjukkan langkah (kaki 2D). Opsi: (a) hindari lintasan menuju kamera di adegan (adegan Brooks hanya berjalan lateral — aman), (b) pakai langkah kecil + bobot badan, (c) nanti memakai karakter 3D→flat (B) di Phase berikutnya. Rekomendasi: (a)+(b).

## 5. Rencana implementasi

| Phase | Isi | Berkas baru/diubah | Uji / kriteria |
|---|---|---|---|
| 2 | Kerangka `src/anim/`: rig adapter, curves (spring, hermite), clip wrapper dari library Pro, interface renderer | file baru di `src/anim/` saja; tidak mengubah file lama | `tsc` bersih; unit test numerik fungsi murni (kontinuitas C1) |
| 3 | Controller locomotion: accel/decel dari profil kecepatan, fase gait terintegrasi, foot-lock, stride baru; idle breathing; weight shift; lean akselerasi; secondary (spring) | `src/anim/control`, `secondary` | Metrik: **foot slide** (kecepatan kaki tumpu relatif tanah ≈ 0), kontinuitas sudut (maks |Δ²θ|), tidak ada loncatan pose antar-state |
| 4 | Transition blending (inertialization), start/stop terstruktur, gesture additive (anticipation→follow-through) | `src/anim/blend` | Pose akhir A = awal B (selisih < ε); render tidak ada pop |
| 5 | Komposisi tes `AnimTest` 10 s @30 fps: idle, walk, walk→stop, stop→walk, gesture, walk+gesture; panel metrik di layar; cek preview vs render identik (hash frame) | `src/anim/AnimTest.tsx`, 1 baris di `Root.tsx` | semua metrik lulus; render 2× menghasilkan frame identik |
| 6 | Integrasi ke `BrooksLawPro` (ganti adapter proyeksi dengan controller; pertahankan jadwal/caption/layout); `BrooksLaw25D` tidak disentuh | `BrooksLawPro.tsx` (hapus `proPoseFor/buildPose/smoothPose`), `Root.tsx` | video terbentuk identik secara storytelling; foot slide ≈ 0; review visual |

Aturan yang dipegang: tidak ada rewrite proyek, tidak ada penghapusan komponen lama tanpa alasan teknis, tidak ada sistem animasi duplikat (adapter `BrooksLawPro` ditandai sementara dan dihapus di Phase 6), setiap tahap punya uji terukur sebelum lanjut, dan perubahan didokumentasikan per file.

## 6. Keputusan yang saya butuhkan sebelum Phase 2

1. **Karakter untuk video**: pakai ProVec (A, badan penuh, siap sekarang) sebagai renderer engine? B (3D→flat) baru kepala+torso. *Rekomendasi: ya, ProVec; B tetap di jalur riset.*
2. **Gaya jalan**: langkah natural (stride ≈ 0.28× tinggi) berarti pelukis perlu waktu lebih lama (~1–1.2 s) untuk pindah antar-picket, atau jarak ditempuh dengan 1–2 langkah+geser. Pilihan: (a) perpanjang jeda pindah di jadwal (timeline sedikit bergeser, caption tetap), (b) pertahankan 0.42 s dan buat gerakan "langkah cepat/skip" yang lebih pendek. *Rekomendasi: (a) bila boleh menggeser timing ≤ 0.6 s.*
3. Boleh `BrooksLawPro.tsx` (salinan baru) dijadikan target integrasi, sementara `BrooksLaw25D` tetap legacy tanpa perubahan?
