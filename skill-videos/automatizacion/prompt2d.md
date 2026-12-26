# Encargo: el vídeo de hoy para `{{CANAL}}` ({{DIA}} {{FECHA}})

**Hoy es {{DIA}}. Familia de objetos de hoy: `{{PILAR}}`** (hogar · tecnologia · cocina; mira el brief). El canal va de **«¿Para qué sirve ese
detalle?»**: elige UN detalle de un objeto cotidiano que casi todos han visto y casi nadie sabe para qué sirve (mira «Qué detalle elegir» del brief y su
banco de ideas), que no esté en el historial, y **comprueba la respuesta con una fuente fiable antes de escribir nada**. Explica solo ese detalle.

Vas a hacer un vídeo vertical **explicativo 2D** (ilustración vectorial animada en una página HTML) con el motor que tienes en
`{{MOTOR2D}}` (lo llamaremos `<motor2d>`). Es una página con un mundo SVG de 1080×1920 que se dibuja para cualquier segundo
(`window.seek(t)`); **todo va anclado a las palabras de la voz**, nunca a segundos a ojo.

## Antes de empezar (lee esto, en este orden)

1. `<motor2d>/referencias/requisitos.md` y `<motor2d>/referencias/calidad-visual.md` y `<motor2d>/referencias/ganchos.md`.
2. El ejemplo terminado más parecido: `<motor2d>/ejemplos/malos-olores-lavabo/` (escena.html, voz.txt) y `cristal-empanado/`.
3. La cabecera de `<motor2d>/motor/explica.js` (la API: `X.en`, `X.anima`, `X.traza`, `X.camara`, `X.particulas`, `X.subtitulos`, `X.sonido`, `X.lupa`…)
   y `<motor2d>/motor/materiales.js`.

## Dónde estás

Ya estás **dentro de la carpeta del proyecto**. Tiene `escena.html` (plantilla de partida), `estilo.json` y la carpeta `voz/`.
**No crees otro proyecto.** `motor/` lo sirve el render desde `<motor2d>`: **no lo copies ni lo toques**.

## Los pasos (nadie te mira: no preguntes nada ni esperes aprobaciones)

1. **Guion → `voz.txt`** (solo lo que se dice, literal, sin acotaciones). **100–135 palabras (≈ 35–48 s con la voz de Gemini a 2,8–3 palabras/s).**
   Apunta cada dato y su fuente en `guion.md` (busca con WebSearch/WebFetch; lo que no puedas comprobar, se redondea o se quita).
   Escribe 3 ganchos, elige el mejor y ponlo de primera frase. Estructura: gancho señalando el detalle → qué pasaría sin él → para qué sirve, en 2–3 pasos → un remate que sorprenda
   → cierre que vuelve al gancho. Frases de 6–12 palabras. **Pocas comas** (cada una es una pausa).
2. **Voz:** `bash {{AQUI}}/voz2d.sh` (con el tiempo límite de la orden al máximo, 10 min). Genera la voz con Gemini, reintenta sola si
   Gemini está saturado y deja `voz/voz.wav`, `voz/timeline.json` y `voz/timeline.js`. Si dice que dura fuera de 34–52 s, ajusta
   `voz.txt` y repite. **No ejecutes whisper ni `hyperframes`.** Si tras 3 intentos sigue sin salir la voz, para y cuéntalo.
3. **La escena → `escena.html`** (parte de la plantilla que ya hay). Dibuja **el objeto real en sección** (corte transversal) con sus
   piezas reales, cada idea entra **en su palabra** (`X.en('palabra')`, con `X.debe`), cámara siempre viva, etiquetas cortas (1–3 palabras),
   flujos con `X.particulas`, lupa para el detalle, sonidos con `X.sonido`. Un cambio visual cada 2–4 s. Primer fotograma = la imagen más fuerte
   con el titular del gancho. **Ponlo en `estilo.json`**: `{ "musica": "…", "musica_db": -22, "sfx_db": -10, "voz_fx": "natural" }` (elige un estilo de
   `<motor2d>/musica/catalogo.json`).
4. **Revisar** (solo estos tres, **nunca** el modo `video`):
   - `node <motor2d>/scripts/render.mjs . comprobar` → 0 anclas perdidas (si falta una, cambia la palabra ancla por otra que esté escrita tal cual en `voz.txt`).
   - `node <motor2d>/scripts/render.mjs . hoja 18` → mira `resultados/hoja.jpg`: en cada momento se ve lo que dice la voz, nada tapado por los
     subtítulos, nada fuera de sitio, el texto se lee en un móvil. Corrige y repite.
   - `node <motor2d>/scripts/render.mjs . gancho` → mira `resultados/gancho.jpg` y pasa la lista de `ganchos.md`.
5. **Cierre:** `resumen.json` y la línea del historial (abajo).

**No renderices el vídeo tú:** lo hace el reloj después (tus órdenes se cortan a los pocos minutos y el render tarda más). Cuando termines
**no hay `video.mp4` ni `portada.jpg`: es lo correcto.**

## Que lo entienda todo el mundo (manda sobre cualquier otra regla del guion)

Mira «Que lo entienda todo el mundo» del brief: lo tiene que entender alguien de 10 años. **El truco primero, con una comparación de casa;
qué hace cada pieza antes que cómo se llama; máximo 3 piezas y 2 cifras; nada de unidades raras; cada paso con su porqué; el momento clave, despacio**
(6–8 s con el interior a la vista y bolitas o flechas que siguen el recorrido). Antes de dar el guion por bueno, léelo como si no supieras nada y
reescribe lo que no se entienda.

## Reglas visuales que no se negocian

- **Dibuja el objeto real**, no iconos genéricos: forma, proporciones y piezas correctas, en su sitio. Si no sabes cómo es por dentro, búscalo antes.
  Cada pieza que sale lleva su **etiqueta** con el nombre correcto.
- Colores con significado (agua azul, gas/vapor claro, calor naranja/rojo, peligro rojo, bien verde) y **un color de acento** por vídeo.
- **Cámara viva** (`X.camara`): plano general → detalle de cada paso → vuelve a abrir en el giro. Que se vea **la pieza entera** que se nombra.
- **Siempre algo moviéndose**: en cada plano algo fluye, gira, sube, vibra o entra. **Cuando la voz nombra una pieza, esa pieza se mueve** en su palabra.
- **Nada de `Math.random()` ni de la hora del reloj**; solo funciones del tiempo `t`.
- Subtítulos con `X.subtitulos` (palabra clave de color, `y: 1470`). Sin comas en pantalla.
- **Sin marcas ni logos reales. Sin personas con cara.** Nada inventado.
- Seguridad: si se enseña un aparato eléctrico por dentro, es una ilustración; se avisa en la descripción.
- El vídeo acaba en bucle: la última frase enlaza con la primera, y la escena acaba ≤ 0,5 s después de la voz.

## Qué tiene que quedar en la carpeta

| Archivo | Qué es |
|---|---|
| `voz.txt`, `guion.md` | Lo que se dice / el guion con la fuente de cada dato |
| `voz/voz.wav`, `voz/timeline.json`, `voz/timeline.js` | Los pone `voz2d.sh` |
| `escena.html`, `estilo.json` | El vídeo |
| `resumen.json` | Lo que sube a YouTube y la portada (abajo). **Es JSON**: lo lee un script |

Y lo último: **añade una línea al final de `{{HISTORIAL}}`**:

```
- {{FECHA}} — <objeto> — <título de resumen.json>
```

## La portada y `resumen.json`

`portada.jpg` la saca el reloj tras el render con lo de `resumen.json` → `portada`: `gancho` (≤ 4 palabras, pregunta o dato), `clave` (1–3 palabras en
amarillo, la paradoja) y `segundo` = **un fotograma donde se vea ENTERO el objeto o su pieza más reconocible, sin etiquetas ni tarjetas encima, ni el primero
ni el último**. Compruébalo con `node <motor2d>/scripts/render.mjs . frame <segundo> resultados/p.png` y míralo.

```json
{
  "titulo": "El agujero de tu boli no es un adorno",
  "descripcion": "Si alguien se traga el capuchón, por ahí puede pasar el aire.\n¿Qué otro detalle quieres que expliquemos?",
  "etiquetas": ["para qué sirve", "bolígrafo", "curiosidades"],
  "hashtags": ["#shorts", "#curiosidades", "#comofunciona", "#ciencia"],
  "portada": { "gancho": "¿Agujero en el boli?", "clave": "NO ES ADORNO", "segundo": 12.0 },
  "forma": "C",
  "pilar": "cocina"
}
```

Título < 70 caracteres. Descripción sin hashtags, acaba con la pregunta para comentar. Hashtags: 3–5, minúsculas, sin tildes ni eñes, `#shorts` siempre.
`forma`: `"C"`. `pilar`: la familia de hoy.

Cuando termines, di en un párrafo: el objeto, cuánto dura, qué pone la portada y si `comprobar` salió con 0 anclas perdidas.
