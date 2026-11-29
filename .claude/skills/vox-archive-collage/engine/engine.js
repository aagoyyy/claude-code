// ===== engine.js v5 — 15 fps snap transitions: tilted-plane arrival (CSS 3D), peel-out, hard cut; idle motion; layered HUD
const TR=1.15, TZ=.75, LEAD=.5, CUTLEAD=1.0, OV=1.04, TOTAL_CH=9;
const CH=window.CH||[];
// ---- timeline
let _a=0;
for(const ch of CH){
  ch.start=_a; ch.intro=ch.intro??4.6; let b=ch.start+ch.intro;
  ch.beats.forEach(bt=>{ bt.start=b; bt.sEnd=b+bt.dur; b+=bt.dur; });
  ch.beats.forEach((bt,i)=>{ const nx=ch.beats[i+1]; bt.end=bt.sEnd+(nx&&nx.zin?TZ:0); });
  ch.end=b+(ch.tail||0); _a=ch.end;
}
const TOTAL=_a+.9;
window.TL={total:TOTAL,chapters:CH.map(c=>({id:c.id,start:c.start,end:c.end,intro:c.intro,beats:c.beats.map(b=>({start:b.start,dur:b.dur,line:b.line,zin:b.zin||false,cut:!!b.cut,lead:b.zin?LEAD:(b.cut?CUTLEAD:0),sfx:b.sfx||[]}))}))};
const chAt=t=>{let i=0;while(i<CH.length-1&&t>=CH[i+1].start)i++;return i;};
const sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

// ---- camera keys: [t,x,y,z,rot,mode]  mode: 'e' in-out, 'l' linear (drift), 'o' ease-out
function camKeys(ch){
  const keys=[]; const c0=ch.cam0||[ch.beats[0].at[0],ch.beats[0].at[1]+60,1.3,-2];
  keys.push([ch.start,c0[0],c0[1],c0[2],c0[3],'e']);
  ch.beats.forEach((b,i)=>{
    const c=b.cam||[b.at[0],b.at[1]+60,b.z||1,(i%2?1.2:-1.2)];
    const c2=b.cam2||[c[0]+(i%2?-10:10),c[1]+6,c[2]*1.03,c[3]*.4];
    if(b.zin==='in'){ keys.push([b.start+TZ,c[0],c[1],c[2]*OV,c[3],'o']); keys.push([b.start+TZ+.4,c[0],c[1],c[2],c[3],'l']); }
    else if(b.zin==='out') keys.push([b.start+TZ,c[0],c[1],c[2],c[3],'l']);
    else if(b.cut) keys.push([b.start,c[0],c[1],c[2],c[3],'l']);
    else keys.push([b.start+(b.arr??(i===0?1.0:.75)),c[0],c[1],c[2],c[3],'l']);
    keys.push([b.zout?b.sEnd:b.sEnd-.05,c2[0],c2[1],c2[2],c2[3],'e']);
  });
  keys.sort((p,q)=>p[0]-q[0]); return keys;
}
for(const ch of CH) ch.keys=camKeys(ch);
function stdCam(ch,t){
  const keys=ch.keys; let a=keys[0],b=keys[keys.length-1];
  if(t>=b[0]) a=b; else if(t>keys[0][0]) for(let i=0;i<keys.length-1;i++) if(t>=keys[i][0]&&t<=keys[i+1][0]){a=keys[i];b=keys[i+1];break;}
  const u=a===b?0:(t-a[0])/(b[0]-a[0]); const k=a===b?0:(a[5]==='l'?u:a[5]==='o'?easeOut(u):ease(u));
  return {x:lerp(a[1],b[1],k)+Math.sin(t*.45)*2.5,y:lerp(a[2],b[2],k)+Math.cos(t*.35)*2,z:Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),k)),r:lerp(a[4],b[4],k)*.2};
}
const projP=(cam,P)=>{ const a=cam.r*Math.PI/180, dx=(P.x-cam.x)*cam.z, dy=(P.y-cam.y)*cam.z; return [W/2+dx*Math.cos(a)-dy*Math.sin(a),H/2+dx*Math.sin(a)+dy*Math.cos(a)]; };
function transitionAt(ch,t){ for(let i=0;i<ch.beats.length-1;i++){ const nx=ch.beats[i+1]; if(nx.zin){ const Ts=ch.beats[i].sEnd; if(t>=Ts&&t<Ts+TZ) return {i,u:(t-Ts)/TZ,kind:nx.zin}; } } return null; }
function dollyCam(ch,i,t){
  const A=ch.beats[i], P=A.zout, Ts=A.sEnd, u=cl((t-Ts)/TZ), e=Math.pow(u,2.3), c0=stdCam(ch,Ts-.001);
  const zE=540/P.r, z=Math.exp(lerp(Math.log(c0.z),Math.log(zE),e)), p0=projP(c0,P);
  const ps=[lerp(p0[0],W/2,e),lerp(p0[1],H/2,e)], r=lerp(c0.r,0,e), a=r*Math.PI/180, dx=ps[0]-W/2, dy=ps[1]-H/2;
  const ix=dx*Math.cos(a)+dy*Math.sin(a), iy=-dx*Math.sin(a)+dy*Math.cos(a), bell=Math.sin(Math.PI*u);
  return {x:P.x-ix/z,y:P.y-iy/z,z,r,z2:c0.z};
}
function camAt(ch,t){ const tr=transitionAt(ch,t); if(!tr) return stdCam(ch,t); return tr.kind==='in'?dollyCam(ch,tr.i,t):stdCam(ch,ch.beats[tr.i].sEnd-.001); }

// ---- defs
window.READY=Promise.all([...['40px Anton','700 40px Caveat','900 40px "Playfair Display"','40px "Special Elite"'].map(f=>document.fonts.load(f,'ABCabc 1667')),...Object.keys(window.IM||{}).map(k=>`assets/${k}.${/^tex\/(sheet|strip)/.test(k)?'webp':'png'}`),'assets/tex/paper_krem.jpg'].map(u=>{ if(typeof u!=='string') return u; const i=new Image();i.src=u;return i.decode().catch(()=>0);}));
function mkDefs(seed){
  let grids=''; for(const k in THEMES){ const th=THEMES[k]; grids+=`<pattern id="grid_${k}" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60,0 L0,0 0,60" fill="none" stroke="${th.grid}" stroke-width="1.6"/></pattern>`; }
  return `${grids}
 <pattern id="tex_krem" width="1024" height="1024" patternUnits="userSpaceOnUse"><image href="assets/tex/paper_krem.jpg" width="1024" height="1024"/></pattern>
 <pattern id="ht" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4.5" cy="4.5" r="2.3" fill="${INK}"/></pattern>
 <pattern id="htS" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3.5" cy="3.5" r="1.4" fill="${INK}"/></pattern>
 <filter id="paperN" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .33 0 0 0 .35 0"/></filter>
 <filter id="sh0" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="3" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".35"/></filter>
 <filter id="sh1" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="8" dy="12" stdDeviation="9" flood-color="#000" flood-opacity=".35"/></filter>
 <filter id="sh2" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="16" dy="26" stdDeviation="17" flood-color="#000" flood-opacity=".38"/></filter>
 <filter id="marker" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".05 .4" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="8"/></filter>
 <filter id="blur4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
 <filter id="blur9" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
 <radialGradient id="vig" cx=".5" cy=".5" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1E1408" stop-opacity=".55"/></radialGradient>
 <radialGradient id="dust"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <linearGradient id="warm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9B8" stop-opacity=".30"/><stop offset=".55" stop-color="#FFE9B8" stop-opacity="0"/><stop offset="1" stop-color="#2B1A08" stop-opacity=".16"/></linearGradient>
 <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <clipPath id="pageClip"><path d="${PAGE_D}"/></clipPath><clipPath id="pageT"><path d="${TORN_FULL}"/></clipPath>`;
}
const PAGE_D=(()=>{const r=rnd(91);let d=`M0,0 L${W},0`;for(let y=0;y<=H;y+=24)d+=` L${f1(W+(r()-.5)*26)},${y}`;return d+` L0,${H}Z`;})();
const TORN_FULL=(()=>{const r=rnd(77),m=22,pts=[];for(let x=-m;x<=W+m;x+=30)pts.push([x,-m+(r()-.5)*14]);for(let y=-m;y<=H+m;y+=30)pts.push([W+m+(r()-.5)*14,y]);for(let x=W+m;x>=-m;x-=30)pts.push([x,H+m+(r()-.5)*14]);for(let y=H+m;y>=-m;y-=30)pts.push([-m+(r()-.5)*14,y]);return 'M'+pts.map(p=>f1(p[0])+','+f1(p[1])).join(' L')+'Z';})();

// ---- one chapter's board (ov: camera override + depth/blur multipliers for transitions)
function frame(ch,t,ov={}){
  T=ch.theme; const cam=ov.cam||camAt(ch,t);
  const P=(d,s)=>`<g transform="translate(${f1(cam.x*(1-d))},${f1(cam.y*(1-d))})">${s}</g>`;
  const par=(cx,cy,d)=>`translate(${f1((cam.x-cx)*(1-d))},${f1((cam.y-cy)*(1-d))})`;
  const base={t,tl:t-ch.start,cam,P,par};
  let g=`<rect x="-3200" y="-3200" width="${ch.board.w+6400}" height="${ch.board.h+6400}" fill="${T.tex?'url(#tex_'+T.tex+')':T.paper}"/>`;
  g+=P(.85,`<rect x="-3200" y="-3200" width="${ch.board.w+6400}" height="${ch.board.h+6400}" fill="url(#grid_${T.name})" opacity="${T.gridOp}"/>`);
  let bg='',mid='',fg='';
  ch.beats.forEach((b,i)=>{ const lead=b.zin?LEAD:(b.cut?CUTLEAD:0); if(t<b.start-lead-.2) return; const l=Math.max(0,t-b.start+lead); const c={...base,l,i,cx:b.at[0],cy:b.at[1]};
    if(b.bg) bg+=`<g transform="${par(b.at[0],b.at[1],.62)}">${b.bg(l,c)}</g>`;
    const nz=ch.beats[i+1]&&(ch.beats[i+1].zin||ch.beats[i+1].cut), dim=nz?1:1-.24*easeOut(K(t,b.end,.7))*(i<ch.beats.length-1?1:0);
    mid+=`<g opacity="${dim.toFixed(2)}">${b.draw(l,c)}</g>`;
    if(b.fg) fg+=`<g transform="${par(b.at[0],b.at[1],1.4)}">${b.fg(l,c)}</g>`; });
  const sc=(k,body,blur)=>(k===1&&!(blur>.3))?body:`<g transform="translate(${f1(cam.x)},${f1(cam.y)}) scale(${k.toFixed(4)}) translate(${f1(-cam.x)},${f1(-cam.y)})"${blur>.3?` style="filter:blur(${blur.toFixed(1)}px)"`:''}>${body}</g>`;
  g+=sc(ov.kb||1,bg,0)+sc(1,mid,ov.blurM||0)+sc(ov.kf||1,fg,ov.blurF||0);
  return `<g transform="translate(${W/2},${H/2}) rotate(${f1(cam.r)}) scale(${cam.z.toFixed(4)}) translate(${f1(-cam.x)},${f1(-cam.y)})">${g}</g>`;
}
// ---- screen-space layers
function dustLayer(t,cam){
  const r=rnd(7); let s='';
  for(let i=0;i<34;i++){ const x0=r()*W, y0=r()*H, vx=(r()-.5)*5, vy=-2-r()*5, sz=3+r()*r()*16, op=.12+r()*.28, d=.15+r()*.35;
    const x=((x0+t*vx-cam.x*d)%W+W)%W, y=((y0+t*vy-cam.y*d)%H+H)%H;
    s+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(sz)}" fill="url(#dust)" opacity="${f1(op*(sz>10?.7:1))}"/>`; }
  return s;
}
function card(ch,tl){
  const c=ch.card; if(!c||tl>ch.intro+.1) return '';
  const inK=ease(K(tl,TR*.55,.95)), outK=ease(K(tl,ch.intro-.85,.8)); if(inK<=0) return '';
  const x=lerp(W/2+1500,W/2,inK)-outK*(W+800), y=540+Math.sin(tl*1.1)*5, rot=-2+(1-inK)*5;
  const size=Math.min(150,1160/(c.title.length*.66)); let s=`<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(rot)})"><g filter="url(#sh2)">${torn(1320,c.sub?430:340,ch.num*13+3,CREAM,12)}</g>`;
  s+=highlight(-560,c.sub?36:46,1120*K(tl,TR*.55+.9,.5),60,1,YEL,-1.2);
  s+=`<text x="0" y="${c.sub?58:68}" text-anchor="middle" font-family="Inter Display" font-weight="900" font-size="${f1(size)}" fill="${INK}" letter-spacing="-3">${c.title}</text>`;
  if(c.sub) s+=`<text x="0" y="${f1(58+size*.34+58)}" text-anchor="middle" font-family="Inter Display" font-weight="700" font-size="42" fill="#555">${c.sub}</text>`;
  return s+`</g>`;
}
function hud(ch,tl,t){
  const a=K(tl,ch.intro-.5,.6); if(a<=0) return '';
  let s=`<g opacity="${a.toFixed(2)}">`;
  s+=`<g transform="translate(70,64)"><g transform="rotate(-2)"><rect x="-14" y="-34" width="${ch.hud.length*21+86}" height="56" fill="${INK}" opacity=".9"/><text x="0" y="6" font-family="Inter Display" font-weight="900" font-size="30" fill="${YEL}" letter-spacing="1.5">${String(ch.num).padStart(2,'0')}</text><text x="52" y="6" font-family="Inter Display" font-weight="800" font-size="28" fill="#fff" letter-spacing="1.5">${ch.hud}</text></g></g>`;
  const x0=W-70-TOTAL_CH*40; for(let i=0;i<TOTAL_CH;i++){ const cur=i+1===ch.num, done=i+1<ch.num; s+=`<rect x="${x0+i*40}" y="${cur?52:56}" width="32" height="${cur?14:8}" rx="3" fill="${cur?(ch.theme.dark?YEL:ch.theme.acc):done?INK:'none'}" stroke="${INK}" stroke-width="2.5" opacity="${cur?1:.75}"/>`; }
  return s+`</g>`;
}
function subtitle(ch,t){
  for(const b of ch.beats){ if(!b.line) continue; const a=b.start+(b.zin?.55:.25),e=b.sEnd-.15; if(t<a||t>e+.12) continue;
    const op=Math.min(K(t,a,.15),1-K(t,e,.12)); const words=b.line.split(' ').map(w=>({m:/^\*\*.*\*\*[.,?!]?$/.test(w),t:w.replace(/\*\*/g,'')}));
    const plain=words.map(w=>w.t).join(' '); let lines=[words];
    if(plain.length>56){ let acc=0,best=0,bd=1e9; words.forEach((w,i)=>{acc+=w.t.length+1; const d=Math.abs(acc-plain.length/2); if(d<bd&&i<words.length-1){bd=d;best=i;}}); lines=[words.slice(0,best+1),words.slice(best+1)]; }
    const size=40,lh=52,hh=lines.length*lh+30,mw=Math.max(...lines.map(l=>l.map(w=>w.t).join(' ').length)),ww=mw*size*.56+80,y=984-hh/2;
    let g=`<g opacity="${op.toFixed(3)}" transform="translate(0,${f1((1-easeOut(K(t,a,.25)))*14)})"><rect x="${960-ww/2}" y="${y}" width="${ww}" height="${hh}" rx="14" fill="#141414" opacity=".9"/>`;
    lines.forEach((l,i)=>{ g+=`<text x="960" y="${f1(y+15+size*.95+i*lh)}" text-anchor="middle" font-family="Inter Display" font-weight="800" font-size="${size}" fill="#fff">${l.map((w,j)=>`<tspan fill="${w.m?YEL:'#fff'}">${w.t}${j<l.length-1?' ':''}</tspan>`).join('')}</text>`; }); 
    return g+`</g>`; }
  return '';
}
// one complete 1920x1080 picture: body + chrome + print overlays (o.torn: torn-paper plane with cream edge)
function compose(ch,t,body,cam,o={}){
  T=ch.theme; const tl=t-ch.start, seed=3;
  let s=`<rect width="${W}" height="${H}" fill="${T.paper}"/>${body}`;
  if(o.chrome!==false) s+=card(ch,tl)+hud(ch,tl,t)+subtitle(ch,t);
  s+=`<rect width="${W}" height="${H}" fill="url(#ht)" opacity=".035" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" filter="url(#paperN)" opacity="${T.dark?.3:.36}" style="mix-blend-mode:multiply"/>`;
  s+=`<g style="mix-blend-mode:screen">${dustLayer(t,cam)}</g><rect width="${W}" height="${H}" fill="url(#warm)" style="mix-blend-mode:soft-light"/>`;
  s+=`<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  const fo=Math.max(1-K(t,0,.7),K(t,TOTAL-.9,.9)); if(fo>0&&o.fade!==false) s+=`<rect width="${W}" height="${H}" fill="#000" opacity="${fo.toFixed(3)}"/>`;
  if(o.flash>0) s+=`<rect width="${W}" height="${H}" fill="#fff" opacity="${o.flash.toFixed(3)}"/>`;
  if(o.torn) s=`<g clip-path="url(#pageT)">${s}</g><path d="${TORN_FULL}" fill="none" stroke="#FBF8F1" stroke-width="18" clip-path="url(#pageT)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible;display:block"><defs>${mkDefs(seed)}</defs>${s}</svg>`;
}
const layer=(svg,style='')=>`<div style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:50% 50%;${style}">${svg}</div>`;
window.render=t=>{
  const idx=chAt(t), ch=CH[idx], tl=t-ch.start; T=ch.theme;
  const tr=transitionAt(ch,t); let html='';
  const cutB=ch.beats.find(b=>b.cut&&t>=b.start-1e-6&&t<b.start+.14), flash=cutB?.18*Math.max(0,1-(t-cutB.start)/.14):0;
  if(!tr){
    const cam=camAt(ch,t); let body=frame(ch,t);
    if(idx>0&&tl<TR){ const prev=CH[idx-1], k=ease(tl/TR), dx=-k*(W+180); const old=frame(prev,prev.end-.02);
      body+=`<g transform="translate(${f1(dx)},0)"><g filter="url(#sh2)"><path d="${PAGE_D}" fill="${prev.theme.paper}"/></g><g clip-path="url(#pageClip)">${old}</g></g>`; }
    html=layer(compose(ch,t,body,cam,{flash}));
  } else {
    const A=ch.beats[tr.i], B=ch.beats[tr.i+1], u=tr.u, P=A.zout, F=B.cam, dir=tr.i%2?-1:1;
    if(tr.kind==='in'){
      const camA=camAt(ch,t), z2=camA.z2, kf=Math.pow(camA.z/z2,.5), kb=Math.pow(camA.z/z2,-.3);
      const bodyA=frame(ch,t,{cam:camA,kf,kb,blurF:sm(0,.9,u)*5,blurM:sm(.5,1,u)*3});
      const camB={x:F[0],y:F[1],z:F[2]*OV,r:F[3]}, bodyB=frame(ch,t,{cam:camB});
      const ps=projP(camA,P), e=easeOut(u), s=Math.exp(lerp(Math.log(.2),0,e)), th=lerp(22,0,e)*dir;
      html=layer(compose(ch,t,bodyA,camA,{}))+layer(compose(ch,t,bodyB,camB,{chrome:false,torn:true,fade:false}),`transform:translate(${f1(ps[0]-W/2)}px,${f1(ps[1]-H/2)}px) perspective(1500px) rotateY(${th.toFixed(2)}deg) scale(${s.toFixed(4)});filter:drop-shadow(0 18px 24px rgba(0,0,0,.5));`);
    } else {
      const camA=camAt(ch,t), e=ease(u), zB=lerp(F[2]*.9,F[2],easeOut(u)), camB={x:F[0],y:F[1],z:zB,r:F[3]};
      const bodyA=frame(ch,t,{cam:camA}), bodyB=frame(ch,t,{cam:camB});
      const p0=projP(camA,P), s=lerp(1,.3,e), th=lerp(0,-32,e)*dir, op=1-sm(.65,1,u);
      html=layer(compose(ch,t,bodyB,camB,{}))+layer(compose(ch,t,bodyA,camA,{chrome:false,torn:true,fade:false}),`transform:translate(${f1(lerp(0,p0[0]-W/2,e))}px,${f1(lerp(0,p0[1]-H/2,e)-e*60)}px) perspective(1500px) rotateY(${th.toFixed(2)}deg) rotateZ(${f1(-e*3*dir)}deg) scale(${s.toFixed(4)});opacity:${op.toFixed(3)};filter:drop-shadow(0 22px 28px rgba(0,0,0,.5));`);
    }
  }
  document.getElementById('root').innerHTML=`<div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#000">${html}</div>`;
};
render(+(new URLSearchParams(location.search).get('t')||3));
