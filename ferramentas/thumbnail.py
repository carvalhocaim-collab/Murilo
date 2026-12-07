#!/usr/bin/env python3
"""Monta uma thumbnail de YouTube (1280x720) a partir de um print do jogo.

Exemplo:
    python3 ferramentas/thumbnail.py print.jpg \
        --texto "EU NÃO ESTAVA PRONTO" --destaque "PRONTO" \
        --selo "PARTE 2" --lado esquerda --saida thumb.png

Só precisa do Pillow (pip install pillow).
"""
import argparse
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

LARGURA, ALTURA = 1280, 720

# Fontes "pesadas" procuradas em ordem (Linux, Windows, macOS).
FONTES = [
    "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf",
    "/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf",
    "C:/Windows/Fonts/impact.ttf",
    "/System/Library/Fonts/Supplemental/Impact.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
]


def achar_fonte(caminho_escolhido):
    candidatos = [caminho_escolhido] if caminho_escolhido else FONTES
    for caminho in candidatos:
        if caminho and Path(caminho).exists():
            return caminho
    sys.exit("Nenhuma fonte encontrada. Passe uma com --fonte caminho/da/fonte.ttf")


def preencher(img):
    """Redimensiona e corta a imagem para cobrir 1280x720 sem distorcer."""
    escala = max(LARGURA / img.width, ALTURA / img.height)
    nova = img.resize((round(img.width * escala), round(img.height * escala)), Image.LANCZOS)
    x = (nova.width - LARGURA) // 2
    y = (nova.height - ALTURA) // 2
    return nova.crop((x, y, x + LARGURA, y + ALTURA))


def sombra_lateral(lado):
    """Degradê escuro do lado do texto, para as letras saltarem da imagem."""
    mascara = Image.new("L", (LARGURA, ALTURA), 0)
    px = mascara.load()
    for x in range(LARGURA):
        for y in range(ALTURA):
            if lado == "esquerda":
                t = 1 - x / (LARGURA * 0.7)
            elif lado == "direita":
                t = (x - LARGURA * 0.3) / (LARGURA * 0.7)
            else:  # baixo
                t = (y - ALTURA * 0.35) / (ALTURA * 0.65)
            px[x, y] = int(215 * max(0.0, min(1.0, t)))
    return mascara


def quebrar_linhas(palavras, fonte, largura_max, desenho):
    linhas, atual = [], []
    for palavra in palavras:
        teste = " ".join(atual + [palavra])
        if atual and desenho.textlength(teste, font=fonte) > largura_max:
            linhas.append(atual)
            atual = [palavra]
        else:
            atual.append(palavra)
    if atual:
        linhas.append(atual)
    return linhas


def main():
    p = argparse.ArgumentParser(description="Gera thumbnail 1280x720 a partir de um print do jogo.")
    p.add_argument("imagem", help="print/frame do jogo (jpg ou png)")
    p.add_argument("--texto", required=True, help="2 a 5 palavras, ex.: 'EU NÃO ESTAVA PRONTO'")
    p.add_argument("--destaque", default="", help="palavra(s) do texto pintadas na cor de destaque")
    p.add_argument("--cor", default="#E0161B", help="cor de destaque (padrão: vermelho-sangue)")
    p.add_argument("--selo", default="", help="selo pequeno no canto, ex.: 'PARTE 2' ou 'AO VIVO'")
    p.add_argument("--lado", choices=["esquerda", "direita", "baixo"], default="esquerda")
    p.add_argument("--fonte", default="", help="caminho de uma fonte .ttf/.otf (opcional)")
    p.add_argument("--saida", default="thumbnail.png")
    a = p.parse_args()

    fonte_path = achar_fonte(a.fonte)

    base = preencher(Image.open(a.imagem).convert("RGB"))
    base = ImageEnhance.Contrast(base).enhance(1.15)
    base = ImageEnhance.Color(base).enhance(1.2)
    escuro = Image.new("RGB", base.size, (0, 0, 0))
    base = Image.composite(escuro, base, sombra_lateral(a.lado))

    desenho = ImageDraw.Draw(base)
    palavras = a.texto.upper().split()
    destaque = set(a.destaque.upper().split())
    largura_max = LARGURA * (0.9 if a.lado == "baixo" else 0.55)

    # Maior fonte que cabe em até 3 linhas.
    for tamanho in range(190, 40, -6):
        fonte = ImageFont.truetype(fonte_path, tamanho)
        linhas = quebrar_linhas(palavras, fonte, largura_max, desenho)
        altura_linha = int(tamanho * 1.05)
        limite = ALTURA * (0.42 if a.lado == "baixo" else 0.75)
        if len(linhas) <= 3 and altura_linha * len(linhas) <= limite:
            break

    contorno = max(4, tamanho // 14)
    altura_total = altura_linha * len(linhas)
    margem = 60
    y = ALTURA - altura_total - margem if a.lado == "baixo" else (ALTURA - altura_total) // 2

    for linha in linhas:
        texto_linha = " ".join(linha)
        w = desenho.textlength(texto_linha, font=fonte)
        if a.lado == "esquerda":
            x = margem
        elif a.lado == "direita":
            x = LARGURA - margem - w
        else:
            x = (LARGURA - w) / 2
        for palavra in linha:
            cor = a.cor if palavra.strip(".,!?…") in destaque else "#FFFFFF"
            desenho.text((x, y), palavra, font=fonte, fill=cor,
                         stroke_width=contorno, stroke_fill="#000000")
            x += desenho.textlength(palavra + " ", font=fonte)
        y += altura_linha

    if a.selo:
        fonte_selo = ImageFont.truetype(fonte_path, 46)
        texto_selo = a.selo.upper()
        sw = desenho.textlength(texto_selo, font=fonte_selo)
        caixa_w, caixa_h = int(sw + 44), 70
        sx = 40 if a.lado != "esquerda" else LARGURA - caixa_w - 40
        sy = 36
        desenho.rounded_rectangle((sx, sy, sx + caixa_w, sy + caixa_h), radius=12, fill=a.cor)
        desenho.text((sx + 22, sy + caixa_h / 2), texto_selo, font=fonte_selo,
                     fill="#FFFFFF", anchor="lm")

    base = base.filter(ImageFilter.UnsharpMask(radius=2, percent=60))
    base.save(a.saida, quality=95)
    print(f"Thumbnail salva em {a.saida}")


if __name__ == "__main__":
    main()
