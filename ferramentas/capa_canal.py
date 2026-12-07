#!/usr/bin/env python3
"""Gera a capa (banner) do canal no YouTube e a foto de perfil.

Exemplo:
    python3 ferramentas/capa_canal.py --nome MUHLIPE \
        --slogan "TERROR & TIRO NO PS5" --selo "LIVES TODA SEMANA" --pasta saida

Gera na pasta:
    capa-youtube.png   2048x1152 (tamanho recomendado pelo YouTube)
    foto-perfil.png    800x800   (YouTube, TikTok e Instagram)
    previa-capa.png    como a capa aparece no celular, no computador e na TV

Precisa de Pillow e numpy (pip install pillow numpy).
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H = 2048, 1152
# Área que aparece em TODOS os aparelhos (celular incluso): 1235x338 no centro.
SAFE_W, SAFE_H = 1235, 338
SAFE = ((W - SAFE_W) // 2, (H - SAFE_H) // 2, (W + SAFE_W) // 2, (H + SAFE_H) // 2)

FONTES_PESADAS = [
    "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf",
    "C:/Windows/Fonts/impact.ttf",
    "/System/Library/Fonts/Supplemental/Impact.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
]
FONTES_MEDIAS = [
    "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
]


def achar(lista):
    for caminho in lista:
        if Path(caminho).exists():
            return caminho
    sys.exit("Nenhuma fonte encontrada; edite as listas FONTES_* no começo do arquivo.")


def hex_rgb(cor):
    cor = cor.lstrip("#")
    return tuple(int(cor[i:i + 2], 16) for i in (0, 2, 4))


# ---------- fundo ----------

def neblina(w, h, rng):
    """Ruído suave em várias escalas: parece fumaça/neblina."""
    acc = np.zeros((h, w))
    for grade, peso in [(6, 0.45), (14, 0.3), (36, 0.17), (90, 0.08)]:
        gh = max(2, round(grade * h / w))
        pequeno = (rng.random((gh, grade)) * 255).astype(np.uint8)
        grande = Image.fromarray(pequeno).resize((w, h), Image.BICUBIC)
        acc += np.asarray(grande, dtype=float) / 255 * peso
    acc = (acc - acc.min()) / (acc.max() - acc.min())
    return acc


def fundo(w, h, cor, rng, centro_y=0.5, sigma_y=0.22):
    base = np.array([7, 7, 9], dtype=float)
    destaque = np.array(cor, dtype=float)
    fog = neblina(w, h, rng) ** 2.2

    ys = np.linspace(0, 1, h)[:, None]
    xs = np.linspace(0, 1, w)[None, :]
    faixa = np.exp(-((ys - centro_y) ** 2) / (2 * sigma_y ** 2))  # brilho no meio
    lateral = 0.55 + 0.45 * np.exp(-((xs - 0.5) ** 2) / (2 * 0.35 ** 2))
    vinheta = np.clip(1.15 - 0.9 * np.sqrt((xs - 0.5) ** 2 * 1.2 + (ys - 0.5) ** 2 * 1.6), 0, 1)

    luz = (fog * 0.55 + faixa * 0.22) * lateral * vinheta
    img = base + luz[..., None] * destaque[None, None, :] * 0.75
    img += (fog * 0.04 * vinheta)[..., None] * 255  # um pouco de neblina cinza
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


def acabamento(img, rng, scan=True):
    """Granulado de filme + linhas de tela antiga, bem sutis."""
    arr = np.asarray(img, dtype=float)
    arr += rng.normal(0, 7, arr.shape[:2])[..., None]
    if scan:
        arr[::4] *= 0.93
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


# ---------- elementos ----------

def mira(tamanho, centro, raios, cor, alpha, ticks=True, linhas=None):
    """Retícula de mira (anéis + marcações) numa camada transparente com brilho."""
    camada = Image.new("RGBA", tamanho, (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    cx, cy = centro
    rgba = cor + (alpha,)
    for r, larg in raios:
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=rgba, width=larg)
    if ticks:
        r = raios[0][0]
        for ang in range(0, 360, 10):
            t = np.deg2rad(ang)
            comp = 26 if ang % 90 == 0 else 12
            x0, y0 = cx + np.cos(t) * (r - comp), cy + np.sin(t) * (r - comp)
            x1, y1 = cx + np.cos(t) * r, cy + np.sin(t) * r
            d.line((x0, y0, x1, y1), fill=rgba, width=3)
    for seg in linhas or []:
        d.line(seg, fill=rgba, width=3)
    brilho = camada.filter(ImageFilter.GaussianBlur(10))
    return Image.alpha_composite(brilho, camada)


def texto_espacado(texto, fonte, espaco, cor):
    """Desenha texto com espaçamento entre letras numa camada recortada."""
    medidor = ImageDraw.Draw(Image.new("L", (1, 1)))
    larguras = [medidor.textlength(c, font=fonte) for c in texto]
    total = int(sum(larguras) + espaco * (len(texto) - 1)) + 4
    asc, desc = fonte.getmetrics()
    camada = Image.new("RGBA", (total, asc + desc), (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    x = 0
    for c, lw in zip(texto, larguras):
        d.text((x, 0), c, font=fonte, fill=cor)
        x += lw + espaco
    return camada.crop(camada.getbbox())


def titulo_glitch(texto, fonte, espaco, cor_destaque, rng):
    """Nome em branco com brilho colorido, deslocamento RGB e 2 fatias 'glitch'."""
    branco = texto_espacado(texto, fonte, espaco, (255, 255, 255, 255))
    pad = 80
    w, h = branco.width + pad * 2, branco.height + pad * 2
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))

    mascara = branco.split()[3]
    def colorida(rgb, a):
        c = Image.new("RGBA", branco.size, rgb + (0,))
        c.putalpha(mascara.point(lambda v: int(v * a)))
        return c

    brilho = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    brilho.alpha_composite(colorida(cor_destaque, 1.0), (pad, pad))
    out = Image.alpha_composite(out, brilho.filter(ImageFilter.GaussianBlur(28)))
    out = Image.alpha_composite(out, brilho.filter(ImageFilter.GaussianBlur(8)))
    out.alpha_composite(colorida(cor_destaque, 0.85), (pad - 7, pad))
    out.alpha_composite(colorida((40, 230, 255), 0.45), (pad + 7, pad))
    out.alpha_composite(branco, (pad, pad))

    # uma fatia deslocada (efeito "sinal com defeito"), sutil
    for _ in range(1):
        y0 = pad + int(rng.uniform(0.6, 0.72) * branco.height)
        fatia_h = max(3, int(0.06 * branco.height))
        fatia = out.crop((0, y0, w, y0 + fatia_h))
        desloc = int(rng.choice([-1, 1]) * max(6, 0.04 * branco.height))
        out.paste(Image.new("RGBA", (w, fatia_h), (0, 0, 0, 0)), (0, y0))
        if desloc >= 0:
            out.alpha_composite(fatia.crop((0, 0, w - desloc, fatia_h)), (desloc, y0))
        else:
            out.alpha_composite(fatia.crop((-desloc, 0, w, fatia_h)), (0, y0))
    return out, pad


# ---------- peças finais ----------

def gerar_capa(nome, slogan, selo, cor, rng):
    img = fundo(W, H, cor, rng).convert("RGBA")
    cx, cy = W // 2, H // 2

    # linhas de "HUD" na faixa central (aparece no computador, fora da área do celular)
    linhas = []
    for lado in (-1, 1):
        x_ini = cx + lado * (SAFE_W // 2 + 40)
        x_fim = cx + lado * (W // 2 - 60)
        linhas.append((x_ini, cy, x_fim, cy))
        for x in range(min(x_ini, x_fim), max(x_ini, x_fim), 48):
            comp = 18 if (x // 48) % 4 == 0 else 8
            linhas.append((x, cy - comp, x, cy + comp))
    img = Image.alpha_composite(img, mira((W, H), (cx, cy), [(560, 3), (600, 2)], cor, 70, linhas=linhas))
    img = Image.alpha_composite(img, mira((W, H), (cx, cy), [(250, 2)], cor, 40, ticks=False))

    media = achar(FONTES_MEDIAS)
    f_slogan = ImageFont.truetype(media, 42)
    f_selo = ImageFont.truetype(media, 28)
    img_slogan = texto_espacado(slogan, f_slogan, 12, cor + (255,)) if slogan else None
    img_selo = texto_espacado(selo, f_selo, 7, (235, 235, 235, 255)) if selo else None
    gap = 24
    extras = []
    if img_slogan:
        extras.append(img_slogan.height)
    if img_selo:
        extras.append(img_selo.height + 22)

    # nome: o maior que couber, com tudo dentro de ~82% da altura da área segura
    fonte_path = achar(FONTES_PESADAS)
    for tamanho in range(240, 60, -4):
        fonte = ImageFont.truetype(fonte_path, tamanho)
        teste = texto_espacado(nome, fonte, tamanho * 0.06, (255, 255, 255, 255))
        total = teste.height + sum(extras) + gap * len(extras)
        if teste.width <= SAFE_W * 0.84 and total <= SAFE_H * 0.82:
            break
    titulo, pad = titulo_glitch(nome, fonte, tamanho * 0.06, cor, rng)
    altura_nome = titulo.height - 2 * pad
    total = altura_nome + sum(extras) + gap * len(extras)
    y = cy - total // 2

    if img_selo:
        # selo: bolinha "ao vivo" + texto
        larg = img_selo.width + 70
        caixa = Image.new("RGBA", (larg, img_selo.height + 22), (0, 0, 0, 0))
        dc = ImageDraw.Draw(caixa)
        dc.rounded_rectangle((0, 0, larg - 1, caixa.height - 1), radius=caixa.height // 2,
                             fill=(10, 10, 12, 190), outline=cor + (255,), width=2)
        r = 8
        dc.ellipse((24 - r, caixa.height // 2 - r, 24 + r, caixa.height // 2 + r), fill=cor + (255,))
        caixa.alpha_composite(img_selo, (46, 11))
        img.alpha_composite(caixa, (cx - larg // 2, y))
        y += caixa.height + gap

    img.alpha_composite(titulo, (cx - titulo.width // 2, y - pad))
    y += altura_nome + gap

    if img_slogan:
        x0 = cx - img_slogan.width // 2
        d = ImageDraw.Draw(img)
        meio = y + img_slogan.height // 2
        d.line((x0 - 120, meio, x0 - 30, meio), fill=cor + (255,), width=3)
        d.line((x0 + img_slogan.width + 30, meio, x0 + img_slogan.width + 120, meio), fill=cor + (255,), width=3)
        img.alpha_composite(img_slogan, (x0, y))

    return acabamento(img.convert("RGB"), rng)


def gerar_perfil(nome, cor, rng):
    S = 800
    img = fundo(S, S, cor, rng, centro_y=0.5, sigma_y=0.3).convert("RGBA")
    img = Image.alpha_composite(img, mira((S, S), (S // 2, S // 2), [(300, 4), (330, 2)], cor, 150))
    letra = nome.strip()[0].upper()
    fonte = ImageFont.truetype(achar(FONTES_PESADAS), 430)
    titulo, pad = titulo_glitch(letra, fonte, 0, cor, rng)
    bbox = titulo.getbbox()
    titulo = titulo.crop(bbox)
    img.alpha_composite(titulo, ((S - titulo.width) // 2, (S - titulo.height) // 2))
    return acabamento(img.convert("RGB"), rng, scan=False)


def gerar_previa(capa, perfil):
    """Mostra o que aparece em cada aparelho (só para conferir)."""
    fundo_prev = Image.new("RGB", (1400, 1180), (24, 24, 28))
    d = ImageDraw.Draw(fundo_prev)
    f = ImageFont.truetype(achar(FONTES_MEDIAS), 26)

    tv = capa.resize((640, 360))
    fundo_prev.paste(tv, (40, 60))
    d.text((40, 20), "TV (capa inteira)", font=f, fill="white")

    desktop = capa.crop((0, (H - 338) // 2, W, (H + 338) // 2)).resize((1320, 218))
    fundo_prev.paste(desktop, (40, 480))
    d.text((40, 440), "Computador (faixa central)", font=f, fill="white")

    celular = capa.crop(SAFE).resize((640, 175))
    fundo_prev.paste(celular, (40, 780))
    d.text((40, 740), "Celular (área segura)", font=f, fill="white")

    mascara = Image.new("L", (300, 300), 0)
    ImageDraw.Draw(mascara).ellipse((0, 0, 299, 299), fill=255)
    fundo_prev.paste(perfil.resize((300, 300)), (760, 60), mascara)
    pequeno = perfil.resize((64, 64))
    m2 = Image.new("L", (64, 64), 0)
    ImageDraw.Draw(m2).ellipse((0, 0, 63, 63), fill=255)
    fundo_prev.paste(pequeno, (1100, 160), m2)
    d.text((760, 20), "Foto de perfil (grande e pequena)", font=f, fill="white")
    return fundo_prev


def main():
    p = argparse.ArgumentParser(description="Gera capa do YouTube e foto de perfil do canal.")
    p.add_argument("--nome", required=True)
    p.add_argument("--slogan", default="TERROR & TIRO NO PS5")
    p.add_argument("--selo", default="LIVES TODA SEMANA", help="ex.: 'LIVE TODA SEXTA • 20H' (vazio = sem selo)")
    p.add_argument("--cor", default="#E0161B", help="cor de destaque (padrão: vermelho-sangue)")
    p.add_argument("--semente", type=int, default=7, help="mude para gerar uma neblina diferente")
    p.add_argument("--pasta", default="saida")
    a = p.parse_args()

    pasta = Path(a.pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    cor = hex_rgb(a.cor)
    nome = a.nome.upper()

    capa = gerar_capa(nome, a.slogan.upper(), a.selo.upper(), cor, np.random.default_rng(a.semente))
    perfil = gerar_perfil(nome, cor, np.random.default_rng(a.semente + 1))
    capa.save(pasta / "capa-youtube.png", optimize=True)
    perfil.save(pasta / "foto-perfil.png", optimize=True)
    gerar_previa(capa, perfil).save(pasta / "previa-capa.png")
    tamanho_mb = (pasta / "capa-youtube.png").stat().st_size / 1e6
    print(f"Pronto! Arquivos em {pasta}/ (capa: {tamanho_mb:.1f} MB; o YouTube aceita até 6 MB)")


if __name__ == "__main__":
    main()
