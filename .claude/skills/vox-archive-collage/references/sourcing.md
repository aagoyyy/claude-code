# Sourcing arsip

## Rijksmuseum (utama)
- Pencarian: `https://data.rijksmuseum.nl/search/collection?title=<kata>&imageAvailable=true` (header `Accept: application/ld+json`), tanpa API key. Hasilnya daftar id objek.
- Detail objek: `https://id.rijksmuseum.nl/<id>` (Linked Art). Ambil nama (NL/EN), pembuat, tanggal, label lisensi ("Public Domain"), dan URL IIIF `https://iiif.micr.io/<kode>`.
- Gambar: `<iiif>/full/!1800,1800/0/default.jpg`. Pakai `tools/rijks.py <out.png> title=<kata> --n 18` untuk contact sheet kandidat, lalu `tools/getimgs.py` (edit dict `IDS`) untuk mengunduh + menulis `assets/credits.json`.
- Kata kunci Belanda lebih produktif (mis. `Vrede van Breda`, `Banda-eilanden`, `wereldkaart`, `VOC-schip`). Cek kolom lisensi: hanya pakai yang "Public Domain".

## Sumber lain yang bisa dijangkau
Library of Congress (`loc.gov/pictures`) dan Internet Archive (`archive.org/advancedsearch.php`). Wikimedia Commons sempat mengembalikan HTTP 429 dari IP sandbox bersama (header `retry-after`); jangan ditekan berulang.

## Jebakan yang pernah terjadi
- **Koordinat dari preview yang diperkecil**: grid dibaca dari gambar yang di-thumbnail lalu dipakai sebagai koordinat gambar asli, sehingga crop meleset. Selalu beri grid pada gambar ukuran asli atau konversi dengan skala.
- Saat menjalankan skrip sendiri jangan pakai `python3 -I` (memblokir import modul sebelah). Pakai `-I` hanya untuk membaca data tak tepercaya.
- `rec.mjs` butuh `PW_MODULE` menunjuk ke `playwright/index.js` bila Playwright tidak ada di `/opt/npm-tools`.

## Kredit
Tampilkan daftar di deskripsi video: judul, pembuat, tahun, URL `id.rijksmuseum.nl/<id>`, dan "Public Domain". Tekstur kertas: repo `satyasanatan989/paper-collage-video` (MIT).
