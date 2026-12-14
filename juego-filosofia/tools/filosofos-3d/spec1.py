import sys; sys.path.insert(0,'/home/claude/fil3d'); from gen_looks import build
M=lambda a,w=.48,h=.5,m=.45,**k: dict(age=a,weight=w,height=h,muscle=m,**k)
F=lambda a,w=.45,h=.5,m=.4,**k: dict(gender=0.0,age=a,weight=w,height=h,muscle=m,**k)
AS=('asian',1.0)
HIM=dict(robeStyle='himation'); COAT=dict(sleeves='long', collar=True, outfit='coat', robeStyle=None); SUIT=dict(sleeves='long', collar=True, outfit='suit', robeStyle=None)
CAPN=dict(bun=True, bunCol=0x141416, bunHair=False, bunUp=0.15, bunBack=-0.02, bunR=0.05, bunFlat=0.85)
NOSE={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2}
islam=dict(
 alkindi=dict(c='filósofo de Bagdad: turbante, barba negra', macro=M(.65), targets=NOSE, beardLen=0.9, hairStyle=None, hat='turban', **HIM),
 rabia=dict(c='mística: capucha parda', macro=F(.62), targets={}, beard=None, beardLen=0, hairStyle=None, hat='hood', hoodCol=0x4a3a2a, fem=True, sleeves='long', robeStyle=None),
 aljuarismi=dict(c='matemático: turbante, barba negra', macro=M(.55), targets=NOSE, beardLen=0.8, hairStyle=None, hat='turban', **HIM),
 alfarabi=dict(c='el segundo maestro: gorro alto, barba gris', macro=M(.72,.42), targets=NOSE, beardLen=1.0, hairStyle='short', bun=True, bunCol=0x4a6a3a, bunHair=False, bunUp=0.15, bunBack=-0.015, bunR=0.06, bunFlat=1.0, **HIM),
 alhacen=dict(c='óptica: turbante, barba castaña', macro=M(.6), targets=NOSE, beardLen=0.8, hairStyle=None, hat='turban', **HIM),
 avicena=dict(c='médico: turbante, barba negra', macro=M(.58,.52), targets=NOSE, beardLen=0.9, hairStyle=None, hat='turban', **HIM),
)
poetas=dict(
 safo=dict(c='poeta de Lesbos: cinta dorada, pelo largo', macro=F(.5), targets={}, beard=None, beardLen=0, hairStyle='full', longHair=True, hairLen=0.2, fem=True, hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xd8b048, **HIM),
 libai=dict(c='poeta Tang: gorro negro, perilla', macro=M(.55,.45,.52,.45,race=AS), targets={}, beardLen=0.14, beardStyle='chevron', hairStyle='short', **CAPN, **HIM),
 rumi=dict(c='poeta sufí: turbante, barba negra', macro=M(.6), targets=NOSE, beardLen=0.9, hairStyle=None, hat='turban', **HIM),
 dickinson=dict(c='poeta: moño atrás, vestido', macro=F(.5,.38), targets={}, beard=None, beardLen=0, hairStyle='full', hairVol=0.012, bun=True, bunUp=0.08, bunBack=-0.085, bunR=0.04, makeup=True, fem=True, stockCol=0xe8d8c8, **COAT),
 tagore=dict(c='poeta: pelo y barba blancos largos', macro=M(.85,.42), targets={}, beardLen=1.4, hairStyle='full', longHair=True, hairLen=0.12, **HIM),
 mistral=dict(c='poeta chilena: pelo corto entrecano', macro=F(.7,.55), targets={'nose/nose-scale-vert-incr': 0.2}, beard=None, beardLen=0, hairStyle='short', makeup=True, fem=True, stockCol=0xc8a888, **COAT),
 neruda=dict(c='poeta chileno: gorra, traje', macro=M(.65,.62), targets={'nose/nose-scale-horiz-incr': 0.3}, beard=None, beardLen=0, hairStyle='short', bun=True, bunCol=0x3a3a3a, bunHair=False, bunUp=0.12, bunBack=0.0, bunR=0.085, bunFlat=0.4, pantsCol=0x3a3a40, **SUIT),
)
ciencia=dict(
 arquimedes=dict(c='calvo, barba blanca', macro=M(.75), targets={}, beardLen=1.0, hairStyle='fringe', **HIM),
 galileo=dict(c='barba gris, abrigo oscuro', macro=M(.75,.52), targets={}, beardLen=1.0, hairStyle='fringe', stockCol=0x2a2a2a, **COAT),
 newton=dict(c='peluca blanca larga, levita', macro=M(.6,.42), targets={'nose/nose-scale-vert-incr': 0.3}, beard=None, beardLen=0, hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.12, cravat=True, stockCol=0xe6e2d8, **COAT),
 darwin=dict(c='calvo, gran barba blanca', macro=M(.85,.5,.55), targets={'eyebrows/eyebrows-trans-down': 0.4}, beardLen=1.3, hairStyle='fringe', pantsCol=0x2a2a30, **SUIT),
 lovelace=dict(c='matemática: pelo largo oscuro, vestido', macro=F(.5,.4), targets={}, beard=None, beardLen=0, hairStyle='full', longHair=True, hairLen=0.12, makeup=True, fem=True, stockCol=0xe0c8b0, **COAT),
 curie=dict(c='física: moño, vestido negro', macro=F(.6,.4), targets={}, beard=None, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, fem=True, stockCol=0x2a2a2a, **COAT),
 einstein=dict(c='pelo blanco revuelto, bigote', macro=M(.75,.5), targets={}, beardLen=0.1, beardStyle='walrus', hairStyle='full', hairVol=0.026, curls=True, pantsCol=0x4a4a50, **SUIT),
)
japon=dict(
 murasaki=dict(c='escritora: pelo negro larguísimo', macro=F(.5,.4,.48,.4,race=AS), targets={}, beard=None, beardLen=0, hairStyle='full', longHair=True, hairLen=0.32, makeup=True, fem=True, **HIM),
 dogen=dict(c='monje zen: cabeza rapada', macro=M(.55,.4,.48,.42,race=AS), targets={}, beard=None, beardLen=0, hairStyle=None, **HIM),
 rikyu=dict(c='maestro del té: gorro negro', macro=M(.75,.48,.5,.42,race=AS), targets={}, beard=None, beardLen=0, hairStyle='short', bun=True, bunCol=0x1a1a1e, bunHair=False, bunUp=0.13, bunBack=-0.02, bunR=0.07, bunFlat=0.55, **HIM),
 basho=dict(c='poeta viajero: capucha', macro=M(.6,.38,.48,.42,race=AS), targets={}, beard=None, beardLen=0, hairStyle=None, hat='hood', hoodCol=0x5a6a5a, **HIM),
 nishida=dict(c='filósofo: gafas redondas, bigote', macro=M(.75,.4,.48,.42,race=AS), targets={}, beardLen=0.1, beardStyle='mustache', hairStyle='short', glasses='round', **HIM),
)
open('/tmp/new_looks.py','w').write(build('islam',islam,'Islam')+build('poetas',poetas,'Poetas')+build('ciencia',ciencia,'Ciencia')+build('japon',japon,'Japón'))
