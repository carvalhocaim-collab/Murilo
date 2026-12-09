# Guia de edição — vídeo longo do Muhlipe

## Formato

- 16:9, 1920x1080 (ou a resolução da gravação, se for maior), mesmo fps da gravação.
- Gameplay ocupa a tela inteira. Nada de moldura, barra lateral ou "facecam" vazia.
- A voz do Muhlipe conduz o episódio. O jogo sustenta o clima.
- Saída: MP4, H.264, `yuv420p`, AAC 48 kHz, `+faststart`.

## O que procurar na gravação

Bons momentos costumam ter **reação na voz** junto com **algo na tela**:

- susto, grito, risada, xingamento censurável, silêncio seguido de "…não acredito";
- jogada muito boa ou muito ruim, morte, clutch, vitória/derrota;
- bug ou física absurda;
- interação engraçada com outros jogadores;
- comentário do Muhlipe que explica ou resume a situação.

`detectar_momentos.py` aponta picos de volume e silêncios. **São candidatos**: confira
cada um no quadro extraído, na transcrição ou perguntando. Momentos calmos e
engraçados (uma frase seca, uma ironia) não geram pico. Eles só aparecem na
transcrição ou assistindo.

## Cortes

Objetivo: manter o ritmo sem perder a naturalidade. O espectador precisa entender
o que está acontecendo.

| Situação | O que fazer |
|---|---|
| tela de carregamento, menu, fila | remover; se for curto e tiver fala boa, acelerar |
| deslocamento longo sem fala | acelerar 2–4x ou remover deixando 1–2 s de transição |
| silêncio > 3 s sem ação | remover (deixe ~0,3 s de respiro antes da próxima fala) |
| repetição (morreu e tentou de novo igual) | manter a 1ª e a que deu certo; resumir o meio |
| contexto necessário (objetivo, regra, placar) | manter, mesmo que lento |
| fala com informação pessoal, senha, chat com nome de terceiros | sinalizar ao Muhlipe antes de manter |

- Não corte no meio de uma palavra nem de uma risada.
- Não corte a reação: o momento engraçado é a **ação + a reação** (às vezes 2–3 s depois).
- Corte duro é o padrão. Transição só quando o tempo pula muito (ex.: "minutos
  depois…"), e nesse caso use um corte simples com texto curto, não efeito chamativo.
- Cada linha de `cortes.csv` precisa de um `motivo`. Isso vira o resumo para aprovação.

Ritmo alvo (ajustar conforme avaliação): um episódio de 1 h de gravação costuma virar
15–30 min. Não há meta fixa: o critério é "nenhum trecho chato, nenhum momento perdido".

## Expressões do personagem

As expressões substituem a câmera: aparecem quando a voz reage, por pouco tempo.

- **Duração**: 1,5–4 s (padrão ~2,5 s). Entra junto com a reação na voz.
- **Frequência**: pontual. Referência inicial de no máximo ~1 a cada 30–60 s em média,
  e nunca duas seguidas sem um respiro. Ajustar após avaliação.
- **Tamanho**: ~30% da altura do vídeo (`altura` 0.25–0.35 no CSV).
- **Posição**: um canto que **não cubra HUD importante** do jogo (mapa, vida,
  munição, killfeed, chat). Verifique o quadro antes. Pontos de partida:
  - GTA: minimapa fica no canto inferior esquerdo → usar `inf-dir`.
  - Valorant: minimapa no canto superior esquerdo, killfeed no superior direito,
    vida/arma embaixo → usar `inf-dir` ou `inf-esq` conferindo o quadro.
  - Marvel Rivals: vida embaixo à esquerda, habilidades embaixo à direita → conferir
    o quadro; muitas vezes `sup-dir` funciona melhor.
- **Escolha**: a expressão tem que bater com o que a voz demonstra (catálogo em
  IDENTIDADE_VISUAL.md). Não use expressão para "criar" uma reação que não houve.
- Os tempos de `expressoes.csv` são no vídeo **já cortado**. Se os cortes mudarem,
  recalcule as expressões.

## Legendas

- Fonte da verdade: a fala real (transcrição revisada). Nunca "melhore" a fala.
- Corrija só erros de transcrição. Gírias e palavrões ficam como foram ditos, a não
  ser que o Muhlipe peça para censurar.
- Até 2 linhas, ~42 caracteres por linha, 1–6 s por legenda.
- Nomes de jogos, personagens, armas e mapas com a grafia oficial.
- Vídeo longo: legenda **opcional**. Por padrão entregar o `.srt` separado (YouTube e
  CapCut aceitam) em vez de queimar na imagem. Queimar só se o Muhlipe pedir, e
  nesse caso em fonte legível, branca com contorno preto, sem cobrir o HUD.

## Textos na tela

Usar pouco: contexto ("3 horas depois"), nome de algo importante, piada visual curta.
Fonte grossa com contorno preto, combinando com as capas. Sem efeitos neon/glitch.

## Revisão antes de entregar

- [ ] Duração final e lista de cortes conferidas com o `cortes.csv` aprovado.
- [ ] Nenhuma expressão cobre HUD ou ação importante (conferir quadros).
- [ ] Áudio: voz clara, jogo sem abafar a voz, sem picos estourando (ver GUIA_DE_AUDIO).
- [ ] Início prende a atenção nos primeiros 30 s, sem enrolação.
- [ ] Sem informação pessoal exposta (chat, nomes, telas do sistema).
- [ ] Gravação original intacta (`origem.txt`).
