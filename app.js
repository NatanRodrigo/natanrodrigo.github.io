import { Personagem, falar } from './personagem.js';

// ---------------------------------------------------------------- falas
// Audios gerados no ElevenLabs (voz ZuQ7cXwwlRcQDd4yDWBo). Texto = legenda do balao.
const FALAS = {
  hero: 'Opa! Eu sou o Natan, projetista pleno. Cuido e executo projetos de automação, e nas horas vagas eu também programo. Dá uma olhada aqui embaixo!',
  servicos: 'Aqui é o que eu faço: projetos de automação do começo ao fim, sistemas web full-stack, e robôs que fazem o trabalho repetitivo por você.',
  projetos: 'Esse aqui é o Kaizen, um sistema de gestão de manutenção que eu construí. E tem mais: automações em Python, um jogo em Unity e outros projetos. Pode clicar!',
  sobre: 'Sou de Curvelo, Minas Gerais, e estudo Ciência da Computação. O que eu mais gosto é juntar automação com software.',
  contato: 'Gostou? Então me chama no LinkedIn. Bora conversar!',
  cocegas: 'Ei! Isso faz cócegas!',
};

// ---------------------------------------------------------------- projetos
const GH = 'https://github.com/NatanRodrigo/';
const PROJETOS = [
  { tag: 'SISTEMA · PCM', titulo: 'Kaizen — Gestão de Manutenção', texto: 'Tira a empresa do modo "apagar incêndio": ordens de serviço, equipamentos e manutenção sob controle.', stack: 'Spring + React', url: GH + 'Kaizen-Gestao-de-Manutencao-Alta-Performance', icone: 'engrenagem', cor: ['#29366f', '#3b5dc9'] },
  { tag: 'AUTOMAÇÃO', titulo: 'Robô de e-mail automático', texto: 'Script que envia e-mails sozinho, sem ninguém precisar repetir o mesmo trabalho todo dia.', stack: 'Python', url: GH + 'rob-_email_automatico_python', icone: 'robo', cor: ['#257179', '#38b764'] },
  { tag: 'AUTOMAÇÃO', titulo: 'Limpeza automática de e-mails', texto: 'Automação que apaga e organiza a caixa de entrada por regras.', stack: 'Python', url: GH + 'automacao_para_apagar_email_python', icone: 'envelope', cor: ['#5d275d', '#b13e53'] },
  { tag: 'GAME DEV', titulo: 'Jogo FPS / 3ª pessoa', texto: 'Protótipo de jogo de tiro em terceira pessoa feito para a faculdade.', stack: 'C# + Unity', url: GH + 'jogo-fps-terceira-pessoa', icone: 'controle', cor: ['#b13e53', '#ef7d57'] },
  { tag: 'FERRAMENTA WEB', titulo: 'ArqTool — calculadora de serviços', texto: 'Calcula orçamento de serviços de arquitetura de forma rápida.', stack: 'JavaScript', url: GH + 'arqtool-calculadora-de-servicos', icone: 'calculadora', cor: ['#333c57', '#566c86'] },
  { tag: 'TEMPO REAL', titulo: 'Chat em tempo real', texto: 'Conversa ao vivo entre usuários no navegador.', stack: 'JavaScript', url: GH + 'chat_em_temporeal', icone: 'chat', cor: ['#29366f', '#41a6f6'] },
];

const ICONES = {
  engrenagem: ['......YY........', '...Y..YY..Y.....', '..YYYYYYYYYY....', '...YYY..YYY.....', '.YYYY....YYYY...', '.YYY......YYY...', '.YYY......YYY...', '.YYYY....YYYY...', '...YYY..YYY.....', '..YYYYYYYYYY....', '...Y..YY..Y.....', '......YY........'],
  robo: ['.......R........', '.......W........', '...WWWWWWWWW....', '...WCCWWWCCW....', '...WCCWWWCCW....', '...WWWWWWWWW....', '...WWRRRRRWW....', '...WWWWWWWWW....', '.....WWWWW......', '..WWWWWWWWWWW...', '..W.WWWWWWW.W...', '....WW...WW.....'],
  envelope: ['WWWWWWWWWWWW....', 'WRWWWWWWWWRW....', 'WWRWWWWWWRWW....', 'WWWRWWWWRWWW....', 'WWWWRWWRWWWW....', 'WWWWWRRWWWWW....', 'WWWWWWWWWWWW....', 'WWWWWWWWWWWW....', '.........RR..RR.', '..........RRRR..', '..........RRRR..', '.........RR..RR.'],
  controle: ['................', '..WWWWWWWWWWW...', '.WWWWWWWWWWWWW..', 'WWYWWWWWWWWRWWW.', 'WYYYWWWWWWWWWCWW', 'WWYWWWWWWWWRWWW.', 'WWWWWWWWWWWWWWW.', 'WWWW......WWWW..', '.WW........WW...'],
  calculadora: ['WWWWWWWWWW......', 'WCCCCCCCCW......', 'WCCCCCCCCW......', 'WWWWWWWWWW......', 'WYWYWYWRRW......', 'WWWWWWWWWW......', 'WYWYWYWRRW......', 'WWWWWWWWWW......', 'WYWYWYWYYW......', 'WWWWWWWWWW......'],
  chat: ['WWWWWWWWW.......', 'WWWWWWWWW.......', 'WRWRWRWWW.......', 'WWWWWWWWW.......', '.W..CCCCCCCCC...', '.W..CCCCCCCCC...', '....CWCWCWCCC...', '....CCCCCCCCC...', '..........C.....'],
};
const PAL = { Y: '#ffcd75', W: '#f4f4f4', R: '#ef7d57', C: '#73eff7' };

function iconeCanvas(nome) {
  const g = ICONES[nome];
  const c = document.createElement('canvas');
  c.width = 18; c.height = 18; c.className = 'pixel';
  const ctx = c.getContext('2d');
  const oy = Math.floor((18 - g.length) / 2);
  g.forEach((linha, y) => [...linha].forEach((ch, x) => {
    if (PAL[ch]) { ctx.fillStyle = PAL[ch]; ctx.fillRect(x + 1, y + oy, 1, 1); }
  }));
  return c;
}

const cards = document.getElementById('cards');
PROJETOS.forEach((p, i) => {
  const el = document.createElement('article');
  el.className = 'card';
  el.style.setProperty('--i', i);
  el.innerHTML = `
    <div class="card-info">
      <div class="card-topo"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="tag">${p.tag}</span></div>
      <h3>${p.titulo}</h3>
      <p>${p.texto}</p>
      <p class="tag">${p.stack}</p>
      <a class="pilula" href="${p.url}" target="_blank" rel="noopener">VER PROJETO</a>
    </div>
    <div class="card-arte" style="background: linear-gradient(135deg, ${p.cor[0]}, ${p.cor[1]})"></div>`;
  el.querySelector('.card-arte').appendChild(iconeCanvas(p.icone));
  cards.appendChild(el);
});
document.getElementById('ano').textContent = new Date().getFullYear();

// ---------------------------------------------------------------- personagem
const p = new Personagem();
p.anexar(document.getElementById('heroi'));
p.anexar(document.getElementById('miniCanvas'));
addEventListener('pointermove', e => p.olharPara(e.clientX, e.clientY));

let envelopes = {};
fetch('audio/lipsync.json').then(r => r.json()).then(j => (envelopes = j)).catch(() => {});

const audio = new Audio();
audio.preload = 'auto';
let falaAtual = null, digitar = null;

const heroVisivel = () => {
  const r = document.getElementById('heroi').getBoundingClientRect();
  return r.bottom > 80 && r.top < innerHeight;
};

function tocar(id, botao) {
  if (falaAtual === id && (!audio.paused || pararBipes)) { audio.pause(); pararBipes && pararBipes(); return; }   // clicar de novo para
  audio.pause();
  pararBipes && pararBipes();
  pararBipes = null;
  document.querySelectorAll('.pilula.tocando').forEach(b => b.classList.remove('tocando'));
  document.querySelectorAll('.balao').forEach(b => b.classList.remove('on'));
  clearInterval(digitar);

  falaAtual = id;
  audio.src = `audio/fala-${id}.mp3`;
  const balao = document.getElementById(heroVisivel() ? 'balao' : 'miniBalao');
  if (!heroVisivel()) document.getElementById('mini').classList.add('on');
  botao && botao.classList.add('tocando');

  audio.play().then(() => {
    const texto = FALAS[id];
    balao.textContent = '';
    balao.classList.add('on');
    // legenda "digitada" no ritmo da fala
    const dur = (audio.duration || texto.length / 14) * 1000;
    let n = 0;
    digitar = setInterval(() => {
      n = Math.min(texto.length, n + 1);
      balao.textContent = texto.slice(0, n);
      if (n >= texto.length) clearInterval(digitar);
    }, Math.max(18, (dur * 0.92) / texto.length));
    falar(p, audio, envelopes[id], () => {
      botao && botao.classList.remove('tocando');
      clearInterval(digitar);
      balao.textContent = texto;
      setTimeout(() => { if (audio.paused) balao.classList.remove('on'); }, 2200);
    });
  }).catch(() => falarComBipes(id, balao, botao));
}

// Sem o mp3 da fala: o personagem "fala" com bipes de videogame enquanto a legenda aparece.
let ctxAudio = null, pararBipes = null;
function falarComBipes(id, balao, botao) {
  pararBipes && pararBipes();
  const texto = FALAS[id];
  ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
  balao.textContent = '';
  balao.classList.add('on');
  p.falando = true;
  let n = 0, ativo = true;
  const bipe = (agudo) => {
    const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
    o.type = 'square';
    o.frequency.value = (agudo ? 520 : 380) + Math.random() * 120;
    g.gain.setValueAtTime(0.04, ctxAudio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctxAudio.currentTime + 0.06);
    o.connect(g).connect(ctxAudio.destination);
    o.start(); o.stop(ctxAudio.currentTime + 0.07);
  };
  const fim = () => {
    if (!ativo) return;
    ativo = false;
    clearInterval(iv);
    p.falando = false; p.boca = 0; p.expressao('feliz', 1200);
    botao && botao.classList.remove('tocando');
    balao.textContent = texto;
    setTimeout(() => balao.classList.remove('on'), 2200);
    falaAtual = null;
    pararBipes = null;
  };
  const iv = setInterval(() => {
    n++;
    balao.textContent = texto.slice(0, n);
    const ch = texto[n - 1] || ' ';
    p.boca = /[aeiouáéíóúãõâêô]/i.test(ch) ? 2 + (n % 2) : /[\s.,!?:]/.test(ch) ? 0 : 1;
    if (n % 2 === 0 && /\S/.test(ch)) bipe(/[!?]/.test(texto.slice(n - 1)));
    if (n >= texto.length) fim();
  }, 45);
  pararBipes = fim;
}

document.querySelectorAll('.falar').forEach(b => b.addEventListener('click', () => tocar(b.dataset.fala, b)));
['heroi', 'miniCanvas'].forEach(id => document.getElementById(id).addEventListener('click', () => {
  p.expressao('rindo', 1200);
  tocar('cocegas');
}));

// ---------------------------------------------------------------- scroll
new IntersectionObserver(es => es.forEach(e => {
  document.getElementById('mini').classList.toggle('on', !e.isIntersecting);
}), { threshold: 0.15 }).observe(document.getElementById('heroi'));

const rev = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('vis'); rev.unobserve(e.target); }
}), { threshold: 0.2 });
document.querySelectorAll('.revela').forEach(el => rev.observe(el));

// o titulo gigante sobe devagar (parallax)
const titulo = document.querySelector('.hero-titulo');
addEventListener('scroll', () => { titulo.style.transform = `translateY(${scrollY * -0.25}px)`; }, { passive: true });
