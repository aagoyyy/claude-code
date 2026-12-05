import subprocess,numpy as np,glob,wave,os
import sys; O=sys.argv[1] if len(sys.argv)>1 else 'dl/oga'; D=sys.argv[2] if len(sys.argv)>2 else 'sfx'; os.makedirs(D,exist_ok=True); SR=48000
def L(p,af=None):
    p=glob.glob(f'{O}/**/{p}',recursive=True)[0]
    r=subprocess.run(['ffmpeg','-v','error','-nostdin','-i',p,'-ac','1','-ar',str(SR)]+(['-af',af] if af else [])+['-f','f32le','-'],capture_output=True)
    x=np.frombuffer(r.stdout,np.float32).copy(); return x/(np.abs(x).max()+1e-9)
def trim(x,thr=.01):
    i=np.where(np.abs(x)>thr)[0]; return x[max(0,i[0]-200):i[-1]+2000] if len(i) else x
def gap(s): return np.zeros(int(s*SR),np.float32)
def cat(*xs,g=.35): return np.concatenate([np.concatenate([trim(x),gap(g)]) for x in xs])
def over(a,b,at,gb=1.):
    n=max(len(a),int(at*SR)+len(b)); y=np.zeros(n,np.float32); y[:len(a)]+=a; y[int(at*SR):int(at*SR)+len(b)]+=b*gb; return y
def W(name,x):
    x=x/(np.abs(x).max()+1e-9)*.95; w=wave.open(f'{D}/{name}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close(); print(name,round(len(x)/SR,2))
W('page_turn',cat(L('bookFlip2.ogg'),L('bookFlip3.ogg'),L('paper_sound_-_1.mp3'),L('paper_sound_-_2.mp3'),L('paper_sound_-_3.mp3')))
W('paper_pages',trim(L('paper_sound_-_4.mp3')))
W('paper_cut',cat(L('paper_ripped_-_1.mp3'),L('paper_ripped_-_1.mp3','asetrate=52000,aresample=48000')))
W('crumple',cat(L('paper_crushed_-_1.mp3'),L('paper_crushed_-_2.mp3')))
W('knock',cat(L('bookPlace1.ogg'),L('bookPlace2.ogg'),L('bookPlace3.ogg')))
W('stamp',over(trim(L('Stationery_18.wav')),trim(L('bookPlace2.ogg')),0,.8))
W('shutter',trim(L('photo.ogg')))
W('cash',over(trim(L('Money_04.wav')),trim(L('bell_02.ogg')),.25,.7))
W('coins',cat(L('handleCoins2.ogg'),L('Money_05.wav'),L('coin.wav'),L('coin2.wav')))
W('ding',trim(L('bell_02.ogg')))
tw=[trim(L(f'typewriter{i}.wav')) for i in range(1,9)]; rng=np.random.default_rng(3)
W('typing',np.concatenate([tw[i] for i in rng.permutation(np.tile(np.arange(8),3))]))
W('air',trim(L('sfx100v2_air_02.ogg'))); W('air_long',trim(L('sfx100v2_air_01.ogg')))
W('swish',cat(*[L(f'swish-{i}.wav') for i in (3,4,7,9)],g=.25))
W('jail',over(trim(L('doorClose_1.ogg')),trim(L('metalLatch.ogg')),.32,.9))
W('clock',L('ticking_clock.wav'))
W('crowd',L('crowd_shouting_0.ogg','lowpass=f=1400,highpass=f=150'))
W('street',L('gatve_Varniu_2.ogg','lowpass=f=2500,highpass=f=80'))
W('projector',np.tile(L('sfx100v2_loop_machine_03.ogg','lowpass=f=5000,highpass=f=300'),4))
W('poof',over(trim(L('sfx100v2_air_03.ogg')),trim(L('cloth1.ogg')),.02,.6))
