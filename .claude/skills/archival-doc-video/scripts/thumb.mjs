import { createRequire } from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/thumb.html');await p.waitForFunction(()=>window.done);await p.waitForTimeout(800);
await p.screenshot({path:'thumbnail.png'});await b.close();
