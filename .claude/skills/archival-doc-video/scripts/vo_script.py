#!/usr/bin/env python3
"""Buat naskah VO siap-copas untuk ElevenLabs dari lines.json (hasil export.js).

  python3 vo_script.py lines.json OUT_PREFIX [tags.json]

Menulis dua file:
  OUT_PREFIX-polos.txt  : Multilingual v2. Dibagi jadi bagian < LIMIT karakter,
                          <break time="1.5s" /> di antara bab.
  OUT_PREFIX-emosi.txt  : Eleven v3, satu blok per bab, dengan audio tag dari tags.json
                          (kunci = awal kalimat, nilai = tag, mis. {"Victor Lustig menghilang": "[whispers]"}).
                          Tanpa tags.json, file ini tetap dibuat tanpa tag.
Angka (tahun, '1920-an', bilangan bulat) diubah ke huruf Indonesia supaya tidak dibaca per digit.
Subtitle di video tetap memakai angka; teks ini hanya untuk TTS.
"""
import json, re, sys

LIMIT = 4800
SAT = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']

def terbilang(n):
    n = int(n)
    if n < 12: return SAT[n] or 'nol'
    if n < 20: return SAT[n - 10] + ' belas'
    if n < 100: return (SAT[n // 10] + ' puluh ' + SAT[n % 10]).strip()
    if n < 200: return ('seratus ' + terbilang(n - 100)).strip() if n > 100 else 'seratus'
    if n < 1000: return (SAT[n // 100] + ' ratus ' + (terbilang(n % 100) if n % 100 else '')).strip()
    if n < 2000: return ('seribu ' + (terbilang(n - 1000) if n > 1000 else '')).strip()
    if n < 1_000_000: return (terbilang(n // 1000) + ' ribu ' + (terbilang(n % 1000) if n % 1000 else '')).strip()
    if n < 1_000_000_000: return (terbilang(n // 1_000_000) + ' juta ' + (terbilang(n % 1_000_000) if n % 1_000_000 else '')).strip()
    return str(n)

def norm_num(s):
    s = re.sub(r'\b(\d{4})-an\b', lambda m: terbilang(m.group(1)) + 'an', s)      # 1920-an -> ...dua puluhan
    s = re.sub(r'(\d{1,3}(?:\.\d{3})+)', lambda m: terbilang(m.group(1).replace('.', '')), s)  # 1.000.000
    s = re.sub(r'\b\d+\b', lambda m: terbilang(m.group(0)), s)
    return s

def main():
    src, out = sys.argv[1], sys.argv[2]
    tags = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
    d = json.load(open(src)); L, S = d['lines'], d['segs']
    seg = lambda t: max((s for s in S if s['t0'] <= t + 1e-6), key=lambda s: s['t0'])
    ch, titles, used = {}, {s['n']: s['title'] for s in S}, set()
    for l in L:
        n = seg(l['t0'])['n']; s = norm_num(l['s']); t = s
        for k, v in tags.items():
            if k not in used and (s.startswith(k) or s.startswith(norm_num(k))):
                t = v + ' ' + s; used.add(k); break
        ch.setdefault(n, {'p': [], 'e': []}); ch[n]['p'].append(s); ch[n]['e'].append(t)
    if tags and set(tags) - used: print('tag tidak terpakai:', sorted(set(tags) - used))
    BR = '\n\n<break time="1.5s" />\n\n'
    parts, cur = [], []
    for n in sorted(ch):
        blk = ' '.join(ch[n]['p'])
        if cur and len(BR.join(cur + [blk])) > LIMIT: parts.append(cur); cur = []
        cur.append(blk)
    if cur: parts.append(cur)
    o = 'NASKAH VO (Multilingual v2). Copy hanya teks di antara garis.\n\n'
    for i, p in enumerate(parts, 1):
        t = BR.join(p); o += f'========== BAGIAN {i} ({len(t)} karakter) ==========\n{t}\n========== AKHIR BAGIAN {i} ==========\n\n'
    open(out + '-polos.txt', 'w').write(o)
    o = ('NASKAH VO BEREMOSI (Eleven v3, audio tags). Generate per bab -> bab1.mp3, bab2.mp3, ...\n'
         'Tag [..] tidak diucapkan. Jangan dipakai di Multilingual v2.\n\n')
    for n in sorted(ch):
        t = ' '.join(ch[n]['e']); o += f'========== BAB {n} — {titles[n]} ({len(t)} karakter) ==========\n{t}\n\n'
    open(out + '-emosi.txt', 'w').write(o)
    print('ditulis', out + '-polos.txt', '(', len(parts), 'bagian )', out + '-emosi.txt')

if __name__ == '__main__':
    main()
