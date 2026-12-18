from PIL import Image
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def hand(template,side):
 return Image.open(root/'characters'/template/'parts'/('hand_'+side+'.png')).convert('RGBA')
def paint(template,side,art):
 ref=hand(template,side)
 mask=ref.getchannel('R').point(lambda r: max(0,min(255,(r-29)*255//max(1,ref.getpixel((ref.width//2,ref.height//2))[0]-29))))
 mask=mask.point(lambda v:0 if v<20 else v)
 art=art.convert('RGBA')
 src=art.getchannel('R').point(lambda r:255 if r>40 else 0)
 top,bot=src.getbbox()[1::2]; t,b=mask.getbbox()[1::2]
 fill=ref.copy()
 for y in range(t,b):
  sy=top+int((y-t+.5)*(bot-top)/(b-t))
  span=src.crop((0,sy,art.width,sy+1)).getbbox()
  dest=mask.crop((0,y,ref.width,y+1)).getbbox()
  if not span or not dest:continue
  l,r=span[0],span[2];x,z=dest[0],dest[2]
  row=art.crop((l,sy,r,sy+1)).resize((z-x,1),Image.Resampling.LANCZOS)
  fill.paste(row,(x,y))
 out=Image.composite(fill,Image.new('RGBA',ref.size,(18,17,20,255)),mask);out.putalpha(ref.getchannel('A'))
 return out
def apply(c,assets,template,source):
 c['hand_template']=template
 for side in ['left','right']:
  key='hand_'+side
  f=source/(key+'.png')
  if not f.exists():f=source/'hand_fill.png'
  assets[key]=paint(template,side,Image.open(f)) if f.exists() else Image.open(root/'characters'/c['id']/'parts'/(key+'.png')).convert('RGBA')
 w,h=c['parts']['hand_right']['size']
 assets['hand_grip']=assets['hand_right'].copy()
 c['parts']['hand_grip']=dict(bone='grip',size=[w,h],anchor=[w//2,h//2],rotation=0)
