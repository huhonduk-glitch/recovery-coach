import sys
from PIL import Image,ImageDraw
out,*ks=sys.argv[1:]
W,H=320,240
n=3; rows=-(-len(ks)//2)
o=Image.new('RGB',(W*6,H*rows))
for i,k in enumerate(ks):
    x0=(i%2)*W*3; y=(i//2)*H
    for c,f in enumerate((0,1,2)): o.paste(Image.open(f'frames/s-{k}-{f}.jpg').resize((W,H)),(x0+c*W,y))
    d=ImageDraw.Draw(o); d.text((x0+6,y+4),k,fill=(200,0,0)); d.rectangle((x0,y,x0+W*3-1,y+H-1),outline=(180,190,200))
o.save(out,quality=90)
