// Cenas 3D do Yojiro. Quatro objetos no site inteiro, todos com geometria própria (sem modelos externos):
//  1) prato redondo com dois nigiri (salmão e atum), wasabi e gari (hero);
//  2) par de hashi de laca preta sobre um hashioki em forma de seixo (rodízio);
//  3) bandeja oval com makis, uramakis, nigiri, shoyu e hashi (cardápio);
//  4) chōchin, a lanterna de papel, que acende quando o restaurante abre (horários).
// Nada aqui é caixa: as formas partem de esferas e cilindros arredondados, com ruído suave,
// grãos de arroz individuais (InstancedMesh) e bordas irregulares, como comida feita à mão.
// Carregado só sob demanda (ver site.js).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial,
  DirectionalLight, AmbientLight, PointLight, PMREMGenerator, LatheGeometry, Vector2, Vector3, CapsuleGeometry,
  CylinderGeometry, TorusGeometry, SphereGeometry, CircleGeometry, InstancedMesh, Matrix4, Quaternion, Euler,
  BufferAttribute, CanvasTexture, RepeatWrapping, SRGBColorSpace, ACESFilmicToneMapping, Color, DoubleSide,
} from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const VERM = 0xd4141f, VERM_FOSCO = 0x8e1219, LACA = 0x0b0a0a;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const EIXO_Y = new Vector3(0, 1, 0);

// ---------------------------------------------------------------- utilidades ---
function rand(seed) { // mulberry32: mesmo resultado a cada carga
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function ruido(x, y, z, k = 0) { // ruído suave e determinístico, aproximadamente em [-1, 1]
  return (Math.sin(x * 1.7 + k) * Math.cos(y * 2.3 + k * 1.3) + Math.sin(z * 2.9 + x * 1.1 + k * 0.7) * Math.cos(y * 1.3 + z * 1.9 + k)) * 0.5
    + 0.25 * Math.sin(x * 5.1 + y * 4.3 + z * 3.7 + k * 2);
}
function soldar(geo) { // une vértices repetidos (costuras) para que as normais fiquem contínuas
  geo.deleteAttribute('uv'); geo.deleteAttribute('normal');
  return mergeVertices(geo, 1e-4);
}
function deformar(geo, fn) {
  const p = geo.attributes.position, v = new Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  return geo;
}

function criarBase(canvas, { fov = 30, z = 8, env = 0.55 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 60);
  camera.position.set(0, 0, z);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = env;
  const chave = new DirectionalLight(0xfff0dc, 2.2);
  chave.position.set(-3.5, 4, 4.5);
  const contra = new DirectionalLight(0xffffff, 0.8);
  contra.position.set(4, 1.5, -3);
  scene.add(chave, contra, new AmbientLight(0x2a2220, 0.7));

  const pai = canvas.parentElement || canvas;
  const estado = { visivel: false, rodando: false, aoQuadro: null, prog: 0 };
  function resize() {
    const w = Math.max(1, pai.clientWidth), h = Math.max(1, pai.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!estado.rodando) renderer.render(scene, camera);
  }
  new ResizeObserver(resize).observe(pai);
  resize();

  function laco(t) {
    if (!estado.visivel || document.hidden) { estado.rodando = false; return; }
    const r = pai.getBoundingClientRect();
    estado.prog = clamp((innerHeight - r.top) / (innerHeight + r.height));
    estado.aoQuadro && estado.aoQuadro(t / 1000);
    renderer.render(scene, camera);
    requestAnimationFrame(laco);
  }
  const iniciar = () => { if (estado.rodando) return; estado.rodando = true; requestAnimationFrame(laco); };
  new IntersectionObserver(([e]) => { estado.visivel = e.isIntersecting; if (estado.visivel) iniciar(); }, { rootMargin: '120px' }).observe(pai);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && estado.visivel) iniciar(); });
  return { renderer, scene, camera, estado, renderUma: () => renderer.render(scene, camera) };
}

// Ponteiro suavizado (só em dispositivos com mouse)
function ponteiro() {
  const p = { x: 0, y: 0, ax: 0, ay: 0 };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { p.x = e.clientX / innerWidth - 0.5; p.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  }
  p.passo = () => { p.ax += (p.x - p.ax) * 0.06; p.ay += (p.y - p.ay) * 0.06; };
  return p;
}

const laca = (cor = LACA, extra = {}) => new MeshPhysicalMaterial({ color: cor, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.2, specularIntensity: 0.5, ...extra });

// ---------------------------------------------------------------- arroz ---
// Montículo de arroz: esfera achatada, base reta, contorno levemente irregular.
function arrozGeo() {
  const g = soldar(new SphereGeometry(1, 56, 36));
  deformar(g, (v) => {
    const r = 1 + 0.04 * ruido(v.x * 1.6, v.y * 1.6, v.z * 1.6, 3);
    v.set(v.x * 1.2 * r, v.y * 0.5 * r, v.z * 0.62 * r);
    if (v.y < -0.26) v.y = -0.26 + (v.y + 0.26) * 0.12; // base quase plana, apoiada no prato
  });
  g.translate(0, 0.26, 0);
  return g;
}

// Grãos individuais: cápsulas pequenas espalhadas pela superfície, com a ponta voltada para fora
// da normal (deitadas sobre a casca), cada uma com um tom de creme ligeiramente diferente.
function graosNaSuperficie(geo, n, seed) {
  const rnd = rand(seed);
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const im = new InstancedMesh(new CapsuleGeometry(0.04, 0.1, 2, 6), new MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), n);
  const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), nv = new Vector3(), t = new Vector3(), s = new Vector3(), c = new Color();
  let k = 0, guarda = 0;
  while (k < n && guarda++ < n * 40) {
    const i = Math.floor(rnd() * pos.count);
    nv.fromBufferAttribute(nor, i);
    if (nv.y < -0.2) continue; // sem grãos no fundo
    p.fromBufferAttribute(pos, i).addScaledVector(nv, 0.01);
    t.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(nv).normalize(); // tangente aleatória
    q.setFromUnitVectors(EIXO_Y, t);
    const sc = 0.85 + rnd() * 0.4; s.set(sc, sc, sc);
    m.compose(p, q, s); im.setMatrixAt(k, m);
    c.set(0xf3ecdd).offsetHSL(0, 0, (rnd() - 0.5) * 0.06); im.setColorAt(k, c);
    k++;
  }
  im.count = k;
  return im;
}
// Grãos deitados sobre uma face circular (corte do maki)
function graosNoDisco(raio, y, n, seed) {
  const rnd = rand(seed);
  const im = new InstancedMesh(new CapsuleGeometry(0.03, 0.07, 2, 6), new MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), n);
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, 'YXZ'), p = new Vector3(), s = new Vector3(), c = new Color();
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * raio;
    p.set(Math.cos(a) * d, y, Math.sin(a) * d);
    e.set(Math.PI / 2, rnd() * Math.PI, 0); q.setFromEuler(e);
    const sc = 0.85 + rnd() * 0.35; s.set(sc, sc, sc);
    m.compose(p, q, s); im.setMatrixAt(i, m);
    c.set(0xf3ecdd).offsetHSL(0, 0, (rnd() - 0.5) * 0.05); im.setColorAt(i, c);
  }
  return im;
}

// ---------------------------------------------------------------- peixe ---
// Fatia em forma de lente: afinada nas pontas, abaulada no meio, caída sobre o arroz, borda ondulada.
const FX = 1.62, FZ = 0.76, FY = 0.21;
function peixeGeo() {
  const g = soldar(new SphereGeometry(1, 64, 30));
  deformar(g, (v) => {
    let y = v.y < 0 ? v.y * 0.55 : v.y;
    const n = ruido(v.x * 2.2, v.y, v.z * 2.2, 9);
    const x = v.x * FX * (1 + 0.03 * n), z = v.z * FZ * (1 + 0.04 * n);
    const cai = 0.34 * Math.pow(Math.abs(x) / FX, 2.1) + 0.14 * Math.pow(Math.abs(z) / FZ, 2);
    y = y * FY * (1 + 0.1 * n) - cai;
    v.set(x, y, z);
  });
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[2 * i] = p.getX(i) / (2 * FX) + 0.5; uv[2 * i + 1] = p.getZ(i) / (2 * FZ) + 0.5; }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  return g;
}
function texturaPeixe({ base, claro, escuro, seed = 1 }) {
  const rnd = rand(seed);
  const c = document.createElement('canvas'); c.width = 768; c.height = 384;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 384);
  gr.addColorStop(0, escuro); gr.addColorStop(0.28, base); gr.addColorStop(0.72, base); gr.addColorStop(1, escuro);
  g.fillStyle = gr; g.fillRect(0, 0, 768, 384);
  g.lineCap = 'round';
  for (let i = 0; i < 11; i++) { // veios de gordura, levemente diagonais
    const y0 = 20 + i * 33 + (rnd() - 0.5) * 12;
    g.strokeStyle = claro; g.globalAlpha = 0.28 + rnd() * 0.3; g.lineWidth = 2.5 + rnd() * 5;
    g.beginPath(); g.moveTo(-10, y0 + 22); g.bezierCurveTo(220, y0 - 36, 520, y0 + 40, 780, y0 - 30 + (rnd() - 0.5) * 30); g.stroke();
  }
  g.globalAlpha = 0.07;
  for (let i = 0; i < 700; i++) { g.fillStyle = rnd() > 0.5 ? '#fff' : '#000'; g.fillRect(rnd() * 768, rnd() * 384, 2 + rnd() * 3, 1 + rnd() * 2); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const SALMAO = { base: '#ec6a3c', claro: '#ffd9bd', escuro: '#c8431f', seed: 4, fosco: 0xff8a60 };
const ATUM = { base: '#b0141e', claro: '#e8776b', escuro: '#7a0d14', seed: 8, fosco: 0xff6a5a };

// Nigiri completo. Base do arroz em y = 0; comprimento total ≈ 3,2 unidades (antes de escalar).
function nigiri(cfg = SALMAO, { graos = 720, nori = true, seedGraos = 11 } = {}) {
  const g = new Group();
  const ag = arrozGeo();
  const arroz = new Mesh(ag, new MeshPhysicalMaterial({ color: 0xddd2bb, roughness: 0.8 }));
  const peixe = new Mesh(peixeGeo(), new MeshPhysicalMaterial({
    map: texturaPeixe(cfg), roughness: 0.26, clearcoat: 0.85, clearcoatRoughness: 0.22,
    sheen: 0.4, sheenColor: new Color(cfg.fosco), sheenRoughness: 0.5, emissive: new Color(cfg.base), emissiveIntensity: 0.07,
  }));
  peixe.position.y = 0.835;
  g.add(arroz, graosNaSuperficie(ag, graos, seedGraos), peixe);
  if (nori) {
    const ng = new CylinderGeometry(1, 1, 0.34, 56, 6, true); ng.rotateZ(Math.PI / 2);
    deformar(ng, (v) => {
      const a = Math.atan2(v.y, v.z);
      const w = 1 + 0.02 * Math.sin(a * 9 + v.x * 8) + 0.012 * ruido(v.x * 6, a * 3, 0, 4);
      v.set(v.x, 0.58 * v.y * w + 0.56, 0.8 * v.z * w);
    });
    const faixa = new Mesh(ng, new MeshStandardMaterial({ color: 0x131211, roughness: 0.62, side: DoubleSide }));
    faixa.position.x = 0.06;
    g.add(faixa);
  }
  return g;
}

// ---------------------------------------------------------------- prato e acompanhamentos ---
function prato(R = 2.5, { vermelho = true } = {}) {
  const g = new Group();
  const perfil = [[0, 0], [R * 0.74, 0], [R * 0.9, 0.06], [R, 0.24], [R * 0.985, 0.27], [R * 0.95, 0.17], [R * 0.8, 0.1], [0, 0.1]].map(([x, y]) => new Vector2(x, y));
  const m = new Mesh(new LatheGeometry(perfil, 96), laca(0x0e0c0b, { side: DoubleSide, roughness: 0.34 }));
  g.add(m);
  if (vermelho) {
    const aro = new Mesh(new TorusGeometry(R * 0.8, 0.02, 10, 96), laca(VERM_FOSCO));
    aro.rotation.x = Math.PI / 2; aro.position.y = 0.105; g.add(aro);
  }
  return g;
}
function wasabi(esc = 1) {
  const gm = soldar(new SphereGeometry(1, 28, 20));
  deformar(gm, (v) => { const r = 1 + 0.12 * ruido(v.x * 3, v.y * 3, v.z * 3, 2); v.set(v.x * 0.3 * r, Math.max(v.y, -0.2) * 0.26 * r, v.z * 0.24 * r); });
  const m = new Mesh(gm, new MeshPhysicalMaterial({ color: 0x86ad4f, roughness: 0.5, clearcoat: 0.3, sheen: 0.4, sheenColor: new Color(0xbfe08a) }));
  m.scale.setScalar(esc); m.position.y = 0.2 * esc;
  return m;
}
function gari(esc = 1) {
  const g = new Group();
  const mat = new MeshPhysicalMaterial({ color: 0xf1e0bd, roughness: 0.45, clearcoat: 0.4, transmission: 0 });
  [[0, 0, 0.1, 0.1], [0.12, 0.05, -0.2, 0.35], [-0.1, 0.1, 0.3, -0.25], [0.04, 0.16, -0.05, 0.6], [-0.14, 0.2, 0.15, -0.5]].forEach(([x, y, rz, ry], i) => {
    const gm = soldar(new SphereGeometry(1, 20, 14));
    deformar(gm, (v) => { const r = 1 + 0.08 * ruido(v.x * 4, v.y * 4, v.z * 4, i); v.set(v.x * 0.34 * r, v.y * 0.035 * r, v.z * 0.2 * r + 0.04 * v.x * v.x); });
    const m = new Mesh(gm, mat); m.position.set(x, 0.04 + y * 0.45, 0.04 * i); m.rotation.set(0.1 * i, ry, rz); g.add(m);
  });
  g.scale.setScalar(esc);
  return g;
}

// ================================================================== 1. Nigiri (hero) ==
export function iniciarNigiri(canvas) {
  const base = criarBase(canvas, { fov: 30, z: 9.6, env: 0.6 });
  const mouse = ponteiro();
  const grupo = new Group(), inclina = new Group();
  const S = 0.84;
  const a = nigiri(SALMAO, { seedGraos: 11 }); a.scale.setScalar(S); a.position.set(-0.2, 0.1, 0.7); a.rotation.y = 0.22;
  const b = nigiri(ATUM, { seedGraos: 23 }); b.scale.setScalar(S); b.position.set(0.22, 0.1, -0.68); b.rotation.y = -0.12;
  const w = wasabi(1.1); w.position.set(1.5, 0.1 + 0.22, 0.95);
  const gr = gari(1.15); gr.position.set(-1.35, 0.1, -0.95); gr.rotation.y = 0.5;
  inclina.add(prato(2.3), a, b, w, gr);
  grupo.add(inclina);
  base.scene.add(grupo);
  base.camera.position.set(0, 4.0, 8.8); base.camera.lookAt(0, 0.25, 0);

  base.estado.aoQuadro = (t) => {
    mouse.passo();
    const p = base.estado.prog;
    grupo.rotation.y = -0.45 + mouse.ax * 0.5 + Math.sin(t * 0.35) * 0.08 + p * 1.1;
    grupo.rotation.x = mouse.ay * 0.14 + p * 0.1;
    grupo.position.y = Math.sin(t * 0.7) * 0.05;
    a.position.y = 0.1 + Math.max(0, Math.sin(t * 0.9)) * 0.03; // os dois nigiri "respiram" fora de fase
    b.position.y = 0.1 + Math.max(0, Math.sin(t * 0.9 + 2)) * 0.03;
  };
  base.renderUma();
  return { pronto: true };
}

// ================================================================== 2. Hashi ==
function perfil(comprimento, rTopo, rPonta, ini, fim) {
  const pts = [], n = 18;
  for (let i = 0; i <= n; i++) {
    const s = ini + ((fim - ini) * i) / n;
    pts.push(new Vector2(rPonta + (rTopo - rPonta) * Math.pow(s, 1.1), (s - 0.5) * comprimento));
  }
  pts.unshift(new Vector2(0, pts[0].y)); // tampa as pontas (sem buraco)
  pts.push(new Vector2(0, pts[pts.length - 1].y));
  return pts;
}
function vareta(L = 4.0) {
  const preta = laca(0x0d0b0a), madeira = new MeshStandardMaterial({ color: 0xcaa675, roughness: 0.7 });
  const g = new Group();
  g.add(new Mesh(new LatheGeometry(perfil(L, 0.062, 0.016, 0, 0.34), 28), madeira));
  g.add(new Mesh(new LatheGeometry(perfil(L, 0.062, 0.016, 0.34, 1), 28), preta));
  const f = new Mesh(new CylinderGeometry(0.0685, 0.0685, 0.09, 28), laca(VERM));
  f.position.y = (0.34 - 0.5) * L + 0.03;
  g.add(f);
  g.rotation.z = Math.PI / 2;
  return g;
}
// Hashioki: um seixo liso de laca vermelha onde as varetas descansam.
function hashioki(esc = 1) {
  const gm = soldar(new SphereGeometry(1, 40, 26));
  deformar(gm, (v) => {
    const r = 1 + 0.015 * ruido(v.x * 2, v.y * 2, v.z * 2, 5);
    v.set(v.x * 0.28 * r, (v.y < 0 ? v.y * 0.5 : v.y) * 0.15 * r, v.z * 0.5 * r);
  });
  const m = new Mesh(gm, laca(VERM, { roughness: 0.3, clearcoat: 0.9 }));
  m.scale.setScalar(esc);
  return m;
}

export function iniciarHashi(canvas) {
  const base = criarBase(canvas, { fov: 28, z: 7.4, env: 0.7 });
  const giro = new Group(), inclina = new Group();
  const a = vareta(); a.position.set(0, 0, 0.17);
  const b = vareta(); b.position.set(0, 0, -0.17); b.rotation.y = 0.012;
  const apoio = hashioki(); apoio.position.set(-0.9, -0.2, 0);
  inclina.add(a, b, apoio);
  inclina.rotation.z = 0.62;
  giro.add(inclina);
  base.scene.add(giro);
  base.estado.aoQuadro = (t) => {
    const p = base.estado.prog;
    giro.rotation.y = -0.55 + p * Math.PI * 1.1 + Math.sin(t * 0.4) * 0.05;
    giro.rotation.x = 0.35 - Math.sin(p * Math.PI) * 0.2;
  };
  base.renderUma();
  return { pronto: true };
}

// ================================================================== 3. Obon ==
// Cilindro de pontas arredondadas, com a silhueta levemente torta (feito à mão).
function cilindroMole(raio, alto, canto, seed, segs = 56) {
  const pts = [];
  const quina = (cx, cy, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + (i / 5) * (Math.PI / 2); pts.push(new Vector2(cx + Math.cos(a) * canto, cy + Math.sin(a) * canto)); } };
  pts.push(new Vector2(0, -alto / 2));
  quina(raio - canto, -alto / 2 + canto, -Math.PI / 2);
  quina(raio - canto, alto / 2 - canto, 0);
  pts.push(new Vector2(0, alto / 2));
  const g = soldar(new LatheGeometry(pts, segs));
  deformar(g, (v) => {
    const a = Math.atan2(v.z, v.x);
    const w = 1 + 0.035 * Math.sin(a * 3 + seed) + 0.018 * Math.sin(a * 5 + seed * 2);
    v.x *= w; v.z *= w;
  });
  return g;
}
function maki({ recheio = 0xe4572e, seed = 1, r = 0.34, h = 0.42 } = {}) {
  const g = new Group();
  const ngeo = cilindroMole(r, h, 0.035, seed); // nori
  const agoe = cilindroMole(r - 0.03, h * 0.985, 0.03, seed + 0.4); // arroz
  g.add(new Mesh(ngeo, new MeshStandardMaterial({ color: 0x131211, roughness: 0.62 })));
  const arrozTopo = new Mesh(agoe, new MeshPhysicalMaterial({ color: 0xf1e9d9, roughness: 0.72, sheen: 0.3, sheenColor: new Color(0xffffff) }));
  arrozTopo.position.y = 0.004; g.add(arrozTopo);
  g.add(graosNoDisco(r - 0.06, h / 2 + 0.003, 46, seed * 7 + 3));
  const fg = soldar(new SphereGeometry(1, 24, 16));
  deformar(fg, (v) => { const k = 1 + 0.18 * ruido(v.x * 3, v.y * 3, v.z * 3, seed); v.set(v.x * 0.13 * k, Math.max(v.y, -0.2) * 0.07, v.z * 0.12 * k); });
  const f = new Mesh(fg, new MeshPhysicalMaterial({ color: recheio, roughness: 0.28, clearcoat: 0.7 }));
  f.position.y = h / 2 + 0.01; g.add(f);
  g.position.y = h / 2;
  return g;
}
function uramaki({ recheio = 0xe4572e, seed = 1, r = 0.4, h = 0.44 } = {}) {
  const g = new Group();
  const arroz = new Mesh(cilindroMole(r, h, 0.05, seed), new MeshPhysicalMaterial({ color: 0xf1e9d9, roughness: 0.72, sheen: 0.3, sheenColor: new Color(0xffffff) }));
  g.add(arroz);
  g.add(graosNoDisco(r - 0.05, h / 2 + 0.004, 54, seed * 5 + 1));
  const nori = new Mesh(new TorusGeometry(r * 0.52, 0.018, 8, 36), new MeshStandardMaterial({ color: 0x131211, roughness: 0.6 }));
  nori.rotation.x = Math.PI / 2; nori.position.y = h / 2 + 0.006; g.add(nori);
  const fg = soldar(new SphereGeometry(1, 24, 16));
  deformar(fg, (v) => { const k = 1 + 0.2 * ruido(v.x * 3, v.y * 3, v.z * 3, seed + 2); v.set(v.x * 0.16 * k, Math.max(v.y, -0.2) * 0.07, v.z * 0.15 * k); });
  const f = new Mesh(fg, new MeshPhysicalMaterial({ color: recheio, roughness: 0.28, clearcoat: 0.7 }));
  f.position.y = h / 2 + 0.012; g.add(f);
  // gergelim no contorno
  const rnd = rand(seed * 13);
  const sem = new InstancedMesh(new SphereGeometry(0.014, 6, 5), new MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 80);
  const m4 = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3(1, 0.6, 0.5), c = new Color();
  for (let i = 0; i < 80; i++) {
    const a = rnd() * Math.PI * 2, y = (rnd() - 0.5) * (h - 0.1);
    p.set(Math.cos(a) * (r + 0.004), y, Math.sin(a) * (r + 0.004));
    q.setFromAxisAngle(EIXO_Y, -a + (rnd() - 0.5));
    m4.compose(p, q, s); sem.setMatrixAt(i, m4);
    c.set(rnd() > 0.15 ? 0xe9dcc0 : 0x2a211b); sem.setColorAt(i, c);
  }
  g.add(sem);
  g.position.y = h / 2;
  return g;
}

function bandeja() {
  // Bandeja oval: casca preta com borda arredondada e fundo vermelho.
  const g = new Group();
  const R = 2.0;
  const perfil2 = [[0, 0], [R * 0.9, 0], [R * 0.99, 0.05], [R * 1.07, 0.2], [R * 1.1, 0.34], [R * 1.07, 0.38], [R * 1.03, 0.37], [R * 1.0, 0.26], [R * 0.9, 0.12]].map(([x, y]) => new Vector2(x, y));
  const casca = new Mesh(new LatheGeometry(perfil2, 96), laca(0x0d0b0a, { side: DoubleSide, roughness: 0.36 }));
  const fundo = new Mesh(new CircleGeometry(R * 0.93, 64), laca(VERM_FOSCO, { roughness: 0.46, side: DoubleSide }));
  fundo.rotation.x = -Math.PI / 2; fundo.position.y = 0.125;
  g.add(casca, fundo);
  g.scale.set(1.22, 1, 0.84); // oval
  return g;
}

export function iniciarObon(canvas) {
  const base = criarBase(canvas, { fov: 30, z: 9, env: 0.5 });
  const mouse = ponteiro();
  const grupo = new Group();
  grupo.add(bandeja());
  const Y = 0.125; // piso da bandeja
  // quatro makis (salmão, pepino, atum, kani)
  [[-1.55, -0.62, 0xe4572e, 1], [-0.8, -0.78, 0x7fa84a, 2], [-1.4, 0.15, 0xa8141c, 3], [-0.7, 0.05, 0xe9d3a8, 4]].forEach(([x, z, c, s]) => {
    const m = maki({ recheio: c, seed: s }); m.position.set(x, Y + m.position.y, z); m.rotation.y = s * 0.7; grupo.add(m);
  });
  // dois uramakis maiores, atrás
  [[0.15, -0.95, 0xe4572e, 5], [0.95, -0.7, 0xb0141e, 6]].forEach(([x, z, c, s]) => {
    const m = uramaki({ recheio: c, seed: s }); m.position.set(x, Y + m.position.y, z); m.rotation.y = s; grupo.add(m);
  });
  // dois nigiri pequenos na frente
  const n1 = nigiri(SALMAO, { graos: 380, seedGraos: 31 }); n1.scale.setScalar(0.4); n1.position.set(-0.6, Y, 0.55); n1.rotation.y = 0.2;
  const n2 = nigiri(ATUM, { graos: 380, seedGraos: 37 }); n2.scale.setScalar(0.4); n2.position.set(0.45, Y, 0.4); n2.rotation.y = -0.1;
  grupo.add(n1, n2);
  // pratinho de shoyu
  const pratinho = new Mesh(new LatheGeometry([new Vector2(0.01, 0), new Vector2(0.4, 0.02), new Vector2(0.55, 0.16), new Vector2(0.57, 0.2), new Vector2(0.52, 0.2), new Vector2(0.48, 0.07), new Vector2(0.01, 0.05)], 48), new MeshPhysicalMaterial({ color: 0xefe6d6, roughness: 0.18, clearcoat: 1, side: DoubleSide }));
  pratinho.position.set(1.55, Y, -0.05);
  const shoyu = new Mesh(new CircleGeometry(0.46, 40), new MeshPhysicalMaterial({ color: 0x120a06, roughness: 0.04, clearcoat: 1 }));
  shoyu.rotation.x = -Math.PI / 2; shoyu.position.set(1.55, Y + 0.12, -0.05);
  const w = wasabi(0.8); w.position.set(1.4, Y + 0.16, 0.98);
  const gr = gari(0.9); gr.position.set(0.6, Y, 0.1); gr.rotation.y = 0.3;
  grupo.add(pratinho, shoyu, w, gr);
  // hashi sobre o seixo
  const apoio = hashioki(0.8); apoio.rotation.y = 0; apoio.position.set(0.8, Y + 0.08, 1.12);
  const h1 = vareta(2.6), h2 = vareta(2.6);
  [h1, h2].forEach((h, i) => { h.rotation.set(0, 0.06 * (i ? -1 : 1), Math.PI / 2); h.position.set(-0.3, Y + 0.17, 1.12 + (i ? -0.14 : 0.14)); });
  grupo.add(apoio, h1, h2);

  base.scene.add(grupo);
  base.camera.position.set(0, 9.2, 9.8); base.camera.lookAt(0, 0, 0);
  base.estado.aoQuadro = (t) => {
    mouse.passo();
    const p = base.estado.prog;
    grupo.rotation.y = -0.25 + (p - 0.5) * 0.7 + mouse.ax * 0.3 + Math.sin(t * 0.3) * 0.04;
    grupo.rotation.x = mouse.ay * 0.1;
  };
  base.renderUma();
  return { pronto: true };
}

// ================================================================== 4. Chōchin ==
export function iniciarLanterna(canvas) {
  const base = criarBase(canvas, { fov: 28, z: 10, env: 0.35 });
  const corpoPerfil = [];
  const N = 120, R = 1.0, ALT = 2.5;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const barriga = 0.74 + 0.26 * Math.pow(Math.sin(Math.PI * s), 0.55);
    const costela = 0.018 * Math.cos(s * Math.PI * 2 * 15) + 0.004 * Math.sin(s * 71);
    corpoPerfil.push(new Vector2(R * (barriga + costela), (s - 0.5) * ALT));
  }
  // Textura com os kanji (frente e verso), usando o recorte da Dela Gothic One do próprio site
  const cv = document.createElement('canvas'); cv.width = 3072; cv.height = 1024;
  const g = cv.getContext('2d');
  const desenhar = () => {
    g.fillStyle = '#c4121c'; g.fillRect(0, 0, 3072, 1024);
    g.globalAlpha = 0.06; // fibra do papel
    for (let i = 0; i < 1400; i++) { g.fillStyle = i % 2 ? '#fff' : '#400'; g.fillRect(Math.random() * 3072, Math.random() * 1024, 18 + Math.random() * 40, 1.5); }
    g.globalAlpha = 1;
    g.fillStyle = '#efe6d6'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '400 560px "Dela Gothic One", sans-serif';
    g.save(); g.translate(768, 540); g.scale(0.8, 1); g.fillText('寿', 0, 0); g.restore();
    g.save(); g.translate(2304, 540); g.scale(0.8, 1); g.fillText('司', 0, 0); g.restore();
    tex.needsUpdate = true;
  };
  const tex = new CanvasTexture(cv); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  desenhar();
  (document.fonts?.load?.('400 560px "Dela Gothic One"', '寿司') || Promise.resolve()).then(desenhar).catch(() => {});

  const papel = new MeshStandardMaterial({ map: tex, roughness: 0.78, emissive: new Color(0xff2a1c), emissiveMap: tex, emissiveIntensity: 0, side: DoubleSide });
  const corpo = new Mesh(new LatheGeometry(corpoPerfil, 120), papel);
  const preto = laca(0x0d0b0a, { roughness: 0.4, side: DoubleSide });
  const tampaPerfil = [[0, 0.17], [0.52, 0.17], [0.62, 0.12], [0.66, 0.02], [0.64, -0.12], [0.6, -0.17], [0, -0.17]].map(([x, y]) => new Vector2(x, y));
  const tampa = new Mesh(new LatheGeometry(tampaPerfil, 64), preto); tampa.position.y = ALT / 2 + 0.1;
  const fundo = new Mesh(new LatheGeometry(tampaPerfil, 64), preto); fundo.scale.y = -1; fundo.position.y = -ALT / 2 - 0.1;
  const argola = new Mesh(new TorusGeometry(0.16, 0.03, 12, 36), preto); argola.position.y = ALT / 2 + 0.34;
  const cordao = new Mesh(new CylinderGeometry(0.018, 0.018, 3.2, 8), preto); cordao.position.y = ALT / 2 + 1.9;
  const borla = new Mesh(new LatheGeometry([new Vector2(0.01, 0.35), new Vector2(0.06, 0.3), new Vector2(0.12, 0.05), new Vector2(0.14, -0.2), new Vector2(0.09, -0.35), new Vector2(0.01, -0.36)], 24), new MeshStandardMaterial({ color: VERM, roughness: 0.8 }));
  borla.position.y = -ALT / 2 - 0.6;
  const luz = new PointLight(0xff6a4a, 0, 8); luz.position.set(0, 0, 0);
  const pendulo = new Group();
  const lanterna = new Group();
  lanterna.add(corpo, tampa, fundo, argola, borla, luz);
  lanterna.position.y = -ALT / 2 - 0.2;
  pendulo.add(lanterna, cordao);
  pendulo.position.y = ALT / 2 + 1.0;
  cordao.position.y = -0.1 + 0.9; // o cordão parte do pivô
  base.scene.add(pendulo);
  base.camera.position.set(0, 0.2, 10); base.camera.lookAt(0, 0.1, 0);

  let alvo = 0, atual = 0;
  base.estado.aoQuadro = (t) => {
    atual += (alvo - atual) * 0.05;
    papel.emissiveIntensity = 0.55 * atual;
    luz.intensity = 3.2 * atual;
    papel.color.setScalar(1 - 0.38 * (1 - atual));
    pendulo.rotation.z = Math.sin(t * 0.7) * 0.05;
    lanterna.rotation.y = -Math.PI / 2 + (base.estado.prog - 0.5) * 0.8;
  };
  base.renderUma();
  return {
    pronto: true,
    setAberto(a) { alvo = a ? 1 : 0; if (!base.estado.rodando) { atual = alvo; papel.emissiveIntensity = 0.55 * atual; luz.intensity = 3.2 * atual; papel.color.setScalar(1 - 0.38 * (1 - atual)); base.renderUma(); } },
  };
}
