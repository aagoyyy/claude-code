import numpy as np, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageEnhance
from scipy import ndimage as ndi
RAW='../assets/raw'; OUT='../assets/stk'; os.makedirs(OUT,exist_ok=True)
def jitter_rect(x0,y0,x1,y1,step,amp,rng):
    pts=[]
    for x in range(int(x0),int(x1),step): pts.append((x,y0+(rng.random()-.5)*amp))
    for y in range(int(y0),int(y1),step): pts.append((x1+(rng.random()-.5)*amp,y))
    for x in range(int(x1),int(x0),-step): pts.append((x,y1+(rng.random()-.5)*amp))
    for y in range(int(y1),int(y0),-step): pts.append((x0+(rng.random()-.5)*amp,y))
    return pts
def tone(im,warm=.0,contrast=1.0,sat=1.0):
    im=ImageEnhance.Contrast(im).enhance(contrast); im=ImageEnhance.Color(im).enhance(sat)
    if warm:
        a=np.asarray(im).astype(float); a[...,0]*=1+warm; a[...,2]*=1-warm; im=Image.fromarray(np.clip(a,0,255).astype('uint8'))
    return im
def torn_sticker(name,out,maxw=1500,margin=30,seed=1,crop=None,**tk):
    im=Image.open(f'{RAW}/{name}.jpg').convert('RGB')
    if crop: im=im.crop(crop)
    s=min(1,maxw/im.width); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS); im=tone(im,**tk)
    w,h=im.size; rng=random.Random(seed); W,H=w+2*margin,h+2*margin
    sc=4; big=Image.new('L',(W*sc,H*sc),0); d=ImageDraw.Draw(big)
    pts=jitter_rect(3,3,W-3,H-3,22,margin*.7,rng); d.polygon([(x*sc,y*sc) for x,y in pts],fill=255)
    mask=big.resize((W,H),Image.LANCZOS)
    base=Image.new('RGBA',(W,H),(251,248,241,0)); base.putalpha(mask)
    base.paste(im,(margin,margin)); 
    # ensure image corners stay opaque only inside mask
    r=Image.new('RGBA',(W,H),(0,0,0,0)); r.paste(base,(0,0),mask); r.save(f'{OUT}/{out}.png'); return r.size
def cutout(name,out,maxw=1300,margin=26,thr=22,seed=3,crop=None,satthr=None,**tk):
    im=Image.open(f'{RAW}/{name}.jpg').convert('RGB')
    if crop: im=im.crop(crop)
    s=min(1,maxw/im.width); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS); im=tone(im,**tk)
    a=np.asarray(im).astype(float); h,w=a.shape[:2]
    border=np.concatenate([a[:8].reshape(-1,3),a[-8:].reshape(-1,3),a[:,:8].reshape(-1,3),a[:,-8:].reshape(-1,3)]); bg=np.median(border,axis=0)
    dist=np.sqrt(((a-bg)**2).sum(2)); m=dist>thr
    if satthr is not None:
        mx=a.max(2); mn=a.min(2); sat=(mx-mn)/np.maximum(mx,1); m=m&(sat>satthr)
    m=ndi.binary_opening(m,iterations=2); m=ndi.binary_closing(m,iterations=6); m=ndi.binary_fill_holes(m)
    lab,n=ndi.label(m); 
    if n>1:
        sizes=ndi.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
    ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); pad=margin+6
    im=im.crop((max(0,x0-pad),max(0,y0-pad),min(w,x1+pad),min(h,y1+pad))); m=m[max(0,y0-pad):min(h,y1+pad),max(0,x0-pad):min(w,x1+pad)]
    mm=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    dil=ndi.binary_dilation(m,structure=np.ones((3,3)),iterations=margin)
    rng=np.random.default_rng(seed); noise=ndi.gaussian_filter(rng.standard_normal(dil.shape),6); dil=ndi.binary_dilation(m,iterations=margin-6)|(ndi.distance_transform_edt(~m)<(margin+noise*14))
    dmask=Image.fromarray((dil*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.4))
    W,H=im.size; res=Image.new('RGBA',(W,H),(251,248,241,0)); res.putalpha(dmask)
    obj=im.convert('RGBA'); obj.putalpha(mm); res=Image.alpha_composite(res,obj); res.save(f'{OUT}/{out}.png'); return res.size
if __name__=='__main__':
    R={}
    R['treaty']=torn_sticker('treaty','treaty',seed=11,warm=.03,contrast=1.08)
    R['worldmap']=torn_sticker('worldmap','worldmap',seed=12,crop=(100,120,1700,1330),sat=1.05)
    R['newams']=torn_sticker('newams','newams',seed=13,sat=1.05)
    R['novibelgii']=torn_sticker('novibelgii','novibelgii',seed=14,sat=1.05)
    R['banda1599']=torn_sticker('banda1599','banda1599',seed=15,crop=(160,150,1670,1215),warm=.04,contrast=1.1)
    R['nutmeg']=torn_sticker('nutmeg','nutmeg',seed=16,warm=.03,contrast=1.1)
    R['medal_gb']=cutout('medal_gb','medal_gb',seed=21,thr=20)
    R['medal_nl']=cutout('medal_nl','medal_nl',seed=22,thr=20)
    R['shipmodel']=cutout('shipmodel','shipmodel',seed=23,thr=26,satthr=.28)
    R['grenade']=cutout('grenade','grenade',seed=24,thr=20,satthr=.22)
    for k,v in R.items(): print(k,v)
