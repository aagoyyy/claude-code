import numpy as np, json, glob, os
from PIL import Image, ImageDraw, ImageFilter
def pnoise(n,sigma,seed):
    rng=np.random.default_rng(seed); w=rng.standard_normal((n,n)); f=np.fft.fft2(w)
    fx=np.fft.fftfreq(n)[:,None]; fy=np.fft.fftfreq(n)[None,:]; g=np.exp(-2*(np.pi*sigma)**2*(fx**2+fy**2))
    a=np.real(np.fft.ifft2(f*g)); return (a-a.mean())/(a.std()+1e-9)
def paper(name,rgb,n=1024,seed=1,blot=2.0,fib=4.5):
    base=np.ones((n,n,3))*np.array(rgb,float)
    L=pnoise(n,70,seed)*blot+pnoise(n,10,seed+1)*1.7+pnoise(n,1.1,seed+2)*2.4
    # fibres drawn on a wrapped canvas
    fc=Image.new('L',(n,n),128); d=ImageDraw.Draw(fc); rng=np.random.default_rng(seed+3)
    for _ in range(2600):
        x,y=rng.uniform(0,n,2); a=rng.uniform(0,np.pi); l=rng.uniform(8,34); v=int(rng.choice([96,164]))
        for ox in (-n,0,n):
            for oy in (-n,0,n): d.line([(x+ox,y+oy),(x+ox+np.cos(a)*l,y+oy+np.sin(a)*l)],fill=v,width=1)
    F=(np.asarray(fc.filter(ImageFilter.GaussianBlur(.7))).astype(float)-128)/36*fib
    a=base+(L+F)[...,None]; Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'../assets/tex/{name}.jpg',quality=92)
paper('paper_krem',(246,239,226),seed=1)
# index of image sizes (stickers + texture sheets)
idx={}
for f in sorted(glob.glob('../assets/stk/*.png')): idx['stk/'+os.path.basename(f)[:-4]]=list(Image.open(f).size)
for f in sorted(glob.glob('../assets/cut/*.png')): idx['cut/'+os.path.basename(f)[:-4]]=list(Image.open(f).size)
for f in sorted(glob.glob('../assets/tex/sheet_*.webp'))+sorted(glob.glob('../assets/tex/strip_*.webp')): 
    im=Image.open(f); idx['tex/'+os.path.basename(f)[:-5]]=list(im.size)
open('../assets/index.js','w').write('window.IM='+json.dumps(idx)+';')
print(len(idx),'entries'); print({k:v for k,v in idx.items() if k.startswith('tex/sheet')})
im=Image.open('../assets/tex/sheet_vermilion.webp'); print(im.mode, im.getchannel('A').getextrema() if 'A' in im.getbands() else 'no alpha')
