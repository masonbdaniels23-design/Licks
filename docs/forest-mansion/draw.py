from measure import *
from PIL import Image,ImageDraw,ImageFont
im=Image.new('RGB',(1600,1000),'#f6f3ea');d=ImageDraw.Draw(im)
def label(x,y,s,n=15,c='#13313a',anchor='mm'):
 d.text((x,y),s,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n),fill=c,anchor=anchor)
label(44,39,'FOUNTAIN COURT    /    02.2',28,anchor='lm')
label(1550,39,'LICKS     •     2.5 m CELLS     /     NORTH UP     /     60 × 60 m',17,anchor='rm')
colors=dict(zip('.,T#FDEWGUuORVLJSCHhpwB~','dfe8d8 bbb8af 244c42 26343c fff9e7 d6b993 ee7756 6bc9df bd583f bb8640 d8ad68 8ea0ac 657581 143349 ffcd74 b02f27 d19bda c8a582 775945 447547 a1b974 969794 815c49 439db6'.split()))
markers={s["interactionCell"]:s["id"] for s in safes}
for y in [0,1]:
 ox=65+y*795
 label(ox,92,['01    GROUND     /     y 0 m','02    UPPER     /     y +3 m'][y],20,'#007466','lm')
 for i in range(24):
  label(ox+i*30+15,130,str(i),13)
  label(ox-21,160+i*30,str(i),13)
 for (x,z,l),c in M.items():
  if l!=y:continue
  a=ox+x*30;b=145+z*30
  d.rectangle((a,b,a+29,b+29),fill='#'+colors[c] if c!='.' or not y else '#e5e6e2')
  label(a+15,b+15,markers.get((x,z,l),c),16,'white' if c in '#TBhRHJGV' else '#859284' if c=='.' else '#18323d')
for i,t in enumerate(['V  Van     S  Spawn     J1–4  Crack     L  Loot     U / u  Stairs     O  Void     R  Roof     C / H  Furniture','E  Entry     D  Frame     G  Bay     W  Glass     h / p  Hedges     w  Stone     B  Outbuilding     ~  Fountain']):
 label(800,910+35*i,t,19)
im.save('review.png')
