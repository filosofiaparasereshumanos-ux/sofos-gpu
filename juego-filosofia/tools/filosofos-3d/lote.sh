#!/bin/bash
# uso: lote.sh nombre... -> construye, comprime y saca fotos (cara y cuerpo) en /tmp
cd /home/claude/fil3d; G=/home/claude/tools/node_modules/.bin/gltfpack
for n in "$@"; do ( python3 build_sage.py $n out/$n.raw.glb 2>&1 | grep -E "Error|rror:" ; $G -i out/$n.raw.glb -o www/$n.glb -cc -kn >/dev/null 2>&1 ) & done; wait
cd /home/claude/tools
for n in "$@"; do node shot.mjs "http://localhost:8777/ver.html?m=$n.glb&w=500&h=800&v=0,1.1,4.6,0,0.95,0" /tmp/f-$n.png 500 800 >/dev/null & node shot.mjs "http://localhost:8777/ver.html?m=$n.glb&w=500&h=500&head=1&fov=30" /tmp/c-$n.png 500 500 >/dev/null & done; wait
python3 - "$@" <<'P'
import sys; from PIL import Image
N=sys.argv[1:]; k=len(N)
ims=[Image.open(f'/tmp/c-{n}.png').resize((400,400)) for n in N]
W=Image.new('RGB',(400*min(k,4),400*((k+3)//4)));[W.paste(im,(400*(i%4),400*(i//4))) for i,im in enumerate(ims)];W.save('/tmp/caras.png')
ims=[Image.open(f'/tmp/f-{n}.png').resize((250,400)) for n in N]
W=Image.new('RGB',(250*k,400));[W.paste(im,(250*i,0)) for i,im in enumerate(ims)];W.save('/tmp/cuerpos.png')
P
for n in "$@"; do stat -c "%s %n" /home/claude/fil3d/www/$n.glb; done
