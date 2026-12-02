# Builds tinted 9-slice frames from Kenney "Fantasy UI Borders" (CC0). Source: ../uipacks/fantasy-ui-borders
from PIL import Image, ImageChops
import os
SRC='/downloads/uipacks/fantasy-ui-borders/PNG/Default'
OUT='assets/ui'
def mk(name,n,fill,line):
    p=Image.open(f'{SRC}/Panel/panel-{n:03d}.png').convert('RGBA')
    b=Image.open(f'{SRC}/Border/panel-border-{n:03d}.png').convert('RGBA')
    pa=p.split()[3]; ba=b.split()[3]
    fa=ImageChops.subtract(pa,ba)
    im=Image.new('RGBA',p.size,(0,0,0,0))
    im.paste(Image.new('RGBA',p.size,fill),(0,0),fa)
    im.paste(Image.new('RGBA',p.size,line),(0,0),ba)
    im.save(f'{OUT}/{name}.png')
F=(16,22,34,255); L=(190,200,215,255)
mk('base',7,F,L)        # plain frame: panels, cards
mk('dbl',6,F,L)         # double frame: selected / current
mk('corner',1,F,L)      # corner studs: stage buttons, tabs
mk('orn',2,F,L)         # ornate: modals, title, boss
mk('hud',4,(8,10,18,255),L)
mk('dim',7,(10,14,22,255),(90,100,118,255))  # locked / dead
mk('btn',9,(34,46,70,255),(235,240,250,255))
mk('btnp',9,(70,90,130,255),(255,255,255,255))
mk('ready',3,(48,62,96,255),(255,255,255,255))
