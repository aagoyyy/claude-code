#!/usr/bin/env python3
"""Sinkronkan timeline ke VO asli (satu file audio per bab: vo/bab1.mp3, vo/bab2.mp3, ...).

  python3 vo_align.py lines.json vo/        (jalankan di folder proyek, setelah node export.js)

Untuk tiap bab: cari jeda hening di VO, pilih (jumlah_baris - 1) jeda terpanjang sebagai batas
antar baris naskah, lalu tulis:
  vo_timing.js   VOT = {bab: [durasi baris...]}  -> dibaca engine.js, timeline mengikuti VO
  vo_slices.json potongan audio per baris        -> dibaca audio.py, VO ditaruh di awal tiap baris
Setelah ini: node export.js (timeline baru) -> python3 audio.py -> render.sh.

Cek output 'pemeriksaan': kalau ada baris dengan rasio durasi aneh (sangat pendek/panjang
dibanding jumlah katanya), kemungkinan pemotongan meleset (TTS menambah/menghapus jeda).
Perbaiki dengan menambah jeda di naskah TTS lalu generate ulang bab itu, atau edit vo_slices.json.
"""
import json, os, subprocess, sys
import numpy as np

SR = 22050
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32)

def main():
    lines_json, vodir = sys.argv[1], sys.argv[2]
    d = json.load(open(lines_json))
    L, S = d['lines'], d['segs']
    counts = {x['n']: x['count'] for x in d['seglines']}
    starts = {s['n']: s['t0'] for s in S}
    idx = 0; per = {}
    for n in [s['n'] for s in S]:
        per[n] = L[idx: idx + counts[n]]; idx += counts[n]
    VOT, slices = {}, []
    for n, lines in per.items():
        f = next((os.path.join(vodir, x) for x in sorted(os.listdir(vodir)) if os.path.splitext(x)[0] in (f'bab{n}', f'bab{n:02d}')), None)
        if not f: print(f'bab {n}: tidak ada file VO, pakai estimasi'); continue
        x = load(f); hop = int(.01 * SR)
        e = np.sqrt(np.convolve(x ** 2, np.ones(hop * 3) / (hop * 3), 'same')[::hop]) + 1e-9
        db = 20 * np.log10(e / e.max())
        sil = db < -38
        # wilayah hening >= 0.15 s
        runs, i = [], 0
        while i < len(sil):
            if sil[i]:
                j = i
                while j < len(sil) and sil[j]: j += 1
                if j - i >= 15: runs.append((i, j))
                i = j
            else: i += 1
        voiced = np.where(~sil)[0]
        a0, a1 = voiced[0], voiced[-1] + 1
        inner = [r for r in runs if r[0] > a0 and r[1] < a1]
        need = len(lines) - 1
        if len(inner) < need:
            print(f'bab {n}: hanya {len(inner)} jeda untuk {need} batas — tambah jeda di naskah TTS. Dilewati.'); continue
        # pilih jeda terpanjang, dengan bobot posisi yang diharapkan dari jumlah kata
        words = np.array([len(l['s'].split()) for l in lines], float)
        exp = a0 + (a1 - a0) * np.cumsum(words)[:-1] / words.sum()
        # pilih tepat (need) jeda, berurutan, memaksimalkan panjang jeda & kedekatan ke posisi harapan (DP)
        m = len(inner); mids = [(r[0] + r[1]) / 2 for r in inner]
        sc = lambda j, k: (inner[j][1] - inner[j][0]) - abs(mids[j] - exp[k]) * .12
        NEG = -1e18; best = np.full((need + 1, m + 1), NEG); best[0, :] = 0; take = np.zeros((need + 1, m + 1), bool)
        for k in range(1, need + 1):
            for j in range(1, m + 1):
                skip = best[k, j - 1]; use = best[k - 1, j - 1] + sc(j - 1, k - 1) if best[k - 1, j - 1] > NEG else NEG
                best[k, j], take[k, j] = (use, True) if use > skip else (skip, False)
        chosen, k, j = [], need, m
        while k > 0:
            if take[k, j]: chosen.append(inner[j - 1]); k -= 1
            j -= 1
        chosen = chosen[::-1]
        bounds = [a0] + [int((r[0] + r[1]) / 2) for r in chosen] + [a1 + 25]
        durs = []
        print(f'bab {n}: {os.path.basename(f)} {len(x)/SR:.1f}s, {len(lines)} baris')
        for k, l in enumerate(lines):
            s0, s1 = bounds[k], bounds[k + 1]
            # potong hening di awal potongan
            v = np.where(~sil[s0:s1])[0]
            vs = s0 + (v[0] if len(v) else 0); ve = s0 + (v[-1] + 1 if len(v) else s1 - s0)
            dur = (s1 - vs) / 100
            durs.append(round(dur, 3))
            slices.append({'n': n, 'i': k, 'file': f, 'start': vs / 100, 'end': min(ve / 100 + .08, len(x) / SR)})
            ratio = (ve - vs) / 100 / max(1, len(l['s'].split()))
            flag = '  <-- cek' if ratio < .18 or ratio > .75 else ''
            print(f'   {k:2d} {(ve-vs)/100:5.2f}s  {l["s"][:60]}{flag}')
        VOT[n] = durs
    open('vo_timing.js', 'w').write('// dibuat oleh vo_align.py\nconst VOT=' + json.dumps(VOT) + ';\n')
    json.dump(slices, open('vo_slices.json', 'w'), indent=0)
    print('ditulis vo_timing.js & vo_slices.json. Lanjut: node export.js && python3 audio.py && bash render.sh')

if __name__ == '__main__':
    main()
