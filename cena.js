// Celula de automacao isometrica em Three.js (mesma linguagem do banner do GitHub):
// CLP, esteira indexada, robo R1 fazendo pick & place num palete e IHM que mostra a onda da voz.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = {
  piso: 0x111a2e, base: 0x0b1220, ciano: 0x22d3ee, laranja: 0xf59e0b, laranjaEsc: 0xc2410c,
  metal: 0x334155, metalClaro: 0x475569, escuro: 0x1e293b, verde: 0x22c55e, vermelho: 0xef4444, branco: 0xe2e8f0,
};
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .62, metalness: .15, ...extra });
const caixa = (w, h, d, m, r = 0.06) => {
  const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const suave = x => x * x * (3 - 2 * x);
const lerp = (a, b, t) => a + (b - a) * t;

export function iniciarCena(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.prepend(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(14, 12.5, 14);
  camera.lookAt(0, 0.6, 0);

  cena.add(new THREE.HemisphereLight(0xcfe3ff, 0x0b1220, 1.25));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(5, 12, 7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  sol.shadow.radius = 4;
  cena.add(sol);
  const luzCiano = new THREE.PointLight(C.ciano, 18, 9, 1.6);
  luzCiano.position.set(3.2, 2.6, -2.2);
  cena.add(luzCiano);

  const mundo = new THREE.Group();
  cena.add(mundo);

  // ------------------------------------------------------------ plataforma
  const laje = caixa(10.6, 0.5, 10.6, mat(C.base), 0.25);
  laje.position.y = -0.62;
  mundo.add(laje);
  const piso = caixa(10, 0.5, 10, mat(C.piso, { roughness: .9 }), 0.18);
  piso.position.y = -0.25;
  mundo.add(piso);
  const grade = new THREE.GridHelper(9.6, 16, C.ciano, C.ciano);
  grade.material.transparent = true; grade.material.opacity = 0.13;
  grade.position.y = 0.012;
  mundo.add(grade);
  const borda = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([[-4.8, -4.8], [4.8, -4.8], [4.8, 4.8], [-4.8, 4.8]].map(([x, z]) => new THREE.Vector3(x, 0.02, z))),
    new THREE.LineBasicMaterial({ color: C.ciano, transparent: true, opacity: .55 }));
  mundo.add(borda);
  // faixa de seguranca tracejada em volta da celula do robo
  const faixa = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([[-0.6, -1.7], [3.9, -1.7], [3.9, 1.0], [-0.6, 1.0], [-0.6, -1.7]].map(([x, z]) => new THREE.Vector3(x, 0.025, z))),
    new THREE.LineDashedMaterial({ color: C.laranja, dashSize: 0.22, gapSize: 0.16, transparent: true, opacity: .7 }));
  faixa.computeLineDistances();
  mundo.add(faixa);

  // ------------------------------------------------------------ CLP
  const clp = new THREE.Group();
  clp.position.set(-3.3, 0, -3.3);
  const corpo = caixa(1.6, 3.1, 1.15, mat(C.metal, { metalness: .4, roughness: .45 }), 0.08);
  corpo.position.y = 1.55;
  clp.add(corpo);
  const porta = caixa(1.38, 2.8, 0.06, mat(C.metalClaro, { metalness: .4, roughness: .4 }), 0.02);
  porta.position.set(0, 1.55, 0.6);
  clp.add(porta);
  const visor = caixa(1.0, 0.7, 0.03, mat(0x0b1220, { roughness: .2 }), 0.01);
  visor.position.set(0, 2.45, 0.64);
  clp.add(visor);
  const leds = [];
  const coresLed = [C.verde, C.verde, C.laranja, C.verde, C.ciano, C.vermelho];
  coresLed.forEach((cor, i) => {
    const m = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 1.5 });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), m);
    led.position.set(-0.32 + (i % 3) * 0.32, 2.58 - Math.floor(i / 3) * 0.26, 0.66);
    clp.add(led);
    leds.push(m);
  });
  for (let i = 0; i < 5; i++) {   // ventilacao
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.02), mat(0x1e293b));
    v.position.set(0, 0.55 + i * 0.12, 0.64);
    clp.add(v);
  }
  const macaneta = caixa(0.08, 0.4, 0.08, mat(C.laranja), 0.03);
  macaneta.position.set(0.52, 1.5, 0.68);
  clp.add(macaneta);
  mundo.add(clp);

  // ------------------------------------------------------------ esteira (indexada)
  const PICK_X = 1.0, ESP = 1.2, EST_Z = 1.7, TOPO = 0.8;
  const esteira = new THREE.Group();
  const estrutura = caixa(6.4, 0.5, 1.3, mat(C.escuro), 0.06);
  estrutura.position.set(-1.3, 0.5, EST_Z);
  esteira.add(estrutura);
  const texListra = (() => {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 16;
    const x = cv.getContext('2d');
    x.fillStyle = '#f59e0b'; x.fillRect(0, 0, 128, 16);
    x.fillStyle = '#111827';
    for (let i = -16; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 16); x.lineTo(i + 8, 0); x.lineTo(i + 16, 0); x.lineTo(i + 8, 16); x.fill(); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.set(8, 1); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  [-1, 1].forEach(lado => {
    const trilho = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 0.08), new THREE.MeshStandardMaterial({ map: texListra, roughness: .6 }));
    trilho.position.set(-1.3, TOPO + 0.02, EST_Z + lado * 0.66);
    trilho.castShadow = true;
    esteira.add(trilho);
  });
  const texCorreia = (() => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8;
    const x = cv.getContext('2d');
    x.fillStyle = '#0f172a'; x.fillRect(0, 0, 64, 8);
    x.fillStyle = '#1e293b'; for (let i = 0; i < 64; i += 8) x.fillRect(i, 0, 2, 8);
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.set(10, 1); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const correia = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.06, 1.2), new THREE.MeshStandardMaterial({ map: texCorreia, roughness: .9 }));
  correia.position.set(-1.3, TOPO - 0.02, EST_Z);
  correia.receiveShadow = true;
  esteira.add(correia);
  [-4.2, -1.3, 1.6].forEach(x => [-0.5, 0.5].forEach(dz => {
    const perna = caixa(0.14, 0.3, 0.14, mat(C.metal), 0.03);
    perna.position.set(x, 0.12, EST_Z + dz);
    esteira.add(perna);
  }));
  // sensor de presenca no ponto de pick
  const sensorMat = new THREE.MeshStandardMaterial({ color: C.verde, emissive: C.verde, emissiveIntensity: 1 });
  const sensor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.14), sensorMat);
  sensor.position.set(PICK_X + 0.42, TOPO + 0.18, EST_Z + 0.78);
  esteira.add(sensor);
  mundo.add(esteira);

  const geoCaixa = new RoundedBoxGeometry(0.56, 0.5, 0.56, 3, 0.05);
  const matCaixa = [mat(C.laranja, { roughness: .55 }), mat(0xfb923c, { roughness: .55 })];
  const novaCaixa = (i = 0) => {
    const m = new THREE.Mesh(geoCaixa, matCaixa[i % 2]);
    m.castShadow = m.receiveShadow = true;
    const fita = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.505, 0.565), mat(0x78350f));
    m.add(fita);
    mundo.add(m);
    return m;
  };
  let nCaixas = 0;
  const naEsteira = [];   // slot 0 = ponto de pick
  for (let k = 0; k < 5; k++) naEsteira.push(novaCaixa(nCaixas++));

  // ------------------------------------------------------------ palete
  const PAL = new THREE.Vector3(3.0, 0, -0.4);
  const palete = new THREE.Group();
  palete.position.copy(PAL);
  const tabua = caixa(1.4, 0.08, 1.4, mat(0xa16207, { roughness: .9 }), 0.02);
  tabua.position.y = 0.26;
  palete.add(tabua);
  [-0.55, 0, 0.55].forEach(x => {
    const bloco = caixa(0.2, 0.22, 1.4, mat(0x854d0e, { roughness: .9 }), 0.02);
    bloco.position.set(x, 0.11, 0);
    palete.add(bloco);
  });
  mundo.add(palete);
  const SLOTS = [[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]];
  let noPalete = [];

  // ------------------------------------------------------------ robo R1 (2 elos + punho)
  const BASE = new THREE.Vector3(1.0, 0, -0.3);
  const L1 = 1.7, L2 = 1.55, OMBRO = 0.95, GARRA = 0.5;
  const mLar = mat(C.laranja, { roughness: .4, metalness: .2 });
  const mJunta = mat(C.escuro, { roughness: .35, metalness: .6 });
  const robo = new THREE.Group();
  robo.position.copy(BASE);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.36, 40), mJunta);
  pedestal.position.y = 0.18; pedestal.castShadow = true;
  robo.add(pedestal);
  const giro = new THREE.Group();   // yaw
  giro.position.y = 0.36;
  robo.add(giro);
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.5, 40), mLar);
  torre.position.y = 0.25; torre.castShadow = true;
  giro.add(torre);
  const anelMat = new THREE.MeshStandardMaterial({ color: C.ciano, emissive: C.ciano, emissiveIntensity: 1.2 });
  const anel = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 12, 48), anelMat);
  anel.rotation.x = Math.PI / 2; anel.position.y = 0.06;
  giro.add(anel);
  const ombro = new THREE.Group();
  ombro.position.y = OMBRO - 0.36;
  giro.add(ombro);
  const juntaGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.5, 32);
  const j1 = new THREE.Mesh(juntaGeo, mJunta); j1.rotation.z = Math.PI / 2; j1.castShadow = true;
  ombro.add(j1);
  const braco = caixa(0.34, 0.34, L1, mLar, 0.12); braco.position.z = L1 / 2;
  ombro.add(braco);
  const cotovelo = new THREE.Group(); cotovelo.position.z = L1;
  ombro.add(cotovelo);
  const j2 = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.44, 32), mJunta); j2.rotation.z = Math.PI / 2; j2.castShadow = true;
  cotovelo.add(j2);
  const antebraco = caixa(0.26, 0.26, L2, mLar, 0.1); antebraco.position.z = L2 / 2;
  cotovelo.add(antebraco);
  const punho = new THREE.Group(); punho.position.z = L2;
  cotovelo.add(punho);
  const j3 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), mJunta); j3.castShadow = true;
  punho.add(j3);
  const anel2 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 32), anelMat);
  punho.add(anel2);
  const ferramenta = caixa(0.16, 0.16, GARRA - 0.12, mJunta, 0.04); ferramenta.position.z = (GARRA - 0.12) / 2;
  punho.add(ferramenta);
  const ventosa = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.08, 24), mat(0x0f172a));
  ventosa.rotation.x = Math.PI / 2; ventosa.position.z = GARRA - 0.08;
  punho.add(ventosa);
  const pega = new THREE.Group(); pega.position.z = GARRA;   // onde a caixa fica presa
  punho.add(pega);
  const sinalMat = new THREE.MeshStandardMaterial({ color: C.verde, emissive: C.verde, emissiveIntensity: 2 });
  const sinaleiro = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 16), sinalMat);
  sinaleiro.position.set(0.45, 0.47, -0.25);
  robo.add(sinaleiro);
  mundo.add(robo);

  function poseIK(yaw, r, h) {
    // h = altura do punho em relacao ao chao; garra sempre apontando para baixo
    const dy = h - OMBRO;
    const d = Math.min(Math.hypot(r, dy), L1 + L2 - 0.01);
    const q2 = Math.acos(THREE.MathUtils.clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
    const q1 = Math.atan2(dy, r) + Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    giro.rotation.y = yaw;
    ombro.rotation.x = -q1;
    cotovelo.rotation.x = q2;
    punho.rotation.x = (q1 - q2) + Math.PI / 2;
  }
  const alvo = (x, z, yTopo) => {   // pose para a ventosa tocar o topo em (x, yTopo, z)
    const dx = x - BASE.x, dz = z - BASE.z;
    return { yaw: Math.atan2(dx, dz), r: Math.hypot(dx, dz), h: yTopo + GARRA };
  };
  const misturaPose = (a, b, t) => {
    let dyaw = b.yaw - a.yaw;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    return { yaw: a.yaw + dyaw * t, r: lerp(a.r, b.r, t), h: lerp(a.h, b.h, t) };
  };
  const ALTO = 1.0;
  const pickBaixo = alvo(PICK_X, EST_Z, TOPO + 0.5);
  const pickAlto = { ...pickBaixo, h: pickBaixo.h + ALTO };
  const placeBaixo = () => {
    const [sx, sz] = SLOTS[noPalete.length % 4];
    return alvo(PAL.x + sx, PAL.z + sz, 0.3 + 0.5);
  };

  // ------------------------------------------------------------ IHM com tela viva
  const ihm = new THREE.Group();
  ihm.position.set(3.6, 0, -3.4);
  ihm.rotation.y = Math.PI / 4 - 0.2;
  const poste = caixa(0.18, 1.5, 0.18, mat(C.metal), 0.04); poste.position.y = 0.75;
  ihm.add(poste);
  const pe = caixa(0.8, 0.08, 0.6, mat(C.metal), 0.03); pe.position.y = 0.04;
  ihm.add(pe);
  const moldura = caixa(1.9, 1.25, 0.14, mat(C.escuro, { metalness: .5, roughness: .4 }), 0.06);
  moldura.position.set(0, 2.05, 0); moldura.rotation.x = -0.18;
  ihm.add(moldura);
  const telaCv = document.createElement('canvas'); telaCv.width = 384; telaCv.height = 240;
  const tela2d = telaCv.getContext('2d');
  const telaTex = new THREE.CanvasTexture(telaCv); telaTex.colorSpace = THREE.SRGBColorSpace;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.075), new THREE.MeshBasicMaterial({ map: telaTex, toneMapped: false }));
  tela.position.set(0, 0, 0.075);
  moldura.add(tela);
  ihm.scale.setScalar(1.25);
  mundo.add(ihm);

  // ------------------------------------------------------------ cabos de dados com pacotes andando
  const rotas = [
    [[-2.7, -2.6], [-2.7, -0.3], [0.35, -0.3]],          // CLP -> robo
    [[-2.5, -3.0], [3.6, -3.0], [3.6, -3.2]],           // CLP -> IHM
    [[-3.3, -2.6], [-3.3, 1.7], [-4.2, 1.7]],           // CLP -> esteira
  ].map(p => {
    const pts = p.map(([x, z]) => new THREE.Vector3(x, 0.03, z));
    const linha = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineDashedMaterial({ color: C.ciano, dashSize: 0.14, gapSize: 0.12, transparent: true, opacity: .55 }));
    linha.computeLineDistances();
    mundo.add(linha);
    const curva = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) curva.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    const pacotes = [0, 1, 2].map(() => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
      mundo.add(s);
      return s;
    });
    return { curva, pacotes, comp: curva.getLength() };
  });

  // ------------------------------------------------------------ rotulos HTML presos a pontos 3D
  const ancoras = {
    clp: new THREE.Vector3(-3.3, 3.55, -3.3),
    robo: new THREE.Vector3(1.0, 3.35, -0.3),
    ihm: new THREE.Vector3(3.6, 3.75, -3.4),
  };
  const rotulos = [...container.querySelectorAll('.rotulo')];

  // ------------------------------------------------------------ estado
  const estado = { analisador: null, falando: false };
  const ondaBuf = new Uint8Array(1024);
  let mouseX = 0, mouseY = 0, giroAtual = 0, inclAtual = 0;
  addEventListener('pointermove', e => {
    mouseX = (e.clientX / innerWidth) * 2 - 1;
    mouseY = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  let larg = 1, alt = 1;
  function redimensionar() {
    larg = container.clientWidth; alt = container.clientHeight;
    renderer.setSize(larg, alt, false);
    const aspecto = larg / alt;
    const estreito = larg < 720;
    const fx = estreito ? 0.5 : (larg < 1100 ? 0.66 : 0.68);
    const H = estreito ? Math.max(11.5, 16 / aspecto) : Math.max(10.5, 14.4 / ((1 - fx) * 2 * aspecto));
    const W = H * aspecto;
    camera.left = -fx * W; camera.right = (1 - fx) * W;
    camera.top = H * (estreito ? 0.5 : 0.48); camera.bottom = -H * (estreito ? 0.5 : 0.52);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(redimensionar).observe(container);
  redimensionar();

  // ------------------------------------------------------------ tela da IHM
  const historico = Array(64).fill(0.5);
  function desenharTela(t) {
    const g = tela2d, W = telaCv.width, H = telaCv.height;
    g.fillStyle = '#06101d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0f1b30'; g.fillRect(0, 0, W, 34);
    g.font = '600 15px "JetBrains Mono", monospace';
    g.fillStyle = '#e2e8f0'; g.fillText('IHM · LINHA 01', 14, 23);
    const on = estado.falando;
    g.fillStyle = on ? '#22d3ee' : '#22c55e';
    g.beginPath(); g.arc(W - 22, 17, 6, 0, Math.PI * 2); g.fill();
    g.font = '600 12px "JetBrains Mono", monospace';
    g.fillText(on ? 'VOZ' : 'AUTO', W - 70, 22);
    // grade
    g.strokeStyle = 'rgba(34,211,238,.12)'; g.lineWidth = 1;
    for (let y = 60; y < H - 30; y += 30) { g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y); g.stroke(); }
    const meio = 130;
    if (on && estado.analisador) {
      estado.analisador.getByteTimeDomainData(ondaBuf);
      g.strokeStyle = '#22d3ee'; g.lineWidth = 3; g.shadowColor = '#22d3ee'; g.shadowBlur = 12;
      g.beginPath();
      const n = 180;
      for (let i = 0; i < n; i++) {
        const v = (ondaBuf[Math.floor(i * ondaBuf.length / n)] - 128) / 128;
        const x = 14 + (i / (n - 1)) * (W - 28), y = meio + v * 85;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke(); g.shadowBlur = 0;
    } else {
      if (Math.floor(t * 12) !== desenharTela.ultimo) {
        desenharTela.ultimo = Math.floor(t * 12);
        historico.shift();
        historico.push(0.5 + Math.sin(t * 1.3) * 0.18 + Math.sin(t * 3.7) * 0.08 + (Math.random() - .5) * 0.06);
      }
      g.strokeStyle = '#22c55e'; g.lineWidth = 2.5;
      g.beginPath();
      historico.forEach((v, i) => { const x = 14 + i / 63 * (W - 28), y = 200 - v * 140; i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
    }
    g.fillStyle = '#64748b'; g.font = '12px "JetBrains Mono", monospace';
    g.fillText(`CAIXAS ${String(contador).padStart(4, '0')}`, 14, H - 12);
    g.fillStyle = '#f59e0b'; g.fillText('OEE 87%', W - 82, H - 12);
    telaTex.needsUpdate = true;
  }

  // ------------------------------------------------------------ loop
  const CICLO = 6.4;
  let cicloAnterior = -1, segurando = null, contador = 128, visivel = true, ativo = true;
  const relogio = new THREE.Clock();
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = new THREE.Vector3();

  new IntersectionObserver(([e]) => (visivel = e.isIntersecting)).observe(container);
  document.addEventListener('visibilitychange', () => (ativo = !document.hidden));

  function quadro() {
    requestAnimationFrame(quadro);
    if (!visivel || !ativo) { relogio.getDelta(); return; }
    const dt = Math.min(relogio.getDelta(), 0.05);
    const t = relogio.elapsedTime;
    const vel = reduzido ? 0.35 : 1;
    const tc = (t * vel) / CICLO;
    const ciclo = Math.floor(tc), f = tc - ciclo;

    // novo ciclo: a caixa do slot 0 ja foi pega; desloca a fila
    if (ciclo !== cicloAnterior) { cicloAnterior = ciclo; }

    // fases do pick & place
    const pb = placeBaixo(), pa = { ...pb, h: pb.h + ALTO };
    const fase = (a, b) => suave(THREE.MathUtils.clamp((f - a) / (b - a), 0, 1));
    let pose;
    if (f < 0.16) pose = pa;                                                     // esteira indexando
    else if (f < 0.32) pose = misturaPose(pa, pickAlto, fase(0.16, 0.32));
    else if (f < 0.40) pose = misturaPose(pickAlto, pickBaixo, fase(0.32, 0.40));
    else if (f < 0.44) pose = pickBaixo;
    else if (f < 0.52) pose = misturaPose(pickBaixo, pickAlto, fase(0.44, 0.52));
    else if (f < 0.70) pose = misturaPose(pickAlto, pa, fase(0.52, 0.70));
    else if (f < 0.78) pose = misturaPose(pa, pb, fase(0.70, 0.78));
    else if (f < 0.82) pose = pb;
    else pose = misturaPose(pb, pa, fase(0.82, 0.92));
    poseIK(pose.yaw, pose.r, pose.h);

    // pegar
    if (f >= 0.42 && f < 0.8 && !segurando && naEsteira[0]) {
      segurando = naEsteira.shift();
      pega.attach(segurando);
      segurando.position.set(0, 0, 0.25);
      segurando.rotation.set(Math.PI / 2, 0, 0);
    }
    // soltar
    if (f >= 0.8 && segurando) {
      const [sx, sz] = SLOTS[noPalete.length % 4];
      mundo.attach(segurando);
      segurando.position.set(PAL.x + sx, 0.3 + 0.25, PAL.z + sz);
      segurando.rotation.set(0, 0, 0);
      noPalete.push(segurando);
      segurando = null;
      contador++;
    }
    // palete cheio: some e recomeca
    if (noPalete.length >= 4 && f > 0.9) {
      noPalete.forEach(c => mundo.remove(c));
      noPalete = [];
    }
    // esteira: indexa no comeco do ciclo. Depois do pick a fila fica parada uma posicao atras
    // (o ponto de pick vazio) ate o proximo ciclo avancar a esteira.
    const u = f < 0.16 ? suave(f / 0.16) : 1;
    const recuo = f >= 0.42 ? 1 : 1 - u;
    while (naEsteira.length < 5) naEsteira.push(novaCaixa(nCaixas++));
    naEsteira.forEach((c, k) => {
      const slot = k + recuo;
      c.position.set(PICK_X - slot * ESP, TOPO + 0.25, EST_Z);
      c.rotation.set(0, 0, 0);
      c.visible = slot < 4.6;
    });
    texCorreia.offset.x = -(ciclo + u) * 0.19;
    texListra.offset.x = 0;
    sensorMat.emissiveIntensity = u > 0.95 && naEsteira[0] && f < 0.44 ? 2.2 : 0.4;

    // LEDs do CLP e sinaleiro
    leds.forEach((m, i) => (m.emissiveIntensity = (Math.sin(t * (2 + i * 1.3) + i) > 0.2 ? 1.8 : 0.25)));
    const cor = estado.falando ? C.ciano : C.verde;
    sinalMat.color.setHex(cor); sinalMat.emissive.setHex(cor);
    sinalMat.emissiveIntensity = estado.falando ? 1.5 + Math.sin(t * 12) * 1.2 : 1.6;
    anelMat.emissiveIntensity = 1 + Math.sin(t * 2) * 0.4;

    // pacotes de dados
    const rapido = estado.falando ? 2.6 : 1;
    rotas.forEach((r, ri) => r.pacotes.forEach((p, pi) => {
      const s = ((t * 0.9 * rapido) / r.comp * 3 + pi / 3 + ri * 0.17) % 1;
      r.curva.getPointAt(s, p.position);
      p.position.y = 0.08;
    }));

    // camera reage ao mouse
    if (!reduzido) {
      giroAtual += (mouseX * 0.22 - giroAtual) * Math.min(1, dt * 3);
      inclAtual += (mouseY * 0.05 - inclAtual) * Math.min(1, dt * 3);
    }
    mundo.rotation.y = giroAtual;
    mundo.rotation.x = inclAtual;
    mundo.position.y = Math.sin(t * 0.8) * 0.06;
    luzCiano.intensity = estado.falando ? 26 : 18;

    desenharTela(t);
    renderer.render(cena, camera);

    for (const el of rotulos) {
      v.copy(ancoras[el.dataset.alvo]).applyMatrix4(mundo.matrixWorld).project(camera);
      el.style.transform = `translate(${(v.x + 1) / 2 * larg}px, ${(1 - v.y) / 2 * alt}px) translate(-50%, -100%)`;
    }
  }
  quadro();
  container.classList.add('pronta');
  return estado;
}
