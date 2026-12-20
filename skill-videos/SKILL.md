---
name: explicaciones-por-dentro
description: Vídeo vertical de 75–95 s que explica cómo funciona por dentro un objeto, máquina o sistema cotidiano (cargador, dispensador de agua, túnel de lavado, camión de basura…) en 3D con aspecto de ilustración, con etiquetas, tarjetas de datos, cortes y planos técnicos azules, y subtítulos arriba con palabra clave de color. HyperFrames + three.js.
---

# Explicaciones por dentro

## Qué se ha visto en los 4 vídeos de referencia (no copiar sus guiones: solo el formato)

1. **Cargador enchufado** (papel crema, objeto pequeño muy grande en cuadro, placa por dentro con piezas y ondas).
2. **Dispensador de agua sin compresor** (habitación con suelo de baldosa, mesa de madera, la célula Peltier en grande, plano
   azul técnico del circuito agua→metal→disipador→ventilador, planos de cada lado «frío/caliente»).
3. **Túnel de lavado de coches** (calle con edificios de colores, cola de coches, cepillos, secador, plano técnico de la
   banda, vista en corte del depósito, comparaciones con cifras: «500 litros» = pila de garrafas).
4. **Camión de la basura** (calle con casas, el camión **cortado por la mitad** para ver la tolva, la pala barredora y los
   pistones; medidores, «aire: se aplasta / aceite: no», «× 4 camiones»).

Lo que se repite en todos (esa es la receta):
- **Mundo 3D de colores planos con tinta fina y grano de papel.** El fondo cambia con el tema: papel crema (objetos
  pequeños), habitación, calle o cielo azul (máquinas grandes). **Mínimo 3 lugares o encuadres distintos por vídeo.**
- **Segunda persona** («Encima de un camión… te toca subir las bolsas»): casi sin personajes; la cámara hace de ti.
- **Se enseña con cortes**: la máquina abierta o cortada por la mitad, y **un plano técnico azul** (cianotipo, líneas
  blancas, rótulos en mayúsculas pequeñas) para el mecanismo que no se ve.
- **Cada pieza nombrada lleva etiqueta** con línea; **los datos van en tarjetas** (cifra grande + mini gráfico, medidor,
  barra, ✓/✕, «×4»); una comparación cotidiana al final.
- Un corte cada 2–4 s, ninguno quieto, cámara que se acerca a la pieza que se nombra, final que vuelve al plano del principio.
- Subtítulos arriba: 2–5 palabras, la palabra clave en azul cian o naranja.

## Pasos (en orden)

1. **Objeto y datos.** Elige el objeto (brief + familia de hoy + historial). Busca con WebSearch cómo es por dentro y 5–8
   cifras comprobables (tensión, potencia, frecuencia, medidas, año). Apunta cada dato y su fuente en `guion.md`.
2. **Guion** (`guion.txt`, 215–270 palabras): gancho ≤ 6 palabras → objeto por fuera → lo abres → pieza a pieza
   (qué hace + su nombre; máximo 5 piezas y 2 cifras en total) → comparación cotidiana → remate que enlaza con el gancho.
   Lo tiene que entender alguien de 10 años: el truco primero con una comparación de casa, sin tecnicismos ni unidades raras. Luego
   `bash ~/.claude/skills/skill-videos/automatizacion/voz.sh`.
3. **Plan** (`plan.md`): tabla con segundo (de `transcript.json`), plano, pieza, etiqueta/tarjeta, sonido. Un plano cada 2–4 s.
4. **Montaje** en `escena.js` (mira abajo) + `claves.json` + `node subtitulos.mjs` + `sfx.json`/`node sfx.mjs`.
5. **Revisar:** `npx hyperframes check` limpio y `npx hyperframes snapshot` (2 por plano). Arregla antes de renderizar.
6. **Cierre:** `resumen.json` (con `portada`: gancho, clave y segundo) y la línea en el historial. **No renderices:** en la nube lo hace el reloj
   (`npx hyperframes render --fps 30 -o video.mp4` + `portada.sh`). En el PC, para ver el resultado: renderiza tú a mano.

## La estética (no se cambia)

- Objetos pequeños: `luz: "papel"` (fondo crema, pared + mesa con `O.sala()`). Máquinas grandes: `mundo.escenario("ciudad")`
  / `habitacion` / etc. con su luz (`dia`, `interior`…), mira `estilo3d.js`. Plano técnico azul: `capa.plano(...)` (pantalla completa).
- El grano de papel, los subtítulos arriba y su color ya están en `index.html`. No los rehagas.
- Colores planos y vivos (`COLOR` en `objetos.js`): placa verde, condensador azul, transformador amarillo y negro,
  cobre naranja, aluminio gris. Nada de texturas fotográficas.

## Ejemplo de máquina grande cortada por la mitad

`plantilla/ejemplos/camion-cortado.js` (comprobado en render): calle con `mundo.escenario("ciudad")`, camión hecho solo con piezas
genéricas, **pared del lado de la cámara quitada** y borde dorado del corte, pala y placa que se mueven con `mundo.animar`,
bolsas, etiquetas, medidor y lista ✓/✕, y cámara general → pala → pistones → general. Cópialo como punto de partida
(`import` desde `./motor/...`: ponlo como `escena.js`) y cambia las piezas por las del tema. Una general de un camión de ~9 m
necesita la cámara a ~22 m.

## Objetos disponibles (`const O = crearObjetos(mundo)`)

**Genéricas para montar lo que falte (vehículos, depósitos, tuberías, mecanismos):** `O.caja({tam,pos,color,radio})`,
`O.cilindro({radio,alto,pos,eje})`, `O.esfera`, `O.rueda`, `O.engranaje` (se anima con `g.rotation.z` en `mundo.animar`),
`O.flecha({desde,hasta})`; con `mundo.casa/arbol/farola/suelo/losa` del motor sale una calle. **Corte:** monta la carcasa con
caras sueltas y deja una abierta, o separa las dos mitades. **Específicas:** `O.sala()` pared+mesa · `O.enchufe` (europeo tipo F) · `O.cargador` · `O.cable({puntos})` · `O.movil` · `O.microondas` ·
`O.placa` (PCB con pistas, pads y la línea blanca de aislamiento) · componentes sobre la placa (`pos` = su sitio, base en
z de la placa): `O.condensador`, `O.puenteDiodos`, `O.transformador`, `O.transistor`, `O.disipador`, `O.chip`, `O.usb`,
`O.resistencia`, `O.optoacoplador`.

Todo se construye con `mundo.pintura(color)` + `mundo.marcar(obj)` (tinta). **Si el objeto de hoy necesita piezas que no
están** (bombilla, motor, resistencia calefactora, bobina de inducción…), **añádelas al final de `objetos.js` con el
mismo patrón** (funciones pequeñas con cajas, cilindros, `rrGeo` y `cilZ`), fieles a la pieza real y con colores de `COLOR`.
Varios lugares en el mismo vídeo: centros separados 20 m en x, y `corte: true` en el primer plano de cada uno.

## Animación (`import { crearAnim } from "./motor/animacion.js"; const A = crearAnim(mundo);`)

Todo sobre objetos ya creados, determinista (función de t): `A.entrar(obj,{t,dur,desde})` aparece con rebote · `A.flotar(obj,{amp,vel})`
sube y baja siempre · `A.separar(obj,{t,dur,dx,dy,dz,vuelveEn})` vista despiezada · `A.pulso(obj,{t,dur,veces})` late · `A.girar(obj,{eje,vel})` ·
`A.fluir({puntos,t,dur,n,color})` bolitas por un cable o tubo · `A.humo({pos,t,dur,alto})` · `A.onda({pos,t,dur,rmax,color})` anillos que
se expanden · `A.chispas({pos,t,dur})`. `A.resaltar(obj,{t,dur,color})` anillo que parpadea en la pieza que la voz nombra. Mínimo 30 por vídeo y movimiento en cada plano. La luz `papel` ya es cálida con sombras frías, y `index.html` lleva un brillo,
rayos de luz y polvo flotando: no los quites.

## La capa 2D (`const capa = crearCapa(mundo)`)

```js
capa.etiqueta({ t, dur, texto: "condensador", ancla: new THREE.Vector3(x,y,z), dx: 110, dy: -150, color: COLOR.naranja })
    .tarjeta({ t, dur, x: 540, y: 1560, ancho: 760, etiqueta: "en el condensador", valor: "≈ 325 V", onda: "alisada", colorOnda: COLOR.naranja })
    .lista({ t, dur, x: 540, y: 1560, filas: [{ texto: "por seguridad" }, { texto: "no por la factura", ok: false }] })
    .medidor({ t, dur, x: 540, y: 1560, etiqueta: "presión", texto: "más de 20 t", valor: 0.75, color: COLOR.naranja })
    .plano({ t, dur, titulo: "Banda transportadora", svg: '<rect x="100" y="400" width="800" height="120" rx="60"/><text x="100" y="600">CADENA</text>' })
    .barras({ t, dur, x: 540, y: 1500, filas: [{ texto: "cargador, 1 año", valor: 0.05, etiqueta: "7,4 kWh" }, { texto: "microondas, 1 h", valor: 0.04, etiqueta: "0,9 kWh" }] });
```

Ondas: `seno` (red), `rectificada`, `alisada` (tras el condensador), `rapida` (conmutación), `cuadrada`, `plana` (en reposo), `latido`.
Etiquetas entre y = 380 y 1700, tarjetas abajo (y ≈ 1500–1600); nada tapa la pieza que se explica. Etiqueta **cada pieza que se nombra**.

## La cámara

`mundo.camara([{ t, pos, mira, fov: 34, empuje, giro, luz: "papel", corte: true | "fundido", dur }])` (ver `estilo3d.js`).
Recetas del vídeo de referencia: plano general con el objeto → acercarse al enchufe → corte a la placa vista en
perspectiva → plano muy cercano a una pieza (empuje 8) → panorámica a la siguiente pieza → corte al objeto cotidiano
con el que se compara → plano general final igual que el primero (bucle). Orbitar un poco (`giro` ±2–4) para que no esté quieto.

## Seguridad y fidelidad

El interior se enseña como ilustración: **nunca** sugieras abrir un aparato enchufado (descripción con aviso).
Nombres y cifras correctos o fuera. Sin marcas.
