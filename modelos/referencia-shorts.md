# Referência oficial de Shorts: Muhlipe

> Definida pelo criador. Todo Short do canal segue este modelo. A ferramenta `ferramentas/video/short.py` já aplica o layout, as cores e os efeitos.

## Formato
- Vertical 9:16, **1080 × 1920**.
- **60 fps** quando a gravação original permitir.
- Duração geralmente **entre 40 e 60 segundos** (ajuste pedido pelo criador em 08/12/2026: as cenas precisam de tempo para quem assiste entender o que está rolando).
- **Nada de cena relâmpago**: cada trecho fica pelo menos ~8 s na tela. Se a jogada principal for rápida demais, repita em **câmera lenta**.
- Até 60 s funciona do mesmo jeito no YouTube Shorts, TikTok e Reels.

## Layout
1. Gameplay horizontal **centralizada** (inteira, sem cortar as laterais).
2. Fundo ampliado e desfocado preenchendo o espaço vertical.
3. Títulos grandes na região de cima.
4. Identidade Muhlipe pequena embaixo: avatar do personagem cacheado + `@muhlipe`.
5. **Não esconder elementos importantes da interface do jogo** (placar de abates, vida, objetivo).

## Textos
- Fonte pesada e legível, em maiúsculas quando fizer sentido.
- **Branco** como cor principal.
- **Rosa** (`#FF3D9A`) como destaque da identidade Muhlipe.
- **Vermelho** (`#E0161B`) como destaque ocasional, para tensão e acontecimentos importantes.

## Título de cima: UMA frase fixa
Decisão do criador (08/12/2026): **uma frase só, fixa em cima do começo ao fim**. Nada de textos trocando durante o vídeo.

A frase é o gancho: precisa dar vontade de ver até o fim, não só descrever.
- **Ruim (só descreve):** "COMO FOI MINHA RANQUEADA DE EMMA FROST"
- **Bom (gancho):** "O RELÓGIO ZEROU... E A PARTIDA NÃO ACABOU", "QUANDO A RANQUEADA VIRA UM CAOS...", "FIZ 17 ABATES NUMA RANQUEADA"

Fórmulas: tensão com reticências, número logo de cara (conferido no placar), situação que todo mundo conhece, ou virada ("ZEROU... E NÃO ACABOU"). Até ~8 palavras, com 1 ou 2 palavras em destaque.

## Narrativa: o Short conta uma pequena história
1. **Contexto**: onde estou, o que está em jogo.
2. **Desenvolvimento**: a situação crescendo.
3. **Momento principal**: a jogada, o susto, a virada.
4. **Resultado**: vitória, derrota, reação, conclusão.

A história é contada pela própria gameplay e pelos efeitos (zoom, tremor, clarão, câmera lenta), não por textos trocando.

## Regras
- **Não repetir sempre os mesmos títulos, efeitos e transições.** Cada Short recebe a edição que combina com a história dele.
- **Não inventar resultados, estatísticas ou acontecimentos.** Todo texto precisa ser verdade na gameplay (confira no placar e na tela).
- Preservar a personalidade do criador e priorizar a clareza da gameplay.

## Recursos do `short.py`
| Recurso | Como usar | Quando |
|---|---|---|
| Destaque rosa | `--texto "0-5|FRASE|PALAVRA|rosa"` | padrão, identidade |
| Destaque vermelho | `...|vermelho` | tensão, perigo |
| Faixa rosa / vermelha | `...|caixa` / `...|caixa-vermelha` | contexto e resultado |
| Entrada do texto | 5º campo: `desce`, `sobe`, `lado`, `direto` | varie entre os textos |
| Zoom rápido | `--zoom 13.5-15.5:1.15` | o momento principal |
| Tela tremendo | `--tremor 23-24.5` | impacto, explosão, sequência |
| Clarão | `--flash 13.5` | virada, troca de trecho |
| Vários trechos | `--trechos "a-b,c-d"` | resumos e montagens |
| Câmera lenta (replay) | trecho com `@0.5`: `--trechos "1344-1373,1363-1367@0.5"` | jogada rápida demais para entender |
| Segurar o final | `--congelar 1.5` | deixar VITÓRIA, placar ou rank parados na tela |
