import json, numpy as np, itertools
t=json.load(open('tasse.json')); r=json.load(open('out/rig.json')); J=r['joints']; W=np.array(J['wristR'])
C=np.array(t['cup']['o']); cur=[[.10,.25,.25],[.45,.55,.30],[.55,.62,.34],[.62,.66,.36],[.70,.66,.36]]; fr=[.0100,.0085,.0088,.0080,.0070]
def rot(ax,a):
    ax=np.array(ax)/np.linalg.norm(ax); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def chain(f,a,off=0):
    ax=r['flex']['f%d'%f]; p=[np.array(J['f%d%dR'%(f,k)])-W for k in (1,2,3)]+[np.array(r['tips']['t%d'%f])-W]; q=[p[0]]; R=np.eye(3)
    for k in range(3): R=R@rot(ax,a[k]); q.append(q[-1]+R@(p[k+1]-p[k]))
    return np.array(q)
def gap(P,f,off):
    q=P-C-off; h=q[:,2]; d=np.hypot(q[:,0],q[:,1]); R=np.interp(h,[-.0575,.0395],[.036,.0502]); return (d-R-fr[f-1])*1000,h*1000
sub=lambda q: np.vstack([q[i]+(q[i+1]-q[i])*s for i in range(3) for s in (0,.33,.67)]+[q[3]])
if __name__=='__main__':
    print('palm knuckles rel cup'); 
    for f in range(1,6):
        g,h=gap(chain(f,cur[f-1]),f,np.zeros(3)); print(f,'gap mm',g.round(),'height mm',h.round())
    for off in ([0,0,0],[-.012,0,0],[-.018,0,.012],[-.022,0,.015],[-.018,.012,.015]):
        off=np.array(off); print('cup moved by',off); 
        for f in range(1,6):
            best=None
            A=[np.arange(-.45,1.3,.07),np.arange(0,1.4,.07),None]
            for a in itertools.product(A[0],A[1]):
                an=(a[0],a[1],a[1]*.6); q=chain(f,an); g,h=gap(sub(q),f,off); pen=np.minimum(g,0); s=(pen**2).sum()*6+(np.maximum(g[4:],0)**2).sum()*.35+(a[0]**2)*6
                if best is None or s<best[0]: best=(s,an,g,h)
            print('  f%d'%f,'%.1f'%best[0],np.round(best[1],2),'gap',best[2].round(1)[[0,3,6,9]],'min %.1f'%best[2].min(),'h',best[3].round()[[0,9]])
