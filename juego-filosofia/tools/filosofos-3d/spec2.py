import sys; sys.path.insert(0,'/home/claude/fil3d'); from gen_looks import build
M=lambda a,w=.48,h=.5,m=.45,**k: dict(age=a,weight=w,height=h,muscle=m,**k)
F=lambda a,w=.45,h=.5,m=.4,**k: dict(gender=0.0,age=a,weight=w,height=h,muscle=m,**k)
AS=('asian',1.0); AF=('african',1.0)
HIM=dict(robeStyle='himation'); COAT=dict(sleeves='long', collar=True, outfit='coat', robeStyle=None); SUIT=dict(sleeves='long', collar=True, outfit='suit', robeStyle=None)
GOWN=dict(sleeves='long', collar=True, robeStyle=None)
CAPN=dict(bun=True, bunCol=0x141416, bunHair=False, bunUp=0.15, bunBack=-0.02, bunR=0.05, bunFlat=0.85)
NOSE={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2}
NB=dict(beard=None, beardLen=0)
WIG=dict(hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.07, wigRolls=True)
vikingos=dict(
 volva=dict(c='vidente: capucha azul', macro=F(.75), targets={}, **NB, hairStyle=None, hat='hood', hoodCol=0x2a3a5a, fem=True, **HIM),
 egill=dict(c='poeta guerrero: barba castaña, cabeza grande', macro=M(.6,.6,.6,.75), targets={'head/head-scale-horiz-incr': 0.3}, beardLen=1.1, hairStyle='full', longHair=True, hairLen=0.1, **HIM),
 aud=dict(c='colona: capucha parda', macro=F(.72), targets={}, **NB, hairStyle=None, hat='hood', hoodCol=0x5a6a4a, fem=True, **HIM),
 thorgeir=dict(c='legislador: pelo y barba blancos', macro=M(.8), targets={}, beardLen=1.2, hairStyle='full', longHair=True, hairLen=0.1, **HIM),
 snorri=dict(c='cronista: barba castaña', macro=M(.6), targets={}, beardLen=0.9, hairStyle='full', longHair=True, hairLen=0.06, **HIM),
)
persia=dict(
 zaratustra=dict(c='profeta: turbante, barba negra', macro=M(.65), targets=NOSE, beardLen=1.1, hairStyle=None, hat='turban', **HIM),
 ciro=dict(c='rey: corona dorada, barba negra', macro=M(.55,.55,.55,.6), targets=NOSE, beardLen=1.0, hairStyle='full', curls=True, hat='band', bandUp=0.06, bandW=0.012, bandShell=True, bandCol=0xd8b048, **HIM),
 mani=dict(c='profeta: barba negra, pelo largo', macro=M(.55), targets=NOSE, beardLen=0.8, hairStyle='full', longHair=True, hairLen=0.1, **HIM),
 burzoe=dict(c='médico: turbante, barba', macro=M(.6), targets=NOSE, beardLen=0.8, hairStyle=None, hat='turban', **HIM),
 ferdousi=dict(c='poeta: turbante, barba blanca', macro=M(.82), targets=NOSE, beardLen=1.1, hairStyle=None, hat='turban', **HIM),
)
ateos=dict(
 ajita=dict(c='asceta: pelo largo, manto de pelo', macro=M(.65,.38), targets={}, beardLen=0.9, hairStyle='full', longHair=True, hairLen=0.16, **HIM),
 lucrecio=dict(c='poeta romano: sin barba', macro=M(.5), targets=NOSE, **NB, hairStyle='short', curls=True, **HIM),
 diderot=dict(c='enciclopedista: levita, pelo suelto', macro=M(.6,.52), targets={}, **NB, hairStyle='full', curls=True, cravat=True, stockCol=0xe6e2d8, **COAT),
 feuerbach=dict(c='barba larga, levita', macro=M(.6), targets={}, beard=0x3a2a1a, beardLen=1.1, hairStyle='full', pantsCol=0x2a2a30, **SUIT),
 ernestinerose=dict(c='activista: pelo largo oscuro', macro=F(.55), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.1, makeup=True, fem=True, stockCol=0xd8c0a8, **COAT),
 sagan=dict(c='astrónomo: traje', macro=M(.55,.45,.55), targets={'eyebrows/eyebrows-trans-down': 0.2}, **NB, hairStyle='full', cravat=True, pantsCol=0x4a4038, **SUIT),
 russell=dict(c='pelo blanco, traje', macro=M(.85,.35,.52), targets={'nose/nose-scale-vert-incr': 0.3}, **NB, hairStyle='full', cravat=True, pantsCol=0x3a3a40, **SUIT),
)
teistas=dict(
 anselmo=dict(c='monje: tonsura, hábito', macro=M(.7,.42), targets={}, **NB, hairStyle='fringe', hat='hood', hoodCol=0x3a3a3a, **GOWN),
 maimonides=dict(c='turbante, barba negra', macro=M(.62), targets=NOSE, beardLen=1.0, hairStyle=None, hat='turban', **HIM),
 algazali=dict(c='turbante, barba gris', macro=M(.7), targets=NOSE, beardLen=1.0, hairStyle=None, hat='turban', **HIM),
 teresa=dict(c='carmelita: velo negro, toca blanca', macro=F(.62,.5), targets={}, **NB, hairStyle=None, hat='veil', veilCol=0x1c1c22, wimpleCol=0xf6f4ee, fem=True, **GOWN),
 leibniz=dict(c='peluca negra larga, levita', macro=M(.62,.5), targets={'nose/nose-scale-vert-incr': 0.3}, **NB, **WIG, cravat=True, stockCol=0xe6e2d8, **COAT),
 weil=dict(c='filósofa: gafas redondas, pelo corto', macro=F(.5,.35), targets={}, **NB, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, glasses='round', fem=True, stockCol=0x4a4a4a, **COAT),
 pascal=dict(c='pelo largo, bigote fino', macro=M(.5,.38), targets={'nose/nose-scale-vert-incr': 0.3}, beardLen=0.08, beardStyle='mustache', hairStyle='full', longHair=True, hairLen=0.1, cravat=True, stockCol=0x2a2a2a, **COAT),
)
pensadoras=dict(
 chatelet=dict(c='física: moño empolvado', macro=F(.5), targets={}, **NB, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, makeup=True, fem=True, stockCol=0xe0c8b0, **COAT),
 wollstonecraft=dict(c='pelo largo castaño rojizo', macro=F(.5), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.12, makeup=True, fem=True, stockCol=0xe0c8b0, **COAT),
 gouges=dict(c='peluca blanca', macro=F(.55), targets={}, **NB, **WIG, makeup=True, fem=True, stockCol=0xe0c8b0, **COAT),
 truth=dict(c='turbante blanco, gafas', macro=F(.8,.45,.58,.45,race=AF), targets={}, **NB, hairStyle=None, hat='turban', glasses='round', fem=True, stockCol=0x3a3a3a, **COAT),
 tristan=dict(c='pelo largo negro', macro=F(.5), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.14, makeup=True, fem=True, stockCol=0xd8c0a8, **COAT),
 stein=dict(c='carmelita: velo negro', macro=F(.5), targets={}, **NB, hairStyle=None, hat='veil', veilCol=0x1c1c22, wimpleCol=0xf6f4ee, fem=True, **GOWN),
 zambrano=dict(c='pelo corto gris', macro=F(.75), targets={}, **NB, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, fem=True, stockCol=0xc8a888, **COAT),
)
justicia=dict(
 solon=dict(c='legislador: cinta, barba blanca', macro=M(.78), targets={}, beardLen=1.0, hairStyle='full', hat='band', bandCol=0x4a6e2a, **HIM),
 ciceron=dict(c='orador: sin barba, toga', macro=M(.65,.5), targets=NOSE, **NB, hairStyle='short', **HIM),
 lascasas=dict(c='fraile: tonsura, hábito', macro=M(.75,.42), targets=NOSE, **NB, hairStyle='fringe', **GOWN),
 montesquieu=dict(c='peluca blanca, levita', macro=M(.65,.45), targets={'nose/nose-hump-incr': 0.5}, **NB, **WIG, cravat=True, stockCol=0xe6e2d8, **COAT),
 gandhi=dict(c='calvo, gafas redondas, manto blanco', macro=M(.8,.3,.5,.35), targets={'ears/l-ear-scale-incr': 0.4, 'ears/r-ear-scale-incr': 0.4}, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', glasses='round', **HIM),
 king=dict(c='bigote, traje', macro=M(.5,.55,.55,.5,race=AF), targets={}, beard=0x1a1410, beardLen=0.08, beardStyle='mustache', hairStyle='short', cravat=True, pantsCol=0x2a2a30, **SUIT),
 rawls=dict(c='traje, pelo gris', macro=M(.7,.45,.55), targets={}, **NB, hairStyle='short', cravat=True, pantsCol=0x3a3a40, **SUIT),
)
misticos=dict(
 bodhidharma=dict(c='monje: calvo, barba negra, aros', macro=M(.7,.5,.5,.5), targets={'eyebrows/eyebrows-trans-down': 0.4}, beardLen=1.0, hairStyle=None, earrings=True, **HIM),
 huineng=dict(c='monje chan: rapado', macro=M(.5,.38,.48,.42,race=AS), targets={}, **NB, hairStyle=None, **HIM),
 milarepa=dict(c='yogui: pelo largo', macro=M(.6,.35,.5,.42,race=AS), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.18, **HIM),
 kabir=dict(c='poeta: turbante, barba blanca', macro=M(.75), targets={}, beardLen=1.0, hairStyle=None, hat='turban', **HIM),
 mirabai=dict(c='poeta: pelo largo, collar', macro=F(.5), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.24, makeup=True, fem=True, **HIM),
 ramana=dict(c='sabio: rapado, barba corta blanca', macro=M(.7,.35), targets={}, beard=0xe8e8e8, beardLen=0.4, hairStyle='fringe', **HIM),
 shankara=dict(c='monje joven: rapado', macro=M(.5,.38), targets={}, **NB, hairStyle=None, **HIM),
)
mente=dict(
 comenio=dict(c='gorro negro, barba blanca', macro=M(.75), targets={}, beardLen=1.1, hairStyle='full', **CAPN, stockCol=0x2a2a2a, **COAT),
 pestalozzi=dict(c='pelo revuelto gris', macro=M(.75,.4), targets={}, **NB, hairStyle='full', hairVol=0.022, curls=True, cravat=True, stockCol=0xe6e2d8, **COAT),
 montessori=dict(c='moño, vestido oscuro', macro=F(.65,.55), targets={}, **NB, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, makeup=True, fem=True, stockCol=0x3a3a3a, **COAT),
 freud=dict(c='barba gris, gafas redondas, traje', macro=M(.78,.45), targets={}, beardLen=0.5, hairStyle='short', glasses='round', cravat=True, pantsCol=0x3a3a40, **SUIT),
 piaget=dict(c='boina, gafas redondas, pelo blanco', macro=M(.8,.45), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.04, glasses='round', bun=True, bunCol=0x2a2a30, bunHair=False, bunUp=0.12, bunBack=-0.01, bunR=0.08, bunFlat=0.4, pantsCol=0x3a3a40, **SUIT),
 vygotsky=dict(c='traje, pelo oscuro', macro=M(.5,.4), targets={}, **NB, hairStyle='short', glasses='round', cravat=True, pantsCol=0x2a2a30, **SUIT),
 wjames=dict(c='barba, traje', macro=M(.65,.45), targets={}, beardLen=0.6, hairStyle='short', cravat=True, pantsCol=0x4a4038, **SUIT),
)
open('/tmp/new_looks2.py','w').write(''.join(build(w,d,t) for w,d,t in [('vikingos',vikingos,'Vikingos'),('persia',persia,'Persia'),('ateos',ateos,'Ateos'),('teistas',teistas,'Teístas'),('pensadoras',pensadoras,'Pensadoras'),('justicia',justicia,'Justicia'),('misticos',misticos,'Místicos'),('mente',mente,'Mente')]))
