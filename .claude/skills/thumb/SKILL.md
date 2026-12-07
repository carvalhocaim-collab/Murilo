---
name: thumb
description: Cria uma thumbnail 1280x720 para o YouTube a partir de um print do jogo, com texto grande e as cores do canal. Use quando o criador pedir thumbnail ou capa de vídeo/live, ou mandar um print do jogo.
argument-hint: "[texto da thumbnail, opcional]"
---

# /thumb: thumbnail a partir de um print

1. **Ache a imagem.** Procure primeiro um arquivo que o criador enviou nesta conversa. Se não houver, olhe a pasta `entrada/` (rode `git fetch origin` antes e traga os arquivos novos de `entrada/` do branch padrão, porque o criador costuma enviar pelo site do GitHub). Se não achar, explique como enviar: no site do GitHub, abrir o repositório > pasta `entrada` > **Add file > Upload files**.
2. **Olhe a imagem** e veja onde está o "assunto" (monstro, inimigo, personagem). O texto vai para o lado **oposto**: `--lado esquerda` se o assunto estiver à direita, e vice-versa. Use `--lado baixo` só se o assunto estiver no alto e centralizado.
3. Se o criador não deu o texto, proponha **3 opções** de 2 a 5 palavras (curiosidade ou emoção, sem repetir o título do vídeo) e já gere com a melhor.
4. Rode:
   ```bash
   mkdir -p saida
   python3 ferramentas/thumbnail.py entrada/PRINT.jpg \
     --texto "EU NÃO ESTAVA PRONTO" --destaque "PRONTO" \
     --selo "PARTE 2" --lado esquerda --saida saida/thumb-NOME.png
   ```
   - Terror: cor padrão (vermelho). Tiro: `--cor "#19E68C"` (verde neon).
   - `--selo` é opcional: "PARTE 2", "AO VIVO", "FINAL"...
   - Evite texto importante no canto inferior direito, onde o YouTube mostra a duração do vídeo.
5. **Abra a imagem gerada e confira** se o texto cobre o assunto, está legível e se a palavra em destaque está certa. Ajuste e gere de novo se precisar.
6. Entregue a imagem ao criador como arquivo na conversa (não faça commit das imagens de `saida/`).
