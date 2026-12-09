# Direção de capas (thumbnails)

Cada episódio tem uma capa própria, com proposta visual ligada ao jogo e ao momento
principal do vídeo. O Muhlipe participa da composição de forma natural e sempre no
estilo das ilustrações oficiais.

## Princípios

1. **Um momento, uma ideia.** A capa promete o melhor momento real do episódio.
   Nada de prometer o que não acontece no vídeo.
2. **O jogo é reconhecível**: o fundo é um quadro da própria gameplay do episódio
   (ou arte nova feita para a capa, se aprovada).
3. **O Muhlipe reage ao que está na cena**: a expressão combina com o momento
   (chocado com a explosão, irritado com a morte, confiante com o clutch).
4. **Estilo dos desenhos, não "gamer neon"**: contorno preto grosso, cores chapadas
   e quentes, cara de adesivo desenhado à mão. Sem brilho neon, glitch, raios ou
   setas vermelhas genéricas como padrão.
5. **Lê em tamanho pequeno**: a capa aparece com ~320 px de largura. Conferir sempre
   o arquivo `_mini.png`.

## Composição base (1280x720)

- Personagem em um lado ocupando ~75–85% da altura, levemente girado (±3°), com
  contorno de adesivo creme. Pode "sair" da borda de baixo.
- Texto do outro lado, 2–5 palavras, no máximo 2 linhas, MAIÚSCULAS, branco/creme
  com contorno preto grosso e sombra deslocada na cor de destaque do tema.
- Fundo escurecido em degradê atrás do texto para dar leitura, sem esconder o jogo.
- Selo opcional pequeno no canto (nome do jogo ou número do episódio).
- Nada importante no canto inferior direito (o YouTube coloca a duração ali).

## Por jogo

Os temas de `montar_capa.py` mudam só as cores de destaque. O que torna a capa
"daquele jogo" é a **cena escolhida** e os elementos do universo.

| Jogo | Cena de fundo | Elementos que combinam | Cores (`--tema`) |
|---|---|---|---|
| **GTA** | perseguição, explosão, carro capotado, estrelas de procurado, pôr do sol na cidade | dinheiro, polícia, carros, "WASTED/BUSTED" que aconteceu de verdade no episódio | `gta`: laranja pôr do sol + verde dinheiro |
| **Marvel Rivals** | luta de equipe, ultimate, herói usado na partida, tela de vitória/derrota | o herói que o Muhlipe jogou, efeitos de poder, clima de HQ | `marvel-rivals`: vermelho + amarelo HQ |
| **Valorant** | clutch, ace, spike, agente usado, mapa reconhecível | placar real do round, habilidade marcante, a arma da jogada | `valorant`: vermelho + creme |
| **Outros** | o momento mais reconhecível do jogo | identidade do próprio jogo (paleta, símbolo, cenário) | `padrao`: magenta do rubor + verde da camiseta |

Para jogos novos: estude 2–3 quadros do episódio, identifique a paleta e o elemento
mais icônico, e proponha um tema novo (adicione a `TEMAS` em `montar_capa.py`
depois que o Muhlipe aprovar).

Logos e artes oficiais dos jogos: só use se o Muhlipe fornecer e quiser usar.
O padrão é o quadro da própria gameplay. Nunca copie capa de outro criador.

## Texto

- Fala ou reação **real** do episódio, ou uma descrição honesta do momento.
  Ex.: "ELE NÃO VIU ISSO", "CLUTCH 1v4?", "O PIOR MOTORISTA DE LOS SANTOS".
- Não repetir o título do vídeo palavra por palavra: título e capa se completam.
- Fonte atual: Inter Black (pode ser trocada por uma manuscrita em `assets/FONTES/`,
  que combina mais com as letras dos desenhos).

## Como produzir

**Caminho A: montagem (disponível agora)**

```bash
python3 scripts/montar_capa.py --video GRAVACAO.mp4 --tempo 12:34 \
  --expressao chocado --texto "ELE NÃO|VIU ISSO" --tema gta --selo "GTA" \
  --lado direita --saida PROJETO/capas/capa_a.jpg
```

Gere **2 ou 3 variações** (outro quadro, outra expressão, outro texto), mostre as três
lado a lado com as miniaturas, explique a ideia de cada uma e deixe o Muhlipe escolher.

**Caminho B: arte nova (cena desenhada)**

Quando a capa pedir o Muhlipe *dentro* da cena (dirigindo o carro do GTA, com o
uniforme do herói etc.), isso exige ilustração nova. Claude não gera imagens. As
opções são:

1. **Artista** (melhor consistência): mandar as referências oficiais + o briefing abaixo.
2. **IA de imagem externa** com as referências anexadas. Risco: a IA muda o
   personagem (ex.: já houve uma versão do Aquiles com a pelagem errada). Toda imagem gerada precisa
   ser conferida com o checklist da IDENTIDADE_VISUAL antes de ser usada.

Briefing / prompt modelo (preencher entre colchetes):

```
Ilustração 16:9 para capa do YouTube. Personagem: o mesmo das imagens de referência
anexadas, sem nenhuma alteração: homem de pele marrom quente, cabelo preto
cacheado e volumoso, óculos retangulares de armação fina com reflexo que esconde os
olhos, barba rala, camiseta verde-oliva. Estilo idêntico às referências: contorno
preto grosso com textura de giz, cores chapadas, sombras magenta nas bochechas,
sem degradê, sem 3D, sem anime, sem neon. Expressão: [expressão do catálogo].
Cena: [momento real do episódio] no universo de [jogo], com [elementos].
Deixar o lado [esquerdo/direito] com espaço livre para texto.
```

A arte aprovada vai para `assets/THUMBNAILS/` e pode virar referência para as próximas.

## Checklist da capa

- [ ] O momento da capa existe no vídeo.
- [ ] Personagem fiel às referências (pele, cabelo, óculos, barba, camiseta).
- [ ] Se o Aquiles aparece, é igual a `aquiles_referencia_oficial.png` (marrom e creme,
      máscara escura, olhos azuis, faixa branca), nunca a versão preto e branco.
- [ ] Texto da capa escreve o nome como **Aquiles**.
- [ ] Texto lê bem no `_mini.png`.
- [ ] Canto inferior direito livre.
- [ ] JPG 1280x720 com menos de 2 MB.
