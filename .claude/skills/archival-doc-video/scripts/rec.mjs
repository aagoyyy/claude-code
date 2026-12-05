// usage: node rec.mjs stills t1 t2 ... | node rec.mjs render f0 f1 out.mp4 [fps]
import { createRequire } from 'module'; import { spawn } from 'child_process';
const require=createRequire(import.meta.url); const {chromium}=require('playwright');
const [,,mode,...a]=process.argv; const FPS=24;
const b=await chromium.launch(); const SC=+(process.env.SCALE||1); const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:SC});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/anim.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(600);
if(mode==='info'){ console.log(JSON.stringify(await p.evaluate(()=>({DUR,shots:TL.shots.length,lines:TL.lines.length})))); }
else if(mode==='stills'){ for(const t of a){ await p.evaluate(t=>renderAsync(t),+t); await p.screenshot({path:`s-${t}.png`}); } }
else { const [f0,f1,out]=[+a[0],+a[1],a[2]];
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-',...(SC!==1?['-vf','scale=854:480']:[]),'-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-r',String(FPS),out]);
  for(let f=f0;f<f1;f++){ await p.evaluate(t=>renderAsync(t),f/FPS); const buf=await p.screenshot({type:'jpeg',quality:90}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); }
const pe=await p.evaluate(()=>window.__errs||[]); if(errs.length||pe.length) console.log('ERRS',[...new Set([...errs,...pe])].slice(0,8));
await b.close();
