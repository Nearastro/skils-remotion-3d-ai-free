import os
import json, wave, numpy as np
from scipy import signal
SR=44100; FPS=30
S=json.load(open('src/data/episodeScript.json'))
TOTAL=S['meta']['totalFrames']; N=int(TOTAL/FPS*SR)
w=wave.open(os.environ.get('VOICE_WAV','inputs/voice.wav'))
v=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
v=signal.resample_poly(v,147,80)  # 24k -> 44.1k
rng=np.random.default_rng(7)
L=np.zeros(N);R=np.zeros(N)
def put(sig,t0,pan=0.0,gain=1.0):
    i=int(t0*SR); j=min(N,i+len(sig)); 
    if i>=N: return
    s=sig[:j-i]*gain
    L[i:j]+=s*np.sqrt((1-pan)/2); R[i:j]+=s*np.sqrt((1+pan)/2)
def env_voice():
    k=int(SR*0.05); e=np.convolve(np.abs(v),np.ones(k)/k,'same'); e=np.convolve(e,np.ones(int(SR*0.25))/int(SR*0.25),'same')
    e=np.clip(e/np.percentile(e,95),0,1); out=np.zeros(N); out[:len(e)]=e[:N]; return out
duck=1-0.5*env_voice()
def noise(n): return rng.standard_normal(n)
def bp(x,lo,hi,order=2): 
    b,a=signal.butter(order,[lo/(SR/2),hi/(SR/2)],'band'); return signal.lfilter(b,a,x)
def lp(x,f,order=2):
    b,a=signal.butter(order,f/(SR/2),'low'); return signal.lfilter(b,a,x)
def fade(x,a,b):
    x=x.copy(); na,nb=int(a*SR),int(b*SR)
    if na: x[:na]*=np.linspace(0,1,na)
    if nb: x[-nb:]*=np.linspace(1,0,nb)
    return x
t=np.arange(N)/SR
# ---- rain bed: light from kitchen window (14s), heavy outdoors (31.7s) -> tail
rain=bp(noise(N),900,7000)*0.5+lp(noise(N),600)*0.25
lvl=np.interp(t,[0,13,15,30,32,92,96,TOTAL/FPS],[0,0,0.025,0.03,0.085,0.085,0.05,0.03])
rain=rain*lvl*duck*0.9
L+=rain; R+=np.roll(rain,350)
# ---- bgm: soft Rhodes-ish loop
bpm=68; beat=60/bpm
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
bgm=np.zeros(N); 
def tone(f,d,a=1.0):
    tt=np.arange(int(d*SR))/SR
    s=(np.sin(2*np.pi*f*tt)+0.35*np.sin(2*np.pi*2*f*tt)*np.exp(-3*tt)+0.12*np.sin(2*np.pi*3*f*tt)*np.exp(-6*tt))
    return s*np.exp(-1.6*tt)*np.minimum(1,tt*80)*a
bar=0;tt0=0.0
while tt0<TOTAL/FPS:
    ch=chords[bar%4]
    for k,n in enumerate(ch):
        for rep in range(2):
            st=tt0+rep*2*beat+k*0.08
            f=440*2**((n-69)/12); s=tone(f,2.6,0.5)
            i=int(st*SR); 
            if i<N: bgm[i:i+len(s)]+=s[:N-i]
    s=tone(440*2**((ch[0]-12-69)/12),3.5,0.8); i=int(tt0*SR)
    if i<N: bgm[i:i+len(s)]+=s[:N-i]
    tt0+=4*beat; bar+=1
bgm=lp(bgm,2500)
bgm/= (np.abs(bgm).max()+1e-9)
bgm=bgm*np.interp(t,[0,3,TOTAL/FPS-4,TOTAL/FPS],[0,0.03,0.03,0])*(duck*0.6+0.4)
L+=bgm; R+=bgm
# ---- sfx
def vehicle(d=2.8,heavy=False):
    tt=np.arange(int(d*SR))/SR; e=np.sin(np.pi*tt/d)**2
    f=lp(noise(len(tt)),500)*3+bp(noise(len(tt)),80,260)*2
    f+=np.sin(2*np.pi*(70+30*np.sin(np.pi*tt/d)) *tt)*0.5
    return f*e*(1.4 if heavy else 1.0)
def engine(d=2.5):
    tt=np.arange(int(d*SR))/SR; fr=62+14*(tt/d)+3*np.sin(2*np.pi*11*tt)
    ph=2*np.pi*np.cumsum(fr)/SR; s=signal.sawtooth(ph)*0.5+np.sin(ph*2)*0.3
    return lp(s,700)*np.minimum(1,tt*8)*np.minimum(1,(d-tt)*3)*(0.8+0.2*np.sin(2*np.pi*23*tt))
def ring(): 
    out=np.zeros(int(1.9*SR))
    for k in range(2):
        tt=np.arange(int(0.7*SR))/SR
        for j in range(5):
            b=np.zeros_like(tt); m=(tt>j*0.13)&(tt<j*0.13+0.07)
            b[m]=np.sin(2*np.pi*(880 if j%2==0 else 1175)*tt[m])
            out[int(k*0.95*SR):int(k*0.95*SR)+len(tt)]+=b
    return out*0.6
def ping(f1,f2):
    tt=np.arange(int(0.5*SR))/SR
    a=np.sin(2*np.pi*f1*tt)*np.exp(-9*tt)
    b=np.where(tt>0.12,np.sin(2*np.pi*f2*np.maximum(tt-0.12,0))*np.exp(-9*np.maximum(tt-0.12,0)),0)
    return a+b
def vibrate():
    tt=np.arange(int(1.3*SR))/SR; g=((tt%0.43)<0.3)*1.0
    return np.sin(2*np.pi*165*tt)*g*0.7+lp(noise(len(tt)),300)*g*0.5
def paper(d=0.9):
    n=int(d*SR); e=np.zeros(n)
    for _ in range(14):
        i=rng.integers(0,n-2000); e[i:i+rng.integers(300,1800)]+=rng.random()
    return bp(noise(n),1500,6500)*np.minimum(1,e)*0.8
def crinkle(): return paper(1.3)*1.2
def shutter():
    tt=np.arange(int(0.25*SR))/SR
    return (bp(noise(len(tt)),1500,6000)*np.exp(-60*tt)+bp(noise(len(tt)),2500,5000)*np.exp(-50*np.maximum(tt-0.09,0))*(tt>0.09))
def pen(d):
    n=int(d*SR); x=bp(noise(n),2500,7000)
    m=np.abs(np.sin(2*np.pi*np.cumsum(7+3*rng.random(n))/SR))
    return x*m*0.6*np.minimum(1,np.linspace(0,1,n)*30)*np.minimum(1,(1-np.linspace(0,1,n))*30)
def tada():
    out=np.zeros(int(2.2*SR))
    for k,f in enumerate([523.25,659.25,783.99,1046.5]):
        tt=np.arange(int(1.6*SR))/SR; s=np.sin(2*np.pi*f*tt)*np.exp(-2.2*tt)*0.5
        i=int(k*0.14*SR); out[i:i+len(s)]+=s
    return out
LIB={
 'paper_rustle':(lambda:paper(),0.0,0.18),'crinkle':(crinkle,0.1,0.2),'vehicle_pass':(lambda:vehicle(),0.0,0.14),
 'engine':(lambda:engine(2.6),0.0,0.12),'engine_start':(lambda:engine(2.2),0.0,0.13),'ringtone':(ring,0.0,0.14),
 'notif':(lambda:ping(1318,1760),0.0,0.17),'vibrate':(vibrate,0.0,0.17),'shutter':(shutter,0.0,0.22),
 'pen':(lambda:None,0.0,0.12),'tada':(tada,0.0,0.13)}
for c in S['sfx']:
    n=c['name']; f=c['frame']; t0=f/FPS
    if n=='vehicle_pass':
        s=vehicle(2.8); 
        # pan left->right
        i=int(t0*SR); m=len(s); pan=np.linspace(-0.9,0.9,m)
        j=min(N,i+m); 
        L[i:j]+=s[:j-i]*np.sqrt((1-pan[:j-i])/2)*0.14*(1+0.3*duck[i:j]); R[i:j]+=s[:j-i]*np.sqrt((1+pan[:j-i])/2)*0.14
        continue
    if n=='pen':
        d=1.5 if f<S['overlays'][0]['startFrame']+40 else 2.0
        put(pen(d),t0,0.0,0.12); continue
    fn,pan,g=LIB[n]; put(fn(),t0,pan,g)
# ---- final: voice (original timing), 3 dB headroom
V=np.zeros(N); V[:len(v)]=v[:N]
L+=V; R+=V
mx=max(np.abs(L).max(),np.abs(R).max()); print('peak before',round(mx,3))
g=0.7/mx if mx>0.7 else 1.0
# keep voice at 0.7 peak-ish (-3 dB): scale whole mix
g=0.7/np.abs(V).max() if False else (0.89 if mx*0.89<0.99 else 0.98/mx)
L*=g;R*=g
st=np.stack([L,R],1); st=np.clip(st,-1,1)
import scipy.io.wavfile as wf
wf.write('public/mix.wav',SR,(st*32767).astype(np.int16))
print('wrote',N/SR,'s','peak',round(np.abs(st).max(),3))
