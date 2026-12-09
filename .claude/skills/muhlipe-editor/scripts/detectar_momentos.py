#!/usr/bin/env python3
"""Aponta momentos CANDIDATOS numa gravação a partir do áudio (só lê o arquivo).

- picos: trechos bem mais altos que o normal (grito, risada, explosão, susto).
- silencios: trechos sem som acima do limiar (candidatos a corte de tempo morto).

É uma triagem, não uma decisão: cada candidato precisa ser conferido
(assistindo, pelos quadros extraídos ou pela transcrição) antes de virar corte.

Uso:
  detectar_momentos.py VIDEO --saida PASTA [--faixa N] [--quadros] [--limiar-db 10]

--faixa N   índice da faixa de áudio a analisar (0 = primeira). Se o OBS gravou
            a voz numa faixa separada, use a faixa da voz: picos e silêncios
            ficam muito mais confiáveis do que na mistura com o jogo.
--quadros   salva um JPG de cada pico para revisão visual.
"""
import argparse, csv, json, re, statistics, subprocess, sys
from pathlib import Path

JANELA = 0.5  # segundos por medição


def hms(t):
    t = max(0.0, t)
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:04.1f}"


def duracao(video):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(video)], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def medir_rms(video, faixa):
    sr = 16000
    filtro = (f"aresample={sr},pan=mono|c0=0.5*c0+0.5*c1,asetnsamples=n={int(sr*JANELA)}:p=0,"
              "astats=metadata=1:reset=1,"
              "ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-")
    # canais mono não têm c1: cai para filtro mono simples
    canais = subprocess.run(["ffprobe", "-v", "error", "-select_streams", f"a:{faixa}",
                             "-show_entries", "stream=channels", "-of", "csv=p=0", str(video)],
                            capture_output=True, text=True).stdout.strip()
    if not canais:
        sys.exit(f"Faixa de áudio {faixa} não encontrada em {video}.")
    if canais == "1":
        filtro = filtro.replace("pan=mono|c0=0.5*c0+0.5*c1,", "")
    proc = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(video), "-map", f"0:a:{faixa}",
                           "-af", filtro, "-f", "null", "-"], capture_output=True, text=True)
    tempos, valores, t = [], [], None
    for linha in proc.stdout.splitlines():
        m = re.search(r"pts_time:([\d.]+)", linha)
        if m:
            t = float(m.group(1)); continue
        m = re.search(r"RMS_level=(-?[\d.]+|-inf)", linha)
        if m and t is not None:
            v = m.group(1)
            tempos.append(t); valores.append(-120.0 if v == "-inf" else float(v))
    if not valores:
        sys.exit("Não consegui medir o áudio:\n" + proc.stderr[-2000:])
    return tempos, valores


def achar_picos(tempos, valores, limiar_db):
    audiveis = [v for v in valores if v > -70] or valores
    base = statistics.median(audiveis)
    corte = base + limiar_db
    eventos, atual = [], None
    for t, v in zip(tempos, valores):
        if v >= corte:
            if atual and t - atual["fim"] <= 1.5:
                atual["fim"] = t + JANELA
                if v > atual["pico_db"]:
                    atual["pico_db"], atual["t_pico"] = v, t
            else:
                atual = {"inicio": t, "fim": t + JANELA, "pico_db": v, "t_pico": t}
                eventos.append(atual)
    for e in eventos:
        e["acima_da_media_db"] = round(e["pico_db"] - base, 1)
    return eventos, base


def achar_silencios(video, faixa, ruido_db, minimo):
    proc = subprocess.run(["ffmpeg", "-nostdin", "-v", "info", "-i", str(video), "-map", f"0:a:{faixa}",
                           "-af", f"silencedetect=noise={ruido_db}dB:d={minimo}", "-f", "null", "-"],
                          capture_output=True, text=True)
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", proc.stderr)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", proc.stderr)]
    total = duracao(video)
    return [(a, fim[i] if i < len(fim) else total) for i, a in enumerate(ini)]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--saida", required=True, help="pasta onde salvar momentos.csv / momentos.md")
    ap.add_argument("--faixa", type=int, default=0)
    ap.add_argument("--limiar-db", type=float, default=10.0, help="quanto acima da mediana conta como pico")
    ap.add_argument("--silencio-db", type=float, default=-40.0)
    ap.add_argument("--silencio-min", type=float, default=4.0, help="segundos mínimos de silêncio")
    ap.add_argument("--quadros", action="store_true")
    a = ap.parse_args()

    video, saida = Path(a.video).resolve(), Path(a.saida)
    saida.mkdir(parents=True, exist_ok=True)
    tempos, valores = medir_rms(video, a.faixa)
    picos, base = achar_picos(tempos, valores, a.limiar_db)
    silencios = achar_silencios(video, a.faixa, a.silencio_db, a.silencio_min)

    linhas = []
    for i, p in enumerate(picos, 1):
        linhas.append({"id": f"P{i:03d}", "tipo": "pico", "inicio": hms(p["inicio"]), "fim": hms(p["fim"]),
                       "inicio_s": round(p["inicio"], 2), "fim_s": round(p["fim"], 2),
                       "detalhe": f"+{p['acima_da_media_db']} dB acima da média; pico em {hms(p['t_pico'])}",
                       "t_ref_s": round(p["t_pico"], 2)})
    for i, (s0, s1) in enumerate(silencios, 1):
        linhas.append({"id": f"S{i:03d}", "tipo": "silencio", "inicio": hms(s0), "fim": hms(s1),
                       "inicio_s": round(s0, 2), "fim_s": round(s1, 2),
                       "detalhe": f"{s1 - s0:.1f}s abaixo de {a.silencio_db} dB", "t_ref_s": round((s0 + s1) / 2, 2)})
    linhas.sort(key=lambda r: r["inicio_s"])

    with open(saida / "momentos.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(linhas[0].keys()) if linhas else ["id"])
        w.writeheader(); w.writerows(linhas)

    if a.quadros:
        qd = saida / "quadros"; qd.mkdir(exist_ok=True)
        for r in linhas:
            if r["tipo"] == "pico":
                subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(r["t_ref_s"]), "-i", str(video),
                                "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "4", str(qd / f"{r['id']}.jpg")])

    total = duracao(video)
    tempo_silencio = sum(s1 - s0 for s0, s1 in silencios)
    md = [f"# Momentos candidatos — {video.name}", "",
          f"- Duração: {hms(total)} | faixa de áudio analisada: {a.faixa}",
          f"- Volume mediano: {base:.1f} dB RMS | pico = +{a.limiar_db} dB acima disso",
          f"- {sum(1 for r in linhas if r['tipo']=='pico')} picos | {len(silencios)} silêncios "
          f"({tempo_silencio:.0f}s no total, {100*tempo_silencio/total:.0f}% do vídeo)", "",
          "> Candidatos automáticos. Confirmar cada um antes de cortar ou de pôr expressão.", "",
          "| id | tipo | início | fim | detalhe |", "|---|---|---|---|---|"]
    md += [f"| {r['id']} | {r['tipo']} | {r['inicio']} | {r['fim']} | {r['detalhe']} |" for r in linhas]
    (saida / "momentos.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    json.dump({"video": str(video), "mediana_db": base}, open(saida / "momentos_meta.json", "w"))
    print("\n".join(md[:6]))
    print(f"\nSalvo em {saida/'momentos.md'} e {saida/'momentos.csv'}")


if __name__ == "__main__":
    main()
