# Referência oficial de Shorts: Muhlipe

> Definida pelo criador. Todo Short do canal segue este modelo. A ferramenta `ferramentas/video/short.py` já aplica o layout, as cores e os efeitos.

## Formato
- Vertical 9:16, **1080 × 1920**.
- **60 fps** quando a gravação original permitir.
- Duração variável, geralmente **entre 25 e 45 segundos**.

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
