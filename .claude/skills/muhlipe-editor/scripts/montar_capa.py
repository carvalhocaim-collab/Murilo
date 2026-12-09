#!/usr/bin/env python3
"""Monta uma thumbnail 1280x720 com o fundo do jogo + expressão do Muhlipe + texto.

Fundo: --fundo IMAGEM  ou  --video VIDEO --tempo 12:34 (pega o quadro da gameplay).
O personagem é sempre uma arte oficial de assets/ (nunca redesenhada).

Uso:
  montar_capa.py --video ep.mp4 --tempo 05:12 --expressao chocado \
      --texto "NÃO ACREDITO|NISSO" --tema gta --saida capa.jpg [--lado direita] [--selo "GTA V"]

--texto   use | para quebrar a linha. Curto: 2 a 5 palavras.
--tema    gta | marvel-rivals | valorant | padrao (só muda as cores de destaque)
--fonte   arquivo .ttf/.otf (padrão: primeira fonte em assets/FONTES, senão Inter Black)
Gera também SAIDA_mini.png (320x180) para conferir a leitura em tamanho pequeno.
"""
import argparse, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont
sys.path.insert(0, str(Path(__file__).resolve().parent))
from adesivo import RAIZ, achar_expressao, adesivo  # noqa: E402

W, H = 1280, 720
TEMAS = {  # (destaque, secundária) — tons quentes e chapados, como os desenhos; nada de neon
    "gta": ((242, 165, 65), (62, 124, 89)),
    "marvel-rivals": ((215, 38, 61), (245, 197, 24)),
    "valorant": ((255, 70, 85), (236, 232, 225)),
    "padrao": ((194, 71, 122), (107, 123, 69)),
}


def fonte_padrao():
    locais = sorted((RAIZ / "assets/FONTES").glob("*.[ot]tf")) if (RAIZ / "assets/FONTES").exists() else []
    if locais:
        return str(locais[0])
    for pedido in ("Inter:style=Black", "Inter:style=ExtraBold", "DejaVu Sans:style=Bold"):
        r = subprocess.run(["fc-match", "-f", "%{file}", pedido], capture_output=True, text=True)
        if r.returncode == 0 and r.stdout:
            return r.stdout
    sys.exit("Nenhuma fonte encontrada; passe --fonte.")


def quadro(video, tempo, destino):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(tempo), "-i", str(video),
                    "-frames:v", "1", "-q:v", "2", str(destino)], check=True)
    return destino


def cobrir(im):
    esc = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))


def gradiente(lado_texto, forca=175):
    g = Image.new("L", (W, 1))
    for x in range(W):
        f = x / W if lado_texto == "direita" else 1 - x / W
        g.putpixel((x, 0), int(forca * max(0.0, f - 0.25) / 0.75))
    return g.resize((W, H))


def ajustar_texto(linhas, caminho, largura_max, altura_max):
    for tam in range(160, 40, -4):
        f = ImageFont.truetype(caminho, tam)
        larguras = [f.getbbox(l, stroke_width=tam // 11)[2] for l in linhas]
        alt = len(linhas) * tam * 1.05
        if max(larguras) <= largura_max and alt <= altura_max:
            return f, tam
    return ImageFont.truetype(caminho, 44), 44


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--fundo"); ap.add_argument("--video"); ap.add_argument("--tempo", default="0")
    ap.add_argument("--expressao", required=True)
    ap.add_argument("--texto", default="")
    ap.add_argument("--tema", default="padrao", choices=TEMAS)
    ap.add_argument("--lado", default="direita", choices=["direita", "esquerda"], help="lado do personagem")
    ap.add_argument("--selo", default="", help="etiqueta pequena no canto, ex.: nome do jogo")
    ap.add_argument("--fonte"); ap.add_argument("--saida", required=True)
    a = ap.parse_args()
    destaque, secundaria = TEMAS[a.tema]
    fonte = a.fonte or fonte_padrao()

    with tempfile.TemporaryDirectory() as tmp:
        if a.fundo:
            fundo = Image.open(a.fundo)
        elif a.video:
            fundo = Image.open(quadro(a.video, a.tempo, Path(tmp) / "q.jpg"))
        else:
            sys.exit("Informe --fundo ou --video.")
        fundo = cobrir(fundo.convert("RGB"))
    fundo = ImageEnhance.Contrast(fundo).enhance(1.08)
    fundo = ImageEnhance.Color(fundo).enhance(1.12).convert("RGBA")
    lado_texto = "esquerda" if a.lado == "direita" else "direita"
    sombra = Image.new("RGBA", (W, H), (12, 10, 10, 255)); sombra.putalpha(gradiente(lado_texto))
    fundo.alpha_composite(sombra)

    # personagem
    ad = adesivo(achar_expressao(a.expressao), int(H * 0.80))
    ad = ad.rotate(-3 if a.lado == "direita" else 3, resample=Image.BICUBIC, expand=True)
    x = W - ad.width + int(ad.width * 0.04) if a.lado == "direita" else -int(ad.width * 0.04)
    y = H - ad.height + int(H * 0.06)
    fundo.alpha_composite(ad, (x, y))

    # texto
    if a.texto:
        linhas = [l.strip().upper() for l in a.texto.split("|") if l.strip()]
        area_w = int(W * 0.56)
        f, tam = ajustar_texto(linhas, fonte, area_w, int(H * 0.62))
        borda = max(6, tam // 11); desloc = max(5, tam // 14)
        d = ImageDraw.Draw(fundo)
        alt_total = int(len(linhas) * tam * 1.05)
        ty = (H - alt_total) // 2 - int(H * 0.04)
        for i, l in enumerate(linhas):
            lw = f.getbbox(l, stroke_width=borda)[2]
            tx = int(W * 0.05) if lado_texto == "esquerda" else W - int(W * 0.05) - lw
            yy = ty + int(i * tam * 1.05)
            d.text((tx + desloc, yy + desloc), l, font=f, fill=destaque, stroke_width=borda, stroke_fill=(15, 12, 12))
            cor = (255, 255, 255) if i == 0 else (255, 244, 225)
            d.text((tx, yy), l, font=f, fill=cor, stroke_width=borda, stroke_fill=(15, 12, 12))

    if a.selo:
        fs = ImageFont.truetype(fonte, 34)
        bw = fs.getbbox(a.selo.upper())[2] + 36
        sx = 28 if lado_texto == "esquerda" else W - bw - 28
        d = ImageDraw.Draw(fundo)
        d.rounded_rectangle([sx + 5, 33, sx + bw + 5, 33 + 56], 14, fill=(15, 12, 12))
        d.rounded_rectangle([sx, 28, sx + bw, 28 + 56], 14, fill=secundaria, outline=(15, 12, 12), width=4)
        cor_selo = (15, 12, 12) if sum(secundaria) > 500 else (255, 255, 255)
        d.text((sx + 18, 37), a.selo.upper(), font=fs, fill=cor_selo)

    saida = Path(a.saida); saida.parent.mkdir(parents=True, exist_ok=True)
    final = fundo.convert("RGB")
    q = 92
    while True:
        final.save(saida, quality=q, optimize=True) if saida.suffix.lower() in (".jpg", ".jpeg") else final.save(saida)
        if saida.stat().st_size < 2 * 1024 * 1024 or q <= 60 or saida.suffix.lower() not in (".jpg", ".jpeg"):
            break
        q -= 8
    mini = final.resize((320, 180), Image.LANCZOS)
    mini.save(saida.with_name(saida.stem + "_mini.png"))
    print(f"Capa: {saida} ({saida.stat().st_size // 1024} KB) | fonte: {Path(fonte).name}")


if __name__ == "__main__":
    main()
