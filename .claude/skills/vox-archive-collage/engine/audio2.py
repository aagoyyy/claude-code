"""Music + SFX from the engine timeline. usage: python3 audio2.py tl.json [out.wav]"""
import json, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=48000; TL=json.load(open(sys.argv[1])); OUT=sys.argv[2] if len(sys.argv)>2 else 'mix.wav'
DUR=TL['total']; N=int(SR*DUR); rng=np.random.default_rng(3)
mus=np.zeros((N,2)); sfx=np.zeros((N,2))
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def add(buf,sig,t0,g=1.0,pan=0.0):
    i=int(t0*SR)
    if i<0 or i>=N: return
    n=min(len(sig),N-i); buf[i:i+n,0]+=sig[:n]*g*(1-pan); buf[i:i+n,1]+=sig[:n]*g*(1+pan)
note=lambda m:440*2**((m-69)/12)
def pluck(m,v=.1,dur=1.2):
    n=int(dur*SR); x=np.arange(n)/SR; f=note(m)
    return (np.sin(2*np.pi*f*x)+.4*np.sin(4*np.pi*f*x)+.15*np.sin(6*np.pi*f*x))*np.exp(-x*4.5)*v
def pad(ms,dur,v=.03):
    n=int(dur*SR); x=np.arange(n)/SR; s=sum(np.sin(2*np.pi*note(m)*x*(1+.002*k)) for k,m in enumerate(ms))
    return s*np.minimum(1,x/.4)*np.minimum(1,(dur-x)/.4)*v
# evolving bed: slower, cinematic (84 bpm), chord set rotates per chapter
BEAT=60/84
PROGS=[[[50,57,62,65],[46,53,58,62],[41,48,53,57],[48,55,60,64]],[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]]]
t=0.0; bar=0
while t<DUR-.3:
    ci=0
    for i,ch in enumerate(TL['chapters']):
        if ch['start']<=t: ci=i
    prog=PROGS[ci%2]; ch=prog[bar%4]; add(mus,pad(ch,4*BEAT+.4),t)
    for k,idx in enumerate([0,2,1,3,2,1,3,2]): add(mus,pluck(ch[idx]+12,.06),t+k*BEAT/2,1,.25 if k%2 else -.15)
    for k in range(4):
        n=int(.25*SR); x=np.arange(n)/SR; add(mus,np.sin(2*np.pi*(50+60*np.exp(-x*30))*x)*np.exp(-x*12)*.2,t+k*BEAT)
        n=int(.06*SR); add(mus,bp(rng.standard_normal(n),5000,11000)*np.exp(-np.arange(n)/SR/.02)*.04,t+k*BEAT+BEAT/2,1,.3)
    t+=4*BEAT; bar+=1
def whoosh(t0,v=.16,d=.55):
    n=int(d*SR); add(sfx,bp(rng.standard_normal(n),400,5000)*np.sin(np.pi*np.arange(n)/n)**2*v,t0-d*.5,1,-.2)
def paper(t0,v=.2,d=.3):
    n=int(d*SR); add(sfx,bp(rng.standard_normal(n),1500,8000)*(np.abs(rng.standard_normal(n))>1.1)*np.sin(np.pi*np.arange(n)/n)*v,t0,1,.2)
def pop(t0,v=.22):
    n=int(.12*SR); x=np.arange(n)/SR; f=800*np.exp(-x*20)+250; add(sfx,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*28)*v,t0)
def marker(t0,d=.5,v=.1):
    n=int(d*SR); x=np.arange(n)/SR; add(sfx,bp(rng.standard_normal(n),2500,9000)*(.5+.5*np.sin(2*np.pi*9*x)**2)*np.sin(np.pi*x/d)*v,t0,1,.3)
def tick(t0,v=.12):
    n=int(.025*SR); add(sfx,bp(rng.standard_normal(n),3000,9000)*np.exp(-np.arange(n)/SR/.005)*v,t0,1,-.3)
def thud(t0,v=.35):
    n=int(.4*SR); x=np.arange(n)/SR; add(sfx,np.sin(2*np.pi*60*x)*np.exp(-x*12)*v+bp(rng.standard_normal(n),300,2000)*np.exp(-x*30)*v*.4,t0)
def rip(t0,d=1.0,v=.3):
    n=int(d*SR); x=np.arange(n)/SR; env=np.sin(np.pi*x/d)**.7; g=(np.abs(rng.standard_normal(n))>.6)*rng.standard_normal(n)
    add(sfx,bp(g,1200,9500)*env*v,t0,1,.0)
def zoomfx(t0,d=.75,v=.3):
    n=int(d*SR); x=np.arange(n)/SR; u=x/d; g=rng.standard_normal(n); env=(u**1.5)*(1-u)**.25*np.minimum(1,x/.05)
    lo=bp(g,250,1100)*(1-u)**1.2; hi=bp(g,1800,7000)*u**1.1
    add(sfx,(lo*1.2+hi)*env*v,t0-.1,1,-.1); thud(t0+d-.12,.42); paper(t0+d-.05,.15)
FN={'paper':paper,'pop':pop,'marker':marker,'tick':tick,'thud':thud}
for i,ch in enumerate(TL['chapters']):
    if i>0: rip(ch['start']+.1); thud(ch['start']+.9,.25)
    else: whoosh(ch['start']+.9,.2,.9); thud(ch['start']+1.5,.3)
    for b in ch['beats']:
        if not b.get('zin') and not b.get('cut'): whoosh(b['start']+.35)
        if b.get('zin')=='in': zoomfx(b['start']+.0)
        elif b.get('zin')=='out': rip(b['start']+.0,.75,.3); whoosh(b['start']+.15,.2,.4)
        if b.get('cut'): thud(b['start']+.0,.55); pop(b['start']+.02,.3)
        for dt,k in b['sfx']: FN[k](b['start']+dt-b.get('lead',0))
mix=np.tanh((mus*.85+sfx*.9)*1.15)/1.15
f=int(.9*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
wavfile.write(OUT,SR,(np.clip(mix,-1,1)*32767).astype(np.int16)); print('ok',DUR)
