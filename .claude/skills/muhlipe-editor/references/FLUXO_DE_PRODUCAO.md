# Fluxo de produção — episódio longo

## Organização

```
GRAVACOES/                         <- originais; só leitura, nunca editados
projetos/2026-12-09_gta_assalto/   <- um por episódio (fora do git)
  origem.txt  info.txt  proxy.mp4  audio_voz.wav
  analise/momentos.md  analise/momentos.csv  analise/quadros/
  transcricao.srt                  <- quando houver transcrição
  cortes.csv  expressoes.csv
  render/ep_cortado.mp4  render/ep_audio.mp4  render/ep_final.mp4
  capas/capa_a.jpg  capa_a_mini.png ...
  notas.md                         <- contexto, decisões e feedback do Muhlipe
```

Nome da pasta: `AAAA-MM-DD_jogo_assunto`. A pasta `projetos/` está no `.gitignore`:
vídeos não vão para o GitHub.

## Etapas

| # | Etapa | Ferramenta | Sai daqui | Aprovação? |
|---|---|---|---|---|
| 1 | Preparar | `preparar_projeto.sh` | proxy, áudio, momentos candidatos | — |
| 2 | Contexto | conversa | `notas.md`: jogo, objetivo, quem joga junto, piadas internas | — |
| 3 | Transcrever | faster-whisper / whisper.cpp *(a instalar)* | `transcricao.srt` | — |
| 4 | Decupar | leitura de momentos + transcrição + quadros | `cortes.csv` com motivos + resumo | **sim** |
| 5 | Montar | `aplicar_cortes.py` | `render/ep_cortado.mp4` | — |
| 6 | Áudio | cadeia do GUIA_DE_AUDIO | `render/ep_audio.mp4` | ouvir trecho |
| 7 | Expressões | `expressoes.csv` + `sobrepor_expressoes.py` | `render/ep_final.mp4` | **sim** (lista antes do render) |
| 8 | Legendas | transcrição revisada | `ep_final.srt` | opcional |
| 9 | Capa | 2 ideias → `briefing_capa.py` → arte (IA/artista) → `montar_capa.py --arte` | `capas/` | **sim** (ideia e arte final) |
| 10 | Revisão | checklist do GUIA_EDICAO | — | — |
| 11 | Entrega | — | final + capa + srt (+ pacote CapCut) | — |
| 12 | Feedback | `notas.md` + "Registro de ajustes" do SKILL.md | regras atualizadas | — |

Sempre que possível, trabalhe primeiro no `proxy.mp4` (rápido) e só renderize a
versão final a partir da gravação original.

### Resumo de decupagem (modelo)

```
Episódio: GTA — assalto ao banco (gravação 1h12)
Proposta: 22 min

Mantidos (destaques)
- 03:10 explicação do plano (contexto)
- 18:42 perseguição + "NÃO NÃO NÃO" (pico P012)
...
Removidos
- 00:00–02:30 menu/carregamento
- 31:00–38:20 deslocamento sem fala (acelerado 4x → 1:50)
...
Dúvidas
- 44:10 você fala o nome de alguém no chat de voz. Manter?
```

## Entrega para o CapCut

O CapCut **não tem um formato de projeto aberto e documentado** (os rascunhos são
internos e mudam entre versões), então esta skill não gera projeto `.capcut`. Ela
entrega arquivos que o CapCut importa normalmente:

| Arquivo | Uso no CapCut |
|---|---|
| `ep_cortado.mp4` ou `ep_audio.mp4` (H.264) | linha do tempo principal, já decupada |
| expressões em PNG (transparentes, quando existirem) | sobreposição; arrastar para a trilha acima |
| `expressoes.csv` | lista de onde colocar cada expressão (tempos) |
| `ep_final.srt` | legendas: no CapCut desktop, importar pelo menu de legendas (confira se sua versão tem a opção) |
| `capas/*.jpg` | thumbnail para enviar no YouTube |

Fluxo híbrido sugerido: a skill faz o trabalho pesado (decupagem, cortes, áudio) e o
Muhlipe dá o acabamento no CapCut, se quiser.

## Onde rodar

Esta skill roda onde o Claude Code roda **e** onde as gravações estão.

- **No PC do Muhlipe (recomendado)**: as gravações longas (vários GB) já estão lá,
  e o render usa o processador/placa de vídeo da máquina. Precisa do Claude Code
  instalado (no Windows ele usa o Git Bash, que roda os scripts `.sh`), ffmpeg e
  Python com Pillow.
- **Sessão na nuvem (claude.ai/code)**: funciona para testes e capas, mas cada
  gravação precisa ser enviada, o espaço em disco é limitado e a máquina é apagada
  depois da sessão.

## Ferramentas

Situação na sessão em que a skill foi criada (2026-12-09). **Nada é instalado sem
aprovação.** No PC do Muhlipe, verificar de novo com `ffmpeg -version` e
`python -c "import PIL"`.

| Necessidade | Ferramenta | Situação | Custo | Requisitos | Benefício |
|---|---|---|---|---|---|
| cortar, juntar, áudio, render | **FFmpeg** | ✅ instalado aqui (6.1) | grátis | ~100 MB; no Windows: `winget install Gyan.FFmpeg` | base de tudo |
| capas, adesivos | **Python 3 + Pillow + numpy** | ✅ instalado aqui | grátis | `pip install pillow numpy` | montagem de capas e expressões |
| fontes | Inter Black (atual) | ✅ | grátis | — | texto das capas |
| fonte manuscrita | Google Fonts (ex.: Permanent Marker, Gochi Hand, Patrick Hand) | ❌ | grátis (licença OFL) | arquivo `.ttf` em `assets/FONTES/` | letras parecidas com as dos desenhos |
| transcrição local | **faster-whisper** | ❌ | grátis | Python; modelo de 0,5 GB (small) a 3 GB (large); CPU funciona, mas uma hora de áudio pode levar perto de uma hora ou mais; placa NVIDIA acelera muito | legendas, achar falas e momentos calmos, decupagem por texto |
| transcrição local (alternativa) | whisper.cpp | ❌ | grátis | compilar ou baixar binário; mesmos modelos | mais leve em CPU, sem Python |
| transcrição na nuvem | API de transcrição (ex.: OpenAI) | ❌ | pago por minuto de áudio (conferir preço atual) | chave de API; o áudio sai do PC | rápida, sem placa de vídeo |
| transcrição no editor | legendas automáticas do CapCut | depende do plano do CapCut | grátis ou pago, conforme o plano | CapCut | já está no programa que o Muhlipe usa |
| fundo transparente nas expressões | **PNGs originais do desenho** | ❌ (só a do perfil) | grátis | exportar do app de desenho | melhor qualidade possível |
| fundo transparente (alternativa) | rembg (modelo `isnet-anime`) | ❌ | grátis | Python + onnxruntime; modelo ~170 MB | recorta automaticamente; pode errar nos cachos |
| separar voz do jogo (gravação com 1 faixa) | Demucs | ❌ | grátis | Python + PyTorch (vários GB); lento em CPU | abaixar o jogo mesmo com faixa única |
| cortes de silêncio automáticos | auto-editor | ❌ | grátis | Python | alternativa pronta ao `cortes.csv`; exporta para Premiere/Resolve, não CapCut |
| ilustração da capa (direção v2) | IA de imagem que aceite referências do personagem, ou artista | ❌ (Claude não gera imagens) | IA: assinatura mensal ou por imagem; artista: por arte (conferir preços atuais) | referências oficiais + briefing do `briefing_capa.py` | capas cinematográficas com o Muhlipe dentro de cada jogo |
| render rápido | NVENC/QuickSync (placa de vídeo) | não há GPU aqui | grátis | GPU NVIDIA/Intel no PC | render final várias vezes mais rápido |

Prioridade sugerida: (1) PNGs transparentes originais; (2) gravar voz e jogo em
faixas separadas no OBS; (3) faster-whisper; (4) fonte manuscrita. O resto só se
fizer falta.
