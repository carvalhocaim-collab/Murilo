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
`REFERENCIAS_ORIGINAIS/folha_expressoes_corrigida.png`. `01`–`08` e `10` **ainda têm o
fundo escuro** (viram "cartão" nos scripts). `00_confuso_perfil_transparente.png` e
`09_abraco_achilles.png` têm fundo transparente.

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
| `09_abraco_achilles` | abraçando o Achilles (pelagem corrigida) | momento fofo, fim de episódio, agradecimento |
| `10_entao_ta_bom` | óculos pixelados, "Então tá bom, né?" | ironia, aceitar a derrota com estilo |

Quando uma fala do Muhlipe pedir uma emoção que não está no catálogo, **não invente
uma nova arte**: use a mais próxima e anote o pedido em "Expressões faltando" abaixo.

## Achilles (personagem secundário)

O gato do Muhlipe. Deve manter as **características visuais reais** do gato,
confirmadas pelo Muhlipe em 2026-12-09.

Aparência oficial (não pode mudar):

- Pelagem **marrom e creme** no corpo (`#805C44`, clareando para creme `#ECDFD1`).
- **Rosto e orelhas marrom-escuros** (`#462D22`), com **máscara escura** no rosto.
- **Peito, focinho e patas brancos** (`#ECDFD1`).
- **Olhos azuis** (`#709BB5`).
- **Faixa branca** no meio da testa descendo até o nariz.
- Interior das orelhas rosado; nariz rosa.

Estilo: o mesmo do Muhlipe (contorno preto grosso, textura de giz, cores chapadas).

> ⛔ **Versão incorreta, não usar:** Achilles **preto e branco ("tuxedo") com olhos
> pretos**. Era o gato da primeira folha de expressões. Foi removido dos assets e da
> folha de referência. Se aparecer em algum material antigo, substitua.

Arquivos oficiais em `assets/ACHILLES/expressoes/` (PNG com fundo transparente):

| Arquivo | Expressão | Usar quando… |
|---|---|---|
| `achilles_01_feliz` | olhos fechados, boca aberta, "ACHILLES!", coração | o Achilles aparece/é chamado, alegria |
| `achilles_02_dormindo` | enrolado dormindo, "zzz", coração | trecho calmo, pausa, fim de sessão longa |
| `achilles_03_curioso` | olhos azuis arregalados, "?" | algo estranho na tela, "o que foi isso?" |

Como foram feitos: são os desenhos da folha original (mesmo traço do Muhlipe)
**recoloridos** digitalmente para a pelagem correta, com a faixa branca acrescentada.
Não são desenhos novos. Quando houver arte refeita à mão pelo artista, ela substitui
estes arquivos com o mesmo nome.

Alternativa em `assets/ACHILLES/alternativa_traco_esbocado/` (`achilles_b_*`,
`abraco_achilles_b`): cores corretas, mas traço mais esboçado, diferente do Muhlipe.
Usar só se o Muhlipe preferir. O `montar_capa.py` e o `sobrepor_expressoes.py` não
procuram nessa pasta (para usar, passe o caminho do arquivo).

Referências: `REFERENCIAS_ORIGINAIS/achilles_referencia_cores.png` (cores corretas) e
`assets/ACHILLES/achilles_folha_conferencia.png` (antes/depois e teste de transparência).
Foto real do gato: **ainda não recebida**. Quando chegar, salvar como
`REFERENCIAS_ORIGINAIS/achilles_foto.jpg` e conferir as artes contra ela.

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
2. Foto real do Achilles em `REFERENCIAS_ORIGINAIS/achilles_foto.jpg` e, se possível,
   redesenho à mão das expressões dele com a pelagem correta.
3. Fonte manuscrita parecida com as letras dos desenhos em `assets/FONTES/`.

## Expressões faltando

(anote aqui, com data e episódio, as emoções pedidas que não existem no catálogo)

- (nenhuma ainda)
