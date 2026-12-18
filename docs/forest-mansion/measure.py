from collections import defaultdict
from pathlib import Path
import json,math,heapq,itertools
M={}
for y,f in enumerate(['ground','upper']):
 rows=Path(f+'.txt').read_text().splitlines()
 assert len(rows)==24
 for z,row in enumerate(rows):
  assert len(row)==24 and set(row)<=set('.,T#FDEWGUuORVLJSCHhpwB~')
  for x,c in enumerate(row):M[x,z,y]=c
def find(c):return [p for p in M if M[p] in c]
def graph():
 A=defaultdict(dict)
 for (x,z,y),c in M.items():
  if c not in ('FLJD' if y else 'FLJDEGS.,V'):continue
  for dx,dz in [(0,1),(1,0),(1,1),(-1,1)]:
   b=x+dx,z+dz,y
   if M.get(b,'!') not in ('FLJD' if y else 'FLJDEGS.,V'):continue
   if dx*dz and (any(M[p] not in 'LFJ' for p in [(x,z,y),b,(x+dx,z,y),(x,z+dz,y)]) and any(M[p] not in '.,VS' for p in [(x,z,y),b,(x+dx,z,y),(x,z+dz,y)])):continue
   A[x,z,y][b]=A[b][x,z,y]=2.5*math.hypot(dx,dz)
 for x,z,y in steps:
  p,q=((8,8,0),(8,11,1)) if x==8 else ((15,14,0),(15,11,1))
  A[p][q]=A[q][p]=2.5+math.hypot(5,3)
 return A
def walk(A,s):
 d={s:0};q=[(0,s)];prev={}
 while q:
  w,p=heapq.heappop(q)
  if d[p]<w:continue
  for b,l in A[p].items():
   if w+l<d.get(b,1e4):
    d[b]=w+l;prev[b]=p;heapq.heappush(q,(w+l,b))
 return d,prev
steps=find('U')
A=graph()
J=(12,11,0)
exec(open('zones.py').read())
def los(a,b):
 x,z,y=a;dx=b[0]-x;dz=b[1]-z
 sx=1 if dx>0 else -1;sz=1 if dz>0 else -1
 i=j=1
 def solid(x,z):return M[x,z,y] in '#ThBHRUu~'
 while (x,z,y)!=b:
  m=i*abs(dz);n=j*abs(dx)
  if m==n and (solid(x+sx,z) or solid(x,z+sz)):return False
  if m<=n:x+=sx;i+=2
  if n<=m:z+=sz;j+=2
  if solid(x,z):return False
 return True
def lines():
 candidates=sorted(((math.dist(a,b)*2.5,a,b) for a,b in itertools.combinations(A,2) if a[2]==b[2]),reverse=True)
 ret=[]
 for l,a,b in candidates:
  if los(a,b):
   ret.append((round(l,2),a,b))
   if len(ret)==10:break
 return ret

owner={p:k for k in rooms for p in rooms[k]}
def near(p):
 return [b for b in A[p] if math.dist(p,b)==1]
def exits(k):
 cells=set(rooms[k])&set(A)
 todo=[next(iter(cells))];seen=set()
 out=[]
 while todo:
  p=todo.pop()
  if p in seen:continue
  seen.add(p)
  for b in near(p):
   if b in cells:todo.append(b);continue
   t=M[b]
   if t in 'EG':target='Outside'
   elif t=='D':
    targets={owner[q] for q in near(b) if q in owner and owner[q]!=k}
    assert targets
    for target in sorted(targets):out.append(dict(to=target,via=b,inside=p,kind=t))
    continue
   else:target=owner[b]
   out.append(dict(to=target,via=b,inside=p,kind=t if t in 'DEG' else 'open'))
  for q in A[p]:
   if q[2]!=p[2]:out.append(dict(to=owner[q],via=q,inside=p,kind='stair'))
 assert seen==cells,(k,cells-seen)
 assert len(set(e['via'] for e in out))>=2,k
 return out
rr=[]
for k in rooms:
 ex=exits(k)
 if __name__=='__main__':print(k,sorted(set(e['to'] for e in ex)))
 rr.append(dict(name=names[k],callout=k,level=rooms[k][0][2],cells=rooms[k],exits=ex))
def path(A,p,b):
 d,P=walk(A,p);r=[b]
 while r[-1]!=p:r.append(P[r[-1]])
 return dict(m=round(d[b],5),cells=r[::-1])
assert len(find('L'))==40 and len(find('S'))==12 and len(find('V'))==3
assert set(A)==set(walk(A,J)[0])==set(find('FLJDEGSV,' )+[p for p in find('.') if not p[2]])
assert all(any(q in owner for q in near(p)) and any(M[q] in '.,SV' for q in near(p)) for p in find('EG'))
vans=[];spawns=[];runs=[];prices={};lights=[]
for v,id,face in zip(find('V'),['Garden','Service','Fountain'],['N','S','E']):
 vans.append(dict(id=id,cell=v,facing=face))
 ss=[p for p in find('S') if min(find('V'),key=lambda q:math.dist(p,q))==v]
 assert len(ss)==4
 spawns.extend(dict(van=id,cell=p) for p in ss)
 d,_=walk(A,v);prices[id]=d
 runs.append(dict(id=id,mean=sum(d[p] for p in find('L'))/len(find('L'))))
for r in rr:
 p=next(p for p in r['cells'] if M[p] in 'FL')
 lights.append(dict(kind='warm ceiling',cell=p,zone=r['callout'],kelvin=2800))
for p in find('W'):lights.append(dict(kind='lit glass',cell=p,kelvin=3000))
for x,z in [(10,6),(13,6),(8,21),(14,21),(4,13),(19,13),(6,20),(17,20)]:
 lights.append(dict(kind='garden lantern',cell=(x,z,0),kelvin=2500))
stairs=[]
for x,z,y in steps:
 dz=1 if x==8 else -1
 assert M[x,z+dz,0]=='u' and M[x,z,1]==M[x,z+dz,1]=='u'
 stairs.append(dict(id='Service' if x==8 else 'Oak',start=[x,z,0],direction='S' if dz==1 else 'N',lengthCells=2,rise=3,approach=[x,z-dz,0],landing=[x,z+2*dz,1]))

from surfaces import hosts

# Check all outdoor nodes with every building entrance sealed.
yard={p:{q:l for q,l in A[p].items() if M[q] in '.,SV'}
      for p in A if M[p] in '.,SV'}
assert set(walk(yard,vans[0]['cell'])[0])==set(yard)

def metres(p):
 return {k:round(d[p],5) for k,d in prices.items()}

def gap(w):
 a,b=w['Garden'],w['Fountain']
 return 100*abs(a-b)/min(a,b)

# Body, cracking stance, teammate stance, sight target.
safe_specs=[
 ((12,10,0),(12,11,0),(11,11,0),(10,11,0)),
 ((8,12,0),(8,11,0),(7,11,0),(5,11,0)),
 ((16,12,0),(17,12,0),(17,11,0),(18,11,0)),
 ((12,11,1),(13,11,1),(13,10,1),(14,10,1))]
assert set(find('J'))=={s[1] for s in safe_specs}
safes=[]
for n,(body,p,guard,target) in enumerate(safe_specs,1):
 assert M[body]=='H' and M[guard]=='F' and math.dist(body,p)==1
 assert guard in near(p) and los(guard,target) and owner[p]==owner[body]
 assert len([q for q in near(p) if q in owner or M[q] in 'DE'])>=2
 w=metres(p)
 assert gap(w)<=10
 safes.append(dict(id=f'J{n}',room=owner[p],cell=body,interactionCell=p,
                   coverCell=guard,watchCell=target,walkMetres=w,
                   gapPercent=round(gap(w),3),
                   paths={v['id']:path(A,v['cell'],p) for v in vans}))

loot=[]
for p in find('L'):
 # Opposite faces of a piece are alternative pickup sockets.
 options=[q for q in hosts if owner[p]==owner[q] and math.dist(p,q)==1]
 assert options,p
 h=(15,15,0) if p==(16,15,0) else options[-1]
 assert h in options and M[h] in 'CH'
 name,height=hosts[h]
 x,z,y=p
 loot.append(dict(cell=p,room=owner[p],surface=name,height=height,
                  surfaceCell=h,face=[x-h[0],z-h[1]],walkMetres=metres(p),
                  weight=2 if 8<=x<=15 and 8<=z<=14 else 1))
assert set(hosts)=={l['surfaceCell'] for l in loot}
for r in runs:
 r['weightedMean']=sum(l['weight']*l['walkMetres'][r['id']] for l in loot)/sum(l['weight'] for l in loot)
 for s in safes:
  assert abs(s['paths'][r['id']]['m']-s['walkMetres'][r['id']])<1e-4
for key in ('mean','weightedMean'):
 assert gap({r['id']:r[key] for r in runs})<1

# Entire # inventory. Preserve the outside datum when rendering a thinner skin.
walls=[]
for x,z,y in find('#'):
 outer=(x in (5,18) or z in (5+y,18-y) or
        (x in (9,14) and (z<=7 or z>=15)) or (10<=x<=13 and z in (7,15)))
 kind='core' if (x,z,y) in [(13,10,0),(13,11,0)] else 'exterior' if outer else 'partition'
 adjacent={}
 for face,dx,dz in [('N',0,-1),('E',1,0),('S',0,1),('W',-1,0)]:
  q=x+dx,z+dz,y
  if q in owner: adjacent[face]=owner[q]
 walls.append(dict(cell=[x,z,y],kind=kind,thick=kind=='core',roomFaces=adjacent))
longest=lines()[:3]
assert longest[0][0]<25
for a,b in [((11,8,0),(13,21,0)),((6,13,0),(19,15,0)),((8,16,0),(21,16,0))]:
 assert not los(a,b)
data=dict(version='02.2',cellMetres=2.5,origin='NW',order=['columnEast','rowSouth','level'],
          levels=[dict(y=0,file='ground.txt'),dict(y=3,file='upper.txt')],
          rooms=rr,vans=vans,spawns=spawns,loot=loot,safes=safes,
          safeRules=dict(roundProbability=.5,activeWhenPresent=1,announce=True,
                         loud=True,holdSeconds=8,pauseOn=['move','shoot','hit'],spillUSD=1500),
          lootRules=dict(bags={'1v1':2.5,'2v2':3.5},maxPerSurface=1,
                         itemWeights={'cash':5,'jewelry':4,'laptop':1}),
          stairs=stairs,lights=lights,walls=walls,tossWindow=dict(cell=[11,7,1],faces='N',bagOnly=True),
          routes=runs,longestLines=[dict(m=l,start=a,end=b) for l,a,b in longest])
if __name__=='__main__':
 print(runs, sum(l['weight']==2 for l in loot),len(walls))
 print([(s['id'],s['walkMetres'],s['gapPercent']) for s in safes])
 Path('plan.json').write_text(json.dumps(data,indent=2)+'\n')
