# 7. O Claude no canal

O Claude funciona como a **equipe do canal**: produtor, roteirista, designer de thumbnail, editor e analista. Você joga e grava, e ele cuida do resto do trabalho.

## O que já está pronto

| O que você quer | Como pedir | Status |
|---|---|---|
| Ideias de lives, títulos, Shorts e séries | `/ideias` ou `/ideias Silent Hill 2` | ✅ |
| Textos para postar: título, descrição, legendas, hashtags, anúncio da live | `/post` + o que aconteceu no clipe | ✅ |
| Thumbnail a partir de um print do jogo | `/thumb` + o print | ✅ testado |
| Revisão da semana com os seus números | `/semana` + números ou prints | ✅ |
| Roteiro da live, pesquisa de jogos e tendências, dúvidas | é só pedir normalmente | ✅ |
| **Edição de vídeo** | veja abaixo | 🔜 depende de como os vídeos chegam até o Claude |

> 💡 O arquivo `CLAUDE.md` guarda todo o contexto do canal (nicho, console, as 5h por semana, os quadros). Toda conversa nova com o Claude Code neste repositório já começa sabendo disso.

---

## Frases prontas para pedir

- "Me dá 5 ideias de Short para a live de ontem. Aconteceu isso: ..."
- "Faz o roteiro da abertura e do encerramento da Sexta do Terror de Resident Evil 4."
- "Qual jogo de terror eu jogo no mês que vem? Quero algo curto."
- "Escreve o post da comunidade anunciando a live de sexta."
- "Olha esse print do YouTube Studio e me diz por que esse Short foi melhor."
- "Monta o calendário do mês com o que eu tenho de clipe guardado."
- "Esse título está bom? [título]. Me dá 3 opções melhores."

---

## Como mandar arquivos

- **Prints (thumbnail, números):** envie direto na conversa. Se não der, use o site do GitHub: abra o repositório > pasta `entrada` > **Add file > Upload files**. No celular, use o navegador e, se a opção não aparecer, ative "versão para computador".
- **Vídeos:** veja a próxima seção.

---

## Edição de vídeo: o que o Claude consegue fazer

O Claude edita usando o **ffmpeg**, um programa de edição por comandos. Com os vídeos em mãos, ele consegue:

- **Achar os sustos numa live de 2 horas:** procura os picos de volume (seus gritos 😅) e lista os minutos dos melhores momentos
- **Cortar o trecho e deixar vertical (9:16)**, com o jogo no centro e fundo desfocado
- **Colocar o texto-gancho** no topo e o seu @
- **Ajustar o volume**, para a voz não sumir atrás do jogo
- **Juntar vários sustos num compilado** ("os 10 sustos de Resident Evil 4")
- **Fazer os 3 Shorts da semana de uma vez**

### O desafio: o vídeo chegar até o Claude

| Situação | Como funciona |
|---|---|
| **Você tem computador** (PC ou notebook) | **Melhor caminho.** Você passa os vídeos do console/celular para o computador e abre o Claude Code nele (app Claude para computador). O Claude trabalha direto na pasta dos vídeos, sem limite de tamanho, inclusive com a live inteira. |
| **Só celular** | Clipes curtos dá para mandar pelo site do GitHub, que aceita **até 25 MB por arquivo**. A live inteira não cabe. Nesse caso, o **CapCut continua sendo o seu editor**, e o Claude cuida de ideias, textos, thumbnails e análise. |

**Legendas automáticas:** por enquanto, use as do CapCut, que são grátis e boas. Para o Claude gerar legendas, seria preciso liberar um acesso extra de internet no ambiente dele (você aprovaria na hora).

---

## O que o Claude **não** faz

- **Não joga, não grava e não posta por você.** Ele também não pede nem usa as senhas das suas contas.
- **Não "assiste" ao vídeo como uma pessoa.** Ele vê quadros (imagens) do vídeo e analisa o som. Ele sugere os momentos, mas **a escolha final é sua**: você sabe o que foi engraçado.
- **Não desenha arte do zero.** As thumbnails são montadas a partir dos seus prints. Logo e banner continuam no Canva.
- **Não lembra das conversas antigas sozinho.** A memória do canal é **este repositório**: o `CLAUDE.md` e o `modelos/acompanhamento-semanal.md`. O que for importante, peça para salvar aqui.
