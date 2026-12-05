// ===== engine.js — timeline multi-bab, kartu bab, render
const CARD=3.2, WPS=.39;
function chapterCard(S){return (t,D)=>{const n=String(S.n).padStart(2,'0');const k=eob(K(t,.1,.45));
  const words=S.title.split(' ');const lines=[''];words.forEach(w=>{if((lines[lines.length-1]+' '+w).trim().length>20)lines.push(w);else lines[lines.length-1]=(lines[lines.length-1]+' '+w).trim();});
  const ty=360-(lines.length-1)*36;
  return{bg:C.ink,cam:[1.04-t*.01,640,360,0],body:
   `<circle cx="330" cy="360" r="${f1(185*Math.max(0,k))}" fill="${C.red}"/>`+
   `<g opacity="${f1(K(t,.2,.25))}">${text(n,330,420,170,{anchor:'middle',col:C.cream})}</g>`+
   lines.map((l,i)=>`<g transform="translate(${f1(lerp(80,0,eo(K(t,.4+i*.12,.4))))} 0)" opacity="${f1(K(t,.4+i*.12,.25))}">${strip(l,560,ty+i*72,40,{seed:i+S.n*7,rot:i%2?1:-1})}</g>`).join('')+
   `<g opacity="${f1(K(t,.9,.4))}">${text('BAB '+S.n,566,ty-62,18,{font:'Special Elite',col:C.cream,ls:4})}</g>`};};}
function build(){let t=.5;const TL={lines:[],shots:[],segs:[]};
  SEGS.forEach((S,si)=>{const E=S.opt.extra||{};let card=null;if(si>0){card=t-.1;t+=CARD;}S.LT=[];
    S.lines.forEach((s,i)=>{const w=s.split(/\s+/).length;const vo=(typeof VOT!=='undefined'&&VOT[S.n]&&VOT[S.n][i]!=null)?VOT[S.n][i]:null;const d=vo!=null?vo+(E[i]||0):w*WPS+(/\.\.\.$/.test(s)?.8:/\?$/.test(s)?.6:/\.$/.test(s)?.45:.12)+(s.match(/,/g)||[]).length*.15+(E[i]||0);S.LT.push([t,t+d]);TL.lines.push({t0:t,t1:t+d,s});t+=d;});
    t+=.5;
    if(card!=null)TL.shots.push({fn:chapterCard(S),sfx:[[0,'chapter'],[.4,'thud']],t0:card,S,card:true});
    S.shots.forEach((sh,k)=>{const t0=(si===0&&k===0)?0:S.LT[sh.a][0]-.12;TL.shots.push({...sh,t0,S});});
    TL.segs.push({n:S.n,title:S.title,t0:card??0,music:(S.opt.music||[]).map(m=>[S.LT[m[0]][0]-(m[2]||0),m[1]])});});
  const DUR=Math.ceil((t+.8)*24)/24;TL.dur=DUR;
  const AUTO=['cut','push','cut','slide','cut','wipe','cut','cut','whip','cut','slide','push','cut','zoom'];
  TL.shots.forEach((s,i)=>{if(i===0){s.tr='cut';return;}if(s.tr)return;const p=TL.shots[i-1];
    if(s.card)s.tr='whip';else if(p.card)s.tr='wipe';else s.tr=AUTO[(i*7+s.S.n*3)%AUTO.length];
    if(TRN[s.tr].d>0 && (s.t0-p.t0)<TRN[s.tr].d+.6)s.tr='cut';});
  TL.shots.forEach((s,i)=>{s.t1=i<TL.shots.length-1?TL.shots[i+1].t0:DUR;const S=s.S;s.L=k=>S.LT[k][0]-s.t0;s.E=k=>S.LT[k][1]-s.t0;
    s.ev=(s.sfx||[]).map(e=>{let rt=e[0];if(typeof rt==='string'){const m=rt.match(/^L(\d+)([+-][\d.]+)?$/);rt=s.L(+m[1])+(m[2]?+m[2]:0);}else if(rt<0)rt=s.t1-s.t0+rt;return{t:s.t0+rt,type:e[1],len:e[2]||0};});const TS={push:'whoosh',whip:'whip',wipe:'tear',slide:'slidepaper',zoom:'zoom'};if(TS[s.tr])s.ev.unshift({t:s.t0-.05,type:TS[s.tr],len:0});});
  return TL;}
const TL=build();const DUR=TL.dur;
function capFor(t){const l=TL.lines.find(l=>t>=l.t0-.05&&t<l.t1+.1);return l?l.s:'';}
function wrap(s,n){const w=s.split(' ');const out=[''];w.forEach(x=>{if((out[out.length-1]+' '+x).trim().length>n)out.push(x);else out[out.length-1]=(out[out.length-1]+' '+x).trim();});return out;}
function caption(t){const s=capFor(t);if(!s)return'';const L=wrap(s,72);const y0=H-28-(L.length-1)*32;
  return `<rect x="0" y="${H-140}" width="${W}" height="140" fill="url(#capg)"/>`+L.map((l,i)=>`<text x="640" y="${y0+i*32}" text-anchor="middle" font-family="Franklin" font-weight="600" font-size="25" fill="#fff" stroke="#0b0d12" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${esc(l)}</text>`).join('');}
function shotAt(t){let i=TL.shots.findIndex(s=>t>=s.t0&&t<s.t1);if(i<0)i=TL.shots.length-1;return TL.shots[i];}
function layer(s,t){const out=s.fn(t-s.t0,s.t1-s.t0,s.L,s.E);const [z,cx,cy,r]=out.cam;
  return {svg:bg(out.bg)+`<g transform="translate(640 360) rotate(${f1(r)}) scale(${z.toFixed(4)}) translate(${f1(-cx)} ${f1(-cy)})">${out.body}</g>`+(out.over||''),top:out.top||''};}
function render(t){const s=shotAt(t);const i=TL.shots.indexOf(s);const cur=layer(s,t);let main=cur.svg;const g=Math.floor(t*12)%4;
  const d=TRN[s.tr||'cut'].d;if(d>0&&i>0&&t-s.t0<d){const p=layer(TL.shots[i-1],t);main=compose(p.svg,cur.svg,s.tr,(t-s.t0)/d,i);}
  const svg=DEFS+main+
   `<image href="tex/paper.jpg" x="0" y="0" width="${W}" height="${H}" style="mix-blend-mode:multiply" opacity=".55"/>`+
   `<rect width="${W}" height="${H}" fill="url(#vig)"/>`+`<image href="tex/grain${g}.png" x="0" y="0" width="${W}" height="${H}" style="mix-blend-mode:overlay" opacity=".09"/>`+(s.card?'':caption(t))+cur.top;
  document.getElementById('svg').innerHTML=svg;}
async function renderAsync(t){render(t);
  const ims=[...document.querySelectorAll('#svg image')];
  await Promise.all(ims.map(im=>new Promise(res=>{im.addEventListener('load',res,{once:true});im.addEventListener('error',()=>{(window.__errs=window.__errs||[]).push('img '+im.getAttribute('href'));res();},{once:true});setTimeout(res,2500);})));
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
window.render=render;window.renderAsync=renderAsync;window.TL=TL;window.DUR=DUR;
