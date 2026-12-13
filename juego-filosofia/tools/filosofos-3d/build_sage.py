# Etapa 2 (Blender como módulo de Python): arma un filósofo con esqueleto, túnica, barba y pelo,
# y lo exporta a GLB. Uso: python3 build_sage.py socrates out.glb
import sys, math, json
import numpy as np
import bpy, bmesh
from mathutils import Vector, Quaternion, Matrix
sys.path.insert(0, '/home/claude/fil3d')
import mhbase

LOOKS = {
    'socrates': dict(
        macro=dict(age=0.86, weight=0.78, height=0.25, muscle=0.5),
        targets={'nose/nose-point-up': 0.7, 'nose/nose-scale-vert-decr': 0.5, 'nose/nose-flaring-incr': 0.8,
                 'nose/nose-scale-horiz-incr': 0.5, 'nose/nose-volume-incr': 0.4, 'nose/nose-hump-decr': 0.6,
                 'forehead/forehead-scale-vert-incr': 0.4, 'head/head-round': 0.4, 'head/head-fat-incr': 0.2,
                 'eyebrows/eyebrows-trans-down': 0.3},
        skin=0xbf9070, hair=0xdedad2, beard=0xdedad2, robe=0xc4b8a0, robe2=0x6d6250,
        beardLen=1.0, hairStyle='fringe', robeStyle='himation'),
    # ---- Atenas: el resto del mundo de Sócrates (colores de túnica se tiñen en el juego)
    'protagoras': dict(   # sofista viajero, maduro y seguro de sí, barba oscura cuidada
        macro=dict(age=0.72, weight=0.55, height=0.55, muscle=0.5),
        targets={'nose/nose-hump-incr': 0.5, 'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-angle-up': 0.3, 'chin/chin-prominent-incr': 0.3},
        skin=0xc49372, hair=0x3a2a20, beard=0x3a2a20, robe=0x7b3f8c, robe2=0xd8b25a,
        beardLen=0.8, hairStyle='full', curls=True, robeStyle='himation'),
    'hipocrates': dict(   # médico mayor, calvo, barba corta y gris
        macro=dict(age=0.8, weight=0.5, height=0.45, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.4, 'nose/nose-point-down': 0.4, 'forehead/forehead-scale-vert-incr': 0.5, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0xd0a07a, hair=0xd8d8d8, beard=0xd0d0d0, robe=0xf0ebe0, robe2=0x3a6a8a,
        beardLen=0.35, hairStyle='fringe', robeStyle='himation'),
    'platon': dict(       # ancho de espaldas (su apodo), barba plena, pelo ondulado
        macro=dict(age=0.74, weight=0.6, height=0.58, muscle=0.72),
        targets={'nose/nose-scale-vert-incr': 0.3, 'forehead/forehead-scale-vert-incr': 0.15, 'head/head-square': 0.3, 'eyebrows/eyebrows-trans-down': 0.2},
        skin=0xc8a07e, hair=0x8c8378, beard=0x8c8378, robe=0xece6d8, robe2=0x4b5fa0,
        beardLen=0.95, hairStyle='full', curls=True, robeStyle='himation'),
    'aristoteles': dict(  # pelo corto, barba recortada, piernas delgadas según los antiguos
        macro=dict(age=0.66, weight=0.45, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.2, 'nose/nose-hump-incr': 0.3, 'chin/chin-prominent-incr': 0.2},
        skin=0xc49372, hair=0x5a4a3a, beard=0x5a4a3a, robe=0xf0ebe0, robe2=0x9c3d2e,
        beardLen=0.4, hairStyle='short', robeStyle='himation'),
    # ---- Presocráticos
    'tales': dict(        # el primero: anciano, pelo y barba blancos
        macro=dict(age=0.88, weight=0.45, height=0.45, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.3, 'nose/nose-point-down': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0xc99b78, hair=0xd8d4cc, beard=0xd8d4cc, robe=0xe8e0cf, robe2=0x3e6d8f,
        beardLen=1.05, hairStyle='full', robeStyle='himation'),
    'pitagoras': dict(    # maestro de una comunidad, turbante, barba larga castaña con canas
        macro=dict(age=0.75, weight=0.5, height=0.6, muscle=0.5),
        targets={'nose/nose-hump-incr': 0.6, 'nose/nose-scale-vert-incr': 0.4, 'eyebrows/eyebrows-trans-down': 0.2},
        skin=0xc49372, hair=0x7a6a5a, beard=0x7a6a5a, robe=0xf2efe6, robe2=0xb08a3c,
        beardLen=1.15, hairStyle=None, hat='turban', robeStyle='himation'),
    'teano': dict(        # matemática pitagórica: mujer, pelo largo oscuro
        macro=dict(gender=0.0, age=0.58, weight=0.45, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-horiz-decr': 0.3, 'eyebrows/eyebrows-angle-up': 0.2},
        skin=0xd8ad8a, hair=0x3a2418, beard=None, robe=0xf2ece0, robe2=0x3e6d8f, fem=True,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.2, robeStyle='himation'),
    'heraclito': dict(    # el oscuro: ceño, pelo y barba negros
        macro=dict(age=0.7, weight=0.42, height=0.55, muscle=0.5),
        targets={'eyebrows/eyebrows-trans-down': 0.6, 'eyebrows/eyebrows-angle-down': 0.5, 'nose/nose-hump-incr': 0.4, 'cheek/l-cheek-volume-decr': 0.5, 'cheek/r-cheek-volume-decr': 0.5},
        skin=0xb98563, hair=0x2b211b, beard=0x2b211b, robe=0x6b2f2a, robe2=0xd9a441,
        beardLen=0.9, hairStyle='full', curls=True, robeStyle='himation'),
    'democrito': dict(    # el que ríe: cara redonda, pelo y barba rubio canoso
        macro=dict(age=0.8, weight=0.62, height=0.45, muscle=0.45),
        targets={'cheek/l-cheek-volume-incr': 0.5, 'cheek/r-cheek-volume-incr': 0.5, 'head/head-round': 0.4, 'nose/nose-scale-horiz-incr': 0.3},
        skin=0xd0a07a, hair=0xb8b0a0, beard=0xb8b0a0, robe=0xd8c8a0, robe2=0x6a5a3a,
        beardLen=0.85, hairStyle='fringe', robeStyle='himation'),
    'parmenides': dict(   # anciano solemne con corona de laurel
        macro=dict(age=0.86, weight=0.5, height=0.55, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.4, 'forehead/forehead-scale-vert-incr': 0.3, 'head/head-oval': 0.4},
        skin=0xc8a07e, hair=0xe9e6df, beard=0xe9e6df, robe=0xf4f1ea, robe2=0x2c3e7a,
        beardLen=1.1, hairStyle='full', hat='band', robeStyle='himation'),
    # ---- Helenismo
    'diogenes': dict(     # el cínico: flaco, curtido, pelo y barba oscuros sin arreglar
        macro=dict(age=0.66, weight=0.32, height=0.5, muscle=0.55),
        targets={'nose/nose-hump-incr': 0.5, 'cheek/l-cheek-volume-decr': 0.6, 'cheek/r-cheek-volume-decr': 0.6, 'eyebrows/eyebrows-trans-down': 0.3},
        skin=0xa87a58, hair=0x3b3128, beard=0x3b3128, robe=0x7a6a50, robe2=0x4e4436,
        beardLen=1.1, hairStyle='full', curls=True, robeStyle='himation'),
    'epicuro': dict(      # jardín: rostro sereno, barba larga castaña
        macro=dict(age=0.7, weight=0.48, height=0.52, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-angle-up': 0.2, 'forehead/forehead-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0x6b5a48, beard=0x6b5a48, robe=0xe6dcc9, robe2=0x5a7d3a,
        beardLen=1.3, hairStyle='full', curls=True, robeStyle='himation'),
    'pirron': dict(       # escéptico: mayor, canoso, barba media
        macro=dict(age=0.82, weight=0.45, height=0.5, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.3, 'nose/nose-point-down': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0xbf9070, hair=0xb4b0a8, beard=0xb4b0a8, robe=0x8e9a66, robe2=0x3b4652,
        beardLen=0.8, hairStyle='short', robeStyle='himation'),
    'seneca': dict(       # romano: calvo, afeitado, mejillas marcadas
        macro=dict(age=0.76, weight=0.52, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.4, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-volume-decr': 0.3, 'cheek/r-cheek-volume-decr': 0.3, 'forehead/forehead-scale-vert-incr': 0.3},
        skin=0xd0a07a, hair=0x9a9a9a, beard=None, robe=0xf0ece0, robe2=0x8a2a2a,
        beardLen=0, hairStyle='fringe', robeStyle='himation'),
    'epicteto': dict(     # antiguo esclavo, cojo, con bastón: barba corta oscura
        macro=dict(age=0.72, weight=0.4, height=0.48, muscle=0.45),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.3, 'chin/chin-prominent-incr': 0.2},
        skin=0xb98563, hair=0x6a5a4a, beard=0x6a5a4a, robe=0xb8a888, robe2=0x5a4a3a,
        beardLen=0.6, hairStyle='short', robeStyle='himation'),
    'hipatia': dict(      # matemática de Alejandría: mujer, pelo largo oscuro
        macro=dict(gender=0.0, age=0.52, weight=0.42, height=0.55, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.2, 'eyebrows/eyebrows-angle-up': 0.2, 'chin/chin-prominent-incr': 0.1},
        skin=0xc89c7c, hair=0x2a1a12, beard=None, robe=0xf4ece2, robe2=0x2a5a8a, fem=True,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.24, robeStyle='himation'),
    'marcoaurelio': dict( # emperador: pelo rizado, barba plena, cinta verde de laurel
        macro=dict(age=0.66, weight=0.52, height=0.56, muscle=0.6),
        targets={'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.2, 'head/head-oval': 0.2},
        skin=0xc49372, hair=0x7a5c40, beard=0x7a5c40, robe=0x7d2020, robe2=0xd9b44a,
        beardLen=0.85, hairStyle='full', curls=True, hat='band', bandCol=0x4a6e2a, robeStyle='himation'),
    # ---- Edad Media
    'agustin': dict(      # obispo de Hipona: piel morena, barba oscura, mitra
        macro=dict(age=0.7, weight=0.48, height=0.52, muscle=0.45),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.2},
        skin=0x8f6446, hair=0x2a2420, beard=0x2a2420, robe=0x2c2a33, robe2=0xc9a227,
        beardLen=0.6, hairStyle='short', hat='mitre', robeStyle='himation'),
    'hildegarda': dict(   # abadesa: toca blanca y velo negro
        macro=dict(gender=0.0, age=0.72, weight=0.48, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.2, 'eyebrows/eyebrows-angle-up': 0.2},
        skin=0xe0b896, hair=0x6a5040, beard=None, robe=0xf2eee6, robe2=0x1c1c22, fem=True,
        beardLen=0, hairStyle=None, hat='veil', robeStyle='himation'),
    'averroes': dict(     # cordobés: turbante, barba negra
        macro=dict(age=0.7, weight=0.5, height=0.52, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.5, 'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.2},
        skin=0x9a6c4a, hair=0x2a2420, beard=0x3a302a, robe=0x1f5a5a, robe2=0xe7dcc0,
        beardLen=0.9, hairStyle=None, hat='turban', robeStyle='himation'),
    'dante': dict(        # perfil aguileño, sin barba, capucha roja
        macro=dict(age=0.6, weight=0.42, height=0.52, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.9, 'nose/nose-scale-vert-incr': 0.5, 'nose/nose-point-down': 0.4, 'chin/chin-prominent-incr': 0.6, 'cheek/l-cheek-volume-decr': 0.4, 'cheek/r-cheek-volume-decr': 0.4},
        skin=0xd8b08a, hair=0x2a1a12, beard=None, robe=0xb83a3a, robe2=0x6a1a1a, hoodCol=0xb83a3a,
        beardLen=0, hairStyle=None, hat='hood', robeStyle='himation'),
    'ockham': dict(       # franciscano: hábito pardo con capucha, afeitado
        macro=dict(age=0.55, weight=0.42, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0xc49372, hair=0x6b5240, beard=None, robe=0x6d5b45, robe2=0xd8cfb8, hoodCol=0x6d5b45,
        beardLen=0, hairStyle=None, hat='hood', robeStyle=None),
    'tomas': dict(        # dominico corpulento, tonsura, afeitado
        macro=dict(age=0.58, weight=0.85, height=0.55, muscle=0.4),
        targets={'cheek/l-cheek-volume-incr': 0.6, 'cheek/r-cheek-volume-incr': 0.6, 'head/head-round': 0.4, 'chin/chin-prominent-decr': 0.2},
        skin=0xd0a07a, hair=0x4a3a2a, beard=None, robe=0xf1ede4, robe2=0x1e1b22,
        beardLen=0, hairStyle='fringe', robeStyle='himation'),
    # ---- Renacimiento
    'pizan': dict(        # escritora: vestido azul de mangas largas y toca blanca
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.2, 'eyebrows/eyebrows-angle-up': 0.2},
        skin=0xe0b896, hair=0x8a6a40, beard=None, robe=0x2a4a8a, robe2=0xf2eee6, fem=True,
        beardLen=0, hairStyle=None, hat='veil', veilCol=0xf2efe8, wimpleCol=0xf6f4ee, sleeves='long', collar=True, robeStyle=None),
    'leonardo': dict(     # anciano de pelo y barba larguísimos y blancos
        macro=dict(age=0.92, weight=0.48, height=0.55, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.4, 'nose/nose-scale-vert-incr': 0.4, 'eyebrows/eyebrows-trans-down': 0.4, 'forehead/forehead-scale-vert-incr': 0.2},
        skin=0xd8b08a, hair=0xd8d4cc, beard=0xd0ccc4, robe=0x8a5a3a, robe2=0x4a2a1a,
        beardLen=1.6, hairStyle='full', curls=True, longHair=True, hairLen=0.2, sleeves='long', robeStyle='himation'),
    'pico': dict(         # joven de melena rubia, sin barba
        macro=dict(age=0.5, weight=0.4, height=0.55, muscle=0.5),
        targets={'nose/nose-scale-horiz-decr': 0.2, 'chin/chin-prominent-incr': 0.2, 'eyebrows/eyebrows-angle-up': 0.2},
        skin=0xe0b896, hair=0xc7a24a, beard=None, robe=0x8c1d2c, robe2=0xe0c84d,
        beardLen=0, hairStyle='full', curls=True, longHair=True, hairLen=0.14, sleeves='long', collar=True, robeStyle=None),
    'copernico': dict(    # astrónomo: melena oscura a los hombros, afeitado
        macro=dict(age=0.45, weight=0.45, height=0.52, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0xd8b08a, hair=0x4a2a1a, beard=None, robe=0x3a3a5a, robe2=0x1a1a2a,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.1, sleeves='long', collar=True, robeStyle=None),
    'maquiavelo': dict(   # flaco, pelo corto oscuro, afeitado, sonrisa leve
        macro=dict(age=0.55, weight=0.38, height=0.5, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.3, 'cheek/l-cheek-volume-decr': 0.6, 'cheek/r-cheek-volume-decr': 0.6, 'mouth/mouth-scale-horiz-incr': 0.2},
        skin=0xd2a684, hair=0x1e1a18, beard=None, robe=0x161418, robe2=0x8c1d2c,
        beardLen=0, hairStyle='short', sleeves='long', collar=True, robeStyle='himation'),
    'montaigne': dict(    # calvo, bigote y perilla, gola blanca, jubón y medias
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3, 'forehead/forehead-scale-vert-incr': 0.4, 'eyebrows/eyebrows-angle-up': 0.2},
        skin=0xd2a684, hair=0x5a4636, beard=0x5a4636, robe=0x2b2b3a, robe2=0xf2eee6,
        beardLen=0.12, beardStyle='chevron', hairStyle='fringe', ruff=True, sleeves='long', collar=True, outfit='coat', stockCol=0x2b2b3a, robeStyle=None),
    'bacon': dict(        # canciller: pelo corto, bigote y perilla, gola, medias oscuras
        macro=dict(age=0.62, weight=0.5, height=0.52, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-angle-down': 0.2, 'chin/chin-prominent-incr': 0.2},
        skin=0xd2a684, hair=0x6b5240, beard=0x6b5240, robe=0x1d2a20, robe2=0xf2eee6,
        beardLen=0.12, beardStyle='chevron', hairStyle='short', ruff=True, sleeves='long', collar=True, outfit='coat', stockCol=0x1d1d1d, robeStyle=None),
    # ---- Modernidad
    'hobbes': dict(       # anciano de melena blanca, bigote y perilla
        macro=dict(age=0.88, weight=0.45, height=0.55, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.4, 'nose/nose-hump-incr': 0.3, 'forehead/forehead-scale-vert-incr': 0.4},
        skin=0xd4aa88, hair=0xe8e6e0, beard=0xe0ded8, robe=0x2a2a2a, robe2=0xf0ece0,
        beardLen=0.12, beardStyle='chevron', hairStyle='full', longHair=True, hairLen=0.12, stockCol=0x222222, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'descartes': dict(    # melena oscura, bigote fino, todo de negro
        macro=dict(age=0.55, weight=0.42, height=0.5, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.4, 'nose/nose-scale-horiz-incr': 0.2, 'eyebrows/eyebrows-trans-down': 0.2, 'chin/chin-prominent-decr': 0.2},
        skin=0xd2a684, hair=0x2a2420, beard=0x2a2420, robe=0x1c1c22, robe2=0xf2eee6,
        beardLen=0.1, beardStyle='mustache', hairStyle='full', curls=True, longHair=True, hairLen=0.12, stockCol=0x1a1a1a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'spinoza': dict(      # joven, ojos oscuros, melena negra, bigote
        macro=dict(age=0.5, weight=0.4, height=0.48, muscle=0.42),
        targets={'nose/nose-hump-incr': 0.5, 'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.2},
        skin=0xc49372, hair=0x1e1a18, beard=0x1e1a18, robe=0x2a2a2e, robe2=0xe9e3d8,
        beardLen=0.1, beardStyle='mustache', hairStyle='full', curls=True, longHair=True, hairLen=0.13, stockCol=0x1a1a1a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'locke': dict(        # cara alargada, melena castaña canosa, afeitado
        macro=dict(age=0.72, weight=0.4, height=0.55, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.5, 'nose/nose-hump-incr': 0.3, 'head/head-oval': 0.5, 'cheek/l-cheek-volume-decr': 0.4, 'cheek/r-cheek-volume-decr': 0.4},
        skin=0xd2a684, hair=0x8a7a68, beard=None, robe=0x3a2e24, robe2=0xf2eee6,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.13, stockCol=0x2a2a2a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'hume': dict(         # corpulento, peluca blanca con rulos
        macro=dict(age=0.6, weight=0.8, height=0.52, muscle=0.4),
        targets={'cheek/l-cheek-volume-incr': 0.6, 'cheek/r-cheek-volume-incr': 0.6, 'head/head-round': 0.4, 'chin/chin-prominent-decr': 0.2},
        skin=0xd0a482, hair=0xe8e4dc, beard=None, robe=0x2f4a3a, robe2=0xf2eee6,
        beardLen=0, hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.07, wigRolls=True, stockCol=0xe8e4da, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'rousseau': dict(     # peluca clara, rostro fino, casaca marrón
        macro=dict(age=0.55, weight=0.42, height=0.5, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-angle-up': 0.3, 'chin/chin-prominent-incr': 0.2},
        skin=0xd4aa88, hair=0xd8d0c0, beard=None, robe=0x5a3a2a, robe2=0xd8cfa0,
        beardLen=0, hairStyle='full', hairVol=0.014, curls=True, longHair=True, hairLen=0.06, wigRolls=True, stockCol=0xe8e4da, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'kant': dict(         # bajito y delgado, peluca blanca
        macro=dict(age=0.82, weight=0.35, height=0.35, muscle=0.38),
        targets={'nose/nose-scale-vert-incr': 0.4, 'nose/nose-hump-incr': 0.3, 'forehead/forehead-scale-vert-incr': 0.4, 'cheek/l-cheek-volume-decr': 0.4, 'cheek/r-cheek-volume-decr': 0.4},
        skin=0xd2a888, hair=0xeeeae2, beard=None, robe=0x2a3a5a, robe2=0xf2eee6,
        beardLen=0, hairStyle='full', hairVol=0.014, curls=True, longHair=True, hairLen=0.06, wigRolls=True, stockCol=0xe8e4da, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    # ---- Siglo XIX
    'hegel': dict(        # profesor: entradas, pelo corto canoso, afeitado
        macro=dict(age=0.76, weight=0.5, height=0.5, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.2, 'cheek/l-cheek-volume-incr': 0.2, 'cheek/r-cheek-volume-incr': 0.2},
        skin=0xd2a888, hair=0x8c8478, beard=None, robe=0x2a2a38, robe2=0xe8e4d4,
        beardLen=0, hairStyle='short', stockCol=0x2a2a30, sleeves='long', collar=True, outfit='coat', cravat=True, robeStyle=None),
    'schopenhauer': dict( # calvo con mechones blancos a los lados
        macro=dict(age=0.88, weight=0.45, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'mouth/mouth-scale-horiz-incr': 0.3, 'eyebrows/eyebrows-angle-down': 0.3, 'cheek/l-cheek-volume-decr': 0.3, 'cheek/r-cheek-volume-decr': 0.3},
        skin=0xd8b090, hair=0xeeeae4, beard=None, robe=0x2a2a3a, robe2=0xf0ece0,
        beardLen=0, hairStyle='fringe', stockCol=0x2a2a30, sleeves='long', collar=True, outfit='coat', cravat=True, robeStyle=None),
    'kierkegaard': dict(  # joven delgado, pelo alto, afeitado
        macro=dict(age=0.5, weight=0.32, height=0.5, muscle=0.38),
        targets={'nose/nose-scale-vert-incr': 0.4, 'head/head-oval': 0.3, 'cheek/l-cheek-volume-decr': 0.5, 'cheek/r-cheek-volume-decr': 0.5},
        skin=0xe0b896, hair=0x6b4a2a, beard=None, robe=0x1c1c22, robe2=0x5a4a3a,
        beardLen=0, hairStyle='full', hairVol=0.014, stockCol=0x1c1c22, sleeves='long', collar=True, outfit='coat', cravat=True, robeStyle=None),
    'thoreau': dict(      # barba bajo el mentón, pelo castaño revuelto
        macro=dict(age=0.6, weight=0.42, height=0.5, muscle=0.5),
        targets={'nose/nose-hump-incr': 0.6, 'nose/nose-scale-vert-incr': 0.4, 'eyebrows/eyebrows-trans-down': 0.3},
        skin=0xc89c78, hair=0x4a3a2a, beard=0x4a3a2a, robe=0x5a6a3a, robe2=0x3a4a2a,
        beardLen=0.5, hairStyle='full', curls=True, stockCol=0x3a3a2a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'marx': dict(         # melena y barba enormes, canosas
        macro=dict(age=0.72, weight=0.6, height=0.5, muscle=0.5),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'eyebrows/eyebrows-trans-down': 0.3, 'head/head-round': 0.2},
        skin=0xd0a684, hair=0xcfc8c0, beard=0xbab4aa, brows=0x4a4440, robe=0x2a2620, robe2=0x8c1d2c,
        beardLen=1.3, hairStyle='full', hairVol=0.022, curls=True, stockCol=0x2a2620, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'mill': dict(         # calvo, frente alta, afeitado
        macro=dict(age=0.72, weight=0.4, height=0.55, muscle=0.4),
        targets={'forehead/forehead-scale-vert-incr': 0.6, 'nose/nose-scale-vert-incr': 0.4, 'cheek/l-cheek-volume-decr': 0.3, 'cheek/r-cheek-volume-decr': 0.3},
        skin=0xe0b896, hair=0x7a6a5a, beard=None, robe=0x2f3440, robe2=0xf2eee6,
        beardLen=0, hairStyle='fringe', stockCol=0x2a2a30, sleeves='long', collar=True, outfit='coat', cravat=True, robeStyle=None),
    'nietzsche': dict(    # bigotón de morsa, cejas pobladas, mirada intensa
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.5),
        targets={'eyebrows/eyebrows-trans-down': 0.6, 'eyebrows/eyebrows-angle-down': 0.3, 'forehead/forehead-scale-vert-incr': 0.3, 'nose/nose-scale-vert-incr': 0.3},
        skin=0xd2a684, hair=0x4a3a2a, beard=0x4a3a2a, brows=0x3a2a1e, robe=0x1a1a1e, robe2=0x5a2a2a,
        beardLen=0.1, beardStyle='walrus', hairStyle='full', stockCol=0x1a1a1e, sleeves='long', collar=True, outfit='coat', cravat=True, robeStyle=None),
    # ---- Siglo XX
    'wittgenstein': dict( # flaco, pelo ondulado, mirada intensa, sin corbata
        macro=dict(age=0.6, weight=0.35, height=0.52, muscle=0.45),
        targets={'eyebrows/eyebrows-trans-down': 0.4, 'nose/nose-scale-vert-incr': 0.3, 'cheek/l-cheek-volume-decr': 0.5, 'cheek/r-cheek-volume-decr': 0.5},
        skin=0xd8b090, hair=0x6b5240, beard=None, robe=0x3a4048, robe2=0xd8d4cc, pantsCol=0x6a6050,
        beardLen=0, hairStyle='full', curls=True, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'frankl': dict(       # calvo, gafas cuadradas
        macro=dict(age=0.8, weight=0.45, height=0.5, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.4, 'nose/nose-hump-incr': 0.3, 'forehead/forehead-scale-vert-incr': 0.4},
        skin=0xd8b090, hair=0xb8b4ae, beard=None, robe=0x4a4a4a, robe2=0x2a2a2a, pantsCol=0x3a3a3a,
        beardLen=0, hairStyle='fringe', glasses='square', sleeves='long', collar=True, outfit='suit', cravat=True, robeStyle=None),
    'sartre': dict(       # bajo, gafas redondas, pelo peinado hacia atrás
        macro=dict(age=0.66, weight=0.5, height=0.3, muscle=0.42),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'mouth/mouth-scale-horiz-incr': 0.2, 'cheek/l-cheek-volume-incr': 0.3, 'cheek/r-cheek-volume-incr': 0.3},
        skin=0xd8b090, hair=0x4a4030, beard=None, robe=0x2a2a30, robe2=0x6a6a72, pantsCol=0x2a2a30,
        beardLen=0, hairStyle='short', glasses='round', sleeves='long', collar=True, outfit='suit', cravat=True, robeStyle=None),
    'beauvoir': dict(     # moño, falda a la rodilla
        macro=dict(gender=0.0, age=0.55, weight=0.42, height=0.55, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.2, 'eyebrows/eyebrows-angle-up': 0.2, 'chin/chin-prominent-incr': 0.1},
        skin=0xe0b896, hair=0x4a2a1a, beard=None, robe=0x7a2a3a, robe2=0x2a2a30, fem=True, stockCol=0xc89c80,
        beardLen=0, hairStyle='full', hairVol=0.012, bun=True, makeup=True, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'camus': dict(        # pelo oscuro hacia atrás, gabardina
        macro=dict(age=0.5, weight=0.45, height=0.55, muscle=0.5),
        targets={'nose/nose-scale-vert-incr': 0.2, 'chin/chin-prominent-incr': 0.2, 'eyebrows/eyebrows-trans-down': 0.2},
        skin=0xc89c78, hair=0x2a2420, beard=None, robe=0x6a5a40, robe2=0x2a2a30, pantsCol=0x3a3a40,
        beardLen=0, hairStyle='short', sleeves='long', collar=True, outfit='suit', cravat=True, robeStyle=None),
    'arendt': dict(       # pelo corto oscuro, traje
        macro=dict(gender=0.0, age=0.62, weight=0.48, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.3, 'eyebrows/eyebrows-angle-down': 0.2},
        skin=0xe0b896, hair=0x3a2a20, beard=None, robe=0x2a3a5a, robe2=0xe8e4d4, fem=True, stockCol=0xc89c80,
        beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'heidegger': dict(    # bigote corto, pelo corto oscuro
        macro=dict(age=0.68, weight=0.48, height=0.45, muscle=0.5),
        targets={'eyebrows/eyebrows-trans-down': 0.3, 'nose/nose-scale-vert-incr': 0.3, 'forehead/forehead-scale-vert-incr': 0.2},
        skin=0xd2a888, hair=0x2a2420, beard=0x2a2420, robe=0x3a3a2a, robe2=0x6a6a5a, pantsCol=0x3a3a2a,
        beardLen=0.1, beardStyle='mustache', hairStyle='short', sleeves='long', collar=True, outfit='suit', cravat=True, robeStyle=None),
    # ---- América Latina
    'nezahualcoyotl': dict( # poeta rey de Texcoco: cinta en la frente, manto azul
        macro=dict(age=0.62, weight=0.48, height=0.52, muscle=0.55),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0x9a6a46, hair=0x1a1410, beard=None, robe=0xe8dcb8, robe2=0x1f8a6a,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.07, hat='band', bandCol=0x1f8a6a, bandUp=0.06, bandW=0.0075, bandShell=True, robeStyle='himation'),
    'sorjuana': dict(     # monja jerónima: hábito blanco, velo negro, escudo en el pecho
        macro=dict(gender=0.0, age=0.5, weight=0.42, height=0.52, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.2, 'eyebrows/eyebrows-angle-up': 0.2},
        skin=0xe0b896, hair=0x1a1a1e, beard=None, robe=0xf2eee6, robe2=0x1c1c22, fem=True,
        beardLen=0, hairStyle=None, hat='veil', veilCol=0x1c1c22, wimpleCol=0xf6f4ee, badge=True, sleeves='long', collar=True, robeStyle=None),
    'marti': dict(        # bigote grande, frente amplia, traje negro y corbatín
        macro=dict(age=0.55, weight=0.4, height=0.48, muscle=0.42),
        targets={'forehead/forehead-scale-vert-incr': 0.5, 'eyebrows/eyebrows-trans-down': 0.2, 'cheek/l-cheek-volume-decr': 0.4, 'cheek/r-cheek-volume-decr': 0.4},
        skin=0xe0b896, hair=0x2a2018, beard=0x2a2018, robe=0x1a1a22, robe2=0xf2eee6, pantsCol=0x1a1a22,
        beardLen=0.1, beardStyle='mustache', hairStyle='short', cravat=True, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'paz': dict(          # poeta mexicano: pelo blanco ondulado, sin barba
        macro=dict(age=0.8, weight=0.5, height=0.5, muscle=0.42),
        targets={'nose/nose-scale-vert-incr': 0.3, 'mouth/mouth-scale-horiz-incr': 0.2, 'eyebrows/eyebrows-trans-down': 0.3},
        skin=0xd8b08a, hair=0xd8d4cc, beard=None, robe=0x3a4a5a, robe2=0x1a2a3a, pantsCol=0x3a3a40,
        beardLen=0, hairStyle='full', curls=True, cravat=True, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'castellanos': dict(  # escritora: pelo corto oscuro, gafas
        macro=dict(gender=0.0, age=0.55, weight=0.48, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-horiz-incr': 0.2, 'cheek/l-cheek-volume-incr': 0.2, 'cheek/r-cheek-volume-incr': 0.2},
        skin=0xd2a684, hair=0x1a1410, beard=None, robe=0x5a2a4a, robe2=0xd8d0b8, fem=True, stockCol=0xb88c70,
        beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, glasses='square',
        sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'freire': dict(       # pedagogo: calvo, barba blanca, gafas
        macro=dict(age=0.82, weight=0.45, height=0.48, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.3, 'forehead/forehead-scale-vert-incr': 0.3},
        skin=0xc49a72, hair=0xd8d4cc, beard=0xd8d4cc, robe=0xe8dcc4, robe2=0x5a8a3a, pantsCol=0x5a5048,
        beardLen=1.0, hairStyle='fringe', glasses='square', sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Mexicas
    'tochihuitzin': dict( # poeta: manto blanco y rojo
        macro=dict(age=0.55, weight=0.45, height=0.5, muscle=0.5),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0x9a6a46, hair=0x1a1410, beard=None, robe=0xf2e8c8, robe2=0xa83a2a,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.06, robeStyle='himation'),
    'macuilxochitzin': dict( # poeta: pelo largo negro
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.48, muscle=0.4),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0x9a6a46, hair=0x1a1410, beard=None, robe=0xf4ecd8, robe2=0xc8492a, fem=True,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.24, robeStyle='himation'),
    'tecayehuatzin': dict( # señor de Huexotzinco: manto verde
        macro=dict(age=0.6, weight=0.5, height=0.52, muscle=0.52),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0x9a6a46, hair=0x1a1410, beard=None, robe=0xe8dcb8, robe2=0x6a3a8a,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.06, hat='band', bandCol=0x2a7a4a, bandUp=0.06, bandW=0.0075, bandShell=True, robeStyle='himation'),
    'tlacaelel': dict(    # consejero: manto negro con borde dorado
        macro=dict(age=0.72, weight=0.5, height=0.55, muscle=0.55),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0x9a6a46, hair=0x1a1410, beard=None, robe=0x1a1a1e, robe2=0xd8b048,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.06, robeStyle='himation'),
    # ---- Incas
    'incaroca': dict(     # inca: llautu rojo, orejeras de oro, unku dorado
        macro=dict(age=0.6, weight=0.5, height=0.48, muscle=0.55),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0x9a6a46, hair=0x1a1410, beard=None, robe=0xd8b048, robe2=0xc8492a,
        beardLen=0, hairStyle='short', hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xb82a22, earrings=True, earR=0.016, robeStyle='himation'),
    'garcilaso': dict(    # cronista mestizo: traje español, barba en punta
        macro=dict(age=0.6, weight=0.45, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0xc49a72, hair=0x2a2018, beard=0x2a2018, robe=0x1a1a22, robe2=0xf2eee6, stockCol=0x1a1a1e,
        beardLen=0.12, beardStyle='chevron', hairStyle='short', ruff=True, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'guamanpoma': dict(   # cronista anciano: pelo blanco, manto pardo
        macro=dict(age=0.85, weight=0.42, height=0.45, muscle=0.4),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0x8f6446, hair=0xd8d4cc, beard=None, robe=0x6a4a2a, robe2=0xd8b048,
        beardLen=0, hairStyle='short', robeStyle='himation'),
    'pachacutec': dict(   # gran inca: llautu rojo, orejeras grandes, unku dorado
        macro=dict(age=0.66, weight=0.55, height=0.52, muscle=0.6),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0x9a6a46, hair=0x1a1410, beard=None, robe=0xd8a020, robe2=0xc8492a,
        beardLen=0, hairStyle='short', hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xb82a22, earrings=True, earR=0.019, robeStyle='himation'),
    # ---- Mapuche
    'machi': dict(        # machi: trarilonko y trapelakucha de plata, chamal negro
        macro=dict(gender=0.0, age=0.65, weight=0.5, height=0.45, muscle=0.4),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0xb98863, hair=0x1a1410, beard=None, robe=0x1a1a2a, robe2=0x2a5aa8, fem=True,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.2, hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xd0d4d8,
        necklace=True, badge=True, badgeDown=0.1, badgeR=0.03, badgeCol=0xd0d4d8, robeStyle='himation'),
    'kimche': dict(       # sabio anciano: pelo blanco, trarilonko, manta
        macro=dict(age=0.85, weight=0.45, height=0.45, muscle=0.42),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0xb98863, hair=0xd8d4cc, beard=None, robe=0x3a2a20, robe2=0xc8492a,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.06, hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xc8492a, robeStyle='himation'),
    'janequeo': dict(     # guerrera: pelo largo, manta azul
        macro=dict(gender=0.0, age=0.5, weight=0.42, height=0.5, muscle=0.5),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0xb98863, hair=0x1a1410, beard=None, robe=0x3a2a2a, robe2=0x2a5aa8, fem=True,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.22, hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0x2a5aa8, robeStyle='himation'),
    'lautaro': dict(      # toqui joven: trarilonko rojo, manta roja
        macro=dict(age=0.5, weight=0.42, height=0.55, muscle=0.65),
        targets={'nose/nose-scale-horiz-incr': 0.3, 'nose/nose-hump-incr': 0.3, 'cheek/l-cheek-bones-incr': 0.4, 'cheek/r-cheek-bones-incr': 0.4},
        skin=0xb98863, hair=0x1a1410, beard=None, robe=0x2a2a2a, robe2=0xc8492a,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.08, hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xc8492a, robeStyle='himation'),
    # ---- China
    'laozi': dict(        # anciano calvo, barba y cejas blancas larguísimas
        macro=dict(age=0.92, weight=0.42, height=0.48, muscle=0.38, race=('asian', 1.0)),
        targets={'forehead/forehead-scale-vert-incr': 0.5},
        skin=0xd2a684, hair=0xeeeae2, beard=0xeeeae2, brows=0xeeeae2, robe=0xe8e2dc, robe2=0x3a5a4a,
        beardLen=1.3, hairStyle='fringe', robeStyle='himation'),
    'mozi': dict(         # artesano: gorro negro, barba negra, ropa parda
        macro=dict(age=0.6, weight=0.4, height=0.5, muscle=0.5, race=('asian', 1.0)),
        targets={},
        skin=0xe0c090, hair=0x1a1a1a, beard=0x1a1a1a, robe=0x6a5a4a, robe2=0x3a3a2a,
        beardLen=0.12, beardStyle='chevron', hairStyle='short', bun=True, bunCol=0x141416, bunHair=False, bunUp=0.15, bunBack=-0.02, bunR=0.05, bunFlat=0.85, robeStyle='himation'),
    'mencio': dict(       # sabio confuciano: gorro negro, túnica roja
        macro=dict(age=0.68, weight=0.48, height=0.5, muscle=0.45, race=('asian', 1.0)),
        targets={},
        skin=0xe0c090, hair=0x2a2a2a, beard=0x4a4a4a, robe=0x8a3a2a, robe2=0x4a1a1a,
        beardLen=0.14, beardStyle='chevron', hairStyle='short', bun=True, bunCol=0x141416, bunHair=False, bunUp=0.15, bunBack=-0.02, bunR=0.05, bunFlat=0.85, robeStyle='himation'),
    'banzhao': dict(      # historiadora: moño negro, túnica roja y dorada
        macro=dict(gender=0.0, age=0.55, weight=0.42, height=0.48, muscle=0.4, race=('asian', 1.0)),
        targets={},
        skin=0xe8c8a0, hair=0x1a1410, beard=None, robe=0xc8495a, robe2=0xd8b048, fem=True,
        beardLen=0, hairStyle='full', hairVol=0.012, bun=True, bunR=0.045, makeup=True, sleeves='long', robeStyle='himation'),
    'zhuangzi': dict(     # soñador: pelo suelto, barba, túnica clara
        macro=dict(age=0.6, weight=0.4, height=0.5, muscle=0.42, race=('asian', 1.0)),
        targets={},
        skin=0xd2a684, hair=0x2a2018, beard=0x2a2018, robe=0xd8c0b8, robe2=0x6a8a4a,
        beardLen=0.14, beardStyle='chevron', hairStyle='full', longHair=True, hairLen=0.12, robeStyle='himation'),
    'confucio': dict(     # maestro: moño alto, barba gris larga, túnica azul y oro
        macro=dict(age=0.8, weight=0.52, height=0.52, muscle=0.42, race=('asian', 1.0)),
        targets={'forehead/forehead-scale-vert-incr': 0.3},
        skin=0xd2a684, hair=0x9a948c, beard=0x9a948c, robe=0x2a3a5a, robe2=0xd8b048,
        beardLen=1.3, hairStyle='full', bun=True, bunR=0.045, bunUp=0.15, bunBack=-0.01, sleeves='long', robeStyle='himation'),
    # ---- India
    'gargi': dict(        # filósofa védica: pelo largo, sari naranja
        macro=dict(gender=0.0, age=0.55, weight=0.42, height=0.48, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.2},
        skin=0xa87650, hair=0x1a1410, beard=None, robe=0xf0a040, robe2=0xc8495a, fem=True,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.24, makeup=True, robeStyle='himation'),
    'mahavira': dict(     # asceta jainista: pelo rizado, túnica blanca
        macro=dict(age=0.55, weight=0.38, height=0.52, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.2},
        skin=0xa87650, hair=0x1a1410, beard=None, robe=0xf4f0e8, robe2=0xf0a040,
        beardLen=0, hairStyle='full', curls=True, robeStyle='himation'),
    'nagarjuna': dict(    # monje budista: cabeza rapada, hábito granate
        macro=dict(age=0.6, weight=0.4, height=0.5, muscle=0.42),
        targets={},
        skin=0xa87650, hair=0x1a1410, beard=None, robe=0xb04a2a, robe2=0xf0a040,
        beardLen=0, hairStyle=None, robeStyle='himation'),
    'aryabhata': dict(    # astrónomo: barba negra, túnica dorada
        macro=dict(age=0.6, weight=0.45, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3},
        skin=0xa0704a, hair=0x1a1410, beard=0x1a1410, robe=0xe8a040, robe2=0xb86a2a,
        beardLen=0.6, hairStyle='full', robeStyle='himation'),
    'buda': dict(         # el Buda: moño en lo alto, hábito naranja
        macro=dict(age=0.5, weight=0.45, height=0.52, muscle=0.42),
        targets={'ears/l-ear-scale-vert-incr': 0.6, 'ears/r-ear-scale-vert-incr': 0.6},
        skin=0xc49a72, hair=0x1a1410, beard=None, robe=0xf0a040, robe2=0xc86a1a,
        beardLen=0, hairStyle='short', curls=True, bun=True, bunR=0.042, bunUp=0.15, bunBack=-0.01, robeStyle='himation'),
    # ---- África
    'ptahhotep': dict(    # visir egipcio: peluca negra recta, lino blanco, collar de oro
        macro=dict(age=0.75, weight=0.45, height=0.5, muscle=0.42),
        targets={},
        skin=0x8f6446, hair=0x141210, beard=None, robe=0xf4f0e2, robe2=0xd8b048,
        beardLen=0, hairStyle='full', hairVol=0.016, longHair=True, hairLen=0.06, robeStyle='himation'),
    'ibnjaldun': dict(    # historiador tunecino: turbante, barba gris
        macro=dict(age=0.7, weight=0.5, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3},
        skin=0xa0704a, hair=0x3a3a3a, beard=0x5a5a5a, robe=0xe8dcd0, robe2=0x3a5a5a,
        beardLen=0.8, hairStyle=None, hat='turban', robeStyle='himation'),
    'zerayacob': dict(    # filósofo etíope: barba negra, túnica blanca
        macro=dict(age=0.6, weight=0.42, height=0.52, muscle=0.45, race=('african', 1.0)),
        targets={},
        skin=0x6a4a32, hair=0x1a1410, beard=0x1a1410, robe=0xf2eee6, robe2=0x2a6a4a,
        beardLen=0.5, hairStyle='short', curls=True, robeStyle='himation'),
    'mandela': dict(      # Madiba: pelo blanco corto, camisa dorada
        macro=dict(age=0.85, weight=0.45, height=0.6, muscle=0.45, race=('african', 1.0)),
        targets={'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3},
        skin=0x5a3a20, hair=0xd8d4cc, beard=None, robe=0xd8a040, robe2=0x8a5a1a, pantsCol=0x2a2a30,
        beardLen=0, hairStyle='short', curls=True, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'maathai': dict(      # activista: pelo corto, kanga naranja y verde
        macro=dict(gender=0.0, age=0.6, weight=0.5, height=0.5, muscle=0.42, race=('african', 1.0)),
        targets={},
        skin=0x5a3a28, hair=0x1a1410, beard=None, robe=0xf0a040, robe2=0x2a6a3a, fem=True,
        beardLen=0, hairStyle='short', curls=True, makeup=True, robeStyle='himation'),
    'tutu': dict(         # arzobispo: sotana morada, pelo blanco, cruz
        macro=dict(age=0.82, weight=0.45, height=0.42, muscle=0.4, race=('african', 1.0)),
        targets={},
        skin=0x4a3022, hair=0xd8d4cc, beard=None, robe=0x7a2a6a, robe2=0xf2eee6,
        beardLen=0, hairStyle='short', curls=True, badge=True, badgeDown=0.11, badgeR=0.022, badgeCol=0xd0d4d8,
        sleeves='long', collar=True, robeStyle=None),
    # ---- Sumer
    'enheduanna': dict(   # sacerdotisa: pelo largo, cinta de oro, túnica blanca
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.3},
        skin=0xb88a5f, hair=0x1a1410, beard=None, robe=0xf4eee2, robe2=0x2a4a8a, fem=True,
        beardLen=0, hairStyle='full', longHair=True, hairLen=0.22, hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xd8b048, robeStyle='himation'),
    'shuruppak': dict(    # anciano sabio: barba blanca
        macro=dict(age=0.9, weight=0.45, height=0.48, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.3},
        skin=0xb88a5f, hair=0xd8d4cc, beard=0xd8d4cc, robe=0xe8dcc4, robe2=0x8a5a2a,
        beardLen=1.0, hairStyle='fringe', robeStyle='himation'),
    'hammurabi': dict(    # rey legislador: gorro redondo, barba negra larga
        macro=dict(age=0.65, weight=0.55, height=0.52, muscle=0.55),
        targets={'nose/nose-hump-incr': 0.4, 'nose/nose-scale-vert-incr': 0.3},
        skin=0xb88a5f, hair=0x1a1410, beard=0x1a1410, robe=0xd8c4a8, robe2=0x6a2a2a,
        beardLen=1.3, hairStyle='short', bun=True, bunCol=0xd8c4a8, bunHair=False, bunUp=0.115, bunBack=0.01, bunR=0.088, bunFlat=0.55, robeStyle='himation'),
    'gilgamesh': dict(    # rey héroe: rizos y barba larga, musculoso
        macro=dict(age=0.5, weight=0.55, height=0.62, muscle=0.85),
        targets={'nose/nose-hump-incr': 0.3},
        skin=0xa87650, hair=0x1a1410, beard=0x1a1410, robe=0xc8a050, robe2=0x2a2a6a,
        beardLen=1.4, hairStyle='full', curls=True, longHair=True, hairLen=0.1, robeStyle='himation'),
    # ---- Islam
    'alkindi': dict(  # filósofo de Bagdad: turbante, barba negra
        macro=dict(age=0.65, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xb8875f, hair=0x1a1410, beard=0x1a1410, robe=0xf4efe2, robe2=0x2a3a5a, beardLen=0.9, hairStyle=None, hat='turban', robeStyle='himation'),
    'rabia': dict(  # mística: capucha parda
        macro=dict(gender=0.0, age=0.62, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xb8875f, hair=0x1a1410, beard=None, robe=0x4a3a2a, robe2=0x2a2a2a, beardLen=0, hairStyle=None, hat='hood', hoodCol=0x4a3a2a, fem=True, sleeves='long', robeStyle=None),
    'aljuarismi': dict(  # matemático: turbante, barba negra
        macro=dict(age=0.55, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0x1a1410, beard=0x1a1410, robe=0x2a6a5a, robe2=0x1a3a3a, beardLen=0.8, hairStyle=None, hat='turban', robeStyle='himation'),
    'alfarabi': dict(  # el segundo maestro: gorro alto, barba gris
        macro=dict(age=0.72, weight=0.42, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xb8875f, hair=0xb8b0a8, beard=0xb8b0a8, robe=0xe8dcc4, robe2=0x4a6a3a, beardLen=1.0, hairStyle='short', bun=True, bunCol=0x4a6a3a, bunHair=False, bunUp=0.15, bunBack=-0.015, bunR=0.06, bunFlat=1.0, robeStyle='himation'),
    'alhacen': dict(  # óptica: turbante, barba castaña
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0x6a6a6a, beard=0x6a6a6a, robe=0xe8e0d0, robe2=0x8a6a2a, beardLen=0.8, hairStyle=None, hat='turban', robeStyle='himation'),
    'avicena': dict(  # médico: turbante, barba negra
        macro=dict(age=0.58, weight=0.52, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xb8875f, hair=0x1a1410, beard=0x1a1410, robe=0x2a6a4a, robe2=0xd8b048, beardLen=0.9, hairStyle=None, hat='turban', robeStyle='himation'),
    # ---- Poetas
    'safo': dict(  # poeta de Lesbos: cinta dorada, pelo largo
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xd2a684, hair=0x2a1a10, beard=None, robe=0xf4efe2, robe2=0x8a3a6a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.2, fem=True, hat='band', bandUp=0.06, bandW=0.0075, bandShell=True, bandCol=0xd8b048, robeStyle='himation'),
    'libai': dict(  # poeta Tang: gorro negro, perilla
        macro=dict(age=0.55, weight=0.45, height=0.52, muscle=0.45, race=('asian', 1.0)),
        targets={},
        skin=0xd2a684, hair=0x1a1410, beard=0x1a1410, robe=0xe8e4dc, robe2=0x2a6a8a, beardLen=0.14, beardStyle='chevron', hairStyle='short', bun=True, bunCol=0x141416, bunHair=False, bunUp=0.15, bunBack=-0.02, bunR=0.05, bunFlat=0.85, robeStyle='himation'),
    'rumi': dict(  # poeta sufí: turbante, barba negra
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0x1a1410, beard=0x1a1410, robe=0xf2efe6, robe2=0x6a2a2a, beardLen=0.9, hairStyle=None, hat='turban', robeStyle='himation'),
    'dickinson': dict(  # poeta: moño atrás, vestido
        macro=dict(gender=0.0, age=0.5, weight=0.38, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x5a2a1a, beard=None, robe=0xe8e8f0, robe2=0x3a3a5a, beardLen=0, hairStyle='full', hairVol=0.012, bun=True, bunUp=0.08, bunBack=-0.085, bunR=0.04, makeup=True, fem=True, stockCol=0xe8d8c8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'tagore': dict(  # poeta: pelo y barba blancos largos
        macro=dict(age=0.85, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xa0704a, hair=0xe8e8e8, beard=0xe8e8e8, robe=0xe8e0d0, robe2=0x8a6a4a, beardLen=1.4, hairStyle='full', longHair=True, hairLen=0.12, robeStyle='himation'),
    'mistral': dict(  # poeta chilena: pelo corto entrecano
        macro=dict(gender=0.0, age=0.7, weight=0.55, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0x6a6a6a, beard=None, robe=0x4a4a5a, robe2=0xd8d4cc, beardLen=0, hairStyle='short', makeup=True, fem=True, stockCol=0xc8a888, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'neruda': dict(  # poeta chileno: gorra, traje
        macro=dict(age=0.65, weight=0.62, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-horiz-incr': 0.3},
        skin=0xc49372, hair=0x2a2420, beard=None, robe=0x3a3a4a, robe2=0xd8c8a8, beardLen=0, hairStyle='short', bun=True, bunCol=0x3a3a3a, bunHair=False, bunUp=0.12, bunBack=0.0, bunR=0.085, bunFlat=0.4, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Ciencia
    'arquimedes': dict(  # calvo, barba blanca
        macro=dict(age=0.75, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xc49372, hair=0xd8d4cc, beard=0xd8d4cc, robe=0xf2efe6, robe2=0x2a5a8a, beardLen=1.0, hairStyle='fringe', robeStyle='himation'),
    'galileo': dict(  # barba gris, abrigo oscuro
        macro=dict(age=0.75, weight=0.52, height=0.5, muscle=0.45),
        targets={},
        skin=0xd2a684, hair=0xc8c0b0, beard=0xc8b8a0, robe=0x3a2a20, robe2=0x8a6a3a, beardLen=1.0, hairStyle='fringe', stockCol=0x2a2a2a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'newton': dict(  # peluca blanca larga, levita
        macro=dict(age=0.6, weight=0.42, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=None, robe=0x5a3a5a, robe2=0x2a1a2a, beardLen=0, hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.12, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'darwin': dict(  # calvo, gran barba blanca
        macro=dict(age=0.85, weight=0.5, height=0.55, muscle=0.45),
        targets={'eyebrows/eyebrows-trans-down': 0.4},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=0xe8e8e8, robe=0x4a3a2a, robe2=0x2a1a10, beardLen=1.3, hairStyle='fringe', pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'lovelace': dict(  # matemática: pelo largo oscuro, vestido
        macro=dict(gender=0.0, age=0.5, weight=0.4, height=0.5, muscle=0.4),
        targets={},
        skin=0xe0b896, hair=0x3a2418, beard=None, robe=0x4a2a5a, robe2=0xd8d4cc, beardLen=0, hairStyle='full', longHair=True, hairLen=0.12, makeup=True, fem=True, stockCol=0xe0c8b0, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'curie': dict(  # física: moño, vestido negro
        macro=dict(gender=0.0, age=0.6, weight=0.4, height=0.5, muscle=0.4),
        targets={},
        skin=0xe8c8a8, hair=0x7a6a5a, beard=None, robe=0x2a2a2a, robe2=0x5a5a5a, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, fem=True, stockCol=0x2a2a2a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'einstein': dict(  # pelo blanco revuelto, bigote
        macro=dict(age=0.75, weight=0.5, height=0.5, muscle=0.45),
        targets={},
        skin=0xe8c8a8, hair=0xe8e8e8, beard=0xd8d8d8, robe=0x6a6a6a, robe2=0x3a3a4a, brows=0x6a6a6a, beardLen=0.1, beardStyle='walrus', hairStyle='full', hairVol=0.026, curls=True, pantsCol=0x4a4a50, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Japón
    'murasaki': dict(  # escritora: pelo negro larguísimo
        macro=dict(gender=0.0, age=0.5, weight=0.4, height=0.48, muscle=0.4, race=('asian', 1.0)),
        targets={},
        skin=0xf0dcc8, hair=0xa0a0a, beard=None, robe=0x8a3a7a, robe2=0xe8a8c8, beardLen=0, hairStyle='full', longHair=True, hairLen=0.32, makeup=True, fem=True, robeStyle='himation'),
    'dogen': dict(  # monje zen: cabeza rapada
        macro=dict(age=0.55, weight=0.4, height=0.48, muscle=0.42, race=('asian', 1.0)),
        targets={},
        skin=0xe8c8a0, hair=0x2a2a2a, beard=None, robe=0x2a2a2a, robe2=0x6a5a4a, beardLen=0, hairStyle=None, robeStyle='himation'),
    'rikyu': dict(  # maestro del té: gorro negro
        macro=dict(age=0.75, weight=0.48, height=0.5, muscle=0.42, race=('asian', 1.0)),
        targets={},
        skin=0xe0c098, hair=0x3a3a3a, beard=None, robe=0x4a4a3a, robe2=0x8a7a5a, beardLen=0, hairStyle='short', bun=True, bunCol=0x1a1a1e, bunHair=False, bunUp=0.13, bunBack=-0.02, bunR=0.07, bunFlat=0.55, robeStyle='himation'),
    'basho': dict(  # poeta viajero: capucha
        macro=dict(age=0.6, weight=0.38, height=0.48, muscle=0.42, race=('asian', 1.0)),
        targets={},
        skin=0xe0bc94, hair=0x5a5a5a, beard=None, robe=0x5a6a5a, robe2=0x3a4a3a, beardLen=0, hairStyle=None, hat='hood', hoodCol=0x5a6a5a, robeStyle='himation'),
    'nishida': dict(  # filósofo: gafas redondas, bigote
        macro=dict(age=0.75, weight=0.4, height=0.48, muscle=0.42, race=('asian', 1.0)),
        targets={},
        skin=0xe0c098, hair=0x8a8a8a, beard=0x7a7a7a, robe=0x2a2a3a, robe2=0x5a5a6a, beardLen=0.1, beardStyle='mustache', hairStyle='short', glasses='round', robeStyle='himation'),
    # ---- Vikingos
    'volva': dict(  # vidente: capucha azul
        macro=dict(gender=0.0, age=0.75, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xe8d0b8, hair=0xb8b8b8, beard=None, robe=0x2a3a5a, robe2=0x8a8a9a, beardLen=0, hairStyle=None, hat='hood', hoodCol=0x2a3a5a, fem=True, robeStyle='himation'),
    'egill': dict(  # poeta guerrero: barba castaña, cabeza grande
        macro=dict(age=0.6, weight=0.6, height=0.6, muscle=0.75),
        targets={'head/head-scale-horiz-incr': 0.3},
        skin=0xe0c0a0, hair=0x2a1a10, beard=0x2a1a10, robe=0x4a3a2a, robe2=0x7a2a2a, beardLen=1.1, hairStyle='full', longHair=True, hairLen=0.1, robeStyle='himation'),
    'aud': dict(  # colona: capucha parda
        macro=dict(gender=0.0, age=0.72, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xe8d0b8, hair=0x8a8a8a, beard=None, robe=0x5a6a4a, robe2=0xc8a050, beardLen=0, hairStyle=None, hat='hood', hoodCol=0x5a6a4a, fem=True, robeStyle='himation'),
    'thorgeir': dict(  # legislador: pelo y barba blancos
        macro=dict(age=0.8, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0xe8e8e8, beard=0xe8e8e8, robe=0x5a5a5a, robe2=0x2a4a6a, beardLen=1.2, hairStyle='full', longHair=True, hairLen=0.1, robeStyle='himation'),
    'snorri': dict(  # cronista: barba castaña
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0x6a4a2a, beard=0x6a4a2a, robe=0x3a5a3a, robe2=0xc8a050, beardLen=0.9, hairStyle='full', longHair=True, hairLen=0.06, robeStyle='himation'),
    # ---- Persia
    'zaratustra': dict(  # profeta: turbante, barba negra
        macro=dict(age=0.65, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x3a2a1a, beard=0x3a2a1a, robe=0xf2ece0, robe2=0xc8a050, beardLen=1.1, hairStyle=None, hat='turban', robeStyle='himation'),
    'ciro': dict(  # rey: corona dorada, barba negra
        macro=dict(age=0.55, weight=0.55, height=0.55, muscle=0.6),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc8946a, hair=0x2a1a10, beard=0x2a1a10, robe=0x5a2a6a, robe2=0xc8a050, beardLen=1.0, hairStyle='full', curls=True, hat='band', bandUp=0.06, bandW=0.012, bandShell=True, bandCol=0xd8b048, robeStyle='himation'),
    'mani': dict(  # profeta: barba negra, pelo largo
        macro=dict(age=0.55, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x1a1410, beard=0x1a1410, robe=0x2a4a8a, robe2=0xe8c040, beardLen=0.8, hairStyle='full', longHair=True, hairLen=0.1, robeStyle='himation'),
    'burzoe': dict(  # médico: turbante, barba
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc8946a, hair=0x4a3a2a, beard=0x4a3a2a, robe=0x3a6a5a, robe2=0xd8c8a0, beardLen=0.8, hairStyle=None, hat='turban', robeStyle='himation'),
    'ferdousi': dict(  # poeta: turbante, barba blanca
        macro=dict(age=0.82, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc8946a, hair=0xd8d8d8, beard=0xd8d8d8, robe=0x2a5a3a, robe2=0xc8a050, beardLen=1.1, hairStyle=None, hat='turban', robeStyle='himation'),
    # ---- Ateos
    'ajita': dict(  # asceta: pelo largo, manto de pelo
        macro=dict(age=0.65, weight=0.38, height=0.5, muscle=0.45),
        targets={},
        skin=0xa0704a, hair=0x2a1a10, beard=0x2a1a10, robe=0x6a5a4a, robe2=0x3a2a1a, beardLen=0.9, hairStyle='full', longHair=True, hairLen=0.16, robeStyle='himation'),
    'lucrecio': dict(  # poeta romano: sin barba
        macro=dict(age=0.5, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x2a1a10, beard=None, robe=0xf0ece0, robe2=0x6a3a6a, beardLen=0, hairStyle='short', curls=True, robeStyle='himation'),
    'diderot': dict(  # enciclopedista: levita, pelo suelto
        macro=dict(age=0.6, weight=0.52, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0x6a4a3a, beard=None, robe=0x8a6a4a, robe2=0x4a2a1a, beardLen=0, hairStyle='full', curls=True, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'feuerbach': dict(  # barba larga, levita
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0x3a2a1a, beard=0x3a2a1a, robe=0x3a3a4a, robe2=0x1a1a2a, beardLen=1.1, hairStyle='full', pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'ernestinerose': dict(  # activista: pelo largo oscuro
        macro=dict(gender=0.0, age=0.55, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x2a1a10, beard=None, robe=0x2a2a3a, robe2=0x8a2a3a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.1, makeup=True, fem=True, stockCol=0xd8c0a8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'sagan': dict(  # astrónomo: traje
        macro=dict(age=0.55, weight=0.45, height=0.55, muscle=0.45),
        targets={'eyebrows/eyebrows-trans-down': 0.2},
        skin=0xe0c0a0, hair=0x3a2a1a, beard=None, robe=0x8a5a3a, robe2=0x4a3a2a, beardLen=0, hairStyle='full', cravat=True, pantsCol=0x4a4038, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'russell': dict(  # pelo blanco, traje
        macro=dict(age=0.85, weight=0.35, height=0.52, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=None, robe=0x6a6a5a, robe2=0x3a3a2a, beardLen=0, hairStyle='full', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Teístas
    'anselmo': dict(  # monje: tonsura, hábito
        macro=dict(age=0.7, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0x9a9a9a, beard=None, robe=0x1a1a1a, robe2=0x3a3a3a, beardLen=0, hairStyle='fringe', hat='hood', hoodCol=0x3a3a3a, sleeves='long', collar=True, robeStyle=None),
    'maimonides': dict(  # turbante, barba negra
        macro=dict(age=0.62, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x2a1a10, beard=0x2a1a10, robe=0xe8e0d0, robe2=0x3a4a6a, beardLen=1.0, hairStyle=None, hat='turban', robeStyle='himation'),
    'algazali': dict(  # turbante, barba gris
        macro=dict(age=0.7, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0x9a9a9a, beard=0x9a9a9a, robe=0xe8e0d0, robe2=0x5a4a3a, beardLen=1.0, hairStyle=None, hat='turban', robeStyle='himation'),
    'teresa': dict(  # carmelita: velo negro, toca blanca
        macro=dict(gender=0.0, age=0.62, weight=0.5, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x1a1410, beard=None, robe=0x6a4a2a, robe2=0x2a1a10, beardLen=0, hairStyle=None, hat='veil', veilCol=0x1c1c22, wimpleCol=0xf6f4ee, fem=True, sleeves='long', collar=True, robeStyle=None),
    'leibniz': dict(  # peluca negra larga, levita
        macro=dict(age=0.62, weight=0.5, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3},
        skin=0xf0d0b0, hair=0x2a1a10, beard=None, robe=0x3a2a4a, robe2=0x1a1a2a, beardLen=0, hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.07, wigRolls=True, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'weil': dict(  # filósofa: gafas redondas, pelo corto
        macro=dict(gender=0.0, age=0.5, weight=0.35, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x2a1a10, beard=None, robe=0x6a6a6a, robe2=0x3a3a3a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, glasses='round', fem=True, stockCol=0x4a4a4a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'pascal': dict(  # pelo largo, bigote fino
        macro=dict(age=0.5, weight=0.38, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.3},
        skin=0xf0d0b0, hair=0x3a2a1a, beard=0x3a2a1a, robe=0x1a1a1a, robe2=0x3a3a3a, beardLen=0.08, beardStyle='mustache', hairStyle='full', longHair=True, hairLen=0.1, cravat=True, stockCol=0x2a2a2a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    # ---- Pensadoras
    'chatelet': dict(  # física: moño empolvado
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0xc8c0b8, beard=None, robe=0x4a6a9a, robe2=0x2a3a5a, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, makeup=True, fem=True, stockCol=0xe0c8b0, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'wollstonecraft': dict(  # pelo largo castaño rojizo
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0xa0603a, beard=None, robe=0x8a5a6a, robe2=0x4a2a3a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.12, makeup=True, fem=True, stockCol=0xe0c8b0, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'gouges': dict(  # peluca blanca
        macro=dict(gender=0.0, age=0.55, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0xe8e0d8, beard=None, robe=0xe8e0e8, robe2=0x6a3a5a, beardLen=0, hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.07, wigRolls=True, makeup=True, fem=True, stockCol=0xe0c8b0, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'truth': dict(  # turbante blanco, gafas
        macro=dict(gender=0.0, age=0.8, weight=0.45, height=0.58, muscle=0.45, race=('african', 1.0)),
        targets={},
        skin=0x6a4a3a, hair=0xe8e8e8, beard=None, robe=0xe8e0d0, robe2=0x3a3a3a, beardLen=0, hairStyle=None, hat='turban', glasses='round', fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'tristan': dict(  # pelo largo negro
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x1a1410, beard=None, robe=0x3a5a4a, robe2=0x1a2a20, beardLen=0, hairStyle='full', longHair=True, hairLen=0.14, makeup=True, fem=True, stockCol=0xd8c0a8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'stein': dict(  # carmelita: velo negro
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0x2a1a10, beard=None, robe=0x3a2a1a, robe2=0xe8e8e8, beardLen=0, hairStyle=None, hat='veil', veilCol=0x1c1c22, wimpleCol=0xf6f4ee, fem=True, sleeves='long', collar=True, robeStyle=None),
    'zambrano': dict(  # pelo corto gris
        macro=dict(gender=0.0, age=0.75, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x8a8a8a, beard=None, robe=0x2a2a3a, robe2=0x6a5a7a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, fem=True, stockCol=0xc8a888, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    # ---- Justicia
    'solon': dict(  # legislador: cinta, barba blanca
        macro=dict(age=0.78, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xd0a07a, hair=0xe8e8e8, beard=0xe8e8e8, robe=0xf0ece0, robe2=0x3a5a8a, beardLen=1.0, hairStyle='full', hat='band', bandCol=0x4a6e2a, bandUp=0.06, bandW=0.0075, bandShell=True, robeStyle='himation'),
    'ciceron': dict(  # orador: sin barba, toga
        macro=dict(age=0.65, weight=0.5, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xe0b08a, hair=0x8a8a8a, beard=None, robe=0xf0ece0, robe2=0x8a2a2a, beardLen=0, hairStyle='short', robeStyle='himation'),
    'lascasas': dict(  # fraile: tonsura, hábito
        macro=dict(age=0.75, weight=0.42, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xe0c0a0, hair=0x6a6a6a, beard=None, robe=0xf0ece0, robe2=0x1a1a1a, beardLen=0, hairStyle='fringe', sleeves='long', collar=True, robeStyle=None),
    'montesquieu': dict(  # peluca blanca, levita
        macro=dict(age=0.65, weight=0.45, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.5},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=None, robe=0x6a2a3a, robe2=0x2a1a20, beardLen=0, hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.07, wigRolls=True, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'gandhi': dict(  # calvo, gafas redondas, manto blanco
        macro=dict(age=0.8, weight=0.3, height=0.5, muscle=0.35),
        targets={'ears/l-ear-scale-incr': 0.4, 'ears/r-ear-scale-incr': 0.4},
        skin=0x8a5a3a, hair=0xd8d8d8, beard=None, robe=0xf4f0e8, robe2=0xe8e0d0, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', glasses='round', robeStyle='himation'),
    'king': dict(  # bigote, traje
        macro=dict(age=0.5, weight=0.55, height=0.55, muscle=0.5, race=('african', 1.0)),
        targets={},
        skin=0x5a3a2a, hair=0x1a1410, beard=0x1a1410, robe=0x2a2a3a, robe2=0x1a1a2a, beardLen=0.08, beardStyle='mustache', hairStyle='short', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'rawls': dict(  # traje, pelo gris
        macro=dict(age=0.7, weight=0.45, height=0.55, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x8a8a8a, beard=None, robe=0x4a4a5a, robe2=0x2a2a3a, beardLen=0, hairStyle='short', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Místicos
    'bodhidharma': dict(  # monje: calvo, barba negra, aros
        macro=dict(age=0.7, weight=0.5, height=0.5, muscle=0.5),
        targets={'eyebrows/eyebrows-trans-down': 0.4},
        skin=0xa07050, hair=0x1a1410, beard=0x1a1410, robe=0xc85a2a, robe2=0x8a3a1a, brows=0x1a1410, beardLen=1.0, hairStyle=None, earrings=True, robeStyle='himation'),
    'huineng': dict(  # monje chan: rapado
        macro=dict(age=0.5, weight=0.38, height=0.48, muscle=0.42, race=('asian', 1.0)),
        targets={},
        skin=0xc49372, hair=0x1a1410, beard=None, robe=0x8a6a3a, robe2=0x5a4a2a, beardLen=0, hairStyle=None, robeStyle='himation'),
    'milarepa': dict(  # yogui: pelo largo
        macro=dict(age=0.6, weight=0.35, height=0.5, muscle=0.42, race=('asian', 1.0)),
        targets={},
        skin=0xa8a07a, hair=0x1a1410, beard=None, robe=0xe8e8e0, robe2=0xc8c8c0, beardLen=0, hairStyle='full', longHair=True, hairLen=0.18, robeStyle='himation'),
    'kabir': dict(  # poeta: turbante, barba blanca
        macro=dict(age=0.75, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0x8a5a3a, hair=0xe8e8e8, beard=0xe8e8e8, robe=0xe8e0c8, robe2=0x6a5a3a, beardLen=1.0, hairStyle=None, hat='turban', robeStyle='himation'),
    'mirabai': dict(  # poeta: pelo largo, collar
        macro=dict(gender=0.0, age=0.5, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xa07050, hair=0x1a1410, beard=None, robe=0xc82a5a, robe2=0xe8b048, beardLen=0, hairStyle='full', longHair=True, hairLen=0.24, makeup=True, fem=True, robeStyle='himation'),
    'ramana': dict(  # sabio: rapado, barba corta blanca
        macro=dict(age=0.7, weight=0.35, height=0.5, muscle=0.45),
        targets={},
        skin=0x7a5030, hair=0xe8e8e8, beard=0xe8e8e8, robe=0xf4f0e8, robe2=0xe8e0d0, beardLen=0.4, hairStyle='fringe', robeStyle='himation'),
    'shankara': dict(  # monje joven: rapado
        macro=dict(age=0.5, weight=0.38, height=0.5, muscle=0.45),
        targets={},
        skin=0xa07050, hair=0x1a1410, beard=None, robe=0xe87a2a, robe2=0xc85a1a, beardLen=0, hairStyle=None, robeStyle='himation'),
    # ---- Mente
    'comenio': dict(  # gorro negro, barba blanca
        macro=dict(age=0.75, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0xe8e8e8, beard=0xe8e8e8, robe=0x2a2a3a, robe2=0x4a3a2a, beardLen=1.1, hairStyle='full', bun=True, bunCol=0x141416, bunHair=False, bunUp=0.15, bunBack=-0.02, bunR=0.05, bunFlat=0.85, stockCol=0x2a2a2a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'pestalozzi': dict(  # pelo revuelto gris
        macro=dict(age=0.75, weight=0.4, height=0.5, muscle=0.45),
        targets={},
        skin=0xe8c8a8, hair=0x9a9a9a, beard=None, robe=0x4a3a2a, robe2=0x2a2a2a, beardLen=0, hairStyle='full', hairVol=0.022, curls=True, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'montessori': dict(  # moño, vestido oscuro
        macro=dict(gender=0.0, age=0.65, weight=0.55, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x5a4a3a, beard=None, robe=0x3a3a4a, robe2=0xe8e8e8, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, makeup=True, fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'freud': dict(  # barba gris, gafas redondas, traje
        macro=dict(age=0.78, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xc8c8c8, beard=0xb8b8b8, robe=0x3a3a3a, robe2=0x1a1a1a, beardLen=0.5, hairStyle='short', glasses='round', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'piaget': dict(  # boina, gafas redondas, pelo blanco
        macro=dict(age=0.8, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=None, robe=0x6a5a4a, robe2=0x3a3a3a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.04, glasses='round', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'vygotsky': dict(  # traje, pelo oscuro
        macro=dict(age=0.5, weight=0.4, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x2a1a10, beard=None, robe=0x3a4a5a, robe2=0x1a2a3a, beardLen=0, hairStyle='short', glasses='round', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'wjames': dict(  # barba, traje
        macro=dict(age=0.65, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x8a7a6a, beard=0x8a7a6a, robe=0x5a4a3a, robe2=0x2a2a2a, beardLen=0.6, hairStyle='short', cravat=True, pantsCol=0x4a4038, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Tierra
    'humboldt': dict(  # naturalista: levita, sin barba
        macro=dict(age=0.55, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x8a6a4a, beard=None, robe=0x4a5a3a, robe2=0x2a3a2a, beardLen=0, hairStyle='full', curls=True, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'leopold': dict(  # guardabosques: traje, pelo corto
        macro=dict(age=0.55, weight=0.42, height=0.55, muscle=0.45),
        targets={},
        skin=0xe8c8a8, hair=0x4a3a2a, beard=None, robe=0x6a5a3a, robe2=0x3a3a2a, beardLen=0, hairStyle='short', pantsCol=0x4a4430, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'carson': dict(  # bióloga: pelo corto castaño
        macro=dict(gender=0.0, age=0.55, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0x8a5a3a, beard=None, robe=0x5a6a7a, robe2=0x2a3a4a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, fem=True, stockCol=0x6a5a48, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'mendes': dict(  # seringueiro: bigote, pelo rizado
        macro=dict(age=0.45, weight=0.5, height=0.5, muscle=0.55),
        targets={},
        skin=0xa07050, hair=0x1a1410, beard=0x1a1410, robe=0xe8e0d0, robe2=0x3a5a3a, beardLen=0.08, beardStyle='mustache', hairStyle='full', curls=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'naess': dict(  # montañista: calvo, pelo blanco
        macro=dict(age=0.8, weight=0.38, height=0.5, muscle=0.45),
        targets={},
        skin=0xf4dcc8, hair=0xe8e8e8, beard=None, robe=0xc83a2a, robe2=0x3a3a4a, beardLen=0, hairStyle='fringe', pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'caceres': dict(  # lenca: pelo largo negro
        macro=dict(gender=0.0, age=0.42, weight=0.45, height=0.48, muscle=0.4, race=('asian', 1.0)),
        targets={},
        skin=0xa07050, hair=0x1a1410, beard=None, robe=0xc83a5a, robe2=0x2a2a3a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.12, makeup=True, fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'lovelock': dict(  # pelo blanco, gafas
        macro=dict(age=0.85, weight=0.4, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=None, robe=0x4a5a6a, robe2=0x2a2a3a, beardLen=0, hairStyle='short', glasses='round', pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Números
    'euclides': dict(  # geómetra: barba
        macro=dict(age=0.65, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x8a8a8a, beard=0x8a8a8a, robe=0xf0ece0, robe2=0x3a6a8a, beardLen=0.9, hairStyle='full', robeStyle='himation'),
    'fibonacci': dict(  # mercader: gorro, sin barba
        macro=dict(age=0.5, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0x4a3a2a, beard=None, robe=0x8a3a2a, robe2=0x3a2a1a, beardLen=0, hairStyle='short', bun=True, bunCol=0x7a2a2a, bunHair=False, bunUp=0.12, bunBack=-0.01, bunR=0.085, bunFlat=0.45, sleeves='long', collar=True, robeStyle=None),
    'boole': dict(  # levita, patillas
        macro=dict(age=0.45, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x3a2a1a, beard=0x5a4030, robe=0x2a2a3a, robe2=0x1a1a1a, beardLen=0.25, hairStyle='full', cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'ramanujan': dict(  # pelo negro corto, chaqueta
        macro=dict(age=0.35, weight=0.55, height=0.48, muscle=0.4, race=('asian', 1.0)),
        targets={},
        skin=0x8a5a3a, hair=0x1a1410, beard=None, robe=0xf4f0e8, robe2=0x3a3a4a, beardLen=0, hairStyle='short', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'noether': dict(  # matemática: moño, gafas
        macro=dict(gender=0.0, age=0.55, weight=0.55, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0x3a2a1a, beard=None, robe=0x2a2a3a, robe2=0x4a4a5a, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, glasses='round', fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'godel': dict(  # gafas redondas, traje
        macro=dict(age=0.55, weight=0.35, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x2a1a10, beard=None, robe=0x3a3a4a, robe2=0x2a2a2a, beardLen=0, hairStyle='short', glasses='round', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'turing': dict(  # pelo oscuro, chaqueta
        macro=dict(age=0.4, weight=0.42, height=0.52, muscle=0.5),
        targets={},
        skin=0xf0d0b0, hair=0x2a1a10, beard=None, robe=0x6a5a4a, robe2=0x3a3a3a, beardLen=0, hairStyle='full', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Belleza
    'vitruvio': dict(  # arquitecto romano: sin barba
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x6a6a6a, beard=None, robe=0xf0ece0, robe2=0x8a5a3a, beardLen=0, hairStyle='short', robeStyle='himation'),
    'hokusai': dict(  # pintor anciano: calvo, bata
        macro=dict(age=0.88, weight=0.35, height=0.45, muscle=0.3, race=('asian', 1.0)),
        targets={},
        skin=0xd8b088, hair=0xc8c8c8, beard=None, robe=0x3a4a6a, robe2=0x2a2a3a, beardLen=0.3, beardStyle='chevron', hairStyle='fringe', sleeves='long', collar=True, robeStyle=None),
    'beethoven': dict(  # pelo revuelto, levita
        macro=dict(age=0.55, weight=0.5, height=0.47, muscle=0.5),
        targets={},
        skin=0xe8c8a8, hair=0x4a3a2a, beard=None, robe=0x3a2a2a, robe2=0x8a2a2a, brows=0x2a1a10, beardLen=0, hairStyle='full', hairVol=0.024, curls=True, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'tolstoi': dict(  # barba blanca larga, blusa campesina
        macro=dict(age=0.85, weight=0.42, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-horiz-incr': 0.4},
        skin=0xe8c8a8, hair=0xe8e8e8, beard=0xe8e8e8, robe=0xe8e0d0, robe2=0x6a5a4a, beardLen=1.3, hairStyle='full', sleeves='long', collar=True, robeStyle=None),
    'kandinsky': dict(  # gafas, traje
        macro=dict(age=0.6, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x8a8a8a, beard=0x6a5a4a, robe=0x3a3a5a, robe2=0x2a2a2a, beardLen=0.15, beardStyle='chevron', hairStyle='short', glasses='round', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'frida': dict(  # pintora: corona de flores, trenzas
        macro=dict(gender=0.0, age=0.4, weight=0.42, height=0.45, muscle=0.4),
        targets={'eyebrows/eyebrows-trans-down': 0.2},
        skin=0xc8906a, hair=0x1a1410, beard=None, robe=0xc82a3a, robe2=0x2a6a3a, brows=0xa0806, beardLen=0, hairStyle='full', bun=True, bunR=0.05, hat='band', bandCol=0xc83a4a, bandUp=0.08, bandW=0.014, bandShell=True, earrings=True, makeup=True, fem=True, stockCol=0x2a6a5a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'schiller': dict(  # pelo largo rojizo, levita
        macro=dict(age=0.4, weight=0.38, height=0.55, muscle=0.45),
        targets={'nose/nose-scale-vert-incr': 0.4},
        skin=0xf0d0b0, hair=0xc88a5a, beard=None, robe=0x4a3a5a, robe2=0xe8e0d0, beardLen=0, hairStyle='full', longHair=True, hairLen=0.08, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    # ---- Pueblos
    'torosentado': dict(  # lakota: trenzas largas, pluma
        macro=dict(age=0.6, weight=0.55, height=0.5, muscle=0.55, race=('asian', 1.0)),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0x9a6a4a, hair=0x1a1410, beard=None, robe=0x8a6a4a, robe2=0x5a3a2a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.14, hat='band', bandCol=0xd84a2a, bandUp=0.06, bandW=0.01, bandShell=True, robeStyle='himation'),
    'joseph': dict(  # nez percé: pelo largo
        macro=dict(age=0.6, weight=0.5, height=0.52, muscle=0.5, race=('asian', 1.0)),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0x9a6a4a, hair=0x1a1410, beard=None, robe=0x8a6a4a, robe2=0x3a5a7a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.14, robeStyle='himation'),
    'alcenegro': dict(  # lakota: pelo largo, anciano
        macro=dict(age=0.8, weight=0.45, height=0.5, muscle=0.4, race=('asian', 1.0)),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0x9a6a4a, hair=0xc8c8c8, beard=None, robe=0x6a5a4a, robe2=0x3a2a1a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.12, robeStyle='himation'),
    'tewhiti': dict(  # maorí: barba blanca
        macro=dict(age=0.75, weight=0.5, height=0.5, muscle=0.45),
        targets={'nose/nose-scale-horiz-incr': 0.4},
        skin=0x9a6a4a, hair=0xe8e8e8, beard=0xe8e8e8, robe=0xe8e0d0, robe2=0x2a2a2a, beardLen=1.0, hairStyle='full', robeStyle='himation'),
    'liliuokalani': dict(  # reina: moño, vestido oscuro
        macro=dict(gender=0.0, age=0.65, weight=0.58, height=0.5, muscle=0.4),
        targets={'nose/nose-scale-horiz-incr': 0.3},
        skin=0xa07050, hair=0x2a1a10, beard=None, robe=0x2a2a3a, robe2=0xe8b048, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, earrings=True, makeup=True, fem=True, stockCol=0x1a1a22, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'unaipon': dict(  # inventor: bigote, traje
        macro=dict(age=0.55, weight=0.42, height=0.5, muscle=0.45, race=('african', 1.0)),
        targets={},
        skin=0x6a4a3a, hair=0xc8c8c8, beard=0x1a1410, robe=0x2a2a3a, robe2=0x1a1a2a, beardLen=0.08, beardStyle='mustache', hairStyle='full', curls=True, cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'pacificador': dict(  # haudenosaunee: pelo largo, banda
        macro=dict(age=0.5, weight=0.48, height=0.55, muscle=0.55, race=('asian', 1.0)),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0x9a6a4a, hair=0x1a1410, beard=None, robe=0xe8e0d0, robe2=0x5a7a5a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.12, hat='band', bandCol=0x8a5a2a, bandUp=0.06, bandW=0.01, bandShell=True, robeStyle='himation'),
    # ---- Cuidado
    'galeno': dict(  # médico griego: barba
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x6a6a6a, beard=0x6a6a6a, robe=0xf0ece0, robe2=0x3a6a5a, beardLen=0.8, hairStyle='full', curls=True, robeStyle='himation'),
    'vesalio': dict(  # anatomista: barba corta
        macro=dict(age=0.4, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x2a1a10, beard=0x2a1a10, robe=0x2a2a2a, robe2=0x6a2a2a, beardLen=0.5, hairStyle='short', sleeves='long', collar=True, robeStyle=None),
    'semmelweis': dict(  # calvo, bigote, levita
        macro=dict(age=0.45, weight=0.55, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x6a4a3a, beard=0x6a4a3a, robe=0xf0f0f0, robe2=0x2a2a2a, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'nightingale': dict(  # enfermera: cofia blanca
        macro=dict(gender=0.0, age=0.4, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0x6a4a3a, beard=None, robe=0x3a3a4a, robe2=0xe8e8e8, beardLen=0, hairStyle='full', hat='veil', veilCol=0xf2efe8, wimpleCol=0xf6f4ee, fem=True, sleeves='long', collar=True, robeStyle=None),
    'pasteur': dict(  # barba, traje
        macro=dict(age=0.6, weight=0.5, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x8a8a8a, beard=0x8a8a8a, robe=0x2a2a2a, robe2=0x1a1a1a, beardLen=0.6, hairStyle='short', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'cajal': dict(  # barba, traje
        macro=dict(age=0.7, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xe8c8a8, hair=0x8a8a8a, beard=0x8a8a8a, robe=0x3a3a3a, robe2=0x2a2a2a, beardLen=0.7, hairStyle='short', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'schweitzer': dict(  # bigote grande, pelo blanco
        macro=dict(age=0.8, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xc8c8c8, beard=0xc8c8c8, robe=0xf0ece0, robe2=0x4a4a4a, beardLen=0.1, beardStyle='mustache', hairStyle='full', hairVol=0.02, curls=True, pantsCol=0xd8d2c4, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Falacias
    'gorgias': dict(  # orador: barba
        macro=dict(age=0.7, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0xe8e8e8, beard=0xe8e8e8, robe=0x8a2a6a, robe2=0xd8a838, beardLen=0.9, hairStyle='full', curls=True, robeStyle='himation'),
    'trasimaco': dict(  # sofista: barba negra
        macro=dict(age=0.5, weight=0.5, height=0.52, muscle=0.6),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0x2a1a10, beard=0x2a1a10, robe=0x6a2a1a, robe2=0x2a2a2a, beardLen=0.7, hairStyle='full', robeStyle='himation'),
    'eutidemo': dict(  # sofista: barba corta
        macro=dict(age=0.55, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x5a3a2a, beard=0x5a3a2a, robe=0x2a6a5a, robe2=0xe8c040, beardLen=0.5, hairStyle='short', curls=True, robeStyle='himation'),
    'pedrohispano': dict(  # clérigo: tonsura, capucha
        macro=dict(age=0.6, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0x6a6a6a, beard=None, robe=0x3a2a5a, robe2=0xe8e0d0, beardLen=0, hairStyle='fringe', hat='hood', hoodCol=0x6a2a2a, sleeves='long', collar=True, robeStyle=None),
    'barnum': dict(  # empresario: pelo rizado, traje
        macro=dict(age=0.6, weight=0.6, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x5a3a2a, beard=None, robe=0x2a2a2a, robe2=0xa82a2a, beardLen=0, hairStyle='full', curls=True, cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'bernays': dict(  # publicista: bigote, traje
        macro=dict(age=0.5, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x3a2a1a, beard=0x3a2a1a, robe=0x3a3a4a, robe2=0x8a8a9a, beardLen=0.08, beardStyle='mustache', hairStyle='short', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'stebbing': dict(  # lógica: pelo corto
        macro=dict(gender=0.0, age=0.6, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x8a8a8a, beard=None, robe=0x3a4a5a, robe2=0x8a6a4a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    # ---- Cosmos
    'kepler': dict(  # astrónomo: barba en punta, gorguera
        macro=dict(age=0.5, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xe8c8a8, hair=0x3a2a1a, beard=0x3a2a1a, robe=0x2a2a2a, robe2=0xe8e0d0, beardLen=0.3, beardStyle='chevron', hairStyle='short', ruff=True, sleeves='long', collar=True, robeStyle=None),
    'cherschel': dict(  # astrónoma: cofia blanca
        macro=dict(gender=0.0, age=0.7, weight=0.4, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d0b0, hair=0x3a2a1a, beard=None, robe=0x2a2a3a, robe2=0xe8e0d0, beardLen=0, hairStyle='full', hat='veil', veilCol=0xf2efe8, wimpleCol=0xf6f4ee, fem=True, sleeves='long', collar=True, robeStyle=None),
    'leavitt': dict(  # moño, vestido
        macro=dict(gender=0.0, age=0.45, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x4a3a2a, beard=None, robe=0xe8e8e8, robe2=0x2a2a3a, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, makeup=True, fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'payne': dict(  # pelo corto, vestido
        macro=dict(gender=0.0, age=0.45, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x3a2a1a, beard=None, robe=0x3a2a4a, robe2=0x8a7a6a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, fem=True, stockCol=0x4a4a5a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'chandrasekhar': dict(  # traje, pelo negro
        macro=dict(age=0.55, weight=0.42, height=0.5, muscle=0.4, race=('asian', 1.0)),
        targets={},
        skin=0x9a6a4a, hair=0x2a2a2a, beard=None, robe=0x2a2a3a, robe2=0xe8e8e8, beardLen=0, hairStyle='short', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'rubin': dict(  # pelo corto, gafas
        macro=dict(gender=0.0, age=0.6, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x3a2a1a, beard=None, robe=0x6a3a3a, robe2=0x2a2a3a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, glasses='square', makeup=True, fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'hawking': dict(  # gafas, traje
        macro=dict(age=0.55, weight=0.3, height=0.5, muscle=0.25),
        targets={},
        skin=0xf0d8c0, hair=0x6a5a4a, beard=None, robe=0x2a3a5a, robe2=0x6a8ab0, beardLen=0, hairStyle='full', glasses='square', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Biblia
    'moises': dict(  # profeta: barba blanca larga
        macro=dict(age=0.85, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc49372, hair=0xe8e8e8, beard=0xe8e8e8, robe=0xd8c8a8, robe2=0x8a5a3a, beardLen=1.3, hairStyle='full', longHair=True, hairLen=0.1, robeStyle='himation'),
    'david': dict(  # rey: corona dorada, barba
        macro=dict(age=0.5, weight=0.5, height=0.52, muscle=0.6),
        targets={},
        skin=0xd0a07a, hair=0x6a3a1a, beard=0x6a3a1a, robe=0x6a2a5a, robe2=0xd8a838, beardLen=0.6, hairStyle='full', curls=True, hat='band', bandUp=0.06, bandW=0.012, bandShell=True, bandCol=0xd8b048, robeStyle='himation'),
    'jesus': dict(  # pelo largo, barba
        macro=dict(age=0.4, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xb8865a, hair=0x3a2a1a, beard=0x3a2a1a, robe=0xe8e0cc, robe2=0x3a5a8a, beardLen=0.6, hairStyle='full', longHair=True, hairLen=0.12, robeStyle='himation'),
    'mateo': dict(  # evangelista: barba
        macro=dict(age=0.6, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x4a3a2a, beard=0x4a3a2a, robe=0x3a6a3a, robe2=0xa83a2a, beardLen=0.8, hairStyle='full', robeStyle='himation'),
    'marcos': dict(  # evangelista: barba negra
        macro=dict(age=0.45, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x2a1a10, beard=0x2a1a10, robe=0x2a4a8a, robe2=0xa83a2a, beardLen=0.6, hairStyle='full', curls=True, robeStyle='himation'),
    'lucas': dict(  # médico evangelista: barba
        macro=dict(age=0.55, weight=0.48, height=0.5, muscle=0.45),
        targets={},
        skin=0xd0a07a, hair=0x5a3a2a, beard=0x5a3a2a, robe=0x8a5a3a, robe2=0x3a5a8a, beardLen=0.6, hairStyle='short', robeStyle='himation'),
    'juan': dict(  # joven, pelo largo, sin barba
        macro=dict(age=0.3, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xe0c0a0, hair=0x6a4a2a, beard=None, robe=0xa83a2a, robe2=0x3a6a3a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.1, robeStyle='himation'),
    'pablo': dict(  # calvo, barba oscura
        macro=dict(age=0.6, weight=0.42, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd0a07a, hair=0x2a1a10, beard=0x2a1a10, robe=0xa83a2a, robe2=0x3a5a3a, beardLen=0.9, hairStyle='fringe', robeStyle='himation'),
    # ---- Psicología
    'wundt': dict(  # barba blanca, traje
        macro=dict(age=0.8, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=0xf0f0f0, robe=0x2a2a2a, robe2=0xe8e0d0, beardLen=0.7, hairStyle='fringe', glasses='round', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'pavlov': dict(  # barba blanca
        macro=dict(age=0.8, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xe0e0e0, beard=0xf0f0f0, robe=0x3a3a3a, robe2=0xe8e0d0, beardLen=0.8, hairStyle='short', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'horney': dict(  # psicoanalista: pelo recogido
        macro=dict(gender=0.0, age=0.55, weight=0.5, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x5a4a3a, beard=None, robe=0x3a4a5a, robe2=0xe8e0d0, beardLen=0, hairStyle='full', hairVol=0.014, bun=True, bunR=0.045, makeup=True, fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'skinner': dict(  # traje, pelo corto
        macro=dict(age=0.6, weight=0.4, height=0.55, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xc8c0b0, beard=None, robe=0x4a4a4a, robe2=0xe8e8e8, beardLen=0, hairStyle='fringe', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'maslow': dict(  # bigote, traje
        macro=dict(age=0.6, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x6a6a6a, beard=0x2a2420, robe=0x4a3a2a, robe2=0xe8e0d0, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'ainsworth': dict(  # psicóloga: pelo corto
        macro=dict(gender=0.0, age=0.55, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x8a8a8a, beard=None, robe=0x4a5a7a, robe2=0xe8e0d0, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, glasses='square', makeup=True, fem=True, stockCol=0x4a5a6a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'jung': dict(  # gafas redondas, bigote, traje
        macro=dict(age=0.7, weight=0.55, height=0.55, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xe0e0e0, beard=0x6a6460, robe=0x3a3a3a, robe2=0xe8e0d0, beardLen=0.08, beardStyle='mustache', hairStyle='short', glasses='round', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Ética
    'bentham': dict(  # pelo blanco largo, levita
        macro=dict(age=0.8, weight=0.5, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xf0ece4, beard=None, robe=0x3a2a1a, robe2=0x8a6a3a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.07, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'anscombe': dict(  # pelo corto, sin maquillaje
        macro=dict(gender=0.0, age=0.55, weight=0.5, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x2a2018, beard=None, robe=0x2a2a3a, robe2=0x5a5a6a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, fem=True, stockCol=0x3a3a3a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'foot': dict(  # pelo corto gris
        macro=dict(gender=0.0, age=0.7, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0xd8d4cc, beard=None, robe=0x4a5a3a, robe2=0x8a9a6a, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, makeup=True, fem=True, stockCol=0x5a6a7a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'thomson': dict(  # pelo corto, gafas
        macro=dict(gender=0.0, age=0.65, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x6a6a6a, beard=None, robe=0x6a2a2a, robe2=0xb87060, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, glasses='square', makeup=True, fem=True, stockCol=0x6a4a5a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'noddings': dict(  # maestra: pelo corto canoso
        macro=dict(gender=0.0, age=0.75, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0xe8e4dc, beard=None, robe=0x5a3a5a, robe2=0xc8a0c0, beardLen=0, hairStyle='full', hairVol=0.012, longHair=True, hairLen=0.035, glasses='round', makeup=True, fem=True, stockCol=0x8a6a5a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'levinas': dict(  # bigote, traje
        macro=dict(age=0.7, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xa8a8a8, beard=0x8a8a8a, robe=0x2a2a2a, robe2=0x4a4a5a, beardLen=0.08, beardStyle='mustache', hairStyle='fringe', glasses='square', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'rand': dict(  # melena corta oscura
        macro=dict(gender=0.0, age=0.55, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x1a1410, beard=None, robe=0x15151c, robe2=0xc9a24a, beardLen=0, hairStyle='full', longHair=True, hairLen=0.05, makeup=True, fem=True, stockCol=0x1a1a1a, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'jonas': dict(  # pelo blanco, traje
        macro=dict(age=0.8, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xf0f0f0, beard=None, robe=0x2a3a2a, robe2=0x5a7a4a, beardLen=0, hairStyle='full', curls=True, cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    # ---- Conceptos
    'plotino': dict(  # filósofo: barba
        macro=dict(age=0.65, weight=0.38, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xd8b08a, hair=0x5a4a3a, beard=0x5a4a3a, robe=0xe8e0d0, robe2=0x8a6a4a, beardLen=0.9, hairStyle='full', robeStyle='himation'),
    'cavendish': dict(  # duquesa: rizos, vestido
        macro=dict(gender=0.0, age=0.45, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf4dcc8, hair=0x6a3a1a, beard=None, robe=0x6a2a3a, robe2=0xe8d8b0, beardLen=0, hairStyle='full', curls=True, longHair=True, hairLen=0.09, earrings=True, makeup=True, fem=True, stockCol=0xe0c8b0, sleeves='long', collar=True, robeStyle=None),
    'elisabeth': dict(  # princesa: rizos, vestido
        macro=dict(gender=0.0, age=0.35, weight=0.45, height=0.5, muscle=0.4),
        targets={},
        skin=0xf0d8c0, hair=0x2a1a10, beard=None, robe=0x1a1a22, robe2=0xf2efe6, beardLen=0, hairStyle='full', curls=True, longHair=True, hairLen=0.08, necklace=False, makeup=True, fem=True, stockCol=0xe0c8b0, sleeves='long', collar=True, robeStyle=None),
    'berkeley': dict(  # peluca blanca, levita
        macro=dict(age=0.55, weight=0.45, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0xe8e4dc, beard=None, robe=0x1a1a1a, robe2=0xf2efe6, beardLen=0, hairStyle='full', hairVol=0.016, curls=True, longHair=True, hairLen=0.07, wigRolls=True, cravat=True, stockCol=0xe6e2d8, sleeves='long', collar=True, outfit='coat', robeStyle=None),
    'husserl': dict(  # barba blanca, gafas, traje
        macro=dict(age=0.75, weight=0.42, height=0.5, muscle=0.45),
        targets={},
        skin=0xf0d0b0, hair=0x8a8a8a, beard=0xb0aca4, robe=0x2a2a30, robe2=0x4a4a52, beardLen=0.7, hairStyle='fringe', glasses='round', cravat=True, pantsCol=0x2a2a30, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'popper': dict(  # calvo, traje
        macro=dict(age=0.75, weight=0.4, height=0.5, muscle=0.45),
        targets={'ears/l-ear-scale-incr': 0.3, 'ears/r-ear-scale-incr': 0.3},
        skin=0xf0d0b0, hair=0xe8e8e8, beard=None, robe=0x3a3a42, robe2=0x6a6a72, beardLen=0, hairStyle='fringe', cravat=True, pantsCol=0x3a3a40, sleeves='long', collar=True, outfit='suit', robeStyle=None),
    'suarez': dict(  # jesuita: sotana negra
        macro=dict(age=0.6, weight=0.4, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xe8c8a8, hair=0x3a2a1a, beard=None, robe=0x16141a, robe2=0x2a2a30, beardLen=0, hairStyle='short', sleeves='long', collar=True, robeStyle=None),
    # ---- Las cinco vías
    'vias-damasceno': dict(  # monje sirio: capucha, barba
        macro=dict(age=0.7, weight=0.48, height=0.5, muscle=0.45),
        targets={'nose/nose-hump-incr': 0.3, 'nose/nose-scale-vert-incr': 0.2},
        skin=0xc89870, hair=0x3a3a3a, beard=0x6a6a6a, robe=0x2a2228, robe2=0x6a4a2a, beardLen=1.0, hairStyle=None, hat='hood', hoodCol=0x3a2a2a, robeStyle='himation'),
}

S = 0.1  # MakeHuman trabaja en decímetros

def srgb(h):
    c = [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]

def bl(p):  # MH (x, y arriba, z adelante) -> Blender (x, -z, y)
    return Vector((p[0], -p[2], p[1]))

KEEP = ['root', 'spine05', 'spine03', 'spine01', 'neck01', 'head', 'clavicle.L', 'clavicle.R',
        'upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R', 'wrist.L', 'wrist.R',
        'upperleg01.L', 'upperleg01.R', 'lowerleg01.L', 'lowerleg01.R', 'foot.L', 'foot.R']
CHAIN_CHILD = {'root': 'spine05', 'spine05': 'spine03', 'spine03': 'spine01', 'spine01': 'neck01', 'neck01': 'head',
               'clavicle.L': 'upperarm01.L', 'clavicle.R': 'upperarm01.R', 'upperarm01.L': 'lowerarm01.L', 'upperarm01.R': 'lowerarm01.R',
               'lowerarm01.L': 'wrist.L', 'lowerarm01.R': 'wrist.R', 'upperleg01.L': 'lowerleg01.L', 'upperleg01.R': 'lowerleg01.R',
               'lowerleg01.L': 'foot.L', 'lowerleg01.R': 'foot.R'}

def main(name, out):
    look = LOOKS[name]
    r = mhbase.build(look)
    V = r['V'] * S
    body_f = [i for i, g in enumerate(r['G']) if g == 'body']
    used = sorted({v for i in body_f for v in r['F'][i]})
    floor = V[used, 1].min(); V[:, 1] -= floor
    bones = {k: dict(head=b['head'] * S - [0, floor, 0], tail=b['tail'] * S - [0, floor, 0], parent=b['parent']) for k, b in r['bones'].items()}
    # hueso conservado más cercano de cada hueso
    def kept(b):
        while b not in KEEP: b = bones[b]['parent']
        return b
    kmap = {b: kept(b) for b in bones}

    # ---- malla del cuerpo
    remap = {v: i for i, v in enumerate(used)}
    P = V[used]
    me = bpy.data.meshes.new('cuerpo')
    me.from_pydata([bl(p) for p in P], [], [[remap[v] for v in r['F'][i]] for i in body_f])
    uv = me.uv_layers.new(name='UVMap')
    li = 0
    for fi in body_f:
        for t in r['FT'][fi]:
            uv.data[li].uv = r['VT'][t]; li += 1
    for p in me.polygons: p.use_smooth = True
    body = bpy.data.objects.new('cuerpo', me); bpy.context.scene.collection.objects.link(body)
    # pesos fusionados en los huesos conservados
    Wv = np.zeros((len(used), len(KEEP)))
    for b, lst in r['W'].items():
        k = KEEP.index(kmap[b])
        for vi, w in lst:
            if vi in remap: Wv[remap[vi], k] += w
    Wv /= np.maximum(Wv.sum(1, keepdims=True), 1e-9)
    for k, bn in enumerate(KEEP):
        vg = body.vertex_groups.new(name=bn)
        nz = np.nonzero(Wv[:, k] > 1e-4)[0]
        for vi in nz: vg.add([int(vi)], float(Wv[vi, k]), 'REPLACE')

    # ---- esqueleto simplificado
    arm_d = bpy.data.armatures.new('esqueleto'); arm = bpy.data.objects.new('esqueleto', arm_d)
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = {}
    for bn in KEEP:
        e = arm_d.edit_bones.new(bn); h = bones[bn]['head']
        t = bones[CHAIN_CHILD[bn]]['head'] if bn in CHAIN_CHILD else bones[bn]['tail']
        if bn.startswith('wrist'): t = h + (bones[bn]['tail'] - h) * 3.0
        if np.linalg.norm(t - h) < 1e-3: t = h + [0, 0.05, 0]
        e.head = bl(h); e.tail = bl(t); eb[bn] = e
    for bn in KEEP:
        p = bones[bn]['parent']
        if p: eb[bn].parent = eb[kmap[p]]
    bpy.ops.object.mode_set(mode='OBJECT')
    body.parent = arm
    mod = body.modifiers.new('arm', 'ARMATURE'); mod.object = arm

    # ---- pose de reposo: brazos abajo y antebrazos hacia adelante (manos frente a la cintura)
    bpy.ops.object.mode_set(mode='POSE')
    def turn(bn, target_dir, amount=1.0):
        pb = arm.pose.bones[bn]
        bpy.context.view_layer.update()
        cur = (pb.tail - pb.head).normalized()
        q = cur.rotation_difference(Vector(target_dir).normalized())
        q = Quaternion().slerp(q, amount)
        M = arm.matrix_world.inverted() @ Matrix.Translation(pb.head) @ q.to_matrix().to_4x4() @ Matrix.Translation(-pb.head) @ pb.matrix
        pb.matrix = M
        bpy.context.view_layer.update()
    for s in (1, -1):
        L = 'L' if s == 1 else 'R'
        turn(f'upperarm01.{L}', (s * 0.3, 0.05, -1))
        turn(f'lowerarm01.{L}', (s * 0.12, -0.85, -0.45))
        turn(f'wrist.{L}', (s * 0.05, -0.9, -0.3), 0.6)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.modifier_apply(modifier='arm')
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
    # menos polígonos: se reduce el cuerpo (la cabeza menos) antes de sacar de él la ropa
    nv0 = len(body.data.vertices)
    prot = body.vertex_groups.new(name='_proteger')
    hw = np.zeros(nv0)
    for v in body.data.vertices:
        for g in v.groups:
            if body.vertex_groups[g.group].name in ('head',): hw[v.index] += g.weight
    for i in range(nv0): prot.add([i], float(1 - min(1, hw[i]) * 0.8), 'REPLACE')
    d = body.modifiers.new('menos', 'DECIMATE'); d.ratio = look.get('decim', 0.4); d.vertex_group = '_proteger'; d.vertex_group_factor = 1.0; d.use_symmetry = True; d.symmetry_axis = 'X'
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.modifier_apply(modifier='menos')
    if '_proteger' in body.vertex_groups: body.vertex_groups.remove(body.vertex_groups['_proteger'])
    print('cuerpo', nv0, '->', len(body.data.vertices), 'vértices')
    Wv = np.zeros((len(body.data.vertices), len(KEEP)))
    for v in body.data.vertices:
        for g in v.groups:
            nm = body.vertex_groups[g.group].name
            if nm in KEEP: Wv[v.index, KEEP.index(nm)] = g.weight
    Wv /= np.maximum(Wv.sum(1, keepdims=True), 1e-9)
    mod = body.modifiers.new('arm', 'ARMATURE'); mod.object = arm

    # ---- datos para regiones (coordenadas MH en metros: x, y arriba, z adelante)
    me = body.data
    Pb = np.array([[v.co.x, v.co.z, -v.co.y] for v in me.vertices])
    Nb = np.array([[v.normal.x, v.normal.z, -v.normal.y] for v in me.vertices])
    dom = np.array(KEEP)[Wv.argmax(1)]
    wsum = lambda names: Wv[:, [KEEP.index(n) for n in names]].sum(1)
    def bh(bn): return np.array([arm.data.bones[bn].head_local.x, arm.data.bones[bn].head_local.z, -arm.data.bones[bn].head_local.y])
    waist_y = bh('spine03')[1] - 0.02
    hip_y = bh('root')[1]
    neck_y = bh('neck01')[1]
    ARMS = {'upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R', 'wrist.L', 'wrist.R'}
    TORSO = {'root', 'spine05', 'spine03', 'spine01', 'clavicle.L', 'clavicle.R', 'upperleg01.L', 'upperleg01.R'}
    nc = bh('neck01'); hc = bh('head')
    rneck = np.hypot(Pb[:, 0] - nc[0], Pb[:, 2] - nc[2])
    fmin = lambda *f: np.minimum.reduce(f); fmax = lambda *f: np.maximum.reduce(f)
    sm = lambda e0, e1, v: np.clip((v - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((v - e0) / (e1 - e0), 0, 1))
    # campo de la túnica (> 0 dentro): torso y brazo superior, sin cuello, con escote
    long_sl = look.get('sleeves') == 'long'
    if long_sl:
        f_cov = wsum(list(TORSO) + ['upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R']) - 0.5
        f_sleeve = 0.6 - wsum(['wrist.L', 'wrist.R']) * 1.6
    else:
        f_cov = wsum(list(TORSO) + ['upperarm01.L', 'upperarm01.R']) - 0.5
        f_sleeve = wsum(['upperarm01.L', 'upperarm01.R', 'clavicle.L', 'clavicle.R']) - wsum(['lowerarm01.L', 'lowerarm01.R', 'wrist.L', 'wrist.R']) * 3 + 0.2
    f_neck = fmax(rneck - 0.09, (neck_y - 0.075) - Pb[:, 1])
    f_v = fmax(np.abs(Pb[:, 0]) - (0.075 - (neck_y - Pb[:, 1]) * 0.45), nc[2] + 0.02 - Pb[:, 2], (neck_y - 0.13) - Pb[:, 1])
    if look.get('collar'):   # cuello cerrado (sin escote en V), ropa de los siglos XV en adelante
        f_neck = fmax(rneck - 0.075, (neck_y - 0.05) - Pb[:, 1]); f_v = np.ones(len(Pb))
    suit = look.get('outfit') == 'suit'
    tunic_f = fmin(f_cov, f_sleeve, f_neck, f_v, Pb[:, 1] - (hip_y - (0.08 if suit else 0.03)))
    shell_v = tunic_f > 0
    nose_tip = Pb[np.argmax(np.where(Pb[:, 1] > hc[1] - 0.05, Pb[:, 2], -9))]
    mouth_y = nose_tip[1] - 0.034
    eye_y = hc[1] + 0.028
    edges = {}
    for p in me.polygons:   # vecinos por cara (incluye diagonales de los cuadriláteros)
        vs_ = list(p.vertices)
        for a_ in vs_:
            edges.setdefault(a_, set()).update(u for u in vs_ if u != a_)

    def shell(field, off, name, color, thick=0, extra=None, decim=1, strands=None):
        """Cáscara sobre la piel donde field > 0; el borde se corta donde field = 0 (sin escalones)."""
        inside = field > 0
        fsel = [i for i, p in enumerate(me.polygons) if any(inside[v] for v in p.vertices)]
        vs = sorted({v for i in fsel for v in me.polygons[i].vertices}); rm = {v: i for i, v in enumerate(vs)}
        P0 = Pb[vs].copy(); N0 = Nb[vs].copy()
        for j, v in enumerate(vs):
            if inside[v]: continue
            pts, nrm = [], []
            for u in edges[v]:
                if inside[u] and u in rm:
                    t = field[v] / (field[v] - field[u]); pts.append(Pb[v] + t * (Pb[u] - Pb[v])); nrm.append(Nb[v] + t * (Nb[u] - Nb[v]))
            if pts: P0[j] = np.mean(pts, 0); N0[j] = np.mean(nrm, 0)
        N0 /= np.linalg.norm(N0, axis=1, keepdims=True)
        Q = P0 + N0 * (off if np.isscalar(off) else off[vs][:, None])
        if extra is not None: Q = extra(np.array(vs), Q, P0, N0)
        m2 = bpy.data.meshes.new(name)
        m2.from_pydata([bl(q) for q in Q], [], [[rm[v] for v in me.polygons[i].vertices] for i in fsel])
        uvs = m2.uv_layers.new(name='UVMap'); li = 0
        for i in fsel:
            for k in range(len(me.polygons[i].vertices)):
                uvs.data[li].uv = me.uv_layers[0].data[me.polygons[i].loop_start + k].uv; li += 1
        if strands is not None:   # UV cilíndrico: los pelos caen en vertical
            for p in m2.polygons:
                for k, lv in enumerate(p.vertices):
                    q = Q[lv]; uvs.data[p.loop_start + k].uv = (math.atan2(q[0], q[2] - strands[2]) * 3.2 + 0.5, q[1] * 9)
        for p in m2.polygons: p.use_smooth = True
        o = bpy.data.objects.new(name, m2); bpy.context.scene.collection.objects.link(o)
        for vg in body.vertex_groups: o.vertex_groups.new(name=vg.name)
        for j, v in enumerate(vs):
            for g in me.vertices[v].groups: o.vertex_groups[g.group].add([j], g.weight, 'REPLACE')
        if decim < 1:
            d = o.modifiers.new('menos', 'DECIMATE'); d.ratio = decim
        if thick:
            s_ = o.modifiers.new('grosor', 'SOLIDIFY'); s_.thickness = thick; s_.offset = -1
        o.parent = arm; a = o.modifiers.new('arm', 'ARMATURE'); a.object = arm
        mat(o, name, color, hairtex=strands is not None)
        return o, vs

    # túnica (chiton) ajustada al torso y mangas cortas
    def lap(vs, Q, it=10, zone=None):
        """tela que cae: suaviza la cáscara (en mujeres, para no marcar el pecho)"""
        loc = {v: i for i, v in enumerate(vs)}
        nb = [[loc[u] for u in edges.get(v, ()) if u in loc] for v in vs]
        w = np.ones(len(vs)) if zone is None else zone[np.array(vs)]
        for _ in range(it):
            avg = np.array([Q[n].mean(0) if n else Q[i] for i, n in enumerate(nb)])
            Q = Q + (avg - Q) * (0.6 * w)[:, None]
        return Q
    chest = sm(waist_y + 0.05, waist_y + 0.12, Pb[:, 1]) * (1 - sm(neck_y - 0.09, neck_y - 0.05, Pb[:, 1])) * sm(bh('root')[2] - 0.01, bh('root')[2] + 0.06, Pb[:, 2]) * (1 - sm(0.09, 0.13, np.abs(Pb[:, 0]))) if look.get('fem') else None
    fem_x = (lambda vs, Q, P0, N0: lap(vs, Q + N0 * (0.012 * chest[np.array(vs)])[:, None], 14, chest)) if look.get('fem') else None
    tunic, tunic_vs = shell(tunic_f, 0.014, 'tunica', look['robe'], extra=fem_x)

    # falda colgante (de la cintura a los tobillos): radio por ángulo, que nunca se estrecha hacia abajo
    cx, cz = bh('root')[0], bh('root')[2] + 0.01
    leg_v = np.isin(dom, list(TORSO | {'lowerleg01.L', 'lowerleg01.R', 'foot.L', 'foot.R'}))
    NA, NR = 40, 30
    knee_y = bh('lowerleg01.L')[1]
    coat = look.get('outfit') == 'coat'
    y_top, y_bot = waist_y + 0.05, (knee_y - 0.03 if coat else 0.045)
    ys = np.linspace(y_top, y_bot, NR); th = np.linspace(0, 2 * np.pi, NA, endpoint=False)
    ang = np.arctan2(Pb[:, 2] - cz, Pb[:, 0] - cx); rad = np.hypot(Pb[:, 0] - cx, Pb[:, 2] - cz)
    R = np.zeros((NR, NA)); prev = None
    rng = np.random.default_rng(7)
    ph = rng.uniform(0, 6.28, 6)
    for i, y in enumerate(ys):
        band = leg_v & (np.abs(Pb[:, 1] - y) < 0.035)
        rr = np.full(NA, 0.05)
        if band.any():
            for j, a in enumerate(th):
                d = np.abs((ang[band] - a + np.pi) % (2 * np.pi) - np.pi)
                sel = d < 0.35
                if sel.any(): rr[j] = rad[band][sel].max()
        rr = np.maximum(rr, np.convolve(np.r_[rr[-3:], rr, rr[:3]], np.ones(7) / 7, 'valid'))
        rr += 0.03
        if prev is not None: rr = np.maximum(rr, prev)
        prev = rr.copy(); R[i] = rr
    for i in range(NR):  # caída: un poco de vuelo y pliegues verticales más marcados abajo
        t = i / (NR - 1)
        R[i] += 0.035 * t ** 1.6
        R[i] *= 1 + 0.5 * (0.015 + 0.05 * t) * (1.2 + np.sin(th * 9 + ph[0] + t * 0.8) * 0.6 + np.sin(th * 5 + ph[1]) * 0.4 + np.sin(th * 15 + ph[2]) * 0.2)
    sv = [bl((cx + R[i, j] * math.cos(a), ys[i] + 0.006 * math.sin(a * 4 + ph[3]) * (i / NR), cz + R[i, j] * math.sin(a))) for i in range(NR) for j, a in enumerate(th)]
    sf = [[i * NA + j, i * NA + (j + 1) % NA, (i + 1) * NA + (j + 1) % NA, (i + 1) * NA + j] for i in range(NR - 1) for j in range(NA)]
    m3 = bpy.data.meshes.new('falda'); m3.from_pydata(sv, [], sf)
    for p in m3.polygons: p.use_smooth = True
    skirt = bpy.data.objects.new('falda', m3); bpy.context.scene.collection.objects.link(skirt)
    for vg in body.vertex_groups: skirt.vertex_groups.new(name=vg.name)
    skirt.vertex_groups['root'].add(list(range(len(sv))), 1.0, 'REPLACE')
    skirt.parent = arm; a = skirt.modifiers.new('arm', 'ARMATURE'); a.object = arm
    mat(skirt, 'falda', look['robe'])
    if suit:   # traje: sin faldón; pantalón y zapatos
        bpy.data.objects.remove(skirt, do_unlink=True)
        footw_ = wsum(['foot.L', 'foot.R'])
        pants_f = fmin((hip_y + 0.03) - Pb[:, 1], 0.4 - footw_, 0.3 - wsum(list(ARMS)))
        shoe_f2 = fmin(footw_ - 0.4, 0.11 - Pb[:, 1])
        def pants_shape(vs, Q, P0, N0): return lap(vs, Q, 3)
        shell(pants_f, 0.011, 'pantalon', look.get('pantsCol', 0x2a2a30), extra=pants_shape)
        shell(shoe_f2, 0.007, 'zapatos', look.get('shoeCol', 0x1e1a18), extra=lambda vs, Q, P0, N0: lap(vs, Q, 3))

    if coat:   # medias y zapatos bajo el faldón de la casaca
        legw = wsum(['lowerleg01.L', 'lowerleg01.R', 'upperleg01.L', 'upperleg01.R', 'foot.L', 'foot.R'])
        footw = wsum(['foot.L', 'foot.R'])
        stock_f = fmin(legw - 0.5, (y_bot + 0.06) - Pb[:, 1], 0.4 - footw)
        shoe_f = fmin(footw - 0.4, 0.075 - Pb[:, 1])
        shell(stock_f, 0.003, 'medias', look.get('stockCol', 0xe6e2d8))
        shell(shoe_f, 0.005, 'zapatos', look.get('shoeCol', 0x1e1a18))
    # cinturón
    yb = waist_y + 0.035; i0 = int(np.argmin(np.abs(ys - yb)))
    bmb = bmesh.new()
    ring = [bl((cx + (R[i0, j] + 0.006) * math.cos(a), yb, cz + (R[i0, j] + 0.006) * math.sin(a))) for j, a in enumerate(th)]
    for k in range(4):
        pass
    verts = []
    for j, a in enumerate(th):
        for k in range(6):
            b2 = 2 * np.pi * k / 6
            rr = R[i0, j] + 0.004 + 0.007 * (1 + math.cos(b2))
            verts.append(bmb.verts.new(bl((cx + rr * math.cos(a), yb + 0.012 * math.sin(b2), cz + rr * math.sin(a)))))
    for j in range(NA):
        for k in range(6):
            bmb.faces.new([verts[j * 6 + k], verts[j * 6 + (k + 1) % 6], verts[((j + 1) % NA) * 6 + (k + 1) % 6], verts[((j + 1) % NA) * 6 + k]])
    m4 = bpy.data.meshes.new('cinto'); bmb.to_mesh(m4); bmb.free()
    for p in m4.polygons: p.use_smooth = True
    belt = bpy.data.objects.new('cinto', m4); bpy.context.scene.collection.objects.link(belt)
    for vg in body.vertex_groups: belt.vertex_groups.new(name=vg.name)
    belt.vertex_groups['root'].add(list(range(len(m4.vertices))), 1.0, 'REPLACE')
    belt.parent = arm; a = belt.modifiers.new('arm', 'ARMATURE'); a.object = arm
    mat(belt, 'cinto', look['robe2'])
    if coat or suit: bpy.data.objects.remove(belt, do_unlink=True)

    # himation: banda diagonal del hombro izquierdo a la cadera derecha, sobre la túnica
    if look.get('robeStyle') == 'himation':
        A = bh('clavicle.L') + [0.07, 0.07, 0]; B = np.array([-0.2, hip_y - 0.04, cz])
        Lb = np.linalg.norm(B - A); u = (B - A) / Lb
        d = Pb - A; along = d @ u; perp = d - np.outer(along, u)
        w = 0.11 + 0.05 * np.clip(along / Lb, 0, 1)
        him_f = fmin(tunic_f + 0.05, w - np.hypot(perp[:, 0], perp[:, 1]), along + 0.2, Pb[:, 1] - (waist_y + 0.045))
        def fold(vs, Q, P0, N0):
            al = (P0 - A) @ u; Q = Q + N0 * (0.006 * np.sin(al * 55) + 0.004 * np.sin(al * 23 + 1))[:, None]
            return fem_x(vs, Q, P0, N0) if fem_x else Q
        shell(him_f, 0.03, 'himation', look['robe2'], extra=fold)

    # ---- cabeza: barba y pelo como cáscaras sobre la piel
    w_head = wsum(['head', 'neck01'])
    chin = Pb[np.argmin(np.where((w_head > 0.5) & (np.abs(Pb[:, 0]) < 0.01) & (Pb[:, 2] > hc[2] + 0.03), Pb[:, 1], 9))]
    f_lip = fmax(np.abs(Pb[:, 0]) - 0.019, np.abs(Pb[:, 1] - (mouth_y - 0.011)) - 0.0045, (nose_tip[2] - 0.045) - Pb[:, 2])
    ax = np.abs(Pb[:, 0])
    bump = np.exp(-((ax - 0.045) / 0.016) ** 2)
    y_line = nose_tip[1] - 0.012 - 0.022 * bump + 0.06 * sm(0.055, 0.078, ax)   # bigote, mejillas despejadas, patillas
    beard_f = fmin(w_head - 0.3, y_line - Pb[:, 1],
                   Pb[:, 2] - (hc[2] - 0.035) + (eye_y - Pb[:, 1]) * 0.15, Pb[:, 1] - (neck_y - 0.045), f_lip,
                   Pb[:, 2] - (hc[2] + 0.004) + 1.5 * np.clip((hc[1] + 0.005) - Pb[:, 1], 0, 1))   # patilla delante de la oreja
    def beard_shape(vs, Q, P0, N0):
        q = Q.copy(); p = P0
        low = np.clip((mouth_y - 0.01 - p[:, 1]) / 0.05, 0, 1)
        front = np.clip((p[:, 2] - hc[2] + 0.01) / 0.07, 0, 1)
        L_ = 0.075 * look['beardLen']
        q += N0 * (0.012 * low * front)[:, None]
        q[:, 1] -= L_ * (low * front) ** 1.5
        zc = chin[2] + 0.012
        q[:, 2] = np.where(p[:, 1] < mouth_y - 0.006, np.maximum(q[:, 2], zc - 0.55 * np.maximum(0, chin[1] - q[:, 1]) - (1 - front) * 0.06), q[:, 2])
        q += N0 * (0.002 * np.sin(p[:, 0] * 150 + p[:, 1] * 40) * np.sin(p[:, 1] * 110) + 0.002)[:, None]
        return q
    bst = look.get('beardStyle')
    if bst in ('mustache', 'chevron', 'walrus'):
        must_ = fmin(Pb[:, 1] - (mouth_y + 0.004), 0.031 - np.abs(Pb[:, 0])) if bst != 'walrus' else fmin(Pb[:, 1] - (mouth_y - 0.012 + 0.25 * np.maximum(0, 0.03 - np.abs(Pb[:, 0]))), 0.042 - np.abs(Pb[:, 0]))
        tuft_ = fmin(0.017 - np.abs(Pb[:, 0]), (mouth_y - 0.016) - Pb[:, 1]) if bst == 'chevron' else -np.ones(len(Pb))
        beard_f = fmin(beard_f, fmax(must_, tuft_))
    if look.get('beard') is not None: shell(beard_f, 0.009 if look['beardLen'] > 0.4 else (0.009 if bst == 'walrus' else 0.0025 if bst else 0.006), 'barba', look['beard'], extra=beard_shape, strands=hc)
    ear_y = hc[1] + 0.035
    if look.get('hairStyle') == 'fringe':
        hair_f = fmin(w_head - 0.4, Pb[:, 1] - (hc[1] - 0.005), (ear_y + 0.045 + np.clip(hc[2] - Pb[:, 2], 0, 0.1) * 0.5) - Pb[:, 1],
                      (hc[2] - 0.012) - Pb[:, 2] + 0.6 * np.clip(Pb[:, 1] - (ear_y + 0.03), 0, 1), np.hypot(Pb[:, 0], Pb[:, 2] - hc[2]) - 0.055)
        def hair_shape(vs, Q, P0, N0):
            p = P0; return Q + N0 * (0.002 * np.sin(p[:, 1] * 90 + p[:, 0] * 50) + 0.008)[:, None]
        shell(hair_f, 0.012, 'pelo', look['hair'], extra=hair_shape, strands=hc)
    elif look.get('hairStyle') in ('full', 'short'):
        full = look['hairStyle'] == 'full'
        hl = eye_y + (0.07 if full else 0.075) - (0.012 if look.get('fem') else 0)   # línea del pelo en la frente
        back = hc[1] - (0.045 if full else 0.02)         # hasta dónde baja por la nuca
        fz = (w_head > 0.5) & (np.abs(Pb[:, 0]) < 0.02) & (Pb[:, 1] > eye_y + 0.03) & (Pb[:, 1] < eye_y + 0.08)
        zfr = Pb[fz, 2].max() - 0.01                     # frente de la frente: más atrás, la línea del pelo baja hacia la sien
        behind_ear = (ear_y + 0.03) - Pb[:, 1] + 1.2 * np.clip(hc[2] - 0.012 - Pb[:, 2], 0, 1)  # sobre la oreja, no delante
        hair_f = fmin(w_head - 0.4, Pb[:, 1] - back,
                      Pb[:, 1] - (hl + 0.3 * np.abs(Pb[:, 0]) - 0.85 * np.clip(zfr - Pb[:, 2], 0, 0.15)) + 0.003 * np.sin(Pb[:, 0] * 160 + Pb[:, 2] * 90),
                      fmax(Pb[:, 1] - (ear_y + (0.0 if look.get('longHair') else 0.04)), (hc[2] - 0.035) - Pb[:, 2]))
        vol = look.get('hairVol', 0.008 if full else 0.004)
        def hair_shape(vs, Q, P0, N0):
            p = P0; up = np.clip((p[:, 1] - hc[1]) / 0.1, 0, 1)
            wave = 0.0065 * (np.sin(p[:, 1] * 70 + p[:, 0] * 40) * np.sin(p[:, 2] * 65 - p[:, 0] * 30) + 0.4) if look.get('curls') else 0.0015 * np.sin(p[:, 1] * 90 + p[:, 0] * 50)
            taper = np.clip(hair_f[vs] / 0.045, 0, 1)   # más delgado en los bordes: sin casco
            return Q + N0 * (wave * taper + vol * taper * (0.5 + 0.5 * up))[:, None]
        shell(hair_f, 0.004, 'pelo', look['hair'], extra=hair_shape, strands=hc)

    # ---- piezas rígidas pegadas a la cabeza (corona de laurel, turbante, melena larga)
    headpts = w_head > 0.45
    def head_r(y, phis, extra=0.0, band=0.012):
        """radio de la cabeza (desde el eje de la cabeza) a la altura y, para cada ángulo (0 = de frente)."""
        sel = headpts & (np.abs(Pb[:, 1] - y) < band)
        if sel.sum() < 8: sel = headpts & (np.abs(Pb[:, 1] - y) < band * 3)
        cx_, cz_ = hc[0], hc[2] - 0.01
        a = np.arctan2(Pb[sel, 0] - cx_, Pb[sel, 2] - cz_); r = np.hypot(Pb[sel, 0] - cx_, Pb[sel, 2] - cz_)
        out = np.full(len(phis), r.max() if len(r) else 0.08)
        for j, ph in enumerate(phis):
            d = np.abs((a - ph + np.pi) % (2 * np.pi) - np.pi); m = d < 0.3
            if m.any(): out[j] = r[m].max()
        out = np.maximum(out, np.convolve(np.r_[out[-2:], out, out[:2]], np.ones(5) / 5, 'valid'))
        return out + extra, cx_, cz_
    def rigid(verts, faces, name, color, bone='head', uvf=None, hairtex=False, rough=None):
        m_ = bpy.data.meshes.new(name); m_.from_pydata([bl(v) for v in verts], [], faces)
        if uvf is not None:
            uvs = m_.uv_layers.new(name='UVMap')
            for p in m_.polygons:
                for k, lv in enumerate(p.vertices): uvs.data[p.loop_start + k].uv = uvf(np.asarray(verts[lv]))
        for p in m_.polygons: p.use_smooth = True
        o = bpy.data.objects.new(name, m_); bpy.context.scene.collection.objects.link(o)
        for vg in body.vertex_groups: o.vertex_groups.new(name=vg.name)
        o.vertex_groups[bone].add(list(range(len(verts))), 1.0, 'REPLACE')
        o.parent = arm; a_ = o.modifiers.new('arm', 'ARMATURE'); a_.object = arm
        mat(o, name, color, hairtex=hairtex, rough=rough)
        return o
    def tube_ring(y, R, cx_, cz_, phis, tube, nt=7, tilt=0.0):
        vs_, fs_ = [], []
        NA_ = len(phis)
        for j, ph in enumerate(phis):
            c = np.array([cx_ + R[j] * math.sin(ph), y + tilt * math.cos(ph), cz_ + R[j] * math.cos(ph)])
            out_ = np.array([math.sin(ph), 0, math.cos(ph)])
            for k in range(nt):
                b2 = 2 * math.pi * k / nt
                vs_.append(c + out_ * tube * math.cos(b2) + np.array([0, tube * math.sin(b2), 0]))
        for j in range(NA_):
            for k in range(nt):
                fs_.append([j * nt + k, j * nt + (k + 1) % nt, ((j + 1) % NA_) * nt + (k + 1) % nt, ((j + 1) % NA_) * nt + k])
        return vs_, fs_
    hair_vol = {'full': 0.014, 'short': 0.008}.get(look.get('hairStyle'), 0.004)
    hat = look.get('hat')
    if hat == 'band' and look.get('bandShell'):   # cinta ceñida a la cabeza (sobre el pelo)
        yl = eye_y + look.get('bandUp', 0.045)
        band_f = fmin(look.get('bandW', 0.0065) - np.abs(Pb[:, 1] - yl), wsum(['head']) - 0.5)
        shell(band_f, hair_vol + 0.006, 'cinta', look.get('bandCol', 0x8a2a22), extra=lambda vs, Q, P0, N0: lap(vs, Q, 4))
    elif hat == 'band':
        NA_ = 40; phis = np.linspace(0, 2 * np.pi, NA_, endpoint=False)
        yl = eye_y + look.get('bandUp', 0.045); bw_ = look.get('bandW', 0.0045)
        R, cx_, cz_ = head_r(yl, phis, bw_ + look.get('bandOut', 0.0))
        V_, F_ = tube_ring(yl, R, cx_, cz_, phis, bw_, 6, tilt=0.010)
        rigid(V_, F_, 'cinta', look.get('bandCol', 0x8a2a22), rough=0.8)
    elif hat == 'laurel':
        NA_ = 34; phis = np.linspace(0, 2 * np.pi, NA_, endpoint=False)
        yl = eye_y + 0.05
        R, cx_, cz_ = head_r(yl, phis, hair_vol + 0.004)
        V_, F_ = [], []
        rng_ = np.random.default_rng(5)
        for j, ph in enumerate(phis):
            if abs(((ph + np.pi) % (2 * np.pi)) - np.pi) < 0.25: continue   # se abre sobre la frente
            for side in (1, -1):
                c = np.array([cx_ + (R[j] + 0.003) * math.sin(ph), yl + 0.012 * math.cos(ph) + side * 0.003, cz_ + (R[j] + 0.003) * math.cos(ph)])
                t = np.array([math.cos(ph), 0.0, -math.sin(ph)])        # tangente
                up = np.array([0, 1.0, 0]) * side; out_ = np.array([math.sin(ph), 0, math.cos(ph)])
                d_ = t * (1.0 if math.sin(ph) > 0 else -1.0) * 0.8 + up * 0.5 + out_ * 0.12; d_ /= np.linalg.norm(d_)
                L, W = 0.028 + rng_.uniform(-0.003, 0.003), 0.0105
                w_ = np.cross(d_, out_); w_ /= np.linalg.norm(w_)
                b0 = len(V_)
                V_ += [c, c + d_ * L * 0.5 + w_ * W, c + d_ * L, c + d_ * L * 0.5 - w_ * W, c + d_ * L * 0.5 + out_ * 0.002]
                F_ += [[b0, b0 + 1, b0 + 4], [b0 + 1, b0 + 2, b0 + 4], [b0 + 2, b0 + 3, b0 + 4], [b0 + 3, b0, b0 + 4]]
        rigid(V_, F_, 'laurel', look.get('laurelCol', 0x4a7a2a), rough=0.6)
    elif hat == 'turban':
        tcol = look.get('turbanCol', 0xf4efe2)
        tur_f = fmin(w_head - 0.4, Pb[:, 1] - (eye_y + 0.028 - 0.02 * np.clip((hc[2] + 0.02) - Pb[:, 2], 0, 1) * 4))
        def tur_shape(vs, Q, P0, N0):
            p = P0; up = np.clip((p[:, 1] - eye_y) / 0.14, 0, 1)
            fold_ = 0.004 * np.sin((p[:, 1] - p[:, 0] * 0.6) * 160) + 0.003 * np.sin((p[:, 1] + p[:, 0] * 0.8) * 110)
            return Q + N0 * (0.012 + 0.022 * up + fold_)[:, None]
        shell(tur_f, 0.0, 'turbante', tcol, extra=tur_shape)
        NA_ = 36; phis = np.linspace(0, 2 * np.pi, NA_, endpoint=False)
        V_, F_ = [], []
        for k_, (dy, tb) in enumerate(((0.032, 0.012), (0.054, 0.012), (0.076, 0.011))):
            yk = eye_y + dy
            R, cx_, cz_ = head_r(yk, phis, 0.007 + 0.005 * k_)
            vs_, fs_ = tube_ring(yk, R, cx_, cz_, phis, tb, 7, tilt=(-0.012 if k_ % 2 else 0.012))
            F_ += [[a + len(V_) for a in f] for f in fs_]; V_ += vs_
        rigid(V_, F_, 'turbante2', tcol)
    def curtain(name, color, a0, a1, y_top, length, extra, flare=0.012, side_len=0.0, hairtex=True):
        # tela o pelo que cae por detrás de la cabeza (lados más cortos para no cruzar los hombros)
        NA_, NR_ = 26, 16
        phis = np.linspace(math.radians(a0), math.radians(a1), NA_)
        V_ = []
        for j, ph in enumerate(phis):
            back_ = (1 + math.cos(ph - math.pi)) / 2            # 1 atrás, 0 al lado
            y_bot = (neck_y + 0.01) - length * back_ ** 0.9 - side_len * (1 - back_)
            prevR = 0
            for i in range(NR_):
                t = i / (NR_ - 1); y = y_top + (y_bot - y_top) * t
                R, cx_, cz_ = head_r(min(y, hc[1] + 0.06), np.array([ph]), extra)
                r_ = max(R[0], prevR) + flare * t ** 1.5; prevR = r_
                V_.append(np.array([cx_ + r_ * math.sin(ph), y + 0.004 * math.sin(ph * 9 + t * 3), cz_ + r_ * math.cos(ph)]))
        F_ = [[j * NR_ + i, j * NR_ + i + 1, (j + 1) * NR_ + i + 1, (j + 1) * NR_ + i] for j in range(NA_ - 1) for i in range(NR_ - 1)]
        rigid(V_, F_, name, color, uvf=(lambda q: (math.atan2(q[0], q[2] - hc[2]) * 3.2 + 0.5, q[1] * 9)) if hairtex else None, hairtex=hairtex, rough=None if hairtex else 0.9)
    if look.get('longHair'):
        a0_, a1_ = (112, 248) if look.get('wigRolls') else (78, 282)
        curtain('melena', look['hair'], a0_, a1_, ear_y + 0.035, look.get('hairLen', 0.16), hair_vol + 0.006)
    if hat in ('hood', 'veil'):
        # capucha (o toca de monja): cubre cabeza, cuello y hombros y deja la cara abierta
        w_neck = wsum(['neck01'])
        f_top, f_bot = eye_y + (0.055 if hat == 'hood' else 0.045), chin[1] - 0.012
        fc_y = (f_top + f_bot) / 2
        oval = (Pb[:, 0] / 0.066) ** 2 + ((Pb[:, 1] - fc_y) / ((f_top - f_bot) / 2)) ** 2 - 1
        out_face = fmax(oval, (hc[2] - 0.0) - Pb[:, 2])
        torso_v = np.isin(dom, list(TORSO))
        cape = fmin(np.where(torso_v, 1.0, -1.0), Pb[:, 1] - (neck_y - (0.10 if hat == 'hood' else 0.06)), 0.19 - np.abs(Pb[:, 0]))
        hood_f = fmin(fmax(w_head + w_neck - 0.3, cape), out_face)
        top_y = hc[1] + 0.09
        def hood_shape(vs, Q, P0, N0):
            up = np.clip((P0[:, 1] - eye_y) / 0.1, 0, 1); bk = np.clip((hc[2] - P0[:, 2]) / 0.1, 0, 1)
            nk = 1 - np.clip((P0[:, 1] - (neck_y - 0.04)) / 0.06, 0, 1)
            edge = np.clip(oval[vs] / 0.8, 0, 1) if True else 1
            edge = np.where(P0[:, 2] > hc[2], edge, 1.0)
            base = (0.016 + 0.02 * up + 0.012 * bk) if hat == 'hood' else (0.011 + 0.008 * up)
            ear_ = sm(0.05, 0.068, np.abs(P0[:, 0])) * (1 - sm(0.02, 0.05, np.abs(P0[:, 1] - ear_y)))
            Q = Q + N0 * ((0.006 + (base - 0.006) * edge) + 0.012 * nk * (hat == 'hood') + 0.014 * ear_)[:, None]
            return lap(vs, Q, 8)
        hcol = look.get('hoodCol', look['robe'])
        shell(hood_f, 0.0, 'capucha', hcol if hat == 'hood' else look.get('wimpleCol', 0xf2efe8), extra=hood_shape)
        if hat == 'veil':
            vtop_f = fmin(w_head - 0.4, Pb[:, 1] - (eye_y + 0.04) + 0.5 * np.clip(hc[2] - Pb[:, 2], 0, 0.2))
            def vtop_shape(vs, Q, P0, N0):
                return lap(vs, Q + N0 * (0.024 + 0.01 * np.clip((P0[:, 1] - eye_y) / 0.1, 0, 1))[:, None], 6)
            shell(vtop_f, 0.0, 'velo2', look.get('veilCol', look['robe2']), extra=vtop_shape)
            curtain('velo', look.get('veilCol', look['robe2']), 62, 298, hc[1] + 0.1, 0.24, 0.02, flare=0.016, side_len=0.05, hairtex=False)
    if hat == 'mitre':
        NA_, NT_ = 40, 14; phis = np.linspace(0, 2 * np.pi, NA_, endpoint=False)
        yb = eye_y + 0.045
        R, cx_, cz_ = head_r(yb, phis, 0.008)
        Hm = 0.2; V_ = []
        for i in range(NT_):
            t = i / (NT_ - 1)
            for j, ph in enumerate(phis):
                sx = math.sin(ph); cz = math.cos(ph)
                x = cx_ + R[j] * sx * (1 + 0.12 * t)
                z = cz_ + R[j] * cz * (1 - t ** 1.7)
                y = yb + Hm * t * (1 - 0.5 * abs(sx) * t)
                V_.append(np.array([x, y, z]))
        F_ = [[i * NA_ + j, i * NA_ + (j + 1) % NA_, (i + 1) * NA_ + (j + 1) % NA_, (i + 1) * NA_ + j] for i in range(NT_ - 1) for j in range(NA_)]
        rigid(V_, F_, 'mitra', look.get('mitreCol', 0xefe6cf), rough=0.7)
        V2_, F2_ = tube_ring(yb + 0.008, R + 0.002, cx_, cz_, phis, 0.008, 6)
        rigid(V2_, F2_, 'mitra2', look.get('mitreBand', 0xc9a23a), rough=0.5)
        # franja vertical dorada al frente
        V3_ = []
        for i in range(NT_):
            t = i / (NT_ - 1); y = yb + Hm * t * 0.98; z = cz_ + R[0] * (1 - t ** 1.7) + 0.003
            V3_ += [np.array([cx_ - 0.011, y, z]), np.array([cx_ + 0.011, y, z])]
        F3_ = [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(NT_ - 1)]
        rigid(V3_, F3_, 'mitra3', look.get('mitreBand', 0xc9a23a), rough=0.5)

    if look.get('ruff'):   # gola blanca plisada
        NA_ = 72; phis = np.linspace(0, 2 * np.pi, NA_, endpoint=False)
        yr = neck_y - 0.022
        selr = (np.abs(Pb[:, 1] - yr) < 0.012) & (wsum(['neck01', 'spine05', 'clavicle.L', 'clavicle.R', 'head']) > 0.3)
        r0 = np.percentile(rneck[selr], 70) if selr.any() else 0.06
        R = np.full(NA_, min(r0, 0.07) + 0.022) + 0.006 * np.sin(phis * 24)
        V_, F_ = tube_ring(yr, R, nc[0], nc[2], phis, 0.017, 8)
        rigid(V_, F_, 'gola', look.get('ruffCol', 0xf4f2ec), bone='neck01', rough=0.85)
    if look.get('cravat'):   # cuello de camisa blanco y corbatín
        NA_ = 48; phis = np.linspace(0, 2 * np.pi, NA_, endpoint=False)
        yr = neck_y - 0.03
        selr = (np.abs(Pb[:, 1] - yr) < 0.012) & (wsum(['neck01', 'spine05', 'clavicle.L', 'clavicle.R', 'head']) > 0.3)
        r0 = np.percentile(rneck[selr], 70) if selr.any() else 0.06
        R = np.full(NA_, min(r0, 0.068) + 0.006)
        V_, F_ = tube_ring(yr, R, nc[0], nc[2], phis, 0.012, 8)
        rigid(V_, F_, 'cuello', 0xf4f2ec, bone='neck01', rough=0.85)
        V2_, F2_ = tube_ring(yr - 0.018, np.full(NA_, 0.012), nc[0], nc[2] + min(r0, 0.068) + 0.012, phis, 0.008, 6)
        rigid(V2_, F2_, 'corbata', look.get('cravatCol', 0x1a1a1a), bone='neck01', rough=0.7)
    if look.get('badge'):   # escudo redondo en el pecho (monja)
        yb_ = neck_y - look.get('badgeDown', 0.12)
        selb = (np.abs(Pb[:, 0]) < 0.04) & (np.abs(Pb[:, 1] - yb_) < 0.025) & (wsum(list(ARMS)) < 0.1)
        vi_ = np.where(selb)[0][np.argmax(Pb[selb, 2])]
        bone_ = max(['spine01', 'spine03', 'spine05'], key=lambda b_: wsum([b_])[vi_])
        c_ = Pb[vi_] + np.array([0, 0, 0.022]); rr = look.get('badgeR', 0.045); nb = 24
        V_ = [list(c_ + np.array([0, 0, 0.004]))] + [list(c_ + np.array([rr * math.cos(2 * math.pi * k / nb), rr * math.sin(2 * math.pi * k / nb), 0])) for k in range(nb)]
        F_ = [[0, 1 + k, 1 + (k + 1) % nb] for k in range(nb)]
        rigid(V_, F_, 'escudo', look.get('badgeCol', 0xc8a24a), bone=bone_, rough=0.5)
    if look.get('earrings'):   # orejeras / aros de oro
        for sd in (1, -1):
            sel_ = headpts & (np.abs(Pb[:, 1] - (ear_y - 0.025)) < 0.012) & (Pb[:, 0] * sd > 0)
            if not sel_.any(): continue
            vi_ = np.where(sel_)[0][np.argmax(Pb[sel_, 0] * sd)]
            c_ = Pb[vi_] + np.array([sd * 0.006, 0, 0]); rr = look.get('earR', 0.013); nb = 16
            V_ = [list(c_ + np.array([sd * 0.004, 0, 0]))] + [list(c_ + np.array([0, rr * math.cos(2 * math.pi * k / nb), rr * math.sin(2 * math.pi * k / nb)])) for k in range(nb)]
            F_ = [[0, 1 + k, 1 + (k + 1) % nb] if sd > 0 else [0, 1 + (k + 1) % nb, 1 + k] for k in range(nb)]
            rigid(V_, F_, 'aro', look.get('earCol', 0xd8b048), rough=0.35)
    if look.get('necklace'):   # collar de plata
        NA_ = 48; phis = np.linspace(0, 2 * np.pi, NA_, endpoint=False)
        yr = neck_y - 0.045
        selr = (np.abs(Pb[:, 1] - yr) < 0.012) & (wsum(['neck01', 'spine01', 'clavicle.L', 'clavicle.R', 'head']) > 0.3)
        r0 = np.percentile(rneck[selr], 70) if selr.any() else 0.06
        V_, F_ = tube_ring(yr, np.full(NA_, min(r0, 0.075) + 0.016), nc[0], nc[2], phis, 0.005, 6, tilt=0.03)
        rigid(V_, F_, 'collar', look.get('neckCol', 0xd0d4d8), bone='neck01', rough=0.3)
    if look.get('bun'):   # moño atrás
        V_, F_ = [], []; cB = hc + np.array([0, look.get('bunUp', 0.135), look.get('bunBack', -0.03)]); rB = look.get('bunR', 0.05); fl_ = look.get('bunFlat', 0.6); nu, nv = 12, 8
        for i in range(nv + 1):
            th_ = math.pi * i / nv
            for j in range(nu):
                ph_ = 2 * math.pi * j / nu; V_.append(cB + rB * np.array([math.sin(th_) * math.cos(ph_) * 1.1, math.cos(th_) * fl_, math.sin(th_) * math.sin(ph_) * 1.1]))
        F_ = [[i * nu + j, i * nu + (j + 1) % nu, (i + 1) * nu + (j + 1) % nu, (i + 1) * nu + j] for i in range(nv) for j in range(nu)]
        rigid(V_, F_, 'mono', look.get('bunCol', look['hair']), uvf=lambda q: (math.atan2(q[0], q[2] - hc[2]) * 3.2 + 0.5, q[1] * 9), hairtex=look.get('bunHair', True), rough=look.get('bunRough'))
    if look.get('wigRolls'):   # rollos de la peluca sobre las orejas
        V_, F_ = [], []
        for sx in (1, -1):
            for k_, dy in enumerate((-0.012, 0.016)):
                yk = ear_y + dy
                R, cx_, cz_ = head_r(yk, np.array([sx * math.pi / 2]), hair_vol - 0.002)
                x0 = cx_ + sx * R[0]
                for i in range(10):
                    zt = hc[2] + 0.025 - 0.085 * i / 9
                    for k in range(8):
                        b2 = 2 * math.pi * k / 8
                        V_.append(np.array([x0 + sx * 0.011 * (1 + math.cos(b2)), yk + 0.011 * math.sin(b2), zt]))
                base_ = len(V_) - 80
                F_ += [[base_ + i * 8 + k, base_ + i * 8 + (k + 1) % 8, base_ + (i + 1) * 8 + (k + 1) % 8, base_ + (i + 1) * 8 + k] for i in range(9) for k in range(8)]
        rigid(V_, F_, 'rulos', look['hair'], uvf=lambda q: (q[2] * 9, q[1] * 9), hairtex=True)

    # ---- textura de piel pintada (cejas, labios, rubor, arrugas, manchas) en el mapa UV de MakeHuman
    eyes = [V[sorted({v for i, gg in enumerate(r['G']) if gg == g for v in r['F'][i]})].mean(0) for g in ('helper-l-eye', 'helper-r-eye')]
    img = paint_skin(me, Pb, Nb, look, dict(hc=hc, nose=nose_tip, mouth_y=mouth_y, eye_y=eye_y, chin=chin, eyes=eyes))
    mat(body, 'piel', look['skin'], tex=img)

    # ---- quitar la piel tapada (bajo la túnica y en las piernas bajo la falda)
    hidden = tunic_f > 0.02
    hidden |= (Pb[:, 1] > (y_bot + 0.13 if coat else 0.17)) & (Pb[:, 1] < waist_y + 0.02) & (wsum(list(ARMS)) < 0.05)
    if coat: hidden |= (stock_f > 0.01) | (shoe_f > 0.01)
    if suit: hidden |= (pants_f > 0.01) | (shoe_f2 > 0.01)
    bm = bmesh.new(); bm.from_mesh(me)
    kill = [f for f in bm.faces if all(hidden[v.index] for v in f.verts)]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bm.to_mesh(me); bm.free()

    # ---- ojos: esfera blanca + iris y pupila (ayudantes de MakeHuman para el tamaño y lugar)
    for side, g in (('L', 'helper-l-eye'), ('R', 'helper-r-eye')):
        ev = sorted({v for i, gg in enumerate(r['G']) if gg == g for v in r['F'][i]})
        E = V[ev]; c = E.mean(0); re = np.linalg.norm(E - c, axis=1).mean() * 0.97
        parts = []
        bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=re, location=bl(c)); parts.append((bpy.context.active_object, look.get('sclera', 0xb4aa9c), 0.45))
        bpy.ops.mesh.primitive_circle_add(vertices=14, radius=re * 0.68, fill_type='TRIFAN', location=bl(c + [0, 0, re * 0.84]), rotation=(math.pi / 2, 0, 0)); parts.append((bpy.context.active_object, look.get('iris', 0x3a2416), 0.15))
        bpy.ops.mesh.primitive_circle_add(vertices=10, radius=re * 0.26, fill_type='TRIFAN', location=bl(c + [0, 0, re * 0.87]), rotation=(math.pi / 2, 0, 0)); parts.append((bpy.context.active_object, 0x050403, 0.1))
        for eo, colr, ro in parts:
            for p in eo.data.polygons: p.use_smooth = True
            for vg in body.vertex_groups: eo.vertex_groups.new(name=vg.name)
            eo.vertex_groups['head'].add(list(range(len(eo.data.vertices))), 1.0, 'REPLACE')
            eo.parent = arm; a_ = eo.modifiers.new('arm', 'ARMATURE'); a_.object = arm
            mat(eo, 'ojo%x' % colr, colr, rough=ro)

    def poly_tube(pts, rad, nt=5):
        vs_, fs_ = [], []
        pts = [np.asarray(q, float) for q in pts]
        for i, q in enumerate(pts):
            d = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]; d /= (np.linalg.norm(d) + 1e-9)
            u = np.cross(d, [0, 1.0, 0]); u = u if np.linalg.norm(u) > 1e-3 else np.cross(d, [1.0, 0, 0]); u /= np.linalg.norm(u)
            w = np.cross(d, u)
            for k in range(nt):
                b2 = 2 * math.pi * k / nt; vs_.append(q + rad * (math.cos(b2) * u + math.sin(b2) * w))
        for i in range(len(pts) - 1):
            for k in range(nt): fs_.append([i * nt + k, i * nt + (k + 1) % nt, (i + 1) * nt + (k + 1) % nt, (i + 1) * nt + k])
        return vs_, fs_
    if look.get('glasses'):
        V_, F_ = [], []
        def add(vf):
            F_.extend([[a_ + len(V_) for a_ in f] for f in vf[1]]); V_.extend(vf[0])
        eyc = []
        for g in ('helper-l-eye', 'helper-r-eye'):
            ev = sorted({v for i, gg in enumerate(r['G']) if gg == g for v in r['F'][i]})
            E = V[ev]; c = E.mean(0); re_ = np.linalg.norm(E - c, axis=1).mean(); eyc.append((c, re_))
        sq = look['glasses'] == 'square'
        rims = []
        for c, re_ in eyc:
            z0 = c[2] + re_ * 1.9; rx, ry = re_ * 1.65, re_ * (1.25 if sq else 1.55)
            ring = []
            for k in range(25):
                t = 2 * math.pi * k / 24; ct, st = math.cos(t), math.sin(t)
                if sq: ct, st = np.sign(ct) * abs(ct) ** 0.45, np.sign(st) * abs(st) ** 0.45
                ring.append([c[0] + rx * ct, c[1] + ry * st, z0])
            add(poly_tube(ring, 0.0016)); rims.append((c, rx, z0))
        (cl, rxl, zl), (cr, rxr, zr) = rims
        sgn = 1 if cl[0] > cr[0] else -1
        add(poly_tube([[cl[0] - sgn * rxl, cl[1] + 0.002, zl], [(cl[0] + cr[0]) / 2, cl[1] + 0.005, zl + 0.002], [cr[0] + sgn * rxr, cr[1] + 0.002, zr]], 0.0015))
        for c, rx, z0 in rims:
            sd = 1 if c[0] > (cl[0] + cr[0]) / 2 else -1
            add(poly_tube([[c[0] + sd * rx, c[1] + 0.003, z0], [c[0] + sd * (rx + 0.012), c[1] + 0.004, z0 - 0.02], [sd * 0.074, ear_y - 0.008, hc[2] - 0.02]], 0.0014))
        rigid(V_, F_, 'gafas', look.get('glassesCol', 0x1a1612), rough=0.4)

    # ---- unir todo en una sola malla (menos llamadas de dibujo) y exportar
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers):
            if m.type in ('SOLIDIFY', 'DECIMATE'): bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    body.name = 'filosofo'
    tris = sum(len(p.vertices) - 2 for p in body.data.polygons)
    print('triángulos', tris, 'vértices', len(body.data.vertices))
    bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); arm.select_set(True)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_skins=True, export_animations=False,
                              export_apply=False, export_image_format='JPEG', export_jpeg_quality=82)
    print('listo', out)


def paint_skin(me, Pb, Nb, look, K, T=1024):
    """Pinta la piel en el mapa UV: posición 3D por texel y color según la zona de la cara."""
    pos = np.zeros((T, T, 3), np.float32); has = np.zeros((T, T), bool)
    uvl = me.uv_layers[0].data
    for p in me.polygons:
        vs = list(p.vertices); ls = list(range(p.loop_start, p.loop_start + p.loop_total))
        for k in range(1, len(vs) - 1):
            tri = [0, k, k + 1]
            U = np.array([uvl[ls[t]].uv[:] for t in tri]) * T; X = Pb[[vs[t] for t in tri]]
            x0, y0 = np.floor(U.min(0)).astype(int); x1, y1 = np.ceil(U.max(0)).astype(int)
            x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, T - 1), min(y1, T - 1)
            if x1 < x0 or y1 < y0: continue
            gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            d = (U[1, 1] - U[2, 1]) * (U[0, 0] - U[2, 0]) + (U[2, 0] - U[1, 0]) * (U[0, 1] - U[2, 1])
            if abs(d) < 1e-9: continue
            a = ((U[1, 1] - U[2, 1]) * (gx - U[2, 0]) + (U[2, 0] - U[1, 0]) * (gy - U[2, 1])) / d
            b = ((U[2, 1] - U[0, 1]) * (gx - U[2, 0]) + (U[0, 0] - U[2, 0]) * (gy - U[2, 1])) / d
            c = 1 - a - b; m = (a >= -0.02) & (b >= -0.02) & (c >= -0.02)
            if not m.any(): continue
            P = a[m, None] * X[0] + b[m, None] * X[1] + c[m, None] * X[2]
            iy = (gy[m] - 0.5).astype(int); ix = (gx[m] - 0.5).astype(int)
            pos[iy, ix] = P; has[iy, ix] = True
    x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]
    def hexc(h): return np.array([((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], np.float32)
    def mix(col, c2, t): return col * (1 - t[..., None]) + c2 * t[..., None]
    sm = lambda e0, e1, v: np.clip((v - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((v - e0) / (e1 - e0), 0, 1))
    col = np.broadcast_to(hexc(look['skin']), (T, T, 3)).copy()
    n = (np.sin(x * 310 + 1.3) * np.sin(y * 290 + 0.7) * np.sin(z * 330) + 0.5 * np.sin(x * 900 + y * 700) * np.sin(z * 850 - y * 300))
    col *= (1 + 0.035 * n)[..., None]
    hc, nose, eyes = K['hc'], K['nose'], K['eyes']
    front = sm(hc[2] + 0.02, hc[2] + 0.09, z)
    # rubor: nariz, mejillas, orejas
    col = mix(col, np.array([0.78, 0.42, 0.38]), 0.30 * (1 - sm(0.008, 0.03, np.sqrt((x - nose[0]) ** 2 + (y - nose[1]) ** 2 + (z - nose[2]) ** 2))))
    for s_ in (1, -1):
        col = mix(col, np.array([0.8, 0.45, 0.42]), 0.16 * (1 - sm(0.006, 0.03, np.sqrt((x - s_ * 0.048) ** 2 + (y - nose[1] - 0.004) ** 2 + (z - nose[2] + 0.045) ** 2))))
        col = mix(col, np.array([0.8, 0.46, 0.42]), 0.18 * (1 - sm(0.01, 0.03, np.sqrt((np.abs(x) - 0.075) ** 2 + (y - hc[1] - 0.02) ** 2 + 0 * z))) * (np.abs(x) > 0.065))
    # cuencas de los ojos
    for e in eyes:
        d = np.sqrt((x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2)
        col *= (1 - 0.13 * (1 - sm(0.012, 0.026, d)) * front)[..., None]
        # párpado inferior: ojeras suaves
        col = mix(col, np.array([0.5, 0.34, 0.33]), 0.12 * (1 - sm(0.004, 0.012, np.abs(y - e[1] + 0.014))) * (1 - sm(0.01, 0.022, np.abs(x - e[0]))) * front)
    # cejas (con pelos)
    bc = hexc(look.get('brows', look['hair'])) * 0.85
    for e in eyes:
        dx = x - e[0]; yb = e[1] + 0.02 + 0.006 * (1 - (dx * np.sign(e[0]) / 0.03) ** 2).clip(-1, 1)
        band = (1 - sm(0.0015 if look.get('makeup') else 0.0025, 0.004 if look.get('makeup') else 0.006, np.abs(y - yb))) * (1 - sm(0.022, 0.03, np.abs(dx + np.sign(e[0]) * 0.004))) * front
        hairs = 0.6 + 0.4 * np.sin(x * 2200 + y * 900)
        col = mix(col, bc, np.clip(band * hairs, 0, 1) * 0.9)
    # labios
    my = K['mouth_y']
    lipd = np.maximum(np.abs(x) / 0.024, np.abs(y - my + 0.002) / 0.011)
    col = mix(col, np.array([0.66, 0.36, 0.34]) if look.get('fem') else np.array([0.62, 0.34, 0.31]), 0.75 * (1 - sm(0.8, 1.05, lipd)) * front)
    if look.get('makeup'):   # carmín y raya del ojo
        col = mix(col, np.array([0.64, 0.27, 0.29]), 0.45 * (1 - sm(0.75, 1.0, lipd)) * front)
    # arrugas de la frente y del entrecejo
    fh = sm(K['eye_y'] + 0.04, K['eye_y'] + 0.05, y) * (1 - sm(K['eye_y'] + 0.09, K['eye_y'] + 0.1, y)) * (1 - sm(0.04, 0.06, np.abs(x))) * front
    col *= (1 - 0.09 * sm(0.55, 0.8, look['macro'].get('age', 0.5)) * fh * (0.5 + 0.5 * np.sin(y * 520 + np.sin(x * 60) * 2)) ** 6)[..., None]
    # manchas de la edad en la calva
    if look['macro'].get('age', 0.5) > 0.75:
        rng = np.random.default_rng(3)
        for _ in range(14):
            cxs = rng.uniform(-0.06, 0.06); cys = hc[1] + rng.uniform(0.08, 0.15); czs = hc[2] + rng.uniform(-0.05, 0.07)
            d = np.sqrt((x - cxs) ** 2 + (y - cys) ** 2 + (z - czs) ** 2)
            col = mix(col, col * np.array([0.82, 0.72, 0.62]), 0.5 * (1 - sm(0.002, rng.uniform(0.004, 0.008), d)))
    col = np.clip(col, 0, 1)
    # rellenar fuera de las islas UV (para que no se vean costuras)
    out = np.where(has[..., None], col, 0); m = has.copy()
    for _ in range(6):
        acc = np.zeros_like(out); cnt = np.zeros(m.shape)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            acc += np.roll(np.roll(out * m[..., None], dy, 0), dx, 1); cnt += np.roll(np.roll(m, dy, 0), dx, 1)
        nm = ~m & (cnt > 0); out[nm] = acc[nm] / cnt[nm, None]; m |= nm
    out[~m] = hexc(look['skin'])
    img = bpy.data.images.new('piel', T, T)
    rgba = np.concatenate([out, np.ones((T, T, 1))], 2).astype(np.float32)
    img.pixels.foreach_set(rgba.ravel())
    img.file_format = 'JPEG'
    return img

def hair_textures(hexcol, T=256, seed=1):
    """Mechones: color con variación por hebra y mapa de normales (cilindros verticales)."""
    rng = np.random.default_rng(seed)
    N = 40; u = (np.arange(T) + 0.5) / T; v = (np.arange(T) + 0.5) / T
    U, Vv = np.meshgrid(u, v)
    jit = rng.uniform(-0.3, 0.3, N); k = U * N + np.interp(Vv, [0, 1], [0, 0]) + 0.25 * np.sin(Vv * 6.283 * 2 + U * 9)
    sid = np.floor(k).astype(int) % N; fr = k - np.floor(k)
    bright = rng.uniform(0.72, 0.92, N)[sid] * (1 + 0.08 * np.sin(Vv * 6.283 * rng.integers(1, 4, N)[sid] + sid))
    prof = np.sin(fr * np.pi)
    base = np.array([((hexcol >> 16) & 255) / 255, ((hexcol >> 8) & 255) / 255, (hexcol & 255) / 255])
    lum = base @ [0.3, 0.59, 0.11]
    if lum < 0.3: base = np.clip(base * (0.3 / max(lum, 0.05)) ** 0.8, 0, 1)   # pelo oscuro: castaño visible, no negro plano   # pelo oscuro: que no quede negro plano
    col = base[None, None] * (bright * (0.8 + 0.2 * prof))[..., None]
    if lum < 0.35: col = col + (0.07 * prof ** 3 * bright)[..., None] * np.array([1.0, 0.9, 0.8])   # brillo en la hebra
    col = np.clip(col, 0, 1)
    nx = np.cos(fr * np.pi) * 0.45; nz = np.sqrt(np.clip(1 - nx ** 2, 0, 1))
    nrm = np.stack([nx * 0.5 + 0.5, np.full_like(nx, 0.5), nz * 0.5 + 0.5], -1)
    def img(name, a, noncolor=False):
        im = bpy.data.images.new(name, T, T); im.pixels.foreach_set(np.concatenate([a, np.ones((T, T, 1))], 2).astype(np.float32).ravel())
        im.file_format = 'JPEG' if not noncolor else 'PNG'
        pass  # (Non-Color salía negro al exportar)
        return im
    return img('pelo-color-%x' % hexcol, col), img('pelo-normal', nrm, True)

_MATS = {}
def mat(o, name, hexcol, vcol=False, rough=None, tex=None, hairtex=False):
    key = (name, hexcol, vcol)
    if key not in _MATS:
        m = bpy.data.materials.new(name); m.use_nodes = True
        bsdf = m.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Base Color'].default_value = (*srgb(hexcol), 1)
        bsdf.inputs['Roughness'].default_value = rough if rough is not None else (0.55 if name == 'piel' else 0.9)
        m.use_backface_culling = name in ('piel',) or name.startswith('ojo')
        if hairtex:
            ci, ni = hair_textures(hexcol)
            tn = m.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = ci
            m.node_tree.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
            tn2 = m.node_tree.nodes.new('ShaderNodeTexImage'); tn2.image = ni
            nm_ = m.node_tree.nodes.new('ShaderNodeNormalMap'); nm_.inputs['Strength'].default_value = 0.5
            m.node_tree.links.new(tn2.outputs['Color'], nm_.inputs['Color']); m.node_tree.links.new(nm_.outputs['Normal'], bsdf.inputs['Normal'])
            bsdf.inputs['Roughness'].default_value = 0.95 if ((hexcol >> 16 & 255) * 0.3 + (hexcol >> 8 & 255) * 0.59 + (hexcol & 255) * 0.11) / 255 > 0.35 else 0.78
        if tex is not None:
            tn = m.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = tex
            m.node_tree.links.new(tn.outputs['Color'], bsdf.inputs['Base Color'])
        if vcol:
            at = m.node_tree.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Col'
            mix = m.node_tree.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
            mix.inputs['Factor'].default_value = 1.0
            mix.inputs[6].default_value = (*srgb(hexcol), 1)
            m.node_tree.links.new(at.outputs['Color'], mix.inputs[7])
            m.node_tree.links.new(mix.outputs[2], bsdf.inputs['Base Color'])
        _MATS[key] = m
    o.data.materials.append(_MATS[key])

if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    main(sys.argv[1], sys.argv[2])
