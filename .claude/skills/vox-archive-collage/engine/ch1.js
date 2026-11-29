// ===== Bab 1 v3 — kolase rapat: subjek digunting dari arsip, tipografi gunting-tempel, gerak stop-motion, metafora visual
(function(){
const bgMap=(cx,cy,seed)=>(l,c)=>`<g transform="translate(${cx+120},${cy+60}) rotate(${seed%2?-4:5})" opacity=".07" style="mix-blend-mode:multiply"><image href="assets/stk/worldmap.png" x="-1100" y="-842" width="2200" height="1684"/></g>`;
const fgPaper=(cx,cy)=>(l,c)=>scraps(cx,cy,c.t,3)+`<g transform="translate(${cx+950},${cy+470}) rotate(16)" filter="url(#blur9)" opacity=".8"><image href="assets/tex/sheet_cream.webp" x="-110" y="-185" width="220" height="370"/></g><g transform="translate(${cx-760},${cy+320}) rotate(-24) scale(2)" filter="url(#blur4)" opacity=".85">${tape(0,0,200,0)}</g>`;
const PINK='#F4A3B5';

// ---------- beat 1: Perjanjian Breda
const b1=(l,c)=>{ const cx=900,cy=620; let g='';
  g+=sheet('vermilion',cx+30,cy+10,900,90,K(l,0,.5));
  g+=pc(c,'news1',cx-380,cy-335,700,-6,.1,{type:'l',sh:0})+geo(c,'circle',cx+470,cy-205,140,.2,YEL);
  g+=pc(c,'t_proc',cx+10,cy-215,1150,1.2,.3,{type:'l',sh:1,seed:3});
  g+=pc(c,'t_crowd',cx-20,cy+75,980,-1.2,.6,{type:'slap',sh:2,kb:.04,seed:5});
  g+=pc(c,'t_title',cx-10,cy-118,880,-.8,1.1,{type:'u',sh:1,seed:7});
  g+=ransom(c,['PERJANJIAN','BREDA'],cx-190,cy-352,74,1.4,{seed:3});
  g+=typed(c,'31 JULI 1667',cx+320,cy-352,40,2.0,3);
  g+=hangPc(c,'medal_gb',cx+545,cy-130,300,330,1.6,{ph:0,rot:10})+hangPc(c,'medal_nl',cx-570,cy-90,260,300,2.1,{ph:1.7,rot:-12});
  g+=ransom(c,['INGGRIS'],cx+545,cy+50,36,2.4,{cc:4,seed:5})+ransom(c,['BELANDA'],cx-560,cy+75,36,2.8,{cc:2,seed:6});
  g+=geo(c,'zig',cx-655,cy+95,70,2.6,BLUE,-20)+geo(c,'tri',cx+665,cy+10,58,2.9,ORG,12);
  g+=pc(c,'t_breda',cx-545,cy+215,360,-7,3.0,{type:'slap',sh:1,seed:13})+hand(c,'Breda',cx-640,cy+330,66,3.5,-6,INK,11);
  g+=pc(c,'t_riders',cx+560,cy+240,340,8,3.4,{type:'slap',sh:1,seed:14});
  g+=hand(c,'damai!',cx+150,cy+352,86,4.2,-4,YEL,12)+harrow(c,cx+60,cy+318,cx+20,cy+226,50,4.6,YEL,7);
  g+=tape(cx-480,cy-300,150,-35)+tape(cx+470,cy+340,150,-30);
  return g; };

// ---------- beat 2: peta berubah — potongan peta dirakit ulang, pin berganti pemilik
const b2=(l,c)=>{ const cx=2500,cy=580; let g=''; const k=ease(K(l,.45,1.1));
  const ap=pcP('w_amer',420), ep=pcP('w_euas',500), cA=(x,y)=>[(x-250)*1.1034+24,(y-300)*1.1034+24], cE=(x,y)=>[(x-820)*1.0556+24,(y-300)*1.0556+24];
  const NY=ap(...cA(792,622)), BR=ep(...cE(1030,582)), BA=ep(...cE(1470,812));
  const ax=lerp(cx-430,cx-250,k), ay=lerp(cy-70,cy+30,k), ar=lerp(-9,-1.2,k), ex=lerp(cx+430,cx+215,k), ey=lerp(cy+110,cy+30,k), er=lerp(8,1,k);
  const flip=K(l,3.4,.6);
  g+=sheet('marigold',cx+40,cy+30,840,90,K(l,0,.5));
  g+=pc(c,'news0',cx+360,cy-345,700,5,.1,{type:'r',sh:0})+geo(c,'circle',cx-610,cy-225,115,.2,RED)+geo(c,'zig',cx+660,cy+330,70,.3,INK,10);
  g+=pc(c,'w_amer',ax,ay,420,ar,.4,{type:'slap',sh:2,seed:21,over:(flip>0?pinflip(NY[0],NY[1],1.3,flip,ORG,BLUE):pin(NY[0],NY[1],1.3,ORG))+(flip>=1?pulse(NY[0],NY[1]-14,l,BLUE,10,50):'')});
  g+=pc(c,'w_euas',ex,ey,500,er,.7,{type:'slap',sh:2,seed:22,over:pin(BR[0],BR[1],1.3,ORG)+pin(BA[0],BA[1],1.3,ORG)+pulse(BR[0],BR[1]-14,l,ORG,10,46)});
  if(k>=1){ const B=[ex+BR[0],ey+BR[1]-12], N=[ax+NY[0],ay+NY[1]-12], A2=[ex+BA[0],ey+BA[1]-12], r1=route(B,N,70,K(l,1.8,1.4),INK,5), r2=route(B,A2,120,K(l,2.6,1.8),INK,5); g+=r1.svg+r2.svg+ransom(c,['BREDA'],B[0]-5,B[1]-70,30,1.9,{cc:1,seed:3})+ransom(c,['NEW','YORK'],N[0]-30,N[1]-72,30,3.5,{cc:4,seed:5})+ransom(c,['BANDA'],A2[0]+10,A2[1]-70,30,4.2,{cc:2,seed:6}); }
  g+=ransom(c,['PETA'],cx+600,cy-135,124,1.0,{seed:2,cc:1})+ransom(c,['BERUBAH'],cx+560,cy+25,112,1.3,{seed:4,cc:2,f:0});
  
  g+=pc(c,'w_cart',cx+640,cy+235,310,-8,2.4,{type:'slap',sh:1,seed:23});
  g+=hand(c,'siapa pegang apa?',cx+340,cy+345,70,4.0,-5,INK,21);
  g+=hangStar(c,cx-790,cy-370,34,170,2.2,YEL)+hangStar(c,cx-690,cy-370,22,110,2.6,BLUE,{ph:1.2});
  g+=tape(cx-480,cy-330,150,-30)+tape(cx+300,cy+330,150,30);
  return g; };

// ---------- beat 3: Nieuw Amsterdam -> New York
const b3=(l,c)=>{ const cx=4200,cy=640; let g='';
  const hp=pcP('n_hero',1020), town=hp((560-300)*1.0163+24,(830-600)*1.0163+24); const sk=K(q12(l),2.3,.6);
  g+=sheet('indigo',cx+10,cy+30,860,90,K(l,0,.5));
  g+=geo(c,'circle',cx+480,cy-245,150,.2,YEL)+pc(c,'news2',cx-470,cy+372,740,-4,.2,{type:'l',sh:0});
  g+=pc(c,'n_hero',cx-70,cy+40,1020,1.3,.4,{type:'slap',sh:2,kb:.05,seed:31,over:scribbleCircle(town[0],town[1],205,62,K(l,3.1,.8),-3,RED,9)});
  g+=pc(c,'novibelgii',cx+470,cy+255,360,8,1.4,{type:'r',sh:2,d:1.12,spin:10,seed:32});
  g+=ransom(c,['NIEUW','AMSTERDAM'],cx-270,cy-298,60,1.0,{seed:6,cc:5,f:1});
  if(sk>0) g+=`<line x1="${cx-560}" y1="${cy-298}" x2="${f1(lerp(cx-560,cx+40,easeOut(sk)))}" y2="${cy-306}" stroke="${RED}" stroke-width="15" stroke-linecap="round" filter="url(#marker)"/>`;
  g+=typed(c,'DIAMBIL INGGRIS · 1664',cx+330,cy-352,32,1.6,3);
  g+=ransom(c,['NEW','YORK'],cx+180,cy-215,132,2.8,{seed:9,cc:2});
  g+=stamp(c,'TETAP DI INGGRIS',cx-20,cy+318,64,4.6,-5,RED);
  g+=geo(c,'tri',cx-650,cy-120,70,2.0,PINK,-15)+geo(c,'half',cx+640,cy+80,70,2.2,TEALC,0);
  g+=hangStar(c,cx+740,cy-330,34,150,2.4,PINK,{ph:.6})+hangStar(c,cx+650,cy-330,22,100,2.8,YEL,{ph:2});
  g+=tape(cx-500,cy-310,150,-35)+tape(cx+480,cy+330,150,-30);
  return g; };
const TEALC='#16837A';

// ---------- beat 4: Banda 1599 + kaca pembesar ke Pulau Run
const b4=(l,c)=>{ const cx=4200,cy=1800; let g=''; const Wb=860, bp=pcP('banda1599',Wb), S=(x,y)=>bp((x-160)*1.0331+30,(y-150)*1.0331+30);
  const run=S(238,462), mapX=cx-150, mapY=cy+20, LX=cx+450, LY=cy-70, R=190, lk=K(q12(l),1.8,.5), fl=K(l,4.6,.5);
  const e=IM['cut/banda1599'], hh=Wb*e[1]/e[0];
  g+=sheet('teal',cx+10,cy+30,880,90,K(l,0,.5));
  g+=geo(c,'tri',cx-610,cy-225,105,.2,YEL,-10)+geo(c,'circle',cx+640,cy+340,60,.3,PINK);
  g+=pc(c,'banda1599',mapX,mapY,Wb,-1.5,.3,{type:'slap',sh:2,kb:.03,seed:41});
  g+=pc(c,'b_ships',cx-520,cy+315,300,-6,3.2,{type:'slap',sh:1,seed:42})+pc(c,'b_gunung',cx+20,cy+345,330,4,3.6,{type:'slap',sh:1,seed:43});
  if(lk>0){ const rp=route([mapX+run[0],mapY+run[1]],[LX-R*.9,LY+20],60,K(l,1.6,.6),RED,6); g+=rp.svg;
    g+=`<g transform="translate(${LX},${LY}) scale(${back(lk,1.6).toFixed(3)})"><g filter="url(#sh2)"><circle r="${R+14}" fill="#C8A24A"/></g><rect x="${R*.62}" y="${R*.62}" width="170" height="40" rx="18" fill="#5A3A22" transform="rotate(45 ${R*.62} ${R*.62})"/><circle r="${R}" fill="#F6EFD8"/>
      <clipPath id="lpc"><circle r="${R-4}"/></clipPath><g clip-path="url(#lpc)"><g transform="translate(${f1(-run[0]*3)},${f1(-run[1]*3)}) scale(3)"><image href="assets/cut/banda1599.png" x="${-Wb/2}" y="${f1(-hh/2)}" width="${Wb}" height="${f1(hh)}"/></g>${pulse(0,20,l,RED,20,120,2)}${scribbleCircle(0,10,118,92,K(l,2.6,.8),-6,RED,8)}<g transform="translate(0,34)">${fl>0?pinflip(0,0,1.5,fl,BLUE,ORG):pin(0,0,1.5,BLUE)}</g></g><circle r="${R}" fill="none" stroke="#E8C96A" stroke-width="12"/><path d="M${-R*.7},${-R*.45} A${R*.85},${R*.85} 0 0,1 ${-R*.25},${-R*.8}" fill="none" stroke="#fff" stroke-width="9" opacity=".7" stroke-linecap="round"/></g>`; }
  g+=ransom(c,['PULAU','RUN'],cx-250,cy-328,100,1.0,{seed:7,cc:2})+hangStar(c,cx+740,cy-300,32,140,2.0,YEL,{ph:1})+hangStar(c,cx+815,cy-300,20,90,2.4,PINK,{ph:2.4});
  g+=typed(c,'PETA BELANDA · 1599',cx+340,cy-352,32,1.3,3);
  g+=hand(c,'diduga Run',cx+330,cy+170,64,3.0,-6,YEL,31);
  g+=typed(c,'INGGRIS MELEPAS KLAIM',cx+400,cy+262,30,4.6,-3);
  g+=tape(cx+520,cy-300,150,40)+tape(cx-540,cy+300,150,-30);
  return g; };

// ---------- beat 5: pala + persebarannya ke dunia
const b5=(l,c)=>{ const cx=2500,cy=1840; let g=''; const ep=pcP('w_euas',470), cE=(x,y)=>[(x-820)*1.0556+24,(y-300)*1.0556+24];
  const BA=ep(...cE(1470,812)), BR=ep(...cE(1030,582)), CP=ep(...cE(1030,900)), W0=ep(...cE(840,720));
  const rr=[route(BA,BR,-110,K(l,2.2,1.6),RED,5),route(BA,CP,-60,K(l,2.8,1.6),RED,5),route(BA,W0,-90,K(l,3.4,1.8),RED,5)];
  const nut=(pt)=>`<image href="assets/cut/p_nutA.png" x="-26" y="-31" width="52" height="63" transform="translate(${f1(pt[0])},${f1(pt[1])})"/>`;
  let over=pulse(BA[0],BA[1]-14,l,RED,12,60,2)+pin(BA[0],BA[1],1.05,RED); rr.forEach(r=>over+=r.svg); rr.forEach((r,i)=>{ if(K(l,2.2+i*.6,1.6)>0&&K(l,2.2+i*.6,1.6)<.98) over+=nut(r.pt); else if(K(l,2.2+i*.6,1.6)>=.98) over+=nut(r.pt); });
  g+=sheet('pink',cx+20,cy+30,860,90,K(l,0,.5));
  g+=geo(c,'circle',cx-320,cy+20,255,.2,YEL)+geo(c,'zig',cx-640,cy-220,75,.3,BLUE,-15);
  g+=pc(c,'p_fruit',cx-390,cy-10,430,-5,.5,{type:'slap',sh:2,kb:.05,seed:51});
  g+=pc(c,'p_half',cx-95,cy+95,420,6,1.2,{type:'u',sh:2,seed:52})+pc(c,'p_pair',cx-420,cy+265,380,-5,1.6,{type:'l',sh:2,seed:56})+hangPc(c,'p_nutA',cx-560,cy+120,170,540,1.8,{ph:.8,rot:-12,sh:1})+hangPc(c,'p_nutB',cx-170,cy-150,190,300,2.0,{ph:2.2,rot:16,sh:1});
  g+=pc(c,'w_euas',cx+385,cy+35,470,2,.9,{type:'r',sh:2,seed:55,over});
  g+=ransom(c,['HAMPIR','SATU-SATUNYA'],cx+300,cy-352,64,1.4,{seed:2,cc:2})+ransom(c,['PENGHASIL','PALA','DUNIA'],cx+310,cy-282,64,2.0,{seed:5,cc:4,f:1});
  g+=hand(c,'cuma dari sini!',cx+390,cy+340,70,3.8,-4,INK,51)+harrow(c,cx+450,cy+300,cx+560,cy+135,-70,4.2,INK,6);
  g+=tape(cx-640,cy-300,150,-30)+tape(cx+250,cy+320,150,-28);
  return g; };

// ---------- beat 6: timbangan — sebutir pala vs kekuatan negara
const b6=(l,c)=>{ const cx=900,cy=1800; let g=''; const y0=cy-30, tk=K(l,.9,.8), th=lerp(0,13,ease(tk))+((l>3.4)?0:0);
  const tilt=l<3.4?13*ease(K(l,.9,.8)):lerp(13,-14,back(K(l,3.4,.9),1.7)), rad=tilt*Math.PI/180, ex=380*Math.cos(rad), ey=380*Math.sin(rad);
  const Lp=[cx-ex,y0-ey], Rp=[cx+ex,y0+ey], panY=210;
  g+=sheet('ink',cx,cy+10,1000,90,K(l,0,.5))+geo(c,'circle',cx-640,cy+270,115,.2,YEL)+geo(c,'zig',cx+660,cy-70,80,.3,RED,8);
  g+=ransom(c,['KENAPA','SEBUTIR','PALA'],cx,cy-330,90,.3,{seed:2,cc:0})+ransom(c,['BISA','MEMBUAT','NEGARA','BERPERANG?'],cx,cy-215,80,1.0,{seed:4,cc:3,f:1});
  if(l>.8){ g+=`<g filter="url(#sh1)">${torn(34,350,3,YEL,4).replace('<path','<path transform="translate('+cx+','+(cy+130)+')"')}${torn(300,46,5,'#FBF8F1',5).replace('<path','<path transform="translate('+cx+','+(cy+318)+')"')}</g>`;
    g+=`<g transform="translate(${cx},${y0}) rotate(${f1(tilt)})"><g filter="url(#sh1)">${torn(780,38,7,RED,5)}</g></g><circle cx="${cx}" cy="${y0}" r="22" fill="#FBF8F1" stroke="${INK}" stroke-width="6"/>`;
    for(const P of [Lp,Rp]) g+=`<g stroke="#FBF8F1" stroke-width="4" opacity=".9"><line x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(P[0]-110)}" y2="${f1(P[1]+panY)}"/><line x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(P[0]+110)}" y2="${f1(P[1]+panY)}"/></g><g filter="url(#sh1)" transform="translate(${f1(P[0])},${f1(P[1]+panY)})">${torn(270,34,Math.round(P[0]),'#FBF8F1',5)}</g>`; }
  g+=pc(c,'shipmodel',Rp[0]-5,Rp[1]+panY-100,270,-3,1.2,{type:'d',sh:2,seed:61})+pc(c,'grenade',Rp[0]+85,Rp[1]+panY-36,120,10,1.7,{type:'d',sh:2,seed:62})+pc(c,'medal_gb',Rp[0]-95,Rp[1]+panY-34,115,-8,2.1,{type:'d',sh:2,seed:63});
  g+=pc(c,'p_nutA',Lp[0],Lp[1]+panY-48,100,6,3.0,{type:'d',sh:2,dur:.35,seed:64});
  g+=hand(c,'?',cx-570,cy+70,210,3.8,-12,YEL,61)+hand(c,'?',cx+580,cy+150,150,4.1,10,RED,62);
  g+=hangStar(c,cx-780,cy-310,30,130,2.2,YEL)+hangStar(c,cx+790,cy-300,30,150,2.6,RED,{ph:1.6});
  g+=tape(cx-250,cy-290,160,-4)+tape(cx+300,cy-290,160,5);
  return g; };

const bg=(cx,cy,s)=>bgMap(cx,cy,s), fg=(cx,cy)=>fgPaper(cx,cy);
const NYp=(()=>{ const ap=pcP('w_amer',420), cA=(x,y)=>[(x-250)*1.1034+24,(y-300)*1.1034+24], q=ap(...cA(792,622)); return [2250+q[0],610+q[1]-52]; })();
(window.CH=window.CH||[]).push({id:'pembuka',num:1,hud:'PEMBUKA',theme:THEMES.krem,board:{w:5400,h:2500},intro:4.6,
 card:{tag:'',title:'PALA',sub:'Pulau kecil yang mengubah peta dunia'},cam0:[1100,740,1.5,-3],
 beats:[
  {dur:6.8,line:'Tahun **1667**, Inggris dan Belanda menandatangani **perjanjian damai** di kota Breda.',at:[900,620],zout:{x:1445,y:460,r:105},cam:[900,690,1.26,-1.4],cam2:[900,650,1.0,0],bg:bg(900,620,1),fg:fg(900,620),draw:b1,sfx:[[.2,'paper'],[.35,'thud'],[.6,'thud'],[1.1,'pop'],[1.4,'pop'],[1.6,'pop'],[2.1,'pop'],[3.0,'pop'],[3.4,'pop'],[4.2,'marker']]},
  {dur:6.8,line:'Perang di antara mereka berakhir, dan **peta kekuasaan dunia** ikut berubah.',at:[2500,580],zin:'in',zout:{x:NYp[0],y:NYp[1],r:70},cam:[2700,650,.96,1.2],cam2:[2700,640,1.08,0],bg:bg(2500,580,2),fg:fg(2500,580),draw:b2,sfx:[[.2,'paper'],[.5,'pop'],[.8,'pop'],[1.4,'thud'],[1.8,'tick'],[3.4,'pop'],[4.0,'marker']]},
  {dur:7.2,line:'Di Amerika, Inggris tetap menguasai kota yang sudah mereka namai **New York**.',at:[4200,640],zin:'in',zout:{x:4170,y:800,r:125},cam:[4200,690,1.2,-1.0],cam2:[4200,680,1.0,0],bg:bg(4200,640,3),fg:fg(4200,640),draw:b3,sfx:[[.2,'paper'],[.5,'thud'],[1.0,'pop'],[1.6,'pop'],[2.3,'marker'],[2.8,'pop'],[3.1,'marker'],[4.6,'thud']]},
  {dur:7.2,line:'Di Maluku, Inggris melepas klaimnya atas sebuah pulau kecil bernama **Run**.',at:[4200,1800],zin:'out',zout:{x:4650,y:1730,r:150},cam:[4230,1860,1.0,1.0],cam2:[4420,1780,1.2,0],bg:bg(4200,1800,4),fg:fg(4200,1800),draw:b4,sfx:[[.2,'paper'],[.4,'thud'],[1.0,'pop'],[1.8,'pop'],[2.6,'marker'],[3.2,'pop'],[3.6,'pop'],[4.6,'pop']]},
  {dur:7.0,line:'Pulau itu bagian dari Kepulauan Banda, yang kala itu hampir satu-satunya penghasil **pala** dunia.',at:[2500,1840],zin:'in',zout:{x:2330,y:1605,r:72},cam:[2520,1890,1.16,-1.0],cam2:[2520,1880,.98,0],bg:bg(2500,1840,5),fg:fg(2500,1840),draw:b5,sfx:[[.2,'paper'],[.5,'thud'],[.9,'pop'],[1.2,'pop'],[1.4,'pop'],[2.2,'tick'],[2.8,'tick'],[3.8,'marker']]},
  {dur:6.4,line:'Kenapa sebutir biji pala bisa membuat **negara-negara berperang**?',at:[900,1800],cut:true,cam:[900,1870,.97,1.0],cam2:[900,1850,1.1,0],bg:bg(900,1800,6),fg:fg(900,1800),draw:b6,sfx:[[.3,'pop'],[.6,'pop'],[1.0,'pop'],[1.2,'thud'],[1.7,'thud'],[2.1,'thud'],[3.0,'thud'],[3.6,'pop'],[3.8,'marker']]}
 ]});
})();
