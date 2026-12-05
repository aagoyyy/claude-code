#!/bin/bash
# Potong film arsip jadi folder frame JPG 12fps 640x460 untuk film() di core3.js.
# Input stdin, satu baris per klip:  nama  file_video  mulai_detik  durasi_detik
#   echo "lt_build dl/films/latour.mp4 95 8" | bash clipcut.sh
# Setelah itu catat jumlah frame (dicetak) ke CLIPN di core3.js.
while read n src s d; do [ -z "$n" ] && continue; mkdir -p clips3/$n
  ffmpeg -nostdin -v error -y -ss $s -t $d -i "$src" -vf "fps=12,scale=640:480,crop=640:460:0:10" -q:v 4 clips3/$n/%04d.jpg
  echo "$n: $(ls clips3/$n | wc -l) frame"; done
