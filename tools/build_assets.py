import os,sys,json,glob
os.chdir('/downloads/mf2'); sys.path.insert(0,'/downloads/mf2')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import line as LN
from PIL import Image
import numpy as np
OUT='/downloads/fate-shards/assets'
FPS={'idle':8,'run':12,'attack':12,'hit':12,'death':9}
def bbox_union(frs):
    bs=[f.getbbox() for f in frs if f.getbbox()]
    return (min(b[0] for b in bs),min(b[1] for b in bs),max(b[2] for b in bs),max(b[3] for b in bs))
def pack(uid,an,out):
    # normalise each anim's frames to common canvas (centered horizontally, bottom aligned per original canvas size)
    names=[a for a in ('idle','run','attack','hit','death') if an.get(a)]
    fw=max(f.width for a in names for f in an[a]); fh=max(f.height for a in names for f in an[a])
    def cv(f):
        c=Image.new('RGBA',(fw,fh),(0,0,0,0)); c.paste(f,((fw-f.width)//2,fh-f.height),f); return c
    cs={a:[cv(f) for f in an[a]] for a in names}
    allf=[f for a in names for f in cs[a]]
    bb=bbox_union(allf); bb=(max(0,bb[0]-1),max(0,bb[1]-1),min(fw,bb[2]+1),min(fh,bb[3]+1))
    cw,ch=bb[2]-bb[0],bb[3]-bb[1]
    ib=bbox_union(cs['idle'])
    ax=(ib[0]+ib[2])/2-bb[0]; ay=ib[3]-bb[0+1]
    # facing heuristic: alpha centroid of attack frames vs idle anchor
    def cx(f):
        a=np.array(f)[:,:,3]; ys,xs=np.nonzero(a); return xs.mean() if len(xs) else ax
    d=np.mean([cx(f.crop(bb)) for f in cs.get('attack',cs['idle'])])-ax
    n=max(len(v) for v in cs.values())
    sheet=Image.new('RGBA',(cw*n,ch*len(names)),(0,0,0,0)); meta={'id':uid,'cw':cw,'ch':ch,'ax':round(ax,1),'ay':round(ay,1),'bodyH':ib[3]-ib[1],'bodyW':ib[2]-ib[0],'dx':round(float(d),1),'anims':{}}
    for r,a in enumerate(names):
        for i,f in enumerate(cs[a]): sheet.paste(f.crop(bb),(i*cw,r*ch))
        meta['anims'][a]={'row':r,'n':len(cs[a]),'fps':FPS[a],'loop':a in('idle','run')}
    sheet.save(out+f'/{uid}.png',optimize=True); return meta
def lmrun(d,sub,name='Run'):
    base=f'{LN.L}{d}/{sub}/'
    if d=='wizard-pack':  # 프레임 폭 231 고정 (자동 분할이 Idle을 9칸으로 잘못 나눠 빈 프레임이 섞였음)
        fs0={x.lower():x for x in os.listdir(base)}; p=fs0.get(name.lower()+'.png')
        if p:
            im=Image.open(base+p).convert('RGBA'); return [im.crop((i*231,0,(i+1)*231,im.height)) for i in range(im.width//231)]
    fs={x.lower():x for x in os.listdir(base)}
    for c in (name.lower(),'walk','move'):
        if c+'.png' in fs: return LN.strip(base+fs[c+'.png'])
    return []
RUN={'lm-mw3':('medieval-warrior-pack-3','Medieval Warrior Pack 3/Sprites'),'lm-hu2':('huntress-2','Huntress 2/Sprites/Character'),'lm-hu':('huntress','Huntress/Sprites'),'lm-wz':('wizard-pack','Wizard Pack'),'lm-fw':('fantasy-warrior','Fantasy Warrior/Sprites'),'lm-ew':('evil-wizard','Evil Wizard/Sprites'),'lm-hk':('hero-knight','Hero Knight/Sprites'),'lm-hk2':('hero-knight-2','Hero Knight 2/Sprites'),'lm-ew2':('evil-wizard-2','EVil Wizard 2/Sprites'),'lm-mh3':('martial-hero-3','Martial Hero 3/Sprite'),'lm-mh2':('martial-hero-2','Martial Hero 2/Sprites'),'lm-mw':('medieval-warrior-pack','1751690/Medieval Warrior Pack'),'lm-mw2':('medieval-warrior-pack-2','Medieval Warrior Pack 2/Sprites'),'lm-ew3':('evil-wizard-3','Evil Wizard 3/Sprites'),'lm-mh':('martial-hero','Martial Hero/Sprites'),'lm-kg':('medieval-king-pack','Medieval King Pack')}
meta=[]
for ko,en,pack_,an,uid in LN.U:
    an=dict(an)
    if uid=='lm-wz': an['idle']=lmrun('wizard-pack','Wizard Pack','Idle')
    if uid in RUN: an['run']=lmrun(*RUN[uid])
    elif uid.startswith('uf-'):
        p=f'uf/sheet_{uid[3:]}.png'; an['run']=LN.grid(p,48,48,1)
    elif uid=='ng-girl': an['run']=[Image.open(f).convert('RGBA') for f in sorted(glob.glob('x/ninja-girl-free-sprite/png/Run__*.png'))]
    elif uid=='ng-boy': an['run']=[Image.open(f).convert('RGBA') for f in sorted(glob.glob('x/ninja-adventure-free-sprite/png/Run__*.png'))]
    elif uid.startswith('vx-'):
        n={'vx-mf':'mage_frost','vx-dk':'dark_knight','vx-mage':'mage'}[uid]; an['run']=LN.strip(LN.V+f'{n}_side_walk.png')
    if uid.startswith('ng-'):
        an={k:[f.resize((max(1,round(f.width*0.12)),max(1,round(f.height*0.12))),Image.LANCZOS) for f in v] for k,v in an.items()}
    m=pack(uid,an,OUT+'/units'); m.update(ko=ko,en=en,pack=pack_); meta.append(m)
    print(uid,m['cw'],m['ch'],m['bodyH'],m['dx'],{k:v['n'] for k,v in m['anims'].items()})
json.dump(meta,open(OUT+'/units.json','w'),ensure_ascii=False,indent=0)
# enemies: voxel
em=[]
VD=LN.V
names=sorted({f.split('_side_')[0] for f in os.listdir(VD) if '_side_' in f})
for n in names:
    an={}
    for a,k in [('idle','idle'),('run','walk'),('attack','attack'),('hit','hurt'),('death','death')]:
        p=VD+f'{n}_side_{k}.png'
        if not os.path.exists(p) and a=='idle': p=VD+f'{n}_side_fly.png'
        if not os.path.exists(p) and a=='run': p=VD+f'{n}_side_fly.png'
        if os.path.exists(p): an[a]=LN.strip(p)
    if 'idle' not in an: print('skip',n); continue
    m=pack('e-'+n,an,OUT+'/enemies'); m['name']=n; em.append(m)
json.dump(em,open(OUT+'/enemies.json','w'),indent=0)
print(len(em),'enemies')
