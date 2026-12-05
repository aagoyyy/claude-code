// ===== segs_b.js — BAB 6–9
function camKeys(t,keys){if(t<keys[0][0])return keys[0].slice(1);let i=0;while(i<keys.length-1&&t>=keys[i+1][0])i++;if(i===0)return keys[0].slice(1);
  const a=keys[i-1],b=keys[i];const k=eio(clamp((t-b[0])/.8));return [lerp(a[1],b[1],k),lerp(a[2],b[2],k),lerp(a[3],b[3],k)];}
function hourglass(x,y,s){return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#shd)"><rect x="-50" y="-80" width="100" height="12" fill="#5a3b22"/><rect x="-50" y="68" width="100" height="12" fill="#5a3b22"/><path d="M-40,-68 L40,-68 L6,0 L40,68 L-40,68 L-6,0 Z" fill="#dfeef3" stroke="#2b2b2b" stroke-width="4"/><path d="M-26,-50 L26,-50 L4,-6 L-4,-6 Z" fill="#c9a24a"/><path d="M-30,64 L30,64 L0,30 Z" fill="#c9a24a"/></g>`;}
function diamond(x,y,s){return `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#shd)"><polygon points="-80,-30 -40,-70 40,-70 80,-30 0,80" fill="#cfe6ee" stroke="#2b2b2b" stroke-width="4"/><polyline points="-80,-30 80,-30" stroke="#2b2b2b" stroke-width="3" fill="none"/><polyline points="-40,-70 -20,-30 0,80 20,-30 40,-70" stroke="#2b2b2b" stroke-width="3" fill="none"/></g>`;}
function handShape(x,y,s,rot){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#stk)"><path d="M-40,120 L-40,10 Q-60,-10 -62,-40 Q-60,-58 -46,-50 L-30,-10 L-30,-90 Q-20,-104 -10,-90 L-8,-20 L-4,-110 Q8,-124 18,-110 L16,-20 L24,-100 Q36,-112 44,-98 L40,-14 L52,-74 Q64,-84 70,-70 L60,20 Q56,80 40,120 Z" fill="#d9b48f"/></g>`;}
function card(x,y,rot,k,title,icon){if(k<=0)return'';return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${f1(eob(clamp(k)))})"><g filter="url(#shd)">${torn(-150,-170,300,340,Math.round(x),C.cream,{j:4})}</g><g transform="translate(0 -40)">${icon}</g>${title.split('|').map((l,i)=>text(l,0,95+i*34,28,{anchor:'middle'})).join('')}</g>`;}

// ---------------- BAB 6
seg(6,'MENGAPA KORBANNYA TIDAK MELAPOR?',[
'Sekarang muncul pertanyaan menarik.',
'Jika André Poisson sadar dirinya telah ditipu, mengapa dia tidak langsung melapor kepada polisi?',
'Jawabannya mungkin berkaitan dengan rasa malu.',
'Bayangkan kamu adalah seorang pengusaha.',
'Kamu baru saja percaya kepada seseorang yang mengaku sebagai pejabat pemerintah.',
'Kamu menyerahkan uang untuk membeli Menara Eiffel.',
'Dan ternyata, semuanya adalah kebohongan.',
'Lebih buruk lagi, kamu juga telah memberikan uang suap.',
'Jika melapor kepada polisi, kamu harus mengakui bahwa dirimu terlibat dalam transaksi ilegal dan menjadi korban penipuan yang sangat memalukan.',
'Dalam kisah yang umum diceritakan tentang peristiwa ini, Poisson memilih untuk tidak membawa masalah tersebut ke hadapan publik.',
'Bagi Lustig, hal itu menjadi keuntungan besar.',
'Dia mendapatkan uang.',
'Dia berhasil melarikan diri.',
'Dan dia tidak harus menghadapi laporan terbuka dari korbannya.'],{extra:{6:.4},music:[[0,'calm']]});
shot(0,0,(t,D)=>({bg:C.navy,cam:[1+t*.03,640,360,0],body:`<g transform="translate(640 330) scale(${f1(eob(K(t,.1,.4)))}) rotate(${f1(boil(t,3,2).r*3)})" filter="url(#stk)">${text('?',0,140,380,{font:'Archivo Black',anchor:'middle',col:C.cream})}</g>`}),[[.1,'hit']]);
shot(1,1,(t,D,L,E)=>({bg:C.ink,cam:[1.04,640,360,0],body:photo('concorde',-30,-30,W+60,H+60)+`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="${C.navy}" opacity=".35"/>`+cut('biz3',320,720,480,{t,seed:60})+cut('police',lerp(1500,950,eo(K(t,mid(L,E,1,.5),.6))),730,600,{t,seed:61})+
  `<g opacity="${K(t,mid(L,E,1,.7),.3)}">${strip('LAPOR POLISI?',640,92,38,{anchor:'middle',seed:251,rot:-1.5})}</g>`+`<g opacity=".85">${text('Place de la Concorde, 1919 · polisi Paris, ±1910',60,690-30,15,{font:'Special Elite',col:C.cream})}</g>`}),[[0,'cut'],['L1+2.6','whoosh'],['L1+3.6','thud']]);
shot(2,2,(t,D,L,E)=>{const k=eo(K(t,mid(L,E,2,.55),.3));return{bg:C.paper,cam:[1+t*.02,640,330,0],body:cut('biz3',640,720,560,{t,seed:62})+(k>0?`<g transform="translate(640 216) rotate(-4) scale(${f1(k)} 1)"><rect x="-100" y="-26" width="200" height="52" fill="${C.red}" filter="url(#shd)"/>${text('MALU',0,15,38,{anchor:'middle',col:C.cream,ls:4})}</g>`:'')};},[['L2+1.6','thud']]);
shot(3,7,(t,D,L,E)=>{const P=[300,760,1220,1680,2140];const ks=[L(3),L(4),L(5),L(6),L(7)];
  const cam=camKeys(t,[[0,1,300,330],[L(4)-.1,1,760,330],[L(5)-.1,1,1220,330],[L(6),.62,760,340],[L(7)-.1,1,2140,330]]);const shake=t>L(6)&&t<L(6)+.4?Math.sin(t*90)*6:0;
  const panel=(i,inner)=>{const k=eob(K(t,ks[i],.4));return k>0?`<g transform="translate(${P[i]} 330) scale(${f1(k)}) rotate(${[-2,2,-1.5,0,2][i]})"><g filter="url(#shd)">${torn(-200,-230,400,460,300+i,C.cream,{j:3})}</g>${inner}</g>`:'';};
  return{bg:C.paper2,cam:[cam[0],cam[1],cam[2]+shake,0],body:
   panel(0,cut('biz3',0,200,400,{t,seed:63})+tag(-20,-60,'KAMU',-8,K(t,ks[0]+.5,.6),24))+
   panel(1,cut('lustig2',0,200,380,{t,seed:64})+`<g opacity="${K(t,ks[1]+.8,.3)}">${strip('PEJABAT',0,-170,26,{anchor:'middle',seed:5})}</g>`+check(120,-170,K(t,ks[1]+1.4,.3)))+
   panel(2,cut('tower09',60,190,330,{t,seed:65,boil:.5})+bill(-80,60,-12,.8)+bill(-70,40,6,.8)+arrow(-60,0,20,-60,K(t,ks[2]+.6,.4),{w:5}))+
   stamp('BOHONG',760,330,96,K(t,ks[3]+.3,.25),-10)+
   panel(4,`<g transform="scale(.7) rotate(-5)">${envelope(0,-20,400,255,0,0,0,'')}</g>`+stamp('SUAP',0,-20,48,K(t,ks[4]+.4,.25),-12)+hand('lebih buruk lagi',-150,170,40,K(t,ks[4]+.9,.6),{rot:-3}))};},
  [['L3','pop'],['L3+.5','paper'],['L4','whoosh'],['L4+1.4','marker'],['L5','whoosh'],['L6+.3','hit'],['L7','whoosh'],['L7+.4','thud']]);
shot(8,8,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.008,640,360,0],body:`<g opacity="${K(t,.1,.3)}">${strip('JIKA MELAPOR...',110,120,30,{rot:-2,seed:261})}</g>`+
  `<g transform="translate(560 370) rotate(-2)" opacity="${K(t,.2,.3)}"><g filter="url(#shd)"><rect x="-260" y="-230" width="520" height="460" fill="#f3eee0"/></g>${text('PROCÈS-VERBAL',0,-175,30,{font:'Special Elite',anchor:'middle',ls:4})}<rect x="-220" y="-155" width="440" height="3" fill="${C.ink}"/>
   ${[['terlibat transaksi ilegal (suap)',-90],['korban penipuan memalukan',-10]].map((r,i)=>`<rect x="-215" y="${r[1]-26}" width="34" height="34" fill="none" stroke="${C.ink}" stroke-width="3"/>${text(r[0],-165,r[1],22,{font:'Special Elite'})}${check(-198,r[1]-12,K(t,mid(L,E,8,[.3,.75][i]),.3))}`).join('')}
   ${[0,1,2].map(i=>`<rect x="-215" y="${60+i*36}" width="${[400,360,300][i]}" height="5" fill="#8d8a80"/>`).join('')}${text('tanda tangan: ____________',-215,200,18,{font:'Special Elite',col:'#4d473c'})}</g>`+cut('police',1050,730,520,{t,seed:66})}),[[.2,'paper'],['L8+1.6','marker'],['L8+4.2','marker']]);
shot(9,9,(t,D,L,E)=>{const w=eio(clamp(t/D));return{bg:C.ink,cam:[1.02,640,360,0],body:`<rect x="-60" y="-60" width="${W+120}" height="${H+120}" fill="${C.navy}"/>`+cut('biz3',lerp(820,220,w),720,520,{t,seed:67,flip:true,op:f1(1-K(t,D-1.6,1.2)*.8)})+
  `<g opacity="${K(t,.3,.4)}">${strip('menurut versi kisah yang umum diceritakan',100,110,17,{font:'Special Elite',seed:271})}</g><g opacity="${K(t,mid(L,E,9,.65),.3)}">${strip('MEMILIH DIAM',900,320,44,{anchor:'middle',bg:C.cream,seed:272,rot:2})}</g>`};},[['L9+4.5','thud']]);
shot(10,13,(t,D,L,E)=>{const it=[['uang',11],['kabur',12],['tanpa laporan',13]];
  const inner=it.map((x,i)=>hand(x[0],-180,-70+i*92,50,K(t,L(x[1])+.1,.5),{col:'#1d2b4a'})+check(150,-85+i*92,K(t,L(x[1])+.5,.3))).join('');
  return{bg:C.navy,cam:[1+t*.008,640,360,0],body:`<circle cx="330" cy="300" r="${f1(210*eob(K(t,0,.4)))}" fill="${C.red}"/>`+cut('lustig2',330,720,540,{t,seed:68})+
   `<g opacity="${K(t,.5,.3)}">${strip('KEUNTUNGAN BESAR',900,110,34,{anchor:'middle',bg:C.cream,seed:281,rot:1.5})}</g>`+(K(t,L(11)-.3,.1)>0?notebook(900,380,520,360,2,inner):'')};},[[0,'hit'],['L11-.3','paper'],['L11+.5','marker'],['L12+.5','marker'],['L13+.5','marker']]);

// ---------------- BAB 7
seg(7,'DIA MENCOBA MELAKUKANNYA LAGI',[
'Kebanyakan orang mungkin akan berhenti setelah berhasil melakukan penipuan sebesar itu.',
'Tapi tidak dengan Victor Lustig.',
'Dia dilaporkan kembali ke Paris dan mencoba menjual Menara Eiffel sekali lagi.',
'Ya, bangunan yang sama.',
'Dengan skema yang hampir sama.',
'Dia kembali mencari pengusaha yang bersedia percaya pada tawaran tersebut.',
'Namun, kali ini rencananya tidak berjalan mulus.',
'Target berikutnya mulai curiga.',
'Penipuannya terbongkar sebelum dia berhasil mengulangi kesuksesan sebelumnya.',
'Keserakahan dan keberanian yang membuat Lustig berhasil dalam aksi pertamanya, kini justru meningkatkan risiko dirinya tertangkap.',
'Namun, kisah kriminalnya belum berakhir.'],{extra:{3:.2,10:.8},music:[[0,'soldiers'],[6,'tension']]});
shot(0,1,(t,D,L,E)=>{const xs=[130,300,470,640,810,980,1150];const lk=K(t,L(1),.4);
  return{bg:C.paper,cam:[1+t*.008,640,360,0],body:`<g opacity="${K(t,.1,.3)}">${strip('KEBANYAKAN ORANG: BERHENTI',640,96,32,{anchor:'middle',seed:291,rot:-1})}</g>`+
   xs.map((x,i)=>cut(i%2?'biz3':'biz1',x,610,i%2?270:250,{t,seed:70+i,sil:true,flip:i%3==0,op:f1(K(t,.2+i*.12,.2)*(1-.65*lk))})).join('')+
   (lk>0?`<circle cx="640" cy="330" r="${f1(200*eob(lk))}" fill="${C.red}"/>`+cut('lustig2',640,720,500,{t,seed:77,op:lk}):'')};},[[.2,'paper'],['L1','hit']]);
shot(2,2,(t,D,L,E)=>({bg:C.ink,cam:[1.05+t*.01,640,360,0],body:photo('paris1920b',-30,-30,W+60,H+60)+strip('KEMBALI KE PARIS',110,125,32,{rot:-1.5,seed:301})+cut('lustig2',lerp(1500,960,eo(K(t,.5,.8))),730,520,{t,seed:78})+hand('dilaporkan',125,205,44,K(t,mid(L,E,2,.3),.5),{col:C.cream,rot:-3})+`<g opacity=".85">${text('Paris, ±1920',1170,95,16,{font:'Special Elite',col:C.cream,anchor:'end',ls:2})}</g>`}),[[0,'cut'],[.5,'whoosh'],['L2+1.2','pen']]);
shot(3,3,(t,D)=>({bg:C.navy,cam:[1+t*.03,640,370,0],body:`<circle cx="640" cy="380" r="${f1(220*eob(K(t,0,.35)))}" fill="${C.red}"/>`+cut('tower09',640,680,560,{t,seed:79,boil:.6})+hand('LAGI?!',860,250,72,K(t,.4,.4),{col:C.cream,rot:-8})+stamp('×2',430,300,60,K(t,.7,.25),-12,C.cream)}),[[0,'hit'],[.4,'pen'],[.7,'thud']]);
shot(4,4,(t,D)=>({bg:C.paper,cam:[1+t*.012,640,360,0],body:`<g transform="translate(330 360) scale(${f1(eob(K(t,0,.35)))})">${docpaper(0,0,-6,.9,'MINISTÈRE','TOUR EIFFEL',1)}</g>`+print('crillon',640,350,250,165,3,{s:eob(K(t,.25,.35))})+`<g transform="translate(950 360) scale(${f1(eob(K(t,.5,.35))*.5)}) rotate(5)">${envelope(0,0,400,255,0,0,0,'rahasia')}</g>`+
  stroke('M150,560 Q640,700 1130,560',1100,K(t,.9,.7),C.red,6,1)+`<g opacity="${K(t,1.1,.3)}">${strip('SKEMA YANG SAMA',640,96,34,{anchor:'middle',seed:311,rot:1})}</g>`}),[[0,'pop'],[.25,'pop'],[.5,'pop'],[.9,'marker']]);
shot(5,5,(t,D,L,E)=>{const mx=lerp(200,1080,eio(K(t,.4,Math.max(1,D-1))));return{bg:C.paper2,cam:[1+t*.008,640,360,0],body:[['biz1',300,false],['biz3',640,false],['biz1',980,true]].map((m,i)=>cut(m[0],m[1],660,440,{t,seed:80+i,flip:m[2],op:K(t,.1+i*.15,.2)})).join('')+magnifier(mx,300,80,30)+`<g opacity="${K(t,.3,.3)}">${strip('TARGET BARU',640,90,34,{anchor:'middle',bg:C.ink,col:C.cream,seed:321})}</g>`};},[[.1,'pop'],[.4,'slide']]);
shot(6,6,(t,D)=>{const k=K(t,.5,.5);const r=rnd(9);let d='M120,'+(300);for(let i=1;i<=14;i++)d+=` L${120+i*74},${300+(r()-.5)*120}`;return{bg:C.navy,cam:[1+t*.02,640,360,0],body:print('crillon',640,330,620,410,-2)+stroke(d,1300,k,C.red,10,1)+`<g opacity="${K(t,1.0,.3)}">${strip('TIDAK MULUS',640,620-40,40,{anchor:'middle',bg:C.red,col:C.cream,seed:331})}</g>`};},[[.5,'rip'],[1.0,'thud']]);
shot(7,7,(t,D)=>({bg:C.paper,cam:[1+t*.01,640,360,0],body:cut('lustig2',930,720,500,{t,seed:84})+cut('biz1',300,700,520,{t,seed:85})+magnifier(lerp(520,850,eo(K(t,.4,.7))),260,80,-30)+`<g opacity="${K(t,1.1,.3)}">${strip('CURIGA',600,110,44,{anchor:'middle',bg:C.red,col:C.cream,seed:341,rot:-3})}</g>`}),[[.4,'slide'],[1.1,'thud']]);
shot(8,8,(t,D,L,E)=>{const sp=eio(K(t,mid(L,E,8,.55),.6))*90;const doc=docpaper(0,0,0,1.3,'MINISTÈRE','TOUR EIFFEL',1);
  return{bg:C.ink,cam:[1+t*.015,640,360,0],body:`<defs><clipPath id="hL"><polygon points="-200,-260 10,-260 -10,-40 20,60 -5,260 -200,260"/></clipPath><clipPath id="hR"><polygon points="10,-260 200,-260 200,260 -5,260 20,60 -10,-40"/></clipPath></defs>`+
   `<g transform="translate(${f1(640-sp)} 340) rotate(${f1(-sp*.06)})"><g clip-path="url(#hL)">${doc}</g></g><g transform="translate(${f1(640+sp)} 340) rotate(${f1(sp*.06)})"><g clip-path="url(#hR)">${doc}</g></g>`+stamp('TERBONGKAR',640,330,58,K(t,mid(L,E,8,.3),.25),-10)};},[['L8+1.3','thud'],['L8+2.6','rip']]);
shot(9,9,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.006,640,380,0],body:`<g opacity="${K(t,.2,.3)}">${strip('SERAKAH',260,140,34,{anchor:'middle',bg:C.red,col:C.cream,seed:351,rot:-3})}</g><g opacity="${K(t,.9,.3)}">${strip('BERANI',1020,140,34,{anchor:'middle',bg:C.ink,col:C.cream,seed:352,rot:3})}</g>`+
  meter(640,440,230,lerp(.12,.96,eio(K(t,mid(L,E,9,.35),2.6)))+Math.sin(t*9)*.01,'RISIKO TERTANGKAP',K(t,.1,.4))}),[[.2,'thud'],[.9,'thud'],['L9+2.4','riser']]);
shot(10,10,(t,D)=>({bg:C.navy,cam:[1+t*.02,640,360,0],body:cut('lustig2',lerp(560,1000,eio(clamp(t/D))),720,520,{t,seed:86,sil:true,op:f1(1-K(t,D-1.2,1)*.7)})+`<g opacity="${K(t,.8,.4)}">${strip('BELUM BERAKHIR...',80,110,38,{rot:-2,seed:361})}</g>`}),[[.8,'thud'],[-1.2,'horn']]);

// ---------------- BAB 8
seg(8,'AKHIR HIDUP SANG PENIPU',[
'Setelah meninggalkan Eropa, Lustig melanjutkan aktivitas kriminalnya di Amerika Serikat.',
'Dia terlibat dalam berbagai kejahatan, termasuk pemalsuan uang.',
'Pada akhirnya, aparat penegak hukum Amerika berhasil menangkapnya.',
'Dia diadili dan dijatuhi hukuman penjara.',
'Kehidupan yang selama ini dibangun dengan identitas palsu, kebohongan, dan manipulasi akhirnya berakhir di balik jeruji besi.',
'Victor Lustig meninggal pada tahun 1947 saat berada dalam tahanan federal.',
'Namun, kisah tentang pria yang berhasil menjual Menara Eiffel terus dikenang hingga sekarang.',
'Bukan karena dia benar-benar memiliki menara tersebut.',
'Tapi karena dia berhasil membuat seseorang percaya bahwa transaksi itu nyata.'],{extra:{5:1.0,8:.6},music:[[0,'tension'],[5,'sad']]});
shot(0,0,(t,D,L,E)=>({bg:C.navy,cam:[1+t*.008,640,360,0],body:print('leviathan',320,330,340,300,-4,{cap:'kapal transatlantik, ±1920',s:eob(K(t,0,.4))})+print('nyc',960,340,400,290,3,{cap:'New York, 1932',s:eob(K(t,.5,.4))})+route(420,190,860,190,K(t,1.0,1.2),120)+
  `<g opacity="${K(t,.3,.3)}">${strip('EROPA',320,560,30,{anchor:'middle',seed:371})}</g><g opacity="${K(t,1.6,.3)}">${strip('AMERIKA SERIKAT',960,575,30,{anchor:'middle',bg:C.red,col:C.cream,seed:372})}</g>`}),[[0,'pop'],[.5,'pop'],[1.0,'marker'],[1.6,'thud']]);
shot(1,1,(t,D,L,E)=>{let b='';for(let i=0;i<8;i++){const k=eo(K(t,.2+i*.22,.5));if(k<=0)continue;b+=`<g transform="translate(${f1(lerp(-150,330+(i%4)*190,k))} ${f1(300+Math.floor(i/4)*130)}) rotate(${(i*13)%10-5})">${bill(0,0,0,1.1)}</g>`;}
  return{bg:C.paper,cam:[1+t*.01,640,360,0],body:`<g opacity="${K(t,.1,.3)}">${strip('PEMALSUAN UANG',640,96,36,{anchor:'middle',seed:381,rot:-1})}</g>`+b+stamp('PALSU',640,370,90,K(t,mid(L,E,1,.75),.25),-10)};},[[.2,'flutter'],['L1+2.6','thud']]);
shot(2,2,(t,D,L,E)=>{const h=600,w=h*460/469;return{bg:C.ink,cam:[lerp(1,1.35,eio(K(t,1.0,2))),lerp(640,560,eio(K(t,1,2))),lerp(360,300,eio(K(t,1,2))),0],body:
  `<g transform="translate(560 350) rotate(-2)"><g filter="url(#shd)"><rect x="${f1(-w/2-10)}" y="${f1(-h/2-10)}" width="${f1(w+20)}" height="${f1(h+20)}" fill="${C.cream}"/></g>${photo('clipping',-w/2,-h/2,w,h,'bw')}${scribbleCircle(0,-h*.18,62,78,K(t,1.6,.5),14)}</g>`+
  '',over:`<g opacity="${K(t,.5,.3)}">${strip('1935 · LUSTIG DITANGKAP SECRET SERVICE',930,110,22,{anchor:'middle',bg:C.cream,seed:391,rot:2})}</g>`};},[[0,'thud'],[.5,'paper'],[1.6,'marker']]);
shot(3,3,(t,D,L,E)=>({bg:C.navy,cam:[1+t*.02,640,360,0],body:print('cell',640,350,340,450,-2,{cap:'foto ilustrasi: sel penjara AS, ±1915',capSize:13,s:eob(K(t,0,.4))})+`<g opacity="${K(t,mid(L,E,3,.2),.3)}">${strip('DIADILI',260,200,38,{anchor:'middle',seed:401,rot:-3})}</g><g opacity="${K(t,mid(L,E,3,.65),.3)}">${strip('DIPENJARA',1020,460,38,{anchor:'middle',bg:C.red,col:C.cream,seed:402,rot:3})}</g>`}),[[0,'pop'],['L3+.5','thud'],['L3+1.7','thud']]);
shot(4,4,(t,D,L,E)=>{const W3=[['IDENTITAS PALSU',300,200,-6,.25],['KEBOHONGAN',980,260,5,.45],['MANIPULASI',320,470,3,.62]];
  return{bg:C.paper2,cam:[1+t*.01,640,360,0],body:cut('lustig2',640,720,560,{t,seed:87})+W3.map((w,i)=>{const k=eob(K(t,mid(L,E,4,w[4]),.35));return k>0?`<g transform="translate(${w[1]} ${w[2]}) scale(${f1(k)})">${strip(w[0],0,0,32,{anchor:'middle',rot:w[3],seed:410+i})}</g>`:'';}).join('')+bars(380,900,40,700,K(t,mid(L,E,4,.84),.6))};},[['L4+1.2','pop'],['L4+2.2','pop'],['L4+3.1','pop'],['L4+4.3','thud']]);
shot(5,5,(t,D,L,E)=>({bg:'#101319',cam:[1+t*.015,640,340,0],body:cut('lustig2',640,700,480,{t,seed:88,boil:.4,op:f1(1-K(t,D-2,1.6)*.4)})+`<g opacity="${K(t,.8,.6)}">${strip('1890 — 1947',640,140,40,{anchor:'middle',bg:C.cream,seed:421})}</g><g opacity="${K(t,1.8,.6)}">${text('meninggal dalam tahanan federal',640,195,20,{font:'Special Elite',anchor:'middle',col:C.cream,ls:2})}</g>`}),[[.8,'thud']]);
shot(6,6,(t,D,L,E)=>{const it=[[()=>`<g transform="scale(.55) rotate(-4)">${`<g filter="url(#shd)"><rect x="-240" y="-245" width="480" height="490" fill="${C.cream}"/></g>`+photo('clipping',-230,-235,460,470,'bw')}</g>`,330,330],[()=>print('eiffel1909',0,0,280,220,4),960,260],[()=>`<g transform="scale(.42) rotate(6)">${envelope(0,0,400,255,0,0,0,'untuk kamu')}</g>`,1010,520],[()=>cut('tower09',0,170,320,{t,seed:89,boil:.5}),640,330]];
  return{bg:C.navy,cam:[1+t*.015,640,360,0],body:it.map((x,i)=>{const k=eob(K(t,.1+i*.3,.45));return k>0?`<g transform="translate(${x[1]} ${x[2]}) scale(${f1(k)})">${x[0]()}</g>`:'';}).join('')+`<g opacity="${K(t,mid(L,E,6,.6),.3)}">${strip('TERUS DIKENANG',640,620-30,40,{anchor:'middle',bg:C.red,col:C.cream,seed:431})}</g>`};},[[.1,'pop'],[.4,'pop'],[.7,'pop'],[1.0,'pop'],['L6+3.4','thud']]);
shot(7,8,(t,D,L,E)=>{const cx=lerp(400,880,eio(K(t,L(8)-.1,.8)));return{bg:C.paper,cam:[1,cx,360,0],body:cut('tower09',400,680,560,{t,seed:90,boil:.5})+tag(300,330,'MILIK V. LUSTIG',-16,K(t,.3,.6),22)+cross(420,330,110,K(t,mid(L,E,7,.7),.4))+
  cut('lustig2',780,700,420,{t,seed:91})+cut('biz3',1290,710,460,{t,seed:92,flip:true})+docpaper(1040,400,4,.85,'CONTRAT','TOUR EIFFEL',K(t,L(8)+.3,.4))+hilite(940,180,200,50,K(t,mid(L,E,8,.7),.4))+(K(t,mid(L,E,8,.7),.1)>0?text('PERCAYA',1040,220,40,{anchor:'middle',col:C.ink}):'')};},[[.3,'paper'],['L7+1.7','slash'],['L8-.1','whoosh'],['L8+3.0','marker']]);

// ---------------- BAB 9
seg(9,'PENUTUP — PELAJARAN DARI SEBUAH PENIPUAN',[
'Ada satu hal menarik dari kisah Victor Lustig.',
'Dia tidak perlu membobol gedung.',
'Dia tidak perlu mencuri sebuah benda.',
'Dia bahkan tidak perlu menyentuh Menara Eiffel.',
'Dia hanya perlu menciptakan sebuah cerita yang cukup meyakinkan.',
'Dan korbannya sendiri yang menyerahkan uang.',
'Penipuan ini berhasil karena memanfaatkan beberapa kelemahan manusia.',
'Keinginan untuk mendapatkan keuntungan besar.',
'Rasa takut kehilangan kesempatan langka.',
'Dan keyakinan bahwa kita cukup pintar untuk mengenali sebuah peluang bisnis.',
'Mungkin bagian paling berbahaya dari sebuah penipuan bukanlah orang yang menyampaikan kebohongan.',
'Melainkan ketika kita terlalu sibuk membayangkan keuntungan yang akan didapat...',
'Sampai lupa mempertanyakan apakah tawaran itu masuk akal.',
'Karena terkadang, orang tidak tertipu karena mereka tidak pintar.',
'Mereka tertipu karena terlalu ingin percaya bahwa sesuatu yang mustahil bisa menjadi kenyataan.',
'Dan itulah bagaimana seorang pria berhasil menjual Menara Eiffel...',
'Tanpa pernah memilikinya.'],{extra:{5:.3,12:.4,14:.6,15:.4,16:6.5},music:[[0,'calm'],[15,'sunflower']]});
shot(0,0,(t,D)=>({bg:C.paper,cam:[1.1-t*.03,640,350,0],body:cut('lustig2',640,600,380,{t,seed:93})+hand('satu hal menarik...',760,250,50,K(t,.6,.7),{rot:-5})}),[[.6,'pen']]);
shot(1,3,(t,D,L,E)=>{const X=[[300,1,'membobol'],[640,2,'mencuri'],[980,3,'menyentuh']];
  const pan=(i,inner)=>{const k=eob(K(t,L(X[i][1]),.35));return k>0?`<g transform="translate(${X[i][0]} 330) scale(${f1(k)}) rotate(${[-2,1.5,-1][i]})"><g filter="url(#shd)">${torn(-155,-200,310,400,500+i,C.cream,{j:3})}</g>${inner}</g>`:'';};
  return{bg:C.navy,cam:[1,640,360,0],body:pan(0,print('crillon',0,-20,250,170,0,{border:0}))+pan(1,diamond(0,-30,1.2))+pan(2,cut('tower09',-20,170,330,{t,seed:94,boil:.5})+handShape(80,40,.8,-20))+
   X.map((x,i)=>bigX(x[0],330,240,280,L(x[1])+.6,t)+hand(x[2],x[0]-70,590-40,40,K(t,L(x[1])+.3,.4),{col:C.cream})).join('')};},[['L1','pop'],['L1+.6','slash'],['L2','pop'],['L2+.6','slash'],['L3','pop'],['L3+.6','slash']]);
shot(4,4,(t,D,L,E)=>{const Ls=['Pemerintah Prancis akan','menjual Menara Eiffel.','Sangat rahasia.','Hanya untuk Anda.'];const tk=K(t,.4,Math.max(1,D-1.2));
  return{bg:C.paper2,cam:[1+t*.012,640,360,0],body:`<g transform="translate(640 350) rotate(-1.5)"><g filter="url(#shd)"><rect x="-330" y="-240" width="660" height="480" fill="${C.cream}"/></g>${Ls.map((l,i)=>text(typed(l,K(tk,i/4,1/4)),-280,-120+i*70,34,{font:'Special Elite'})).join('')}</g>`+`<g opacity="${K(t,.1,.3)}">${strip('SEBUAH CERITA',110,110,30,{rot:-2,bg:C.ink,col:C.cream,seed:511})}</g>`};},[[.4,'type',3.2]]);
shot(5,5,(t,D)=>{let b='';for(let i=0;i<6;i++){const k=eio(K(t,.2+i*.14,.8));if(k<=0)continue;b+=bill(lerp(1400,380+(i-2.5)*14,k),lerp(300,520-i*7,k)-Math.sin(k*Math.PI)*160,lerp(20,-14+i*6,k)+Math.sin(k*Math.PI)*90,.9);}
  return{bg:C.paper,cam:[1+t*.01,640,360,0],body:cut('lustig2',380,710,500,{t,seed:95})+b+hand('diserahkan sendiri',780,240,48,K(t,1.2,.6),{rot:-4})};},[[.2,'flutter'],[1.2,'pen']]);
shot(6,9,(t,D,L,E)=>({bg:C.navy,cam:[1+t*.006,640,350,0],body:`<g opacity="${K(t,.1,.3)}">${strip('KELEMAHAN MANUSIA',640,90,36,{anchor:'middle',bg:C.cream,seed:521,rot:-1})}</g>`+
  card(300,370,-4,K(t,L(7),.4),'SERAKAH',bill(0,0,-8,.9))+card(640,380,2,K(t,L(8),.4),'TAKUT|KETINGGALAN',hourglass(0,0,.8))+card(980,370,-2,K(t,L(9),.4),'MERASA|PINTAR',magnifier(0,-10,45,30))}),[[.1,'thud'],['L7','pop'],['L8','pop'],['L9','pop']]);
shot(10,10,(t,D,L,E)=>({bg:C.paper,cam:[1+t*.01,640,360,0],body:cut('lustig2',420,720,520,{t,seed:96})+`<g opacity="${K(t,.3,.3)}">${strip('PEMBOHONG',900,240,44,{anchor:'middle',seed:531,rot:2})}</g>`+stroke('M760,244 L1040,236',300,K(t,mid(L,E,10,.6),.3),C.red,8)+hand('bukan yang paling berbahaya',700,360,40,K(t,mid(L,E,10,.7),.7),{rot:-3})}),[[.3,'thud'],['L10+3.0','slash'],['L10+3.4','pen']]);
shot(11,12,(t,D,L,E)=>{let r='';for(let i=0;i<7;i++){const ph=(t*.5+i/7)%1;r+=bill(560+((i*97)%420),lerp(140,420,ph),(i*37)%30-15,.6);}const q=K(t,L(12)+.4,.6);
  return{bg:C.paper2,cam:[1+t*.008,640,360,0],body:cut('biz3',230,720,420,{t,seed:97})+bubble(770,280,330,200,K(t,.3,.5),330,250,`<g clip-path="url(#bc)">${r}</g><clipPath id="bc"><ellipse cx="770" cy="280" rx="320" ry="190"/></clipPath>`+cut('tower09',770,440,260,{t,seed:98,boil:.4}))+
   `<g transform="translate(1150 560) scale(${f1(lerp(.4,1.6,eob(q)))})">${text('?',0,0,90,{font:'Permanent Marker',anchor:'middle',col:q>0?C.red:'#9a9486'})}</g>`+hand('masuk akal?',900,640-40,40,K(t,L(12)+1.0,.5))};},[[.3,'pop'],['L12+.4','hit'],['L12+1.0','pen']]);
shot(13,14,(t,D,L,E)=>{const ty=K(t,L(14)+.2,.6);return{bg:C.navy,cam:[1+t*.008,640,360,0],body:`<g opacity="${f1(K(t,.1,.3)*(1-K(t,L(14),.3)*.6))}">${strip('BUKAN SOAL PINTAR',640,200,44,{anchor:'middle',bg:C.cream,seed:541})}</g>`+
  (ty>0?`<g transform="translate(0 30)">${text(typed('MUSTAHIL?',ty),640,380,72,{anchor:'middle',col:C.cream,ls:3})}${stroke('M440,360 L850,350',420,K(t,mid(L,E,14,.55),.3),C.red,10)}</g>`:'')+`<g opacity="${K(t,mid(L,E,14,.65),.3)}">${strip('INGIN PERCAYA',640,520,52,{anchor:'middle',bg:C.red,col:C.cream,seed:542,rot:-2})}</g>`};},[[.1,'thud'],['L14+.2','type',.6],['L14+2.4','slash'],['L14+2.8','hit']]);
shot(15,16,(t,D,L,E)=>{const lf=K(t,L(16)+.2,1.2);const fin=K(t,L(16)+2.4,.8);const cr=K(t,L(16)+3.6,.6);
  const ln=(s,y,size,k,o={})=>`<g transform="translate(0 ${f1(lerp(30,0,eo(k)))})" opacity="${f1(k)}">${o.box?`<rect x="${f1(640-o.box/2)}" y="${f1(y-size*.88)}" width="${o.box}" height="${f1(size*1.12)}" fill="${C.red}"/>`:''}${text(s,640,y,size,{anchor:'middle',col:C.cream,ls:1})}</g>`;
  return{bg:C.navy,cam:[1+t*.01,640,360,0],body:cut('tower09',250,735,620,{t,seed:99,boil:.5})+cut('lustig2',1110,700,470,{t,seed:100,op:f1(1-lf)})+
   ln('PRIA YANG',250,40,K(t,.3,.35))+ln('MENJUAL',335,84,K(t,.5,.35))+ln('MENARA EIFFEL',438,70,K(t,.8,.35),{box:600})+`<g opacity="${K(t,L(16)+.4,.6)}">${text('tanpa pernah memilikinya.',640,515,30,{font:'Caveat',anchor:'middle',col:C.cream,weight:700})}</g>`,
   top:`<rect x="0" y="0" width="${W}" height="${H}" fill="#000" opacity="${f1(fin)}"/>`+(cr>0?`<g opacity="${f1(cr)}">${text('SUMBER ARSIP',640,250,22,{anchor:'middle',col:C.cream,ls:4})}${text('Library of Congress · Wikimedia Commons · Internet Archive',640,290,20,{font:'Special Elite',anchor:'middle',col:C.cream})}${text('MUSIK',640,370,22,{anchor:'middle',col:C.cream,ls:4})}${text('“Sun Flower Slow Drag” & “Parade of the Wooden Soldiers” — US Marine Band',640,410,18,{font:'Special Elite',anchor:'middle',col:C.cream})}${text('“Crazy Bone Rag” — rekaman 1914, National Jukebox (LoC)',640,440,18,{font:'Special Elite',anchor:'middle',col:C.cream})}${text('Semua materi arsip: domain publik',640,500,16,{font:'Special Elite',anchor:'middle',col:'#9a9486'})}</g>`:'')};},[[.8,'thud'],['L16+2.4','end']]);
