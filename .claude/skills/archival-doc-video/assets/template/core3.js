// ===== core3.js — aset v4, footage, transisi
Object.assign(IMG,{mugF:[880,1114],mugP:[902,1184],lustigF:[312,264],biz3F:[175,205]});
Object.assign(PH,{wanted:[1072,758],sign:[640,508],death:[1532,1358]});
const CLIPN={lt_portrait:24,lt_build:96,lt_1889:36,lt_girders:72,lt_top:60,lt_postcards:48,lt_lattice:72,lt_final:73,
  sp_traffic:60,sp_cafe:51,sp_men:96,sp_men2:96,sp_rivoli:48,sp_madeleine:36,sp_latin:48};
// footage: frame 12fps, loop ping-pong supaya tidak meloncat
function film(name,x,y,w,h,t,o={}){const n=CLIPN[name];const a=o.from||1,b=Math.min(n,o.to||n);const len=b-a+1;
  let k=Math.floor(t*(o.fps||12));if(o.hold)k=Math.min(k,len-1);else{const p=k%(2*len-2||1);k=p<len?p:2*len-2-p;}
  const fr=String(a+k).padStart(4,'0');const fl=0.92+0.08*Math.sin(t*37)*Math.sin(t*11);
  return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 640 460" preserveAspectRatio="${o.align||'xMidYMid'} slice"><image href="clips3/${name}/${fr}.jpg" width="640" height="460" filter="url(#${o.filter||'bw'})" opacity="${f1(fl)}"/></svg>`;}
// footage sebagai foto berbingkai (cetak) di atas meja
function filmPrint(name,x,y,w,h,rot,t,o={}){const s=o.s??1;if(s<=0)return'';return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${f1(s)})"><g filter="url(#shd)"><rect x="${f1(-w/2-12)}" y="${f1(-h/2-12)}" width="${f1(w+24)}" height="${f1(h+(o.cap?52:24))}" fill="#f4efe2"/></g>${film(name,-w/2,-h/2,w,h,t,o)}${o.cap?text(o.cap,-w/2,h/2+28,o.capSize||15,{font:'Special Elite',col:'#3d382f'}):''}</g>`;}
// label sumber kecil di pojok
function src(s,o={}){return `<g opacity="${o.op??.8}">${text(s,o.x??1215,o.y??62,14,{font:'Special Elite',col:o.col||C.cream,anchor:'end',ls:1.5})}</g>`;}

// ---- transisi: diterapkan di awal shot
const TRN={
  push:{d:.5}, whip:{d:.32}, wipe:{d:.55}, slide:{d:.45}, zoom:{d:.4}, cut:{d:0}
};
function compose(prevSvg,curSvg,type,k,seed){
  const e=eio(clamp(k));
  if(type==='push'){return `<g transform="translate(${f1(-W*e)} 0)">${prevSvg}</g><g transform="translate(${f1(W*(1-e))} 0)">${curSvg}</g>`;}
  if(type==='whip'){const bl=Math.sin(Math.PI*clamp(k))*28;return `<filter id="wb${seed}" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${f1(bl)} 0"/></filter><g filter="url(#wb${seed})"><g transform="translate(${f1(-W*e)} 0)">${prevSvg}</g><g transform="translate(${f1(W*(1-e))} 0)">${curSvg}</g></g>`;}
  if(type==='slide'){return `${prevSvg}<g transform="translate(0 ${f1(H*(1-e))}) rotate(${f1((1-e)*3)} 640 360)"><rect x="0" y="-14" width="${W}" height="14" fill="#000" opacity=".25"/>${curSvg}</g>`;}
  if(type==='zoom'){return `<g opacity="${f1(1-e)}" transform="translate(640 360) scale(${f1(1+e*2)}) translate(-640 -360)">${prevSvg}</g><g opacity="${f1(e)}" transform="translate(640 360) scale(${f1(.7+.3*e)}) translate(-640 -360)">${curSvg}</g>`;}
  if(type==='wipe'){const x=-60+(W+120)*e;const r=rnd(seed);const pts=[];for(let y=-40;y<=H+40;y+=22)pts.push([x+(r()-.5)*30,y]);
    const edge=pts.map((q,i)=>(i?'L':'M')+f1(q[0])+','+q[1]).join(' ');const p=`M-60,-40 `+edge.replace(/^M/,'L')+` L-60,${H+40} Z`;
    return `${prevSvg}<clipPath id="wc${seed}"><path d="${p}"/></clipPath><g clip-path="url(#wc${seed})">${curSvg}</g><path d="${edge}" stroke="#f4efe2" stroke-width="9" fill="none"/><path d="${edge}" transform="translate(7 0)" stroke="#000" stroke-width="6" fill="none" opacity=".18"/>`;}
  return curSvg;}
