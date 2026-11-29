#!/usr/bin/env bash
# usage: bootstrap.sh <project-dir>   — copy the engine, fetch textures + public-domain archive images, build all assets
set -euo pipefail
SK="$(cd "$(dirname "$0")" && pwd)"; P="$(mkdir -p "${1:?project dir}" && cd "$1" && pwd)"
cp -r "$SK/engine/." "$P/"
python3 -m pip install -q numpy scipy pillow 2>/dev/null || true
T=$(mktemp -d); GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 https://github.com/satyasanatan989/paper-collage-video "$T/pcv"   # MIT: paper sheets + wall texture
mkdir -p "$P/assets/tex" "$P/assets/raw" "$P/assets/stk" "$P/assets/cut"
cp "$T"/pcv/template/public/tex/*.webp "$T"/pcv/template/public/tex/wall.jpg "$P/assets/tex/"; cp "$T/pcv/LICENSE" "$P/assets/tex/LICENSE-paper-collage-video-MIT.txt"
cd "$P/tools"
python3 getimgs.py          # Rijksmuseum open data (Public Domain) -> assets/raw + assets/credits.json
python3 prep.py             # whole-print torn stickers + photo cut-outs -> assets/stk
python3 prep2.py            # subjects cut out of the prints -> assets/cut
for n in medal_gb medal_nl shipmodel grenade banda1599 novibelgii; do cp ../assets/stk/$n.png ../assets/cut/$n.png; done
python3 mkpaper.py          # paper_krem.jpg + assets/index.js (size index of every sticker/cut/sheet)
echo "ready: $P  ->  cd $P && PW_MODULE=<playwright index.js> node rec.mjs stills 8.5"
