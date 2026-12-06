"""Gera audio/lipsync.json: volume de cada fala a 30 fps (0..1), usado para mexer a boca.

Uso: python tools/lipsync.py   (precisa do ffmpeg no PATH)
"""
import array
import json
import math
import subprocess
from pathlib import Path

AUDIO = Path(__file__).resolve().parent.parent / "audio"
SR, FPS = 16000, 30


def envelope(mp3: Path) -> list[float]:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
        capture_output=True, check=True,
    ).stdout
    amostras = array.array("h", raw)
    passo = SR // FPS
    rms = []
    for i in range(0, len(amostras), passo):
        bloco = amostras[i:i + passo]
        rms.append(math.sqrt(sum(s * s for s in bloco) / max(len(bloco), 1)))
    ref = sorted(rms)[int(len(rms) * 0.95)] or 1
    # suaviza de leve para a boca nao tremer
    lisa = [(rms[max(i - 1, 0)] + 2 * rms[i] + rms[min(i + 1, len(rms) - 1)]) / 4 for i in range(len(rms))]
    return [round(min(1.0, v / ref), 2) for v in lisa]


def main():
    dados = {}
    for mp3 in sorted(AUDIO.glob("fala-*.mp3")):
        dados[mp3.stem.removeprefix("fala-")] = envelope(mp3)
        print(f"{mp3.name}: {len(dados[mp3.stem.removeprefix('fala-')])} quadros")
    (AUDIO / "lipsync.json").write_text(json.dumps(dados, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    main()
