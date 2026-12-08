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
| 11:42 a 12:26 | Contagem final, TEMPO EXTRA e sequência de 5 nocautes de Angela | Short 1 |
| 22:32 a 22:52 | Ranqueada, ponto disputado, sequência de 5 nocautes de Emma Frost | Short 2 |
| 20:22 a 20:30, 27:39 a 27:45, 27:59 a 28:05 | Abates da ranqueada | Short 3 (resumo) |
| 29:17 a 29:28 | VITÓRIA + placar | Short 3 (resumo) |
| 29:34 a 29:38 | Tela do rank Ouro I | Short 3 (resumo) |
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
python3 ferramentas/video/short.py gravacao.mp4 --inicio 702.5 --fim 744.5 --texto "0-13.5|ÚLTIMOS SEGUNDOS DA PARTIDA...|SEGUNDOS" --saida saida/short-1.mp4
```
