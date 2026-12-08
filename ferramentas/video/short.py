#!/usr/bin/env python3
"""Corta trechos do vídeo e transforma em Short vertical (1080x1920, 60 fps).

Segue a referência oficial (modelos/referencia-shorts.md):
gameplay inteira no meio (sem cortar a interface), fundo ampliado e desfocado,
títulos grandes em cima, avatar + @muhlipe pequeno embaixo.

Exemplo (um trecho):
    python3 ferramentas/video/short.py gravacao.mp4 --inicio 702.5 --fim 744.5 \\
        --texto "0-6|ÚLTIMOS SEGUNDOS DA PARTIDA|SEGUNDOS|caixa" \\
        --texto "13.5-23.5|TEMPO EXTRA!|TEMPO EXTRA|vermelho" \\
        --flash 13.5 --zoom 13.5-16 --saida saida/short.mp4

Vários trechos viram um Short só (os tempos de texto/efeito contam no Short final):
    --trechos "1222-1230,1659.5-1665,1757-1768"
Câmera lenta (replay): ponha @velocidade no trecho, ex. "1363-1367@0.5" (dura o dobro).
Segurar o final: --congelar 1.5 (repete o último quadro por 1,5 s, bom para VITÓRIA/placar).

--texto "de-ate|FRASE|palavras em destaque|estilo|entrada"
    estilo:  rosa (padrão: destaque rosa) | vermelho (destaque vermelho, para tensão)
             caixa (faixa rosa) | caixa-vermelha
    entrada: desce (padrão) | sobe | lado | direto
Efeitos (podem repetir): --zoom "de-ate[:1.18]"  --tremor "de-ate"  --flash SEGUNDO
Varie os estilos e efeitos de um Short para outro. Precisa de ffmpeg e Pillow.
"""
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import textos  # noqa: E402

W, H, FPS = 1080, 1920, 60
FAIXA_Y, FAIXA_H = 540, 864  # área do meio onde fica a gameplay
TEXTO_CENTRO_Y = 380         # centro dos títulos (abaixo da barra de busca do app)
MARCA_Y = 1450               # acima do título/botões que o YouTube desenha por cima


def janela(txt):
    de, ate = txt.split("-")
    return float(de), float(ate)


def trecho(txt):
    """'a-b' ou 'a-b@0.5' -> (a, b, velocidade)."""
    jan, _, vel = txt.partition("@")
    de, ate = janela(jan)
    return de, ate, float(vel or 1)


def camada_texto(frase, destaque, estilo):
    if estilo.startswith("caixa"):
        cor = textos.VERMELHO if estilo == "caixa-vermelha" else textos.ROSA
        return textos.texto_caixa(frase, cor)
    cor = textos.VERMELHO if estilo == "vermelho" else textos.ROSA
    return textos.texto_grande(frase, destaque, cor_destaque=cor)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video")
    p.add_argument("--inicio", type=float, help="segundo do vídeo original")
    p.add_argument("--fim", type=float)
    p.add_argument("--trechos", default="", help="vários trechos: 'a-b,c-d@0.5,...' (no lugar de --inicio/--fim)")
    p.add_argument("--texto", action="append", default=[])
    p.add_argument("--zoom", action="append", default=[], help="'de-ate' ou 'de-ate:1.25' (aproximação rápida)")
    p.add_argument("--tremor", action="append", default=[], help="'de-ate' (tela tremendo)")
    p.add_argument("--flash", action="append", default=[], type=float, help="segundo de um clarão rápido")
    p.add_argument("--congelar", type=float, default=0, help="segundos a mais no último quadro (final parado)")
    p.add_argument("--recorte", type=int, default=1920, help="largura da gameplay usada (1920 = inteira, com toda a interface)")
    p.add_argument("--arroba", default="@muhlipe")
    p.add_argument("--saida", required=True)
    a = p.parse_args()

    trechos = [trecho(t) for t in a.trechos.split(",") if t] or [(a.inicio, a.fim, 1.0)]
    if None in trechos[0]:
        p.error("use --inicio e --fim, ou --trechos")
    if any(not 0.5 <= v <= 2 for _, _, v in trechos):
        p.error("velocidade do trecho precisa ficar entre 0.5 e 2")
    dur = sum((b - c) / v for c, b, v in trechos) + a.congelar
    tmp = Path(tempfile.mkdtemp(prefix="short_"))

    cmd = ["ffmpeg", "-y", "-v", "error"]
    for de, ate, _ in trechos:
        cmd += ["-ss", str(de), "-to", str(ate), "-i", a.video]
    n = len(trechos)
    filtros = []

    # 1) junta os trechos (com câmera lenta quando pedida)
    for i, (de, ate, vel) in enumerate(trechos):
        d = (ate - de) / vel
        filtros.append(f"[{i}:v]setpts=(PTS-STARTPTS)/{vel}[v{i}]")
        audio = f"[{i}:a]asetpts=PTS-STARTPTS"
        if vel != 1:
            audio += f",atempo={vel}"
        if n > 1:
            audio += f",afade=t=in:d=0.03,afade=t=out:st={d - 0.03:.3f}:d=0.03"
        filtros.append(audio + f"[a{i}]")
    fim_v, fim_a = ("[srcj]", "[asrcj]") if a.congelar else ("[src]", "[asrc]")
    if n > 1:
        filtros.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1{fim_v}{fim_a}")
    else:
        filtros.append(f"[v0]null{fim_v};[a0]anull{fim_a}")
    if a.congelar:
        filtros.append(f"[srcj]tpad=stop_mode=clone:stop_duration={a.congelar}[src];"
                       f"[asrcj]apad=pad_dur={a.congelar}[asrc]")

    # 2) fundo desfocado + gameplay no meio (com zoom e tremor opcionais)
    rec = min(1920, a.recorte)
    jogo_h = min(FAIXA_H, round(1080 * 1080 / rec / 2) * 2)
    jogo_y = FAIXA_Y + (FAIXA_H - jogo_h) // 2
    filtros.append(
        "[src]fps=60,split=2[a][b];"
        "[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=8:2,"
        "scale=1080:1920,eq=brightness=-0.25:saturation=1.3[fundo]"
    )
    jogo = f"[b]crop={rec}:1080:{(1920 - rec) // 2}:0,scale=1080:{jogo_h}:flags=lanczos"
    if a.tremor:
        cond = "+".join(f"between(t,{de},{ate})" for de, ate in map(janela, a.tremor))
        jogo += f",crop=iw-28:ih-16:x='14+if({cond},12*sin(n*1.9),0)':y='8+if({cond},7*cos(n*2.7),0)',scale=1080:{jogo_h}"
    if a.zoom:
        partes = []
        for z in a.zoom:
            jan, _, fator = z.partition(":")
            de, ate = janela(jan)
            f = float(fator or 1.18)
            partes.append(f"between(it,{de},{ate})*{f - 1:.3f}*min(1,min((it-{de})/0.15,({ate}-it)/0.25))")
        jogo += (f",zoompan=z='1+{'+'.join(partes)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
                 f":d=1:s=1080x{jogo_h}:fps={FPS}")
    filtros.append(jogo + "[jogo]")
    filtros.append(f"[fundo][jogo]overlay=0:{jogo_y}[v0]")

    # 3) marca fixa + textos com entrada animada
    entradas_png = []
    marca = textos.marca(a.arroba, tamanho_avatar=104, tam_texto=48, cor_aro=textos.ROSA)
    caminho = tmp / "marca.png"
    textos.tela_cheia(W, H, [(marca, "centro", MARCA_Y)]).save(caminho)
    entradas_png.append(caminho)
    atual = "v0"
    filtros.append(f"[{atual}][{n}:v]overlay=0:0[m0]")
    atual = "m0"

    for i, t in enumerate(a.texto):
        tempos, frase, *resto = t.split("|")
        destaque = resto[0] if resto else ""
        estilo = resto[1] if len(resto) > 1 and resto[1] else "rosa"
        entrada = resto[2] if len(resto) > 2 and resto[2] else "desce"
        de, ate = janela(tempos)
        bloco = camada_texto(frase, destaque, estilo)
        caminho = tmp / f"texto{i}.png"
        textos.tela_cheia(W, H, [(bloco, "centro", TEXTO_CENTRO_Y - bloco.height // 2)]).save(caminho)
        entradas_png.append(caminho)
        idx = n + 1 + i
        d_in = 0.0 if entrada == "direto" else 0.18
        filtros.append(f"[{idx}:v]format=rgba,fade=t=in:st={de}:d={max(d_in, 0.01)}:alpha=1,"
                       f"fade=t=out:st={max(de, ate - 0.12):.3f}:d=0.12:alpha=1[t{i}]")
        prog = f"(1-min(1,(t-{de})/{max(d_in, 0.01)}))"
        x, y = "0", "0"
        if entrada == "desce":
            y = f"-60*{prog}"
        elif entrada == "sobe":
            y = f"60*{prog}"
        elif entrada == "lado":
            x = f"-140*{prog}"
        filtros.append(f"[{atual}][t{i}]overlay=x='{x}':y='{y}':enable='between(t,{de},{ate})'[m{i + 1}]")
        atual = f"m{i + 1}"

    # 4) clarões
    if a.flash:
        brilho = "+".join(f"between(t,{f},{f + 0.25})*0.55*(1-(t-{f})/0.25)" for f in a.flash)
        filtros.append(f"[{atual}]eq=brightness='{brilho}':eval=frame[fl]")
        atual = "fl"
    filtros.append(f"[{atual}]format=yuv420p[vout]")
    filtros.append(f"[asrc]loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.15,"
                   f"afade=t=out:st={dur - 0.4:.2f}:d=0.4,aresample=48000[aout]")

    for c in entradas_png:
        cmd += ["-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.3f}", "-i", str(c)]
    cmd += ["-filter_complex", ";".join(filtros), "-map", "[vout]", "-map", "[aout]", "-t", f"{dur:.3f}",
            "-r", str(FPS), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.saida]
    Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(cmd, check=True)
    print("Short salvo em", a.saida)


if __name__ == "__main__":
    main()
