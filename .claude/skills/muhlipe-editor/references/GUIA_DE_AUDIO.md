# Guia de áudio

A voz do Muhlipe é o que conduz o vídeo. Regra de ouro: **a voz sempre se entende; o
jogo dá clima sem competir.**

## Primeiro: quantas faixas tem a gravação?

```bash
scripts/inspecionar.sh GRAVACAO.mp4      # cada linha "audio:" é uma faixa
```

- **Uma faixa** (voz + jogo misturados): dá para equalizar e normalizar o conjunto,
  mas não dá para abaixar só o jogo. Separar a voz exigiria uma ferramenta de
  separação por IA (ex.: Demucs), que é pesada e ainda não está instalada.
- **Várias faixas** (recomendado): o OBS pode gravar a voz e o jogo separados.
  Em OBS → Configurações → Saída → Gravação, marque as faixas 1, 2 e 3; em
  Propriedades avançadas de áudio, deixe o microfone na faixa 2 e o jogo na faixa 3
  (a faixa 1 fica com a mistura, como reserva). Isso habilita tudo abaixo.

Nos scripts, `--faixa N` escolhe a faixa (0 = primeira). Para achar momentos, analise
a faixa **da voz**.

## Cadeia padrão (faixas separadas): testada

Ajuste `0:a:1` (voz) e `0:a:2` (jogo) para as faixas reais.

```bash
ffmpeg -i ep_cortado.mp4 -filter_complex \
 "[0:a:1]highpass=f=80,afftdn=nf=-25,acompressor=threshold=0.1:ratio=3:attack=5:release=150:makeup=2,aformat=channel_layouts=stereo,asplit[voz][chave]; \
  [0:a:2]volume=0.6[jogo];[jogo][chave]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[jogo_d]; \
  [voz][jogo_d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 ep_audio.mp4
```

O que cada parte faz:

| Etapa | Função | Ajuste fino |
|---|---|---|
| `highpass=f=80` | tira ronco/vibração da mesa | 60–100 Hz |
| `afftdn=nf=-25` | reduz chiado constante do microfone | -20 (mais forte) a -30 (mais suave); forte demais deixa a voz "metálica" |
| `acompressor` | equilibra fala baixa e grito | `ratio` 2–4 |
| `volume=0.6` no jogo | nível base do jogo | 0.4–0.8 |
| `sidechaincompress` | abaixa o jogo enquanto o Muhlipe fala (no teste, ~11 dB) | `ratio` maior = abaixa mais; `release` maior = volta mais devagar |
| `loudnorm=I=-14` | volume final no padrão do YouTube (-14 LUFS) | manter |

**Ordem das etapas:** o `aplicar_cortes.py` usa uma faixa só (`--faixa`). Com faixas
separadas, aplique a cadeia acima primeiro na gravação completa (o resultado é um MP4
de trabalho, na pasta do projeto, com uma faixa já mixada) e depois corte esse arquivo.

## Uma faixa só

```bash
ffmpeg -i ep_cortado.mp4 -af "highpass=f=80,acompressor=threshold=0.1:ratio=2.5:attack=5:release=200,loudnorm=I=-14:TP=-1.5:LRA=11" \
 -c:v copy -c:a aac -b:a 192k -ar 48000 ep_audio.mp4
```

Evite `afftdn` forte aqui: ele também "come" o som do jogo.

## Medir

```bash
ffmpeg -i ep_audio.mp4 -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness"   # alvo: -14 LUFS (±1)
ffmpeg -ss 120 -t 10 -i ep_audio.mp4 -af volumedetect -f null - 2>&1 | grep max_volume  # pico não deve passar de -1 dB
```

## Música e efeitos

- Música de fundo só com licença clara (Biblioteca de Áudio do YouTube ou similar).
  Registre a origem de cada faixa no projeto (`creditos.txt`).
- Música abaixo da voz (~-20 a -25 dB em relação à fala) e com ducking como o do jogo.
- Efeitos sonoros (boing, "vine boom", etc.): pontuais, e só se o Muhlipe aprovar o
  estilo. Não vire o padrão.

## Problemas comuns

- **Voz e jogo dessincronizados**: em geral a gravação tem taxa de quadros variável.
  Gere uma cópia de trabalho com fps constante (use o fps da gravação) e edite a cópia:
  `ffmpeg -i GRAVACAO.mp4 -map 0 -fps_mode cfr -r 60 -c:v libx264 -crf 18 -c:a aac -b:a 192k PROJETO/trabalho_cfr.mp4`
- **Clipping no grito**: o `loudnorm` com `TP=-1.5` segura picos; se ainda distorcer,
  o problema veio da gravação (ganho do microfone alto demais), e não tem conserto total.
- **Eco/ruído de teclado**: `afftdn` ajuda pouco; o ideal é ajustar na gravação
  (filtro de ruído/noise gate no próprio OBS).
