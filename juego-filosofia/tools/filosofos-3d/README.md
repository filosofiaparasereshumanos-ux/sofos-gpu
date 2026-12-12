# Filósofos en 3D

Genera el cuerpo 3D de un pensador (malla humana real, esqueleto, ropa, barba y piel pintada) y lo exporta a `modelos/<id>.glb`.

- Cuerpo, esqueleto y pesos: MakeHuman (licencia CC0, sin atribución obligatoria). Solo hace falta la carpeta `makehuman/data` del repositorio github.com/makehumancommunity/makehuman (3dobjs, rigs, targets, eyes).
- Ropa, barba y pelo: se crean aquí como capas sobre la piel; la falda es una malla aparte con pliegues.
- Blender como módulo de Python: `pip install bpy` (Python 3.13).

Uso:

    MH_DATA=/ruta/makehuman/data python3 build_sage.py socrates socrates.glb
    npx gltfpack -i socrates.glb -o ../../modelos/socrates.glb -cc -kn

`gltfpack -cc` comprime la malla (meshopt); el juego la abre con MeshoptDecoder. Sócrates queda en unos 190 KB y 18 mil triángulos.

Cada pensador se define en `LOOKS` (edad, peso, altura, rasgos de la cara, barba, pelo, colores, tipo de manto). En el juego, `src/03m-modelos-3d.js` carga el modelo cuando aparece el pensador, copia a los huesos los gestos de siempre (cabeza, brazos, respiración) y pinta la ropa con los colores de su `look`. Si el archivo no carga, queda el muñeco de antes.
