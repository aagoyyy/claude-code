// ===== seg1.js — HOOK
seg(1,'HOOK — PENJUALAN YANG MUSTAHIL',[
'Bayangkan suatu hari, kamu mendapatkan tawaran bisnis yang sangat luar biasa.',
'Seseorang menghubungimu dan menawarkan sebuah bangunan terkenal di dunia.',
'Bukan rumah mewah.','Bukan hotel.','Bukan gedung pencakar langit.',
'Tapi Menara Eiffel.',
'Ya, menara ikonik yang berdiri di tengah kota Paris, Prancis.',
'Orang yang menawarkan bangunan itu mengaku sebagai pejabat pemerintah.',
'Dia mengatakan bahwa pemerintah Prancis sedang mengalami masalah keuangan',
'dan ingin membongkar Menara Eiffel untuk dijual sebagai besi tua.',
'Dan dia menawarkan kesempatan itu kepadamu.',
'Terdengar mustahil, bukan?',
'Tapi pada tahun 1925, seorang pria benar-benar berhasil melakukan hal tersebut.',
'Namanya Victor Lustig.',
'Dia berhasil meyakinkan seorang pengusaha bahwa dirinya memiliki wewenang untuk menjual Menara Eiffel.',
'Dan yang lebih mengejutkan...',
'Pengusaha itu benar-benar membayar uang kepadanya.',
'Ini bukan cerita fiksi.',
'Ini adalah salah satu penipuan paling berani yang pernah tercatat dalam sejarah.'],
{extra:{5:.7,7:.1,8:-.15,11:.6,13:.7,15:.3,18:1.2},music:[[0,'drone'],[12,'sunflower']]});
// A — tawaran misterius
shot(0,0,(t,D)=>{const k=eob(K(t,.1,1));return{bg:C.navy,cam:[1+t*.016,640,360,0],body:
  envelope(640,lerp(1000,390,k),430,275,lerp(-9,-2,k),K(t,1.55,.45),eo(K(t,1.9,.9)),'untuk kamu')};},[[.1,'whoosh'],[1.55,'paper'],[1.95,'slide']]);
// B — seseorang menghubungimu
shot(1,1,(t,D)=>{const cx=lerp(-260,330,eo(K(t,0,.8)));const ty=K(t,1.0,1.6);
  const L=['OBJEK  : ','LOKASI : ','HARGA  : '];const card=`<g transform="translate(870 330) rotate(3)"><g filter="url(#shd)">${torn(-230,-150,460,300,21,C.cream,{j:3})}</g>
   ${text('TAWARAN',-195,-95,30,{col:C.red,ls:2})}<rect x="-195" y="-80" width="390" height="3" fill="${C.ink}" opacity=".7"/>
   ${L.map((l,i)=>{const kk=K(ty,i/3,1/3);return text(typed(l,kk*1.6),-195,-28+i*58,26,{font:'Special Elite'})+(kk>.6?`<rect x="-55" y="${-50+i*58}" width="${f1([230,170,200][i]*eo(K(kk,.6,.4)))}" height="30" fill="${C.ink}"/>`:'');}).join('')}</g>`;
  return{bg:C.paper,cam:[1.02-t*.008,640,360,0],body:card+cut('tel1',cx,745,500,{t,seed:2})+
   `<g opacity="${K(t,2.2,.2)}">${text('?',cx+150,250,120,{font:'Permanent Marker',col:C.red,rot:8})}</g>`};},[[0,'whoosh'],[1.0,'type',1.6],[2.2,'marker']]);
// C — bukan, bukan, bukan
shot(2,2,(t,D)=>({bg:C.ink,cam:[1.04+t*.04,640,360,0],body:photo('mansion',-20,-20,W+40,H+40)+bigX(640,330,420,300,.32,t)+strip('RUMAH MEWAH',70,610,30,{rot:-2})}),[[0,'cut'],[.32,'slash'],[.5,'slash']]);
shot(3,3,(t,D)=>({bg:C.ink,cam:[1.08-t*.05,640,360,0],body:photo('hotel',-20,-20,W+40,H+40,'duoN','xMidYMid')+bigX(640,340,400,300,.2,t)+strip('HOTEL',70,610,30,{rot:1.5,seed:5})}),[[0,'cut'],[.2,'slash'],[.38,'slash']]);
shot(4,4,(t,D)=>{const pw=300,ph=pw*920/450;return{bg:C.navy,cam:[1.0+t*.03,640,370,0],body:
  `<g transform="translate(640 365) rotate(2.5)"><g filter="url(#shd)"><rect x="${-pw/2-12}" y="${-ph/2-12}" width="${pw+24}" height="${ph+24}" fill="${C.cream}"/></g>${photo('woolworth',-pw/2,-ph/2,pw,ph)}</g>`+bigX(640,360,380,420,.35,t)+strip('GEDUNG PENCAKAR LANGIT',70,610,28,{rot:-1.5,seed:9})};},[[0,'cut'],[.35,'slash'],[.53,'slash']]);
// D — tapi... Menara Eiffel
shot(5,5,(t,D)=>{const r=235*eob(K(t,.45,.6));return{bg:C.ink,cam:[1+t*.02,640,380,0],body:
  `<circle cx="640" cy="390" r="${f1(Math.max(0,r))}" fill="${C.red}"/>`+cut('tower09',640,lerp(1500,700,eo(K(t,.6,.75))),640,{t,seed:4,boil:.6})+
  `<g opacity="${K(t,1.3,.3)}">${text('PARIS · 1909',1190,650,18,{font:'Special Elite',col:C.cream,anchor:'end',ls:3})}</g>`};},[[.45,'boom'],[.6,'whoosh']]);
// E — rekaman film Paris
shot(6,6,(t,D)=>{const fr=40+Math.floor(t*24)%290;const wv=boil(t,7,1.5);const fl=.06+.06*rnd(Math.floor(t*24))();
  return{bg:C.ink,cam:[1.05+t*.01,640+wv.x,360+wv.y,0],body:`<image href="clips/eiffel/${String(fr).padStart(4,'0')}.jpg" x="-30" y="-20" width="${W+60}" height="${H+40}" preserveAspectRatio="xMidYMid slice" filter="url(#sep)"/><rect x="-40" y="-40" width="${W+80}" height="${H+80}" fill="#000" opacity="${f1(fl)}"/>`+
   strip('PARIS, PRANCIS',60,70,30,{rot:-1.5,seed:12})+`<g opacity=".85">${text('rekaman film, 1900',1215,48,17,{font:'Special Elite',col:C.cream,anchor:'end',ls:2})}</g>`};},[[0,'projector']]);
// F — mengaku pejabat
shot(7,7,(t,D)=>{const sx=lerp(1550,965,eo(K(t,.15,.8)));return{bg:C.navy,cam:[1.06,lerp(610,670,t/D),360,0],body:
  photo('peace',-40,-30,W+80,H+60)+`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="${C.navy}" opacity=".5"/>`+
  `<g transform="translate(360 300) rotate(-3)"><g filter="url(#shd)">${torn(-215,-95,430,190,31,C.cream)}</g>${text(typed('mengaku sebagai:',K(t,.7,.5)),-180,-40,22,{font:'Special Elite'})}${text(typed('PEJABAT',K(t,1.1,.35)),-180,12,40)}${text(typed('PEMERINTAH',K(t,1.4,.45)),-180,60,40)}</g>`+
  hand('katanya...',250,470,54,K(t,2.4,.7),{rot:-4})+cut('lustig2',sx,740,600,{sil:true,t,seed:5})+
  `<g opacity="${K(t,1.7,.15)}">${text('?',sx+10,210,130,{font:'Permanent Marker',col:C.red,anchor:'middle',rot:6})}</g>`};},[[.15,'whoosh'],[.7,'type',1.2],[1.7,'marker'],[2.4,'pen']]);
// G — masalah keuangan
shot(8,8,(t,D)=>{let g='';for(let x=0;x<=W;x+=40)g+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${C.grid}" stroke-width="1" opacity=".35"/>`;for(let y=0;y<=H;y+=40)g+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${C.grid}" stroke-width="1" opacity=".35"/>`;
  const r=rnd(77);const P=[];for(let i=0;i<=11;i++){const x=170+i*85;const y=230+i*24+(r()-.5)*70+(i>8?(i-8)*22:0);P.push([x,y]);}
  const d='M'+P.map(p=>p[0]+','+f1(p[1])).join(' L');const k=eio(K(t,.5,2.4));const last=P[P.length-1];
  return{bg:C.paper,cam:[1.0+t*.012,640,360,0],body:g+`<path d="M150,170 L150,560 L1140,560" stroke="${C.ink}" stroke-width="4" fill="none"/>`+
   strip('KEUANGAN PRANCIS',80,95,30,{rot:-1.5,seed:15})+stroke(d,1400,k,C.red,8,1)+
   (k>.98?`<circle cx="${last[0]}" cy="${f1(last[1])}" r="${f1(11*eob(K(t,2.9,.3)))}" fill="${C.red}"/>`:'')+hand('krisis!',last[0]-120,last[1]+80,60,K(t,3.0,.5),{rot:-5})};},[[.5,'marker'],[3.0,'pen']]);
// H — dibongkar jadi besi tua
shot(9,9,(t,D)=>{const h=560,w=h*162/480,x0=640-w/2,y0=660-h;const N=6,bh=h/N;const r=rnd(19);let bands='';
  for(let i=0;i<N;i++){const dir=i%2?1:-1;const s1=K(t,.9,.6),s2=eio(K(t,1.7+i*.07,1.0));const dx=dir*(25+r()*35)*eo(s1)+((r()-.5)*300+(560-640))*s2;const dy=lerp(0,(575-i*24+r()*14)-(y0+i*bh)-bh/2,s2);const rot=dir*3*eo(s1)+(r()-.5)*60*s2;
   bands+=`<g transform="translate(${f1(x0+dx)} ${f1(y0+i*bh+dy)}) rotate(${f1(rot)} ${f1(w/2)} ${f1(bh/2)})"><g filter="url(#stk)"><svg x="0" y="0" width="${f1(w)}" height="${f1(bh+1)}" viewBox="0 ${f1(i*bh*480/h)} 162 ${f1((bh+1)*480/h)}" preserveAspectRatio="none"><image href="cut/tower09.png" width="162" height="480" filter="url(#bw)"/></svg></g></g>`;}
  const pk=eo(K(t,2.4,.5));
  return{bg:C.paper,cam:[1.0,640,360,0],body:bands+`<g transform="translate(${f1(lerp(1500,1010,pk))} 300) rotate(4)"><g filter="url(#shd)"><rect x="-195" y="-150" width="390" height="300" fill="${C.cream}"/></g>${photo('scrap',-180,-135,360,250)}${text('Paris, ±1920',-180,138,15,{font:'Special Elite',col:'#555'})}</g>`+
   stamp('BESI TUA',1010,470,40,K(t,3.2,.25),-9)};},[[.9,'rip'],[1.75,'clatter'],[2.4,'whoosh'],[3.2,'thud']]);
// I — ditawarkan kepadamu (amplop mendekat → memenuhi layar)
shot(10,10,(t,D)=>{const k=eob(K(t,0,.5));const z=1+Math.pow(K(t,D-1.0,1.0),3)*9;return{bg:C.navy,cam:[z,640,375,0],body:
  `<g transform="translate(640 380) scale(${f1(lerp(.5,1,k))}) translate(-640 -380)">${envelope(640,380,430,275,-2,0,0,'untuk kamu')}</g>`};},[[0,'pop'],[-1.0,'riser']]);
// J — mustahil?
shot(11,11,(t,D)=>({bg:C.env,cam:[1.06-t*.03,640,360,0],body:cut('tower09',640,420,230,{t,seed:6,boil:.5})+text(typed('MUSTAHIL?',K(t,.25,.6)),640,530,60,{anchor:'middle',ls:3})}),[[.25,'type',.6]]);
// K — 1925
shot(12,12,(t,D)=>{let g='';'1925'.split('').forEach((d,i)=>{const k=eob(K(t,.15+i*.16,.35));if(k<=0)return;const r=rnd(40+i);const b=boil(t,10+i,.6);
   g+=`<g transform="translate(${f1(370+i*170+b.x)} ${f1(320+b.y)}) rotate(${f1((r()-.5)*10)}) scale(${f1(k)})"><g filter="url(#shd)">${torn(-75,-100,150,200,50+i,C.cream,{j:4})}</g>${text(d,0,58,160,{anchor:'middle'})}</g>`;});
  const sx=lerp(1600,1080,eo(K(t,1.5,.8)));
  return{bg:C.navy,cam:[1+t*.015,640,360,0],body:g+cut('lustig2',sx,745,560,{sil:true,t,seed:8})+hand('seorang pria...',300,520,52,K(t,2.4,.8),{col:C.cream,rot:-3})};},[[.15,'pop'],[.31,'pop'],[.47,'pop'],[.63,'pop'],[1.5,'whoosh'],[2.4,'pen']]);
// L — Victor Lustig (reveal)
shot(13,13,(t,D)=>{const m=eio(K(t,.15,.45));return{bg:C.paper,cam:[1+t*.04,640,330,0],body:
  `<circle cx="640" cy="300" r="${f1(250*lerp(.92,1,eo(K(t,0,.4))))}" fill="${C.red}"/>`+cut('lustig2',640,650,560,{mix:m,t,seed:9,boil:.6})+
  `<g transform="translate(0 ${f1(lerp(40,0,eo(K(t,.4,.4))))})" opacity="${K(t,.4,.2)}">${strip('VICTOR LUSTIG',640,592,46,{anchor:'middle',bg:C.ink,col:C.cream,seed:3,ls:2})}</g>`};},[[.15,'hit']]);
// M+N+O — pengusaha, wewenang, uang (satu layout, kamera bergerak)
shot(14,16,(t,D,L)=>{const tN=L(15),tO=L(16);
  const lx=lerp(-300,330,eo(K(t,0,.6))),bx=lerp(1600,960,eo(K(t,.25,.6)));
  const hx=968,hy=200;
  // kamera: lebar → wajah pengusaha → lebar
  const zin=eio(K(t,tN,.55)),zout=eio(K(t,tO-.05,.55));const zk=zin*(1-zout);
  const cam=[lerp(1,1.9,zk),lerp(640,hx-60,zk),lerp(360,hy+110,zk),0];
  const dk=eio(K(t,1.3,1.2));const dx=lerp(430,700,dk),dy=lerp(520,390,dk)-Math.sin(dk*Math.PI)*60;
  const doc=t>1.3?`<g transform="translate(${f1(dx)} ${f1(dy)}) rotate(${f1(lerp(-14,4,dk))}) scale(${f1(lerp(.5,1,eo(K(t,1.3,.4))))})"><g filter="url(#shd)"><rect x="-110" y="-145" width="220" height="290" fill="${C.cream}"/></g>${text('ACTE DE VENTE',0,-105,15,{font:'Special Elite',anchor:'middle',ls:2})}${text('TOUR EIFFEL',0,-72,24,{anchor:'middle',col:C.red})}${[0,1,2,3,4].map(i=>`<rect x="-85" y="${-45+i*24}" width="${i==4?90:170}" height="5" fill="#8d8a80"/>`).join('')}${stamp('RESMI',0,95,30,K(t,3.4,.25),-10)}${hand('?',70,120,70,K(t,4.1,.3),{rot:10})}</g>`:'';
  let bills='';for(let i=0;i<6;i++){const k=eio(K(t,tO+.35+i*.14,.8));if(k<=0)continue;const x=lerp(900,330+(i-2.5)*14,k),y=lerp(430,520-i*7,k)-Math.sin(k*Math.PI)*170;bills+=bill(x,y,lerp(10,-14+i*6,k)+Math.sin(k*Math.PI)*90,.9);}
  return{bg:C.paper,cam,body:
   `<g opacity="${K(t,.9,.3)}">${strip('LUSTIG',330,150,26,{anchor:'middle',bg:C.ink,col:C.cream,seed:4})}${strip('SEORANG PENGUSAHA',960,92,24,{anchor:'middle',seed:7})}${text('foto ilustrasi',960,128,14,{font:'Special Elite',anchor:'middle',col:'#6b6457'})}</g>`+
   cut('lustig2',lx,680,500,{t,seed:11})+cut('biz3',bx,690,560,{t,seed:12})+doc+scribbleCircle(hx,hy,60,72,K(t,tN+.45,.5),5)+bills};},
  [[0,'whoosh'],[.25,'whoosh'],[1.3,'slide'],[3.4,'thud'],[4.1,'pen'],['L15','zoom'],['L15+.45','marker'],['L16','whoosh'],['L16+.4','flutter']]);
// P — bukan fiksi: kliping asli
shot(17,17,(t,D)=>{const k=K(t,0,.2);const s=lerp(1.35,1,eo(k));const h=560,w=h*460/469;return{bg:C.ink,cam:[1+t*.02,640,360,0],body:
  `<g transform="translate(640 345) rotate(-2.5) scale(${f1(s)})" opacity="${f1(Math.min(1,k*4))}"><g filter="url(#shd)"><rect x="${f1(-w/2-10)}" y="${f1(-h/2-10)}" width="${f1(w+20)}" height="${f1(h+20)}" fill="${C.cream}"/></g>${photo('clipping',-w/2,-h/2,w,h,'bw')}${stroke(`M${f1(-w*.44)},${f1(-h*.43)} Q0,${f1(-h*.405)} ${f1(w*.45)},${f1(-h*.425)}`,w,K(t,.45,.35),C.red,7)}</g>`+
  `<g opacity="${K(t,.6,.3)}">${text('Evening Public Ledger, 1935',60,52,17,{font:'Special Elite',col:C.cream,ls:2})}</g>`};},[[.12,'thud'],[.45,'marker']]);
// Q — judul
shot(18,18,(t,D)=>{const fade=K(t,D-.8,.8);const ln=(s,y,size,k,o={})=>`<g transform="translate(0 ${f1(lerp(30,0,eo(k)))})" opacity="${f1(k)}">${o.box?`<rect x="${f1(640-o.box/2)}" y="${f1(y-size*.88)}" width="${o.box}" height="${f1(size*1.12)}" fill="${C.red}"/>`:''}${text(s,640,y,size,{anchor:'middle',col:C.cream,ls:1})}</g>`;
  return{bg:C.navy,cam:[1+t*.012,640,360,0],body:cut('tower09',250,735,620,{t,seed:13,boil:.5,op:.95})+cut('lustig2',1110,700,470,{t,seed:14})+
   ln('PRIA YANG',250,40,K(t,.3,.35))+ln('MENJUAL',335,84,K(t,.5,.35))+ln('MENARA EIFFEL',438,70,K(t,.8,.35),{box:600})+
   `<g opacity="${K(t,1.6,.5)}">${text('penipuan paling berani dalam sejarah',640,505,22,{font:'Special Elite',col:C.cream,anchor:'middle',ls:2})}</g>`+
   `<rect x="-400" y="-400" width="${W+800}" height="${H+800}" fill="#000" opacity="${f1(fade)}"/>`};},[[.8,'thud']]);

