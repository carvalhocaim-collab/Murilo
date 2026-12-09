#!/usr/bin/env bash
# Prepara a pasta de trabalho de um episódio SEM tocar na gravação original.
#
# Uso: preparar_projeto.sh GRAVACAO.mp4 PASTA_DO_PROJETO [--sem-proxy]
#
# Cria em PASTA_DO_PROJETO:
#   origem.txt     caminho, tamanho e hash da gravação (para conferir que nada mudou)
#   info.txt       duração, resolução, fps e faixas de áudio
#   proxy.mp4      cópia leve 720p para revisão rápida (o render final usa a original)
#   audio_voz.wav  áudio mono 16 kHz da faixa escolhida, pronto para transcrição
#   analise/       momentos candidatos (picos e silêncios) + quadros dos picos
#   cortes.csv, expressoes.csv   modelos vazios para preencher
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Uso: $0 GRAVACAO PASTA_DO_PROJETO [--sem-proxy]" >&2; exit 1
fi
SRC=$(realpath "$1"); DEST=$(realpath -m "$2"); PROXY=1
[ "${3:-}" = "--sem-proxy" ] && PROXY=0
DIR=$(cd "$(dirname "$0")" && pwd)

[ -f "$SRC" ] || { echo "Gravação não encontrada: $SRC" >&2; exit 1; }
if [ "$DEST" = "$(dirname "$SRC")" ]; then
  echo "Use uma pasta de projeto própria, não a pasta da gravação." >&2; exit 1
fi
mkdir -p "$DEST/analise" "$DEST/render" "$DEST/capas"

echo "== Registrando a origem (só leitura)"
{
  echo "arquivo: $SRC"
  echo "tamanho_bytes: $(stat -c %s "$SRC")"
  echo "sha256_inicio_64MB: $(head -c 67108864 "$SRC" | sha256sum | cut -d' ' -f1)"
  echo "registrado_em: $(date -Iseconds)"
} > "$DEST/origem.txt"

echo "== Inspecionando"
"$DIR/inspecionar.sh" "$SRC" | tee "$DEST/info.txt"
NFAIXAS=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$SRC" | wc -l)
FAIXA=0
if [ "$NFAIXAS" -gt 1 ]; then
  echo "Atenção: $NFAIXAS faixas de áudio. Analisando a faixa 0; se a voz estiver em outra,"
  echo "rode de novo detectar_momentos.py com --faixa N."
fi

if [ "$PROXY" = 1 ]; then
  echo "== Gerando proxy 720p"
  ffmpeg -nostdin -v error -n -i "$SRC" -map 0:v:0 -map 0:a:0? \
    -vf "scale=-2:720" -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p \
    -c:a aac -b:a 96k -movflags +faststart "$DEST/proxy.mp4"
fi

echo "== Extraindo áudio para transcrição"
ffmpeg -nostdin -v error -n -i "$SRC" -map "0:a:$FAIXA" -ac 1 -ar 16000 "$DEST/audio_voz.wav"

echo "== Procurando momentos candidatos"
python3 "$DIR/detectar_momentos.py" "$SRC" --saida "$DEST/analise" --faixa "$FAIXA" --quadros

[ -f "$DEST/cortes.csv" ] || printf 'inicio,fim,acao,motivo\n' > "$DEST/cortes.csv"
[ -f "$DEST/expressoes.csv" ] || printf 'inicio,fim,expressao,posicao\n' > "$DEST/expressoes.csv"

# confere que a gravação não mudou
[ "$(stat -c %s "$SRC")" = "$(grep tamanho_bytes "$DEST/origem.txt" | cut -d' ' -f2)" ] \
  && echo "== Gravação original intacta." || { echo "ERRO: tamanho da original mudou!" >&2; exit 2; }
echo "Projeto pronto em $DEST"
