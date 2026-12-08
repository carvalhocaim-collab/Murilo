#!/usr/bin/env python3
"""Recorta o desenho oficial do personagem (fundo branco) e deixa pronto para a capa e a foto de perfil.

    python3 ferramentas/personagem/recortar.py identidade-visual/personagem-desenho.png \
        identidade-visual/personagem-recorte.png

O que ele faz:
  1. tira o fundo branco que encosta nas bordas da imagem (o branco dos olhos fica);
  2. põe um contorno branco grosso em volta, estilo adesivo (aparece bem no fundo escuro);
  3. (opcional, --esmaecer-de) esmaece a parte de baixo. A capa já faz isso sozinha, então o padrão é não esmaecer.
Precisa só de Pillow e numpy.
"""
import argparse

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def recortar(img, limite=228, aro=16, esmaecer_de=1.0):
    rgb = img.convert("RGB")
    w, h = rgb.size
    a = np.asarray(rgb).astype(np.int16)
    quase_branco = (a.min(axis=2) >= limite).astype(np.uint8) * 255

    # moldura branca de 1 px para o balde de tinta alcançar todo o fundo que toca as bordas
    mascara = Image.new("L", (w + 2, h + 2), 255)
    mascara.paste(Image.fromarray(quase_branco), (1, 1))
    ImageDraw.floodfill(mascara, (0, 0), 128, thresh=0)
    fundo = np.asarray(mascara)[1:-1, 1:-1] == 128

    personagem = Image.fromarray(np.where(fundo, 0, 255).astype(np.uint8))
    personagem = personagem.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))

    # contorno branco: engorda a silhueta e suaviza a borda
    gordo = personagem.filter(ImageFilter.GaussianBlur(aro / 2))
    gordo = gordo.point(lambda v: 255 if v > 14 else 0).filter(ImageFilter.GaussianBlur(1.6))

    saida = Image.new("RGBA", (w, h), (255, 255, 255, 0))
    saida.putalpha(gordo)
    corpo = rgb.convert("RGBA")
    corpo.putalpha(personagem)
    saida.alpha_composite(corpo)

    if esmaecer_de >= 1:
        return saida
    y0 = int(h * esmaecer_de)
    rampa = np.ones(h, dtype=np.float32)
    rampa[y0:] = np.linspace(1, 0, h - y0) ** 1.4
    alfa = np.asarray(saida.getchannel("A")).astype(np.float32) * rampa[:, None]
    saida.putalpha(Image.fromarray(alfa.clip(0, 255).astype(np.uint8)))
    return saida


def main():
    p = argparse.ArgumentParser()
    p.add_argument("entrada")
    p.add_argument("saida")
    p.add_argument("--limite", type=int, default=228, help="quão claro um pixel precisa ser para contar como fundo (0-255)")
    p.add_argument("--aro", type=int, default=16, help="grossura do contorno branco, em pixels do desenho")
    p.add_argument("--esmaecer-de", type=float, default=1.0, help="a partir de que altura (0-1) esmaecer a parte de baixo (1 = não esmaecer)")
    a = p.parse_args()
    recortar(Image.open(a.entrada), a.limite, a.aro, a.esmaecer_de).save(a.saida)
    print("salvo:", a.saida)


if __name__ == "__main__":
    main()
