"""Funções comuns: achar uma expressão pelo nome e transformá-la em "adesivo".

- PNG com transparência -> contorno creme + sombra suave (recorte de figurinha).
- Imagem com fundo (recortes da folha) -> cartão arredondado com borda creme,
  para o fundo escuro parecer intencional em vez de um retângulo solto.
A arte do personagem nunca é redesenhada: só redimensionada e emoldurada.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
PASTAS = [RAIZ / "assets/MUHLIPE/expressoes", RAIZ / "assets/ACHILLES/expressoes"]
CREME = (246, 238, 222, 255)


def achar_expressao(nome):
    p = Path(nome)
    if p.is_file():
        return p
    alvo = nome.lower().replace(" ", "_")
    candidatos = [f for d in PASTAS for f in sorted(d.glob("*.png")) if alvo in f.stem.lower()]
    if not candidatos:
        disponiveis = ", ".join(f.stem for d in PASTAS for f in sorted(d.glob("*.png")))
        raise SystemExit(f"Expressão '{nome}' não encontrada. Disponíveis: {disponiveis}")
    # prefere o nome mais curto (ex.: "confuso" -> 01_confuso, não 00_confuso_perfil_...)
    return min(candidatos, key=lambda f: (len(f.stem), f.stem))


def tem_transparencia(im):
    return im.mode in ("RGBA", "LA") and im.getchannel("A").getextrema()[0] < 250


def adesivo(caminho, altura, borda=None, sombra=True):
    im = Image.open(caminho)
    transparente = tem_transparencia(im)
    im = im.convert("RGBA")
    esc = altura / im.height
    im = im.resize((max(1, round(im.width * esc)), altura), Image.LANCZOS)
    b = borda or max(4, altura // 45)

    if transparente:
        tela = Image.new("RGBA", (im.width + 4 * b, im.height + 4 * b), (0, 0, 0, 0))
        # dilata já com margem, para o contorno não ser cortado onde a arte encosta na borda
        mascara = Image.new("L", tela.size, 0); mascara.paste(im.getchannel("A"), (2 * b, 2 * b))
        mascara = mascara.filter(ImageFilter.MaxFilter(2 * b + 1)).filter(ImageFilter.GaussianBlur(1))
        fundo = Image.new("RGBA", tela.size, CREME); fundo.putalpha(mascara)
        tela.alpha_composite(fundo)
        tela.alpha_composite(im, (2 * b, 2 * b))
    else:
        raio = max(12, altura // 12)
        w, h = im.width + 2 * b, im.height + 2 * b
        tela = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], raio, fill=255)
        moldura = Image.new("RGBA", (w, h), CREME); moldura.putalpha(m)
        tela.alpha_composite(moldura)
        mi = Image.new("L", im.size, 0)
        ImageDraw.Draw(mi).rounded_rectangle([0, 0, im.width - 1, im.height - 1], max(6, raio - b), fill=255)
        im.putalpha(mi)
        tela.alpha_composite(im, (b, b))

    if not sombra:
        return tela
    d = max(3, altura // 60)
    out = Image.new("RGBA", (tela.width + 3 * d, tela.height + 3 * d), (0, 0, 0, 0))
    sh = Image.new("RGBA", tela.size, (0, 0, 0, 150)); sh.putalpha(tela.getchannel("A").point(lambda v: v * 150 // 255))
    sh = sh.filter(ImageFilter.GaussianBlur(d))
    out.alpha_composite(sh, (2 * d, 2 * d))
    out.alpha_composite(tela, (0, 0))
    return out
