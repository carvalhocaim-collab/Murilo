#!/usr/bin/env python3
"""Coloca as expressões do Muhlipe/Achilles sobre o vídeo nos momentos indicados.

expressoes.csv  (colunas: inicio,fim,expressao[,posicao][,altura])
  expressao : nome ou parte do nome do arquivo em assets/*/expressoes
              (ex.: chocado, irritado, entao_ta_bom, achilles_01_feliz) ou um caminho .png
  posicao   : inf-esq (padrão), inf-dir, sup-esq, sup-dir
  altura    : fração da altura do vídeo (padrão 0.30)
  Tempos em segundos ou HH:MM:SS(.s) / MM:SS(.s), no tempo do vídeo de ENTRADA.

Uso:
  sobrepor_expressoes.py VIDEO expressoes.csv SAIDA.mp4 [--rapido]
"""
import argparse, csv, subprocess, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from adesivo import achar_expressao, adesivo  # noqa: E402

FADE = 0.15
MARGEM = 0.03


def seg(t):
    t = str(t).strip()
    if ":" not in t:
        return float(t)
    p = [float(x) for x in t.split(":")]
    return p[0] * 3600 + p[1] * 60 + p[2] if len(p) == 3 else p[0] * 60 + p[1]


def sonda(video):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate", "-of", "csv=p=0", str(video)],
                         capture_output=True, text=True, check=True).stdout.strip().split(",")
    n, d = out[2].split("/")
    return int(out[0]), int(out[1]), float(n) / float(d)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video"); ap.add_argument("cues"); ap.add_argument("saida")
    ap.add_argument("--rapido", action="store_true")
    a = ap.parse_args()
    src, out = Path(a.video).resolve(), Path(a.saida).resolve()
    if src == out:
        sys.exit("A saída não pode ser o próprio vídeo de entrada.")
    W, H, fps = sonda(src)

    cues = []
    with open(a.cues, encoding="utf-8") as f:
        for i, r in enumerate(csv.DictReader(f), 2):
            if not (r.get("expressao") or "").strip():
                continue
            ini, fim = seg(r["inicio"]), seg(r["fim"])
            if fim - ini < 2 * FADE:
                sys.exit(f"Linha {i}: duração muito curta ({fim - ini:.2f}s).")
            cues.append({"ini": ini, "fim": fim, "arq": achar_expressao(r["expressao"].strip()),
                         "pos": (r.get("posicao") or "inf-esq").strip() or "inf-esq",
                         "alt": float(r.get("altura") or 0.30)})
    if not cues:
        sys.exit("Nenhuma expressão no CSV.")

    with tempfile.TemporaryDirectory() as tmp:
        cache, entradas, filtros = {}, [], []
        for c in cues:
            chave = (c["arq"], c["alt"])
            if chave not in cache:
                png = Path(tmp) / f"ad_{len(cache)}.png"
                adesivo(c["arq"], int(H * c["alt"])).save(png)
                cache[chave] = png
            c["png"] = cache[chave]

        base = "[0:v]"
        for k, c in enumerate(cues, 1):
            dur = c["fim"] - c["ini"]
            entradas += ["-loop", "1", "-framerate", f"{fps:.3f}", "-t", f"{dur:.3f}", "-i", str(c["png"])]
            mx, my = int(W * MARGEM), int(H * MARGEM)
            x = f"{mx}" if c["pos"].endswith("esq") else f"W-w-{mx}"
            y = f"H-h-{my}" if c["pos"].startswith("inf") else f"{my}"
            filtros.append(f"[{k}:v]format=rgba,fade=t=in:st=0:d={FADE}:alpha=1,"
                           f"fade=t=out:st={dur - FADE:.3f}:d={FADE}:alpha=1,"
                           f"setpts=PTS-STARTPTS+{c['ini']:.3f}/TB[e{k}]")
            filtros.append(f"{base}[e{k}]overlay=x={x}:y={y}:eof_action=pass:format=auto[v{k}]")
            base = f"[v{k}]"
        filtros[-1] = filtros[-1].rsplit("[", 1)[0] + ",format=yuv420p[vout]"

        script = Path(tmp) / "filtro.txt"
        script.write_text(";\n".join(filtros))
        cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), *entradas,
               "-filter_complex_script", str(script), "-map", "[vout]", "-map", "0:a?",
               "-c:v", "libx264", "-preset", "veryfast" if a.rapido else "medium", "-crf", "18",
               "-c:a", "copy", "-movflags", "+faststart", str(out)]
        subprocess.run(cmd, check=True)
    print(f"Pronto: {out} ({len(cues)} expressões)")


if __name__ == "__main__":
    main()
