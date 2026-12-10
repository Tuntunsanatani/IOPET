# Jaanch: kendra se har disha mein kinara (pehla safed pixel) dhundho; radius ka min/max batao.
import sys,math
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB')
def edge(cx,cy,a0,a1,step=0.25):
  out=[]
  for k in range(int(a0*4)+8,int(a1*4)-8):
    a=math.radians(k/4); R=60
    while R<420:
      p=im.getpixel((int(cx+R*math.cos(a)),int(cy+R*math.sin(a))))
      if min(p)>245: break
      R+=step
    out.append(R)
  return out
for spec in sys.argv[2:]:
  n,cx,cy,a0,a1,rt=spec.split(',');e=edge(float(cx),float(cy),float(a0),float(a1))
  print(f'{n}: radius {min(e):.2f}..{max(e):.2f}  lakshya {rt}  vichalan {max(abs(min(e)-float(rt)),abs(max(e)-float(rt))):.2f}px')
