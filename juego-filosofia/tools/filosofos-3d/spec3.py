import sys; sys.path.insert(0,'/home/claude/fil3d'); from gen_looks import build, entry, E
M=lambda a,w=.48,h=.5,m=.45,**k: dict(age=a,weight=w,height=h,muscle=m,**k)
F=lambda a,w=.45,h=.5,m=.4,**k: dict(gender=0.0,age=a,weight=w,height=h,muscle=m,**k)
AS=('asian',1.0); AF=('african',1.0)
HIM=dict(robeStyle='himation'); COAT=dict(sleeves='long', collar=True, outfit='coat', robeStyle=None); SUIT=dict(sleeves='long', collar=True, outfit='suit', robeStyle=None)
GOWN=dict(sleeves='long', collar=True, robeStyle=None)
NOSE={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2}
NB=dict(beard=None, beardLen=0)
WIG=dict(hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.07, wigRolls=True)
FEM=dict(makeup=True, fem=True)
SHORTF=dict(hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035)
BUNF=dict(hairStyle='full', hairVol=0.014, bun=True, bunR=0.045)
tierra=dict(
 humboldt=dict(c='naturalista: levita, sin barba', macro=M(.55,.42), targets={}, **NB, hairStyle='full', curls=True, cravat=True, stockCol=0xe6e2d8, **COAT),
 leopold=dict(c='guardabosques: traje, pelo corto', macro=M(.55,.42,.55), targets={}, **NB, hairStyle='short', pantsCol=0x4a4430, **SUIT),
 carson=dict(c='bióloga: pelo corto castaño', macro=F(.55), targets={}, **NB, **SHORTF, **FEM, stockCol=0x6a5a48, **COAT),
 mendes=dict(c='seringueiro: bigote, pelo rizado', macro=M(.45,.5,.5,.55), targets={}, beard=0x1a1410, beardLen=0.08, beardStyle='mustache', hairStyle='full', curls=True, pantsCol=0x3a3a40, **SUIT),
 naess=dict(c='montañista: calvo, pelo blanco', macro=M(.8,.38), targets={}, **NB, hairStyle='fringe', pantsCol=0x3a3a40, **SUIT),
 caceres=dict(c='lenca: pelo largo negro', macro=F(.42,.45,.48,race=AS), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.12, **FEM, stockCol=0x3a3a3a, **COAT),
 lovelock=dict(c='pelo blanco, gafas', macro=M(.85,.4), targets={}, **NB, hairStyle='short', glasses='round', pantsCol=0x3a3a40, **SUIT),
)
numeros=dict(
 euclides=dict(c='geómetra: barba', macro=M(.65), targets=NOSE, beardLen=0.9, hairStyle='full', **HIM),
 fibonacci=dict(c='mercader: gorro, sin barba', macro=M(.5), targets={}, **NB, hairStyle='full', curls=True, bun=True, bunCol=0x7a2a2a, bunHair=False, bunUp=0.12, bunBack=-0.01, bunR=0.085, bunFlat=0.45, **GOWN),
 boole=dict(c='levita, patillas', macro=M(.45,.45), targets={}, beardLen=0.25, hairStyle='full', cravat=True, stockCol=0xe6e2d8, **COAT),
 ramanujan=dict(c='pelo negro corto, chaqueta', macro=M(.35,.55,.48,.4,race=AS), targets={}, **NB, hairStyle='short', cravat=True, pantsCol=0x2a2a30, **SUIT),
 noether=dict(c='matemática: moño, gafas', macro=F(.55,.55), targets={}, **NB, **BUNF, glasses='round', fem=True, stockCol=0x3a3a3a, **COAT),
 godel=dict(c='gafas redondas, traje', macro=M(.55,.35), targets={}, **NB, hairStyle='short', glasses='round', cravat=True, pantsCol=0x2a2a30, **SUIT),
 turing=dict(c='pelo oscuro, chaqueta', macro=M(.4,.42,.52,.5), targets={}, **NB, hairStyle='full', cravat=True, pantsCol=0x3a3a40, **SUIT),
)
belleza=dict(
 vitruvio=dict(c='arquitecto romano: sin barba', macro=M(.6), targets=NOSE, **NB, hairStyle='short', **HIM),
 hokusai=dict(c='pintor anciano: calvo, bata', macro=M(.88,.35,.45,.3,race=AS), targets={}, beardLen=0.3, beardStyle='chevron', hairStyle='fringe', **GOWN),
 beethoven=dict(c='pelo revuelto, levita', macro=M(.55,.5,.47,.5), targets={}, **NB, hairStyle='full', hairVol=0.024, curls=True, cravat=True, stockCol=0xe6e2d8, **COAT),
 tolstoi=dict(c='barba blanca larga, blusa campesina', macro=M(.85,.42), targets={'nose/nose-scale-horiz-incr': 0.4}, beardLen=1.3, hairStyle='full', **GOWN),
 kandinsky=dict(c='gafas, traje', macro=M(.6,.45), targets={}, beardLen=0.15, beardStyle='chevron', hairStyle='short', glasses='round', cravat=True, pantsCol=0x2a2a30, **SUIT),
 frida=dict(c='pintora: corona de flores, trenzas', macro=F(.4,.42,.45), targets={'eyebrows/eyebrows-trans-down': 0.2}, **NB, hairStyle='full', bun=True, bunR=0.05, hat='band', bandCol=0xc83a4a, bandUp=0.08, bandW=0.014, bandShell=True, earrings=True, **FEM, stockCol=0x2a6a5a, **COAT),
 schiller=dict(c='pelo largo rojizo, levita', macro=M(.4,.38,.55), targets={'nose/nose-scale-vert-incr': 0.4}, **NB, hairStyle='full', longHair=True, hairLen=0.08, cravat=True, stockCol=0xe6e2d8, **COAT),
)
pueblos=dict(
 torosentado=dict(c='lakota: trenzas largas, pluma', macro=M(.6,.55,.5,.55,race=AS), targets=NOSE, **NB, hairStyle='full', longHair=True, hairLen=0.14, hat='band', bandCol=0xd84a2a, bandUp=0.06, bandW=0.01, bandShell=True, **HIM),
 joseph=dict(c='nez percé: pelo largo', macro=M(.6,.5,.52,.5,race=AS), targets=NOSE, **NB, hairStyle='full', longHair=True, hairLen=0.14, **HIM),
 alcenegro=dict(c='lakota: pelo largo, anciano', macro=M(.8,.45,.5,.4,race=AS), targets=NOSE, **NB, hairStyle='full', longHair=True, hairLen=0.12, **HIM),
 tewhiti=dict(c='maorí: barba blanca', macro=M(.75,.5), targets={'nose/nose-scale-horiz-incr': 0.4}, beardLen=1.0, hairStyle='full', **HIM),
 liliuokalani=dict(c='reina: moño, vestido oscuro', macro=F(.65,.58), targets={'nose/nose-scale-horiz-incr': 0.3}, **NB, **BUNF, earrings=True, **FEM, stockCol=0x1a1a22, **COAT),
 unaipon=dict(c='inventor: bigote, traje', macro=M(.55,.42,.5,.45,race=AF), targets={}, beardLen=0.08, beardStyle='mustache', hairStyle='full', curls=True, cravat=True, pantsCol=0x2a2a30, **SUIT),
 pacificador=dict(c='haudenosaunee: pelo largo, banda', macro=M(.5,.48,.55,.55,race=AS), targets=NOSE, **NB, hairStyle='full', longHair=True, hairLen=0.12, hat='band', bandCol=0x8a5a2a, bandUp=0.06, bandW=0.01, bandShell=True, **HIM),
)
cuidado=dict(
 galeno=dict(c='médico griego: barba', macro=M(.6), targets=NOSE, beardLen=0.8, hairStyle='full', curls=True, **HIM),
 vesalio=dict(c='anatomista: barba corta', macro=M(.4,.45), targets={}, beardLen=0.5, hairStyle='short', **GOWN),
 semmelweis=dict(c='calvo, bigote, levita', macro=M(.45,.55), targets={}, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', cravat=True, stockCol=0xe6e2d8, **COAT),
 nightingale=dict(c='enfermera: cofia blanca', macro=F(.4), targets={}, **NB, hairStyle='full', hat='veil', veilCol=0xf2efe8, wimpleCol=0xf6f4ee, fem=True, **GOWN),
 pasteur=dict(c='barba, traje', macro=M(.6,.5), targets={}, beardLen=0.6, hairStyle='short', cravat=True, pantsCol=0x2a2a30, **SUIT),
 cajal=dict(c='barba, traje', macro=M(.7,.45), targets={}, beardLen=0.7, hairStyle='short', cravat=True, pantsCol=0x3a3a40, **SUIT),
 schweitzer=dict(c='bigote grande, pelo blanco', macro=M(.8,.45), targets={}, beardLen=0.1, beardStyle='mustache', hairStyle='full', hairVol=0.02, curls=True, pantsCol=0xd8d2c4, **SUIT),
)
falacias=dict(
 gorgias=dict(c='orador: barba', macro=M(.7), targets=NOSE, beardLen=0.9, hairStyle='full', curls=True, **HIM),
 trasimaco=dict(c='sofista: barba negra', macro=M(.5,.5,.52,.6), targets=NOSE, beardLen=0.7, hairStyle='full', **HIM),
 eutidemo=dict(c='sofista: barba corta', macro=M(.55), targets=NOSE, beardLen=0.5, hairStyle='short', curls=True, **HIM),
 pedrohispano=dict(c='clérigo: tonsura, capucha', macro=M(.6,.45), targets={}, **NB, hairStyle='fringe', hat='hood', hoodCol=0x6a2a2a, **GOWN),
 barnum=dict(c='empresario: pelo rizado, traje', macro=M(.6,.6), targets={}, **NB, hairStyle='full', curls=True, cravat=True, pantsCol=0x2a2a30, **SUIT),
 bernays=dict(c='publicista: bigote, traje', macro=M(.5,.42), targets={}, beardLen=0.08, beardStyle='mustache', hairStyle='short', cravat=True, pantsCol=0x2a2a30, **SUIT),
 stebbing=dict(c='lógica: pelo corto', macro=F(.6), targets={}, **NB, **SHORTF, **FEM, stockCol=0x3a3a3a, **COAT),
)
cosmos=dict(
 kepler=dict(c='astrónomo: barba en punta, gorguera', macro=M(.5,.42), targets={}, beardLen=0.5, beardStyle='chevron', hairStyle='short', ruff=True, **GOWN),
 cherschel=dict(c='astrónoma: cofia blanca', macro=F(.7,.4), targets={}, **NB, hairStyle='full', hat='veil', veilCol=0xf2efe8, wimpleCol=0xf6f4ee, fem=True, **GOWN),
 leavitt=dict(c='moño, vestido', macro=F(.45), targets={}, **NB, **BUNF, **FEM, stockCol=0x3a3a3a, **COAT),
 payne=dict(c='pelo corto, vestido', macro=F(.45), targets={}, **NB, **SHORTF, **FEM, stockCol=0x4a4a5a, **COAT),
 chandrasekhar=dict(c='traje, pelo negro', macro=M(.55,.42,.5,.4,race=AS), targets={}, **NB, hairStyle='short', cravat=True, pantsCol=0x2a2a30, **SUIT),
 rubin=dict(c='pelo corto, gafas', macro=F(.6), targets={}, **NB, **SHORTF, glasses='square', **FEM, stockCol=0x3a3a3a, **COAT),
 hawking=dict(c='gafas, traje', macro=M(.55,.3,.5,.25), targets={}, **NB, hairStyle='full', glasses='square', cravat=True, pantsCol=0x2a2a30, **SUIT),
)
biblia=dict(
 moises=dict(c='profeta: barba blanca larga', macro=M(.85), targets=NOSE, beardLen=1.3, hairStyle='full', longHair=True, hairLen=0.1, **HIM),
 david=dict(c='rey: corona dorada, barba', macro=M(.5,.5,.52,.6), targets={}, beardLen=0.6, hairStyle='full', curls=True, hat='band', bandUp=0.06, bandW=0.012, bandShell=True, bandCol=0xd8b048, **HIM),
 jesus=dict(c='pelo largo, barba', macro=M(.4,.42), targets={}, beardLen=0.6, hairStyle='full', longHair=True, hairLen=0.12, **HIM),
 mateo=dict(c='evangelista: barba', macro=M(.6), targets=NOSE, beardLen=0.8, hairStyle='full', **HIM),
 marcos=dict(c='evangelista: barba negra', macro=M(.45), targets=NOSE, beardLen=0.6, hairStyle='full', curls=True, **HIM),
 lucas=dict(c='médico evangelista: barba', macro=M(.55), targets={}, beardLen=0.6, hairStyle='short', **HIM),
 juan=dict(c='joven, pelo largo, sin barba', macro=M(.3,.42), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.1, **HIM),
 pablo=dict(c='calvo, barba oscura', macro=M(.6,.42), targets=NOSE, beardLen=0.9, hairStyle='fringe', **HIM),
)
psicologia=dict(
 wundt=dict(c='barba blanca, traje', macro=M(.8,.42), targets={}, beardLen=0.7, hairStyle='fringe', glasses='round', cravat=True, pantsCol=0x2a2a30, **SUIT),
 pavlov=dict(c='barba blanca', macro=M(.8,.45), targets={}, beardLen=0.8, hairStyle='short', cravat=True, pantsCol=0x3a3a40, **SUIT),
 horney=dict(c='psicoanalista: pelo recogido', macro=F(.55,.5), targets={}, **NB, **BUNF, **FEM, stockCol=0x3a3a3a, **COAT),
 skinner=dict(c='traje, pelo corto', macro=M(.6,.4,.55), targets={}, **NB, hairStyle='fringe', cravat=True, pantsCol=0x3a3a40, **SUIT),
 maslow=dict(c='bigote, traje', macro=M(.6,.45), targets={}, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', cravat=True, pantsCol=0x2a2a30, **SUIT),
 ainsworth=dict(c='psicóloga: pelo corto', macro=F(.55), targets={}, **NB, **SHORTF, glasses='square', **FEM, stockCol=0x4a5a6a, **COAT),
 jung=dict(c='gafas redondas, bigote, traje', macro=M(.7,.55,.55), targets={}, beardLen=0.08, beardStyle='mustache', hairStyle='short', glasses='round', cravat=True, pantsCol=0x3a3a40, **SUIT),
)
etica=dict(
 bentham=dict(c='pelo blanco largo, levita', macro=M(.8,.5), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.07, cravat=True, stockCol=0xe6e2d8, **COAT),
 anscombe=dict(c='pelo corto, sin maquillaje', macro=F(.55,.5), targets={}, **NB, **SHORTF, fem=True, stockCol=0x3a3a3a, **COAT),
 foot=dict(c='pelo corto gris', macro=F(.7), targets={}, **NB, **SHORTF, **FEM, stockCol=0x5a6a7a, **COAT),
 thomson=dict(c='pelo corto, gafas', macro=F(.65), targets={}, **NB, **SHORTF, glasses='square', **FEM, stockCol=0x6a4a5a, **COAT),
 noddings=dict(c='maestra: pelo corto canoso', macro=F(.75), targets={}, **NB, **SHORTF, glasses='round', **FEM, stockCol=0x8a6a5a, **COAT),
 levinas=dict(c='bigote, traje', macro=M(.7,.45), targets={}, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', glasses='square', cravat=True, pantsCol=0x2a2a30, **SUIT),
 rand=dict(c='melena corta oscura', macro=F(.55), targets={}, **NB, hairStyle='full', longHair=True, hairLen=0.05, **FEM, stockCol=0x1a1a1a, **COAT),
 jonas=dict(c='pelo blanco, traje', macro=M(.8,.45), targets={}, **NB, hairStyle='full', curls=True, cravat=True, pantsCol=0x3a3a40, **SUIT),
)
conceptos=dict(
 plotino=dict(c='filósofo: barba', macro=M(.65,.38), targets=NOSE, beardLen=0.9, hairStyle='full', **HIM),
 cavendish=dict(c='duquesa: rizos, vestido', macro=F(.45), targets={}, **NB, hairStyle='full', curls=True, longHair=True, hairLen=0.09, earrings=True, **FEM, stockCol=0xe0c8b0, **GOWN),
 elisabeth=dict(c='princesa: rizos, vestido', macro=F(.35), targets={}, **NB, hairStyle='full', curls=True, longHair=True, hairLen=0.08, necklace=False, **FEM, stockCol=0xe0c8b0, **GOWN),
 berkeley=dict(c='peluca blanca, levita', macro=M(.55,.45), targets={}, **NB, **WIG, cravat=True, stockCol=0xe6e2d8, **COAT),
 husserl=dict(c='barba blanca, gafas, traje', macro=M(.75,.42), targets={}, beardLen=0.7, hairStyle='fringe', glasses='round', cravat=True, pantsCol=0x2a2a30, **SUIT),
 popper=dict(c='calvo, traje', macro=M(.75,.4), targets={'ears/l-ear-scale-incr': 0.3, 'ears/r-ear-scale-incr': 0.3}, **NB, hairStyle='fringe', cravat=True, pantsCol=0x3a3a40, **SUIT),
 suarez=dict(c='jesuita: sotana negra', macro=M(.6,.4), targets=NOSE, **NB, hairStyle='short', **GOWN),
)
dam = E['vias']['sages'][[s['id'] for s in E['vias']['sages']].index('vias-damasceno')]
damasceno = entry('vias-damasceno', dam['look'], dict(macro=M(.7), targets=NOSE, beardLen=1.0, hairStyle=None, hat='hood', hoodCol=0x3a2a2a, **HIM), 'monje sirio: capucha, barba')
W=[('tierra',tierra,'Tierra'),('numeros',numeros,'Números'),('belleza',belleza,'Belleza'),('pueblos',pueblos,'Pueblos'),('cuidado',cuidado,'Cuidado'),('falacias',falacias,'Falacias'),('cosmos',cosmos,'Cosmos'),('biblia',biblia,'Biblia'),('psicologia',psicologia,'Psicología'),('etica',etica,'Ética'),('conceptos',conceptos,'Conceptos')]
open('/tmp/new_looks3.py','w').write(''.join(build(w,d,t) for w,d,t in W) + '    # ---- Las cinco vías\n' + damasceno)
