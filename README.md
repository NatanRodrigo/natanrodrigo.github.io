# Portfólio — Natan Rodrigo

Projetista Pleno · projetos de automação + software.
Site estático com um personagem em pixel art que fala ao clicar nos botões (voz gerada no ElevenLabs).

**No ar:** https://natanrodrigo.github.io

## Rodar localmente
```
python -m http.server 8766
```
Abra http://localhost:8766. O site não funciona aberto direto do arquivo, porque o navegador bloqueia os módulos JS.

## Falas
- Os áudios ficam em `audio/fala-<id>.mp3` (`hero`, `servicos`, `projetos`, `sobre`, `contato`, `cocegas`).
- Os textos das legendas estão em `FALAS`, no arquivo `app.js`.
- Depois de trocar ou adicionar um mp3, rode `python tools/lipsync.py` para a boca acompanhar o volume (precisa do ffmpeg).
- Se o mp3 de uma fala não existir, o personagem fala com bipes de videogame.
