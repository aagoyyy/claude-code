// Jalankan di folder proyek: node export.js
// Membaca urutan <script src> dari anim.html, lalu menulis:
//   tl.json (untuk audio.py & render.sh), subs.srt, chapters.txt, lines.json (untuk vo_script.py)
global.window={};global.document={};
const fs=require('fs');
const html=fs.readFileSync('anim.html','utf8');
const srcs=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const code=srcs.map(f=>fs.readFileSync(f,'utf8')).join('\n');
fs.writeFileSync('_all.js',code);
eval(code+`
const ts=x=>{const h=Math.floor(x/3600),m=Math.floor(x%3600/60),s=Math.floor(x%60),ms=Math.round((x%1)*1000);return [h,m,s].map(v=>String(v).padStart(2,'0')).join(':')+','+String(ms).padStart(3,'0');};
let o='';TL.lines.forEach((l,i)=>{o+=(i+1)+'\\n'+ts(l.t0)+' --> '+ts(Math.min(l.t1+.1,(TL.lines[i+1]||{t0:1e9}).t0-.05))+'\\n'+l.s+'\\n\\n';});
fs.writeFileSync('subs.srt',o);
const mm=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
const tc=s=>s.toLowerCase().replace(/(^|\\s)\\S/g,c=>c.toUpperCase());
fs.writeFileSync('chapters.txt',TL.segs.map((s,i)=>mm(i===0?0:s.t0)+' '+tc(s.title)).join('\\n')+'\\n');
fs.writeFileSync('tl.json',JSON.stringify({dur:TL.dur,shots:TL.shots.map(s=>({t0:s.t0,t1:s.t1,tr:s.tr,ev:s.ev})),segs:TL.segs.map(s=>({n:s.n,title:s.title,t0:s.t0,music:s.music})),seglines:SEGS.map(S=>({n:S.n,lt:S.LT}))}));
fs.writeFileSync('lines.json',JSON.stringify({lines:TL.lines,seglines:SEGS.map(S=>({n:S.n,count:S.lines.length})),segs:TL.segs.map(s=>({n:s.n,title:s.title,t0:s.t0}))}));
console.log('dur',TL.dur.toFixed(2),'shots',TL.shots.length,'lines',TL.lines.length,'segs',TL.segs.length);
`);
