import sys
from PIL import Image
d=sys.argv[1]; fr=sys.argv[2:]
ims=[Image.open(f'{d}/f{f}.png').convert('RGB').resize((360,640)) for f in fr]
W=Image.new('RGB',(360*len(ims),640))
for i,m in enumerate(ims): W.paste(m,(i*360,0))
W.save(f'{d}/sheet.png')
