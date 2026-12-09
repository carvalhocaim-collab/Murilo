#!/usr/bin/env python3
"""Monta o vídeo a partir de um roteiro de cortes (cortes.csv), sem alterar a gravação.

cortes.csv  (colunas: inicio,fim,acao,motivo[,fator])
  acao = remover  -> tira o trecho
         manter   -> mantém o trecho (se existir alguma linha "manter", tudo que
                     não estiver marcado como manter/acelerar é removido)
         acelerar -> mantém o trecho acelerado (coluna fator, padrão 2)
  Tempos: segundos (83.5) ou HH:MM:SS(.s) / MM:SS(.s). Linhas posteriores
  prevalecem sobre as anteriores quando se sobrepõem.

Uso:
  aplicar_cortes.py GRAVACAO cortes.csv SAIDA.mp4 [--faixa N] [--rapido] [--simular]
"""
import argparse, csv, subprocess, sys, tempfile
from pathlib import Path


def seg(t):
    t = str(t).strip()
    if ":" not in t:
        return float(t)
    p = [float(x) for x in t.split(":")]
    return p[0] * 3600 + p[1] * 60 + p[2] if len(p) == 3 else p[0] * 60 + p[1]


def hms(t):
    h, r = divmod(max(t, 0), 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:04.1f}"


def duracao(v):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(v)],
                                capture_output=True, text=True, check=True).stdout)


def atempo(f):
    partes = []
    while f > 2.0:
        partes.append("atempo=2.0"); f /= 2.0
    while f < 0.5:
        partes.append("atempo=0.5"); f /= 0.5
    partes.append(f"atempo={f:.4f}")
    return ",".join(partes)


def planejar(linhas, total):
    tem_manter = any(l["acao"] == "manter" for l in linhas)
    padrao = None if tem_manter else 1.0          # None = removido; número = velocidade
    pontos = {0.0, total}
    for l in linhas:
        pontos.update([min(max(l["ini"], 0), total), min(max(l["fim"], 0), total)])
    pontos = sorted(pontos)
    pedacos = []
    for a, b in zip(pontos, pontos[1:]):
        if b - a < 0.01:
            continue
        estado = padrao
        for l in linhas:
            if l["ini"] <= a and l["fim"] >= b:
                estado = None if l["acao"] == "remover" else (l["fator"] if l["acao"] == "acelerar" else 1.0)
        if estado is None:
            continue
        if pedacos and pedacos[-1][2] == estado and abs(pedacos[-1][1] - a) < 0.01:
            pedacos[-1][1] = b
        else:
            pedacos.append([a, b, estado])
    return pedacos


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("gravacao"); ap.add_argument("cortes"); ap.add_argument("saida")
    ap.add_argument("--faixa", type=int, default=0, help="faixa de áudio a usar")
    ap.add_argument("--rapido", action="store_true", help="preset veryfast para testes")
    ap.add_argument("--simular", action="store_true", help="só mostra o plano")
    a = ap.parse_args()

    src, out = Path(a.gravacao).resolve(), Path(a.saida).resolve()
    if src == out:
        sys.exit("A saída não pode ser a própria gravação.")
    total = duracao(src)
    linhas = []
    with open(a.cortes, encoding="utf-8") as f:
        for i, r in enumerate(csv.DictReader(f), 2):
            acao = (r.get("acao") or "").strip().lower()
            if not acao:
                continue
            if acao not in ("manter", "remover", "acelerar"):
                sys.exit(f"Linha {i}: acao '{acao}' inválida (use manter, remover ou acelerar).")
            ini, fim = seg(r["inicio"]), seg(r["fim"])
            if fim <= ini:
                sys.exit(f"Linha {i}: fim ({r['fim']}) precisa ser depois do início ({r['inicio']}).")
            linhas.append({"ini": ini, "fim": fim, "acao": acao,
                           "fator": float(r.get("fator") or 2) if acao == "acelerar" else 1.0})

    plano = planejar(linhas, total)
    final = sum((b - a_) / v for a_, b, v in plano)
    print(f"Original: {hms(total)}  ->  Final: {hms(final)}  ({len(plano)} trechos, "
          f"{hms(total - sum(b - a_ for a_, b, _ in plano))} removidos)")
    for a_, b, v in plano:
        print(f"  {hms(a_)} – {hms(b)}" + (f"  acelerado {v:g}x" if v != 1 else ""))
    if a.simular or not plano:
        return

    preset = "veryfast" if a.rapido else "medium"
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        lista = Path(tmp) / "lista.txt"
        with open(lista, "w") as L:
            for i, (a_, b, v) in enumerate(plano):
                p = Path(tmp) / f"seg_{i:04d}.mp4"
                vf = f"setpts=PTS/{v}" if v != 1 else "null"
                af = (atempo(v) + ",") if v != 1 else ""
                af += "aresample=48000:async=1"
                cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{a_:.3f}", "-to", f"{b:.3f}", "-i", str(src),
                       "-map", "0:v:0", "-map", f"0:a:{a.faixa}", "-vf", vf, "-af", af,
                       "-c:v", "libx264", "-preset", preset, "-crf", "18", "-pix_fmt", "yuv420p",
                       "-c:a", "aac", "-b:a", "192k", "-ac", "2", str(p)]
                print(f"[{i+1}/{len(plano)}] renderizando {hms(a_)} – {hms(b)}", flush=True)
                subprocess.run(cmd, check=True)
                L.write(f"file '{p}'\n")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lista),
                        "-c", "copy", "-movflags", "+faststart", str(out)], check=True)
    print(f"Pronto: {out} ({hms(duracao(out))})")


if __name__ == "__main__":
    main()
