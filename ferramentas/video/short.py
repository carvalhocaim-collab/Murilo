#!/usr/bin/env python3
"""Corta um trecho do vídeo e transforma em Short vertical (1080x1920).

Layout: fundo desfocado + gameplay no meio + texto-gancho em cima + marca do canal embaixo.

Exemplo:
    python3 ferramentas/video/short.py gravacao.mp4 --inicio 701 --fim 744.5 \
        --texto "0-12.5|FALTAVAM 12 SEGUNDOS...|12 SEGUNDOS" \
        --texto "12.5-25|TEMPO EXTRA...|EXTRA" \
        --saida saida/short-tempo-extra.mp4

Os tempos de --texto são contados a partir do início do corte. Precisa de ffmpeg e Pillow.
"""
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import textos  # noqa: E402

W, H = 1080, 1920
JOGO_Y, JOGO_H = 540, 864   # faixa onde fica o gameplay
TEXTO_CENTRO_Y = 345        # centro do texto-gancho (abaixo da barra de busca do app)
MARCA_Y = 1440              # acima do título/botões que o YouTube desenha por cima


def main():
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("--inicio", type=float, required=True, help="segundo do vídeo original")
    p.add_argument("--fim", type=float, required=True)
    p.add_argument("--texto", action="append", default=[], help="'de-ate|TEXTO|palavras em destaque'")
    p.add_argument("--recorte", type=int, default=1350, help="largura do recorte do gameplay (1920 = sem cortar as laterais)")
    p.add_argument("--arroba", default="@muhlipe")
    p.add_argument("--saida", required=True)
    a = p.parse_args()

    dur = a.fim - a.inicio
    tmp = Path(tempfile.mkdtemp(prefix="short_"))
    camadas = []
    marca = textos.marca(a.arroba)
    camadas.append((textos.tela_cheia(W, H, [(marca, "centro", MARCA_Y)]), None))
    for t in a.texto:
        tempos, frase, *dest = t.split("|")
        de, ate = (float(x) for x in tempos.split("-"))
        bloco = textos.texto_grande(frase, dest[0] if dest else "")
        camadas.append((textos.tela_cheia(W, H, [(bloco, "centro", TEXTO_CENTRO_Y - bloco.height // 2)]), (de, ate)))

    entradas, filtros = [], []
    for i, (img, _) in enumerate(camadas):
        caminho = tmp / f"camada{i}.png"
        img.save(caminho)
        entradas += ["-i", str(caminho)]

    rec = min(1920, a.recorte)
    jogo_h = round(1080 * 1080 / rec / 2) * 2 if rec < 1920 else 608
    jogo_y = JOGO_Y + (JOGO_H - jogo_h) // 2
    filtros.append(
        "[0:v]split=2[a][b];"
        "[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=8:2,"
        "scale=1080:1920,eq=brightness=-0.22:saturation=1.25[fundo];"
        f"[b]crop={rec}:1080:{(1920 - rec) // 2}:0,scale=1080:{jogo_h}:flags=lanczos[jogo];"
        f"[fundo][jogo]overlay=0:{jogo_y}[v0]"
    )
    atual = "v0"
    for i, (_, janela) in enumerate(camadas):
        prox = f"v{i + 1}"
        quando = f":enable='between(t,{janela[0]},{janela[1]})'" if janela else ""
        filtros.append(f"[{atual}][{i + 1}:v]overlay=0:0{quando}[{prox}]")
        atual = prox

    cmd = [
        "ffmpeg", "-y", "-v", "error", "-ss", str(a.inicio), "-to", str(a.fim), "-i", a.video, *entradas,
        "-filter_complex", ";".join(filtros), "-map", f"[{atual}]", "-map", "0:a",
        "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.15,afade=t=out:st={dur - 0.4:.2f}:d=0.4",
        "-r", "60", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.saida,
    ]
    Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(cmd, check=True)
    print("Short salvo em", a.saida)


if __name__ == "__main__":
    main()
