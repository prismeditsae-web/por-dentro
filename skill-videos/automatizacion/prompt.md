# Encargo: el vídeo de hoy para `{{CANAL}}` ({{DIA}} {{FECHA}})

**Hoy es {{DIA}}. Familia de objetos de hoy: `{{PILAR}}`** (hogar · tecnologia · cocina; mira el brief). Elige UN objeto (**cotidiano, con pregunta y fácil de explicar**: mira «Qué objeto elegir» del brief, con su banco de ideas)
cotidiano (o máquina o sistema: un dispensador, un túnel de lavado, un camión de la basura…) de esa familia que no esté en el
historial y explica **cómo es de verdad por dentro y cómo funciona**. Mira en `SKILL.md` lo que se repite en los 4 vídeos
de referencia (fondo según el tema, ≥ 3 lugares, cortes, plano técnico azul, tarjetas).

Haz un vídeo entero con la skill **`explicaciones-por-dentro`** (`~/.claude/skills/skill-videos/SKILL.md`). Léela entera
antes de empezar y sigue sus pasos **en orden**. Para HyperFrames usa también la skill **`hyperframes`**.

## Dónde estás

Ya estás **dentro de la carpeta del proyecto** (`hyperframes init --resolution portrait` + la plantilla copiada):
`index.html`, `escena.js`, `subtitulos.mjs`, `sfx.mjs` y `motor/` (`estilo3d.js` y `objetos.js`). **No vuelvas a crear el proyecto.**

## La voz

La pone un script (no uses `hyperframes tts`). Con `guion.txt` escrito:

```sh
bash ~/.claude/skills/skill-videos/automatizacion/voz.sh
```

Deja `assets/voz.wav` y `assets/transcript.json`. **No ejecutes `hyperframes transcribe` después.**
Lánzalo **con el tiempo límite de la orden al máximo (10 min)**: reintenta solo si Gemini está saturado. Si aun así falla con un 503,
espera unos minutos y vuelve a lanzarlo (hasta 3 veces) antes de rendirte.

- Gemini va a **2,75–3,1 palabras/s**. El vídeo dura **75–95 s**, así que `guion.txt` tiene **215–270 palabras**.
  Si el script avisa de que la voz queda fuera de 75–95 s, ajusta el guion y repite.
- `guion.txt` es solo lo que se dice, literal: sin acotaciones ni etiquetas. **Pocas comas** (cada una es una pausa).
- **Que se entienda sin saber nada** (mira «Que lo entienda todo el mundo» en el brief; manda sobre cualquier otra regla del guion): el truco
  primero y con una comparación de casa, qué hace antes que cómo se llama, máximo 5 piezas y 2 cifras, nada de unidades raras.
- Tono: de tú, cercano, con datos concretos y comprobados (usa WebSearch/WebFetch para cifras: tensiones, potencias,
  frecuencias, años). Nada inventado. Si dudas de una cifra, redondea o no la pongas.

## Nadie está mirando

Lo ha lanzado un reloj: **no preguntes nada**. Cuando dudes, elige lo que mejor cumpla la skill. Si algo se rompe,
arréglalo; si tras tres intentos sigue roto, para y di qué falló en el último mensaje.

## Reglas que no se negocian

- **`motor/estilo3d.js` no se toca.** Cambias `escena.js`, `claves.json` y las zonas marcadas de `index.html`.
  `motor/objetos.js` solo se amplía (añadir objetos nuevos que falten); no se cambian los existentes.
- **Nada de `Math.random()` ni de la hora del reloj** en el código del vídeo.
- **1080×1920 a 30 fps, voz y vídeo entre 75 y 95 s.**
- **Ninguna coma en pantalla.** Los subtítulos se escriben SIEMPRE con `node subtitulos.mjs`.
- Avisos normales de `npx hyperframes check` que se dejan: `outside_safe_zone` y `line_unread` en `.sub`,
  `contrast_aa_failure`, `canvas_content_at_edge`, `timeline_track_too_dense`, `KHR_parallel_shader_compile`,
  `font_face_local_only` de "Emoji".
- **Fidelidad:** el objeto tiene que ser como es por dentro de verdad (piezas reales, en su sitio, con su forma).
  Si no sabes cómo es, búscalo antes. Cada pieza que sale tiene su **etiqueta** con el nombre correcto.

## Cómo se ve (estética fija: copiar el vídeo de referencia)

Ilustración 3D, no foto: contornos finos negros, colores planos con sombra suave, **grano de papel** y el fondo que pida el tema
(`luz: "papel"` crema para objetos pequeños; calle/habitación/cielo con `mundo.escenario` para máquinas grandes; plano
técnico azul con `capa.plano`). Arriba, los **subtítulos** con la
palabra clave de color (`claves.json`). Encima del 3D: **etiquetas** con línea al punto exacto (`capa.etiqueta`) y
**tarjetas de datos con onda** (`capa.tarjeta`: seno, rectificada, alisada, rapida, cuadrada, plana, latido), listas ✓/✕
(`capa.lista`) y barras comparativas (`capa.barras`). Mira `SKILL.md` para el catálogo de objetos y de planos.

## Montaje

- **Un plano nuevo cada 2–4 s** (el de referencia: ~28 planos en 94 s), ninguno quieto: acercar, orbitar, entrar en la pieza.
- **Fotograma 0 ya engancha**: el objeto ya en cuadro y moviéndose, y el gancho en ≤ 6 palabras **con el objeto nombrado en las 3 primeras y
  una paradoja concreta** (mira «El gancho» del brief: es lo que decide las visitas). Escribe 3 ganchos y elige el mejor. La `clave` de la portada
  repite esa paradoja.
- Estructura: gancho → el objeto por fuera → **abrirlo** → pieza a pieza (qué hace cada una, con un dato y una tarjeta) →
  comparación con algo cotidiano (microondas, móvil…) → remate que enlaza con el gancho (**final en bucle**, ≤ 0,3 s tras la voz).
- Una cifra o una onda por tarjeta; lo que hay que leer, entero en pantalla también al final del plano.
- **Planos abiertos:** en cada plano se ve **la pieza entera** que se nombra y algo de lo que la rodea; nada de recortes que
  enseñan solo un trozo. Los primeros planos (macro) son pocos y breves, y siempre después de uno general de esa pieza.
- **Que se mueva todo** (el vídeo no puede verse «seco»). Importa `crearAnim` de `./motor/animacion.js` (mira `SKILL.md`) y usa **al menos 30
  animaciones por vídeo** (y `A.resaltar` en cada pieza que la voz nombra): `A.entrar` cada vez que aparece una pieza nueva, `A.flotar` en el objeto protagonista, `A.fluir` para
  la corriente/agua/aire que recorre un cable o tubo, `A.onda` para sonido, calor o señal, `A.humo` para humo y vapor,
  `A.separar` para abrir o despiezar, `A.pulso` cuando una pieza «trabaja», `A.chispas` en un golpe o contacto. Las piezas que
  funcionan se mueven mientras se explican (giran, suben, bajan, vibran), no se quedan quietas.
- **Siempre algo en movimiento:** en CADA plano hay al menos una cosa moviéndose además de la cámara (una pieza que trabaja, corriente que
  fluye, humo, ondas, algo que entra o sale). Un plano con todo quieto es un fallo. **Cuando la voz nombra una pieza, esa pieza se mueve**
  (entra, pulsa o se resalta) en ese mismo instante. Las tarjetas con números ya cuentan hacia arriba solas: úsalas.
- **Cámara viva:** TODOS los planos llevan `empuje` y/o `giro` (acercarse o inclinarse despacio), y de vez en cuando uno
  recorre la pieza de lado en vez de mirarla de frente. Nunca el mismo encuadre dos veces seguidas.
- **Todo apoyado:** vasos, platos, piezas… tocan la mesa o su soporte (sin flotar ni atravesar); comprueba la altura `y` de cada cosa.
- **Humo, vapor, luz y ondas** con formas claras y reconocibles (volutas blandas, rayos, flechas), no bolas grises sueltas;
  colores que se distingan del fondo.
- **Fondo siempre crema cálido** (paredes, techo y mesas en tonos `#fff2dc`/madera clara, como `O.sala`). Nada de grises, malvas
  ni marrones apagados: si hace falta una habitación, píntala en crema y con la luz `papel`.
- **Revisa dos snapshots por plano** (inicio y antes del corte): piezas cortadas, atravesadas, flotando o tapadas por etiquetas.
- Efectos de sonido con `sfx.json` + `node sfx.mjs` (whoosh en cortes, pop en etiquetas, tictac…), por debajo de la voz.

## Rapidez (no hay GPU)

Usa `npx hyperframes snapshot` para comprobar y `npx hyperframes check` hasta que salga limpio. **No ejecutes `hyperframes render`.**

**No renderices tú:** el render lo hace después el reloj (tarda ~50 min y tus órdenes se cortan a los pocos minutos). Tú dejas
`index.html`, `escena.js`, `assets/`, `claves.json`, `resumen.json` y el historial, y paras con `check` limpio y los snapshots
revisados. **No hay `video.mp4` ni `portada.jpg` al terminar tú: es lo correcto.**

## Qué tiene que quedar en la carpeta

| Archivo | Qué es |
|---|---|
| `guion.md` / `guion.txt` | Guion con fuentes de cada dato / solo la voz |
| `assets/voz.wav`, `assets/transcript.json` | Los pone `voz.sh` |
| `claves.json` | `{ "palabra": "n"\|"a"\|"v"\|"r" }`: palabras de color en los subtítulos (sin tildes ni mayúsculas) |
| `plan.md` | Tabla de planos con segundos, pieza, etiqueta/tarjeta y sonido |
| `escena.js`, `index.html` | El vídeo |
| `resumen.json` → `portada` | Gancho, clave y segundo de la portada (abajo); `portada.jpg` la saca el reloj tras el render |
| `resumen.json` | Lo que sube a YouTube (abajo). **Es JSON**, lo lee un script |

Y lo último: **añade una línea al final de `{{HISTORIAL}}`**:

```
- {{FECHA}} — <objeto> — <título de resumen.json>
```

## La portada

`portada.jpg` la saca el reloj tras el render con lo que pongas en `resumen.json` → `portada`: `gancho` (≤ 4 palabras, pregunta o dato),
`clave` (1–3 palabras en amarillo) y `segundo`. **`segundo` = un fotograma donde se vea ENTERO el objeto o su pieza más
reconocible, bien iluminado, sin etiquetas ni tarjetas encima y sin que sea el primero ni el último del vídeo** (no un techo vacío ni
un primer plano que no se entienda). Comprueba ese segundo con un snapshot (`npx hyperframes snapshot --at <segundo>`).

## `resumen.json`

```json
{
  "titulo": "Lo que hay dentro de tu cargador (y por qué no te cobra)",
  "descripcion": "Un cargador enchufado sin móvil gasta casi nada.\n¿Qué objeto quieres ver por dentro?",
  "etiquetas": ["cómo funciona", "cargador", "electrónica"],
  "hashtags": ["#shorts", "#comofunciona", "#electronica", "#ciencia"],
  "portada": { "gancho": "¿Cargador enchufado?", "clave": "TE COBRA", "segundo": 24.0 },
  "forma": "C",
  "pilar": "tecnologia"
}
```

Título < 70 caracteres. Descripción sin hashtags, acaba con la pregunta para comentar. Hashtags: 3–5, minúsculas, sin
tildes ni eñes, `#shorts` siempre. `forma`: `"C"` (explicación directa). `pilar`: la familia de hoy.

Cuando termines, di en un párrafo: el objeto, cuánto dura, qué pone la portada y si `check` salió limpio.
