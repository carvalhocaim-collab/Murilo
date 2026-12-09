#!/usr/bin/env bash
# Mostra um resumo de um arquivo de vídeo/áudio: duração, tamanho, resolução, fps, codecs e áudio.
# Uso: info.sh ARQUIVO [ARQUIVO...]
set -euo pipefail

if [ "$#" -eq 0 ]; then
  echo "Uso: $0 ARQUIVO [ARQUIVO...]" >&2
  exit 1
fi

for f in "$@"; do
  if [ ! -f "$f" ]; then
    echo "Arquivo não encontrado: $f" >&2
    continue
  fi
  echo "== $f"
  ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 "$f" |
    awk -F= '
      $1=="duration" { printf "duracao: %.2fs\n", $2 }
      $1=="size"     { printf "tamanho: %.2f MB\n", $2/1048576 }
      $1=="bit_rate" && $2!="N/A" { printf "bitrate: %d kbps\n", $2/1000 }'
  ffprobe -v error -select_streams v -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt:stream_side_data=rotation \
    -of csv=p=0 "$f" | sed 's/^/video: /' || true
  ffprobe -v error -select_streams a -show_entries stream=codec_name,sample_rate,channels \
    -of csv=p=0 "$f" | sed 's/^/audio: /' || true
  if [ -z "$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f")" ]; then
    echo "audio: (nenhum)"
  fi
done
