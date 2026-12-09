#!/usr/bin/env python3
"""Teste técnico de ponta a ponta num TRECHO de uma gravação real.

A gravação original só é lida. Tudo é criado em PASTA:
  trecho.mp4 (cópia do trecho) -> projeto/ (preparar) -> cortes automáticos de
  silêncio -> 2 expressões nos maiores picos -> capa de teste -> quadros de revisão.

As escolhas automáticas (cortar todo silêncio, expressão "chocado" no pico) servem
só para testar o pipeline. Na edição real, cortes e expressões são decididos pela
fala e pelo contexto, e aprovados pelo Muhlipe.

Uso:
  teste_rapido.py GRAVACAO PASTA [--inicio 00:10:00] [--duracao 300] [--faixa N] [--tema gta]
"""
import argparse, csv, hashlib, subprocess, sys
from pathlib import Path

DIR = Path(__file__).resolve().parent


def run(*cmd):
    print("$", " ".join(str(c) for c in cmd[:3]), "...", flush=True)
    subprocess.run([str(c) for c in cmd], check=True)


def assinatura(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        h.update(f.read(64 * 1024 * 1024))
    return p.stat().st_size, h.hexdigest()


def hms(t):
    m, s = divmod(max(t, 0), 60)
    return f"{int(m):02d}:{s:05.2f}"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("gravacao"); ap.add_argument("pasta")
    ap.add_argument("--inicio", default="0"); ap.add_argument("--duracao", type=float, default=300)
    ap.add_argument("--faixa", type=int, default=0)
    ap.add_argument("--tema", default="padrao")
    a = ap.parse_args()

    src = Path(a.gravacao).resolve(); pasta = Path(a.pasta).resolve()
    if not src.is_file():
        sys.exit(f"Gravação não encontrada: {src}")
    if pasta == src.parent:
        sys.exit("Use uma pasta de teste própria, não a pasta da gravação.")
    pasta.mkdir(parents=True, exist_ok=True)
    antes = assinatura(src)

    trecho = pasta / "trecho.mp4"
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", a.inicio, "-t", a.duracao, "-i", src,
        "-map", "0:v:0", "-map", "0:a", "-c", "copy", trecho)
    proj = pasta / "projeto"
    run(DIR / "preparar_projeto.sh", trecho, proj, "--sem-proxy")
    if a.faixa:
        run(sys.executable, DIR / "detectar_momentos.py", trecho, "--saida", proj / "analise",
            "--faixa", a.faixa, "--quadros")

    momentos = list(csv.DictReader(open(proj / "analise/momentos.csv", encoding="utf-8")))
    silencios = [(float(m["inicio_s"]), float(m["fim_s"])) for m in momentos if m["tipo"] == "silencio"]
    picos = sorted((m for m in momentos if m["tipo"] == "pico"),
                   key=lambda m: -float(m["detalhe"].split()[0].lstrip("+")))[:2]

    # cortes: remove silêncios deixando 0,3 s de respiro em cada ponta
    remover = [(s0 + 0.3, s1 - 0.3) for s0, s1 in silencios if s1 - s0 > 1.0]
    with open(proj / "cortes.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["inicio", "fim", "acao", "motivo"])
        for r0, r1 in remover:
            w.writerow([f"{r0:.2f}", f"{r1:.2f}", "remover", "TESTE: silêncio automático"])
    cortado = proj / "render/teste_cortado.mp4"
    run(sys.executable, DIR / "aplicar_cortes.py", trecho, proj / "cortes.csv", cortado,
        "--faixa", a.faixa, "--rapido")

    def novo_tempo(t):
        return t - sum(min(r1, t) - r0 for r0, r1 in remover if r0 < t)

    tempos = []
    with open(proj / "expressoes.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["inicio", "fim", "expressao", "posicao"])
        for p in sorted(picos, key=lambda m: float(m["t_ref_s"])):
            t = max(0.0, novo_tempo(float(p["inicio_s"])))
            tempos.append(t + 1.0)
            w.writerow([f"{t:.2f}", f"{t + 2.5:.2f}", "chocado", "inf-dir"])
    final = proj / "render/teste_final.mp4"
    if tempos:
        run(sys.executable, DIR / "sobrepor_expressoes.py", cortado, proj / "expressoes.csv", final, "--rapido")
    else:
        print("Nenhum pico encontrado: pulando expressões.")
        final = cortado

    t_capa = float(picos[0]["t_ref_s"]) if picos else a.duracao / 2
    run(sys.executable, DIR / "montar_capa.py", "--video", trecho, "--tempo", f"{t_capa:.2f}",
        "--expressao", "chocado", "--texto", "CAPA DE|TESTE", "--tema", a.tema,
        "--saida", proj / "capas/capa_teste.jpg")

    rev = proj / "render/revisao"; rev.mkdir(exist_ok=True)
    for i, t in enumerate(tempos, 1):
        run("ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", final,
            "-frames:v", "1", "-vf", "scale=960:-2", rev / f"expressao_{i}.jpg")

    depois = assinatura(src)
    print("\n=== RESULTADO DO TESTE ===")
    print(f"Trecho: {a.inicio} + {a.duracao:.0f}s da gravação")
    print(f"Silêncios removidos: {len(remover)} ({sum(r1 - r0 for r0, r1 in remover):.1f}s)")
    print(f"Expressões colocadas: {len(tempos)} em " + ", ".join(hms(t) for t in tempos))
    print(f"Vídeo: {final}\nCapa: {proj / 'capas/capa_teste.jpg'}\nQuadros: {rev}")
    print("Gravação original intacta." if antes == depois else "ERRO: a gravação original mudou!")
    if antes != depois:
        sys.exit(2)


if __name__ == "__main__":
    main()
