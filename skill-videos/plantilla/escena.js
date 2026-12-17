// escena.js · Lo que pasa en ESTE vídeo: los objetos, la cámara, las etiquetas y las tarjetas.
// Es el único archivo de código que cambias para cada vídeo (además de index.html y claves.json).
// Todos los tiempos salen de assets/transcript.json: cada cosa aparece 0–0,1 s ANTES de que la voz la nombre.
//
// Ejemplo (12 s de muestra): «¿Te sube la factura? Un cargador enchufado guarda un condensador…»

import { crearMundo, THREE } from "./motor/estilo3d.js";
import { crearObjetos, crearCapa, COLOR } from "./motor/objetos.js";
import { crearAnim } from "./motor/animacion.js";

export async function crearEscena(canvas) {
  const mundo = crearMundo(canvas);
  const O = crearObjetos(mundo);
  const capa = crearCapa(mundo);
  const A = crearAnim(mundo);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ── Lugar 1: la pared con el enchufe, el cargador, el cable y el móvil sobre la mesa ──
  O.sala({ ancho: 140 });
  O.enchufe({ pos: [0, 2.2, 0] });
  const carg = O.cargador({ pos: [0, 1.92, 0.14] });
  A.flotar(carg, { amp: 0.012, vel: 1.6 });
  O.cable({ puntos: [[0, 1.42, 0.41], [0, 1.0, 0.5], [0.15, 0.4, 1.0], [0.7, 0.04, 2.1], [1.0, 0.04, 3.1]] });
  O.movil({ pos: [1.25, 0.05, 3.7], giro: 0 });
  // la corriente viaja por el cable hasta el móvil
  A.fluir({ puntos: [[0, 1.42, 0.45], [0, 1.0, 0.55], [0.15, 0.4, 1.05], [0.7, 0.1, 2.1], [1.0, 0.1, 3.1]], t: 1.0, dur: 4.0, n: 7, color: COLOR.naranja, vel: 0.5 });

  // ── Lugar 2 (a 20 m en x): la placa del cargador por dentro, con sus componentes ──
  const X = 20, Y = 2.4, S = 0.06; // centro de la placa y cara de la placa
  O.placa({ pos: [X, Y, 0.0], ancho: 1.3, alto: 1.7 });
  O.condensador({ pos: [X + 0.32, Y + 0.5, S] });
  O.puenteDiodos({ pos: [X - 0.3, Y + 0.5, S] });
  const trafo = O.transformador({ pos: [X + 0.3, Y - 0.1, S] });
  A.pulso(trafo, { t: 7.4, dur: 1.4, veces: 4, k: 0.06 });
  A.onda({ pos: [X + 0.3, Y - 0.1, S + 0.25], t: 7.4, dur: 1.6, rmax: 0.55, color: COLOR.amarillo, n: 2 });
  O.transistor({ pos: [X - 0.38, Y - 0.05, S] });
  O.disipador({ pos: [X - 0.38, Y - 0.62, S], escala: 0.8 });
  const chip = O.chip({ pos: [X + 0.35, Y - 0.62, S] });
  A.entrar(chip, { t: 5.5, dur: 0.5, desde: [0, 0.6, 0.3] });
  A.resaltar(trafo, { t: 7.0, dur: 1.4, color: COLOR.amarillo });
  O.optoacoplador({ pos: [X + 0.02, Y - 0.3, S] });
  O.usb({ pos: [X, Y - 0.82, S], girar: [0, 0, 0] });

  // ── Capa 2D: etiquetas clavadas a un punto 3D y tarjetas de datos ──
  capa
    .etiqueta({ t: 0.3, dur: 2.2, texto: "cargador", ancla: V(0.3, 2.3, 0.7), dx: 150, dy: -90, color: COLOR.cian })
    .tarjeta({ t: 3.0, dur: 2.2, x: 540, y: 1550, ancho: 760, etiqueta: "enchufado todo el año", valor: "7,4 kWh", color: "#fff", icono: "$", colorIcono: COLOR.rojo })
    .etiqueta({ t: 5.7, dur: 2.0, texto: "condensador", ancla: V(X + 0.32, Y + 0.6, 0.55), dx: 110, dy: -150, color: COLOR.naranja })
    .tarjeta({ t: 6.2, dur: 2.4, x: 540, y: 1560, ancho: 760, etiqueta: "en el condensador", valor: "≈ 325 V", onda: "alisada", colorOnda: COLOR.naranja })
    .tarjeta({ t: 9.0, dur: 2.6, x: 540, y: 1560, ancho: 760, etiqueta: "el transistor prende y apaga", valor: "59.084 veces/s", onda: "rapida", colorOnda: COLOR.amarillo });

  // ── Cámara (plano a plano) ──
  mundo.camara([
    { t: 0, pos: [1.6, 2.3, 7.0], mira: [0.3, 2.0, 0], fov: 34, empuje: 3, luz: "papel" },
    { t: 2.6, corte: true, pos: [0.9, 2.3, 6.6], mira: [0.1, 2.05, 0], fov: 34, giro: -2, empuje: 2, luz: "papel" },
    { t: 5.4, corte: true, pos: [X + 0.5, Y + 0.4, 3.6], mira: [X, Y, 0], fov: 34, giro: 2, empuje: 6, luz: "papel" },
    { t: 7.4, dur: 0.6, pos: [X + 0.55, Y + 0.8, 2.3], mira: [X + 0.3, Y + 0.45, 0.2], fov: 34, empuje: 8, luz: "papel" },
    { t: 9.0, corte: true, pos: [X - 0.45, Y + 0.1, 2.7], mira: [X - 0.2, Y - 0.05, 0.1], fov: 34, empuje: 8, luz: "papel" },
  ]);
  mundo.destellos.push(5.4);

  await mundo.listo();
  return mundo;
}
