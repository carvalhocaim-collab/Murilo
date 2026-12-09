---
name: edicao-de-video
description: Edita vídeos e áudios com ffmpeg — cortar, juntar, redimensionar, converter para vertical (Reels/TikTok/Shorts), legendar, acelerar, extrair ou trocar áudio, normalizar volume, adicionar marca d'água ou texto, gerar GIF, miniaturas e comprimir. Use sempre que o usuário pedir para editar, cortar, recortar, juntar, converter, comprimir ou legendar um vídeo ou áudio (mp4, mov, mkv, webm, mp3, wav), mesmo que não diga "ffmpeg". Triggers: "editar vídeo", "edição de vídeo", "cortar vídeo", "juntar vídeos", "legenda", "reels", "tiktok", "shorts", "comprimir vídeo", "video editing", "trim", "concat", "subtitles".
---

# Edição de vídeo com ffmpeg

Todas as operações usam `ffmpeg` e `ffprobe`. Responda ao usuário em português.

## Fluxo de trabalho

1. **Inspecione antes de editar.** Rode `scripts/info.sh ARQUIVO` (ou o `ffprobe` abaixo) para saber duração, resolução, fps, codecs e se há áudio. Não suponha nada disso.
2. **Nunca sobrescreva o original.** Grave em um novo arquivo, com nome descritivo (`video_cortado.mp4`, `video_vertical.mp4`). Use `-n` (não sobrescrever) ou confirme antes de usar `-y` em arquivo existente.
3. **Saída padrão:** MP4 com H.264 + AAC, compatível com celular, WhatsApp e redes sociais:
   `-c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart`
   Chamado abaixo de `$ENC`.
4. **Verifique o resultado** com `scripts/info.sh SAIDA` (duração e resolução esperadas) e, quando fizer sentido, extraia um quadro para conferir visualmente (ver "Miniatura").
5. Informe ao usuário o caminho do arquivo final, a duração e o tamanho.

```bash
ENC="-c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart"
```

## Inspecionar

```bash
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,channels,sample_rate -of default=nw=1 entrada.mp4
```

## Cortar (trim)

Tempos em `HH:MM:SS.mmm` ou segundos.

```bash
# Preciso (recodifica) — use por padrão
ffmpeg -ss 00:00:10 -to 00:00:25 -i entrada.mp4 $ENC saida.mp4

# Rápido, sem recodificar — corta no keyframe mais próximo, pode errar ~1-2s
ffmpeg -ss 00:00:10 -to 00:00:25 -i entrada.mp4 -c copy saida.mp4
```

Remover um trecho do meio (manter 0–10s e 20s–fim):

```bash
ffmpeg -i entrada.mp4 -filter_complex \
 "[0:v]trim=0:10,setpts=PTS-STARTPTS[v0];[0:a]atrim=0:10,asetpts=PTS-STARTPTS[a0]; \
  [0:v]trim=start=20,setpts=PTS-STARTPTS[v1];[0:a]atrim=start=20,asetpts=PTS-STARTPTS[a1]; \
  [v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" $ENC saida.mp4
```

## Juntar vídeos (concat)

Se todos têm **mesmo codec, resolução e fps** (ex.: do mesmo celular):

```bash
printf "file '%s'\n" "$PWD/parte1.mp4" "$PWD/parte2.mp4" > lista.txt
ffmpeg -f concat -safe 0 -i lista.txt -c copy saida.mp4
```

Se forem diferentes, normalize e junte com o filtro concat (ajuste W:H e fps):

```bash
ffmpeg -i a.mp4 -i b.mp4 -filter_complex \
 "[0:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v0]; \
  [1:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v1]; \
  [0:a]aresample=48000[a0];[1:a]aresample=48000[a1]; \
  [v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" $ENC saida.mp4
```

Se algum vídeo não tiver áudio, gere silêncio para ele: adicione `-f lavfi -t DURACAO -i anullsrc=r=48000:cl=stereo` como entrada e use essa faixa no lugar do áudio ausente.

## Redimensionar e formatos de redes sociais

| Destino | Resolução |
|---|---|
| Reels / TikTok / Shorts / Stories (9:16) | 1080x1920 |
| YouTube (16:9) | 1920x1080 |
| Feed quadrado (1:1) | 1080x1080 |
| Feed retrato (4:5) | 1080x1350 |

```bash
# Redimensionar mantendo proporção (largura 1280, altura automática par)
ffmpeg -i entrada.mp4 -vf "scale=1280:-2" $ENC saida.mp4

# Horizontal -> vertical 9:16 recortando o centro (preenche a tela)
ffmpeg -i entrada.mp4 -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1" $ENC vertical.mp4

# Horizontal -> vertical 9:16 sem cortar nada, com fundo desfocado
ffmpeg -i entrada.mp4 -filter_complex \
 "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=20:5[bg]; \
  [0:v]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]" \
 -map "[v]" -map 0:a? $ENC vertical_blur.mp4

# Recortar região manualmente: crop=largura:altura:x:y
ffmpeg -i entrada.mp4 -vf "crop=800:800:100:50" $ENC recorte.mp4
```

## Velocidade

```bash
# 2x mais rápido (vídeo e áudio)
ffmpeg -i entrada.mp4 -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" -map "[v]" -map "[a]" $ENC rapido.mp4

# Câmera lenta 0.5x
ffmpeg -i entrada.mp4 -filter_complex "[0:v]setpts=PTS*2[v];[0:a]atempo=0.5[a]" -map "[v]" -map "[a]" $ENC lento.mp4
```

`atempo` aceita 0.5–100 por filtro; para 0.25x encadeie `atempo=0.5,atempo=0.5`.

## Áudio

```bash
# Extrair áudio em MP3
ffmpeg -i entrada.mp4 -vn -c:a libmp3lame -q:a 2 audio.mp3

# Remover o áudio
ffmpeg -i entrada.mp4 -an -c:v copy mudo.mp4

# Trocar o áudio por uma música (corta no fim do mais curto)
ffmpeg -i entrada.mp4 -i musica.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest saida.mp4

# Música de fundo mixada com a voz original (música a 20%)
ffmpeg -i entrada.mp4 -i musica.mp3 -filter_complex \
 "[1:a]volume=0.2[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=2[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k saida.mp4

# Normalizar volume (padrão de redes sociais, -14 LUFS)
ffmpeg -i entrada.mp4 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v copy -c:a aac -b:a 160k normalizado.mp4

# Fade in/out de áudio e vídeo (1s no início, 1s antes do fim; DUR = duração total)
ffmpeg -i entrada.mp4 -vf "fade=t=in:st=0:d=1,fade=t=out:st=$(echo "$DUR-1" | bc):d=1" \
 -af "afade=t=in:st=0:d=1,afade=t=out:st=$(echo "$DUR-1" | bc):d=1" $ENC fade.mp4
```

## Legendas

```bash
# Queimar legenda .srt no vídeo (sempre visível)
ffmpeg -i entrada.mp4 -vf "subtitles=legenda.srt:force_style='FontName=DejaVu Sans,FontSize=18,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Alignment=2,MarginV=40'" $ENC legendado.mp4

# Legenda como faixa selecionável (não queima; MP4 usa mov_text)
ffmpeg -i entrada.mp4 -i legenda.srt -map 0 -map 1 -c copy -c:s mov_text -metadata:s:s:0 language=por saida.mp4
```

Formato `.srt`:

```
1
00:00:01,000 --> 00:00:03,500
Primeira linha da legenda

2
00:00:04,000 --> 00:00:06,000
Segunda legenda
```

Se o caminho da legenda tiver `:` ou `'`, copie-a para um nome simples antes (o filtro `subtitles` interpreta esses caracteres). Para vídeo vertical, use `FontSize` maior (~12–14 já fica grande porque a escala é relativa a 288px de altura) e `MarginV` maior.

## Texto, marca d'água e logo

```bash
# Texto fixo no topo
ffmpeg -i entrada.mp4 -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='Meu título':fontcolor=white:fontsize=48:box=1:boxcolor=black@0.5:boxborderw=12:x=(w-text_w)/2:y=60" $ENC texto.mp4

# Texto só entre 2s e 5s: acrescente  :enable='between(t,2,5)'

# Logo PNG no canto inferior direito, 15% da largura do vídeo, 70% opaco
ffmpeg -i entrada.mp4 -i logo.png -filter_complex \
 "[1:v][0:v]scale2ref=w=main_w*0.15:h=ow/mdar[logo][base];[logo]format=rgba,colorchannelmixer=aa=0.7[l];[base][l]overlay=W-w-20:H-h-20" $ENC marca.mp4
```

Encontre fontes disponíveis com `fc-list | grep -i dejavu`. Escape `:` e `'` dentro de `text=` (`\:` e `'\''`), ou use `textfile=arquivo.txt`.

## Comprimir

```bash
# Mais leve mantendo boa qualidade (CRF maior = menor arquivo; 23–28 é razoável)
ffmpeg -i entrada.mp4 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart menor.mp4

# Atingir um tamanho alvo (ex.: 15 MB) — bitrate_video_kbps = 15*8192/duracao_s - 128
ffmpeg -y -i entrada.mp4 -c:v libx264 -b:v ${KBPS}k -pass 1 -an -f null /dev/null && \
ffmpeg -i entrada.mp4 -c:v libx264 -b:v ${KBPS}k -pass 2 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart alvo.mp4
```

O modo 2 passes cria `ffmpeg2pass-0.log*` na pasta atual; apague esses arquivos ao terminar.

Diminuir também a resolução (`-vf scale=1280:-2`) é a forma mais eficaz de reduzir muito o tamanho.

## Converter formatos

```bash
ffmpeg -i entrada.mov $ENC saida.mp4              # MOV/MKV/AVI -> MP4
ffmpeg -i entrada.mp4 -c:v libvpx-vp9 -crf 32 -b:v 0 -c:a libopus saida.webm
ffmpeg -i entrada.mkv -c copy saida.mp4           # só troca o contêiner, se os codecs forem compatíveis
```

## GIF e miniaturas

```bash
# GIF de boa qualidade (paleta), 480px, 12 fps, trecho de 3s a 6s
ffmpeg -ss 3 -t 3 -i entrada.mp4 -filter_complex \
 "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" animacao.gif

# Miniatura (um quadro em 00:00:05)
ffmpeg -ss 5 -i entrada.mp4 -frames:v 1 -q:v 2 thumb.jpg

# Um quadro a cada 10s (para revisar o vídeo)
ffmpeg -i entrada.mp4 -vf "fps=1/10,scale=480:-1" quadro_%03d.jpg
```

Para conferir visualmente uma edição, extraia um ou mais quadros e abra a imagem.

## Outros ajustes rápidos

```bash
ffmpeg -i entrada.mp4 -vf "transpose=1" $ENC girado.mp4        # girar 90° horário (2 = anti-horário)
ffmpeg -i entrada.mp4 -vf "hflip" $ENC espelhado.mp4           # espelhar
ffmpeg -i entrada.mp4 -vf "eq=brightness=0.05:contrast=1.1:saturation=1.2" $ENC cor.mp4
ffmpeg -i entrada.mp4 -vf "deshake" $ENC estabilizado.mp4      # estabilização simples
ffmpeg -loop 1 -t 5 -i imagem.jpg -i audio.mp3 -vf "scale=1080:-2,format=yuv420p" -shortest $ENC img_video.mp4  # imagem + áudio -> vídeo
```

## Problemas comuns

- **"height not divisible by 2"**: use `scale=LARGURA:-2` (não `-1`) ou adicione `pad=ceil(iw/2)*2:ceil(ih/2)*2`.
- **Vídeo não toca no iPhone/WhatsApp**: falta `-pix_fmt yuv420p` ou o codec não é H.264; reencode com `$ENC`.
- **Áudio dessincronizado após concat com `-c copy`**: os arquivos têm parâmetros diferentes; use o filtro concat.
- **`-map 0:a` falha**: o vídeo não tem áudio; use `-map 0:a?` (o `?` torna opcional).
- **Vídeo de celular aparece deitado**: o ffmpeg aplica a rotação automaticamente ao recodificar; com `-c copy` a rotação fica só nos metadados.
- **Arquivos grandes/longos**: use `-preset veryfast` para testar e `medium`/`slow` na versão final.
