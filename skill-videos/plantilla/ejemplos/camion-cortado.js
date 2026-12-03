// Ejemplo: un camión de la basura CORTADO POR LA MITAD (calle, corte, piezas con etiqueta, medidor y barras).
// Sirve de modelo para cualquier máquina grande: caja de piezas genéricas + escenario + capa 2D.
import { crearMundo, THREE } from "./motor/estilo3d.js";
import { crearObjetos, crearCapa, COLOR } from "./motor/objetos.js";

export async function crearEscena(canvas) {
  const mundo = crearMundo(canvas);
  const O = crearObjetos(mundo);
  const capa = crearCapa(mundo);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  mundo.escenario("ciudad");

  // ── Camión: chasis, ruedas y cabina ──
  const BLANCO = "#eef0f5", GRIS = "#bcc3d1", AZUL = "#3b66b8", NEGRO = "#2b2d36";
  O.caja({ tam: [7.2, 0.3, 1.8], pos: [0.2, 0.95, 0], color: NEGRO });
  for (const [x, z] of [[-2.2, 0.95], [-2.2, -0.95], [0.9, 0.95], [0.9, -0.95], [3.6, 0.95], [3.6, -0.95]]) O.rueda({ radio: 0.5, pos: [x, 0.5, z], ancho: 0.3 });
  O.caja({ tam: [1.9, 1.7, 1.9], pos: [3.7, 1.95, 0], color: AZUL, radio: 0.15 });
  O.caja({ tam: [0.05, 0.8, 1.5], pos: [4.68, 2.3, 0], color: "#9fd0f0" });
  O.caja({ tam: [0.1, 0.25, 1.7], pos: [4.72, 1.4, 0], color: NEGRO });

  // ── La caja de carga CORTADA: se quita la pared del lado de la cámara (z+) y se deja el borde pintado ──
  O.caja({ tam: [5.2, 0.14, 1.8], pos: [-0.9, 1.17, 0], color: GRIS });                     // suelo
  O.caja({ tam: [5.2, 2.3, 0.1], pos: [-0.9, 2.35, -0.85], color: BLANCO });                // pared del fondo (lado lejano)
  O.caja({ tam: [0.1, 2.3, 1.8], pos: [1.65, 2.35, 0], color: BLANCO });                    // pared de la cabina
  O.caja({ tam: [5.2, 0.12, 1.8], pos: [-0.9, 3.55, 0], color: BLANCO });                   // techo
  const BORDE = "#d9b36a";                                                                  // borde del corte
  O.caja({ tam: [5.2, 0.1, 0.1], pos: [-0.9, 1.25, 0.9], color: BORDE });
  O.caja({ tam: [5.2, 0.1, 0.1], pos: [-0.9, 3.5, 0.9], color: BORDE });
  O.caja({ tam: [0.1, 2.3, 0.1], pos: [1.65, 2.35, 0.9], color: BORDE });

  // ── Tolva trasera (boca baja, a la altura de la cintura) y pala barredora ──
  O.caja({ tam: [1.5, 0.12, 1.8], pos: [-3.95, 1.0, 0], color: GRIS, rot: [0, 0, -12] });
  const pala = O.caja({ tam: [0.14, 1.7, 1.7], pos: [-2.7, 2.1, 0], color: COLOR.naranja, radio: 0.05 });
  O.cilindro({ radio: 0.09, alto: 1.9, pos: [-2.0, 1.7, 0.4], eje: "x", color: COLOR.plata });               // pistón de la pala
  // ── Placa compactadora y pistón grande ──
  const placa = O.caja({ tam: [0.14, 2.0, 1.7], pos: [0.0, 2.3, 0], color: "#7d8296" });
  const piston = O.cilindro({ radio: 0.13, alto: 2.4, pos: [0.9, 2.3, 0], eje: "x", color: COLOR.plata });
  O.cilindro({ radio: 0.28, alto: 1.1, pos: [1.1, 0.95, 0.95], eje: "x", color: COLOR.amarillo });          // depósito de aceite

  // ── Bolsas de basura (esferas aplastadas) ──
  const bolsas = [];
  const cols = ["#2b2d36", "#3b66b8", "#2b2d36", "#4fbf7a", "#2b2d36"];
  for (let i = 0; i < 9; i++) {
    const g = O.esfera({ radio: 0.32, pos: [0.6 + (i % 3) * 0.28, 1.45 + Math.floor(i / 3) * 0.45, -0.3 + (i % 2) * 0.5], color: cols[i % cols.length] });
    g.scale.set(1, 0.8, 1); bolsas.push(g);
  }
  O.esfera({ radio: 0.3, pos: [-3.9, 1.35, 0.1], color: "#2b2d36" });                                       // una bolsa en la tolva

  // ── Animación: la pala barre y la placa empuja la basura contra la pared ──
  mundo.animar((t) => {
    pala.rotation.z = -0.5 + 0.5 * Math.sin(Math.max(0, t - 3) * 1.6);
    placa.position.x = -1.2 + 1.5 * Math.min(1, Math.max(0, (t - 7) / 3.5));
    piston.position.x = placa.position.x + 0.95;
  });

  // ── Etiquetas y tarjetas ──
  capa
    .etiqueta({ t: 1.0, dur: 2.4, texto: "tolva", ancla: V(-3.9, 1.1, 0.9), dx: -40, dy: 250, color: COLOR.cian })
    .etiqueta({ t: 3.4, dur: 2.6, texto: "pala barredora", ancla: V(-2.7, 2.2, 0.85), dx: 120, dy: -180, color: COLOR.naranja })
    .tarjeta({ t: 4.5, dur: 2.4, x: 540, y: 1560, ancho: 760, etiqueta: "baja y barre", valor: "2 veces/min", color: "#fff", icono: "↻", colorIcono: COLOR.naranja })
    .medidor({ t: 7.4, dur: 3.4, x: 540, y: 1560, ancho: 760, etiqueta: "fuerza de los pistones", texto: "más de 20 t", valor: 0.78, color: COLOR.naranja })
    .lista({ t: 10.8, dur: 1.2, x: 540, y: 1540, filas: [{ texto: "aire: se aplasta", ok: false }, { texto: "aceite: no se comprime" }] });

  // ── Cámara: general de calle → corte al interior → la pala → los pistones → general ──
  mundo.camara([
    { t: 0, pos: [-1.6, 4.0, 22], mira: [1.0, 2.5, 0], fov: 40, empuje: 2, luz: "dia" },
    { t: 3.0, corte: true, pos: [-3.2, 2.8, 6.5], mira: [-2.4, 2.1, 0], fov: 40, giro: 2, empuje: 4, luz: "dia" },
    { t: 6.8, corte: true, pos: [1.0, 2.6, 8.2], mira: [0.2, 2.2, 0], fov: 40, giro: -2, empuje: 3, luz: "dia" },
    { t: 10.5, corte: true, pos: [-1.6, 4.0, 22], mira: [1.0, 2.5, 0], fov: 40, empuje: 2, luz: "dia" },
  ]);

  await mundo.listo();
  return mundo;
}
