# genera entradas LOOKS a partir de eras.json (colores del juego) + estilo por sabio
import json, sys
E = {x['id']: x for x in json.load(open('/tmp/eras.json'))}
def entry(sid, look, spec, comment):
    macro = spec.pop('macro'); targets = spec.pop('targets', {})
    beard = look.get('beardCol', look.get('beard')) if look.get('beard') or look.get('beardCol') else None
    d = dict(skin=look['skin'], hair=look['hair'], beard=beard, robe=look['robe'], robe2=look['robe2'])
    if look.get('brows'): d['brows'] = look['brows']
    d.update(spec)
    body = ', '.join(f"{k}={hex(v) if isinstance(v, int) and not isinstance(v, bool) and k in ('skin','hair','beard','robe','robe2','brows','bandCol','bunCol','pantsCol','stockCol','veilCol','wimpleCol','hoodCol','badgeCol','earCol') else repr(v)}" for k, v in d.items())
    return f"    '{sid}': dict(  # {comment}\n        macro=dict({', '.join(f'{k}={v!r}' for k, v in macro.items())}),\n        targets={targets!r},\n        {body}),\n"
def build(world, specs, title):
    out = f"    # ---- {title}\n"
    for s in E[world]['sages']:
        sp = specs[s['id']]; c = sp.pop('c', s['name'])
        out += entry(s['id'], s['look'], sp, c)
    return out
