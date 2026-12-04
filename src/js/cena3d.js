// Cenas 3D do Yojiro. Quatro objetos no site inteiro, todos com geometria própria (sem modelos externos):
//  1) nigiri de atum sobre uma base de laca preta (hero);
//  2) par de hashi de laca preta com um apoio vermelho (rodízio);
//  3) obon, a bandeja de laca, com makis e um pratinho de shoyu (cardápio);
//  4) chōchin, a lanterna de papel, que acende quando o restaurante abre (horários).
// Carregado só sob demanda (ver site.js).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial,
  DirectionalLight, AmbientLight, PointLight, PMREMGenerator, LatheGeometry, Vector2, Vector3, CapsuleGeometry,
  CylinderGeometry, TorusGeometry, ExtrudeGeometry, Shape, Path, CanvasTexture, RepeatWrapping, SRGBColorSpace,
  ACESFilmicToneMapping, Color,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const VERM = 0xd4141f, VERM_FOSCO = 0x8e1219, LACA = 0x0b0a0a, PAPEL = 0xefe6d6;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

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
  const contra = new DirectionalLight(0xffffff, 0.7);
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

// Granulação de grãos de arroz (relevo)
function texturaArroz() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * 256, y = rnd() * 256, a = rnd() * Math.PI;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = rnd() > 0.5 ? '#e6e6e6' : '#4d4d4d';
    g.beginPath(); g.ellipse(0, 0, 7 + rnd() * 3, 2.6 + rnd(), 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1.4, 1);
  return t;
}

const laca = (cor = LACA, extra = {}) => new MeshPhysicalMaterial({ color: cor, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.2, specularIntensity: 0.5, ...extra });

// ================================================================== 1. Nigiri ==
export function iniciarNigiri(canvas) {
  const base = criarBase(canvas, { fov: 30, z: 9.2, env: 0.6 });
  const mouse = ponteiro();
  const grupo = new Group(), inclina = new Group();

  // Arroz: bloco arredondado com grãos em relevo
  const arrozMat = new MeshPhysicalMaterial({ color: 0xf2ebdd, roughness: 0.78, bumpMap: texturaArroz(), bumpScale: 2.2, sheen: 0.4, sheenColor: new Color(0xffffff) });
  const arroz = new Mesh(new RoundedBoxGeometry(2.3, 0.82, 1.1, 8, 0.32), arrozMat);
  arroz.position.y = 0.41;

  // Peixe: placa que cai sobre o arroz (curvatura nas pontas) com veios claros
  const gp = new RoundedBoxGeometry(2.95, 0.3, 1.5, 12, 0.13);
  const pos = gp.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), zz = pos.getZ(i);
    pos.setY(i, pos.getY(i) - 0.2 * Math.pow(x / 1.48, 2) - 0.08 * Math.pow(zz / 0.75, 2));
  }
  gp.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#b4121c'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(255,222,205,${0.2 + (i % 3) * 0.08})`; g.lineWidth = 2 + (i % 3); g.beginPath(); const y0 = 20 + i * 28; g.moveTo(0, y0); g.bezierCurveTo(150, y0 - 34, 330, y0 + 34, 512, y0 - 8); g.stroke(); }
  const tex = new CanvasTexture(cv); tex.colorSpace = SRGBColorSpace;
  const peixe = new Mesh(gp, new MeshPhysicalMaterial({ map: tex, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0.3, sheenColor: new Color(0xff9a8a) }));
  peixe.position.y = 1.0;

  // Faixa de nori
  const nori = new Mesh(new RoundedBoxGeometry(0.34, 0.9, 1.6, 4, 0.03), new MeshStandardMaterial({ color: 0x0f0e0d, roughness: 0.55 }));
  nori.position.y = 0.55;

  // Base de laca (geta) com filete vermelho
  const bloco = new Mesh(new RoundedBoxGeometry(4.0, 0.26, 2.0, 6, 0.08), laca(0x0e0c0b));
  bloco.position.y = -0.14;
  const filete = new Group();
  [-0.86, 0.86].forEach((zz) => { const f = new Mesh(new RoundedBoxGeometry(3.7, 0.04, 0.05, 3, 0.015), laca(VERM_FOSCO)); f.position.set(0, 0.0, zz); filete.add(f); });
  const pes = [-1.35, 1.35].map((x) => { const p = new Mesh(new RoundedBoxGeometry(0.38, 0.3, 1.9, 4, 0.05), laca(0x0e0c0b)); p.position.set(x, -0.42, 0); return p; });

  inclina.add(arroz, peixe, nori, bloco, filete, ...pes);
  inclina.position.y = -0.2;
  grupo.add(inclina);
  base.scene.add(grupo);
  base.camera.position.set(0, 2.4, 8.8); base.camera.lookAt(0, 0.1, 0);

  base.estado.aoQuadro = (t) => {
    mouse.passo();
    const p = base.estado.prog;
    grupo.rotation.y = -0.5 + mouse.ax * 0.5 + Math.sin(t * 0.35) * 0.08 + p * 1.2;
    grupo.rotation.x = mouse.ay * 0.18 + p * 0.25;
    grupo.position.y = Math.sin(t * 0.7) * 0.04;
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
  return pts;
}

export function iniciarHashi(canvas) {
  const base = criarBase(canvas, { fov: 28, z: 8.8, env: 0.7 });
  const L = 4.0;
  const preta = laca(0x0d0b0a);
  const madeira = new MeshStandardMaterial({ color: 0xcaa675, roughness: 0.7 });
  const faixaMat = laca(VERM);
  function vareta() {
    const g = new Group();
    g.add(new Mesh(new LatheGeometry(perfil(L, 0.062, 0.016, 0, 0.34), 28), madeira));
    g.add(new Mesh(new LatheGeometry(perfil(L, 0.062, 0.016, 0.34, 1), 28), preta));
    const f = new Mesh(new CylinderGeometry(0.0685, 0.0685, 0.09, 28), faixaMat);
    f.position.y = (0.34 - 0.5) * L + 0.03;
    g.add(f);
    g.rotation.z = Math.PI / 2;
    return g;
  }
  const giro = new Group(), inclina = new Group();
  const a = vareta(); a.position.set(0, 0, 0.17);
  const b = vareta(); b.position.set(0, 0, -0.17); b.rotation.y = 0.012;
  // hashioki: apoio de laca vermelha, em ponte
  const apoio = new Group();
  const topo = new Mesh(new RoundedBoxGeometry(0.78, 0.2, 0.6, 5, 0.07), faixaMat);
  topo.position.y = -0.17;
  const pe1 = new Mesh(new RoundedBoxGeometry(0.2, 0.22, 0.6, 4, 0.05), faixaMat); pe1.position.set(-0.29, -0.3, 0);
  const pe2 = pe1.clone(); pe2.position.x = 0.29;
  const vao = new Mesh(new RoundedBoxGeometry(0.36, 0.1, 0.62, 3, 0.03), preta); vao.position.set(0, -0.3, 0);
  apoio.add(topo, pe1, pe2); apoio.position.set(-0.9, 0, 0);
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
function bandeja() {
  const g = new Group();
  const W = 4.2, H = 2.9, R = 0.5;
  const retRound = (w, h, r, alvo) => {
    alvo.moveTo(-w / 2 + r, -h / 2); alvo.lineTo(w / 2 - r, -h / 2); alvo.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    alvo.lineTo(w / 2, h / 2 - r); alvo.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); alvo.lineTo(-w / 2 + r, h / 2);
    alvo.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); alvo.lineTo(-w / 2, -h / 2 + r); alvo.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return alvo;
  };
  const piso = new Shape(); retRound(W - 0.1, H - 0.1, R, piso);
  const pisoM = new Mesh(new ExtrudeGeometry(piso, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 }), laca(VERM_FOSCO, { roughness: 0.5 }));
  const aro = new Shape(); retRound(W, H, R, aro);
  const furo = new Path(); retRound(W - 0.26, H - 0.26, R - 0.1, furo); aro.holes.push(furo);
  const aroM = new Mesh(new ExtrudeGeometry(aro, { depth: 0.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 }), laca(0x0d0b0a));
  g.add(pisoM, aroM);
  g.rotation.x = -Math.PI / 2; // deita
  return g;
}

function maki(x, z) {
  const g = new Group();
  const alto = 0.42;
  const nori = new Mesh(new CylinderGeometry(0.34, 0.34, alto, 36, 1, true), new MeshStandardMaterial({ color: 0x0f0e0d, roughness: 0.55, side: 2 }));
  const arroz = new Mesh(new CylinderGeometry(0.325, 0.325, alto * 0.98, 36), new MeshPhysicalMaterial({ color: 0xf2ebdd, roughness: 0.8, bumpMap: texturaArroz(), bumpScale: 1.6 }));
  const recheio = new Mesh(new CylinderGeometry(0.1, 0.1, alto * 1.02, 20), new MeshPhysicalMaterial({ color: 0xb4121c, roughness: 0.25, clearcoat: 0.6 }));
  g.add(arroz, nori, recheio);
  g.position.set(x, 0.3 + alto / 2, z);
  return g;
}

export function iniciarObon(canvas) {
  const base = criarBase(canvas, { fov: 30, z: 9, env: 0.5 });
  const mouse = ponteiro();
  const grupo = new Group();
  grupo.add(bandeja());
  for (let i = 0; i < 4; i++) grupo.add(maki(-1.35 + (i % 2) * 0.78, -0.55 + Math.floor(i / 2) * 0.78));
  // pratinho de shoyu
  const prato = new Mesh(new LatheGeometry([new Vector2(0.01, 0), new Vector2(0.4, 0.02), new Vector2(0.55, 0.16), new Vector2(0.57, 0.2), new Vector2(0.52, 0.2), new Vector2(0.48, 0.07), new Vector2(0.01, 0.05)], 40), new MeshPhysicalMaterial({ color: 0xefe6d6, roughness: 0.18, clearcoat: 1 }));
  prato.position.set(1.15, 0.28, -0.7);
  const shoyu = new Mesh(new CylinderGeometry(0.44, 0.44, 0.01, 36), new MeshPhysicalMaterial({ color: 0x120a06, roughness: 0.04, clearcoat: 1 }));
  shoyu.position.set(1.15, 0.38, -0.7);
  // nigiri pequeno e hashi apoiados
  const peixeMini = new Mesh(new RoundedBoxGeometry(0.95, 0.12, 0.5, 4, 0.05), new MeshPhysicalMaterial({ color: 0xb4121c, roughness: 0.25, clearcoat: 0.6 }));
  peixeMini.position.set(0.35, 0.66, 0.85);
  const arrozMini = new Mesh(new RoundedBoxGeometry(0.8, 0.34, 0.42, 5, 0.12), new MeshPhysicalMaterial({ color: 0xf2ebdd, roughness: 0.8, bumpMap: texturaArroz(), bumpScale: 1.6 }));
  arrozMini.position.set(0.35, 0.47, 0.85);
  grupo.add(prato, shoyu, arrozMini, peixeMini);
  const vh = new Mesh(new CylinderGeometry(0.03, 0.02, 3.0, 16), laca(VERM));
  vh.rotation.z = Math.PI / 2; vh.position.set(-0.1, 0.34, 1.2);
  const vh2 = vh.clone(); vh2.position.z = 1.32;
  grupo.add(vh, vh2);
  base.scene.add(grupo);
  base.camera.position.set(0, 8.2, 8.6); base.camera.lookAt(0, 0, 0);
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
  const N = 90, R = 1.0, ALT = 2.5;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const barriga = 0.74 + 0.26 * Math.pow(Math.sin(Math.PI * s), 0.55);
    const costela = 0.018 * Math.cos(s * Math.PI * 2 * 15);
    corpoPerfil.push(new Vector2(R * (barriga + costela), (s - 0.5) * ALT));
  }
  // Textura com os kanji (frente e verso), usando o subset da Dela Gothic One do próprio site
  const cv = document.createElement('canvas'); cv.width = 1536; cv.height = 512;
  const g = cv.getContext('2d');
  const desenhar = () => {
    g.fillStyle = '#c4121c'; g.fillRect(0, 0, 1536, 512);
    g.fillStyle = '#efe6d6'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '400 330px "Dela Gothic One", sans-serif';
    g.save(); g.translate(384, 270); g.scale(0.46, 1); g.fillText('寿', 0, 0); g.restore();
    g.save(); g.translate(1152, 270); g.scale(0.46, 1); g.fillText('司', 0, 0); g.restore();
    tex.needsUpdate = true;
  };
  const tex = new CanvasTexture(cv); tex.colorSpace = SRGBColorSpace;
  desenhar();
  (document.fonts?.load?.('400 330px "Dela Gothic One"', '寿司') || Promise.resolve()).then(desenhar).catch(() => {});

  const papel = new MeshStandardMaterial({ map: tex, roughness: 0.78, emissive: new Color(0xff2a1c), emissiveMap: tex, emissiveIntensity: 0, side: 2 });
  const corpo = new Mesh(new LatheGeometry(corpoPerfil, 96), papel);
  const preto = laca(0x0d0b0a, { roughness: 0.4 });
  const tampa = new Mesh(new CylinderGeometry(0.58, 0.64, 0.3, 40), preto); tampa.position.y = ALT / 2 + 0.1;
  const fundo = new Mesh(new CylinderGeometry(0.64, 0.58, 0.3, 40), preto); fundo.position.y = -ALT / 2 - 0.1;
  const argola = new Mesh(new TorusGeometry(0.16, 0.03, 12, 28), preto); argola.position.y = ALT / 2 + 0.34;
  const cordao = new Mesh(new CylinderGeometry(0.018, 0.018, 3.2, 8), preto); cordao.position.y = ALT / 2 + 1.9;
  const borla = new Mesh(new CylinderGeometry(0.05, 0.14, 0.7, 20), new MeshStandardMaterial({ color: VERM, roughness: 0.8 })); borla.position.y = -ALT / 2 - 0.6;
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
