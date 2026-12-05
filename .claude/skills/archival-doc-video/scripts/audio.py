import numpy as np, json, wave
from scipy.signal import lfilter, butter, sosfilt
SR=44100; tl=json.load(open('tl.json')); DUR=tl['dur']; N=int((DUR+.5)*SR)
rng=np.random.default_rng(7); L=np.zeros(N,np.float32); R=np.zeros(N,np.float32)
def add(t,x,g=1.0,pan=0.0,ch=None):
    i=int(t*SR)
    if i<0 or i>=N: return
    x=x[:N-i]; L[i:i+len(x)]+=x*g*(1-max(pan,0)); R[i:i+len(x)]+=x*g*(1+min(pan,0))
T=lambda d:np.arange(int(d*SR))/SR
def lp(x,fc): a=np.exp(-2*np.pi*fc/SR); return lfilter([1-a],[1,-a],x)
def bp(x,f,q=1.5): return lp(x,f*q)-lp(x,f/q)
def nz(d): return rng.standard_normal(int(d*SR))
def norm(x): return (x/(np.abs(x).max()+1e-9)).astype(np.float32)
def sweep_lp(x,f0,f1):
    # time-varying one-pole, chunked
    out=np.zeros_like(x); n=len(x); s=0.; ch=512
    for j in range(0,n,ch):
        fc=f0+(f1-f0)*(j/n); a=np.exp(-2*np.pi*fc/SR)
        y,zf=lfilter([1-a],[1,-a],x[j:j+ch],zi=[s*a]); out[j:j+ch]=y; s=y[-1]
    return out
def whoosh(d=.45,f0=400,f1=3500): t=T(d)/d; return norm(sweep_lp(nz(d),f0,f1)*np.sin(np.pi*t)**1.6)
def thud(d=.6,f0=120,f1=38):
    t=T(d); f=f1+(f0-f1)*np.exp(-t*14); return norm(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)+nz(d)*np.exp(-t*80)*.4)
def boom(d=2.2):
    t=T(d); f=30+50*np.exp(-t*5); return norm(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.8)+lp(nz(d),300)*np.exp(-t*3)*3)
def tick(): t=T(.03); return norm(nz(.03)*np.exp(-t*220))
def typeclick(): t=T(.07); return norm(bp(nz(.07),2600,1.8)*np.exp(-t*90)+np.sin(2*np.pi*180*t)*np.exp(-t*60)*.6)
def marker(d=.32): t=T(d); return norm(bp(nz(d),3000,1.6)*(0.6+0.4*np.sin(2*np.pi*23*t))*np.sin(np.pi*t/d)**.5)
def slash(): return marker(.17)
def pen(d=.7): t=T(d); return norm(bp(nz(d),2200,1.7)*(0.5+0.5*np.abs(np.sin(2*np.pi*7*t)))*np.minimum(1,(d-t)*8))
def paper(d=.35): t=T(d); return norm(bp(nz(d),1800,2.2)*np.exp(-t*7)*(1+0.8*(rng.random(len(t))>.97)))
def rip(d=.5):
    t=T(d); cr=(rng.random(len(t))>.985)*rng.standard_normal(len(t))*3; return norm(bp(nz(d)+cr,1500,2.5)*np.minimum(1,t*30)*np.exp(-t*3))
def clank(f):
    t=T(.9); x=sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*(6+m*3))/m for m in (1,2.76,5.4,8.93)); return norm(x*np.exp(-t*2)+nz(.9)*np.exp(-t*60)*.3)
def pop(): t=T(.16); f=260+640*np.exp(-t*30); return norm(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*25))
def riser(d=1.0): return whoosh(d,200,7000)
def hit(): return norm(thud(.9,140,40)+np.concatenate([whoosh(.25,3000,800),np.zeros(int(.65*SR))])[:int(.9*SR)]*.4)
def flutter(d=1.2):
    out=np.zeros(int(d*SR))
    for k in range(14):
        p=paper(.08); i=int(rng.random()*(d-.1)*SR); out[i:i+len(p)]+=p*rng.uniform(.4,1)
    return norm(out)
def projector(d):
    t=T(d); x=np.zeros(len(t))
    for k in range(int(d*24)):
        i=int(k/24*SR); c=tick()*.7; x[i:i+len(c)]+=c[:len(x)-i]
    x+=np.sin(2*np.pi*55*t)*.08+lp(nz(d),400)*.6
    return norm(x*np.minimum(1,t*6)*np.minimum(1,(d-t)*6))
def chapter():
    d=2.0; t=T(d); x=boom(d)*.7; w=whoosh(.8,150,1200); x[:len(w)]+=w*.5
    bell=sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in ((523.25,3),(1046.5,5),(1569.8,7)))*.25
    x[int(.35*SR):]+=bell[:len(x)-int(.35*SR)]; return norm(x)
def curtain(d=1.6): t=T(d)/d; return norm(sweep_lp(nz(d),300,2500)*np.sin(np.pi*t)**.8*(0.7+0.3*np.sin(2*np.pi*9*T(d))))
def spot(): x=thud(.5,180,60); c=np.zeros_like(x); k=bp(nz(.05),3500,1.5)*np.exp(-T(.05)*120); c[:len(k)]=k; return norm(x*.7+c*1.2)
def alarm():
    d=1.4; t=T(d); f=np.where((t*4).astype(int)%2==0,880,660); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.4+np.sin(2*np.pi*np.cumsum(f)/SR)
    return norm(lp(x,2500)*np.minimum(1,(d-t)*5))
def poof(): x=np.zeros(int(.6*SR)); p=pop(); x[:len(p)]+=p*.6; n=lp(nz(.6),1200)*np.exp(-T(.6)*7); return norm(x+n)
def horn(d=2.6):
    t=T(d); f=98*(1+.004*np.sin(2*np.pi*5*t)); ph=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(ph*m)/m**1.1 for m in range(1,9)); env=np.minimum(1,t*3)*np.minimum(1,(d-t)*1.5)
    return norm(lp(x*env,900))
def end(): return boom(3.0)
import os,subprocess
SFXD=os.environ.get('SFXD','sfx')
_SC={}
def smp(name):
    if name in _SC: return _SC[name]
    fs=[f for f in os.listdir(SFXD) if f.split('.')[0]==name]
    x=None
    if fs:
        p=os.path.join(SFXD,fs[0])
        r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True)
        if r.returncode==0 and len(r.stdout)>1000:
            x=np.frombuffer(r.stdout,np.float32).copy(); x=x/(np.abs(x).max()+1e-9)
    _SC[name]=x; return x
def onsets(x,thr=.25,gap=.12):
    e=np.convolve(np.abs(x),np.ones(256)/256,'same'); o=[];last=-1e9
    for i in range(1,len(e)):
        if e[i]>thr and e[i-1]<=thr and i-last>gap*SR: o.append(i); last=i
    return o
def slice_at(name,d,thr=.25,pick=None,fade=.03):
    x=smp(name)
    if x is None: return None
    o=onsets(x,thr) or [0]; i=o[pick%len(o)] if pick is not None else o[rng.integers(len(o))]
    i=max(0,i-int(.01*SR)); y=x[i:i+int(d*SR)].copy()
    n=int(fade*SR); 
    if len(y)>2*n: y[-n:]*=np.linspace(1,0,n)
    return norm(y)
def bed(name,d,off=None):
    x=smp(name)
    if x is None: return None
    n=int(d*SR); st=int(rng.uniform(0,max(1,len(x)-n))) if off is None else int(off*SR)
    y=np.resize(x[st:],n) if len(x)-st<n else x[st:st+n].copy()
    f=int(.4*SR); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); return y.astype(np.float32)
def real(name,fallback,d=None,thr=.25):
    def f():
        y=slice_at(name,d or 1.0,thr) if d else (smp(name) if smp(name) is not None else None)
        return norm(y) if y is not None else fallback()
    return f
def mix(*fs):
    def f():
        ys=[g() for g in fs]; n=max(len(y) for y in ys); out=np.zeros(n)
        for y,g in zip(ys,[1,.7,.5,.4]): out[:len(y)]+=y*g
        return norm(out)
    return f
G={'whoosh':.28,'paper':.3,'slide':.25,'marker':.30,'slash':.38,'cut':.25,'boom':.65,'pen':.24,'rip':.4,'thud':.5,'pop':.25,'riser':.32,'hit':.55,'zoom':.2,'flutter':.28,
   'chapter':.45,'stamp':.55,'tear':.32,'slidepaper':.28,'whip':.3,'shutter':.45,'jail':.5,'cash':.4,'coins':.35,'ding':.3,'curtain':.35,'spot':.45,'alarm':.22,'poof':.4,'horn':.4,'end':.5}
F={'whoosh':mix(real('air',whoosh,.9,.2),whoosh),'paper':real('page_turn',paper,.6,.2),'slide':lambda:whoosh(.5,300,1800),'marker':marker,'slash':slash,'cut':lambda:thud(.25,200,80),'boom':boom,'pen':pen,'rip':real('paper_cut',rip,.5,.3),'thud':mix(lambda:thud(.5,110,40),real('knock',thud,.25,.4)),
   'pop':pop,'riser':riser,'hit':hit,'zoom':mix(real('air_long',lambda:whoosh(.5,200,1500),1.0,.2),lambda:whoosh(.5,200,1500)),'flutter':real('paper_pages',flutter,1.2,.2),'chapter':chapter,'curtain':curtain,'spot':spot,'alarm':alarm,'poof':real('poof',poof),'horn':real('shiphorn',horn),'end':end,'stamp':mix(real('stamp',thud,.6,.3),lambda:thud(.3,140,50)),'tear':real('paper_cut',rip,.6,.3),'slidepaper':real('page_turn',lambda:whoosh(.5,300,1800),.6,.2),'whip':mix(real('swish',lambda:whoosh(.3,600,6000),.3,.3),lambda:whoosh(.3,600,6000)),'shutter':real('shutter',pop),'jail':mix(real('jail',lambda:clank(220)),lambda:thud(.6,90,35)),'cash':real('cash',pop),'coins':real('coins',pop,1.2,.2),'ding':real('ding',pop)}
for s in tl['shots']:
    for e in s['ev']:
        ty,t0=e['type'],e['t']
        if ty=='type':
            y=bed('typing',e['len']) if smp('typing') is not None else None
            if y is not None: add(t0,y,.35)
            else:
                for k in range(int(e['len']*14)): add(t0+k/14+rng.uniform(0,.02),typeclick(),.22*rng.uniform(.7,1),rng.uniform(-.2,.2))
            add(t0+e['len']+.05,F['ding'](),G['ding'])
        elif ty in ('crowd','street','clock'):
            y=bed(ty,s['t1']-s['t0']+.3)
            if y is not None: add(t0,y,{'crowd':.16,'street':.16,'clock':.2}[ty])
        elif ty=='projector':
            y=bed('projector',s['t1']-s['t0']+.2)
            add(t0,y if y is not None else projector(s['t1']-s['t0']),.2)
        elif ty=='clatter':
            for k in range(6): add(t0+k*.16+rng.uniform(0,.05),clank(rng.uniform(380,900)),.2*rng.uniform(.6,1),rng.uniform(-.5,.5))
            add(t0+.95,thud(.5,90,40),.3)
        else: add(t0,F[ty](),G[ty],rng.uniform(-.25,.25))

# ---------- musik
cues=[]
for sg in tl['segs']:
    for i,(tm,cue) in enumerate(sg['music']):
        if i==0 and sg['n']>1: tm=sg['t0']+.2   # ganti musik saat kartu bab
        cues.append([tm,cue])
merged=[]
for c in cues:
    if merged and merged[-1][1]==c[1]: continue
    merged.append(c)
print('cues',[(round(a,1),b) for a,b in merged])
mid=lambda m:440*2**((m-69)/12)
def pad(n,notes,lfo=7.5,cut=900,det=2.003):
    t=np.arange(n)/SR; x=np.zeros(n)
    for m,g in notes: f=mid(m); x+=g*(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*det*f*t))
    x*=.55+.45*np.sin(2*np.pi*t/lfo-1.5)**2; return lp(x,cut)
def mbed(cue,n,t0):
    t=np.arange(n)/SR
    if cue=='drone':
        x=pad(n,((38,1),(45,.7),(50,.35),(53,.18)))*.05
        for k in range(int(n/SR)):
            i=int((k+.25)*SR)
            if i<n: c=tick()*.07; x[i:i+len(c)]+=c[:n-i]
            if k%2==0 and i<n: h=thud(.4,70,35)*.12; x[i:i+len(h)]+=h[:n-i]
        return np.stack([x,x],1)
    if cue in('tension','calm','sad'):
        return None
    if cue=='tension_synth':
        x=pad(n,((36,1),(43,.6),(48,.3),(51,.22)),lfo=5,cut=700)*.05
        for k in range(int(n/SR/1.1)):   # detak jantung
            for dt,g in ((0,.16),(.22,.1)):
                i=int((k*1.1+dt)*SR)
                if i<n: h=thud(.35,65,35)*g; x[i:i+len(h)]+=h[:n-i]
        return np.stack([x,x*.97],1)
    if cue=='calm':
        x=pad(n,((48,.7),(55,.5),(59,.35),(64,.25)),lfo=9,cut=1200,det=2.0)*.035
        return np.stack([x,x],1)
    if cue=='sad':
        x=pad(n,((45,.8),(52,.5),(57,.35),(60,.3)),lfo=11,cut=1000,det=2.0)*.04
        mel=[69,67,64,60,62,64,57,60]
        for k in range(int(n/SR/2.4)):
            i=int(k*2.4*SR); d=2.2; tt=T(d); f=mid(mel[k%len(mel)])
            nt=(np.sin(2*np.pi*f*tt)+.4*np.sin(4*np.pi*f*tt))*np.exp(-tt*2.2)*.05
            if i<n: x[i:i+len(nt)]+=nt[:n-i]
        return np.stack([x,x],1)
    if cue=='stinger':
        bm=smp('braam')
        if bm is not None:
            x=np.zeros(n); k=min(n,len(bm)); x[:k]=bm[:k]*.55; return np.stack([x,x],1)
        x=np.zeros(n); h=np.concatenate([hit()*.5,np.zeros(1)]); b=boom()*.45; x[:len(h)]+=h[:n]; x[:len(b)]+=b[:n]; return np.stack([x,x],1)
    return None
HEAD={}
def track(name,n):
    w=wave.open(f'music/{name}.wav'); m=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768; w.close()
    st=HEAD.get(name,int((1.2 if name in('sunflower','crazybone','woodensoldiers') else 0)*SR)); out=np.zeros((n,2),np.float32); i=0
    while i<n:
        k=min(n-i,len(m)-st); out[i:i+k]=m[st:st+k]; i+=k; st+=k
        if st>=len(m): st=int(1.2*SR)
    HEAD[name]=st; return out
VO_GAIN=float(os.environ.get('VO_GAIN','1.1'))
MG={'sunflower':.40,'crazybone':.36,'soldiers':.34,'tension':.62,'calm':.55,'sad':.6}
XF=1.2
mus=np.zeros((N,2),np.float32)
for j,(tm,cue) in enumerate(merged):
    a=max(0,tm-XF/2); b=(merged[j+1][0]+XF/2) if j+1<len(merged) else DUR
    n=int((b-a)*SR); i0=int(a*SR); n=min(n,N-i0)
    x=mbed(cue,n,a)
    if x is None:
        if cue=='sunflower' and j==len(merged)-1: HEAD['sunflower']=int(1.2*SR)   # final: dari awal
        x=track({'soldiers':'woodensoldiers','tension':'gnoss1','calm':'gnoss3','sad':'gymno'}.get(cue,cue),n)*MG[cue]
    env=np.ones(n); fi=int(XF*SR)
    if j>0 and cue!='stinger': env[:fi]=np.linspace(0,1,fi)[:n]
    if j+1<len(merged): env[-fi:]=np.minimum(env[-fi:],np.linspace(1,0,fi))
    else: tt=np.arange(n)/SR+a; env*=np.clip((DUR-tt)/3.0,0,1)
    mus[i0:i0+n]+=x*env[:,None]
# duck musik saat kartu bab sedikit (biar SFX kartu terdengar)
for sg in tl['segs']:
    if sg['n']>1:
        i=int(sg['t0']*SR); d=int(1.0*SR); mus[i:i+d]*=np.linspace(.6,1,d)[:,None][:len(mus[i:i+d])]
# ---------- VO (opsional): vo_slices.json dari vo_align.py -> taruh tiap baris di awal barisnya, duck musik
if os.path.exists('vo_slices.json') and 'seglines' in tl:
    lt={s['n']:s['lt'] for s in tl['seglines']}; vo=np.zeros(N,np.float32); cache={}
    for s in json.load(open('vo_slices.json')):
        if s['file'] not in cache:
            r=subprocess.run(['ffmpeg','-v','error','-nostdin','-i',s['file'],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True)
            cache[s['file']]=np.frombuffer(r.stdout,np.float32)
        x=cache[s['file']][int(s['start']*SR):int(s['end']*SR)].copy(); f=int(.01*SR)
        if len(x)>2*f: x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
        i=int((lt[s['n']][s['i']][0]+.05)*SR)
        if i<N: x=x[:N-i]; vo[i:i+len(x)]+=x
    pk=np.abs(vo).max()+1e-9; vo/=pk
    env=np.convolve(np.abs(vo),np.ones(int(.3*SR))/int(.3*SR),'same'); env=np.clip(env/(env.max()*.25+1e-9),0,1)
    duck=1-.6*env                      # sekitar -8 dB saat narasi
    mus*=duck[:,None]; L+=vo*VO_GAIN; R+=vo*VO_GAIN; print('VO dipasang', len(cache), 'file')
L+=mus[:,0]; R+=mus[:,1]
m=max(np.abs(L).max(),np.abs(R).max()); x=np.stack([L,R],1)/m*.9
x*=np.minimum(np.arange(N)/(SR*.05),1)[:,None]
wv=wave.open('mix.wav','wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((x*32767).astype(np.int16).tobytes()); wv.close(); print('ok',N/SR)
