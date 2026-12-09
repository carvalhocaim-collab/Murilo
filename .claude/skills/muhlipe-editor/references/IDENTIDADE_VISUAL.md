# Identidade visual — Muhlipe e Achilles

As artes em `assets/REFERENCIAS_ORIGINAIS/` são as **referências oficiais**. Tudo o que
aparece nos vídeos e capas sai delas. Nunca use um personagem genérico, avatar de
banco de imagens ou estética "gamer neon" como padrão.

## Muhlipe (personagem principal)

Representa o dono do canal, que não usa câmera. Aparece para reagir, não para narrar.

Traços que **não podem mudar**:

- Pele marrom quente (`#9A5840`), com sombras/rubor **magenta-vinho** (`#8B3252`) na
  testa, bochechas e pescoço.
- Cabelo **preto, cacheado e volumoso** (`#26211F`), com cachos desenhados como
  espirais e "C" soltos, fios escapando para fora da silhueta.
- **Óculos retangulares** de armação fina e escura, lentes com reflexo diagonal
  cinza/branco que esconde os olhos (os olhos só aparecem em reações fortes, como
  no susto).
- **Barba rala** no queixo e bigode fino.
- **Camiseta verde-oliva** (`#717948`) com dobras desenhadas em traço preto.

Estilo do desenho:

- Contorno preto grosso (`#050301`) com textura de giz/lápis, irregular, sem traço vetorial liso.
- Cores chapadas com leve granulado; sombras em blocos, sem degradê.
- Onomatopeias e símbolos feitos à mão: `?`, `!!`, `...`, `HÃ?`, rabiscos de estresse,
  veia de irritação rosa, brilho de estrela, corações rosa.
- Enquadramento de busto, em fundo escuro.

## Catálogo de expressões

Arquivos em `assets/MUHLIPE/expressoes/`. Os recortes `01`–`10` vêm da folha
`folha_expressoes_v1.png` e **ainda têm o fundo escuro** (viram "cartão" nos scripts).
Só `00_confuso_perfil_transparente.png` tem fundo transparente.

| Arquivo | Expressão | Usar quando… |
|---|---|---|
| `00_confuso_perfil_transparente` | confuso, "?" (foto do perfil) | não entendeu algo; padrão quando só cabe uma |
| `01_confuso` | confuso, "?" | algo estranho aconteceu no jogo |
| `02_irritado_ha` | irritado, "HÃ?" + mão aberta | morte injusta, bug, colega fez besteira |
| `03_pensativo` | mão no queixo, "..." | planejando, lendo pista, desconfiado |
| `04_chocado` | olhos arregalados, boca aberta, "!!" | susto, jogada absurda, plot twist |
| `05_entediado` | rosto apoiado na mão | espera, fila, trecho lento (combina com acelerar) |
| `06_confiante_oculos` | óculos escuros, joinha | jogada boa, "deixa comigo" |
| `07_estressado` | mãos na cabeça | perdendo, caos, tudo dando errado |
| `08_espiando` | só cabelo e óculos atrás da mesa | escondido, stealth, depois de vergonha |
| `09_abraco_achilles_v1` / `_v2` | abraçando o Achilles | momento fofo, fim de episódio, agradecimento |
| `10_entao_ta_bom` | óculos pixelados, "Então tá bom, né?" | ironia, aceitar a derrota com estilo |

Quando uma fala do Muhlipe pedir uma emoção que não está no catálogo, **não invente
uma nova arte**: use a mais próxima e anote o pedido em "Expressões faltando" abaixo.

## Achilles (personagem secundário)

O gato do Muhlipe. Deve manter as **características visuais reais** do gato.

> ⚠️ **Pendente de confirmação:** as duas referências recebidas mostram o Achilles
> diferente.
> - `v1` (folha principal): preto e branco "tuxedo", olhos pretos.
> - `v2` (`achilles_v2.png`): marrom-escuro (`#6C4938`) e branco (`#ECDFD1`), máscara
>   escura no rosto, **olhos azuis** (`#709BB5`), orelhas rosadas. O traço também é
>   diferente (mais esboçado), parecido com o de uma IA de imagem.
>
> Até o Muhlipe confirmar qual é a pelagem real (de preferência com uma foto do gato),
> **não use o Achilles em capas** e prefira a versão que ele indicar nos vídeos.
> Depois da confirmação, apague a versão errada ou marque-a como "não usar".

Arquivos em `assets/ACHILLES/expressoes/`: `v1_01_feliz`, `v1_02_dormindo`,
`v1_03_curioso`, `v2_01_feliz`, `v2_02_dormindo`, `v2_03_curioso`.

## O que pode e o que não pode

| Pode | Não pode |
|---|---|
| redimensionar, girar levemente (±5°), espelhar se o texto da arte não inverter | redesenhar, mudar cor de pele, cabelo, roupa ou óculos |
| contorno de adesivo creme (`#F6EEDE`), sombra, cartão arredondado | filtros que mudem o estilo (neon, 3D, realista, anime) |
| combinar uma expressão com o cenário do jogo | colocar o Muhlipe com roupa/arma/acessório que ele não tem na arte |
| pedir arte nova ao Muhlipe/artista com base nestas regras | gerar arte nova com IA e tratá-la como oficial sem aprovação |

Espelhar: não espelhe `02_irritado_ha`, `10_entao_ta_bom` nem as artes com texto.

## Próximos passos para os assets

1. **PNGs transparentes originais**: o ideal é exportar cada expressão do arquivo de
   desenho com fundo transparente e colocá-la em `assets/MUHLIPE/expressoes/` com o
   mesmo nome. Isso melhora muito vídeos e capas.
2. Confirmar a pelagem do Achilles (acima).
3. Fonte manuscrita parecida com as letras dos desenhos em `assets/FONTES/`.

## Expressões faltando

(anote aqui, com data e episódio, as emoções pedidas que não existem no catálogo)

- (nenhuma ainda)
