// ===== segs_v4.js — revisi: pose baru, footage, label yang menambah info
function rep(n,i,a,b,fn,sfx=[],o={}){const S=SEGS.find(s=>s.n===n);S.shots[i]={a,b,fn,sfx,...o};}
function setTr(n,i,tr){SEGS.find(s=>s.n===n).shots[i].tr=tr;}
const dim=(op,col='#000')=>`<rect x="-80" y="-80" width="${W+160}" height="${H+160}" fill="${col}" opacity="${op}"/>`;
// poster WANTED FBI 1935 di meja: x0,y0,skala
const WP={x:140,y:36,s:.933};
const wpt=(x,y)=>[WP.x+x*WP.s,WP.y+y*WP.s];
function wanted(k=1){return `<g opacity="${f1(k)}"><g filter="url(#shd)"><rect x="${WP.x-8}" y="${WP.y-8}" width="${f1(1072*WP.s+16)}" height="${f1(758*WP.s+16)}" fill="#efe9da"/></g>${photo('wanted',WP.x,WP.y,1072*WP.s,758*WP.s,'sep')}</g>`;}

// ---------- BAB 2
MAP.px=630;MAP.py=122;
rep(2,0,0,0,(t,D)=>{const z=eio(K(t,.3,2.6));const px=MAP.x+MAP.px*MAP.s,py=MAP.y+MAP.py*MAP.s;const pk=eob(K(t,1.6,.4));
  return{bg:'#2b2721',cam:[lerp(1,2.1,z),lerp(640,px-40,z),lerp(360,py+60,z),0],body:`<image href="img/map.jpg" x="${MAP.x}" y="${MAP.y}" width="${f1(1720*MAP.s)}" height="${f1(1260*MAP.s)}"/>`+
   (pk>0?`<g transform="translate(${f1(px)} ${f1(py-40*(1-pk))})"><circle r="9" fill="${C.red}" filter="url(#shd)"/><circle r="3.5" fill="#fff" opacity=".7"/></g>`:'')+
   `<g opacity="${K(t,2.0,.3)}">${strip('1 OKTOBER 1890',px-150,py-46,16,{rot:-3,bg:C.ink,col:C.cream,seed:2})}</g>`+`<g opacity="${K(t,2.5,.4)}">${strip('Hostinné, Bohemia',px-150,py+50,15,{rot:2,bg:C.cream,seed:4})}</g>`,
   over:`<g opacity="${K(t,2.8,.4)}">${src('peta Austria-Hungaria, 1890-an · tempat lahir menurut poster FBI 1935',{y:690-30,x:1240})}</g>`};},[[0,'paper'],[1.6,'pop'],[2.0,'thud'],[2.5,'pen']]);
rep(2,1,1,1,(t,D,L,E)=>{const B=[['Guten Tag!',300,200,.15],['Bonjour!',960,190,.3],['Hello!',250,430,.45],['Dobrý den!',1010,440,.6]];
  return{bg:C.navy,cam:[1.04+t*.008,640,360,0],body:photo('prague',-30,-30,W+60,H+60)+dim(.35,C.navy)+cut('lustig2',640,740,470,{t,seed:301,sil:true})+
   B.map((b,i)=>{const k=K(t,mid(L,E,1,b[3]),.35);return k>0?bubble(b[1],b[2],120,58,k,640,400,text(b[0],b[1],b[2]+11,30,{font:'Caveat',anchor:'middle',weight:700})):'';}).join('')+
   src('Praha, ±1890',{y:62})};},[['L1+1.0','pop'],['L1+2.2','pop'],['L1+3.4','pop'],['L1+4.6','pop']]);
SEGS.find(x=>x.n===2).opt.extra[3]=1.4;
rep(2,3,3,3,(t,D,L,E)=>{const z=eio(K(t,.2,1.3));const [hx,hy]=wpt(410,456);const [a1,b1]=wpt(408,445),[a2,b2]=wpt(322,455);
  return{bg:'#1b1a17',cam:[lerp(1,2.7,z),lerp(640,hx,z),lerp(360,hy+30,z),0],body:wanted()+hilite(a1,b1,90*WP.s,10*WP.s,K(t,1.3,.35))+hilite(a2,b2,97*WP.s,10*WP.s,K(t,1.6,.35)),
   over:`<g opacity="${K(t,2.0,.3)}">${strip('“CRIMINAL SPECIALTY: CONFIDENCE GAME”',640,500,22,{anchor:'middle',bg:C.cream,seed:302})}${strip('= penipu yang memakai kepercayaan',640,550,18,{anchor:'middle',bg:C.red,col:C.cream,seed:303,rot:1})}</g>`+src('poster buronan FBI, 1935',{y:690-30,x:1240})};},[[0,'paper'],[.2,'zoom'],[1.3,'marker'],[2.0,'thud']]);
rep(2,8,9,9,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.012,640,360,0],body:print('sign',560,340,620,492,-3,{s:eob(K(t,0,.4)),cap:'ilustrasi: penandatanganan kontrak, ±1915'})+
  scribbleCircle(460,300,90,110,K(t,.8,.5),31)+hand('rasanya resmi',820,150,44,K(t,1.2,.6),{rot:-5})+stamp('UNTUNG',990,470,56,K(t,mid(L,E,9,.7),.25),-10)}),[[0,'paper'],[.8,'marker'],[1.2,'pen'],['L9+2.4','stamp']]);

// ---------- BAB 3
rep(3,0,0,0,(t,D)=>({bg:C.ink,cam:[1.04+t*.01,640,360,0],body:film('lt_final',-30,-20,W+60,H+40,t,{filter:'sep'}),
  over:`<g opacity="${K(t,.5,.3)}">${strip('DIBANGUN 1889',90,140,28,{rot:-2,seed:311})}</g><g opacity="${K(t,1.3,.3)}">${strip('±300 METER',90,200,28,{rot:1.5,bg:C.red,col:C.cream,seed:312})}</g><g opacity="${K(t,2.1,.3)}">${strip('TERTINGGI DI DUNIA SAMPAI 1930',90,260,22,{rot:-1,seed:313})}</g>`+src('film “La Tour”, René Clair, 1928')}),[[0,'projector'],[.5,'thud'],[1.3,'thud'],[2.1,'thud']]);

// ---------- BAB 4
rep(4,0,0,0,(t,D)=>({bg:C.ink,cam:[1.03+t*.01,640,360,0],body:film('sp_men',-30,-20,W+60,H+40,t,{to:60}),
  over:`<g opacity="${K(t,.4,.3)}">${strip('6 PEDAGANG BESI TUA',90,130,30,{rot:-2,bg:C.cream,seed:321})}</g><g opacity="${K(t,1.2,.3)}">${text('menurut banyak versi kisah',96,178,16,{font:'Special Elite',col:C.cream})}</g>`+src('foto ilustrasi: Paris, 1920-an (film “Seeing Paris”)')}),[[0,'crowd'],[.4,'thud']]);

// ---------- BAB 6
rep(6,5,9,9,(t,D,L,E)=>{const w=eio(clamp(t/D));return{bg:C.ink,cam:[1.03,640,360,0],body:film('sp_cafe',-30,-20,W+60,H+40,t)+dim(.45,C.navy)+cut('biz3',lerp(900,300,w),735,540,{t,seed:67,flip:true,op:f1(1-K(t,D-1.6,1.2)*.8)}),
  over:`<g opacity="${K(t,.3,.4)}">${strip('menurut versi kisah yang umum diceritakan',100,110,17,{font:'Special Elite',seed:271})}</g><g opacity="${K(t,mid(L,E,9,.6),.3)}">${strip('TIDAK KE PUBLIK',930,330,40,{anchor:'middle',bg:C.cream,seed:272,rot:2})}</g>`+src('Café de la Paix, Paris, 1920',{y:690-30})};},[[0,'crowd'],['L9+4.5','thud']]);

// ---------- BAB 7
rep(7,1,2,2,(t,D,L,E)=>({bg:C.ink,cam:[1.04+t*.01,640,360,0],body:film('sp_traffic',-30,-20,W+60,H+40,t)+cut('lustig2',lerp(1500,1000,eo(K(t,.5,.8))),735,500,{t,seed:78}),
  over:`<g opacity="${K(t,.2,.3)}">${strip('PARIS, LAGI',110,125,32,{rot:-1.5,seed:301})}</g>`+hand('“dilaporkan”',125,205,40,K(t,mid(L,E,2,.3),.5),{col:C.cream,rot:-3})+src('Avenue de l’Opéra, ±1920 (film “Seeing Paris”)',{x:1180,y:95})}),[[0,'street'],[.5,'whoosh'],['L2+1.2','pen']]);
rep(7,4,5,5,(t,D)=>{const mx=lerp(260,1000,eio(K(t,.4,Math.max(1,D-1))));return{bg:C.ink,cam:[1.03,640,360,0],body:film('sp_men',-30,-20,W+60,H+40,t,{from:40})+magnifier(mx,330,95,30),
  over:`<g opacity="${K(t,.3,.3)}">${strip('MENCARI KORBAN BARU',640,96,32,{anchor:'middle',bg:C.ink,col:C.cream,seed:321})}</g>`};},[[0,'crowd'],[.4,'slide']]);
SEGS.find(x=>x.n===7).opt.extra[7]=1.2;
rep(7,6,7,7,(t,D)=>({bg:C.ink,cam:[1+t*.01,640,360,0],body:film('sp_men2',-30,0,W+60,H+60,t,{from:26,to:62,hold:true,fps:9,align:'xMidYMin'})+scribbleCircle(1132,185,105,125,K(t,1.4,.5),71),
  over:`<g opacity="${K(t,1.7,.3)}">${strip('CURIGA',330,520,48,{anchor:'middle',bg:C.red,col:C.cream,seed:341,rot:-3})}</g>`+src('foto ilustrasi: kafe Paris, 1920 (film “Seeing Paris”)',{x:1240,y:690-30})}),[[0,'crowd'],[1.4,'marker'],[1.7,'thud']]);

// ---------- BAB 8
rep(8,3,3,3,(t,D,L,E)=>{const a=eo(K(t,.1,.5)),b=eo(K(t,.5,.5));return{bg:C.navy,cam:[1+t*.012,640,360,0],body:
  `<g transform="translate(${f1(lerp(-500,0,a))} 0)">${cut('mugP',380,640,470,{t,seed:401,rot:-2})}</g><g transform="translate(${f1(lerp(700,0,b))} 0)">${cut('mugF',880,640,470,{t,seed:402,rot:2})}</g>`+
  `<g opacity="${K(t,1.0,.3)}">${strip('NO. 48065',640,110,30,{anchor:'middle',bg:C.cream,seed:403})}</g>`+stamp('VONIS 20 TAHUN',640,330,46,K(t,mid(L,E,3,.7),.25),-8),
  over:src('foto identifikasi polisi federal AS, 1935',{y:690-30,x:1240})};},[[.1,'shutter'],[.5,'shutter'],[1.0,'thud'],['L3+1.9','stamp']]);
rep(8,4,4,4,(t,D,L,E)=>{const z=eio(K(t,.3,1.6));const [ax,ay]=wpt(548,128);const bk=K(t,mid(L,E,4,.82),.6);
  return{bg:'#1b1a17',cam:[lerp(1,2.3,z),lerp(640,ax,z),lerp(360,ay+20,z),0],body:wanted()+hilite(ax-215,ay-36,430,16,K(t,1.6,.6))+hilite(ax-215,ay-12,430,16,K(t,2.1,.6))+hilite(ax-215,ay+12,430,16,K(t,2.6,.6)),
   over:`<g opacity="${K(t,2.4,.3)}">${strip('PULUHAN NAMA SAMARAN',640,520,34,{anchor:'middle',bg:C.red,col:C.cream,seed:411,rot:-1.5})}</g>`+bars(0,W,-20,H+20,bk)+src('poster buronan FBI, 1935')};},[[0,'paper'],[.3,'zoom'],[1.6,'marker'],[2.4,'thud'],['L4+4.3','jail']]);
rep(8,5,5,5,(t,D,L,E)=>({bg:'#101319',cam:[1+t*.015,640,360,0],body:cut('mugF',640,700,500,{t,seed:88,boil:.4,op:f1(1-K(t,D-2,1.6)*.4)})+
  `<g opacity="${K(t,.8,.6)}">${strip('1890 — 1947',640,130,40,{anchor:'middle',bg:C.cream,seed:421})}</g><g opacity="${K(t,1.8,.6)}">${text('Springfield, Missouri · tahanan federal',640,190,20,{font:'Special Elite',anchor:'middle',col:C.cream,ls:2})}</g>`}),[[.8,'thud'],[1.8,'clock']]);

// ---------- BAB 9: penutup pakai footage menara
rep(9,0,0,0,(t,D)=>({bg:C.ink,cam:[1.06-t*.01,640,360,0],body:film('lt_lattice',-30,-20,W+60,H+40,t,{filter:'sep'})+dim(.35),
  over:hand('satu hal menarik...',640,330,64,K(t,.5,.8),{col:C.cream,rot:-4})+src('film “La Tour”, René Clair, 1928')}),[[0,'projector'],[.5,'pen']]);

// ---------- transisi khusus
setTr(2,3,'zoom');setTr(3,0,'wipe');setTr(8,4,'push');setTr(9,0,'wipe');

// SFX uang asli
SEGS.find(x=>x.n===5).shots[6].sfx.push([.35,'coins'],[1.2,'cash']);
SEGS.find(x=>x.n===5).shots[9].sfx.push([.6,'stamp']);
SEGS.find(x=>x.n===9).shots[3].sfx.push([1.0,'coins']);
