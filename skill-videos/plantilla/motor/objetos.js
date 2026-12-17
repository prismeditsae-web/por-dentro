// objetos.js · Biblioteca de OBJETOS REALES por dentro para el estilo «ilustración 3D».
// Cada función devuelve un THREE.Group ya pintado (mundo.pintura) y con tinta (mundo.marcar).
//
// Convención: lo que va sobre la placa mira hacia +z (la placa está en el plano xy, z = 0 es su cara).
// Unidades: 1 ≈ 15 cm en la vida real. Un cargador mide ~0,8; un enchufe europeo, ~1,1.
// Todo es fiel a cómo es de verdad: condensador con su «+», puente de diodos en rombo,
// transformador amarillo con núcleo negro, transistor con aleta metálica, USB-A hueco…
//
//   import { crearObjetos, crearCapa, COLOR } from "./motor/objetos.js";
//   const O = crearObjetos(mundo);
//   O.sala(); O.enchufe({ pos: [0, 2, 0] });

import { THREE } from "./estilo3d.js";

export const COLOR = {
  papel: "#efe3d0", pared: "#fff2dc", mesa: "#cf9a64", mesa2: "#b9844f",
  blanco: "#f4f2ed", gris: "#b8bcc8", grisOsc: "#7d8296", negro: "#2b2d36", negro2: "#3a3d4a",
  pcb: "#3d9962", pista: "#92d9a8", oro: "#e8b64c", azul: "#3b66b8", azulCl: "#6f9be0",
  amarillo: "#e9c24a", cobre: "#d98a4a", rojo: "#d9503f", verde: "#4fbf7a", naranja: "#f0a030",
  cian: "#3fb4e8", plata: "#d5d8e0",
};

/** Caja con las esquinas redondeadas, centrada en el origen; el grosor va en z. */
function rrGeo(w, h, d, r = 0.05) {
  const b = Math.min(r * 0.55, d * 0.35, w * 0.2, h * 0.2);
  const rw = Math.max(0.001, w / 2 - b), rh = Math.max(0.001, h / 2 - b), rr = Math.max(0.001, r - b);
  const s = new THREE.Shape();
  s.moveTo(-rw + rr, -rh); s.lineTo(rw - rr, -rh); s.quadraticCurveTo(rw, -rh, rw, -rh + rr);
  s.lineTo(rw, rh - rr); s.quadraticCurveTo(rw, rh, rw - rr, rh); s.lineTo(-rw + rr, rh);
  s.quadraticCurveTo(-rw, rh, -rw, rh - rr); s.lineTo(-rw, -rh + rr); s.quadraticCurveTo(-rw, -rh, -rw + rr, -rh);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return g;
}

export function crearObjetos(mundo) {
  const P = (c, op) => mundo.pintura(c, op);
  const M = (obj) => mundo.marcar(obj, "mundo", true);
  const mesh = (geo, color, pos = [0, 0, 0], rot = [0, 0, 0], op) => {
    const m = new THREE.Mesh(geo, P(color, op));
    m.position.set(...pos); m.rotation.set(...rot);
    return m;
  };
  const cajaR = (w, h, d, color, pos, r = 0.05, rot) => mesh(rrGeo(w, h, d, r), color, pos, rot);
  const caja = (w, h, d, color, pos, rot) => mesh(new THREE.BoxGeometry(w, h, d), color, pos, rot);
  // cilindro con el eje en z (sale de la placa)
  const cilZ = (r, largo, color, pos, seg = 64) => mesh(new THREE.CylinderGeometry(r, r, largo, seg), color, pos, [Math.PI / 2, 0, 0]);
  const grupo = (...hijos) => { const g = new THREE.Group(); hijos.forEach((h) => h && g.add(h)); return g; };
  const poner = (g, op = {}) => {
    if (op.pos) g.position.set(...op.pos);
    if (op.giro != null) g.rotation.z = (op.giro * Math.PI) / 180;
    if (op.girar) g.rotation.set(...op.girar.map((a) => (a * Math.PI) / 180));
    if (op.escala) g.scale.setScalar(op.escala);
    M(g); mundo.escena.add(g);
    return g;
  };

  const O = {};

  // ── Piezas genéricas (en el mundo, y arriba): para montar máquinas, vehículos, tuberías, sistemas… ──
  const ponerG = (g, op = {}) => {
    g.position.set(...(op.pos ?? [0, 0, 0]));
    g.rotation.set(...(op.rot ?? [0, 0, 0]).map((a) => (a * Math.PI) / 180));
    if (op.giro != null) g.rotation.y = (op.giro * Math.PI) / 180;
    if (op.escala) g.scale.setScalar(op.escala);
    M(g); mundo.escena.add(g);
    return g;
  };
  /** Caja (opcionalmente redondeada): { tam: [ancho, alto, fondo], pos (centro), color, radio, giro (grados en y), rot [x,y,z] } */
  O.caja = (op = {}) => { const [w, h, d] = op.tam ?? [1, 1, 1]; return ponerG(grupo(op.radio ? cajaR(w, h, d, op.color ?? COLOR.gris, [0, 0, 0], op.radio) : caja(w, h, d, op.color ?? COLOR.gris, [0, 0, 0])), op); };
  /** Cilindro: { radio, alto, pos (centro), color, eje: "y" (por defecto) | "x" | "z", seg } */
  O.cilindro = (op = {}) => {
    const m = mesh(new THREE.CylinderGeometry(op.radio ?? 0.3, op.radio2 ?? op.radio ?? 0.3, op.alto ?? 1, op.seg ?? 64), op.color ?? COLOR.gris);
    if (op.eje === "x") m.rotation.z = Math.PI / 2; else if (op.eje === "z") m.rotation.x = Math.PI / 2;
    return ponerG(grupo(m), op);
  };
  /** Esfera: { radio, pos, color } */
  O.esfera = (op = {}) => ponerG(grupo(mesh(new THREE.SphereGeometry(op.radio ?? 0.3, 64, 40), op.color ?? COLOR.gris)), op);
  /** Rueda de goma con llanta: { radio, ancho, pos, color } (eje en z; gira con rotation.z). */
  O.rueda = (op = {}) => { const r = op.radio ?? 0.4, a = op.ancho ?? 0.25; return ponerG(grupo(cilZ(r, a, COLOR.negro, [0, 0, 0], 32), cilZ(r * 0.6, a + 0.02, op.color ?? COLOR.plata, [0, 0, 0], 24), cilZ(r * 0.2, a + 0.04, COLOR.grisOsc, [0, 0, 0], 12)), op); };
  /** Engranaje plano (eje en z): { radio, dientes, grosor, pos, color } — se anima con g.rotation.z en mundo.animar. */
  O.engranaje = (op = {}) => {
    const R = op.radio ?? 0.5, n = op.dientes ?? 12, e = op.grosor ?? 0.12, sh = new THREE.Shape();
    for (let i = 0; i < n * 4; i++) {
      const a = (i / (n * 4)) * Math.PI * 2, rr = [R, R, R * 1.18, R * 1.18][i % 4];
      i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    const hole = new THREE.Path(); hole.absarc(0, 0, R * 0.25, 0, Math.PI * 2, true); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: e, bevelEnabled: false }); geo.translate(0, 0, -e / 2);
    return ponerG(grupo(mesh(geo, op.color ?? COLOR.grisOsc)), op);
  };
  /** Flecha 3D de un punto a otro: { desde, hasta, color, grosor } */
  O.flecha = (op = {}) => {
    const a = new THREE.Vector3(...(op.desde ?? [0, 0, 0])), b = new THREE.Vector3(...(op.hasta ?? [0, 1, 0]));
    const L = a.distanceTo(b), gr = op.grosor ?? 0.06, c = op.color ?? COLOR.rojo;
    const cuerpo = mesh(new THREE.CylinderGeometry(gr, gr, L - gr * 4, 32), c, [0, (L - gr * 4) / 2, 0]);
    const punta = mesh(new THREE.ConeGeometry(gr * 2.4, gr * 4, 14), c, [0, L - gr * 2, 0]);
    const g = grupo(cuerpo, punta);
    g.position.copy(a); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    M(g); mundo.escena.add(g); return g;
  };

  /** Pared de fondo (en z = 0) y mesa de madera (y = 0) que sale hacia la cámara. */
  O.sala = ({ pared = COLOR.pared, mesa = COLOR.mesa, ancho = 40, alto = 30, fondoMesa = 24 } = {}) => {
    // la pared es el «papel»: color casi plano (neutro) que recibe la sombra suave de los objetos pero no proyecta
    const pa = mesh(new THREE.PlaneGeometry(ancho, alto), pared, [0, alto / 2, -0.02], [0, 0, 0], { neutro: 1 });
    mundo.marcar(pa, "mundo", false); mundo.escena.add(pa);
    const me = mesh(new THREE.BoxGeometry(ancho, 0.3, fondoMesa), mesa, [0, -0.15, fondoMesa / 2 - 0.02]);
    const vetas = [];
    for (let i = 0; i < 9; i++) vetas.push(mesh(new THREE.BoxGeometry(ancho, 0.004, 0.05 + (i % 3) * 0.03), COLOR.mesa2, [0, 0.003, 0.6 + i * 1.3]));
    const g = grupo(me, ...vetas); g.userData.sinAntiparpadeo = true;
    M(g); mundo.escena.add(g);
    return g;
  };

  /** Enchufe europeo (tipo F «Schuko»): placa, hueco redondo, dos orificios y las dos pletinas de tierra. */
  O.enchufe = (op = {}) => {
    const g = grupo(
      cajaR(1.1, 1.1, 0.08, COLOR.blanco, [0, 0, 0.04], 0.1),
      cilZ(0.43, 0.04, COLOR.blanco, [0, 0, 0.09], 40),
      cilZ(0.37, 0.06, COLOR.gris, [0, 0, 0.1], 40),
      cilZ(0.3, 0.07, COLOR.negro2, [0, 0, 0.115], 40),
      cilZ(0.055, 0.08, COLOR.negro, [-0.095, 0, 0.14], 14),
      cilZ(0.055, 0.08, COLOR.negro, [0.095, 0, 0.14], 14),
      caja(0.05, 0.16, 0.05, COLOR.plata, [-0.34, 0, 0.12]),
      caja(0.05, 0.16, 0.05, COLOR.plata, [0.34, 0, 0.12]),
      cilZ(0.04, 0.02, COLOR.gris, [0, 0.49, 0.09], 12),
      cilZ(0.04, 0.02, COLOR.gris, [0, -0.49, 0.09], 12));
    return poner(g, op);
  };

  /** Cargador de móvil: bloque blanco con dos patillas (hacia -z, contra la pared) y USB abajo. */
  O.cargador = (op = {}) => {
    const ancho = op.ancho ?? 0.82, alto = op.alto ?? 1.0, fondo = op.fondo ?? 0.55;
    const g = grupo(
      cajaR(ancho, alto, fondo, COLOR.blanco, [0, 0, fondo / 2], 0.12),
      cilZ(0.2, 0.04, COLOR.gris, [0, 0.28, -0.02], 24),
      cilZ(0.04, 0.22, COLOR.plata, [-0.095, 0.28, -0.11], 14),
      cilZ(0.04, 0.22, COLOR.plata, [0.095, 0.28, -0.11], 14),
      caja(0.34, 0.06, 0.17, COLOR.grisOsc, [0, -alto / 2 - 0.01, fondo / 2]));
    return poner(g, op);
  };

  /** Cable blanco por puntos [[x,y,z],…] con un conector al final. */
  O.cable = ({ puntos, radio = 0.035, color = COLOR.blanco } = {}) => {
    const curva = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.4);
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, radio, 10, false), P(color));
    const con = cajaR(0.2, 0.09, 0.07, COLOR.gris, [0, 0, 0], 0.03);
    con.position.copy(curva.getPoint(1));
    con.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), curva.getTangent(1).normalize());
    const g = grupo(tubo, con);
    M(g); mundo.escena.add(g);
    return g;
  };

  /** La placa (PCB) verde con pistas, almohadillas y la línea blanca que separa «pared» de «USB». */
  O.placa = ({ ancho = 1.2, alto = 1.5, pos, giro, girar, escala, pistas = true } = {}) => {
    const g = grupo(cajaR(ancho, alto, 0.06, COLOR.pcb, [0, 0, 0.03], 0.04));
    if (pistas) {
      const tira = (x0, y0, x1, y1) => {
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
        g.add(caja(L + 0.04, 0.035, 0.012, COLOR.pista, [(x0 + x1) / 2, (y0 + y1) / 2, 0.066], [0, 0, Math.atan2(dy, dx)]));
      };
      const A = ancho / 2, B = alto / 2;
      const rutas = [
        [[-A * 0.8, B * 0.7], [-A * 0.2, B * 0.7], [-A * 0.2, B * 0.3]],
        [[A * 0.1, B * 0.8], [A * 0.1, B * 0.45], [A * 0.7, B * 0.45]],
        [[-A * 0.7, -B * 0.1], [-A * 0.1, -B * 0.1], [-A * 0.1, -B * 0.5]],
        [[A * 0.3, -B * 0.15], [A * 0.8, -B * 0.15], [A * 0.8, -B * 0.6]],
        [[-A * 0.5, -B * 0.55], [-A * 0.5, -B * 0.85], [A * 0.3, -B * 0.85]],
      ];
      for (const r of rutas) for (let i = 0; i < r.length - 1; i++) tira(...r[i], ...r[i + 1]);
      const pads = [[-0.6, 0.7], [-0.45, 0.58], [-0.1, 0.62], [0.4, 0.5], [0.55, 0.7], [-0.62, -0.1], [0.35, -0.2], [0.62, -0.45], [-0.3, -0.7], [0.5, -0.75]];
      for (const [px, py] of pads) g.add(cilZ(0.035, 0.016, COLOR.oro, [px * A, py * B, 0.07], 12));
      for (let i = 0; i < 14; i++) g.add(caja(0.07, 0.018, 0.01, COLOR.blanco, [-A * 0.92 + i * (A * 1.84 / 13), -B * 0.32, 0.066]));
    }
    return poner(g, { pos, giro, girar, escala });
  };

  // ── Componentes (origen = base sobre la placa, +z hacia arriba) ──

  /** Condensador electrolítico: lata azul con franja clara, tapa plateada con «+» y dos patas. */
  O.condensador = (op = {}) => {
    const r = op.radio ?? 0.19, h = op.alto ?? 0.46;
    const franja = mesh(new THREE.CylinderGeometry(r + 0.004, r + 0.004, h * 0.55, 64, 1, true, -0.5, 1.1), COLOR.azulCl, [0, 0, h * 0.42], [Math.PI / 2, 0, 0], { doble: true });
    return poner(grupo(
      cilZ(r, h, COLOR.azul, [0, 0, h / 2]), franja,
      cilZ(r * 0.94, 0.03, COLOR.plata, [0, 0, h + 0.005]),
      caja(r * 0.9, 0.035, 0.012, COLOR.grisOsc, [0, 0, h + 0.03]),
      caja(0.035, r * 0.9, 0.012, COLOR.grisOsc, [0, 0, h + 0.03]),
      mesh(new THREE.TorusGeometry(r * 0.78, 0.012, 8, 64), COLOR.grisOsc, [0, 0, h + 0.022]),
      cilZ(0.018, 0.1, COLOR.plata, [-r * 0.45, 0, -0.04], 8),
      cilZ(0.018, 0.1, COLOR.plata, [r * 0.45, 0, -0.04], 8)), op);
  };

  const diodo = () => grupo(
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 32), COLOR.negro, [0, 0, 0.07], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.035, 32), COLOR.plata, [0.075, 0, 0.07], [0, 0, Math.PI / 2]),
    caja(0.12, 0.014, 0.014, COLOR.plata, [-0.15, 0, 0.07]), caja(0.12, 0.014, 0.014, COLOR.plata, [0.15, 0, 0.07]));
  /** Puente rectificador: cuatro diodos en rombo (pasa la corriente alterna a continua). */
  O.puenteDiodos = (op = {}) => {
    const g = new THREE.Group(), d = 0.2;
    [[-d, d, 45], [d, d, -45], [d, -d, 45], [-d, -d, -45]].forEach(([x, y, a]) => {
      const dd = diodo(); dd.position.set(x, y, 0); dd.rotation.z = (a * Math.PI) / 180; g.add(dd);
    });
    return poner(g, op);
  };

  /** Transformador de ferrita: núcleo negro, carrete amarillo con cobre y cinta. */
  O.transformador = (op = {}) => poner(grupo(
    caja(0.2, 0.56, 0.4, COLOR.negro, [-0.22, 0, 0.2]), caja(0.2, 0.56, 0.4, COLOR.negro, [0.22, 0, 0.2]),
    cajaR(0.34, 0.5, 0.34, COLOR.amarillo, [0, 0, 0.19], 0.05), cajaR(0.3, 0.34, 0.3, COLOR.cobre, [0, 0, 0.21], 0.05),
    caja(0.36, 0.52, 0.05, COLOR.amarillo, [0, 0, 0.36]),
    ...[-0.2, 0, 0.2].map((x) => caja(0.03, 0.03, 0.12, COLOR.plata, [x, -0.3, -0.03]))), op);

  /** Transistor de potencia (TO-220): cuerpo negro, aleta metálica con agujero y tres patas. */
  O.transistor = (op = {}) => poner(grupo(
    caja(0.34, 0.4, 0.14, COLOR.negro, [0, 0.1, 0.07]), caja(0.34, 0.26, 0.04, COLOR.plata, [0, 0.43, 0.05]),
    cilZ(0.06, 0.06, COLOR.grisOsc, [0, 0.46, 0.05], 16),
    ...[-0.11, 0, 0.11].map((x) => caja(0.035, 0.26, 0.025, COLOR.plata, [x, -0.2, 0.03]))), op);

  /** Disipador: aletas de aluminio apiladas. */
  O.disipador = (op = {}) => {
    const g = new THREE.Group();
    for (let i = 0; i < 8; i++) g.add(caja(0.56, 0.05, 0.44, i % 2 ? COLOR.gris : COLOR.grisOsc, [0, -0.2 + i * 0.075, 0.22]));
    g.add(caja(0.56, 0.5, 0.05, COLOR.gris, [0, 0.07, 0.025]));
    return poner(g, op);
  };

  /** Chip de 8 patas con su punto de referencia. */
  O.chip = (op = {}) => {
    const g = grupo(cajaR(0.34, 0.3, 0.1, COLOR.negro, [0, 0, 0.07], 0.02), cilZ(0.025, 0.01, COLOR.gris, [-0.11, 0.09, 0.125], 10));
    for (let i = 0; i < 4; i++) {
      const x = -0.12 + i * 0.08;
      g.add(caja(0.035, 0.1, 0.02, COLOR.plata, [x, 0.19, 0.03])); g.add(caja(0.035, 0.1, 0.02, COLOR.plata, [x, -0.19, 0.03]));
    }
    return poner(g, op);
  };

  /** Puerto USB-A hembra: carcasa metálica, hueco y lengüeta blanca. */
  O.usb = (op = {}) => poner(grupo(
    cajaR(0.5, 0.2, 0.3, COLOR.gris, [0, 0, 0.15], 0.03), caja(0.43, 0.13, 0.04, COLOR.negro2, [0, 0, 0.3]), caja(0.36, 0.04, 0.03, COLOR.blanco, [0, 0, 0.31])), op);

  /** Resistencia: cuerpo beige con cuatro bandas. */
  O.resistencia = (op = {}) => poner(grupo(
    mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 32), "#dcc89a", [0, 0, 0.06], [0, 0, Math.PI / 2]),
    ...["#8a4b2a", "#2b2d36", "#d9503f", "#e8b64c"].map((col, i) => mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.022, 32), col, [-0.075 + i * 0.05, 0, 0.06], [0, 0, Math.PI / 2])),
    caja(0.1, 0.012, 0.012, COLOR.plata, [-0.16, 0, 0.06]), caja(0.1, 0.012, 0.012, COLOR.plata, [0.16, 0, 0.06])), op);

  /** Optoacoplador: cajita blanca de 4 patas (pasa la señal con luz para aislar los dos lados). */
  O.optoacoplador = (op = {}) => {
    const g = grupo(cajaR(0.26, 0.2, 0.14, COLOR.blanco, [0, 0, 0.07], 0.02), cilZ(0.02, 0.01, COLOR.gris, [-0.08, 0.06, 0.145], 8));
    for (let i = 0; i < 2; i++) { g.add(caja(0.03, 0.08, 0.02, COLOR.plata, [-0.07 + i * 0.14, 0.14, 0.03])); g.add(caja(0.03, 0.08, 0.02, COLOR.plata, [-0.07 + i * 0.14, -0.14, 0.03])); }
    return poner(g, op);
  };

  /** Tostadora de pie (y = 0 es la mesa): cuerpo cromado, dos ranuras con dos rebanadas, palanca y mando. */
  O.tostadora = (op = {}) => {
    const g = grupo(
      caja(1.5, 0.12, 0.8, COLOR.negro, [0, 0.06, 0]),
      cajaR(1.7, 0.95, 0.9, "#cdd1db", [0, 0.58, 0], 0.22),
      caja(1.35, 0.02, 0.17, COLOR.negro, [0, 1.065, 0.2]), caja(1.35, 0.02, 0.17, COLOR.negro, [0, 1.065, -0.2]),
      caja(1.2, 0.05, 0.05, "#eef0f5", [0, 0.9, 0.46]),
      caja(0.14, 0.4, 0.1, COLOR.negro, [0.62, 0.62, 0.47]), cilZ(0.11, 0.08, COLOR.rojo, [-0.6, 0.6, 0.47], 20));
    for (const z of [0.2, -0.2]) {
      g.add(cajaR(1.05, 0.9, 0.13, "#c98a43", [0, 1.2, z], 0.3));
      g.add(cajaR(0.86, 0.72, 0.135, "#f1d89c", [0, 1.22, z], 0.22));
    }
    return poner(g, op);
  };

  /** Móvil tumbado en la mesa (pantalla hacia arriba). */
  O.movil = (op = {}) => poner(grupo(
    cajaR(0.7, 1.45, 0.07, "#e8a89a", [0, 0, 0.035], 0.09), cajaR(0.62, 1.37, 0.01, COLOR.azul, [0, 0, 0.075], 0.07), cilZ(0.025, 0.012, COLOR.negro, [0, 0.62, 0.085], 14)),
    { ...op, girar: op.girar ?? [-90, 0, 0] });

  /** Microondas: caja, ventana oscura, panel con botones y mando. */
  O.microondas = (op = {}) => {
    const g = grupo(
      cajaR(2.0, 1.2, 1.4, "#e9e6df", [0, 0.6, 0.7], 0.08), cajaR(1.15, 0.82, 0.03, COLOR.negro2, [-0.32, 0.6, 1.41], 0.05),
      cajaR(0.5, 0.95, 0.03, "#cfccc4", [0.62, 0.6, 1.41], 0.04), caja(0.34, 0.12, 0.02, "#7fd6a8", [0.62, 0.95, 1.43]));
    for (let i = 0; i < 9; i++) g.add(cajaR(0.1, 0.08, 0.02, COLOR.gris, [0.5 + (i % 3) * 0.12, 0.72 - Math.floor(i / 3) * 0.11, 1.43], 0.02));
    g.add(cilZ(0.11, 0.03, COLOR.gris, [0.62, 0.3, 1.43], 20));
    return poner(g, op);
  };

  return O;
}

// ═════════════════════════════════════════════════════════════════════════
//  La CAPA 2D: etiquetas clavadas a un punto 3D y tarjetas de datos con ondas.
//  Todo es función de t (se recalcula en cada fotograma): determinista, sin GSAP.
// ═════════════════════════════════════════════════════════════════════════

const ESTILO_CAPA = `
#capa { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; z-index: 15; pointer-events: none; font-family: "Inter", "Montserrat", "Liberation Sans", sans-serif; }
#capa svg.lineas { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: visible; }
#capa .etq { position: absolute; display: flex; align-items: center; gap: 12px; padding: 12px 22px 12px 18px; border-radius: 16px;
  background: rgba(24,28,42,.93); color: #fff; font-weight: 700; font-size: 38px; line-height: 1; white-space: nowrap; box-shadow: 0 6px 0 rgba(36,23,38,.18); }
#capa .etq i { width: 16px; height: 16px; border-radius: 50%; background: var(--c, #f0a030); flex: none; }
#capa .tar { position: absolute; display: flex; align-items: center; justify-content: space-between; gap: 22px; padding: 22px 28px; border-radius: 26px;
  background: rgba(24,28,42,.94); color: #fff; box-shadow: 0 10px 0 rgba(36,23,38,.2); }
#capa .tar .txt { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
#capa .tar .eti { font-size: 32px; font-weight: 600; color: #aab0c4; line-height: 1.1; }
#capa .tar .val { font-size: 60px; font-weight: 800; line-height: 1; letter-spacing: -1px; white-space: nowrap; color: var(--c, #fff); }
#capa .tar svg.onda { flex: none; width: 260px; height: 110px; overflow: visible; }
#capa .tar .ico { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; font-size: 38px; background: var(--ic, #f0a030); color: #fff; flex: none; }
#capa .tar.lista { flex-direction: column; align-items: stretch; gap: 14px; }
#capa .tar.lista .fila { display: flex; align-items: center; gap: 16px; font-size: 42px; font-weight: 700; }
#capa .tar.lista .fila b { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; font-size: 26px; background: var(--c); flex: none; }
#capa .tar .barra { height: 16px; border-radius: 8px; background: #2d3350; overflow: hidden; margin-top: 8px; }
#capa .tar .barra div { height: 100%; border-radius: 8px; background: var(--c); }
`;

const ESTILO_CAPA2 = `#capa .tar .med { flex: none; width: 200px; height: 130px; overflow: visible; }
#capa .plano { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; background-color: #2c5fb0;
  background-image: linear-gradient(rgba(255,255,255,.12) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.12) 2px, transparent 2px),
                    linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px);
  background-size: 120px 120px, 120px 120px, 24px 24px, 24px 24px; }
#capa .plano svg { position: absolute; left: 40px; top: 380px; width: 1000px; height: 1100px; overflow: visible; }
#capa .plano text { stroke: none; font-family: "Liberation Mono", "Courier New", monospace; fill: #eef3ff; font-size: 32px; letter-spacing: 1px; }
#capa .plano .tit { position: absolute; left: 0; width: 1080px; top: 160px; text-align: center; font: 800 64px/1.1 "Montserrat", sans-serif; color: #fff; }
`;

const sm = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
const backOut = (u) => { const c = 1.9; const x = Math.min(1, Math.max(0, u)) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };

/** Camino SVG de una onda en una caja w×h. tipo: seno | rectificada | alisada | rapida | cuadrada | plana | latido. */
function ondaPath(tipo, fase, w = 330, h = 110) {
  const pts = [], N = 120, m = h / 2;
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * w, u = i / N;
    let y;
    switch (tipo) {
      case "seno": y = Math.sin((u * 2 + fase) * Math.PI * 2) * m * 0.85; break;
      case "rectificada": y = -Math.abs(Math.sin((u * 2 + fase) * Math.PI)) * m * 1.5 + m * 0.75; break;
      case "alisada": y = -(0.45 + 0.1 * Math.abs(Math.sin((u * 4 + fase * 2) * Math.PI))) * m * 1.6 + m * 0.8; break;
      case "rapida": y = (Math.floor((u * 24 + fase * 6) % 2) ? 1 : -1) * m * 0.7; break;
      case "cuadrada": y = (Math.floor((u * 3 + fase) % 2) ? 1 : -1) * m * 0.7; break;
      case "plana": y = Math.sin((u + fase) * Math.PI * 2) * 2; break;
      case "latido": y = Math.exp(-Math.pow((((u + fase) % 1) - 0.5) * 14, 2)) * -m * 1.2 + m * 0.6; break;
      default: y = 0;
    }
    pts.push(`${i ? "L" : "M"}${x.toFixed(1)} ${(m + y).toFixed(1)}`);
  }
  return pts.join(" ");
}

/**
 * Crea la capa 2D encima del canvas 3D. Se encadena:
 *   capa.etiqueta({ t, dur, texto, ancla: Vector3 (mundo), dx, dy, color })   → pastilla + línea hasta el punto 3D
 *   capa.tarjeta({ t, dur, x, y, ancho, etiqueta, valor, onda, color, colorOnda, icono }) → tarjeta de datos (x,y = centro en px)
 *   capa.lista({ t, dur, x, y, ancho, filas: [{ texto, ok }] })
 *   capa.barras({ t, dur, x, y, ancho, filas: [{ texto, valor 0–1, etiqueta, color }] })
 */
/** «≈ 325 V», «59.084 veces/s», «7,4 kWh»: devuelve f(0..1) que escribe el número subiendo desde 0. null si no hay número claro (o es un año). */
function cuentaHacia(txt) {
  const m = txt.match(/\d[\d.,]*/);
  if (!m) return null;
  const crudo = m[0].replace(/[.,]+$/, "");
  const dec = /,\d+$/.test(crudo) ? crudo.split(",")[1].length : 0;
  const miles = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(crudo);
  const n = Number(crudo.replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(n) || (n >= 1000 && n <= 2100 && !miles && !dec)) return null;
  const ini = m.index, fin = ini + m[0].length;
  return (u) => {
    const x = n * Math.min(1, Math.max(0, u));
    let s = dec ? x.toFixed(dec).replace(".", ",") : String(Math.round(x));
    if (miles) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return txt.slice(0, ini) + s + txt.slice(fin);
  };
}

export function crearCapa(mundo) {
  const root = document.getElementById("root");
  const st = document.createElement("style"); st.textContent = ESTILO_CAPA + ESTILO_CAPA2; document.head.appendChild(st);
  const capa = document.createElement("div"); capa.id = "capa";
  capa.innerHTML = `<svg class="lineas"></svg>`;
  root.appendChild(capa);
  const svg = capa.querySelector("svg");
  const etqs = [], tars = [], planos = [];
  const vec = new THREE.Vector3();
  const NS = "http://www.w3.org/2000/svg";

  const api = {
    etiqueta(op) {
      const el = document.createElement("div"); el.className = "etq"; el.style.setProperty("--c", op.color ?? COLOR.naranja);
      el.innerHTML = `<i></i><span>${op.texto}</span>`; capa.appendChild(el);
      const ln = document.createElementNS(NS, "line");
      ln.setAttribute("stroke", "#241726"); ln.setAttribute("stroke-width", "3"); ln.setAttribute("stroke-linecap", "round"); svg.appendChild(ln);
      const pt = document.createElementNS(NS, "circle");
      pt.setAttribute("r", "9"); pt.setAttribute("fill", op.color ?? COLOR.naranja); pt.setAttribute("stroke", "#241726"); pt.setAttribute("stroke-width", "3"); svg.appendChild(pt);
      etqs.push({ ...op, el, ln, pt }); return api;
    },
    tarjeta(op) {
      const el = document.createElement("div"); el.className = "tar"; el.style.setProperty("--c", op.color ?? "#fff");
      el.style.width = (op.ancho ?? 720) + "px"; if (op.colorIcono) el.style.setProperty("--ic", op.colorIcono);
      el.innerHTML = `${op.icono ? `<div class="ico">${op.icono}</div>` : ""}<div class="txt"><div class="eti">${op.etiqueta ?? ""}</div><div class="val">${op.valor ?? ""}</div></div>` +
        (op.onda ? `<svg class="onda" viewBox="0 0 330 110"><path fill="none" stroke="${op.colorOnda ?? COLOR.naranja}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path></svg>` : "");
      capa.appendChild(el); tars.push({ ...op, el, path: el.querySelector("path"), valEl: el.querySelector(".val"), cuenta: cuentaHacia(String(op.valor ?? "")) }); return api;
    },
    lista(op) {
      const el = document.createElement("div"); el.className = "tar lista"; el.style.width = (op.ancho ?? 640) + "px";
      el.innerHTML = op.filas.map((f) => `<div class="fila"><b style="--c:${f.ok === false ? COLOR.rojo : COLOR.verde}">${f.ok === false ? "✕" : "✓"}</b><span>${f.texto}</span></div>`).join("");
      capa.appendChild(el); tars.push({ ...op, el }); return api;
    },
    barras(op) {
      const el = document.createElement("div"); el.className = "tar lista"; el.style.width = (op.ancho ?? 760) + "px";
      el.innerHTML = op.filas.map((f) => `<div><div style="display:flex;justify-content:space-between;font-size:36px;font-weight:700"><span>${f.texto}</span><span style="color:${f.color ?? COLOR.naranja}">${f.etiqueta ?? ""}</span></div><div class="barra"><div style="--c:${f.color ?? COLOR.naranja};width:0%"></div></div></div>`).join("");
      capa.appendChild(el); tars.push({ ...op, el, barras: [...el.querySelectorAll(".barra > div")] }); return api;
    },
    /** Medidor de aguja (presión, velocidad…): valor de 0 a 1; sube desde 0 al entrar. { t, dur, x, y, ancho, etiqueta, valor, texto, color } */
    medidor(op) {
      const el = document.createElement("div"); el.className = "tar"; el.style.width = (op.ancho ?? 720) + "px";
      el.innerHTML = `<div class="txt"><div class="eti">${op.etiqueta ?? ""}</div><div class="val" style="color:${op.color ?? "#fff"}">${op.texto ?? ""}</div></div>` +
        `<svg class="med" viewBox="0 0 200 130"><path d="M20 115 A80 80 0 0 1 180 115" fill="none" stroke="#2d3350" stroke-width="16" stroke-linecap="round"/><path class="arco" d="M20 115 A80 80 0 0 1 180 115" fill="none" stroke="${op.color ?? "#f0a030"}" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/><line class="aguja" x1="100" y1="115" x2="100" y2="48" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="115" r="9" fill="#fff"/></svg>`;
      capa.appendChild(el); tars.push({ ...op, el, med: { arco: el.querySelector(".arco"), aguja: el.querySelector(".aguja") } }); return api;
    },
    /** Pantalla completa de plano técnico azul (cianotipo) con tu dibujo en SVG (viewBox 1000×1100, líneas blancas, texto con <text>). { t, dur, titulo, svg } */
    plano(op) {
      const el = document.createElement("div"); el.className = "plano";
      el.innerHTML = `<div class="tit">${op.titulo ?? ""}</div><svg viewBox="0 0 1000 1100" fill="none" stroke="#dfe9ff" stroke-width="4">${op.svg ?? ""}</svg>`;
      capa.insertBefore(el, capa.firstChild); planos.push({ ...op, el }); return api;
    },
    render(t) {
      for (const p of planos) { const u = (t - p.t) / 0.2, v = (p.t + p.dur - t) / 0.2; p.el.style.opacity = t < p.t || t > p.t + p.dur ? 0 : Math.min(1, u, v); }
      for (const k of tars) {
        if (t < k.t || t > k.t + k.dur) { k.el.style.opacity = 0; continue; }
        const u = (t - k.t) / 0.32, v = (k.t + k.dur - t) / 0.16;
        const e = backOut(u) * sm(v);
        k.el.style.opacity = Math.min(1, u * 3, v * 3);
        k.el.style.left = (k.x - k.el.offsetWidth / 2) + "px";
        k.el.style.top = (k.y - k.el.offsetHeight / 2 + (1 - e) * 60) + "px";
        k.el.style.transform = `scale(${0.85 + 0.15 * e})`;
        if (k.med) { const v = (k.valor ?? 0.5) * sm((t - k.t - 0.2) / 0.8); k.med.arco.setAttribute("stroke-dasharray", `${v * 100} 100`); k.med.aguja.setAttribute("transform", `rotate(${-90 + v * 180} 100 115)`); }
        if (k.path) k.path.setAttribute("d", ondaPath(k.onda, (t - k.t) * (k.velocidad ?? 0.5)));
        if (k.cuenta) k.valEl.textContent = k.cuenta(sm((t - k.t - 0.1) / 0.9));
        if (k.barras) k.barras.forEach((b, i) => { b.style.width = (100 * (k.filas[i].valor ?? 0) * sm((t - k.t - 0.25 - i * 0.2) / 0.7)) + "%"; });
      }
      const cam = mundo.camara3d;
      for (const e of etqs) {
        if (t < e.t || t > e.t + e.dur) { e.el.style.opacity = 0; e.ln.setAttribute("opacity", 0); e.pt.setAttribute("opacity", 0); continue; }
        const u = (t - e.t) / 0.25, v = (e.t + e.dur - t) / 0.14, a = Math.min(1, u * 3, v * 3);
        vec.copy(e.ancla).project(cam);
        const px = (vec.x * 0.5 + 0.5) * 1080, py = (1 - (vec.y * 0.5 + 0.5)) * 1920;
        const dx = e.dx ?? 120, dy = e.dy ?? -110;
        const w = e.el.offsetWidth, h = e.el.offsetHeight;
        const lx = Math.min(1080 - 24 - w, Math.max(24, dx < 0 ? px + dx - w : px + dx));
        const ly = Math.min(1700 - h, Math.max(380, py + dy - h / 2));
        const g = sm(u * 1.6); // la línea se dibuja desde la pieza hasta la etiqueta
        e.el.style.opacity = a * g; e.el.style.left = lx + "px"; e.el.style.top = ly + "px";
        const ex = px + (Math.min(lx + w, Math.max(lx, px)) - px) * g, ey = py + (ly + h / 2 - py) * g;
        e.ln.setAttribute("x1", px); e.ln.setAttribute("y1", py); e.ln.setAttribute("x2", ex); e.ln.setAttribute("y2", ey); e.ln.setAttribute("opacity", a);
        e.pt.setAttribute("cx", px); e.pt.setAttribute("cy", py); e.pt.setAttribute("opacity", a);
      }
    },
  };
  const r0 = mundo.render.bind(mundo);
  mundo.render = (t) => { r0(t); api.render(t); };
  return api;
}
