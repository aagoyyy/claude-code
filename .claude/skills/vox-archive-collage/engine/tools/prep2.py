import numpy as np, os, random, json
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
from scipy import ndimage as ndi
RAW='../assets/raw'; OUT='../assets/cut'; TEX='../assets/tex'; os.makedirs(OUT,exist_ok=True)
INK=(24,30,52); CREAM=(251,247,238)
def load(name,box=None,maxw=1100):
    im=Image.open(f'{RAW}/{name}.jpg').convert('RGB')
    if box: im=im.crop(box)
    s=min(1,maxw/im.width); return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
def blob_mask(m,margin,seed,wob=8):
    dil=ndi.distance_transform_edt(~m)
    rng=np.random.default_rng(seed); noise=ndi.gaussian_filter(rng.standard_normal(m.shape),5); noise=noise/(noise.std()+1e-9)
    return dil<(margin+noise*wob)
def inksticker(name,out,box,maxw=1000,margin=20,ink=INK,gamma=1.0,close=12,thr=.22,rect_ok=0.0,seed=3,flatten=0.0):
    im=load(name,box,maxw); g=np.asarray(im.convert('L')).astype(float)
    paper=np.percentile(g,88); a=np.clip((paper-g)/max(paper-45,1),0,1)**gamma
    h,w=a.shape; pad=margin+10
    A=np.zeros((h+2*pad,w+2*pad)); A[pad:pad+h,pad:pad+w]=a
    m=A>thr; m=ndi.binary_closing(m,iterations=close); m=ndi.binary_fill_holes(m)
    lab,n=ndi.label(m)
    if n>1:
        sizes=ndi.sum(m,lab,range(1,n+1)); keep=[i+1 for i,s in enumerate(sizes) if s>0.04*sizes.max()]; m=np.isin(lab,keep)
    if m[pad:pad+h,pad:pad+w].mean()>rect_ok:   # nearly the whole crop is ink -> torn rectangle instead of a blob
        rng=random.Random(seed); big=Image.new('L',(A.shape[1]*3,A.shape[0]*3),0); d=ImageDraw.Draw(big); x0,y0,x1,y1=pad-margin*.6,pad-margin*.6,pad+w+margin*.6,pad+h+margin*.6; pts=[]
        for x in np.arange(x0,x1,20): pts.append((x,y0+(rng.random()-.5)*margin*.8))
        for y in np.arange(y0,y1,20): pts.append((x1+(rng.random()-.5)*margin*.8,y))
        for x in np.arange(x1,x0,-20): pts.append((x,y1+(rng.random()-.5)*margin*.8))
        for y in np.arange(y1,y0,-20): pts.append((x0+(rng.random()-.5)*margin*.8,y))
        d.polygon([(x*3,y*3) for x,y in pts],fill=255); base=np.asarray(big.resize(A.shape[::-1],Image.LANCZOS)).astype(float)/255
    else:
        base=np.asarray(Image.fromarray((blob_mask(m,margin,seed)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.3))).astype(float)/255
    H,W=A.shape; res=np.zeros((H,W,4),float); res[...,:3]=np.array(CREAM); res[...,3]=base*255
    ia=np.clip(A*(1-flatten)+flatten*(A>.35),0,1)*base
    for c in range(3): res[...,c]=res[...,c]*(1-ia)+ink[c]*ia
    Image.fromarray(res.astype('uint8'),'RGBA').save(f'{OUT}/{out}.png'); return (W,H)
def tornpiece(name,out,box,maxw=900,margin=24,seed=5,jit=.07,sat=1.12,con=1.08,poly=True):
    im=load(name,box,maxw); im=ImageEnhance.Color(im).enhance(sat); im=ImageEnhance.Contrast(im).enhance(con); w,h=im.size
    W,H=w+2*margin,h+2*margin; rng=random.Random(seed); sc=3; big=Image.new('L',(W*sc,H*sc),0); d=ImageDraw.Draw(big)
    pts=[]; a=margin*.7
    for x in np.arange(a,W-a,24): pts.append((x,a+(rng.random()-.5)*margin*.9+(rng.random()-.5)*h*jit*(1 if poly else 0)))
    for y in np.arange(a,H-a,24): pts.append((W-a+(rng.random()-.5)*margin*.9+(rng.random()-.5)*w*jit*(1 if poly else 0),y))
    for x in np.arange(W-a,a,-24): pts.append((x,H-a+(rng.random()-.5)*margin*.9+(rng.random()-.5)*h*jit*(1 if poly else 0)))
    for y in np.arange(H-a,a,-24): pts.append((a+(rng.random()-.5)*margin*.9+(rng.random()-.5)*w*jit*(1 if poly else 0),y))
    d.polygon([(x*sc,y*sc) for x,y in pts],fill=255); mk=big.resize((W,H),Image.LANCZOS)
    inner=Image.new('L',(W,H),0); ImageDraw.Draw(inner).polygon([(x+(margin-a)*(1 if x<W/2 else -1)*.0,y) for x,y in [(margin+8,margin+8),(W-margin-8,margin+8),(W-margin-8,H-margin-8),(margin+8,H-margin-8)]],fill=255)
    base=Image.new('RGBA',(W,H),CREAM+(0,)); base.putalpha(mk); base.paste(im,(margin,margin)); r=Image.new('RGBA',(W,H),(0,0,0,0)); r.paste(base,(0,0),mk); r.save(f'{OUT}/{out}.png'); return r.size
def ellipsecut(name,out,center,rx,ry,maxw=420,margin=16,ink=INK,seed=3,rot=0):
    cx,cy=center; box=(int(cx-rx-30),int(cy-ry-30),int(cx+rx+30),int(cy+ry+30)); im=load(name,box,maxw); g=np.asarray(im.convert('L')).astype(float)
    sc=im.width/(box[2]-box[0]); h,w=g.shape; yy,xx=np.mgrid[0:h,0:w]; ex=(xx-w/2)/(rx*sc); ey=(yy-h/2)/(ry*sc)
    inside=(ex**2+ey**2)<=1.0; paper=np.percentile(g,88); a=np.clip((paper-g)/max(paper-45,1),0,1)
    rng=np.random.default_rng(seed); noise=ndi.gaussian_filter(rng.standard_normal((h,w)),4); noise/=noise.std()+1e-9
    dist=ndi.distance_transform_edt(~inside); base=(dist<(margin*sc*.5+noise*2.0)).astype(float); base=np.asarray(Image.fromarray((base*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
    res=np.zeros((h,w,4),float); res[...,:3]=np.array(CREAM); res[...,3]=base*255; ia=a*inside
    for c in range(3): res[...,c]=res[...,c]*(1-ia)+ink[c]*ia
    Image.fromarray(res.astype('uint8'),'RGBA').save(f'{OUT}/{out}.png'); return (w,h)
def scrap(color,out,w=360,h=300,seed=1,sides=9):
    sh=Image.open(f'{TEX}/sheet_{color}.webp').convert('RGBA'); rng=random.Random(seed)
    x=rng.randint(80,sh.width-w-80); y=rng.randint(200,sh.height-h-200); tile=sh.crop((x,y,x+w,y+h))
    sc=3; big=Image.new('L',(w*sc,h*sc),0); d=ImageDraw.Draw(big); cx,cy=w/2,h/2; pts=[]
    for i in range(sides):
        a=i/sides*np.pi*2+rng.random()*.3; r=(.42+rng.random()*.08)
        pts.append((cx+np.cos(a)*w*r*(1+rng.random()*.15),cy+np.sin(a)*h*r*(1+rng.random()*.15)))
    d.polygon([(px*sc,py*sc) for px,py in pts],fill=255); mk=big.resize((w,h),Image.LANCZOS); tile.putalpha(ImageChops.multiply(tile.getchannel('A'),mk)); tile.save(f'{OUT}/{out}.png')
def newsstrip(out,w=700,h=120,seed=2):
    im=Image.open(f'{TEX}/wall.jpg').convert('RGB'); rng=random.Random(seed); x=rng.randint(0,im.width-w); y=rng.randint(0,im.height-h); t=im.crop((x,y,x+w,y+h)).convert('RGBA')
    sc=3; big=Image.new('L',(w*sc,h*sc),0); d=ImageDraw.Draw(big); pts=[]
    for xx in range(0,w,18): pts.append((xx,3+rng.random()*8))
    for yy in range(0,h,18): pts.append((w-4-rng.random()*8,yy))
    for xx in range(w,0,-18): pts.append((xx,h-4-rng.random()*8))
    for yy in range(h,0,-18): pts.append((4+rng.random()*8,yy))
    d.polygon([(px*sc,py*sc) for px,py in pts],fill=255); t.putalpha(big.resize((w,h),Image.LANCZOS)); t.save(f'{OUT}/{out}.png')
if __name__=='__main__':
    R={}
    # --- treaty print: cut subjects out of the engraving
    R['t_crowd']=inksticker('treaty','t_crowd',(440,600,1385,1005),maxw=1200,margin=24,close=10,seed=11)
    R['t_proc']=inksticker('treaty','t_proc',(60,40,1720,290),maxw=1400,margin=18,close=8,seed=12)
    R['t_breda']=inksticker('treaty','t_breda',(1030,20,1330,150),maxw=520,margin=16,close=8,seed=13)
    R['t_riders']=inksticker('treaty','t_riders',(60,1100,360,1290),maxw=560,margin=18,close=9,seed=14)
    R['t_coach']=inksticker('treaty','t_coach',(520,1150,920,1295),maxw=620,margin=16,close=8,seed=15)
    R['t_title']=inksticker('treaty','t_title',(432,300,1388,352),maxw=1100,margin=12,close=6,seed=16,rect_ok=.0)
    # --- world map (colour) pieces + small decorations
    R['w_amer']=tornpiece('worldmap','w_amer',(250,300,830,1130),maxw=640,seed=21)
    R['w_euas']=tornpiece('worldmap','w_euas',(820,300,1540,1130),maxw=760,seed=22)
    R['w_cart']=tornpiece('worldmap','w_cart',(430,370,700,575),maxw=420,seed=23,margin=14)
    R['w_ship1']=tornpiece('worldmap','w_ship1',(480,700,580,790),maxw=240,seed=24,margin=10)
    R['w_ship2']=tornpiece('worldmap','w_ship2',(1120,900,1230,985),maxw=260,seed=25,margin=10)
    # --- New Amsterdam watercolour hero + Banda map details
    R['n_hero']=tornpiece('newams','n_hero',(300,600,1530,1150),maxw=1250,seed=31)
    R['b_ships']=inksticker('banda1599','b_ships',(1010,770,1260,925),maxw=520,margin=14,close=7,seed=32)
    R['b_gunung']=inksticker('banda1599','b_gunung',(430,170,900,490),maxw=700,margin=18,close=9,seed=33)
    R['b_run']=tornpiece('banda1599','b_run',(170,380,440,740),maxw=540,seed=34,poly=False)
    # --- nutmeg engraving subjects
    R['p_fruit']=inksticker('nutmeg','p_fruit',(925,398,1180,642),maxw=640,margin=16,close=8,seed=41)
    R['p_half']=inksticker('nutmeg','p_half',(1095,555,1455,820),maxw=640,margin=16,close=8,seed=42)
    R['p_pair']=inksticker('nutmeg','p_pair',(535,535,820,690),maxw=620,margin=16,close=8,seed=46)
    R['p_nut1']=inksticker('nutmeg','p_nut1',(380,690,600,890),maxw=380,margin=14,close=8,seed=43)
    R['p_nut2']=inksticker('nutmeg','p_nut2',(640,780,870,940),maxw=380,margin=14,close=8,seed=44)
    R['p_nut3']=inksticker('nutmeg','p_nut3',(870,750,1090,950),maxw=380,margin=14,close=8,seed=45)
    R['p_nutA']=ellipsecut('nutmeg','p_nutA',(494,794),58,76,maxw=420,seed=51)
    R['p_nutB']=ellipsecut('nutmeg','p_nutB',(1017,900),92,72,maxw=420,seed=52)
    # --- scraps / newspaper strips
    for i,c in enumerate(['vermilion','marigold','indigo','teal','pink','ink','cream']):
        scrap(c,f'sc_{c}',w=340,h=280,seed=60+i)
    for i in range(3): newsstrip(f'news{i}',w=640+i*90,h=110+i*12,seed=70+i)
    for k,v in R.items(): print(k,v)
    idx=json.load(open('../assets/index.json')) if os.path.exists('../assets/index.json') else {}
