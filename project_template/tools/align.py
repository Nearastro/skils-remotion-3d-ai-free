import os
import json, re, wave, sys
import numpy as np
WAV=os.environ.get('VOICE_WAV','inputs/voice.wav')
FPS=30
w=wave.open(WAV); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
dur=len(x)/sr
hop=int(sr*0.01); n=len(x)//hop
rms=np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))
thr=0.01
act=rms>thr
def segs(mingap):
    out=[];s=None;gap=0
    for i,a in enumerate(act):
        if a:
            if s is None:s=i
            gap=0
        elif s is not None:
            gap+=1
            if gap>=int(mingap/0.01): out.append([s*0.01,(i-gap+1)*0.01]); s=None
    if s is not None: out.append([s*0.01,n*0.01])
    return out
lines=json.load(open('tools/script_lines.json'))
def syl(word): return max(1,len(re.findall(r'[aeiou]',word.lower())))
words=[[ (t,syl(t)) for t in re.findall(r"[\w'\-]+",l[2])] for l in lines]
S=[sum(s for _,s in ws) for ws in words]
mg=float(sys.argv[1]) if len(sys.argv)>1 else 0.22
sg=segs(mg)
print('segments',len(sg),'lines',len(lines),file=sys.stderr)
voiced=sum(b-a for a,b in sg); r=voiced/sum(S); print('sec/syl',round(r,3),file=sys.stderr)
N=len(sg);M=len(lines)
def gapbefore(i): return sg[i][0]-sg[i-1][1] if i>0 else 1.0
def cost(i,j,k):
    D=sum(sg[t][1]-sg[t][0] for t in range(i,j+1)); P=S[k]*r
    c=4.0*np.log(D/P)**2
    c-=0.3*min(gapbefore(i),1.0)
    return c
INF=1e18
dp=[[INF]*(N+1) for _ in range(M+1)];bk=[[None]*(N+1) for _ in range(M+1)]
dp[0][0]=0
for k in range(1,M+1):
    for j in range(k,N+1):
        for i in range(k-1,j):
            if dp[k-1][i]<INF:
                c=dp[k-1][i]+cost(i,j-1,k-1)
                if c<dp[k][j]: dp[k][j]=c;bk[k][j]=i
assign=[];j=N
for k in range(M,0,-1):
    i=bk[k][j];assign.append((i,j-1));j=i
assign=assign[::-1]
out=[];allw=[]
for k,(i,j) in enumerate(assign):
    a=sg[i][0];b=sg[j][1]
    vs=[sg[t] for t in range(i,j+1)]
    tot=sum(e-s for s,e in vs); tw=sum(s for _,s in words[k])
    # map cumulative voiced time -> absolute time
    def at(v):
        for s,e in vs:
            if v<=e-s: return s+v
            v-=e-s
        return vs[-1][1]
    cum=0;ws=[]
    for t,sy in words[k]:
        s0=at(tot*cum/tw); cum+=sy; e0=at(tot*cum/tw)
        ws.append({'word':t,'start':round(s0,3),'end':round(e0,3)})
    out.append({'id':lines[k][0],'speaker':lines[k][1],'text':lines[k][2],'start':round(a,3),'end':round(b,3),'words':ws})
    print(f"{lines[k][0]} {lines[k][1]:8s} {a:6.2f}-{b:6.2f} segs{j-i+1} sec/syl {(tot/ S[k]):.3f}",file=sys.stderr)
json.dump(out,open('src/data/lines.json','w'),ensure_ascii=False,indent=1)
# mouth envelope per frame: 0 closed,1 small,2 wide
nf=int(np.ceil((dur)*FPS))
env=[]
for f in range(nf):
    a=int(f/FPS/0.01);b=int((f+1)/FPS/0.01)
    env.append(float(rms[a:b].mean()) if b>a else 0)
env=np.array(env);hi=np.percentile(env,90)
m=[0 if e<thr*1.2 else (1 if e<hi*0.55 else 2) for e in env]
json.dump({'duration':dur,'frames':nf,'mouth':m,'amp':[round(float(e/hi),3) for e in env]},open('src/data/audio.json','w'))
