# Portfólio — Natan Rodrigo

Projetista Pleno · automação industrial + desenvolvimento de software.
Site estático com uma célula de automação em 3D (Three.js): CLP, esteira, robô fazendo pick & place e uma IHM que mostra a onda da voz enquanto o Natan fala (voz gerada no ElevenLabs).

**No ar:** https://natanrodrigo.github.io

## Rodar localmente
```
python -m http.server 8766
```
Abra http://localhost:8766. O site não funciona aberto direto do arquivo, porque o navegador bloqueia os módulos JS.

## Arquivos
- `cena.js` — a cena 3D (Three.js via CDN, sem build).
- `app.js` — projetos, falas, painel de voz e animações de rolagem.
- `audio/fala-<id>.mp3` — falas (`hero`, `sobre`, `fluxo`, `projetos`, `contato`); a legenda de cada uma está em `FALAS`, no `app.js`.
- `kaizen/mapa/` — build da tela **Mapa ao Vivo** do Kaizen (branch `feat/mapa-3d-rastreamento`), sem login nem backend: a simulação roda no navegador. Gerado com uma entrada própria (`mapa-demo.html` + `src/demoMapa.jsx` + `vite.demo.config.js`, `base: './'`). No portfólio abre com `?demo=apresentacao&tv=1` (só a planta, girando devagar); o botão "Abrir o sistema" mostra a tela completa.
- `midia/kaizen-apresentacao.mp4` — vídeo de apresentação do Kaizen. A aba "Vídeo de apresentação" só aparece quando esse arquivo existe.
