#!/bin/bash
# Jalankan di folder proyek. Render paralel -> v.mp4; kalau mix.wav ada, mux -> final.mp4
#   P=4 SCALE=0.6667 bash render.sh      (SCALE=0.6667 => 854x480 draft, 1 => 1280x720, 1.5 => 1920x1080)
# Catatan: rec.mjs hanya men-scale ke 854x480 saat SCALE != 1; untuk 1080p ubah filter -vf di rec.mjs.
set -e
D=$(cd "$(dirname "$0")" && pwd)
P=${P:-4}; SCALE=${SCALE:-1}
node "$D/export.js"
NF=$(python3 -c "import json;print(int(round(json.load(open('tl.json'))['dur']*24)))"); Q=$(( (NF+P-1)/P ))
rm -f part?.mp4 parts.txt
for i in $(seq 0 $((P-1))); do a=$((i*Q)); b=$(( (i+1)*Q )); [ $b -gt $NF ] && b=$NF
  SCALE=$SCALE node "$D/rec.mjs" render $a $b part$i.mp4 > render$i.log 2>&1 & done
wait
grep -h ERRS render?.log && echo "!! ada error JS, cek render*.log" || true
for i in $(seq 0 $((P-1))); do echo "file part$i.mp4" >> parts.txt; done
ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy v.mp4
echo "video: v.mp4 ($NF frame)"
if [ -f mix.wav ]; then
  ffmpeg -v error -y -i mix.wav -af loudnorm=I=-16:TP=-1.5 -ar 48000 mixn.wav
  ffmpeg -v error -y -i v.mp4 -i mixn.wav -map 0:v -map 1:a -c:v libx264 -crf 23 -preset slow -tune animation -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart final.mp4
  echo "final: final.mp4"
fi
