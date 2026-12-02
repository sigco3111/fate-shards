# pixelfx(MIT, Patch/Hugo Duprez) 스프라이트시트를 게임용으로 압축 (프레임 최대 24, 픽셀 수 제한)
import json,os,math
from PIL import Image
SRC='/downloads/pfx/pixelfx/sheets'; OUT='assets/pfx'
IDS=['impacts/hit-spark','impacts/blunt-hit','impacts/crit-hit','impacts/bullet-impact','impacts/parry','impacts/impact-frame',
'melee/sword-slash','melee/double-slash','melee/spin-slash','melee/thrust','melee/claw-swipe','melee/heavy-cleave','melee/dagger-flurry','melee/spear-sweep','melee/uppercut','melee/scythe-reap','melee/hammer-smash',
'holy/heal','holy/heal-aoe','holy/divine-shield','holy/blessing','holy/sunburst','holy/holy-pillar','status/rage',
'fire/fire-tornado','explosions/small-explosion','nature/poison-cloud','arcane/magic-circle-cast','arcane/portal','arcane/blink-out','arcane/blink-in','lightning/zap-hit']
os.makedirs(OUT,exist_ok=True); meta={}
for i in IDS:
    im=Image.open(f'{SRC}/{i}.png').convert('RGBA'); j=json.load(open(f'{SRC}/{i}.json'))['meta']['pixelfx']
    fw,fh=j['frameSize']; n=j['frames']; cols=j['columns']; fps=j['fps']
    step=max(1,math.ceil(n/24)); idx=list(range(0,n,step)); 
    nc=min(8,len(idx)); nr=math.ceil(len(idx)/nc)
    sh=Image.new('RGBA',(nc*fw,nr*fh),(0,0,0,0))
    for k,f in enumerate(idx):
        sx,sy=(f%cols)*fw,(f//cols)*fh; sh.paste(im.crop((sx,sy,sx+fw,sy+fh)),((k%nc)*fw,(k//nc)*fh))
    n2=i.replace('/','-'); sh.save(f'{OUT}/{n2}.png',optimize=True)
    meta[n2]=dict(fps=fps/step,frames=len(idx),fw=fw,fh=fh,px=j['pivot'][0],py=j['pivot'][1],cols=nc)
json.dump(meta,open(f'{OUT}/pfx.json','w'))
open('js/pfxmeta.js','w').write('// build_pfx.py 생성. pixelfx(MIT) 시트 메타\nexport const PFX = '+json.dumps(meta)+';\n')
print(len(meta),sum(m['fw']*m['fh']*m['frames'] for m in meta.values())/1e6,'Mpx')
