// ===== segs_a.js — BAB 2–5
const mid=(L,E,k,f)=>L(k)+(E(k)-L(k))*f;
const MAP={x:-150,y:-170,s:1560/1720,px:470,py:250};// titik Bohemia (koordinat gambar peta)
function news(x,y,rot,k,head,o={}){if(k<=0)return'';const r=rnd(o.seed||5);let cols='';for(let c=0;c<3;c++)for(let i=0;i<9;i++)cols+=`<rect x="${-135+c*92}" y="${40+i*20}" width="${78-(r()*20|0)}" height="5" fill="#8d8a80"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${f1(lerp(.7,1,eo(clamp(k))))})" opacity="${f1(Math.min(1,k*3))}"><g filter="url(#shd)"><rect x="-150" y="-200" width="300" height="420" fill="#efe8d6"/></g>${text('QUOTIDIEN',0,-160,30,{font:'Special Elite',anchor:'middle',ls:3})}<rect x="-135" y="-145" width="270" height="3" fill="${C.ink}"/>${text(o.date||'PARIS, 1925',0,-125,12,{font:'Special Elite',anchor:'middle',ls:2})}${text(head,0,-80,o.hs||26,{anchor:'middle'})}${o.sub?text(o.sub,0,-48,18,{anchor:'middle',col:'#4d473c'}):''}<rect x="-135" y="-30" width="270" height="56" fill="#b9b1a0"/>${cols}</g>`;}

// ---------------- BAB 2
seg(2,'SIAPA VICTOR LUSTIG?',[
'Victor Lustig lahir pada tahun 1890 di wilayah Austria-Hungaria.',
'Sejak muda, dia dikenal sebagai pria yang cerdas, pandai berbicara, dan memiliki kemampuan beradaptasi dengan berbagai lingkungan.',
'Namun, dia tidak memilih jalan hidup yang biasa.',
'Lustig justru menjadi seorang penipu profesional.',
'Tapi dia bukan tipe penjahat yang menggunakan kekerasan.',
'Senjata utamanya adalah penampilan, kepercayaan diri, dan kemampuan membaca karakter orang lain.',
'Dia memahami satu hal penting tentang manusia.',
'Orang sering kali lebih mudah percaya ketika mereka merasa sedang mendapatkan kesempatan yang sangat istimewa.',
'Lustig tidak ingin korbannya merasa sedang dirampok.',
'Dia ingin mereka merasa sedang melakukan kesepakatan bisnis yang menguntungkan.',
'Dan pada tahun 1925, dia menemukan ide yang mungkin terdengar paling gila sepanjang hidupnya.',
'Menjual Menara Eiffel.'],{extra:{3:.2,11:.8},music:[[0,'sunflower']]});
shot(0,0,(t,D)=>{const z=eio(K(t,.3,2.6));const px=MAP.x+MAP.px*MAP.s,py=MAP.y+MAP.py*MAP.s;const pk=eob(K(t,1.6,.4));
  return{bg:'#2b2721',cam:[lerp(1,2.1,z),lerp(640,px+60,z),lerp(360,py+70,z),0],body:`<image href="img/map.jpg" x="${MAP.x}" y="${MAP.y}" width="${f1(1720*MAP.s)}" height="${f1(1260*MAP.s)}"/>`+
   (pk>0?`<g transform="translate(${f1(px)} ${f1(py-40*(1-pk))})"><circle r="11" fill="${C.red}" filter="url(#shd)"/><circle r="4" fill="#fff" opacity=".7"/></g>`:'')+
   `<g opacity="${K(t,2.0,.3)}">${strip('1890',px+40,py-60,26,{rot:-3,bg:C.ink,col:C.cream,seed:2})}</g>`+hand('lahir di sini',px+30,py+70,36,K(t,2.5,.6),{rot:-4})};},[[0,'paper'],[1.6,'pop'],[2.0,'thud'],[2.5,'pen']]);
shot(1,1,(t,D,L,E)=>{const T=[['CERDAS',210,-3],['PANDAI BICARA',330,2],['MUDAH BERADAPTASI',450,-1.5]];return{bg:C.navy,cam:[1.04+t*.008,640,360,0],body:photo('prague',-30,-30,W+60,H+60)+`<rect x="-50" y="-50" width="${W+100}" height="${H+100}" fill="${C.navy}" opacity=".45"/>`+
  `<g opacity=".9">${text('Praha, Bohemia · ±1900',60,52,17,{font:'Special Elite',col:C.cream,ls:2})}</g>`+
  T.map((x,i)=>{const k=eob(K(t,mid(L,E,1,.32+i*.24),.35));return k>0?`<g transform="translate(640 ${x[1]}) scale(${f1(k)})">${strip(x[0],0,0,40,{anchor:'middle',rot:x[2],seed:30+i})}</g>`:'';}).join('')};},[[0,'cut'],['L1+1.5','pop'],['L1+2.6','pop'],['L1+3.7','pop']]);
shot(2,2,(t,D)=>({bg:C.paper,cam:[1+t*.015,640,380,0],body:gridbg()+`<path d="M640,600 L640,140" stroke="#8a8578" stroke-width="10" stroke-dasharray="26 18" fill="none" opacity="${f1(K(t,.1,.3))}"/>`+hand('jalan biasa',670,190,40,K(t,.5,.5),{col:'#6f6a5e'})+
  arrow(640,600,1000,190,K(t,1.1,.9),{w:12,bend:-.25})+hand('Lustig',960,330,48,K(t,1.9,.5),{rot:-6})+cut('lustig2',470,690,300,{t,seed:21})}),[[.1,'marker'],[1.1,'marker'],[1.9,'pen']]);
shot(3,3,(t,D)=>({bg:C.navy,cam:[1+t*.03,640,350,0],body:`<circle cx="640" cy="300" r="${f1(220*eob(K(t,0,.4)))}" fill="${C.red}"/>`+cut('lustig2',640,700,540,{t,seed:22})+stamp('PENIPU PROFESIONAL',640,250,46,K(t,.6,.25),-8,C.cream)}),[[0,'hit'],[.6,'thud']]);
shot(4,4,(t,D)=>({bg:C.paper,cam:[1.02+t*.01,640,360,0],body:`<g opacity="${K(t,0,.2)}">${revolver(620,330,1.5,-8)}</g>`+strip('KEKERASAN',640,120,38,{anchor:'middle',rot:-1.5,seed:41})+bigX(620,340,460,330,1.2,t)}),[[0,'cut'],[1.2,'slash'],[1.38,'slash']]);
shot(5,5,(t,D,L,E)=>{const N=[['membaca orang',800,170,470,240],['percaya diri',830,330,560,330],['penampilan',800,490,520,470]];
  return{bg:C.paper2,cam:[1.02,640,360,0],body:cut('lustig2',470,720,620,{t,seed:23})+`<g opacity="${K(t,.2,.3)}">${strip('SENJATA UTAMA',1180,96,28,{anchor:'end',bg:C.ink,col:C.cream,seed:51})}</g>`+
   N.map((n,i)=>{const t0=mid(L,E,5,[.78,.5,.25][i]);return arrow(n[1]-10,n[2]-12,n[3],n[4],K(t,t0,.4),{w:5,bend:.2})+hand(n[0],n[1],n[2],46,K(t,t0+.2,.5));}).join('')};},[['L5+1.2','marker'],['L5+2.6','marker'],['L5+4.0','marker']]);
shot(6,7,(t,D,L,E)=>{const k=eob(K(t,L(7)+.2,.5));const h=K(t,mid(L,E,7,.7),.5);
  return{bg:C.paper,cam:[1+t*.01,640,360,0],body:`<g opacity="${K(t,.1,.3)}">${strip('SATU HAL TENTANG MANUSIA',640,110,32,{anchor:'middle',rot:-1,seed:61})}</g>`+
   (k>0?`<g transform="translate(640 350) rotate(${f1(lerp(-12,-3,k))}) scale(${f1(k)})"><g filter="url(#shd)"><rect x="-260" y="-150" width="520" height="300" fill="#f5edd6"/></g><rect x="-240" y="-130" width="480" height="260" fill="none" stroke="#b8963f" stroke-width="4"/><rect x="-230" y="-120" width="460" height="240" fill="none" stroke="#b8963f" stroke-width="1.5"/>${text('INVITATION',0,-50,26,{font:'Special Elite',anchor:'middle',ls:6})}${text('PRIVÉE',0,20,64,{anchor:'middle',col:C.red,ls:4})}${text('khusus untuk Anda',0,80,34,{font:'Caveat',anchor:'middle',weight:700})}</g>`:'')+
   hilite(420,545,440,46,h)+(h>0?text('kesempatan istimewa',640,580,40,{font:'Caveat',anchor:'middle',weight:700}):'')};},[[.1,'pop'],['L7+.2','whoosh'],['L7+2.8','marker']]);
shot(8,8,(t,D)=>{const k=eo(K(t,0,.5));const f=1-.6*K(t,1.3,.3);return{bg:C.navy,cam:[1+t*.02,640,360,0],body:
  `<g opacity="${f1(f)}" transform="translate(${f1(lerp(-200,0,k))} 0)"><g filter="url(#stk)"><circle cx="560" cy="250" r="70" fill="${C.ink}"/><path d="M470,240 Q560,200 650,240 L650,268 Q560,232 470,268 Z" fill="#000"/><path d="M450,330 L670,330 L720,720 L400,720 Z" fill="${C.ink}"/><path d="M480,190 L640,190 L630,150 L490,150 Z" fill="#000"/><rect x="455" y="182" width="210" height="14" fill="#000"/></g><circle cx="530" cy="252" r="9" fill="${C.cream}"/><circle cx="590" cy="252" r="9" fill="${C.cream}"/>${revolver(780,430,.8,-14)}</g>`+
  strip('DIRAMPOK',1000,140,40,{anchor:'middle',rot:2,seed:71})+stamp('BUKAN',900,380,60,K(t,1.3,.25),-10)};},[[0,'whoosh'],[1.3,'thud']]);
shot(9,9,(t,D,L,E)=>{const a=eo(K(t,mid(L,E,9,.55),.6));return{bg:C.paper,cam:[1+t*.012,640,360,0],body:cut('lustig2',lerp(-200,320,eo(K(t,0,.6))),690,470,{t,seed:24})+cut('biz3',lerp(1500,970,eo(K(t,.2,.6))),700,520,{t,seed:25})+
  docpaper(640,380,lerp(-8,3,eo(K(t,.7,.5))),1,'CONTRAT','BISNIS',K(t,.7,.4))+arrow(560,250,740,120,a,{w:9,bend:-.1})+hand('untung!',760,120,46,K(t,mid(L,E,9,.75),.4),{rot:-5})};},[[0,'whoosh'],[.7,'slide'],['L9+2.4','marker']]);
shot(10,11,(t,D,L,E)=>{const b=K(t,L(10)+.9,.45);const tw=eob(K(t,L(11)+.1,.45));
  const spiral=(()=>{let d='';for(let i=0;i<=60;i++){const a=i*.42,r=6+i*1.6;d+=(i?'L':'M')+f1(860+Math.cos(a)*r)+','+f1(270+Math.sin(a)*r*.7);}return d;})();
  return{bg:C.navy,cam:[1+t*.012,640,360,0],body:`<g opacity="${K(t,.1,.3)}">${strip('1925',130,130,30,{bg:C.cream,seed:81})}</g>`+cut('lustig2',360,720,520,{t,seed:26})+
   bubble(860,270,270,170,b,500,210,(tw<=0?stroke(spiral,700,K(t,L(10)+1.3,1.4),'#8a8578',5):'')+(tw>0?`<g transform="translate(860 400) scale(${f1(tw)}) translate(-860 -400)">${cut('tower09',860,410,250,{t,seed:27,boil:.5})}</g>`+tag(890,300,'DIJUAL',-12,K(t,L(11)+.5,.6),26):''))};},[['L10+.9','pop'],['L10+1.3','pen'],['L11+.1','hit'],['L11+.5','paper']]);

// ---------------- BAB 3
seg(3,'IDE GILA YANG BERAWAL DARI SEBUAH BERITA',[
'Pada tahun 1920-an, Menara Eiffel sudah menjadi salah satu simbol paling terkenal di dunia.',
'Namun, bangunan itu juga membutuhkan biaya perawatan yang tidak sedikit.',
'Lustig membaca berbagai pemberitaan mengenai kondisi dan biaya pemeliharaan menara tersebut.',
'Dari sinilah dia mendapatkan sebuah ide.',
'Bagaimana jika dia berpura-pura menjadi pejabat pemerintah yang bertugas mengurus penjualan Menara Eiffel?',
'Rencananya terdengar sederhana.',
'Dia akan membuat dokumen palsu, menyewa tempat pertemuan mewah, lalu mengundang beberapa pengusaha besi tua.',
'Namun, ada satu hal yang harus dia pastikan.',
'Para pengusaha itu tidak boleh merasa sedang ditipu.',
'Mereka harus percaya bahwa transaksi tersebut benar-benar rahasia dan hanya ditawarkan kepada orang-orang tertentu.',
'Lustig mulai menyiapkan semuanya.',
'Dia membuat dokumen yang terlihat resmi.',
'Dia menggunakan identitas palsu.',
'Dan dia mengatur pertemuan di sebuah hotel mewah di Paris.',
'Sebuah pertunjukan besar akan segera dimulai.'],{extra:{14:1.0},music:[[0,'crazybone']]});
shot(0,0,(t,D,L,E)=>{const P=[['eiffel1889',320,340,300,240,-6,'1889'],['eiffelB',650,310,230,300,3,'±1910'],['eiffel1909',970,350,320,250,-2,'1909']];
  return{bg:C.navy,cam:[1+t*.012,640,360,0],body:P.map((p,i)=>{const k=eob(K(t,.1+i*.35,.45));return k>0?print(p[0],p[1],p[2],p[3],p[4],p[5],{cap:p[6],s:k}):'';}).join('')+
   `<g opacity="${K(t,mid(L,E,0,.65),.3)}">${strip('SIMBOL DUNIA',640,80,34,{anchor:'middle',rot:-1.5,seed:91})}</g>`};},[[.1,'pop'],[.45,'pop'],[.8,'pop'],['L0+3.2','thud']]);
shot(1,1,(t,D)=>{let b='';for(let i=0;i<9;i++){const k=eo(K(t,.7+i*.22,.4));if(k<=0)continue;b+=bill(lerp(1020+((i*37)%60),980+((i*53)%90)-40,k),lerp(-80,560-i*14,k),(i*29%40)-20,.95);}
  return{bg:C.ink,cam:[1.08,640,lerp(420,300,eio(clamp(t/D))),0],body:photo('durandelle',-60,-200,W+120,H+400)+`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="${C.navy}" opacity=".25"/>`+strip('CAT ULANG ±7 TAHUN SEKALI',70,120,34,{rot:-2,seed:101})+b+`<g opacity=".85">${text('struktur besi menara, 1888',1215,48,16,{font:'Special Elite',col:C.cream,anchor:'end',ls:2})}</g>`};},[[0,'cut'],[.7,'flutter']]);
shot(2,3,(t,D,L,E)=>{const mk=eio(K(t,.8,Math.max(.5,L(3)-.6)));const mx=lerp(560,700,mk)+Math.sin(t*2)*20,my=lerp(420,250,mk);
  return{bg:C.paper,cam:[1+t*.01,640,360,0],body:news(560,350,-6,K(t,.1,.4),'BIAYA',{sub:'pemeliharaan',seed:3})+news(1020,370,5,K(t,.35,.4),'KONDISI',{sub:'karat & cat',seed:4,date:'PARIS, 1925'})+news(790,330,-1,K(t,.6,.4),'LA TOUR EIFFEL',{hs:24,sub:'perawatan mahal',seed:6})+
   cut('lustig2',230,720,500,{t,seed:28})+magnifier(mx,my,70,35)+scribbleCircle(790,252,150,40,K(t,L(3)+.1,.5),9)+hand('ide!',890,190,60,K(t,L(3)+.6,.4),{rot:-8})+
   `<g opacity=".7">${text('rekonstruksi',1220,600,15,{font:'Special Elite',anchor:'end',col:'#5c564b'})}</g>`};},[[.1,'paper'],[.35,'paper'],[.6,'paper'],['L3+.1','marker'],['L3+.6','pen']]);
shot(4,4,(t,D,L,E)=>({bg:C.navy,cam:[1.04,lerp(600,660,t/D),360,0],body:photo('peace',-40,-30,W+80,H+60)+`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="${C.navy}" opacity=".55"/>`+cut('lustig2',430,720,560,{t,seed:29})+
  `<g transform="translate(830 ${f1(lerp(800,520,eob(K(t,.6,.5))))})"><g filter="url(#shd)"><rect x="-210" y="-44" width="420" height="88" fill="#5a3b22"/><rect x="-196" y="-32" width="392" height="64" fill="#c9a96a"/></g>${text('PEJABAT PEMERINTAH',0,10,26,{anchor:'middle',col:C.ink})}</g>`+
  hand('pura-pura',880,380,54,K(t,mid(L,E,4,.45),.5),{rot:-5})+arrow(900,400,860,465,K(t,mid(L,E,4,.6),.3),{w:5})}),[[.6,'thud'],['L4+2.5','pen']]);
shot(5,6,(t,D,L,E)=>{const it=[['1. dokumen palsu',0],['2. tempat pertemuan mewah',1],['3. undang pengusaha besi tua',2]];
  const inner=hand('Rencana:',-300,-150,62,K(t,.2,.6),{col:C.ink})+it.map((x,i)=>{const t0=mid(L,E,6,.12+i*.3);return hand(x[0],-300,-60+i*92,44,K(t,t0,.7),{col:'#1d2b4a'})+(K(t,t0+.5,.1)>0?(i==0?`<g transform="translate(270 ${-75+i*92}) rotate(4) scale(.32)">${docpaper(0,0,0,1,'','PALSU',1)}</g>`:print(i==1?'crillon':'scrap',270,-75+i*92,120,78,i==1?-4:5,{border:6})):'');}).join('');
  return{bg:C.paper2,cam:[1.02+t*.006,640,360,0],body:notebook(640,350,820,520,-1.5,inner)};},[[.2,'pen'],['L6+.3','pen'],['L6+2.2','pen'],['L6+4.2','pen']]);
shot(7,8,(t,D,L,E)=>{const b=K(t,L(8)+.3,.4);return{bg:C.navy,cam:[1+t*.012,640,360,0],body:`<g opacity="${K(t,.1,.3)}">${strip('SATU SYARAT',640,100,40,{anchor:'middle',rot:-2,bg:C.red,col:C.cream,seed:111})}</g>`+
  cut('biz3',lerp(1500,520,eo(K(t,L(8)-.2,.6))),720,520,{t,seed:30})+bubble(870,300,200,120,b,610,250,text('ditipu?',870,318,52,{font:'Caveat',anchor:'middle',weight:700})+cross(870,300,90,K(t,mid(L,E,8,.8),.4)))+`<g opacity="${f1(K(t,L(8)+.1,.2))}">${text('foto ilustrasi',520,170,14,{font:'Special Elite',anchor:'middle',col:C.cream})}</g>`};},[[.1,'thud'],['L8-.2','whoosh'],['L8+.3','pop'],['L8+1.8','slash']]);
shot(9,9,(t,D,L,E)=>{const rows=[0,1,2,3,4,5];return{bg:C.paper,cam:[1+t*.01,640,360,0],body:`<g transform="translate(0 ${f1(lerp(500,0,eo(K(t,0,.5))))})">${envelope(400,340,400,255,-5,0,0,'hanya untuk Anda')}</g>`+stamp('RAHASIA',400,300,44,K(t,mid(L,E,9,.3),.25),-12)+
  `<g transform="translate(900 340) rotate(3)" opacity="${K(t,.5,.3)}"><g filter="url(#shd)">${torn(-200,-200,400,400,121,C.cream)}</g>${text('DAFTAR UNDANGAN',0,-150,24,{anchor:'middle',ls:2})}${rows.map(i=>`<rect x="-160" y="${-110+i*50}" width="${[260,220,240,200,250,230][i]}" height="26" fill="${C.ink}"/>`).join('')}${check(130,-97+50*2,K(t,mid(L,E,9,.6),.3))}</g>`+
  hand('orang tertentu saja',760,600,44,K(t,mid(L,E,9,.75),.6),{rot:-3})};},[[0,'whoosh'],['L9+1.8','thud'],['L9+3.6','marker'],['L9+4.5','pen']]);
shot(10,10,(t,D)=>{const fr=1+Math.floor(t*20)%120;const wv=boil(t,8,1.4);return{bg:C.ink,cam:[1.05,640+wv.x,360+wv.y,0],body:`<image href="clips/hands/${String(fr).padStart(4,'0')}.jpg" x="-30" y="-20" width="${W+60}" height="${H+40}" preserveAspectRatio="xMidYMid slice" filter="url(#sep)"/>`+
  strip('PERSIAPAN',110,115,30,{rot:-1.5,seed:131})+`<g opacity=".85">${text('ilustrasi · film 1926',1170,95,17,{font:'Special Elite',col:C.cream,anchor:'end',ls:2})}</g>`};},[[0,'projector']]);
shot(11,11,(t,D,L,E)=>{const sk=K(t,mid(L,E,11,.45),.18);const sy=lerp(-200,250,eo(K(t,.4,.5)))-(sk>0?0:0);
  return{bg:C.paper2,cam:[1+t*.02,640,360,0],body:docpaper(640,360,-3,1.45,'RÉPUBLIQUE FRANÇAISE','CONFIDENTIEL',K(t,0,.4))+
   (sk<1?`<g transform="translate(760 ${f1(sk>0?lerp(250,330,sk):sy)})" filter="url(#shd)"><rect x="-22" y="-150" width="44" height="110" rx="8" fill="#5a3b22"/><rect x="-70" y="-48" width="140" height="44" rx="6" fill="#2b2b2b"/></g>`:'')+stamp('RESMI',760,420,46,sk,-10)+`<g opacity=".7">${text('rekonstruksi',1220,600,15,{font:'Special Elite',anchor:'end',col:'#5c564b'})}</g>`};},[[0,'paper'],['L11+1.3','thud']]);
shot(12,12,(t,D,L,E)=>({bg:C.navy,cam:[1+t*.02,640,360,0],body:idcard(640,330,-3,K(t,0,.45),{inner:stroke('M-45,-22 Q40,-34 160,-16',220,K(t,mid(L,E,12,.35),.3),C.red,9)+hand('???',30,-60,44,K(t,mid(L,E,12,.55),.3))})+stamp('PALSU',800,470,54,K(t,mid(L,E,12,.75),.25),-12)}),[[0,'pop'],['L12+.7','slash'],['L12+1.5','thud']]);
shot(13,13,(t,D)=>({bg:C.ink,cam:[1.05+t*.02,640,360,0],body:photo('crillon',-30,-30,W+60,H+60)+strip('HÔTEL DE CRILLON, PARIS',110,120,30,{rot:-1.5,seed:141})+`<g opacity="${K(t,.8,.4)}">${strip('menurut banyak versi kisah',120,172,17,{font:'Special Elite',seed:142})}</g>`}),[[0,'cut']]);
shot(14,14,(t,D)=>({bg:C.ink,cam:[1.15-t*.03,640,360,0],body:photo('hotel',-30,-30,W+60,H+60)+`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="#000" opacity=".35"/>`+spotlight(640,K(t,1.2,.6)),over:curtain(K(t,.4,2.0))}),[[.4,'curtain']]);

// ---------------- BAB 4
seg(4,'PERTEMUAN RAHASIA DI PARIS',[
'Lustig mengundang beberapa pengusaha yang bergerak di bidang perdagangan besi tua.',
'Saat mereka tiba, dia memperkenalkan dirinya sebagai pejabat pemerintah.',
'Dalam pertemuan itu, Lustig menjelaskan bahwa pemerintah Prancis sedang mempertimbangkan pembongkaran Menara Eiffel.',
'Menurut ceritanya, biaya perawatan menara terlalu besar dan bangunan itu sudah tidak lagi dianggap menguntungkan.',
'Pemerintah ingin menjual seluruh struktur besinya.',
'Namun, keputusan tersebut sangat sensitif.',
'Karena itu, proses penjualan harus dilakukan secara rahasia.',
'Di sinilah kecerdikan Lustig terlihat.',
'Dia tidak sekadar menawarkan sebuah bangunan.',
'Dia menciptakan kesan bahwa para pengusaha yang hadir sedang mendapatkan akses ke informasi rahasia pemerintah.',
'Mereka merasa menjadi orang-orang terpilih.',
'Salah satu pengusaha yang tertarik dengan tawaran itu adalah André Poisson.',
'Poisson melihat kesempatan besar.',
'Jika berhasil mendapatkan Menara Eiffel, dia berpotensi memperoleh keuntungan besar dari penjualan material besinya.',
'Namun, ada satu masalah.',
'Poisson belum sepenuhnya percaya kepada Lustig.',
'Dan Lustig menyadari hal tersebut.'],{extra:{14:.3,16:.8},music:[[0,'tension']]});
const MEN=[['biz1',250,380,false,false],['biz3',520,400,false,false],['biz1',790,380,true,true],['biz3',1050,400,true,true]];
shot(0,0,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.01,640,360,0],body:`<g opacity="${K(t,.1,.3)}">${strip('PENGUSAHA BESI TUA',640,96,34,{anchor:'middle',rot:-1.5,seed:151})}</g>`+
  MEN.map((m,i)=>cut(m[0],m[1],640,m[2],{t,seed:40+i,flip:m[3],sil:m[4],op:K(t,.1+i*.12,.25)})).join('')+
  MEN.map((m,i)=>{const k=eio(K(t,1.2+i*.35,.7));if(k<=0)return'';const x=lerp(-100,m[1]-10,k),y=lerp(-80,600,k)-Math.sin(k*Math.PI)*120;return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(lerp(-40,(i%2?6:-6),k))}) scale(.32)">${envelope(0,0,400,255,0,0,0,'')}</g>`;}).join('')}),[[.1,'pop'],[1.2,'whoosh'],[1.55,'whoosh'],[1.9,'whoosh'],[2.25,'whoosh']]);
shot(1,1,(t,D,L,E)=>({bg:C.ink,cam:[1.04,640,360,0],body:photo('hotel',-30,-30,W+60,H+60)+`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="${C.navy}" opacity=".5"/>`+spotlight(640,K(t,.1,.4))+cut('lustig2',640,lerp(980,720,eo(K(t,.2,.6))),560,{t,seed:31})+
  `<g opacity="${K(t,.9,.3)}">${strip('WAKIL DIRJEN · KEMENTERIAN POS & TELEGRAF',640,110,26,{anchor:'middle',bg:C.cream,seed:161,rot:-1})}</g>`+hand('(palsu)',900,170,46,K(t,mid(L,E,1,.75),.4),{rot:-6})}),[[.2,'whoosh'],[.9,'thud'],['L1+2.6','pen']]);
shot(2,2,(t,D,L,E)=>{let g='';for(let x=0;x<=W;x+=40)g+=`<line x1="${x}" y1="-40" x2="${x}" y2="${H+40}" stroke="#fff" stroke-width="1" opacity=".09"/>`;for(let y=0;y<=H;y+=40)g+=`<line x1="-40" y1="${y}" x2="${W+40}" y2="${y}" stroke="#fff" stroke-width="1" opacity=".09"/>`;
  const cl=[210,330,450].map((y,i)=>{const k=K(t,1.0+i*.35,.5);return stroke(`M430,${y} L850,${y}`,420,k,C.cream,4,.9)+(k>0?text('✂',410,y+8,30,{col:C.cream,anchor:'end'}):'');}).join('');
  return{bg:'#1d3a5c',cam:[1+t*.012,640,360,0],body:g+cut('tower09',640,660,580,{t,seed:32,boil:.5})+`<g stroke-dasharray="12 10">${cl}</g>`+strip('RENCANA PEMBONGKARAN',120,130,28,{rot:-2,seed:171})+stamp('RAHASIA',1010,500,44,K(t,mid(L,E,2,.8),.25),-12,C.cream)};},[[1.0,'marker'],[1.35,'marker'],[1.7,'marker'],['L2+4.2','thud']]);
shot(3,3,(t,D,L,E)=>{const tilt=lerp(0,-17,eio(K(t,mid(L,E,3,.25),1.2)))+Math.sin(t*3)*.6;
  const left=bill(-10,-30,-8,.75)+bill(6,-46,6,.75)+bill(-4,-62,-3,.75);const right=`<circle cx="0" cy="-14" r="16" fill="#c9a24a" filter="url(#shd)"/>`;
  return{bg:C.paper,cam:[1+t*.01,640,380,0],body:balance(640,180,tilt,left,right)+`<g opacity="${K(t,.3,.3)}">${strip('BIAYA',390,560,30,{anchor:'middle',bg:C.red,col:C.cream,seed:181})}${strip('UNTUNG',890,560,30,{anchor:'middle',seed:182})}</g>`};},[[.3,'pop'],['L3+1.5','thud']]);
shot(4,4,(t,D,L,E)=>({bg:C.navy,cam:[1+t*.015,640,360,0],body:cut('tower09',600,680,600,{t,seed:33,boil:.5})+tag(520,360,'À VENDRE',-20,K(t,.4,.8),28)+arrow(900,250,690,330,K(t,mid(L,E,4,.55),.4),{w:6,col:C.cream})+hand('±7.300 ton besi',860,230,50,K(t,mid(L,E,4,.6),.6),{col:C.cream,rot:-4})}),[[.4,'paper'],['L4+1.6','pen']]);
shot(5,6,(t,D,L,E)=>({bg:C.paper,cam:[lerp(1,1.12,eio(clamp(t/D))),640,360,0],body:folder(640,370,560,380,-2,'DOSSIER',K(t,0,.4),{inner:`<g transform="translate(30 30) rotate(4) scale(.8)">${docpaper(0,0,0,1,'MINISTÈRE','TOUR EIFFEL',1)}</g>`})+stamp('SENSITIF',520,300,46,K(t,L(5)+.9,.25),-12)+stamp('RAHASIA',760,470,58,K(t,mid(L,E,6,.65),.25),8)}),[[0,'paper'],['L5+.9','thud'],['L6+2.5','thud']]);
shot(7,7,(t,D)=>({bg:C.navy,cam:[1+t*.05,640,330,0],body:`<circle cx="640" cy="300" r="${f1(230*eob(K(t,0,.4)))}" fill="${C.red}"/>`+cut('lustig2',640,710,560,{t,seed:34})+hand('cerdik.',860,200,64,K(t,.9,.5),{col:C.cream,rot:-8})}),[[0,'hit'],[.9,'pen']]);
shot(8,9,(t,D,L,E)=>{const kz=eio(K(t,L(9),Math.max(1,E(9)-L(9)-.4)));const s=lerp(.7,6,kz);
  const scene=docpaper(560,370,-6,1.2,'GOUVERNEMENT','RAHASIA',1)+docpaper(760,350,5,1.2,'NOTE INTERNE','TOUR EIFFEL',1)+stamp('INFORMASI RAHASIA',650,560,30,1,-4);
  return{bg:C.paper2,cam:[1,640,360,0],body:scene,over:t<L(9)?`<rect x="0" y="0" width="${W}" height="${H}" fill="${C.paper}"/>`+cut('tower09',640,560,330,{t,seed:35,boil:.5})+hand('sekadar bangunan?',760,300,46,K(t,.5,.6),{rot:-4}):
   `<defs><mask id="kh"><rect x="-10" y="-10" width="${W+20}" height="${H+20}" fill="#fff"/><g transform="translate(640 330) scale(${f1(s)}) translate(-640 -330)"><path d="${keyhole(640,330,1)}" fill="#000"/></g></mask></defs><rect x="-10" y="-10" width="${W+20}" height="${H+20}" fill="${C.ink}" mask="url(#kh)"/>`};},[[.5,'pen'],['L9','riser']]);
shot(10,10,(t,D)=>{const M=[['biz1',340,false],['biz3',640,false],['biz1',940,true]];return{bg:'#0f1218',cam:[1+t*.01,640,360,0],body:M.map((m,i)=>spotlight(m[1],K(t,.2+i*.3,.3))+cut(m[0],m[1],660,440,{t,seed:50+i,flip:m[2],op:K(t,.2+i*.3,.2)})).join('')+`<g opacity="${K(t,1.2,.3)}">${strip('ORANG-ORANG TERPILIH',640,90,34,{anchor:'middle',seed:191,rot:-1})}</g>`};},[[.2,'spot'],[.5,'spot'],[.8,'spot'],[1.2,'thud']]);
shot(11,11,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.03,640,360,0],body:`<circle cx="640" cy="330" r="${f1(230*eob(K(t,0,.4)))}" fill="${C.red}"/>`+cut('biz3',640,720,600,{t,seed:36})+`<g opacity="${K(t,mid(L,E,11,.6),.3)}">${strip('ANDRÉ POISSON',640,92,40,{anchor:'middle',bg:C.ink,col:C.cream,seed:201})}${text('foto ilustrasi',640,138,15,{font:'Special Elite',anchor:'middle',col:'#5c564b'})}</g>`}),[[0,'hit'],['L11+3.2','thud']]);
shot(12,13,(t,D,L,E)=>{const b=K(t,.3,.4);const inner=(K(t,.8,.1)>0?cut('tower09',740,400,200,{t,seed:37,boil:.4}):'')+arrow(790,300,900,300,K(t,L(13)+.2,.4),{w:7,bend:0})+(K(t,L(13)+.7,.1)>0?bill(1000,290,-8,.8)+bill(1010,270,6,.8)+bill(995,250,-3,.8):'');
  return{bg:C.paper,cam:[1+t*.008,640,360,0],body:cut('biz3',300,720,540,{t,seed:38})+bubble(870,300,240,160,b,450,230,inner)+hand('untung besar!',780,560,54,K(t,mid(L,E,13,.7),.5),{rot:-4})};},[[.3,'pop'],['L13+.2','marker'],['L13+.7','flutter'],['L13+3.5','pen']]);
shot(14,14,(t,D)=>({bg:C.ink,cam:[1+t*.04,640,360,0],body:`<g transform="translate(640 330) scale(${f1(eob(K(t,0,.35)))})">${strip('SATU MASALAH',0,0,64,{anchor:'middle',bg:C.red,col:C.cream,seed:211})}</g>`}),[[0,'hit']]);
shot(15,15,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.01,640,360,0],body:cut('biz3',420,720,540,{t,seed:39})+`<g opacity="${K(t,.5,.2)}">${text('?',520,190,120,{font:'Permanent Marker',col:C.red,rot:10})}</g>`+meter(930,400,170,.45+Math.sin(t*4)*.06,'PERCAYA',K(t,.3,.4))}),[[.5,'marker'],[.3,'pop']]);
shot(16,16,(t,D)=>{const z=eio(K(t,.2,1.4));return{bg:C.navy,cam:[lerp(1,2.1,z),lerp(640,611,z),lerp(360,240,z),0],body:cut('lustig2',640,760,700,{t,seed:40,boil:.5})+scribbleCircle(611,226,95,42,K(t,1.5,.5),12)};},[[.2,'zoom'],[1.5,'marker']]);

// ---------------- BAB 5
seg(5,'TRIK YANG MEMBUAT KORBAN PERCAYA',[
'Lustig kemudian melakukan sesuatu yang sangat tidak biasa.',
'Dia memberikan isyarat bahwa dirinya menginginkan uang tambahan secara pribadi.',
'Dengan kata lain, dia meminta suap.',
'Bagi orang yang berpikir jernih, ini seharusnya menjadi tanda bahaya.',
'Namun, Poisson justru menafsirkan situasi tersebut secara berbeda.',
'Dia menganggap perilaku Lustig sebagai sesuatu yang mungkin dilakukan oleh pejabat pemerintah yang korup.',
'Dokumen palsu, pertemuan rahasia, sikap resmi, dan permintaan uang pribadi.',
'Semuanya justru membuat cerita Lustig terasa semakin meyakinkan bagi Poisson.',
'Akhirnya, Poisson menyetujui kesepakatan tersebut.',
'Dia menyerahkan uang yang diminta.',
'Dan setelah mendapatkan uang itu...',
'Victor Lustig menghilang.',
'Menara Eiffel tetap berdiri di tempatnya.',
'Tidak pernah dibongkar.',
'Tidak pernah berpindah tangan.',
'Namun, seseorang baru saja membayar seorang penipu untuk membeli bangunan yang bahkan tidak pernah dimilikinya.'],{extra:{2:.3,10:.4,11:.9,15:.8},music:[[0,'tension'],[11,'stinger',.0],[12,'calm']]});
shot(0,0,(t,D)=>({bg:C.navy,cam:[1+t*.015,640,360,0],body:cut('lustig2',lerp(-250,640,eo(K(t,0,.7))),720,560,{t,seed:41,rot:4})+`<g opacity="${K(t,.9,.3)}">${strip('TIDAK BIASA',1000,140,40,{anchor:'middle',bg:C.red,col:C.cream,seed:221,rot:3})}</g>`}),[[0,'whoosh'],[.9,'thud']]);
shot(1,2,(t,D,L,E)=>{const ek=eo(K(t,mid(L,E,1,.4),.8));return{bg:C.paper,cam:[1+t*.01,640,360,0],body:cut('lustig2',300,560,460,{t,seed:42})+cut('biz3',990,570,500,{t,seed:43})+
  `<rect x="-60" y="470" width="${W+120}" height="320" fill="#6b4a2f"/><rect x="-60" y="470" width="${W+120}" height="16" fill="#4a3220"/>`+
  `<g transform="translate(${f1(lerp(900,620,ek))} 560) rotate(-4) scale(.45)">${envelope(0,0,400,255,0,0,0,'')}</g>`+hand('psst...',380,170,56,K(t,.6,.4),{rot:-6})+stamp('SUAP',620,540,70,K(t,L(2)+.6,.25),-10)};},[[.6,'pen'],['L1+1.5','slide'],['L2+.6','thud']]);
shot(3,3,(t,D,L,E)=>{const fl=Math.floor(t*6)%2===0&&t<2.4;const k=eob(K(t,.15,.35));
  return{bg:fl?'#7d1a12':C.ink,cam:[1+t*.02,640,360,0],body:(k>0?`<g transform="translate(640 330) scale(${f1(k)})" filter="url(#shd)"><path d="M0,-170 L190,150 L-190,150 Z" fill="${C.yel}" stroke="${C.ink}" stroke-width="14" stroke-linejoin="round"/>${text('!',0,115,190,{anchor:'middle'})}</g>`:'')+`<g opacity="${K(t,.8,.3)}">${strip('TANDA BAHAYA',640,600,36,{anchor:'middle',bg:C.red,col:C.cream,seed:231})}</g>`};},[[0,'alarm'],[.8,'thud']]);
shot(4,5,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.008,640,360,0],body:cut('biz3',640,720,520,{t,seed:44})+
  bubble(320,250,210,120,K(t,.5,.4),560,200,text('PENIPU?',320,266,46,{anchor:'middle'})+cross(320,250,100,K(t,mid(L,E,5,.55),.4)))+
  bubble(960,250,230,120,K(t,1.0,.4),730,200,hilite(820,222,280,52,K(t,mid(L,E,5,.7),.4))+text('PEJABAT KORUP',960,264,36,{anchor:'middle',col:C.red})+check(1140,200,K(t,mid(L,E,5,.8),.3)))}),[[.5,'pop'],[1.0,'pop'],['L5+2.3','slash'],['L5+3.4','marker']]);
shot(6,7,(t,D,L,E)=>{const I=[[300,190,0],[980,190,1],[300,500,2],[980,500,3]];const sk=K(t,L(7)+.1,1.2);
  const item=(i,k)=>{if(k<=0)return'';const s=eob(clamp(k));if(i==0)return `<g transform="scale(${f1(s)})">${docpaper(0,0,-5,.62,'MINISTÈRE','PALSU',1)}</g>`;if(i==1)return print('crillon',0,0,230,150,4,{s,cap:'pertemuan rahasia',capSize:13});
   if(i==2)return `<g transform="scale(${f1(s)})"><g filter="url(#shd)"><rect x="-120" y="-130" width="240" height="260" fill="${C.cream}"/></g><svg x="-110" y="-120" width="220" height="210" viewBox="0 0 312 300" preserveAspectRatio="xMidYMin slice"><image href="cut/lustig2.png" width="312" height="528" filter="url(#bw)"/></svg>${text('sikap resmi',0,118,16,{font:'Special Elite',anchor:'middle',col:'#4d473c'})}</g>`;
   return `<g transform="scale(${f1(s*.5)}) rotate(-6)">${envelope(0,0,400,255,0,0,0,'uang pribadi')}</g>`;};
  return{bg:'#a77c50',cam:[1+t*.006,640,350,0],body:I.map(p=>stroke(`M${p[0]},${p[1]} Q640,${(p[1]+350)/2-40} 640,350`,600,sk,C.red,4,1)).join('')+
   I.map((p,j)=>`<g transform="translate(${p[0]} ${p[1]})">${item(j,K(t,mid(L,E,6,.08+j*.24),.4))}${K(t,mid(L,E,6,.08+j*.24),.1)>0?pin(0,j==3?-70:-120):''}</g>`).join('')+
   (K(t,L(7),.1)>0?`<g transform="translate(640 350) scale(${f1(eob(K(t,L(7),.4)))})"><g filter="url(#shd)"><rect x="-90" y="-110" width="180" height="230" fill="${C.cream}"/></g><svg x="-80" y="-100" width="160" height="170" viewBox="0 0 175 300" preserveAspectRatio="xMidYMin slice"><image href="cut/biz3.png" width="175" height="571" filter="url(#bw)"/></svg>${text('POISSON',0,100,20,{anchor:'middle'})}</g>`:'')+
   `<g opacity="${K(t,mid(L,E,7,.6),.3)}">${strip('MEYAKINKAN',640,560,36,{anchor:'middle',bg:C.red,col:C.cream,seed:241})}</g>`};},[['L6+.2','pop'],['L6+1.4','pop'],['L6+2.6','pop'],['L6+3.8','pop'],['L7+.1','marker'],['L7+2.4','thud']]);
shot(8,8,(t,D,L,E)=>({bg:C.paper2,cam:[1+t*.02,640,360,0],body:docpaper(640,350,-2,1.5,'CONTRAT DE VENTE','TOUR EIFFEL',K(t,0,.4),`<line x1="-100" y1="120" x2="60" y2="120" stroke="${C.ink}" stroke-width="2"/>`+hand('A. Poisson',-95,112,34,K(t,mid(L,E,8,.25),.8),{col:'#1d2b4a',rot:-4}))+stamp('SETUJU',820,470,50,K(t,mid(L,E,8,.75),.25),-12)}),[[0,'paper'],['L8+.7','pen'],['L8+2.2','thud']]);
shot(9,9,(t,D)=>{let b='';for(let i=0;i<7;i++){const k=eio(K(t,.2+i*.12,.7));b+=bill(lerp(1400,560+i*22,k),lerp(300+i*30,330+i*12,k),lerp(30,-10+i*5,k),1.25);}
  return{bg:'#5e4129',cam:[1+t*.02,640,360,0],body:`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="#6b4a2f"/>`+Array.from({length:14},(_,i)=>`<line x1="-60" y1="${i*60}" x2="${W+60}" y2="${i*60+8}" stroke="#4a3220" stroke-width="2" opacity=".5"/>`).join('')+b};},[[.2,'flutter']]);
shot(10,11,(t,D,L,E)=>{const v=K(t,L(11)+.25,.3);return{bg:C.paper,cam:[1+t*.012,640,360,0],body:cut('lustig2',640,720,560,{t,seed:45,op:f1(1-v*.9)})+(v<1?bill(820,560,-10,.9)+bill(835,540,8,.9):'')+
  (v>0?hand('hilang.',820,280,70,K(t,L(11)+.6,.5),{rot:-6})+arrow(780,420,1180,380,K(t,L(11)+.7,.4),{w:6,bend:.1}):'')};},[['L11+.25','poof'],['L11+.6','pen']]);
shot(12,14,(t,D,L,E)=>{const tf=K(t,L(13)+.2,.8);return{bg:C.ink,cam:[1.06+t*.008,640,360,0],body:photo('eiffelB',-40,-40,W+80,H+80,'duoN','xMidYMin')+
  (tf<1?tag(560,lerp(330,900,ei(tf)),'À VENDRE',lerp(-18,-80,tf),1,26):'')+stamp('TIDAK DIBONGKAR',640,230,40,K(t,L(13)+.3,.25),-6,C.cream)+stamp('TIDAK BERPINDAH TANGAN',640,430,36,K(t,L(14)+.3,.25),4,C.cream)};},[[0,'cut'],['L13+.2','paper'],['L13+.3','thud'],['L14+.3','thud']]);
shot(15,15,(t,D,L,E)=>({bg:C.navy,cam:[1+t*.012,640,360,0],body:receipt(640,340,-2,K(t,0,.45),[['PEMBELI','A. POISSON'],['PENJUAL','V. LUSTIG'],['BARANG','MENARA EIFFEL']],stamp('LUNAS',90,120,44,K(t,mid(L,E,15,.35),.25),-14))+
  hand('bukan miliknya!',800,240,46,K(t,mid(L,E,15,.75),.6),{col:C.cream,rot:-5})+arrow(880,265,810,328,K(t,mid(L,E,15,.85),.3),{w:6,col:C.cream})}),[[0,'paper'],['L15+2.2','thud'],['L15+4.4','pen']]);
