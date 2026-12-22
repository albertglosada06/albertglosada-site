"""Barcelona skyline for the sky card of /labs, built from measured data (viewpoint: at sea, south of the port).
Hills: SRTM relief seen from 41.33N 2.215E. Buildings: Overture/OpenStreetMap heights and footprints. All city buildings share one scale."""
import json,math,os,random
import numpy as np
random.seed(4)
D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'data.json')))  # relief angles and roof heights by bearing
H=200;S=.8
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.').replace('-0.','-.').lstrip('0') if abs(v)<1 and v>0 else ('%.1f'%v).rstrip('0').rstrip('.')
P=lambda x,y:f'{f(x)} {f(H-y)}'
poly=lambda p:'M'+'L'.join(P(*q) for q in p)+'z'
def sym(cx,pts,s=S,b=0):  # half profile [(half width, height)] in metres -> closed smooth outline
    r=[(cx+w*s,b+y*s) for w,y in pts];l=[(cx-w*s,b+y*s) for w,y in reversed(pts)]
    return poly(l+r)if 0 else poly(r+l)
def at(cx,p,s=S,b=0):return poly([(cx+x*s,b+y*s) for x,y in p])
def soft(p):  # corner cutting: a measured polyline becomes a smooth curve
    o=[p[0]]
    for a,b in zip(p,p[1:]):o+=[tuple(.75*u+.25*v for u,v in zip(a,b)),tuple(.25*u+.75*v for u,v in zip(a,b))]
    return o+[p[-1]]
rect=lambda cx,x,y,w,h,s=S,b=0:at(cx,[(x,y),(x,y+h),(x+w,y+h),(x+w,y)],s,b)
# bearing -> x (order and relative place are real; the empty stretches are shortened)
BX=[(-62,0),(-48,92),(-41,205),(-38,262),(-31,300),(-26,335),(-22,440),(-15,640),(-13,745),(-6,840),(2,930),(8,1015),(24,1088)]
b2x=lambda b:float(np.interp(b,*zip(*BX)));x2b=lambda x:float(np.interp(x,[q[1] for q in BX],[q[0] for q in BX]))
R=D['ridge'];bs=np.linspace(-62,24,301);V=34
def ridge(k,x):return max(0,float(np.interp(x2b(x),bs,np.convolve(np.pad(R[k],3,'edge'),np.ones(7)/7,'valid')))*V)
# Tibidabo's far side: its bearings are shortened more, which turned the slope into a cliff under the temple. A rounded summit and a longer slope
def far(x):
    h=ridge('far',x);top=ridge('far',262)
    return max(h,top-(max(0,abs(x-262)-11)/36)**1.35*18) if 262<=x<=318 else h
hill=lambda k,x0,x1,st=6:poly([(x0,0)]+soft(soft([(x,far(x)if k=='far'else ridge(k,x)) for x in np.arange(x0,x1+.1,st)]))+[(x1,0)])
back=[hill('far',0,1088)]
t=262;b=ridge('far',t)-1          # Tibidabo: temple of the Sacred Heart on its terrace, statue on top. The walls go down into the hill
back+=[poly([(t+x*.85,b+y*.85) for x,y in((-15,-12),(-15,1.6),(-10,1.6),(-10,6),(-7.5,6),(-7.5,11),(-7,13.5),(-6.5,11),(-5,11),(-5,13),(-3.4,13),(-3.4,18),(-2.6,20.5),(-1.6,21.5),(-.9,21.5),(-.7,26),(0,27.5),(.7,26),(.9,21.5),(1.6,21.5),(2.6,20.5),(3.4,18),(3.4,13),(5,13),(5,11),(6.5,11),(7,13.5),(7.5,11),(7.5,6),(10,6),(10,1.6),(15,1.6),(15,-12))])]
c=205;b=ridge('far',c)-2          # Collserola tower: shaft, stacked platforms, mast
back+=[poly([(c+x,b+y) for x,y in((-.8,0),(-.8,16),(-3.4,17),(-3.4,27),(-.8,28),(-.7,40),(-.35,40),(-.3,54),(.3,54),(.35,40),(.7,40),(.8,28),(3.4,27),(3.4,17),(.8,16),(.8,0))])]
mont=[hill('mont',0,214)]
m=92;b=ridge('mont',m)-1          # Montjuic castle
mont+=[poly([(m+x,b+y) for x,y in((-24,-3),(-21,4),(-6,4),(-6,6),(0,6),(0,12),(4,12),(4,6),(9,6),(9,4),(19,4),(22,-4))])]
back+=mont
front=[];near=[]  # near: the eight bell towers again, a shade darker, so they read in front
# roofs: real building heights, highest seen in each 7 px column, landmarks taken out
rows=D['roofs']
pts=[(150,0)];x=150
while x<1088:
    w=random.choice([7,9,11,14]);b0,b1=x2b(x),x2b(x+w)
    hs=[h for b,h in rows if b0<=b<b1];h=np.mean(hs) if hs else 19
    h=min(34,max(14,h))*S+random.uniform(-1.2,1.2)
    if x<190:h*=(x-146)/46
    pts+=[(x,h)]
    if w>9 and random.random()<.5:k=x+random.uniform(2,w-6);pts+=[(k,h),(k,h+2.6),(k+3.6,h+2.6),(k+3.6,h)]
    pts+=[(min(x+w,1088),h)];x+=w
front.append(poly(pts+[(1088,0)]))
# Columbus, 57 m
C=300;front+=[at(C,[(-9,0),(-9,6),(-5,9),(-3.4,14),(-1.7,15),(-1.5,44),(-3.4,47),(-3.4,49),(-1.6,50),(-1.4,53),(-1,57),(.1,59),(1,57.4),(4.4,58.2),(4.4,57.4),(1.2,55.6),(1.5,50),(3.4,49),(3.4,47),(1.5,44),(1.7,15),(3.4,14),(5,9),(9,6),(9,0)])]
# W hotel, 98.8 m: vertical back, flat crown, the curve faces the open sea. Section widths from the footprint
FL=[(27,7.8),(26,14.4),(25,18),(24,20.7),(23,22.7),(22,24.6),(21,26),(20,27.4),(18.5,29.4),(17,30.8),(15,31.8),(13,32.6),(9,33.2),(0,33.3)]  # floor, east end of that floor (m)
W=352;cur=soft(soft([(e,q*98.8/27) for q,e in FL]))
front+=[at(W,[(-26,0),(-26,98.8)]+cur),rect(W,-48,0,24,25.6)]
# Sagrada Familia seen from the south. Tower places from the footprint, heights from the building's own figures
s=440
def bell(x,h,b=0):
    PB=[(4.7,b)]+PB_[1:]
    return at(s,[(x+q*w,y*h) for q,L in((-1,0),(1,1)) for w,y in(sorted(PB,key=lambda a:a[1],reverse=bool(L)))])
PB_=[(4.7,0),(4.7,.45),(4.3,.6),(3.5,.73),(2.5,.83),(1.5,.89),(1.1,.915),(1.7,.935),(1.7,.955),(.8,.975),(.3,1)]
for x,h in((-36,107),(-31,112),(-21,112),(-15,107),(13,98),(18,107),(30,107),(35,98)):
    near.append(bell(x,h,.27))
    if abs(x)>25:front.append(bell(x,h))  # the inner four stand against the evangelists' towers: in a flat silhouette they only left bumps
PE=[(5.6,0),(5.6,82),(5.2,98),(4.2,111),(2.9,120),(1.7,125),(1.3,127),(2.9,130.5),(2.3,132),(.9,132.4),(.4,135)]
ev=lambda x,k=1,E=PE:at(s,[(x-w*k,y) for w,y in E]+[(x+w*k,y) for w,y in reversed(E)])
front+=[ev(-16.5),ev(16.5)]
PJ=[(9.6,0),(9.6,84),(9,104),(7.9,122),(6.3,137),(4.6,147),(2.9,153),(2,155.5),(2,161.5),(6.75,161.5),(6.75,165.7),(2,165.7),(2,172.5)];PJ=soft(PJ[:8])+PJ[8:]
front.append(ev(0,1,PJ))
front.append(at(s,[(-42,0),(-42,30),(-39,44),(-26,50),(-24,60),(-12,74),(12,74),(24,60),(30,50),(41,44),(45,32),(50,30),(50,0)]))
# Torre Glories, 144 m, 39 m across
g=640;front+=[at(g,[(-19.3,0),(-19.3,80)]+[(-19.3*math.cos(a)**.8,80+64.4*math.sin(a)) for a in np.linspace(.12,math.pi/2,14)]+[(19.3*math.cos(a)**.8,80+64.4*math.sin(a)) for a in np.linspace(math.pi/2,.12,14)][1:]+[(19.3,80),(19.3,0)])]
# Hotel Arts (open steel crown) and Torre Mapfre, 154 m both
A=712;front+=[rect(A,-17,0,34,138)]+[rect(A,x,138,1.7,16) for x in(-17,-6,4.3,15.3)]+[rect(A,-17,152.3,34,1.7),rect(A,-17,144.5,34,1.2),rect(A,-10,138,20,5)]
M=757;front+=[at(M,[(-16.5,0),(-16.5,150),(-14.5,150),(-14.5,154),(14.5,154),(14.5,150),(16.5,150),(16.5,0)])]
# Melia Sky 116 m, Diagonal Zero Zero 110 m
front+=[at(840,[(-12,0),(-12,104),(-1,104),(-1,116),(11,116),(11,0)]),at(930,[(-10,0),(-10,110),(13,106),(13,0)])]
# Sant Adria power station: three chimneys, 200 m (further away)
z=.58
for i in(-1,0,1):front.append(at(1018+i*27,[(-6.6,0),(-4.6,197),(-5.2,197),(-5.2,200),(5.2,200),(5.2,197),(4.6,197),(6.6,0)],z))
front+=[at(1018,[(-66,0),(-66,60),(-58,60),(-58,74),(58,74),(58,60),(66,60),(66,0)],z)]
lit=[]
for _ in range(46):
    x=random.uniform(196,1070)
    if abs(x-544)<38 or abs(x-s)<34:continue
    lit.append((x,random.uniform(4,13)))
for x0,w,h in((A,11,105),(M,11,112),(840,7,80),(W-8,10,66)):
    for _ in range(7):lit.append((x0+random.randrange(-w,w,4),random.randrange(24,h,6)))
L=''.join(f'M{P(x,y)}h1.3v1.8h-1.3z' for x,y in lit)
print('\n'.join([''.join(back),''.join(front),L,''.join(near)]))  # four paths, one per line: hills, town, lights, near
