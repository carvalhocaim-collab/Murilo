# Direção de capas (thumbnails) — v2: ilustração cinematográfica

Adotada em 2026-12-09. Substitui a direção anterior ("adesivo sobre quadro da gameplay"),
que fica só como plano B (ver "Caminhos de produção").

## Conceito

Cada capa é uma **ilustração digital cinematográfica** em que o Muhlipe **vive dentro
do universo do jogo**: personagem integrado ao cenário, iluminação dramática, pose
expressiva e uma composição que conta o momento do episódio.

O Muhlipe é o protagonista visual da marca. Ele é **reinterpretado** para cada jogo
(roupa, pose, luz, acessórios), sem virar outra pessoa.

**Regra principal:** cada jogo tem uma ambientação própria, mas todas as capas parecem
do mesmo canal.

## O que é fixo e o que muda no Muhlipe

| Fixo (sempre) | Pode mudar |
|---|---|
| cabelo preto, cacheado e volumoso, com cachos soltos fora da silhueta | roupa, uniforme, armadura, acessórios do jogo |
| óculos retangulares de armação fina e escura, com reflexo nas lentes | pose, ângulo de câmera, enquadramento |
| pele marrom quente, rubor magenta nas bochechas | iluminação e cor da luz sobre ele |
| barba rala no queixo e bigode fino | expressão (dentro do que o momento pede) |
| traços do rosto (formato, nariz, proporções) | sujeira, suor, ferimentos leves, efeitos |
| verde-oliva como cor-assinatura (detalhe na roupa, quando combinar) | paleta geral da cena |

Os olhos normalmente ficam escondidos pelo reflexo dos óculos; aparecem em reações
fortes (susto, pavor, choque), por cima ou através das lentes, como na folha de
expressões. Isso vira um recurso de assinatura do canal.

**Aquiles** (opcional, só quando fizer sentido): sempre igual a
`assets/REFERENCIAS_ORIGINAIS/aquiles_referencia_oficial.png`: marrom e creme, máscara
escura, peito/focinho/patas brancos, olhos azuis e faixa branca. Pode estar em cena
(no ombro, escondido, dormindo, reagindo), mas nunca com a pelagem mudada.

## Linguagem visual (o que a referência de estilo ensina)

Referência: `assets/REFERENCIAS_ESTILO/estilo_cinematografico_01.jpg` (só local, não vai
para o git). Usar como **inspiração**, nunca copiar a composição, os personagens ou o
cenário.

- **Profundidade em 3 planos**: algo bem perto da câmera (mão, arma, objeto, desfocado
  ou cortado pela borda), o personagem no plano médio, a ameaça ou o contexto ao fundo.
- **Luz com intenção**: uma fonte principal forte e colorida (porta, lanterna, explosão,
  pôr do sol), contraluz recortando a silhueta, sombras duras e chapadas.
- **Ameaça ou contexto em silhueta**: o perigo do episódio aparece escuro, com poucos
  detalhes (olhos brilhando, contorno), e conta a história sem texto.
- **Perspectiva dinâmica**: câmera inclinada, baixa ou com grande-angular; nada frontal e parado.
- **Expressão exagerada e legível**: olhos arregalados, gotas de suor, boca tensa.
- **Paleta limitada**: 2–3 cores dominantes da cena + um acento quente (a pele, o rubor,
  um objeto vermelho) que puxa o olho para o rosto.
- **Pintura digital com cel shading**: formas de cor chapadas, pinceladas visíveis nos
  fundos, contornos suaves; não é foto, não é 3D.

O que une todas as capas do canal (assinatura):

1. O rosto do Muhlipe é sempre o ponto mais legível da imagem.
2. Óculos com reflexo + cabelo volumoso formam uma silhueta reconhecível mesmo pequena.
3. Um toque de verde-oliva e/ou magenta do personagem.
4. Mesma família de acabamento (pintura cinematográfica), mesma tipografia do título.

## Antes de criar (obrigatório)

1. **Jogo**: qual é.
2. **Conteúdo**: o que acontece no episódio (transcrição, decupagem, conversa com o Muhlipe).
3. **Momento principal**: o acontecimento real que a capa promete, **com o minuto em que
   aparece**. Sem momento verificado, não há capa.
4. **Papel do Muhlipe**: o que ele é na cena (sobrevivente, piloto de fuga, herói,
   vítima do bug, atirador no clutch…).
5. **Cena**: cenário, iluminação, pose, expressão, roupa, se o Aquiles entra.
6. **Proposta original**: 2 ideias de composição diferentes, descritas em 2–3 linhas,
   para o Muhlipe escolher antes de produzir.

Não invente acontecimentos. Exagero visual é permitido (é ilustração), mas a situação
precisa existir no vídeo: se ele fugiu de um inimigo, a capa pode dramatizar a fuga;
não pode mostrar um chefe que não aparece.

## Por jogo (pontos de partida)

Sugestões iniciais; ajustar ao episódio. O `briefing_capa.py` usa estes valores quando
nada for informado.

| Jogo | Papel típico do Muhlipe | Cenário | Luz | Roupa |
|---|---|---|---|---|
| **GTA** | criminoso/piloto em fuga, vítima do caos | rua de cidade ensolarada com palmeiras, carros, viatura | pôr do sol dourado, contraluz laranja | camisa aberta sobre a camiseta verde-oliva, jaqueta urbana |
| **Marvel Rivals** | herói em ação no meio da luta | arena destruída, destroços no ar, poderes | luz colorida do poder + contraluz | traje de herói **original** com verde-oliva e magenta, óculos mantidos |
| **Outlast** | sobrevivente fugindo ou escondido | corredor de hospício, porta entreaberta, ameaça em silhueta | visão noturna verde, lanterna fraca | camiseta verde-oliva suja, câmera filmadora na mão |
| **Valorant** | agente no clutch | site da spike, fumaça, habilidades | contraluz com partículas | roupa tática com detalhes verde-oliva |
| **Outros** | o que o episódio pedir | cenário mais reconhecível do jogo | coerente com o clima do jogo | adequada ao universo, com acento verde-oliva |

Personagens oficiais dos jogos podem aparecer como contexto (em silhueta, ao fundo),
nunca como protagonistas da capa. Não usar logos oficiais dentro da ilustração.

## Formato e texto

- 16:9, entrega em 1280x720 (arte gerada em resolução maior e reduzida).
- Composição forte e simples: deve funcionar com ~320 px de largura (`_mini.png`).
- **Texto opcional e curto** (0–4 palavras). A imagem conta a história; o texto só reforça.
  Nunca gerar texto dentro da ilustração (IA erra letras): aplicar depois com `montar_capa.py`.
- Deixar um terço da imagem mais calmo para o título, do lado oposto ao Muhlipe.
- Nada importante no canto inferior direito (duração do vídeo).
- Nome do gato, quando escrito: **Aquiles**.

## Caminhos de produção

Claude **não gera imagens**. Claude dirige: entende o episódio, propõe a cena, escreve o
briefing, confere o resultado e finaliza a capa.

**A. IA de imagem com referências** (rápido, menor custo)

1. `scripts/briefing_capa.py --jogo ... --momento "..." --minuto mm:ss --expressao "..." --saida PROJETO/capas/briefing.md`
2. Usar o prompt do briefing numa ferramenta que aceite **imagens de referência do
   personagem**, anexando as referências listadas no briefing.
3. Gerar várias opções, escolher as que passam no checklist de identidade.
4. Risco principal: a IA "deriva" o personagem (muda rosto, cabelo, tira os óculos).
   Com o tempo, as capas aprovadas viram referências extras e reduzem a deriva
   (`assets/THUMBNAILS/`).

**B. Artista** (mais consistente)

Mandar o briefing + referências. Pedir arquivo em camadas (personagem separado do
fundo), que também pode virar novas expressões para os vídeos.

**C. Montagem** (plano B, quando não houver ilustração a tempo)

`montar_capa.py --video ... --expressao ...`: quadro da gameplay + expressão oficial +
texto. Não segue a direção v2; usar só como provisório.

**Finalização (A ou B):**

```bash
python3 scripts/montar_capa.py --arte ARTE.png --texto "NÃO OLHA|PRA TRÁS" --lado direita \
  --saida PROJETO/capas/capa_final.jpg
```

Ajusta para 1280x720, aplica o título (opcional) e gera `capa_final_mini.png`.

## Checklist de aprovação

Conteúdo
- [ ] O momento da capa existe no vídeo (minuto anotado no briefing).
- [ ] A capa não promete nada que o vídeo não entrega.

Identidade (comparar lado a lado com `muhlipe_perfil.jpg`)
- [ ] Cabelo preto, cacheado e volumoso.
- [ ] Óculos retangulares presentes.
- [ ] Pele marrom quente, barba rala e bigode fino; rosto reconhecível como o Muhlipe.
- [ ] Se o Aquiles aparece: idêntico à referência oficial.

Arte
- [ ] Muhlipe integrado ao cenário (luz e sombra da cena caem sobre ele; não parece recortado e colado).
- [ ] Profundidade, luz dramática, pose expressiva.
- [ ] Composição original (não copia a referência de estilo nem arte oficial).
- [ ] Sem texto/logos gerados pela IA, sem mãos ou rostos deformados.

Formato
- [ ] 1280x720, JPG < 2 MB, leitura clara no `_mini.png`, canto inferior direito livre.

Capa aprovada → copiar para `assets/THUMBNAILS/AAAA-MM-DD_jogo_assunto.jpg` (vira
referência para as próximas).
