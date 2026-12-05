#!/bin/bash
# Unduh paket SFX CC0 dari OpenGameArt yang dipakai build_sfx.py ke ./dl/oga
# (upload.wikimedia.org sering 429 dari server cloud; OpenGameArt aman.)
set -e; mkdir -p dl/oga; cd dl/oga; B=https://opengameart.org/sites/default/files
for f in RPGsounds_Kenney.zip rpg_sound_pack.zip kenney_interfaceSounds.zip swishes.zip 100-CC0-SFX_0.zip MoreSounds.zip sfx_100_v2.zip \
  typewriter1.wav typewriter2.wav typewriter3.wav typewriter4.wav typewriter5.wav typewriter6.wav typewriter7.wav typewriter8.wav \
  ticking_clock.wav Timetick.ogg photo.ogg crowd_shouting_0.ogg "gatve%20Varniu_2.ogg" \
  paper_crushed_-_1.mp3 paper_crushed_-_2.mp3 paper_ripped_-_1.mp3 paper_sound_-_1.mp3 paper_sound_-_2.mp3 paper_sound_-_3.mp3 paper_sound_-_4.mp3; do
  o=$(echo "$f" | sed 's/%20/_/'); [ -s "$o" ] || curl -sfL -m 180 -o "$o" "$B/$f" || echo "GAGAL $f"; done
for z in *.zip; do d=${z%.zip}; mkdir -p "$d"; (cd "$d" && unzip -oq "../$z"); done
echo "selesai. lanjut: python3 build_sfx.py dl/oga sfx"
