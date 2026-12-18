from assemble import *
profiles=load(root/'rig/variants.json')
from hands import hand, rounded
scales=load(root/'rig/scale.json')['profiles']
import hashlib
locks=load(root/'rig/locks.json')
issues=[]
order=master['draw_order']
assert 0 < master['hand_scale'] <= 1
assert order.index('weapon')<order.index('hand_right')<order.index('sleeve_right')<order.index('pauldron_right')<min(order.index(k) for k in ['torso','head','sleeve_left','hand_left','shield'])

for id,c in chars.items():
 def check(ok,msg):
  if not ok:issues.append(id+' '+msg)
 baseline=locks[id if id in locks else c['scale_template']]
 for field in ['bones','head_box','face_landmarks','variant']:
  check(c[field]==baseline[field],field+' changed')
 check(c.get('hand_template',id)==baseline['hand_template'],'wrong hand source')
 for key,v in baseline['parts'].items():
  check(c['parts'].get(key)==v['transform'],key+' changed transform')
  if 'alpha' in v:
   mask=Image.open(root/'characters'/id/'parts'/(key+'.png')).convert('RGBA').getchannel('A')
   check(hashlib.sha256(mask.tobytes()).hexdigest()==v['alpha'],key+' silhouette changed')
 check(not (set(c['parts'])-set(baseline['parts'])-set(master['slots'])-{'hand_grip'}),'unapproved extra parts')
 p=profiles[c['variant']]
 check(c['id']==id,'folder mismatch')
 check(set(c['bones'])==set(master['bones']),'bone list')
 for key,v in c['parts'].items():
  im=Image.open(root/'characters'/id/'parts'/(key+'.png'))
  check(im.mode=='RGBA' and im.getbbox() and im.getchannel('A').getextrema()[0]==0,key+' alpha')
  check(im.size==tuple(x*S for x in v['size']),key+' dimensions')
  check(v['bone'] in c['bones'],key+' parent')
  if 'template' in c and key in master['slots']:
   check(v['bone']==master['slots'][key],key+' incorrect equipment parent')
   check(key in order and key in master['states']['unequipped'],key+' missing gear visibility rule')
  if key in p['parts'] and key!='weapon':
   lo,hi=p['parts'][key]['aspect']
   check(lo*.95<=im.width/im.height<=hi*1.05,key+' aspect')
 for k in ['head','torso','hand_left','hand_right','boot_left','boot_right','sleeve_left','sleeve_right']:
  check(k in c['parts'],'missing '+k)
 def box(k):
  v=c['parts'][k];x,y=c['bones'][v['bone']];a,b=v['anchor'];w,h=v['size']
  return x-a,y-b,w,h
 x,y,w,h=box('head')
 check([x,y,w,h]==c['head_box'],'update head_box')
 lo,hi=p['head_fraction']
 check(lo-.01<=h/(master['ground'][1]-y)<=hi+.01,'head proportion')
 for side in ['left','right']:
  _,t,_,height=box('boot_'+side)
  check(t+height==master['ground'][1],'ground '+side)
 for expr in master['expressions']:
  prefix='face_'+expr+('_lid_' if expr=='closed' else '_eye_')
  a,b=[box(prefix+s) for s in ['left','right']]
  check(a[0]<b[0] and a[2]*a[3]>=b[2]*b[3],'eye perspective '+expr)
  for j,rect in enumerate([a,b]):
   u,v,r,t=rect;cx=u+r/2;cy=v+t/2
   check(x<cx<x+w and y+h*.41<cy<y+h,'face bounds '+expr)
   if expr=='open':
    tx,ty=c['face_landmarks'][['near','far'][j]]
    check(abs(cx-tx)<=2 and abs(cy-ty)<=6,'eye centre '+str(j))
  frame=render(id,expr);l,t,r,b=frame.getbbox()
  check(l>0 and t>0 and r<frame.width and b<frame.height,'clipped '+expr)
 if 'template' in c:
  for state in [*master['states'],'comparison']:
   check((root/'characters'/id/(state+'.png')).exists(),'missing '+state)
  template=c.get('hand_template',c['template'])
  check(template in list(scales)[:18],'select an original hand template')
  for side in ['left','right','grip']:
   key='hand_'+side
   expected=hand(template,'left' if side=='left' else 'right')
   actual=Image.open(root/'characters'/id/'parts'/(key+'.png')).convert('RGBA')
   check(actual.size==expected.size and actual.getchannel('A').tobytes()==expected.getchannel('A').tobytes(),key+' must match source alpha')
   if 'skin_sample' in c and side!='grip':
    head=Image.open(root/'characters'/id/'parts/head.png').convert('RGBA')
    check(actual.tobytes()==rounded(expected,head,c['skin_sample']).tobytes(),key+' incorrect skin palette or outline')
   if side=='grip':check(actual.tobytes()==Image.open(root/'characters'/id/'parts/hand_right.png').convert('RGBA').tobytes(),'grip must use the right hand')
  grip=c['parts']['hand_grip']
  w,h=c['parts']['hand_right']['size']
  check(grip==dict(bone='grip',size=[w,h],anchor=[w//2,h//2],rotation=0),'grip transform changed')
  if 'weapon' in c['parts']:
   fist=c['parts'].get('hand_grip')
   check(bool(fist),'supply hand_grip.png')
   if fist:
    weapon=c['parts']['weapon']
    check(weapon['bone']==fist['bone']=='grip','grip parent')
    check(weapon['anchor'][0]-fist['anchor'][0]>=master['held_pose']['minimum_exposed_handle_px'],'hidden pommel')
    for key in ['weapon','hand_grip']:
     a,b=c['parts'][key]['anchor']
     im=Image.open(root/'characters'/id/'parts'/(key+'.png'))
     check(im.getpixel((a*S,b*S))[3]>=128,key+' pivot outside art')
 check((root/'characters' /id/'assembled.png').exists(),'missing assembly')
if issues:raise SystemExit('\n'.join(issues))
print(len(chars),'rigs checked in three expressions')
