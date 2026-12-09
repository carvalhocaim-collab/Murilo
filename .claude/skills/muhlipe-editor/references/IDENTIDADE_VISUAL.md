# Identidade visual — Muhlipe e Aquiles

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

Arquivos em `assets/MUHLIPE/expressoes/`. Os recortes `01`–`08` e `10` vêm da folha
`REFERENCIAS_ORIGINAIS/folha_expressoes_muhlipe.png` e **ainda têm o fundo escuro**
(viram "cartão" nos scripts). `00_confuso_perfil_transparente.png` e
`09_abraco_aquiles.png` têm fundo transparente.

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
| `09_abraco_aquiles` | sorrindo de olhos fechados, abraçando o Aquiles | momento fofo, fim de episódio, agradecimento |
| `10_entao_ta_bom` | óculos pixelados, "Então tá bom, né?" | ironia, aceitar a derrota com estilo |

`09_abraco_aquiles` vem do desenho oficial do Aquiles; nele o Muhlipe tem o traço desse
desenho (um pouco mais esboçado que a folha). Os gatos que aparecem em
`folha_expressoes_muhlipe.png` são uma recoloração aproximada e **não** servem de
referência para o Aquiles. Use essa folha só para o Muhlipe.

Quando uma fala do Muhlipe pedir uma emoção que não está no catálogo, **não invente
uma nova arte**: use a mais próxima e anote o pedido em "Expressões faltando" abaixo.

## Aquiles (personagem secundário)

O gato do Muhlipe. O nome é **Aquiles**: é assim que se escreve em legendas, títulos,
capas e textos.

**Referência oficial:** `REFERENCIAS_ORIGINAIS/aquiles_referencia_oficial.png`.
O Muhlipe confirmou em 2026-12-09: "ele é exatamente assim". Toda arte do Aquiles
precisa bater com esse desenho.

Aparência (cores medidas no desenho oficial):

- Corpo **marrom** (`#5A3C2D`) com áreas **creme** (`#EDDFD2`).
- **Rosto e orelhas marrom-escuros** (orelha `#553E3A`), com **máscara escura** em
  volta dos olhos (`#261C18`).
- **Peito, focinho e patas brancos** (`#EFE1D5`).
- **Olhos azuis** (`#709BB5`) com pupila preta e brilho.
- **Faixa branca** no meio da testa descendo até o nariz.
- Interior das orelhas e nariz rosados (`#D56F75`).
- Traço: contorno escuro grosso, textura de lápis/pincel, contorno externo cinza-claro fino.

> ⛔ **Não usar:** gato **preto e branco ("tuxedo") com olhos pretos**. Era o da primeira
> folha de expressões e está errado. Também não usar a versão recolorida dele que foi
> testada antes desta referência.

Arquivos oficiais em `assets/AQUILES/expressoes/` (PNG com fundo transparente,
recortados do desenho oficial, sem nenhuma alteração na arte):

| Arquivo | Expressão | Usar quando… |
|---|---|---|
| `aquiles_01_feliz` | olhos fechados, boca aberta, corações | o Aquiles aparece, alegria |
| `aquiles_02_dormindo` | enrolado dormindo na almofada, "zzz" | trecho calmo, pausa, fim de sessão longa |
| `aquiles_03_curioso` | olhos azuis arregalados, "?" | algo estranho na tela, "o que foi isso?" |

> ⚠️ O desenho `aquiles_01_feliz` traz escrito à mão **"ACHILLES!"**, com outra grafia.
> Como a arte não pode ser alterada, evite essa expressão quando o nome escrito errado
> chamar atenção (por exemplo, em capas) até existir uma versão com "AQUILES!".

Conferência de transparência e aparência: `assets/AQUILES/aquiles_folha_conferencia.png`.

## O que pode e o que não pode

Há dois usos diferentes do personagem:

**1. Nos vídeos (expressões):** a arte oficial é usada **sem alteração**.

| Pode | Não pode |
|---|---|
| redimensionar, girar levemente (±5°), espelhar se o texto da arte não inverter | redesenhar, mudar cor de pele, cabelo, roupa ou óculos |
| contorno de adesivo creme (`#F6EEDE`), sombra, cartão arredondado | filtros que mudem o estilo (neon, 3D, realista, anime) |
| posicionar onde não cubra o HUD | inventar uma expressão nova "parecida" |

Espelhar: não espelhe `02_irritado_ha`, `10_entao_ta_bom` nem as artes com texto.

**2. Nas capas (ilustração cinematográfica):** o Muhlipe é **reinterpretado** para o
universo de cada jogo: roupa, pose, luz e acessórios podem mudar. Cabelo, óculos, pele,
barba e traços do rosto não. Regras completas em `DIRECAO_DE_CAPAS.md`. Ilustração
feita por IA ou artista só vale depois de passar no checklist de identidade e ser
aprovada pelo Muhlipe.

## Próximos passos para os assets

1. **PNGs transparentes originais**: o ideal é exportar cada expressão do arquivo de
   desenho com fundo transparente e colocá-la em `assets/MUHLIPE/expressoes/` com o
   mesmo nome. Isso melhora muito vídeos e capas.
2. Versão de `aquiles_01_feliz` com o texto "AQUILES!" (pedir ao artista).
3. Fonte manuscrita parecida com as letras dos desenhos em `assets/FONTES/`.

## Expressões faltando

(anote aqui, com data e episódio, as emoções pedidas que não existem no catálogo)

- (nenhuma ainda)
