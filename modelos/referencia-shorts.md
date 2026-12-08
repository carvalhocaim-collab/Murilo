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

## Títulos de cima: chamativos, mas verdadeiros
O título é o gancho: precisa dar vontade de ver até o fim, não só descrever o vídeo.
- **Ruim (só descreve):** "COMO FOI MINHA RANQUEADA DE EMMA FROST"
- **Bom (gancho):** "O RELÓGIO ZEROU... E A PARTIDA NÃO ACABOU", "QUANDO A RANQUEADA VIRA UM CAOS...", "FIZ 17 ABATES NUMA RANQUEADA"

Fórmulas que funcionam:
1. **Tensão com reticências**: "FALTAVAM 20 SEGUNDOS PRA ACABAR..." (a pessoa fica para ver o que aconteceu).
2. **Número logo de cara**: "FIZ 17 ABATES NUMA RANQUEADA" (só com número conferido no placar).
3. **Situação que todo mundo conhece**: "QUANDO A RANQUEADA VIRA UM CAOS..."
4. **Virada em duas partes**: um texto puxa ("O RELÓGIO ZEROU...") e o seguinte entrega ("...MAS FOI PRO TEMPO EXTRA!").

Frases curtas (até ~6 palavras), uma ideia por texto, trocando a cada fase da história.

## Narrativa: o Short conta uma pequena história
1. **Contexto**: onde estou, o que está em jogo.
2. **Desenvolvimento**: a situação crescendo.
3. **Momento principal**: a jogada, o susto, a virada.
4. **Resultado**: vitória, derrota, reação, conclusão.

Use chamadas visuais diferentes conforme a gameplay evolui (faixa colorida no contexto, texto grande no momento principal, faixa no resultado...).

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
