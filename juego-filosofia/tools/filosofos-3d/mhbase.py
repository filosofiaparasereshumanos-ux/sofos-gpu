# Etapa 1: malla base MakeHuman (CC0) + targets -> posiciones, UV, caras, articulaciones y pesos
import numpy as np, json, os
D = os.environ.get('MH_DATA', 'makehuman/data')  # carpeta data del repositorio de MakeHuman

def load_obj():
    V, VT, F, FT, G = [], [], [], [], []
    g = None
    for l in open(f'{D}/3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g = l.split()[1]
        elif l.startswith('f '):
            p = [x.split('/') for x in l.split()[1:]]
            F.append([int(a[0]) - 1 for a in p]); FT.append([int(a[1]) - 1 for a in p]); G.append(g)
    return np.array(V), np.array(VT), F, FT, G

def target(name):
    d = {}
    for l in open(f'{D}/targets/{name}.target'):
        if l[0] == '#' or not l.strip(): continue
        p = l.split(); d[int(p[0])] = [float(x) for x in p[1:4]]
    return d

def apply(V, name, w):
    if abs(w) < 1e-6: return
    t = target(name)
    if not t: return
    idx = np.array(list(t.keys()), dtype=int); V[idx] += w * np.array(list(t.values()))

def macro(V, gender=1.0, age=0.5, muscle=0.5, weight=0.5, height=0.5, race=('caucasian', 1.0)):
    # factores como en MakeHuman: age 0.5 = 25 años, 1.0 = 90
    G = {'female': 1 - gender, 'male': gender}
    A = {'young': 1 - (age - 0.5) / 0.5, 'old': (age - 0.5) / 0.5} if age >= 0.5 else {'child': 1, 'young': 0}
    M = {'minmuscle': max(0, 0.5 - muscle) * 2, 'averagemuscle': 1 - abs(muscle - 0.5) * 2, 'maxmuscle': max(0, muscle - 0.5) * 2}
    W = {'minweight': max(0, 0.5 - weight) * 2, 'averageweight': 1 - abs(weight - 0.5) * 2, 'maxweight': max(0, weight - 0.5) * 2}
    H = {'minheight': max(0, 0.5 - height) * 2, 'maxheight': max(0, height - 0.5) * 2}
    for g, gw in G.items():
        for a, aw in A.items():
            if gw * aw == 0: continue
            apply(V, f'macrodetails/{race[0]}-{g}-{a}', gw * aw * race[1])
            for m, mw in M.items():
                for w, ww in W.items():
                    k = gw * aw * mw * ww
                    if k == 0: continue
                    apply(V, f'macrodetails/universal-{g}-{a}-{m}-{w}', k)
                    for h, hw in H.items():
                        if hw: apply(V, f'macrodetails/height/{g}-{a}-{m}-{w}-{h}', k * hw)

def joints(V):
    sk = json.load(open(f'{D}/rigs/default.mhskel'))
    J = {k: V[v].mean(0) for k, v in sk['joints'].items()}
    bones = {}
    for b, d in sk['bones'].items():
        bones[b] = dict(head=J[d['head']], tail=J[d['tail']], parent=d['parent'])
    W = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']
    return bones, W

def build(look):
    V, VT, F, FT, G = load_obj()
    macro(V, **look.get('macro', {}))
    for t, w in look.get('targets', {}).items(): apply(V, t, w)
    bones, W = joints(V)
    return dict(V=V, VT=VT, F=F, FT=FT, G=G, bones=bones, W=W)
