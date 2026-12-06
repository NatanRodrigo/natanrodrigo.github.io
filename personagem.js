// Personagem em pixel art (original): projetista com capacete e colete.
// Desenhado numa grade 32x34; expressoes trocam olhos, sobrancelhas e boca.
// A boca segue o envelope de volume da fala (lipsync.json) ou, sem ele, um ciclo procedural.

const GW = 32, GH = 34;
const COR = {
  cap: '#ffcd75', capLuz: '#fff3c4', capSombra: '#f4b860', aba: '#ef7d57', abaSombra: '#c8553d',
  pele: '#f2b28c', peleSombra: '#d9906a', cabelo: '#3b2a26', olho: '#ffffff', pupila: '#1a1c2c',
  boca: '#5d1f2f', dente: '#ffffff', lingua: '#e06070', rubor: '#f08a8a',
  camisa: '#3b5dc9', camisaSombra: '#29366f', gola: '#f4f4f4', colete: '#ef7d57',
  faixa: '#f4f4f4', cracha: '#73eff7', contorno: '#1a1c2c',
};

export class Personagem {
  constructor() {
    this.canvases = [];
    this.olhar = { x: 0, y: 0 };      // -1..1
    this.expr = 'neutro';             // neutro, feliz, piscadela, desconfiado, surpreso, rindo
    this.exprAte = 0;
    this.piscando = false;
    this.boca = 0;                    // 0 fechada .. 3 bem aberta
    this.falando = false;
    this.proxIdle = performance.now() + 2500;
    this.proxPiscar = performance.now() + 1800;
    requestAnimationFrame(t => this._loop(t));
  }

  anexar(canvas) {
    canvas.width = GW; canvas.height = GH;
    this.canvases.push(canvas);
  }

  olharPara(clientX, clientY) {
    const c = this.canvases.find(cv => cv.offsetParent !== null) || this.canvases[0];
    if (!c) return;
    const r = c.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    const dx = (clientX - cx) / (window.innerWidth / 2);
    const dy = (clientY - cy) / (window.innerHeight / 2);
    this.olhar.x = Math.max(-1, Math.min(1, dx * 1.6));
    this.olhar.y = Math.max(-1, Math.min(1, dy * 1.6));
  }

  expressao(nome, ms = 900) {
    this.expr = nome;
    this.exprAte = performance.now() + ms;
  }

  _loop(t) {
    if (t > this.exprAte && !this.falando) this.expr = 'neutro';
    if (!this.falando && t > this.proxIdle) {
      const op = ['piscadela', 'desconfiado', 'feliz', 'olhar', 'surpreso'][Math.floor(Math.random() * 5)];
      if (op === 'olhar') { this.olhar.x = Math.random() < .5 ? -1 : 1; this.olhar.y = -0.3; }
      else this.expressao(op, op === 'desconfiado' ? 1300 : 900);
      this.proxIdle = t + 3500 + Math.random() * 3500;
    }
    if (t > this.proxPiscar) {
      this.piscando = true;
      setTimeout(() => (this.piscando = false), 130);
      this.proxPiscar = t + 2200 + Math.random() * 2800;
    }
    const grade = this._desenhar(t);
    for (const c of this.canvases) this._render(c, grade);
    requestAnimationFrame(tt => this._loop(tt));
  }

  _desenhar(t) {
    const g = Array.from({ length: GH }, () => Array(GW).fill(null));
    const r = (x, y, w, h, cor) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
        if (j >= 0 && j < GH && i >= 0 && i < GW) g[j][i] = cor;
    };
    // cabeca balanca de leve ao falar alto
    const hy = this.falando && this.boca >= 2 ? -1 : (Math.sin(t / 600) > 0.95 ? -1 : 0);

    // corpo
    r(7, 25, 18, 1, COR.camisa); r(5, 26, 22, 8, COR.camisa);
    r(5, 33, 22, 1, COR.camisaSombra);
    r(5, 27, 7, 7, COR.colete); r(20, 27, 7, 7, COR.colete);
    r(8, 25, 3, 2, COR.colete); r(21, 25, 3, 2, COR.colete);
    r(5, 30, 7, 1, COR.faixa); r(20, 30, 7, 1, COR.faixa);
    r(7, 28, 3, 2, COR.cracha);
    r(12, 25, 3, 2, COR.gola); r(17, 25, 3, 2, COR.gola); r(15, 25, 2, 2, COR.pele);
    r(13, 23, 6, 2, COR.peleSombra);

    // rosto
    r(9, 11 + hy, 14, 11, COR.pele);
    r(10, 22 + hy, 12, 1, COR.pele); r(12, 23 + hy, 8, 1, COR.pele);
    r(9, 19 + hy, 1, 3, COR.peleSombra); r(22, 19 + hy, 1, 3, COR.peleSombra);
    r(7, 14 + hy, 2, 3, COR.pele); r(23, 14 + hy, 2, 3, COR.pele);
    r(8, 15 + hy, 1, 1, COR.peleSombra); r(23, 15 + hy, 1, 1, COR.peleSombra);
    // cabelo
    r(8, 11 + hy, 2, 3, COR.cabelo); r(22, 11 + hy, 2, 3, COR.cabelo); r(10, 11 + hy, 12, 1, COR.cabelo);
    // capacete
    r(12, 2 + hy, 8, 1, COR.cap); r(10, 3 + hy, 12, 1, COR.cap); r(9, 4 + hy, 14, 1, COR.cap); r(8, 5 + hy, 16, 4, COR.cap);
    r(15, 2 + hy, 2, 7, COR.capLuz); r(11, 4 + hy, 3, 1, COR.capLuz); r(10, 5 + hy, 2, 2, COR.capLuz);
    r(21, 5 + hy, 3, 4, COR.capSombra);
    r(6, 9 + hy, 20, 1, COR.aba); r(6, 10 + hy, 20, 1, COR.abaSombra);

    // sobrancelhas
    const sob = { neutro: [0, 0], feliz: [-1, -1], piscadela: [0, 1], desconfiado: [1, -1], surpreso: [-1, -1], rindo: [-1, -1] }[this.expr] || [0, 0];
    r(11, 13 + hy + sob[0], 4, 1, COR.cabelo); r(17, 13 + hy + sob[1], 4, 1, COR.cabelo);

    // olhos
    const px = Math.round(this.olhar.x * 1) + 1, py = this.olhar.y > 0.35 ? 1 : 0;
    const olhoAberto = (ox) => {
      r(ox, 15 + hy, 4, 3, COR.olho);
      r(ox + px, 15 + hy + py, 2, 2, COR.pupila);
      r(ox + px, 15 + hy + py, 1, 1, '#94b0c2');
    };
    const olhoFechado = (ox) => r(ox, 16 + hy, 4, 1, COR.cabelo);
    const olhoFeliz = (ox) => { r(ox, 16 + hy, 1, 1, COR.cabelo); r(ox + 1, 15 + hy, 2, 1, COR.cabelo); r(ox + 3, 16 + hy, 1, 1, COR.cabelo); };
    const olhoSurpreso = (ox) => { r(ox, 14 + hy, 4, 4, COR.olho); r(ox + 1, 15 + hy, 2, 2, COR.pupila); };
    const e = this.expr;
    if (this.piscando && e !== 'feliz' && e !== 'rindo') { olhoFechado(11); olhoFechado(17); }
    else if (e === 'feliz' || e === 'rindo') { olhoFeliz(11); olhoFeliz(17); }
    else if (e === 'piscadela') { olhoAberto(11); olhoFechado(17); }
    else if (e === 'surpreso') { olhoSurpreso(11); olhoSurpreso(17); }
    else if (e === 'desconfiado') { olhoAberto(11); r(11, 15 + hy, 4, 1, COR.pele); olhoAberto(17); }
    else { olhoAberto(11); olhoAberto(17); }

    // nariz e rubor
    r(16, 17 + hy, 1, 1, COR.peleSombra); r(15, 18 + hy, 2, 1, COR.peleSombra);
    if (e === 'feliz' || e === 'rindo' || this.falando) { r(10, 19 + hy, 2, 1, COR.rubor); r(20, 19 + hy, 2, 1, COR.rubor); }

    // boca
    const by = 20 + hy;
    if (this.falando) {
      const b = this.boca;
      if (b === 0) { r(14, by, 4, 1, COR.boca); }
      else if (b === 1) { r(14, by, 4, 2, COR.boca); r(15, by, 2, 1, COR.dente); }
      else if (b === 2) { r(13, by, 6, 2, COR.boca); r(14, by, 4, 1, COR.dente); }
      else { r(13, by, 6, 3, COR.boca); r(14, by, 4, 1, COR.dente); r(14, by + 2, 4, 1, COR.lingua); }
    } else if (e === 'rindo') {
      r(12, by, 8, 2, COR.boca); r(13, by, 6, 1, COR.dente); r(14, by + 2, 4, 1, COR.boca);
    } else if (e === 'surpreso') {
      r(15, by, 2, 2, COR.boca);
    } else if (e === 'desconfiado') {
      r(14, by, 3, 1, COR.boca); r(17, by - 1, 1, 1, COR.boca);
    } else if (e === 'feliz' || e === 'piscadela') {
      r(13, by, 1, 1, COR.boca); r(14, by + 1, 4, 1, COR.boca); r(18, by, 1, 1, COR.boca);
    } else {
      r(14, by, 4, 1, COR.boca);
    }

    // contorno automatico
    const out = g.map(l => l.slice());
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      if (g[y][x]) continue;
      const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b]?.[x + a]);
      if (viz) out[y][x] = COR.contorno;
    }
    return out;
  }

  _render(c, grade) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, GW, GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const cor = grade[y][x];
      if (cor) { ctx.fillStyle = cor; ctx.fillRect(x, y, 1, 1); }
    }
  }
}

// Toca uma fala e mexe a boca. envelope: array 0..1 a 30 fps (lipsync.json).
export function falar(p, audio, envelope, aoTerminar) {
  p.falando = true;
  p.expressao('neutro', 99999);   // olhos abertos enquanto fala
  let ativo = true;
  const tick = () => {
    if (!ativo) return;
    const t = audio.currentTime;
    let v;
    if (envelope && envelope.length) v = envelope[Math.min(envelope.length - 1, Math.floor(t * 30))] || 0;
    else v = audio.paused ? 0 : (Math.sin(t * 22) * 0.5 + 0.5) * (Math.sin(t * 5.3) * 0.3 + 0.7);
    p.boca = v < 0.12 ? 0 : v < 0.35 ? 1 : v < 0.6 ? 2 : 3;
    requestAnimationFrame(tick);
  };
  const fim = () => {
    ativo = false;
    p.falando = false; p.boca = 0;
    p.expressao('feliz', 1200);
    audio.removeEventListener('ended', fim);
    audio.removeEventListener('pause', fim);
    aoTerminar && aoTerminar();
  };
  audio.addEventListener('ended', fim);
  audio.addEventListener('pause', fim);
  requestAnimationFrame(tick);
  return () => { audio.pause(); };
}
