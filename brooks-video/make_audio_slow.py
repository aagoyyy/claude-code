import numpy as np, wave
SR=44100; DUR=29.0
N=int(SR*DUR); t=np.arange(N)/SR
rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N)

def add(sig, at, pan=0.0, gain=1.0):
    i=int(at*SR); n=min(len(sig),N-i)
    if n<=0: return
    l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    L[i:i+n]+=sig[:n]*gain*l; R[i:i+n]+=sig[:n]*gain*r

def env(n,a,d):
    x=np.arange(n)/SR
    return np.minimum(x/a,1)*np.exp(-x/d)

# --- pad / drone (A minor, dark) ---
def pad(freqs, start, end, gain, fade):
    n=int((end-start)*SR); x=np.arange(n)/SR
    s=np.zeros(n)
    for f in freqs:
        for k,(h,a) in enumerate([(1,1),(2,.35),(3,.15)]):
            s+=a*np.sin(2*np.pi*f*h*x+rng.uniform(0,6.28)+0.3*np.sin(2*np.pi*0.1*x+f))
    e=np.minimum(x/fade,1)*np.minimum((end-start-x)/fade,1)
    return s*e*gain
add(pad([55,110.5],0,29,0.10,2.5),0,-0.2)
add(pad([164.8,220,261.6],0.5,29,0.035,3.0),0.5,0.3)
add(pad([329.6,440,523.3],21.2,29,0.04,1.5),21.2,-0.3)   # swell for final beat

# --- heartbeat kick on every "hour" (0.9s grid) ---
def kick(freq0=95,freq1=38,d=0.18,g=1.0):
    n=int(0.5*SR); x=np.arange(n)/SR
    f=freq1+(freq0-freq1)*np.exp(-x/0.04)
    ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-x/d)*g
def tick(g=1.0,f=2400):
    n=int(0.08*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*f*x)*0.5+rng.normal(0,0.4,n))*np.exp(-x/0.012)*g
def whoosh(dur=0.9,g=1.0,up=True):
    n=int(dur*SR); x=np.arange(n)/SR
    nz=rng.normal(0,1,n)
    # crude bandpass sweep via modulation of a smoothed noise
    k=np.ones(24)/24; nz=np.convolve(nz,k,'same')*4
    e=np.sin(np.pi*np.clip(x/dur,0,1))**2
    return nz*e*g*0.35
def chime(f,g=1.0,d=1.6):
    n=int(2.4*SR); x=np.arange(n)/SR
    s=np.zeros(n)
    for m,a in [(1,1),(2.01,.5),(3.02,.25),(4.2,.12)]:
        s+=a*np.sin(2*np.pi*f*m*x)*np.exp(-x/(d/ m**0.5))
    return s*g*np.minimum(x/0.003,1)
def thud(g=1.0):
    n=int(0.4*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*55*x)*np.exp(-x/0.12)+rng.normal(0,.3,n)*np.exp(-x/0.02))*g
def buzz(g=1.0):
    n=int(0.35*SR); x=np.arange(n)/SR
    return np.sign(np.sin(2*np.pi*70*x))*np.exp(-x/0.1)*0.4*g
def blip(f,g=1.0):
    n=int(0.12*SR); x=np.arange(n)/SR
    return np.sin(2*np.pi*f*x)*np.exp(-x/0.035)*g
def boom(g=1.0):
    n=int(2.2*SR); x=np.arange(n)/SR
    f=28+70*np.exp(-x/0.18)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/0.9)*g
def riser(dur,g=1.0):
    n=int(dur*SR); x=np.arange(n)/SR
    f=200+1800*(x/dur)**2
    return np.sin(2*np.pi*np.cumsum(f)/SR)*(x/dur)**3*g*0.25

HOUR=1.6; T0=1.0
for h in range(1,12):
    tt=T0+HOUR*h
    add(kick(g=0.55),tt,0)
    add(tick(g=0.18,f=2200+60*h),tt+0.45,0.4)
# caption whooshes
for tc in [0.8,5.267,10.6,15.578]:
    add(whoosh(0.8,0.5),tc-0.35,0)
# training question blips (caption 2)
for i,tc in enumerate([6.156,7.044,7.933,8.822,9.711]):
    add(blip(880+90*(i%3),0.12),tc,-0.5+0.5*(i%3))
# jam: bumps + buzz
for tc in [T0+HOUR*(6.3+0.42*j)+0.05 for j in range(6)]:
    add(thud(0.5),tc,0); add(buzz(0.25),tc,0)
# solo done chime (bright), helper done (hollow, lower)
add(chime(1318.5,0.30),T0+HOUR*8+0.15,-0.4)
add(chime(659.3,0.20),T0+HOUR*11+0.1,0.4); add(chime(622.2,0.12),T0+HOUR*11+0.1,0.4)
# final beat
add(riser(2.4,0.5),19.4,0)
add(whoosh(0.9,0.7),21.35,0)
add(boom(0.9),21.8,0)
add(chime(880,0.18),21.9,0); add(chime(1760,0.08),21.9,0)
for i,(f,tt) in enumerate([(1318.5,23.0),(1568,23.15),(1975.5,23.3)]):
    add(chime(f,0.05,1.2),tt,-0.6+0.6*i)
add(tick(0.2),25.0,0)  # source line

# reverb (synthetic IR)
irn=int(1.9*SR); ir=rng.normal(0,1,(2,irn))*np.exp(-np.arange(irn)/SR/0.55)[None,:]
def conv(x,h):
    n=len(x)+len(h)-1; f=1<<(n-1).bit_length()
    return np.fft.irfft(np.fft.rfft(x,f)*np.fft.rfft(h,f),f)[:len(x)]
wl=conv(L,ir[0]); wr=conv(R,ir[1])
wl/=np.abs(wl).max()+1e-9; wr/=np.abs(wr).max()+1e-9
mx=max(np.abs(L).max(),np.abs(R).max())
L=L+wl*mx*0.18; R=R+wr*mx*0.18
# master
fade=np.minimum(t/0.8,1)*np.minimum((DUR-t)/1.8,1)
L*=fade; R*=fade
# gentle soft clip + normalize
m=max(np.abs(L).max(),np.abs(R).max())
L=np.tanh(L/m*1.4)*0.85; R=np.tanh(R/m*1.4)*0.85
st=np.stack([L,R],1)
pcm=(st*32767).astype('<i2')
with wave.open('public/audio-slow.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
