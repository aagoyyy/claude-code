// usage: node rec.mjs stills 2 7.5 ...  |  node rec.mjs render <frame0> <frame1> <out.mp4>   (run inside the project folder)
import fs0 from 'fs';
const cand=[process.env.PW_MODULE,'/opt/npm-tools/node_modules/playwright/index.mjs','playwright'].filter(Boolean);
let chromium; for(const m of cand){ try{ if(m.startsWith('/')&&!fs0.existsSync(m)) continue; const mod=await import(m); chromium=mod.chromium||mod.default?.chromium; if(chromium) break; }catch(e){} }
if(!chromium){ console.error('Playwright not found: npm i playwright && npx playwright install chromium'); process.exit(1); }
import { spawn } from 'child_process'; import fs from 'fs';
const [,,mode,...args]=process.argv; const FPS=+(process.env.FPS||15);
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1920,height:1080}});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
const pre=fs.existsSync('timing.js')?fs.readFileSync('timing.js','utf8'):'';
await p.addInitScript(pre);
await p.goto('file://'+process.cwd()+'/'+(process.env.PAGE||'vox2.html')); await p.waitForTimeout(300); await p.evaluate(()=>window.READY);
if(mode==='timeline'){ console.log(JSON.stringify(await p.evaluate(()=>window.TL))); }
else if(mode==='stills'){ for(const t of args){ await p.evaluate(t=>render(t),+t); await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))); await p.waitForTimeout(60); await p.screenshot({path:`s-${t}.png`}); } }
else { const [f0,f1,out]=[+args[0],+args[1],args[2]];
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r',String(FPS),out]);
  for(let f=f0;f<f1;f++){ await p.evaluate(t=>render(t),f/FPS); await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))); const buf=await p.screenshot({type:'jpeg',quality:92}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); }
if(errs.length) console.log('ERR',errs.slice(0,3));
await b.close();
