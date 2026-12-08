"""Camadas de texto e marca (PNG transparentes) usadas nos Shorts e no vídeo longo."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[2]
VERMELHO = (224, 22, 27)
ROSA = (255, 61, 154)       # destaque da identidade Muhlipe nos Shorts
FONTES = [
    "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf",
    "C:/Windows/Fonts/impact.ttf",
    "/System/Library/Fonts/Supplemental/Impact.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
AVATAR = RAIZ / "identidade-visual" / "foto-perfil-personagem.png"


def fonte(tamanho):
    for caminho in FONTES:
        if Path(caminho).exists():
            return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def _quebrar(texto, f, largura, d):
    linhas, atual = [], []
    for p in texto.split():
        teste = " ".join(atual + [p])
        if atual and d.textlength(teste, font=f) > largura:
            linhas.append(atual)
            atual = [p]
        else:
            atual.append(p)
    if atual:
        linhas.append(atual)
    return linhas


def texto_grande(texto, destaque="", largura=960, tam_max=110, max_linhas=3, cor_destaque=VERMELHO):
    """Bloco de texto branco com contorno preto; palavras em `destaque` ficam na `cor_destaque`."""
    d = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    palavras_dest = {p.strip(".,!?…").upper() for p in destaque.split()}
    texto = texto.upper()
    for tam in range(tam_max, 30, -4):
        f = fonte(tam)
        linhas = _quebrar(texto, f, largura, d)
        if len(linhas) <= max_linhas:
            break
    alt_linha = int(tam * 1.12)
    contorno = max(6, tam // 9)
    img = Image.new("RGBA", (largura + 2 * contorno + 20, alt_linha * len(linhas) + 2 * contorno + 20), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    y = contorno + 10
    for linha in linhas:
        w = dr.textlength(" ".join(linha), font=f)
        x = (img.width - w) / 2
        for p in linha:
            cor = cor_destaque if p.strip(".,!?…") in palavras_dest else (255, 255, 255)
            dr.text((x, y), p, font=f, fill=cor, stroke_width=contorno, stroke_fill=(0, 0, 0))
            x += dr.textlength(p + " ", font=f)
        y += alt_linha
    return img.crop(img.getbbox())


def avatar_redondo(tamanho, cor_aro=(255, 255, 255)):
    av = Image.open(AVATAR).convert("RGBA").resize((tamanho, tamanho), Image.LANCZOS)
    mascara = Image.new("L", (tamanho, tamanho), 0)
    ImageDraw.Draw(mascara).ellipse((0, 0, tamanho - 1, tamanho - 1), fill=255)
    out = Image.new("RGBA", (tamanho + 12, tamanho + 12), (0, 0, 0, 0))
    ImageDraw.Draw(out).ellipse((0, 0, tamanho + 11, tamanho + 11), fill=tuple(cor_aro) + (255,))
    out.paste(av, (6, 6), mascara)
    return out


def marca(arroba="@muhlipe", tamanho_avatar=120, tam_texto=54, cor_aro=(255, 255, 255)):
    """Avatar do personagem + @ do canal, lado a lado."""
    av = avatar_redondo(tamanho_avatar, cor_aro)
    f = fonte(tam_texto)
    d = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    w = int(d.textlength(arroba, font=f)) + 20
    img = Image.new("RGBA", (av.width + 24 + w, max(av.height, tam_texto + 20)), (0, 0, 0, 0))
    img.alpha_composite(av, (0, (img.height - av.height) // 2))
    ImageDraw.Draw(img).text((av.width + 24, img.height / 2), arroba, font=f, fill=(255, 255, 255),
                             stroke_width=6, stroke_fill=(0, 0, 0), anchor="lm")
    return img


def texto_caixa(texto, cor_caixa=ROSA, largura=940, tam_max=84, max_linhas=2):
    """Texto branco dentro de uma faixa colorida (bom para contexto e resultado)."""
    d = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    texto = texto.upper()
    for tam in range(tam_max, 30, -4):
        f = fonte(tam)
        linhas = _quebrar(texto, f, largura - 80, d)
        if len(linhas) <= max_linhas:
            break
    alt_linha = int(tam * 1.12)
    larg = int(max(d.textlength(" ".join(l), font=f) for l in linhas)) + 80
    alt = alt_linha * len(linhas) + 50
    img = Image.new("RGBA", (larg + 16, alt + 16), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    dr.rounded_rectangle((8, 14, larg + 8, alt + 14), radius=22, fill=(0, 0, 0, 255))      # sombra
    dr.rounded_rectangle((2, 2, larg + 2, alt + 2), radius=22, fill=tuple(cor_caixa) + (255,), outline=(0, 0, 0, 255), width=6)
    y = 2 + 25
    for l in linhas:
        t = " ".join(l)
        dr.text((2 + (larg - dr.textlength(t, font=f)) / 2, y), t, font=f, fill=(255, 255, 255))
        y += alt_linha
    return img


def tela_cheia(w, h, partes):
    """Compõe uma camada w x h com [(imagem, (x, y) ou 'centro-x', y)]."""
    camada = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for img, x, y in partes:
        if x == "centro":
            x = (w - img.width) // 2
        camada.alpha_composite(img, (int(x), int(y)))
    return camada


def faixa_capitulo(titulo, subtitulo, largura=1920, altura=1080):
    """Tarja de capítulo no canto inferior esquerdo (vídeo longo)."""
    f1, f2 = fonte(64), fonte(38)
    d = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    w = int(max(d.textlength(titulo.upper(), font=f1), d.textlength(subtitulo.upper(), font=f2))) + 90
    tarja = Image.new("RGBA", (w, 170), (0, 0, 0, 0))
    dr = ImageDraw.Draw(tarja)
    dr.rectangle((0, 0, 14, 170), fill=VERMELHO + (255,))
    dr.rectangle((14, 0, w, 170), fill=(10, 10, 12, 215))
    dr.text((44, 22), titulo.upper(), font=f1, fill=(255, 255, 255))
    dr.text((46, 104), subtitulo.upper(), font=f2, fill=VERMELHO + (255,))
    return tela_cheia(largura, altura, [(tarja, 70, altura - 170 - 150)])
