// ═════════════════════════════════════════════════════════════════════════
//  animacion.js · movimiento listo para usar sobre los objetos 3D.
//  Todo es función de t (determinista): se recalcula en cada fotograma.
//
//    import { crearAnim } from "./motor/animacion.js";
//    const A = crearAnim(mundo);
//
//    A.entrar(obj, { t: 2, dur: 0.6, desde: [0, -0.5, 0] })     aparece con rebote (antes de t no se ve)
//    A.flotar(obj, { amp: 0.05, vel: 1.4 })                     sube y baja suave, siempre (da vida)
//    A.separar(obj, { t: 4, dur: 1, dx: 0, dy: 1.2, dz: 0, vuelveEn: 9 })   vista despiezada y vuelve
//    A.pulso(obj, { t: 5, dur: 1.2, veces: 3 })                 late (se agranda y encoge)
//    A.resaltar(obj, { t: 3, dur: 1.4 })                        anillo que parpadea alrededor de la pieza que la voz nombra
//    A.girar(obj, { eje: "z", vel: 1, t: 0, hasta: 99 })        gira
//    A.fluir({ puntos: [[x,y,z], …], t, dur, n: 8, color })     bolitas que viajan por un cable/tubo (energía, agua, aire)
//    A.humo({ pos: [x,y,z], t, dur, alto: 2 })                  volutas que suben, se hinchan y se deshacen
//    A.onda({ pos: [x,y,z], t, dur, rmax: 1.5, color })         anillos que se expanden (sonido, calor, señal)
//    A.chispas({ pos: [x,y,z], t, dur, color })                 destellos que salen disparados
// ═════════════════════════════════════════════════════════════════════════
import { THREE } from "./estilo3d.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (u) => { const x = clamp(u); return x * x * (3 - 2 * x); };
// rebote al llegar (easeOutBack): pasa un poco de 1 y vuelve
const rebote = (u) => { const x = clamp(u), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const V3 = (a) => new THREE.Vector3(...a);

export function crearAnim(mundo) {
  const P = (c) => mundo.pintura(c);
  const blob = (r, color, seg = 24, tinta = true) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.65)), P(color));
    mundo.marcar(m, "mundo", tinta); mundo.escena.add(m); m.visible = false;
    return m;
  };
  const A = {};

  A.entrar = (obj, { t = 0, dur = 0.55, desde = [0, -0.4, 0], escala0 = 0.55 } = {}) => {
    const base = obj.position.clone(), s0 = obj.scale.clone();
    mundo.animar((tt) => {
      const u = (tt - t) / dur;
      if (u <= 0) { obj.visible = false; return; }
      obj.visible = true;
      const k = rebote(u), e = suave(u);
      obj.position.set(base.x + desde[0] * (1 - e), base.y + desde[1] * (1 - e), base.z + desde[2] * (1 - e));
      obj.scale.copy(s0).multiplyScalar(escala0 + (1 - escala0) * k);
    });
    return obj;
  };

  A.flotar = (obj, { amp = 0.05, vel = 1.4, fase = 0, giro = 0 } = {}) => {
    const base = obj.position.clone(), r0 = obj.rotation.z;
    mundo.animar((t) => {
      obj.position.y = base.y + amp * Math.sin(vel * t + fase);
      if (giro) obj.rotation.z = r0 + giro * Math.sin(vel * 0.7 * t + fase);
    });
    return obj;
  };

  A.separar = (obj, { t = 0, dur = 1, dx = 0, dy = 1, dz = 0, vuelveEn = null, durVuelta = 0.9 } = {}) => {
    const base = obj.position.clone();
    mundo.animar((tt) => {
      let k = suave((tt - t) / dur);
      if (vuelveEn != null) k *= 1 - suave((tt - vuelveEn) / durVuelta);
      obj.position.set(base.x + dx * k, base.y + dy * k, base.z + dz * k);
    });
    return obj;
  };

  A.pulso = (obj, { t = 0, dur = 1.2, veces = 3, k = 0.12 } = {}) => {
    const s0 = obj.scale.clone();
    mundo.animar((tt) => {
      const u = (tt - t) / dur;
      const f = u > 0 && u < 1 ? 1 + k * Math.sin(u * Math.PI * veces) ** 2 : 1;
      obj.scale.copy(s0).multiplyScalar(f);
    });
    return obj;
  };

  // anillo que parpadea alrededor de una pieza cuando la voz la nombra
  A.resaltar = (obj, { t = 0, dur = 1.4, color = "#f0a030", veces = 2 } = {}) => {
    const caja = new THREE.Box3().setFromObject(obj), c = caja.getCenter(new THREE.Vector3()), s = caja.getSize(new THREE.Vector3());
    const r = Math.max(s.x, s.y) * 0.62 + 0.05;
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(r, Math.max(0.012, r * 0.03), 8, 72), P(color));
    mundo.marcar(anillo, "mundo", false); mundo.escena.add(anillo); anillo.visible = false;
    anillo.position.set(c.x, c.y, caja.max.z + 0.05);
    mundo.animar((tt) => {
      const u = (tt - t) / dur;
      anillo.visible = u > 0 && u < 1;
      if (!anillo.visible) return;
      const p = Math.sin(u * Math.PI * veces) ** 2;
      anillo.scale.setScalar(1 + 0.18 * (1 - u) + 0.1 * p);
    });
    return anillo;
  };

  A.girar = (obj, { eje = "z", vel = 1, t = 0, hasta = 1e9 } = {}) => {
    const r0 = obj.rotation[eje];
    mundo.animar((tt) => { obj.rotation[eje] = r0 + vel * clamp(tt - t, 0, hasta - t); });
    return obj;
  };

  // bolitas que recorren una línea quebrada, en bucle, mientras dure
  A.fluir = ({ puntos, t = 0, dur = 99, n = 8, color = "#f0a030", radio = 0.07, vel = 0.6 } = {}) => {
    const pts = puntos.map(V3);
    const largos = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); largos.push(d); total += d; }
    const bolas = Array.from({ length: n }, () => blob(radio, color, 16));
    const en = (s) => {
      let d = s * total;
      for (let i = 0; i < largos.length; i++) { if (d <= largos[i] || i === largos.length - 1) return pts[i].clone().lerp(pts[i + 1], clamp(d / largos[i])); d -= largos[i]; }
      return pts[pts.length - 1].clone();
    };
    mundo.animar((tt) => {
      const vivo = tt >= t && tt <= t + dur;
      bolas.forEach((b, i) => {
        b.visible = vivo;
        if (!vivo) return;
        const s = (((tt - t) * vel + i / n) % 1 + 1) % 1;
        b.position.copy(en(s));
        b.scale.setScalar(0.65 + 0.5 * Math.sin(s * Math.PI));
      });
    });
    return bolas;
  };

  // volutas blandas: cada bola nace pequeña, sube, se hincha y se encoge hasta desaparecer
  A.humo = ({ pos, t = 0, dur = 99, n = 9, color = "#fbf7ef", radio = 0.2, alto = 2, deriva = 0.4 } = {}) => {
    const bolas = Array.from({ length: n }, () => blob(radio, color, 24, false)); // sin tinta: nubes blandas, no pompas
    mundo.animar((tt) => {
      const vivo = tt >= t && tt <= t + dur;
      bolas.forEach((b, i) => {
        b.visible = false;
        if (!vivo) return;
        const ciclo = 2.6, u = ((((tt - t) / ciclo + i / n) % 1) + 1) % 1;
        const tam = Math.sin(Math.PI * Math.pow(u, 0.7));
        b.visible = tam > 0.03;
        b.position.set(pos[0] + deriva * Math.sin(i * 2.1 + u * 3) * (0.3 + u), pos[1] + alto * u, pos[2] + 0.25 * Math.cos(i * 1.7));
        b.scale.setScalar(0.35 + 1.1 * tam);
      });
    });
    return bolas;
  };

  // anillos que se expanden desde un punto
  A.onda = ({ pos, t = 0, dur = 99, n = 3, rmax = 1.5, color = "#3fb4e8", grosor = 0.035, plano = "z" } = {}) => {
    const anillos = Array.from({ length: n }, () => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, grosor, 8, 72), P(color));
      mundo.marcar(m, "mundo", false); mundo.escena.add(m); m.visible = false;
      if (plano === "y") m.rotation.x = Math.PI / 2; else if (plano === "x") m.rotation.y = Math.PI / 2;
      return m;
    });
    mundo.animar((tt) => {
      const vivo = tt >= t && tt <= t + dur;
      anillos.forEach((m, i) => {
        m.visible = false;
        if (!vivo) return;
        const u = ((((tt - t) / 1.8 + i / n) % 1) + 1) % 1;
        m.visible = u > 0.02 && u < 0.97;
        m.position.set(...pos);
        m.scale.setScalar(0.05 + rmax * u);
        m.scale.z = 1;
      });
    });
    return anillos;
  };

  // destellos que salen disparados en todas direcciones y se apagan
  A.chispas = ({ pos, t = 0, dur = 0.9, n = 10, color = "#ffd23f", radio = 0.045, alcance = 0.9 } = {}) => {
    const bolas = Array.from({ length: n }, () => blob(radio, color, 12));
    mundo.animar((tt) => {
      const u = (tt - t) / dur;
      bolas.forEach((b, i) => {
        b.visible = u > 0 && u < 1;
        if (!b.visible) return;
        const a = (i / n) * Math.PI * 2 + i * 0.7, d = alcance * suave(u);
        b.position.set(pos[0] + Math.cos(a) * d, pos[1] + Math.sin(a) * d - 0.25 * u * u, pos[2] + 0.2 * Math.sin(i * 3));
        b.scale.setScalar(1 - u);
      });
    });
    return bolas;
  };

  return A;
}
