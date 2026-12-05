// ===== pilot.js — Hook (segmen 1) gaya Vox: paper cutout foto arsip, teks minimal, ritme dari narasi
const W=1280,H=720;
const C={ink:'#12151c',navy:'#1a2334',paper:'#ece3cf',paper2:'#e3d5b6',env:'#e6d8b8',red:'#cf3a25',cream:'#f6f0e2',yel:'#f0c43f',grid:'#9fb0b8'};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const K=(t,a,d)=>clamp((t-a)/d);
const lerp=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-Math.pow(1-k,3), ei=k=>k*k*k, eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const eob=k=>{const c=1.6;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);};
function rnd(seed){let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
const f1=x=>(+x).toFixed(1);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
// stop-motion "boil": berubah 12x per detik
function boil(t,seed,a=1){const r=rnd(seed*131+Math.floor(t*12));return{x:(r()-.5)*1.4*a,y:(r()-.5)*1.4*a,r:(r()-.5)*.7*a};}

// ---------- aset
const IMG={tel1:[269,376],lustig2:[312,528],biz3:[175,571],tower09:[162,480],police:[382,759],biz1:[179,546]};
const PH={mansion:[730,450],hotel:[410,430],woolworth:[450,920],peace:[960,640],scrap:[1024,758],clipping:[460,469],cell:[700,920],concorde:[405,415],crillon:[984,650],leviathan:[408,394],prague:[984,714],nyc:[520,373],map:[1720,1260],durandelle:[1920,2443],eiffel1889:[640,522],eiffel1909:[1024,823],eiffelB:[743,1024],paris1920b:[640,474]};

// ---------- primitives
const DEFS=`<defs>
<filter id="stk" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="${C.cream}"/><feComposite in2="d" operator="in" result="w"/><feGaussianBlur in="d" stdDeviation="6" result="b"/><feOffset in="b" dx="5" dy="9" result="o"/><feFlood flood-color="#000" flood-opacity=".38"/><feComposite in2="o" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="shd" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="5"/><feOffset dx="4" dy="8" result="o"/><feFlood flood-color="#000" flood-opacity=".33"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="bw" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0.07 0.97"/><feFuncG type="table" tableValues="0.07 0.95"/><feFuncB type="table" tableValues="0.09 0.90"/></feComponentTransfer></filter>
<filter id="sil" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.07  0 0 0 0 0.08  0 0 0 0 0.11  0 0 0 1 0"/></filter>
<filter id="duoN" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0.08 0.95"/><feFuncG type="table" tableValues="0.12 0.91"/><feFuncB type="table" tableValues="0.21 0.83"/></feComponentTransfer></filter>
<filter id="sep" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0.10 0.96"/><feFuncG type="table" tableValues="0.07 0.88"/><feFuncB type="table" tableValues="0.05 0.74"/></feComponentTransfer></filter>
<radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient>
<linearGradient id="capg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
</defs>`;
const bg=col=>`<rect x="-400" y="-400" width="${W+800}" height="${H+800}" fill="${col}"/>`;
// foto memenuhi kotak (slice)
function photo(src,x,y,w,h,filter='duoN',align='xMidYMid'){return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 ${PH[src][0]} ${PH[src][1]}" preserveAspectRatio="${align} slice"><image href="img/${src}.jpg" width="${PH[src][0]}" height="${PH[src][1]}" filter="url(#${filter})"/></svg>`;}
// cutout: bottom-center di (cx,by), tinggi h
function cut(name,cx,by,h,o={}){const [iw,ih]=IMG[name];const w=h*iw/ih;const b=o.t!=null?boil(o.t,o.seed||1,o.boil??1):{x:0,y:0,r:0};
  const fl=o.flip?` translate(${f1(w)} 0) scale(-1 1)`:'';
  let im=`<image href="cut/${name}.png" width="${f1(w)}" height="${f1(h)}" filter="url(#${o.sil?'sil':'bw'})"/>`;
  if(o.mix!=null) im=`<image href="cut/${name}.png" width="${f1(w)}" height="${f1(h)}" filter="url(#bw)"/><g opacity="${f1(1-o.mix)}"><image href="cut/${name}.png" width="${f1(w)}" height="${f1(h)}" filter="url(#sil)"/></g>`;
  return `<g transform="translate(${f1(cx-w/2+b.x)} ${f1(by-h+b.y)}) rotate(${f1((o.rot||0)+b.r)} ${f1(w/2)} ${f1(h)})${fl}" opacity="${o.op??1}"><g filter="url(#stk)">${im}</g></g>`;}
// kertas sobek (polygon bergerigi)
function torn(x,y,w,h,seed,fill,o={}){const r=rnd(seed);const j=o.j??3;const P=[];const n=Math.max(4,Math.round(w/14)),m=Math.max(3,Math.round(h/14));
  for(let i=0;i<=n;i++)P.push([x+w*i/n,y+(r()-.5)*j*(o.tt?2:1)]);for(let i=1;i<=m;i++)P.push([x+w+(r()-.5)*j*(o.rr?2.4:1),y+h*i/m]);
  for(let i=n-1;i>=0;i--)P.push([x+w*i/n,y+h+(r()-.5)*j*(o.bb?2.4:1)]);for(let i=m-1;i>0;i--)P.push([x+(r()-.5)*j*(o.ll?2.4:1),y+h*i/m]);
  return `<polygon points="${P.map(p=>f1(p[0])+','+f1(p[1])).join(' ')}" fill="${fill}"/>`;}
// label potongan kertas berisi teks
function strip(txt,x,y,size,o={}){const font=o.font||'Archivo Black';const cw=o.cw||(font==='Special Elite'?.6:.74);const w=txt.length*size*cw+size*1.1,h=size*1.55;
  const ax=o.anchor==='middle'?-w/2:o.anchor==='end'?-w:0;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${o.rot||0})" opacity="${o.op??1}"><g filter="url(#shd)">${torn(ax,-h/2,w,h,o.seed||txt.length,o.bg||C.cream,{j:4,ll:1,rr:1})}</g><text x="${f1(ax+size*.55)}" y="${f1(size*.36)}" font-family="${font}" font-size="${size}" fill="${o.col||C.ink}" letter-spacing="${o.ls??.5}">${esc(txt)}</text></g>`;}
const typed=(s,k)=>s.slice(0,Math.round(s.length*clamp(k)));
function text(s,x,y,size,o={}){return `<text x="${f1(x)}" y="${f1(y)}" font-family="${o.font||'Archivo Black'}" font-size="${size}" fill="${o.col||C.ink}" text-anchor="${o.anchor||'start'}" letter-spacing="${o.ls??0}" ${o.rot?`transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"`:''} opacity="${o.op??1}" ${o.weight?`font-weight="${o.weight}"`:''}>${esc(s)}</text>`;}
// coretan spidol (path digambar progresif)
function stroke(d,len,k,col=C.red,w=12,op=.95){if(k<=0)return'';return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${len}" stroke-dashoffset="${f1(len*(1-clamp(k)))}" opacity="${op}"/>`;}
function bigX(cx,cy,w,h,t0,t){const a=`M${cx-w/2},${cy-h/2} Q${cx-w*.1},${cy-h*.04} ${cx+w/2},${cy+h/2}`,b=`M${cx+w/2},${cy-h/2} Q${cx+w*.06},${cy+h*.08} ${cx-w/2},${cy+h/2}`;const L=Math.hypot(w,h)*1.08;
  return stroke(a,L,K(t,t0,.16),C.red,16)+stroke(b,L,K(t,t0+.18,.16),C.red,16);}
function scribbleCircle(cx,cy,rx,ry,k,seed=3){const r=rnd(seed);let d='';const N=46;for(let i=0;i<=N;i++){const a=-1.9+i/N*Math.PI*2.25;const rr=1+(r()-.5)*.06;const X=cx+Math.cos(a)*rx*rr,Y=cy+Math.sin(a)*ry*rr;d+=(i?'L':'M')+f1(X)+','+f1(Y);}return stroke(d,Math.PI*(rx+ry)*1.2,k,C.red,7);}
function hand(s,x,y,size,k,o={}){if(k<=0)return'';const w=s.length*size*.5+20;const id='h'+Math.round(x)+'_'+Math.round(y);
  return `<clipPath id="${id}"><rect x="${f1(x-10)}" y="${f1(y-size)}" width="${f1(w*clamp(k))}" height="${f1(size*1.5)}"/></clipPath><g clip-path="url(#${id})">${text(s,x,y,size,{font:'Caveat',col:o.col||C.red,weight:700,rot:o.rot||0})}</g>`;}
function stamp(s,x,y,size,k,rot=-8,col=C.red){if(k<=0)return'';const sc=lerp(1.7,1,eo(k));const w=s.length*size*.74+size*.9,h=size*1.45;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${f1(sc)})" opacity="${f1(Math.min(1,k*3)*.92)}"><rect x="${f1(-w/2)}" y="${f1(-h/2)}" width="${f1(w)}" height="${f1(h)}" fill="none" stroke="${col}" stroke-width="${size*.11}" rx="4"/><text x="0" y="${f1(size*.36)}" text-anchor="middle" font-family="Archivo Black" font-size="${size}" fill="${col}" letter-spacing="2">${s}</text></g>`;}
function pin(x,y){return `<circle cx="${x}" cy="${y}" r="7" fill="${C.red}" filter="url(#shd)"/><circle cx="${x-2}" cy="${y-2}" r="2.2" fill="#fff" opacity=".6"/>`;}

// amplop: flapK 0=tertutup 1=terbuka, letterK 0..1 surat keluar
function envelope(x,y,w,h,rot,flapK,letterK,label){const hw=w/2,hh=h/2;const fy=-hh+h*.56*(1-2*eio(flapK));
  const back=`<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" fill="#d4c39c"/>`;
  const ly=-hh+h*.08-letterK*h*.78;
  const letter=`<g><rect x="${f1(-hw*.86)}" y="${f1(ly)}" width="${f1(w*.86)}" height="${f1(h*.92)}" fill="${C.cream}"/>
   ${text('CONFIDENTIEL',-hw*.72,ly+h*.17,h*.09,{font:'Special Elite',col:C.red,ls:3})}
   ${[0,1,2,3].map(i=>`<rect x="${f1(-hw*.72)}" y="${f1(ly+h*(.27+i*.1))}" width="${f1(w*(i==3?.4:.68))}" height="${f1(h*.025)}" fill="#8d8a80"/>`).join('')}</g>`;
  const front=`<polygon points="${-hw},${-hh} 0,${f1(h*.08)} ${hw},${-hh} ${hw},${hh} ${-hw},${hh}" fill="${C.env}"/><polyline points="${-hw},${hh} ${f1(-hw*.1)},${f1(h*.02)}" stroke="#c8b78f" stroke-width="2" fill="none"/><polyline points="${hw},${hh} ${f1(hw*.1)},${f1(h*.02)}" stroke="#c8b78f" stroke-width="2" fill="none"/>`;
  const flap=`<polygon points="${-hw},${-hh} ${hw},${-hh} 0,${f1(fy)}" fill="${flapK<.5?'#eadfc4':'#d9c9a3'}" stroke="#c8b78f" stroke-width="1.5"/>`;
  const seal=flapK<.35?`<circle cx="0" cy="${f1(fy-h*.03)}" r="${f1(h*.075)}" fill="#a8261a"/><circle cx="0" cy="${f1(fy-h*.03)}" r="${f1(h*.05)}" fill="none" stroke="#7d1a11" stroke-width="2"/>`:'';
  const lab=label?text(label,0,hh-h*.2,h*.15,{font:'Caveat',col:C.ink,anchor:'middle',weight:700,rot:-3}):'';
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><g filter="url(#shd)">${back}${flapK>=.5?flap:''}${letter}${front}${flapK<.5?flap:''}${seal}</g>${lab}</g>`;}
function bill(x,y,rot,s=1){return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s})" filter="url(#shd)"><rect x="-80" y="-40" width="160" height="80" fill="#d9d2b0" stroke="#5f6b4e" stroke-width="2"/><rect x="-72" y="-32" width="144" height="64" fill="none" stroke="#7d8a68" stroke-width="1.5"/><ellipse cx="0" cy="0" rx="24" ry="27" fill="#c4c39c" stroke="#5f6b4e" stroke-width="1.5"/>${text('1000',-62,-12,15,{col:'#4c5840'})}${text('1000',62,26,15,{col:'#4c5840',anchor:'end'})}${text('FRANCS',0,31,11,{font:'Special Elite',col:'#4c5840',anchor:'middle',ls:2})}</g>`;}

