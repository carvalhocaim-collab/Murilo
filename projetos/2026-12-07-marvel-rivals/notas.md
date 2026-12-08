# Marvel Rivals (PS5): gravação de 29:38

Análise da gravação para escolher os cortes. Tempos no formato min:seg da gravação original.

## Partidas
| Partida | Trecho | Herói | Resultado |
|---|---|---|---|
| 1: partida rápida | 1:45 a 12:28 | Angela | Vitória no tempo extra |
| 2: ranqueada | 19:56 a 29:38 | Emma Frost (round 2: Capitão América) | Vitória, **17 abates / 5 mortes / 2 assistências**, rank Ouro I |

## Melhores momentos
| Tempo | O que acontece | Virou |
|---|---|---|
| 11:35 a 12:25 | Contagem final (20 s), TEMPO EXTRA, sequência de 5 nocautes de Angela e VITÓRIA | Short 1 |
| 22:24 a 22:53 | Luta caótica no ponto e sequência de 5 nocautes de Emma Frost (replay em câmera lenta) | Short 2 |
| 23:16 a 23:20 | Fim do round 1: ponto CAPTURADO pelo nosso time | Shorts 2 e 3 |
| 20:16 a 20:31 | Abate duplo + sequência de 5 nocautes (round 1) | Short 3 (resumo) |
| 27:38 a 27:47, 27:58 a 28:07 | Abates do round 2 (Emma Frost) | Short 3 (resumo) |
| 29:13 a 29:29 | Os 2 pontos capturados, VITÓRIA + placar (17/5/2) | Short 3 (resumo) |
| 29:34 a 29:38 | Tela do rank: Ouro I, +30 pontos | Short 3 (resumo) |
| 5:55 a 6:01 | Abate duplo de Angela | reserva para outro Short |

## Vídeo longo (as 2 partidas, ~18:40)
Roteiro em `roteiro.json`. Foram cortados: os ~6 s de tela de morte/renascer depois de cada morte (a reação fica), a troca de herói e a espera entre os rounds.

Capítulos para a descrição do YouTube:
```
0:00 Gancho
0:24 Partida rápida de Angela
10:19 Ranqueada de Emma Frost
13:41 Round 2: Capitão América
18:00 Resultado: vitória e Ouro I
18:21 Final
```

## Comandos
```
python3 ferramentas/video/longo.py gravacao.mp4 projetos/2026-12-07-marvel-rivals/roteiro.json --saida saida/video-longo.mp4 --pasta saida/partes
python3 ferramentas/video/short.py gravacao.mp4 --inicio 695.5 --fim 744.95 --congelar 1.5 \
  --texto "0-6.5|FALTAVAM 20 SEGUNDOS PRA ACABAR...||caixa|desce" ... --saida saida/short-1-tempo-extra.mp4
python3 ferramentas/video/short.py gravacao.mp4 --trechos "1344.5-1373.5,1363-1367@0.5,1396.2-1400.6" --congelar 1.2 ... --saida saida/short-2-emma-frost-sequencia.mp4
python3 ferramentas/video/short.py gravacao.mp4 --congelar 1.5 \
  --trechos "1216-1231,1396.2-1400.6,1658-1667,1678-1687,1753.5-1760.3,1763-1769,1774.4-1777.9" ... --saida saida/short-3-resumo-ranqueada.mp4
```

## Shorts: versão 2 (mais longos)
O criador achou que as cenas passavam rápido demais. Na versão 2 cada trecho fica mais tempo na tela, o Short 2 ganhou replay em câmera lenta e os finais ficam parados por ~1,5 s.

| Short | Duração | Textos de cima (na ordem) |
|---|---|---|
| 1: tempo extra | ~51 s | FALTAVAM 20 SEGUNDOS PRA ACABAR... / E A ANGELA NO MEIO DA BRIGA / SEGURA... SEGURA... / O RELÓGIO ZEROU... / ...MAS FOI PRO TEMPO EXTRA! / 5 NOCAUTES SEGUIDOS NO TEMPO EXTRA / E NO FINAL... / VITÓRIA NO TEMPO EXTRA! |
| 2: caos na ranqueada | ~43 s | QUANDO A RANQUEADA VIRA UM CAOS... / E EU DE EMMA FROST NO MEIO / TIRO, ESCUDO E EXPLOSÃO PRA TODO LADO / AÍ, NO MEIO DA BAGUNÇA... / SEQUÊNCIA DE 5 NOCAUTES! / DE NOVO, EM CÂMERA LENTA / E O PONTO FICOU COM A GENTE |
| 3: resumo da ranqueada | ~55 s | FIZ 17 ABATES NUMA RANQUEADA / COMEÇOU A BRIGA PELO PONTO... / ABATE DUPLO! / E SEQUÊNCIA DE 5 NOCAUTES / ROUND 1: PONTO NOSSO / ROUND 2 E OS ABATES NÃO PARARAM / UM ATRÁS DO OUTRO... / 2 ROUNDS, 2 PONTOS / VITÓRIA! / 17 ABATES E SÓ 5 MORTES / OURO I E +30 PONTOS NO RANK |

Conferido na tela: o cronômetro em 0:22 aos 11:35 e o TEMPO EXTRA aos 11:57. O banner "SEQUÊNCIA DE 5 NOCAUTES!" aparece aos 12:06, 20:27 e 22:46. A tela "CAPTURADO" do round 1 aparece aos 23:19 e a dos 2 pontos aos 29:13 (sem 3º round, ou seja, 2 a 0). O placar final dá 17/5/2. A tela do rank mostra Ouro I com 14/100 e +30. Evite 29:31 a 29:33, que é a carta de MVP de outro jogador (Mahina_sl), e 12:26 em diante na partida 1, que é o MVP do Valentin53.
