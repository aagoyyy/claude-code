import subprocess,numpy as np,sys,glob,os
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-nostdin','-i',p,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True);return np.frombuffer(r.stdout,np.float32)
for pat in sys.argv[1:]:
  for p in sorted(glob.glob(pat,recursive=True)):
    if os.path.basename(p).startswith('._'):continue
    x=load(p)
    if len(x)==0:print(p,'EMPTY');continue
    d=len(x)/22050;h=512;e=np.sqrt(np.convolve(x**2,np.ones(h)/h,'same'))[::h]
    pk=e.max();act=(e>pk*.2).mean()*d
    X=np.abs(np.fft.rfft(x[:min(len(x),22050*3)]));f=np.fft.rfftfreq(min(len(x),22050*3),1/22050);c=(X*f).sum()/X.sum()
    env=''.join(' .:-=+*#%@'[min(9,int(9*v/pk))] for v in np.interp(np.linspace(0,len(e)-1,24),np.arange(len(e)),e))
    print(f"{os.path.basename(p):32s} {d:5.2f}s act{act:5.2f} cent{c:5.0f} [{env}]")
