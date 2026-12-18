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
J,=find('J')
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
if __name__=='__main__':print(lines())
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
assert len(find('L'))==60 and len(find('S'))==12 and len(find('V'))==3
assert set(A)==set(walk(A,J)[0])==set(find('FLJDEGSV,' )+[p for p in find('.') if not p[2]])
assert all(any(q in owner for q in near(p)) and any(M[q] in '.,SV' for q in near(p)) for p in find('EG'))
assert all(any(p in rooms[k] for p in find('L')) for k in rooms)
vans=[];spawns=[];runs=[];prices={};lights=[]
for v,id,face,alt in zip(find('V'),['Garden','Service','Fountain'],['N','S','E'],[(9,6,0),(5,15,0),(14,16,0)]):
 vans.append(dict(id=id,cell=v,facing=face))
 ss=[p for p in find('S') if min(find('V'),key=lambda q:math.dist(p,q))==v]
 assert len(ss)==4
 spawns.extend(dict(van=id,cell=p) for p in ss)
 d,_=walk(A,v);prices[id]=d
 yard={p:{q:l for q,l in A[p].items() if M[q] in '.,SV' or q==alt} for p in A if M[p] in '.,SV'}
 yard[alt]={}
 for p in path(A,v,J)['cells'][1:]:
  if p in yard:yard[p]={}
 interior={p:{q:l for q,l in A[p].items() if M[q] in 'FLDJG' or q==alt} for p in A if M[p] in 'FLJDGE'}
 b=path(yard,v,alt);e=path(interior,alt,J)
 runs.append(dict(id=id,safe=path(A,v,J),alternate=dict(m=round(b['m']+e['m'],4),cells=b['cells']+e['cells'][1:]),mean=sum(d[p] for p in find('L'))/60))
for r in rr:
 p=next(p for p in r['cells'] if M[p] in 'FL')
 lights.append(dict(kind='warm ceiling',cell=p,zone=r['callout'],kelvin=2800))
for p in find('W'):lights.append(dict(kind='lit glass',cell=p,kelvin=3000))
for x,z in [(10,6),(13,6),(8,21),(14,21),(4,13),(19,13),(6,19),(17,19)]:
 lights.append(dict(kind='garden lantern',cell=(x,z,0),kelvin=2500))
stairs=[]
for x,z,y in steps:
 dz=1 if x==8 else -1
 assert M[x,z+dz,0]=='u' and M[x,z,1]==M[x,z+dz,1]=='u'
 stairs.append(dict(id='Service' if x==8 else 'Oak',start=[x,z,0],direction='S' if dz==1 else 'N',lengthCells=2,rise=3,approach=[x,z-dz,0],landing=[x,z+2*dz,1]))
data=dict(cellMetres=2.5,origin='NW',order=['columnEast','rowSouth','level'],levels=[dict(y=0,file='ground.txt'),dict(y=3,file='upper.txt')],rooms=rr,vans=vans,spawns=spawns,loot=[dict(cell=p,room=owner[p],walkMetres={k:round(d[p],5) for k,d in prices.items()}) for p in find('L')],jackpot=J,stairs=stairs,lights=lights,tossWindow=dict(cell=[11,7,1],faces='N',bagOnly=True),routes=runs,longestLines=[dict(m=l,start=a,end=b) for l,a,b in lines()[:3]])
if __name__=='__main__':
 print(runs)
 Path('plan.json').write_text(json.dumps(data,indent=2)+'\n')
