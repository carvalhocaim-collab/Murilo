---
name: semana
description: Revisão semanal do canal. Registra os números da semana, compara com as anteriores e diz o que manter e o que testar na próxima. Use quando o criador mandar números ou prints do YouTube Studio, TikTok ou Instagram, ou pedir a revisão da semana.
argument-hint: "[números da semana ou prints]"
---

# /semana: revisão semanal (15 min)

1. **Colete os números.** O criador pode colar em texto ou mandar prints (YouTube Studio, TikTok, Instagram). Se faltar algo importante, pergunte só isso:
   - Live feita? Pico e média de espectadores, duração, novos inscritos
   - Para cada Short: views no YouTube (e a % de "visualizado" vs. "deslizado"), TikTok e Reels
   - Totais: inscritos no YouTube, seguidores no TikTok e no Insta, horas de exibição (12 meses)
   - Nota de 1 a 5 para "gostei de fazer esta semana"
2. **Atualize** `modelos/acompanhamento-semanal.md`: preencha a linha da semana na tabela "Resumo geral" e acrescente um bloco "Semana X" com os detalhes.
3. **Analise** comparando com as semanas anteriores, em no máximo 5 tópicos curtos:
   - Qual Short foi melhor e **por quê** (gancho, jogo, formato, horário)
   - Se a live cresceu ou caiu
   - Em que fase do `05-plano-90-dias.md` o canal está e se está no ritmo
   - Se a nota de "gostei" caiu por 2 semanas seguidas, sugira simplificar ou trocar de jogo **antes** de qualquer outra coisa
4. **Recomende UM teste** para a próxima semana (uma mudança só, para saber o que fez diferença).
5. Faça commit (`Semana X: números e análise`) e push.
6. Termine com uma frase de incentivo **honesta**, baseada nos números. Nada de promessa.
