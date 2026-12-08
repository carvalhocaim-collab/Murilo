#!/usr/bin/env python3
"""Monta o vídeo longo (1920x1080) a partir de um roteiro JSON.

    python3 ferramentas/video/longo.py gravacao.mp4 projetos/<pasta>/roteiro.json --saida saida/video.mp4

Tipos de parte no roteiro:
  {"tipo": "trecho", "de": 87, "ate": 90,
   "capitulo": {"titulo": "...", "subtitulo": "..."},          (opcional: tarja nos 5 primeiros segundos)
   "texto": {"de": 0, "ate": 4, "frase": "...", "destaque": "..."},  (opcional: texto no topo)
   "fim": {"frase": "...", "sub": "..."}}                       (opcional: fundo desfocado + mensagem final)
  {"tipo": "imagem", "arquivo": "identidade-visual/capa-youtube-personagem.png", "duracao": 3}
  {"tipo": "cartela", "titulo": "PARTIDA 2", "subtitulo": "RANQUEADA", "duracao": 3}

Cada parte é renderizada separadamente com os mesmos parâmetros, depois tudo é
juntado sem recodificar e o áudio é normalizado para o padrão do YouTube (-14 LUFS).

Para mexer só em algumas partes sem renderizar tudo de novo:
    --pasta saida/partes            (guarda as partes; as que já existem são reaproveitadas)
    --pasta saida/partes --refazer 1,11   (renderiza de novo só as partes 1 e 11)
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import textos  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
W, H, FPS = 1920, 1080, "60000/1001"
VIDEO_ARGS = ["-r", FPS, "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-maxrate", "10M",
              "-bufsize", "20M", "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", "120"]
AUDIO_ARGS = ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]


def rodar(cmd):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *cmd], check=True)


def cartela_img(titulo, subtitulo):
    img = Image.new("RGB", (W, H), (11, 9, 11))
    fundo = Image.radial_gradient("L").resize((W * 2, H * 2)).crop((W // 2, H // 2, W // 2 + W, H // 2 + H))
    vermelho = Image.new("RGB", (W, H), (110, 12, 20))
    img = Image.composite(img, vermelho, fundo)
    t = textos.texto_grande(titulo, titulo.split()[-1], largura=1500, tam_max=170, max_linhas=2)
    s = textos.texto_grande(subtitulo, "", largura=1500, tam_max=70, max_linhas=1)
    img = img.convert("RGBA")
    av = textos.avatar_redondo(150)
    total = av.height + 30 + t.height + 30 + s.height
    y = (H - total) // 2
    img.alpha_composite(av, ((W - av.width) // 2, y))
    img.alpha_composite(t, ((W - t.width) // 2, y + av.height + 30))
    img.alpha_composite(s, ((W - s.width) // 2, y + av.height + 30 + t.height + 30))
    return img.convert("RGB")


def parte_imagem(img_path, duracao, saida):
    frames = int(duracao * 60)
    rodar(["-loop", "1", "-t", str(duracao), "-i", str(img_path),
           "-f", "lavfi", "-t", str(duracao), "-i", "anullsrc=r=48000:cl=stereo",
           "-filter_complex",
           f"[0:v]scale={W * 2}:{H * 2},zoompan=z='min(zoom+0.0004,1.08)':d={frames}:s={W}x{H}:fps={FPS},"
           f"fade=t=in:d=0.3,fade=t=out:st={duracao - 0.3}:d=0.3,format=yuv420p[v]",
           "-map", "[v]", "-map", "1:a", *VIDEO_ARGS, *AUDIO_ARGS, "-shortest", str(saida)])


def parte_trecho(video, p, tmp, i, saida):
    dur = p["ate"] - p["de"]
    entradas, filtros, atual = [], [], "base"
    if p.get("fim"):
        filtros.append("[0:v]scale=480:270,boxblur=10:2,scale=1920:1080,eq=brightness=-0.3[base]")
    else:
        filtros.append("[0:v]null[base]")
    camadas = []
    if p.get("capitulo"):
        camadas.append((textos.faixa_capitulo(p["capitulo"]["titulo"], p["capitulo"]["subtitulo"]), (0.3, min(dur, 5.5))))
    if p.get("texto"):
        t = p["texto"]
        bloco = textos.texto_grande(t["frase"], t.get("destaque", ""), largura=1500, tam_max=96, max_linhas=2)
        camadas.append((textos.tela_cheia(W, H, [(bloco, "centro", 70)]), (t["de"], t["ate"])))
    if p.get("fim"):
        f = p["fim"]
        b1 = textos.texto_grande(f["frase"], f.get("destaque", ""), largura=1600, tam_max=120, max_linhas=1)
        b2 = textos.texto_grande(f.get("sub", ""), "", largura=1400, tam_max=64, max_linhas=1) if f.get("sub") else None
        av = textos.avatar_redondo(220)
        partes = [(av, "centro", 120), (b1, "centro", 380)]
        if b2:
            partes.append((b2, "centro", 380 + b1.height + 30))
        camadas.append((textos.tela_cheia(W, H, partes), None))
    for j, (img, janela) in enumerate(camadas):
        caminho = tmp / f"p{i}_c{j}.png"
        img.save(caminho)
        entradas += ["-i", str(caminho)]
        prox = f"v{j}"
        quando = f":enable='between(t,{janela[0]},{janela[1]})'" if janela else ""
        filtros.append(f"[{atual}][{j + 1}:v]overlay=0:0{quando}[{prox}]")
        atual = prox
    filtros.append(f"[{atual}]format=yuv420p[vout]")
    af = f"afade=t=in:d=0.05,afade=t=out:st={max(0, dur - 0.05):.3f}:d=0.05"
    if p.get("fim"):
        af += f",volume=0.6,afade=t=out:st={max(0, dur - 2):.3f}:d=2"
    rodar(["-ss", str(p["de"]), "-to", str(p["ate"]), "-i", str(video), *entradas,
           "-filter_complex", ";".join(filtros), "-map", "[vout]", "-map", "0:a", "-af", af,
           *VIDEO_ARGS, *AUDIO_ARGS, str(saida)])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("roteiro")
    ap.add_argument("--saida", required=True)
    ap.add_argument("--so-partes", default="", help="ex.: 0,1,2 (para testar algumas partes)")
    ap.add_argument("--pasta", default="", help="pasta das partes; as que já estiverem lá são reaproveitadas")
    ap.add_argument("--refazer", default="", help="ex.: 1,11 (partes para renderizar de novo mesmo se já existirem)")
    a = ap.parse_args()

    roteiro = json.load(open(a.roteiro, encoding="utf-8"))
    tmp = Path(a.pasta).resolve() if a.pasta else Path(tempfile.mkdtemp(prefix="longo_"))
    tmp.mkdir(parents=True, exist_ok=True)
    escolhidas = {int(x) for x in a.so_partes.split(",") if x}
    refazer = {int(x) for x in a.refazer.split(",") if x}
    arquivos = []
    for i, p in enumerate(roteiro["partes"]):
        if escolhidas and i not in escolhidas:
            continue
        saida = tmp / f"parte{i:03d}.mp4"
        arquivos.append(saida)
        if a.pasta and saida.exists() and i not in refazer:
            print(f"parte {i + 1}/{len(roteiro['partes'])} reaproveitada", flush=True)
            continue
        if p["tipo"] == "trecho":
            parte_trecho(a.video, p, tmp, i, saida)
        elif p["tipo"] == "imagem":
            parte_imagem(RAIZ / p["arquivo"], p["duracao"], saida)
        elif p["tipo"] == "cartela":
            img = tmp / f"cartela{i}.png"
            cartela_img(p["titulo"], p["subtitulo"]).save(img)
            parte_imagem(img, p["duracao"], saida)
        print(f"parte {i + 1}/{len(roteiro['partes'])} pronta", flush=True)

    lista = tmp / "lista.txt"
    lista.write_text("".join(f"file '{f}'\n" for f in arquivos))
    juntado = tmp / "juntado.mp4"
    rodar(["-f", "concat", "-safe", "0", "-i", str(lista), "-c", "copy", str(juntado)])
    Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
    rodar(["-i", str(juntado), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
           *AUDIO_ARGS, "-movflags", "+faststart", a.saida])
    print("Vídeo salvo em", a.saida)


if __name__ == "__main__":
    main()
