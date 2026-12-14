// ---------------------------------------------------------------- falas
// Audios gerados no ElevenLabs (voz ZuQ7cXwwlRcQDd4yDWBo). Texto = legenda.
const FALAS = {
  hero: 'Oi! Eu sou o Natan, projetista pleno de automação industrial. Eu levo projetos do papel à operação, e escrevo o software que conecta a fábrica aos sistemas. Seja bem-vindo à minha célula.',
  sobre: 'Sou de Curvelo, Minas Gerais. Trabalho como projetista pleno na Ambev, em Sete Lagoas, e estudo Ciência da Computação. O que eu mais gosto é juntar automação com software.',
  fluxo: 'Meu jeito de trabalhar tem cinco etapas: levantamento, projeto, execução, operação e melhoria contínua. Nada fica só no papel.',
  projetos: 'Aqui estão alguns projetos. O destaque é o Kaizen, um sistema de gestão de manutenção. Tem também robôs em Python, um jogo em Unity e ferramentas web.',
  contato: 'Gostou do que viu? Me chama no LinkedIn. Bora tirar o seu próximo projeto do papel!',
};

// ---------------------------------------------------------------- projetos
const GH = 'https://github.com/NatanRodrigo/';
const PROJETOS = [
  { tag: 'AUTOMAÇÃO', sigla: 'PY', cor: '#2563eb', titulo: 'Robô de e-mail automático', texto: 'Envia e-mails sozinho, sem ninguém repetir o mesmo trabalho todo dia.', tec: 'Python', url: GH + 'rob-_email_automatico_python' },
  { tag: 'AUTOMAÇÃO', sigla: 'PY', cor: '#7c3aed', titulo: 'Limpeza automática de e-mails', texto: 'Apaga e organiza a caixa de entrada por regras.', tec: 'Python', url: GH + 'automacao_para_apagar_email_python' },
  { tag: 'GAME DEV', sigla: 'C#', cor: '#e11d48', titulo: 'Jogo FPS / 3ª pessoa', texto: 'Protótipo de jogo de tiro em terceira pessoa feito para a faculdade.', tec: 'C# · Unity', url: GH + 'jogo-fps-terceira-pessoa' },
  { tag: 'FERRAMENTA WEB', sigla: 'JS', cor: '#d97706', titulo: 'ArqTool — calculadora', texto: 'Calcula orçamento de serviços de arquitetura em segundos.', tec: 'JavaScript', url: GH + 'arqtool-calculadora-de-servicos' },
  { tag: 'TEMPO REAL', sigla: 'WS', cor: '#059669', titulo: 'Chat em tempo real', texto: 'Conversa ao vivo entre usuários direto no navegador.', tec: 'JavaScript', url: GH + 'chat_em_temporeal' },
];

const cards = document.getElementById('cards');
PROJETOS.forEach((p, i) => {
  const a = document.createElement('a');
  a.className = 'card revela';
  a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
  a.style.setProperty('--cor', p.cor);
  a.style.setProperty('--i', i % 3);
  a.innerHTML = `
    <div class="topo">
      <span class="tag">${p.tag}</span>
      <div class="cubo" aria-hidden="true"><i class="f">${p.sigla}</i><i class="b"></i><i class="l"></i><i class="r">${p.sigla}</i><i class="t"></i></div>
    </div>
    <h3>${p.titulo}</h3>
    <p>${p.texto}</p>
    <div class="pe"><span class="tec">${p.tec}</span><span class="ver">Ver código</span></div>`;
  cards.appendChild(a);
});
document.getElementById('ano').textContent = new Date().getFullYear();

// inclinacao 3D dos cartoes seguindo o mouse
const finoPonteiro = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (finoPonteiro) document.querySelectorAll('.card').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    c.style.setProperty('--ry', `${x * 10}deg`);
    c.style.setProperty('--rx', `${-y * 10}deg`);
  });
  c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
});

// ---------------------------------------------------------------- vitrine do Kaizen
const mapa = document.getElementById('kaizenMapa');
const capa = document.getElementById('kaizenCapa');
const video = document.getElementById('kaizenVideo');
// a planta 3D (1,3 MB + WebGL) so carrega quando a vitrine chega perto da tela
new IntersectionObserver(([e], obs) => {
  if (!e.isIntersecting) return;
  mapa.src = mapa.dataset.src;
  obs.disconnect();
}, { rootMargin: '400px' }).observe(mapa);
// a capa segura a roda do mouse para a pagina rolar; um clique libera a planta
capa.addEventListener('click', () => capa.classList.add('fora'));
document.querySelector('.monitor').addEventListener('pointerleave', () => capa.classList.remove('fora'));

const abas = document.querySelectorAll('.aba');
function abrirAba(nome) {
  abas.forEach(b => { const on = b.dataset.aba === nome; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  document.querySelectorAll('.painel-aba').forEach(p => p.classList.toggle('on', p.dataset.painel === nome));
  if (nome === 'video') { if (!video.src) video.src = video.dataset.src; video.play().catch(() => {}); }
  else video.pause();
}
abas.forEach(b => b.addEventListener('click', () => abrirAba(b.dataset.aba)));
// a aba do video so aparece se o arquivo existir no site
fetch(video.dataset.src, { method: 'HEAD' }).then(r => {
  if (r.ok && (r.headers.get('content-type') || '').startsWith('video')) document.querySelector('[data-aba="video"]').hidden = false;
}).catch(() => {});

// ---------------------------------------------------------------- cena 3D
let cena = { analisador: null, falando: false };
import('./cena.js')
  .then(m => { cena = m.iniciarCena(document.getElementById('cena')); })
  .catch(err => { console.warn('Cena 3D indisponível:', err); document.getElementById('cena').classList.add('sem-3d'); });

// ---------------------------------------------------------------- voz
const audio = new Audio();
audio.preload = 'auto';
const painel = document.getElementById('voz');
const legenda = document.getElementById('vozTexto');
const ondaCv = document.getElementById('vozOnda');
const onda2d = ondaCv.getContext('2d');
let ctxAudio = null, analisador = null, falaAtual = null, botaoAtual = null, raf = 0;

function prepararAudio() {
  if (ctxAudio) return;
  ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
  analisador = ctxAudio.createAnalyser();
  analisador.fftSize = 1024;
  ctxAudio.createMediaElementSource(audio).connect(analisador);
  analisador.connect(ctxAudio.destination);
}

function parar() {
  audio.pause();
  cancelAnimationFrame(raf);
  painel.classList.remove('on');
  botaoAtual && botaoAtual.classList.remove('tocando');
  botaoAtual = null; falaAtual = null;
  cena.falando = false;
}

function tocar(id, botao) {
  if (falaAtual === id) { parar(); return; }   // clicar de novo para
  parar();
  prepararAudio();
  ctxAudio.resume();
  falaAtual = id; botaoAtual = botao;
  botao.classList.add('tocando');
  audio.src = `audio/fala-${id}.mp3`;
  legenda.textContent = '';
  painel.classList.add('on');
  audio.play().then(() => {
    cena.analisador = analisador;
    cena.falando = true;
    animar();
  }).catch(() => {
    // sem o mp3: mostra so a legenda
    legenda.textContent = FALAS[id];
    setTimeout(() => falaAtual === id && parar(), 4000);
  });
}

const buf = new Uint8Array(512);
function animar() {
  raf = requestAnimationFrame(animar);
  const texto = FALAS[falaAtual] || '';
  const prog = audio.duration ? Math.min(1, audio.currentTime / (audio.duration * 0.94)) : 0;
  legenda.textContent = texto.slice(0, Math.ceil(texto.length * prog));
  // mini onda no painel
  analisador.getByteFrequencyData(buf);
  const W = ondaCv.width, H = ondaCv.height, n = 16;
  onda2d.clearRect(0, 0, W, H);
  onda2d.fillStyle = '#22d3ee';
  for (let i = 0; i < n; i++) {
    const v = buf[2 + i * 6] / 255;
    const h = Math.max(3, v * H);
    onda2d.fillRect(i * (W / n) + 1, (H - h) / 2, W / n - 3, h);
  }
}
audio.addEventListener('ended', () => {
  cancelAnimationFrame(raf);
  legenda.textContent = FALAS[falaAtual] || '';
  cena.falando = false;
  botaoAtual && botaoAtual.classList.remove('tocando');
  const id = falaAtual;
  setTimeout(() => { if (falaAtual === id) parar(); }, 2200);
});

document.querySelectorAll('.falar').forEach(b => b.addEventListener('click', () => tocar(b.dataset.fala, b)));
document.getElementById('vozParar').addEventListener('click', parar);

// ---------------------------------------------------------------- revelar ao rolar
const rev = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('vis'); rev.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll('.revela').forEach(el => rev.observe(el));
