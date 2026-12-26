# Visto Por Dentro: dónde va esto

> Si eres Claude y llegas aquí: lee este archivo entero. Última actualización: 3 de diciembre de 2026.
> **Aquí solo se toca este canal.** Curiosidades Animadas (`Desktop/Videos Claude Code/skill-videos-github/`) y Círculo
> Cerrado son de otras conversaciones: no se tocan. De ellos solo se copió maquinaria.

## Qué es

Canal de vídeos verticales de ~90 s que explican **cómo son por dentro objetos reales** (cargador, enchufe, placa con
sus componentes…). Estética del vídeo de referencia `Downloads/videoplayback (6).mp4` (cargador enchufado, 94 s):
3D con aspecto de ilustración, tinta fina, colores planos, **papel crema con grano**, etiquetas con línea, tarjetas de
datos con ondas, subtítulos arriba con palabra clave de color.

## Cómo funciona (igual que Curiosidades Animadas)

GitHub Actions (repo **público**, gratis), reloj diario a las 10:20 Madrid (`.github/workflows/video-del-dia.yml`):
`dia.sh` → `generar.sh` (Claude Sonnet con el plan Pro monta el vídeo con la skill) → `subir.mjs` (YouTube, programado).
PC apagado. Una familia de objetos por día (hogar · tecnologia · cocina).

## Referencias (3/12): 4 vídeos, no solo electrónica

`Downloads/videoplayback (6)` cargador (papel crema) · `(7)` dispensador de agua con célula Peltier · `(10)` túnel de lavado ·
`(11)` camión de la basura. Los tres últimos son máquinas grandes en habitación/calle, con cortes por la mitad, planos técnicos
azules, medidores y comparaciones. Por eso `objetos.js` tiene piezas genéricas (caja, cilindro, rueda, engranaje, flecha) y la
capa 2D tiene `medidor` y `plano` (cianotipo). Receta completa en `skill-videos/SKILL.md`. Hecho y renderizado: `plantilla/ejemplos/camion-cortado.js` (camión de la basura cortado por la mitad en una calle).
**Falta** probar que Claude lo monta bien solo en la nube con otro tema.

## Qué hay

- `skill-videos/SKILL.md`: la skill (pasos, objetos, capa 2D, cámara).
- `skill-videos/plantilla/`: `index.html` (papel, subtítulos arriba), `escena.js` (ejemplo de 12 s: cargador → placa →
  condensador → transistor), `motor/estilo3d.js` (motor de tinta de Curiosidades + luces `papel` y `plano`),
  `motor/objetos.js` (**nuevo**: objetos reales procedurales + `crearCapa`: etiquetas y tarjetas).
- `skill-videos/automatizacion/`: scripts copiados y adaptados (`generar.sh` sin 2D/3D ni modelos, duración 75–100 s,
  `prompt.md` nuevo, `canales/como-se-hace.md` el brief).
- `skills-extra/`: hyperframes y media-use (copiadas).

## Estado (3/12)

- **Hecho:** estructura, motor de objetos, capa 2D, página con papel y subtítulos, brief, skill, workflow adaptado.
- **Visto en pantalla (3/12, navegador local):** la escena de muestra carga sin errores: tinta, papel crema, subtítulos
  arriba con palabra de color, etiquetas con línea, tarjetas con onda y la placa con todas sus piezas se reconocen.
  Calibrado: pared `#fff2dc` sin luz propia (`neutro`, recibe sombra suave), luz `papel` aclarada, viñeta 0,04 y grano al 32 %.
- **Render real probado (3/12):** HyperFrames 0.10.10 instalado en el PC; `check` con 0 errores y render de 12 s a 30 fps en 20 s
  (1080×1920, sin voz). Sale como la vista previa: papel crema, tinta, subtítulos de color, etiquetas y tarjetas.
- **Voz probada (3/12):** guion de prueba de 243 palabras → Gemini (Charon) dio 76 s con transcript por palabra; `subtitulos.mjs` escribió 66 subtítulos con colores. `voz.sh` ya avisa con el rango 75–95 s. (Prueba en el scratchpad, no en el proyecto.)
- **SIN PROBAR todavía:** sfx, la ejecución completa en GitHub con Claude, el grano de papel de cerca, y los objetos que aún no salen en la escena (resistencia, microondas, móvil con cable).
- **Truco para ver la página en local:** `python -m http.server 8777 --directory skill-videos/plantilla`, abrir
  `http://localhost:8777/index.html`, `document.documentElement.style.zoom = 0.3` para verla entera y
  `__timelines.main.seek(t); __escena.render(t)` para un segundo concreto. Ojo: el navegador cachea los módulos (.js):
  recarga con `fetch(url, {cache: 'reload'})` antes de `location.reload()`.
- **Pendiente de Rubén:** nombre del canal, cuenta de Google/YouTube nueva, repo público en GitHub, secretos
  (`CLAUDE_CODE_OAUTH_TOKEN`, `GEMINI_API_KEY`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` con `autorizar.mjs`),
  y la página de privacidad de la app de Google (en Curiosidades está en `paginas/`). Nunca claves en el chat.
- **Decisiones por defecto (cambiables):** enchufe europeo tipo F (público en español), 75–95 s, `#shorts`, 10:20 Madrid.
- Nombre del canal: **Visto Por Dentro** (@VistoPorDentroPOV, creado el 9/12; YouTube no dejó «Por Dentro»). Repo: prismeditsae-web/por-dentro. La carpeta `Desktop/POR DENTRO YT` es un intento previo abandonado: se puede borrar. `marca/` tiene banner y foto de perfil (el banner ya dice «Visto Por Dentro»).

## En marcha (9/12)

- Los 5 secretos puestos; `comprobar-youtube.yml` confirma el canal @vistopordentropov y que el token no caduca. App de Google en producción (páginas en `docs/`, GitHub Pages).
- Reloj `Vídeo del día` ENCENDIDO. `Reseña del domingo` sigue apagado.
- Vigilar: la prueba tardó 5 h 8 min (límite del trabajo: 350 min) y Google puede dejar en privado las subidas de apps sin auditar.
- **15/12, revisión de los 5 primeros vídeos:** subtítulos con contorno más grueso; etiquetas/tarjetas/planos con letra más grande; render y portada **fuera de Claude** (`generar.sh` paso 4; el 13/12 se perdió un vídeo porque Claude no podía renderizar ~50 min); reglas nuevas en `prompt.md` (planos abiertos, todo apoyado, humo claro, fondo crema, portada con la pieza); más caras en esferas/cilindros y sombra 4096. **Sin probar en la nube**: el render+portada de `generar.sh` se estrena con el vídeo de las 13:15. Sin arreglar: líneas de tinta a trazos en curvas finas.
- **16/12, «se ve seco»:** luz `papel` más cálida y con más contraste (sol más bajo, sombras frías), brillo/rayos/polvo animados en `index.html`, y `motor/animacion.js` nuevo (entrar, flotar, separar, pulso, girar, fluir, humo, onda, chispas). `prompt.md` exige ≥ 14 animaciones y cámara siempre en movimiento. Probado en la escena de muestra; el primer vídeo en la nube con esto es el de las 10:20.
- **17/12, más animación:** `A.resaltar`, cifras de las tarjetas que cuentan hacia arriba, línea de la etiqueta que se dibuja, humo sin tinta (nubes, no pompas). `prompt.md`: ≥ 30 animaciones y movimiento en cada plano. También reglas de gancho (según visitas) en `canales/como-se-hace.md`.

## Para Claude: cómo retomar (18/12)

1. Lee este archivo y la memoria del proyecto (`memory/`): estado, cuentas de GitHub, preferencias de Rubén, herramientas.
2. **GitHub:** subir siempre con el token de `prismeditsae-web` (ver memoria `github-cuentas`); nunca tocar la cuenta de Curiosidades.
3. Antes de decidir nada sobre temas o formato, mira las visitas: `gh workflow run estadisticas.yml`.
4. Cambios al motor o a las instrucciones: probar en local con `hyperframes snapshot`/`check`, subir, y revisar el siguiente vídeo real.
5. No lanzar vídeos de prueba sin que Rubén lo pida (gastan el plan Pro). El reloj diario (10:20 Madrid) ya hace uno al día.

## 20/12

- El vídeo del 19/12 (bolígrafo retráctil) se perdió por un 503 de la voz de Gemini. Ahora `voz.sh` reintenta con esperas y el workflow tiene un **segundo intento a las 14:00 de Madrid** (solo si ese día no se ha apuntado ninguna subida en `como-se-hace-programados.json`). El segundo intento está sin probar en la nube. El bolígrafo no se ha recuperado (no lo pidió).
- **20/12, visto el de la cafetera:** animación y modelos, **perfectos (no tocar)**. Fallo: el guion no se entendía. Regla nueva «Que lo entienda todo el mundo» en el brief.

## 21/12: el canal pasa a 2D (decisión de Rubén)

- Motivo: vio la skill «videos-explicativos-claude» (Viegas Estudio, zip en Descargas) y quiere vídeos **2D** con **voz de Gemini** y **sin aprobar el guion**.
- Motor nuevo en `skill-videos/motor2d/` (copia de esa skill: `motor/explica.js`, `scripts/render.mjs`, referencias, música y efectos propios, 3 ejemplos). El 3D antiguo sigue en `skill-videos/plantilla/` y se puede volver a usar con `ESTILO_VIDEO=3d`.
- Flujo: `generar.sh` (2D por defecto) → Claude escribe `voz.txt` y `escena.html` con `prompt2d.md` → `voz2d.sh` (Gemini con reintentos; `voz_gemini.py` pasa las palabras al formato del motor) → el script comprueba anclas, renderiza con `render.mjs ... --calidad final --fps 30 --mb 2` y copia a `video.mp4`.
- Duración nueva: **45–60 s** (130–170 palabras); comprobación 35–65 s.
- Probado en local: render del ejemplo del cristal (35 s en 61 s, 1080x1920) y la conversión de voz. **Sin probar en la nube**: el primer vídeo 2D será el de las 10:20 del 21/12 (si falla, segundo intento a las 14:00). Si falla, mirar `claude.log` y el paso «Motor 2D» del workflow (Playwright/Chromium).

## 26/12: contenido nuevo, «¿Para qué sirve ese detalle?»

Sustituye a «el objeto por dentro» (Rubén pidió cambiarlo por una sola idea). Un detalle cotidiano por vídeo, 35–48 s, respuesta comprobada con fuente (ojo a los mitos). Cambiados el brief, `prompt2d.md`, `voz2d.sh` y el margen de duración de `generar.sh`. Sigue en 2D, mismo reloj y horario. Comparar visitas con la base anterior (≈1.000–1.300 por vídeo).
