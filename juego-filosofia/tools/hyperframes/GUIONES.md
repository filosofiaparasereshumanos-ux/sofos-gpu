# Guiones visuales de las lecciones (HyperFrames)

Cada lección de la Academia tiene un guion en `tools/hyperframes/guiones/sN-KK.json`.
`node tools/hyperframes/gen.mjs sN-KK` lo convierte en `academia/video/sN-KK.html`, una
composición HyperFrames que el curso reproduce sincronizada con la voz del Guía (y que
`node tools/hyperframes/render.mjs sN-KK` puede sacar a MP4).

El generador ya pone solo: el **título** (antes de la voz), los **subtítulos** de cada frase,
la barra de progreso, la marca «Academia · Semestre N · Semana K» y el cierre **«Para pensar»**.
El guion solo decide **los fondos** y **las escenas gráficas**.

Ficha de la lección (frases numeradas con su duración, glosario, pensadores e imágenes):
`node tools/hyperframes/ficha.mjs sN-KK`. El ejemplo de referencia es `guiones/s1-01.json`.

## Formato

```json
{
  "bg":    [ { "at": "1.2", "img": "academia/s1-01.jpg", "move": "in" } ],
  "beats": [ { "at": "1.2", "type": "big", "h": "¿Qué es filosofar?" } ]
}
```

- `at`: la frase en que empieza, «párrafo.frase» tal como la numera la ficha. Cada escena dura
  hasta la siguiente. Hasta la primera escena se ve el título de la lección.
- `img`: ruta dentro de `img/`. `move`: in, out, l, r, up, zoom (zoom = acercamiento fuerte al centro, para cuadros como la Escuela de Atenas).
- En los textos se permiten `<b>`, `<em>`, `<i>` y `<br>`. Comillas « » en español.

## Tipos de escena

| type | campos | para qué |
|---|---|---|
| `big` | kicker?, h, small? | una pregunta o afirmación central en grande |
| `mega` | kicker?, word, h2?, small? | una palabra clave (griego, latín, sánscrito, chino…) gigante |
| `eq` | kicker?, terms:[{gr,tr,me}], result?:{gr,tr,me} | etimologías o sumas de conceptos: A + B = C |
| `vs` | kicker?, no:{h,d}, yes:{h,d}, soft? | lo que algo NO es ✕ (tachado) frente a lo que SÍ es ✓; `"soft": true` no tacha |
| `sage` | id, quote?, h2?, tag? | presentar a un pensador (retrato, nombre, fechas) con su cita |
| `duo` | a, b, small?, big | dos pensadores frente a frente o de acuerdo |
| `quote` | src?, text, tag? | una cita textual con su fuente (obra, pasaje) |
| `list` | kicker?, h2?, items[] (≤6) | enumeraciones (aparecen una a una) |
| `pills` | kicker?, strike?[], h2?, pills[] | rasgos o notas; `strike` tacha malentendidos |
| `words` | kicker?, big?, items[] | los sentidos de una palabra, o varios términos |
| `checks` | h2?, items[], no? | criterios ✓ (o ✕ con `"no": true`) |
| `chain` | kicker?, nodes:[{h,small}], arrows?[], small? | procesos, causas, maestro → discípulo, argumentos paso a paso |
| `steps` | src?, small?, items[] (3–4) | gradación o ascenso (círculos que crecen) |
| `compare` | kicker?, a:{h,small}, b:{h,small}, arrow?, sym?, note?, small? | paso de una posición a otra (flecha A → B); con `"sym": true`, contraste simétrico sin flecha |
| `chips` | kicker?, items[] (≤8), hl?[índices], small? | regiones, escuelas, obras, nombres |
| `timeline` | kicker?, points:[{y,t}] (2–6), small? | fechas y épocas (se dibujan en orden) |
| `term` | kicker?, term, def | definición de un término del glosario |
| `thesis` | id?, left, op?, right, small?, tag? | una tesis en forma de fórmula: «ἀρχή = ὕδωρ» |

`id`, `a` y `b` son ids de pensadores del juego (los da la ficha; solo los que tienen retrato «sí»).

## Criterios

1. **Una escena por idea, no por frase**: cada escena debe durar al menos 4–5 s (lo ideal, 6–15 s).
   Sumar varias frases breves en una sola escena. Unas 14–26 escenas por lección.
2. La escena **refuerza** lo que dice la voz: el concepto, la estructura, la fecha, la cita. No
   repite la frase entera (para eso están los subtítulos). Textos breves: títulos ≤ 60 caracteres,
   frases ≤ 110, citas ≤ 180.
3. **Fidelidad**: solo datos que están en la lección o en su glosario. No inventar fechas, citas ni
   obras. Las citas deben aparecer tal cual (o casi) en el texto de la voz.
4. Variedad: alternar tipos; no más de dos seguidos del mismo tipo.
5. Fondos: cambiar cada 20–40 s, al ritmo de los temas. Preferir `esc-<id>.jpg` del pensador del que
   se habla; `academia/sN-KK.jpg` (imagen de la semana), `academia/sem-N.jpg`, los cuadros de
   `obras/` cuando vengan al caso, y los fondos de época `e-N.jpg`:
   0 Presocráticos · 1 Atenas clásica · 2 Helenismo y Roma · 3 Edad Media · 4 Renacimiento y
   revolución científica · 5 Modernidad · 6 Siglo XIX · 7 Época contemporánea · 8 América Latina ·
   9 Mexicas · 10 Incas · 11 Mapuche · 12 China clásica · 13 India · 14 África · 15 Sumer y
   Mesopotamia · 16 Islam clásico · 17 Poetas · 18 Científicos · 19 Japón zen · 20 Vikingos ·
   21 Persia · 22 Librepensadores · 23 Fe · 24 Pensadoras · 25 Justicia · 26 Místicos · 27 Mente ·
   28 Tierra · 29 Números · 30 Belleza · 31 Pueblos · 32 Cuidados · 33 Sofistas · 34 Cosmos ·
   35 Biblia · 36 Corán · 37 Laberinto de la mente · 38 Decisiones · 39 Árbol de la filosofía ·
   (no hay e-40).
6. Tono: el curso es realista (Aristóteles, Tomás de Aquino). Cuando la lección hace la lectura
   realista, darle una escena propia.
7. Al terminar: `node tools/hyperframes/gen.mjs sN-KK` sin errores y revisar los avisos ⚠.

## Notas prácticas (de la producción de los 80 guiones)

- En `timeline`, textos de punto breves (≤ 16 caracteres por línea) y sin etiquetas HTML.
- `chain`: hasta 3 nodos cortos por fila. `compare`: evitar palabras largas en mayúsculas.
- En los `kicker` (versalitas) no poner griego: pierde los acentos al pasar a mayúsculas.
- El glifo «↛» no existe en la fuente; usar «→ ?».

## Profundizaciones (`sN-KK-p`)

Cada semana tiene, después de la lección, una **profundización narrada** (unos 10–16 minutos,
13–16 párrafos). Su guion va en `guiones/sN-KK-p.json`, con el mismo formato, y genera
`academia/video/sN-KK-p.html`; el curso la reproduce cuando suena la profundización.

- Ficha: `node tools/hyperframes/ficha.mjs sN-KK-p`. Generar: `node tools/hyperframes/gen.mjs sN-KK-p`.
- El título dice «Profundización · Semestre N · Semana K». No hay «Para pensar»: el cierre es
  «Siguiente paso: la lectura», con la fuente de la semana; el campo opcional `"fin"` (≤ 110
  caracteres) pone la frase de invitación a leer.
- Unas **45–65 escenas** (una cada 12–18 s) y unos **18–26 fondos** (cambiar cada 30–45 s).
- La profundización suele cerrar con la **valoración desde el realismo** (Tomás de Aquino): darle
  varias escenas propias, con sus citas.
- Ejemplo de referencia: `guiones/s1-01-p.json`.

## Versión inglesa (`guiones/en/`)

El curso en inglés usa las mismas composiciones con voz, subtítulos y textos ingleses
(`academia/video/en/`). Cada guion se traduce a `guiones/en/<clave>.json` con **la misma
estructura** (mismos `at`, tipos, ids, imágenes y número de elementos): solo cambian los textos.
Los `at` siguen siendo los del guion español; el generador lleva cada escena a la frase inglesa
que empieza en el mismo punto relativo del párrafo.

- Ficha para traducir: `node tools/hyperframes/traducir.mjs <clave>` (cada escena con la frase
  inglesa que suena en ese momento y el texto inglés completo de la voz).
- Generar: `node tools/hyperframes/gen.mjs --lang en <clave>` (comprueba que la estructura sea igual).
- Las citas deben coincidir con lo que dice la voz inglesa.
