// ===== lib.js — helpers + collage pieces + illustrations (all SVG strings)
const W=1920,H=1080;
const INK='#161616',YEL='#FFD84A',RED='#E2412F',BLUE='#2F5FD0',GREEN='#2E8B57',ORG='#E8892B',CREAM='#FBF8F1';
const cl=(u,a=0,b=1)=>Math.min(Math.max(u,a),b);
const ease=u=>{u=cl(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2};
const easeOut=u=>1-(1-cl(u))**3;
const easeIn=u=>cl(u)**3;
const back=(u,k=1.6)=>{u=cl(u)-1;return 1+(k+1)*u**3+k*u**2};
const K=(t,t0,d)=>cl((t-t0)/d);
const lerp=(a,b,k)=>a+(b-a)*k;
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const rnd=seed=>{let r=seed;return()=>{r=(r*9301+49297)%233280;return r/233280}};
const f1=v=>(+v).toFixed(1);
const THEMES={
  krem:{name:'krem',paper:'#EEE6D6',tex:'krem',grid:'#CFC4AE',gridOp:.32,acc:RED,dark:false},
  biru:{name:'biru',paper:'#D5E3EF',grid:'#9DB8D3',gridOp:.7,acc:BLUE,dark:false},
  kraft:{name:'kraft',paper:'#CDAA78',grid:'#B38F5B',gridOp:.45,acc:'#8A3B22',dark:false},
  gelap:{name:'gelap',paper:'#2A2824',grid:'#3C3A34',gridOp:.9,acc:YEL,dark:true},
  tua:{name:'tua',paper:'#E3D2A8',grid:'#C8B27E',gridOp:.5,acc:'#8A3B22',dark:false}
};
let T=THEMES.krem;

// ---------- paper pieces
function torn(w,h,seed,fill,amp=10){
  const r=rnd(seed), step=22, pts=[];
  for(let x=-w/2;x<=w/2;x+=step) pts.push([x,-h/2+(r()-.5)*amp]);
  for(let y=-h/2;y<=h/2;y+=step) pts.push([w/2+(r()-.5)*amp,y]);
  for(let x=w/2;x>=-w/2;x-=step) pts.push([x,h/2+(r()-.5)*amp]);
  for(let y=h/2;y>=-h/2;y-=step) pts.push([-w/2+(r()-.5)*amp,y]);
  return `<path d="M${pts.map(p=>f1(p[0])+','+f1(p[1])).join(' L')}Z" fill="${fill}"/>`;
}
function tape(x,y,w,rot,op=.82){ return `<rect x="${x-w/2}" y="${y-18}" width="${w}" height="36" fill="#F3E7C2" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>`; }
// white-bordered torn cut-out that drops in. o.sh: shadow depth 0/1/2, o.bg border colour
function cutout(x,y,w,h,rot,inner,k,seed=7,o={}){
  if(k<=0) return ''; const s=lerp(1.22,1,easeOut(k)), a=Math.min(1,k*2.2), sh=o.sh??1;
  return `<g transform="translate(${x},${y}) rotate(${f1(rot+(1-easeOut(k))*5)}) scale(${s.toFixed(3)})" opacity="${a.toFixed(2)}"><g filter="url(#sh${sh})">${torn(w+28,h+28,seed,o.bg||CREAM)}</g><g>${inner}</g></g>`;
}
function win(id,w,h,content){ return `<clipPath id="${id}"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${content}</g>`; }
function highlight(x,y,w,h,k,col=YEL,rot=-1.5){ if(k<=0) return ''; return `<rect x="${x}" y="${y}" width="${f1(w*easeOut(k))}" height="${h}" fill="${col}" opacity=".92" filter="url(#marker)" transform="rotate(${rot} ${x} ${y})"/>`; }
function bigText(txt,x,y,size,k,o={}){
  if(k<=0) return ''; const p=back(k);
  return `<g transform="translate(${x},${y}) rotate(${o.rot??-2}) scale(${p.toFixed(3)})" opacity="${Math.min(1,k*3).toFixed(2)}"><text text-anchor="${o.anchor||'middle'}" font-family="${o.font||'Inter Display'}" font-weight="${o.wt||900}" font-size="${size}" fill="${o.col||INK}" letter-spacing="${o.ls??-2}">${txt}</text></g>`;
}
function label(txt,x,y,k,o={}){
  if(k<=0) return ''; const size=o.size||40, w=txt.length*size*.6+40;
  return `<g transform="translate(${x},${y}) rotate(${o.rot??-3}) scale(${back(k).toFixed(3)})"><rect x="${-w/2}" y="${-size*.85}" width="${w}" height="${size*1.35}" fill="${o.bg||INK}"/><text x="0" y="${size*.12}" text-anchor="middle" font-family="Inter Display" font-weight="900" font-size="${size}" fill="${o.col||'#fff'}" letter-spacing="1">${txt}</text></g>`;
}
function scribbleCircle(cx,cy,rx,ry,k,rot=-8,col=RED,sw=10){
  if(k<=0) return ''; const L=2*Math.PI*Math.sqrt((rx*rx+ry*ry)/2)*1.15;
  return `<path d="M${cx+rx},${cy-6} A${rx},${ry} 0 1,1 ${cx+rx-8},${cy-22} L${cx+rx+14},${cy-40}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${f1(L*(1-k))}" transform="rotate(${rot} ${cx} ${cy})" filter="url(#marker)"/>`;
}
function underline(x,y,w,k,col=RED,sw=9){ if(k<=0) return ''; return `<path d="M${x},${y} q${w*.25},-10 ${w*.5},0 t${w*.5},-4" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${w*1.2}" stroke-dashoffset="${f1(w*1.2*(1-easeOut(k)))}" filter="url(#marker)"/>`; }
function pin(x,y,s=1,col=RED){ return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="2" rx="12" ry="4" fill="#0004"/><path d="M0,0 C-18,-24 -18,-44 0,-46 C18,-44 18,-24 0,0Z" fill="${col}" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="-31" r="7" fill="#fff"/></g>`; }
function pulse(x,y,t,col=RED,r0=14,r1=70,n=2){ let s=''; for(let i=0;i<n;i++){ const u=((t*.7+i/n)%1); s+=`<circle cx="${x}" cy="${y}" r="${f1(lerp(r0,r1,u))}" fill="none" stroke="${col}" stroke-width="${f1(5*(1-u))}" opacity="${f1(1-u)}"/>`; } return s; }
// quadratic route from a to b, bulging by `bend`. returns svg + head point
function route(a,b,bend,k,col=RED,sw=5){
  if(k<=0) return {svg:'',pt:a};
  const cx=(a[0]+b[0])/2, cy=(a[1]+b[1])/2-bend, e=easeOut(k);
  const q=(u,i)=>(1-u)*(1-u)*a[i]+2*(1-u)*u*(i?cy:cx)+u*u*b[i];
  const pts=[]; for(let i=0;i<=24;i++){const u=i/24*e; pts.push(f1(q(u,0))+','+f1(q(u,1)));}
  return {svg:`<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="2 14" stroke-linecap="round"/>`,pt:[q(e,0),q(e,1)]};
}
function arrow(x1,y1,x2,y2,k,col=RED,sw=9){
  if(k<=0) return ''; const e=easeOut(k), x=lerp(x1,x2,e), y=lerp(y1,y2,e), a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
  return `<line x1="${x1}" y1="${y1}" x2="${f1(x)}" y2="${f1(y)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`+(k>.85?`<polygon points="0,0 -26,-15 -26,15" fill="${col}" transform="translate(${f1(x)},${f1(y)}) rotate(${f1(a)})"/>`:'');
}
function seal(x,y,r,col,k){
  if(k<=0) return ''; const s=back(k,2.2), pts=[]; for(let i=0;i<28;i++){const a=i/28*Math.PI*2, rr=r*(i%2?.9:1.02); pts.push(f1(rr*Math.cos(a))+','+f1(rr*Math.sin(a)));}
  return `<g transform="translate(${x},${y}) scale(${s.toFixed(3)})"><g filter="url(#sh0)"><polygon points="${pts.join(' ')}" fill="${col}"/></g><circle r="${r*.66}" fill="none" stroke="#0005" stroke-width="3"/><circle r="${r*.66}" fill="none" stroke="#fff3" stroke-width="2" transform="translate(-1.5,-1.5)"/><path d="M${-r*.3},${r*.1} L0,${-r*.35} L${r*.3},${r*.1} L${r*.15},${r*.3} L${-r*.15},${r*.3}Z" fill="#0004"/></g>`;
}

// ---------- illustrations
function galleon(s=1,col='#2B2620',flip=1){
  return `<g transform="scale(${s*flip},${s})"><path d="M-110,0 Q-95,48 -40,56 L60,56 Q110,48 128,-14 L96,-10 L-96,-10Z" fill="${col}"/><path d="M-100,-14 L-122,-34 L-96,-24Z" fill="${col}"/>
  <line x1="-40" y1="-10" x2="-40" y2="-150" stroke="${col}" stroke-width="7"/><line x1="15" y1="-10" x2="15" y2="-175" stroke="${col}" stroke-width="7"/><line x1="70" y1="-10" x2="70" y2="-120" stroke="${col}" stroke-width="6"/>
  <path d="M-76,-136 Q-40,-116 -4,-136 L-4,-62 Q-40,-46 -76,-62Z" fill="#F2E7C9" stroke="${col}" stroke-width="4"/><path d="M-26,-160 Q15,-138 56,-160 L56,-74 Q15,-54 -26,-74Z" fill="#F2E7C9" stroke="${col}" stroke-width="4"/><path d="M40,-108 Q70,-92 100,-108 L100,-50 Q70,-36 40,-50Z" fill="#F2E7C9" stroke="${col}" stroke-width="4"/>
  <path d="M15,-175 l34,10 l-34,10z" fill="${RED}"/></g>`;
}
function compass(r,col='#00000022',sw=3){
  let s=`<circle r="${r}" fill="none" stroke="${col}" stroke-width="${sw}"/><circle r="${r*.78}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="4 10"/>`;
  for(let i=0;i<8;i++){ const a=i*Math.PI/4, L=i%2?r*.55:r*.95, w=r*.09; s+=`<polygon points="0,0 ${f1(Math.cos(a-.2)*w*3)},${f1(Math.sin(a-.2)*w*3)} ${f1(Math.cos(a)*L)},${f1(Math.sin(a)*L)} ${f1(Math.cos(a+.2)*w*3)},${f1(Math.sin(a+.2)*w*3)}" fill="${col}"/>`; }
  return s;
}
function contour(seed,w,h,n,col){ const r=rnd(seed); let s=''; for(let i=0;i<n;i++){ const y=-h/2+i*h/n, ph=r()*6; let d=`M${-w/2},${f1(y)}`; for(let x=-w/2;x<=w/2;x+=60) d+=` L${x},${f1(y+Math.sin(x/160+ph+i)*26)}`; s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>`; } return s; }
// world map (equirect, lon -170..190 -> x -550..550 for w=1100)
const WS=1100/360, WX=lon=>(lon-10)*WS, WY=lat=>-(lat-15)*WS;
function worldInner(w=1100,h=440,seed=3){
  let land=''; for(const ring of Object.values(WORLD)) land+='M'+ring.map(([a,b])=>f1(WX(a))+','+f1(WY(b))).join(' L')+'Z ';
  let grat=''; for(let lo=-150;lo<=180;lo+=30) grat+=`<line x1="${f1(WX(lo))}" y1="${-h/2}" x2="${f1(WX(lo))}" y2="${h/2}" stroke="#7aa0c2" stroke-width="1.5" opacity=".5"/>`;
  for(let la=-40;la<=80;la+=20) grat+=`<line x1="${-w/2}" y1="${f1(WY(la))}" x2="${w/2}" y2="${f1(WY(la))}" stroke="#7aa0c2" stroke-width="1.5" opacity=".5"/>`;
  return `<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="#DCE8F2"/>${grat}<path d="${land}" fill="#C9BFA6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="${land}" fill="url(#htS)" opacity=".35"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="url(#htS)" opacity=".08"/>`;
}
// SE-Asia mini map for insets (lon 92..143)
const MX=lon=>(lon-117.5)*22.745, MY=lat=>-(lat+1.05)*22.745;
const ID_KEYS=['sumatra','java','nusa','timor','halmahera','borneo','sulawesi','papua'];
const ringD=(ring,fx,fy)=>'M'+ring.map(([a,b])=>f1(fx(a))+','+f1(fy(b))).join(' L')+'Z ';
function seaInner(w,h,bx,by,k=1){ // scaled SE Asia close-up, centred; returns {svg,fx,fy}
  const sc=w/1160, fx=lon=>MX(lon)*sc, fy=lat=>MY(lat)*sc;
  const id=ID_KEYS.map(n=>ringD(WORLD[n],fx,fy)).join(''), other=Object.keys(WORLD).filter(n=>!ID_KEYS.includes(n)).map(n=>ringD(WORLD[n],fx,fy)).join('');
  return `<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="#DCE8F2"/><path d="${other}" fill="#CFC6B2" stroke="${INK}" stroke-width="2"/><path d="${id}" fill="#E8B96A" stroke="${INK}" stroke-width="2.5"/><path d="${id}" fill="url(#htS)" opacity=".3"/>`;
}
function skyline(w,h,seed=5,par=null){
  const r=rnd(seed), wy=h*.2; let sky=`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="#F3DDB2"/><circle cx="${w*.2}" cy="${-h*.12}" r="${h*.16}" fill="#F4A94E"/><circle cx="${w*.2}" cy="${-h*.12}" r="${h*.22}" fill="#F4A94E" opacity=".25"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="url(#htS)" opacity=".1"/>`;
  let far='',near='',mid='';
  for(let x=-w/2-20;x<w/2+20;x+=38){ const bh=80+r()*170; far+=`<rect x="${x}" y="${wy-bh}" width="36" height="${bh}" fill="#B9A78D"/>`; }
  for(let x=-w/2-20;x<w/2+20;x+=58){ const bh=110+r()*230; mid+=`<rect x="${x}" y="${wy-bh}" width="54" height="${bh}" fill="#7C6D5B"/>`; if(r()>.6) mid+=`<rect x="${x+14}" y="${wy-bh-40}" width="26" height="42" fill="#7C6D5B"/>`; }
  for(let x=-w/2;x<w/2;x+=86){ const bh=140+r()*260; near+=`<rect x="${x}" y="${wy-bh}" width="80" height="${bh}" fill="#38312A"/>`; for(let yy=wy-bh+16;yy<wy-14;yy+=26) for(let xx=x+10;xx<x+72;xx+=18) if(r()>.62) near+=`<rect x="${xx}" y="${yy}" width="8" height="12" fill="#F5C65A" opacity=".9"/>`; }
  // spire
  near+=`<polygon points="${w*.05},${wy-330} ${w*.05+34},${wy-330} ${w*.05+22},${wy-430} ${w*.05+12},${wy-430}" fill="#38312A"/><rect x="${w*.05-6}" y="${wy-345}" width="46" height="345" fill="#38312A"/><line x1="${w*.05+17}" y1="${wy-430}" x2="${w*.05+17}" y2="${wy-480}" stroke="#38312A" stroke-width="4"/>`;
  let sea=`<rect x="${-w/2}" y="${wy}" width="${w}" height="${h/2-wy}" fill="#6E8FA8"/><rect x="${-w/2}" y="${wy}" width="${w}" height="${h/2-wy}" fill="url(#htS)" opacity=".25"/>`;
  return {sky,far,mid,near,sea,wy};
}
// Banda islands (illustrative, approximate). returns inner svg for a w×h window
function bandaInner(w,h,t,k){
  const sc=w/1000; const P=(x,y)=>`translate(${f1(x*sc)},${f1(y*sc)})`;
  const isl=(x,y,rx,ry,rot,seed,col='#E8C77C')=>{ const r=rnd(seed); let pts=[]; for(let i=0;i<22;i++){const a=i/22*Math.PI*2, m=1+(r()-.5)*.28; pts.push(f1(Math.cos(a)*rx*m*sc)+','+f1(Math.sin(a)*ry*m*sc));} return `<g transform="${P(x,y)} rotate(${rot})"><polygon points="${pts.join(' ')}" fill="#F6E8BC" stroke="#C9A85A" stroke-width="${f1(14*sc)}" stroke-linejoin="round"/><polygon points="${pts.join(' ')}" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><polygon points="${pts.join(' ')}" fill="url(#htS)" opacity=".25"/></g>`; };
  let s=`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="#8FC7D2"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="url(#htS)" opacity=".12"/>`;
  for(let i=0;i<9;i++){ const y=-h/2+30+i*h/9, ph=i*1.3; let d=`M${-w/2},${f1(y)}`; for(let x=-w/2;x<=w/2;x+=50) d+=` L${x},${f1(y+Math.sin(x/70+ph+t*.8)*6)}`; s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".45"/>`; }
  s+=isl(-400,-33,52,50,0,11)+isl(-233,-67,64,58,20,12)+isl(217,-67,118,38,-12,13)+isl(-133,133,56,46,0,14)+isl(210,150,210,46,-8,15,'#E0B866');
  // volcano
  s+=`<g transform="${P(100,-50)}"><circle r="${f1(66*sc)}" fill="#F6E8BC" stroke="#C9A85A" stroke-width="${f1(14*sc)}"/><circle r="${f1(66*sc)}" fill="#C79A58" stroke="${INK}" stroke-width="3"/><polygon points="${f1(-44*sc)},${f1(18*sc)} 0,${f1(-56*sc)} ${f1(44*sc)},${f1(18*sc)}" fill="#7A5A3A" stroke="${INK}" stroke-width="3"/></g>`;
  for(let i=0;i<4;i++){ const u=((t*.35+i/4)%1); s+=`<circle cx="${f1((100+u*40)*sc)}" cy="${f1((-110-u*120)*sc)}" r="${f1((14+u*34)*sc)}" fill="#fff" opacity="${f1(.7*(1-u))}"/>`; }
  return s;
}
function bandaLabels(t,sc){ return ''; }
// nutmeg fruit splitting open (k 0..1)
function nutmegFruit(k,s=1){
  const e=ease(k), g=e*78, rot=e*13;
  const nut=`<g><ellipse cx="0" cy="8" rx="74" ry="92" fill="#E8483A" stroke="#7A1C14" stroke-width="5"/><ellipse cx="0" cy="8" rx="74" ry="92" fill="url(#htS)" opacity=".25"/>
   <ellipse cx="0" cy="10" rx="50" ry="66" fill="#6B3E1E" stroke="#2E1A0C" stroke-width="5"/><path d="M-30,-30 Q-6,-10 -18,20 T-8,56 M6,-44 Q26,-14 10,16 T22,52" fill="none" stroke="#3E2410" stroke-width="3.5" opacity=".7"/>
   ${[-1,0,1].map(i=>`<path d="M${i*34},-84 Q${i*62},-20 ${i*30},70 Q${i*46},20 ${i*34},-84Z" fill="#D12A22" stroke="#7A1C14" stroke-width="3.5"/>`).join('')}</g>`;
  const half=(side)=>`<g transform="translate(${side*g},0) rotate(${side*rot})"><path d="M0,-104 C${side*78},-100 ${side*106},-30 ${side*92},34 C${side*80},92 ${side*34},116 0,116 Z" fill="#DCCB6B" stroke="${INK}" stroke-width="5"/><path d="M0,-104 C${side*78},-100 ${side*106},-30 ${side*92},34 C${side*80},92 ${side*34},116 0,116 Z" fill="url(#htS)" opacity=".28"/><path d="M${side*14},-84 C${side*70},-80 ${side*86},-24 ${side*76},30" fill="none" stroke="#fff" stroke-width="5" opacity=".45" stroke-linecap="round"/><path d="M0,-104 L0,116" stroke="#8B7B2E" stroke-width="5"/></g>`;
  return `<g transform="scale(${s})">${e>0?nut:''}${half(-1)}${half(1)}${e<.05?`<path d="M0,-104 q-4,-26 6,-40 q16,10 22,-6" fill="none" stroke="#5E7B2E" stroke-width="7" stroke-linecap="round"/>`:''}</g>`;
}
function parchment(w,h,seed,k,title){
  const r=rnd(seed); let s=`<g filter="url(#sh1)">${torn(w,h,seed,'#E9D7A9',16)}</g>`;
  s+=`<ellipse cx="${-w*.22}" cy="${-h*.18}" rx="${w*.16}" ry="${h*.14}" fill="#B88A4A" opacity=".16"/><ellipse cx="${w*.26}" cy="${h*.22}" rx="${w*.2}" ry="${h*.17}" fill="#B88A4A" opacity=".14"/><ellipse cx="${w*.3}" cy="${-h*.3}" rx="${w*.08}" ry="${h*.06}" fill="#8B5E2A" opacity=".12"/>`;
  s+=`<path d="M${-w*.42},${-h*.3} L${w*.42},${-h*.3}" stroke="#7A5A2E" stroke-width="3" opacity=".6"/><path d="M${-w*.42},${-h*.27} L${w*.42},${-h*.27}" stroke="#7A5A2E" stroke-width="1.5" opacity=".6"/>`;
  s+=`<text y="${-h*.34}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${h*.1}" fill="#3A2A14" letter-spacing="3">${title}</text>`;
  const n=6; for(let i=0;i<n;i++){ const y=-h*.19+i*h*.072, lw=w*(.66+r()*.2), u=K(k,i*.07,.35); s+=`<rect x="${-w*.42}" y="${f1(y)}" width="${f1(lw*u)}" height="8" rx="4" fill="#4A3A22" opacity=".62"/>`; }
  return s;
}
function quill(s=1){ return `<g transform="scale(${s})"><path d="M0,0 C60,-30 120,-120 170,-220 C130,-190 90,-120 50,-90 C60,-60 30,-20 0,0Z" fill="#F4F0E4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M0,0 C60,-30 120,-120 170,-220" fill="none" stroke="${INK}" stroke-width="3"/><path d="M0,0 L-14,16 L8,8Z" fill="${INK}"/></g>`; }
function skylineLegacy(){ return ''; }
function cannon(s=1,col='#2B2620'){ return `<g transform="scale(${s})"><path d="M-70,-14 L40,-20 L48,10 L-70,18Z" fill="${col}"/><circle cx="-70" cy="2" r="14" fill="${col}"/><circle cx="-24" cy="30" r="26" fill="#6B3E1E" stroke="${col}" stroke-width="6"/><circle cx="-24" cy="30" r="8" fill="${col}"/><rect x="34" y="-24" width="14" height="38" fill="${col}"/></g>`; }
function coinStack(n,s=1){ let o=''; for(let i=0;i<n;i++) o+=`<ellipse cx="0" cy="${-i*14}" rx="46" ry="14" fill="#F2C94C" stroke="${INK}" stroke-width="3"/><rect x="-46" y="${-i*14}" width="92" height="14" fill="#E0AF2A" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="${-i*14}" rx="46" ry="14" fill="#F8DA6E" stroke="${INK}" stroke-width="3"/>`; return `<g transform="scale(${s})">${o}</g>`; }

// ---------- image-based pieces (archival stickers + paper sheets)
function stk(n,cx,cy,w,rot,k,o={}){
  if(k<=0) return ''; const ent=IM['stk/'+n], h=w*ent[1]/ent[0], s=lerp(o.from||1.2,1,easeOut(k)), a=Math.min(1,k*2.2);
  return `<g transform="translate(${f1(cx)},${f1(cy)}) rotate(${f1(rot+(1-easeOut(k))*(o.spin??5))}) scale(${s.toFixed(3)})" opacity="${a.toFixed(2)}"><g filter="url(#sh${o.sh??1})"><image href="assets/stk/${n}.png" x="${f1(-w/2)}" y="${f1(-h/2)}" width="${f1(w)}" height="${f1(h)}"/></g>${o.over||''}</g>`;
}
const stkH=(n,w)=>w*IM['stk/'+n][1]/IM['stk/'+n][0];
const stkP=(n,w)=>{const e=IM['stk/'+n]; return (px,py)=>[(px/e[0]-.5)*w,(py/e[1]-.5)*(w*e[1]/e[0])];};
function sheet(color,cx,cy,w,rot,k,o={}){
  if(k<=0) return ''; const e=IM['tex/sheet_'+color], h=w*e[1]/e[0], s=lerp(1.1,1,easeOut(k));
  return `<g transform="translate(${f1(cx)},${f1(cy)}) rotate(${f1(rot)}) scale(${s.toFixed(3)})" opacity="${Math.min(1,k*2).toFixed(2)}"><g filter="url(#sh${o.sh??1})"><image href="assets/tex/sheet_${color}.webp" x="${f1(-w/2)}" y="${f1(-h/2)}" width="${f1(w)}" height="${f1(h)}"/></g></g>`;
}

// ================= v3: stop-motion, cut-paper typography, hand annotations =================
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const q12=l=>Math.floor(l*15+1e-6)/15;                       // limited-frame clock for entrances
function wob(l,seed,pos=.5,rot=.15,fps=6){ const f=Math.floor(l*fps); return [(hash(f*3.1+seed)-.5)*2*pos,(hash(f*5.7+seed*1.3)-.5)*2*pos,(hash(f*7.9+seed*.7)-.5)*2*rot]; }
// cut-out piece from assets/cut/<n>.png with its own entrance, stop-motion wobble, slow push-in and optional parallax depth
const idleM=(l,seed,amp=5,rot=.8,per=3.8)=>{const ph=hash(seed)*6.283;return[Math.sin(l*6.283/per+ph)*amp,Math.cos(l*6.283/(per*1.31)+ph*1.7)*amp*.8,Math.sin(l*6.283/(per*1.7)+ph*.6)*rot];};
function pc(c,n,x,y,w,rot,t0,o={}){
  const e=IM['cut/'+n]; if(!e) return ''; const h=w*e[1]/e[0], l=q12(c.l), k=K(l,t0,o.dur||.42); if(k<=0) return '';
  const type=o.type||'slap'; let tx=0,ty=0,s=1,r=0; const ea=easeOut(k);
  if(type==='slap'){ s=lerp(1.5,1,back(k,1.2)); r=(1-ea)*(o.spin??7); }
  else if(type==='pop'){ s=Math.max(.01,back(k,2.0)); r=(1-ea)*(o.spin??-10); }
  else if(type==='l'){ tx=-(1-ea)*1100; r=(1-ea)*-6; } else if(type==='r'){ tx=(1-ea)*1100; r=(1-ea)*6; }
  else if(type==='u'){ ty=-(1-ea)*800; r=(1-ea)*5; } else if(type==='d'){ ty=(1-ea)*800; r=(1-ea)*-5; }
  const wb=k>=1?wob(c.l,o.seed||n.length*3,o.wp??.35,o.wr??.1):[0,0,0], kb=1+(o.kb||0)*Math.min(c.l-t0,9)/9, id=o.idle===false?[0,0,0]:idleM(c.l,o.seed||n.length*3,o.ia??2.2,o.ir??.3,7);
  const g=`<g transform="translate(${f1(x+tx+wb[0]+id[0])},${f1(y+ty+wb[1]+id[1])}) rotate(${f1(rot+r+wb[2]+id[2])}) scale(${(s*kb).toFixed(4)})" opacity="${Math.min(1,k*2.6).toFixed(2)}"><g filter="url(#sh${o.sh??1})"><image href="assets/cut/${n}.png" x="${f1(-w/2)}" y="${f1(-h/2)}" width="${f1(w)}" height="${f1(h)}"/></g>${o.over||''}</g>`;
  return o.d?`<g transform="${c.par(c.cx,c.cy,o.d)}">${g}</g>`:g;
}
const pcH=(n,w)=>w*IM['cut/'+n][1]/IM['cut/'+n][0];
const pcP=(n,w)=>{const e=IM['cut/'+n]; return (px,py)=>[(px/e[0]-.5)*w,(py/e[1]-.5)*(w*e[1]/e[0])];};
// ransom-note headline: every word is its own torn paper piece in its own font/colour
const RN_COLS=[['#FBF8F1',INK],[INK,'#FBF8F1'],[RED,'#FBF8F1'],[YEL,INK],[BLUE,'#FBF8F1'],['#F4D9CC',INK]];
const RN_FONTS=[['Anton',.52,400],['Playfair Display',.8,900],['Special Elite',.66,400],['Anton',.52,400]];
function ransom(c,words,x,y,size,t0,o={}){
  const fo=o.f||0, widths=words.map((wd,i)=>{const f=RN_FONTS[(i+fo)%4]; return wd.length*size*f[1]+size*.55;}), gap=o.gap??8, total=widths.reduce((a,b)=>a+b,0)+gap*(words.length-1); let px=x-total/2, s='';
  const l=q12(c.l), sd=o.seed||1;
  words.forEach((wd,i)=>{ const f=RN_FONTS[(i+fo)%4], col=RN_COLS[(i+(o.cc||0))%RN_COLS.length], wv=widths[i], ph=size*1.3, k=K(l,t0+i*(o.stag??.16),.34);
    if(k>0){ const rot=(hash(i*7.3+sd)-.5)*8, dy=(hash(i*3.7+sd)-.5)*size*.18, wb=wob(c.l,i+sd*5,.3,.08), sc=lerp(1.6,1,back(k,1.1));
      s+=`<g transform="translate(${f1(px+wv/2+wb[0])},${f1(y+dy+wb[1]+0)}) rotate(${f1(rot+wb[2]+(1-easeOut(k))*9)}) scale(${sc.toFixed(3)})" opacity="${Math.min(1,k*3).toFixed(2)}"><g filter="url(#sh0)">${torn(wv,ph,sd*13+i,col[0],5)}</g><text y="${f1(size*.34)}" text-anchor="middle" font-family="${f[0]}" font-weight="${f[2]}" font-size="${size}" fill="${col[1]}" letter-spacing="${f[0]==='Anton'?1.5:0}">${wd}</text></g>`; }
    px+=wv+gap; });
  return s;
}
function hand(c,txt,x,y,size,t0,rot=-3,col=INK,id=1){ const k=K(q12(c.l),t0,.7); if(k<=0) return ''; const w=txt.length*size*.46+20;
  return `<clipPath id="hw${id}"><rect x="-10" y="${-size}" width="${f1(w*easeOut(k))}" height="${size*1.6}"/></clipPath><g transform="translate(${x},${y}) rotate(${rot})"><g clip-path="url(#hw${id})"><text font-family="Caveat" font-weight="700" font-size="${size}" fill="${col}">${txt}</text></g></g>`; }
function harrow(c,x1,y1,x2,y2,bend,t0,col=INK,sw=6,dur=.6){ const k=K(q12(c.l),t0,dur); if(k<=0) return ''; const L=Math.hypot(x2-x1,y2-y1)||1, mx=(x1+x2)/2, my=(y1+y2)/2, cx=mx-(y2-y1)/L*bend, cy=my+(x2-x1)/L*bend, a=Math.atan2(y2-cy,x2-cx)*180/Math.PI;
  return `<path d="M${x1},${y1} Q${f1(cx)},${f1(cy)} ${x2},${y2}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${f1(100*(1-easeOut(k)))}" filter="url(#marker)"/>`+(k>.88?`<g transform="translate(${x2},${y2}) rotate(${f1(a)})" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" filter="url(#marker)"><line x1="0" y1="0" x2="-30" y2="-18"/><line x1="0" y1="0" x2="-30" y2="18"/></g>`:''); }
function typed(c,txt,x,y,size,t0,rot=-2,bg='#FBF8F1',fg=INK){ const n=Math.floor(Math.max(0,c.l-t0)*22); if(n<=0) return ''; const s=txt.slice(0,Math.min(n,txt.length)), w=txt.length*size*.64+50, h=size*1.8;
  return `<g transform="translate(${x},${y}) rotate(${rot})"><g filter="url(#sh0)">${torn(w,h,txt.length*7,bg,5)}</g><text x="${f1(-w/2+25)}" y="${f1(size*.34)}" font-family="Special Elite" font-size="${size}" fill="${fg}">${s}${n<txt.length&&Math.floor(c.l*3)%2?'▌':''}</text></g>`; }
function stamp(c,txt,x,y,size,t0,rot=-8,col=RED){ const k=K(q12(c.l),t0,.25); if(k<=0) return ''; const w=txt.length*size*.5+70, h=size*1.45;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${lerp(2.6,1,easeOut(k)).toFixed(3)})" opacity="${Math.min(1,k*3).toFixed(2)}"><rect x="${f1(-w/2)}" y="${f1(-h/2)}" width="${f1(w)}" height="${f1(h)}" rx="10" fill="#FBF8F1" fill-opacity=".92" stroke="${col}" stroke-width="12"/><text y="${f1(size*.36)}" text-anchor="middle" font-family="Anton" font-size="${size}" fill="${col}" letter-spacing="3">${txt}</text></g>`; }
function geo(c,type,x,y,s,t0,col,rot=0){ const k=K(q12(c.l),t0,.4); if(k<=0) return ''; const sc=Math.max(.01,back(k,1.8)); let sh='';
  if(type==='circle') sh=`<circle r="${s}" fill="${col}"/><circle r="${s}" fill="url(#ht)" opacity=".2"/>`;
  else if(type==='tri') sh=`<polygon points="0,${-s} ${s*.95},${s*.7} ${-s*.95},${s*.7}" fill="${col}"/><polygon points="0,${-s} ${s*.95},${s*.7} ${-s*.95},${s*.7}" fill="url(#ht)" opacity=".2"/>`;
  else if(type==='zig'){ let d=`M${-s},0`; for(let i=0;i<8;i++) d+=` l${s*.25},${i%2?s*.3:-s*.3}`; sh=`<path d="${d}" fill="none" stroke="${col}" stroke-width="${s*.16}" stroke-linejoin="miter"/>`; }
  else if(type==='half') sh=`<path d="M${-s},0 A${s},${s} 0 0,1 ${s},0Z" fill="${col}"/><path d="M${-s},0 A${s},${s} 0 0,1 ${s},0Z" fill="url(#ht)" opacity=".2"/>`;
  const wb=wob(c.l,x*.01+y*.02,.3,.1,5);
  return `<g transform="translate(${f1(x+wb[0])},${f1(y+wb[1])}) rotate(${f1(rot+(1-easeOut(k))*30+wb[2]+Math.sin(c.l*.9+x*.01)*3)}) scale(${sc.toFixed(3)})" opacity="${Math.min(1,k*3).toFixed(2)}"><g filter="url(#sh0)">${sh}</g></g>`; }
function pinflip(x,y,s,k,a,b){ const t=ease(k), sx=t<.5?1-2*t:2*t-1; return `<g transform="translate(${x},${y}) scale(${Math.max(.05,sx).toFixed(3)},1)">${pin(0,0,s,t<.5?a:b)}</g>`; }

// ---- hanging pieces that swing (pivot above, damped then steady sway) + paper scraps drifting down
function hangPc(c,n,x,y,w,len,t0,o={}){
  const dir=IM['cut/'+n]?'cut':'stk', e=IM[dir+'/'+n]; const h=w*e[1]/e[0], k=K(q12(c.l),t0,.45); if(k<=0) return '';
  const T_=o.per||3.8, A=(o.amp||1.8)+5*Math.exp(-(c.l-t0)*1.4), th=A*Math.sin(6.283*(c.l-t0)/T_+(o.ph||0)), drop=-(1-easeOut(k))*650;
  return `<g transform="translate(${f1(x)},${f1(y-len+drop)}) rotate(${f1(th)})" opacity="${Math.min(1,k*3).toFixed(2)}"><line x1="0" y1="0" x2="0" y2="${f1(len-h*.45)}" stroke="#2A2118" stroke-width="3.5" opacity=".75"/><g transform="translate(0,${f1(len)}) rotate(${f1((o.rot||0)+Math.sin(c.l*1.7+(o.ph||0))*2.2)})"><g filter="url(#sh${o.sh??2})"><image href="assets/${dir}/${n}.png" x="${f1(-w/2)}" y="${f1(-h/2)}" width="${f1(w)}" height="${f1(h)}"/></g></g>${tape(0,0,70,0)}</g>`;
}
function hangStar(c,x,y,s,len,t0,col,o={}){
  const k=K(q12(c.l),t0,.4); if(k<=0) return ''; const T_=o.per||3.4, A=2+6*Math.exp(-(c.l-t0)*1.2), th=A*Math.sin(6.283*(c.l-t0)/T_+(o.ph||0)), drop=-(1-easeOut(k))*600, pts=[];
  for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2, r=i%2?s*.42:s; pts.push(f1(Math.cos(a)*r)+','+f1(Math.sin(a)*r));}
  return `<g transform="translate(${f1(x)},${f1(y-len+drop)}) rotate(${f1(th)})"><line x1="0" y1="0" x2="0" y2="${f1(len-s)}" stroke="#2A2118" stroke-width="3" opacity=".7"/><g transform="translate(0,${f1(len)})" filter="url(#sh0)"><polygon points="${pts.join(' ')}" fill="${col}"/><polygon points="${pts.join(' ')}" fill="url(#ht)" opacity=".2"/></g></g>`;
}
function scraps(cx,cy,t,n=9){
  const COLS=[RED,YEL,BLUE,'#FBF8F1',GREEN,'#F4A3B5']; let s='';
  for(let i=0;i<n;i++){ const h1=hash(i*3.3+cx*.01), h2=hash(i*5.1+cy*.01), h3=hash(i*7.7+1), per=26+h3*12, u=((t/per+h1)%1);
    const x=cx-950+h2*1900+Math.sin(t*.9+i)*50, y=cy-700+u*1500, sz=26+h3*58, rot=t*(5+h1*8)*(i%2?1:-1)+i*37;
    s+=`<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(rot)})" opacity=".95"><g filter="url(#sh0)">${torn(sz,sz*.8,i*13+5,COLS[i%6],4)}</g></g>`; }
  return s;
}
