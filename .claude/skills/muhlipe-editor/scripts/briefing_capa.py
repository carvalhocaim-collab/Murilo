#!/usr/bin/env python3
"""Gera o briefing de uma capa ilustrada (para artista ou IA de imagem) + prompt pronto em português.
Se a ferramenta escolhida funcionar melhor em inglês, traduza o prompt inteiro antes de usar.

Exige o MOMENTO REAL do episódio e o minuto em que ele acontece: a capa não pode
prometer algo que não está no vídeo.

Uso:
  briefing_capa.py --jogo outlast --momento "o Muhlipe foge de um paciente por um corredor" \
      --minuto 14:32 --expressao "pavor, olhos arregalados por cima dos óculos" \
      --saida PROJETO/capas/briefing.md [--papel ...] [--cenario ...] [--luz ...] [--roupa ...]
      [--pose ...] [--aquiles "dormindo no sofá ao fundo"] [--texto "NÃO OLHA PRA TRÁS"] [--lado direita]

Sem --cenario/--luz/--roupa/--pose, usa as sugestões do jogo (ver JOGOS); ajuste ao episódio.
"""
import argparse, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
REF = RAIZ / "assets/REFERENCIAS_ORIGINAIS"

JOGOS = {
    "gta": dict(nome="GTA",
                cenario="cidade ensolarada de costa oeste americana, rua com palmeiras, carros e viatura ao fundo",
                luz="pôr do sol dourado, contraluz laranja, sombras longas",
                roupa="camisa aberta por cima da camiseta verde-oliva, ou jaqueta urbana",
                pose="em movimento (correndo, saindo do carro, olhando para trás)",
                paleta="laranja e rosa do pôr do sol, verde-oliva como acento"),
    "marvel-rivals": dict(nome="Marvel Rivals",
                          cenario="arena de batalha destruída, destroços no ar, efeitos de energia",
                          luz="luz colorida de um poder vindo de um lado, contraluz forte",
                          roupa="traje de herói original com verde-oliva e magenta, óculos mantidos",
                          pose="pose de ação de HQ, perspectiva baixa",
                          paleta="vermelho e amarelo de HQ, verde-oliva e magenta do personagem"),
    "outlast": dict(nome="Outlast",
                    cenario="corredor escuro de hospício, porta entreaberta, ameaça em silhueta ao fundo",
                    luz="visão noturna verde da câmera e lanterna fraca, sombras duras",
                    roupa="camiseta verde-oliva suja, câmera filmadora na mão",
                    pose="fugindo ou escondido, olhando para trás",
                    paleta="verde-escuro e preto, pele quente como único ponto de calor"),
    "valorant": dict(nome="Valorant",
                     cenario="site de spike de um mapa tático, fumaça e habilidades no ar",
                     luz="contraluz forte com partículas, rim light na silhueta",
                     roupa="roupa tática com detalhes verde-oliva",
                     pose="mirando ou em clutch, tensão no rosto",
                     paleta="vermelho e creme do jogo, verde-oliva como acento"),
    "outro": dict(nome="", cenario="cenário mais reconhecível do jogo", luz="iluminação dramática coerente com o jogo",
                  roupa="roupa adequada ao universo do jogo, mantendo um acento verde-oliva",
                  pose="pose expressiva ligada ao momento", paleta="paleta do jogo + acentos do personagem"),
}

IDENTIDADE = (
    "Personagem principal (precisa continuar reconhecível; siga as imagens de referência anexadas): homem jovem "
    "de pele marrom quente, cabelo preto cacheado muito volumoso (cachos em espiral soltos, fios escapando da "
    "silhueta), óculos retangulares de armação fina e escura com reflexo de luz nas lentes, barba rala no queixo e "
    "bigode fino, rubor magenta nas bochechas. Cor-assinatura: verde-oliva (a camiseta de sempre); mantenha o "
    "verde-oliva como detalhe se a roupa mudar. Não mude o rosto, o tom de pele nem o tipo de cabelo, e nunca "
    "tire os óculos.")
AQUILES = (
    "Gato Aquiles (igual à referência anexada do gato): pelagem marrom e creme, rosto e orelhas marrom-escuros com "
    "máscara escura em volta dos olhos, peito, focinho e patas brancos, olhos azuis, faixa branca da testa até o nariz.")
ESTILO = (
    "Estilo: ilustração digital cinematográfica, pintura digital com sombreamento em blocos (cel shading pintado), "
    "iluminação dramática com contraluz forte e sombras profundas, profundidade clara entre primeiro plano, plano "
    "médio e fundo, perspectiva dinâmica, pose expressiva, composição que conta uma história. Composição original. "
    "Formato 16:9, 1280x720 ou maior.")
NEGATIVO = ("texto, letras, logotipos, marca d'água, fotorrealismo, dedos a mais, e qualquer mudança "
            "na etnia, no cabelo ou nos óculos do personagem.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--jogo", required=True, help="gta, marvel-rivals, outlast, valorant ou outro")
    ap.add_argument("--nome-jogo", help="nome do jogo quando --jogo outro")
    ap.add_argument("--momento", required=True, help="o acontecimento REAL do episódio")
    ap.add_argument("--minuto", required=True, help="onde o momento aparece no vídeo (prova)")
    ap.add_argument("--expressao", required=True, help="emoção do Muhlipe na capa")
    ap.add_argument("--papel", default="protagonista da cena")
    for k in ("cenario", "luz", "roupa", "pose"):
        ap.add_argument(f"--{k}")
    ap.add_argument("--aquiles", help="como o Aquiles aparece (omitir se não aparece)")
    ap.add_argument("--texto", default="", help="texto que será aplicado DEPOIS, fora da ilustração")
    ap.add_argument("--lado", default="direita", choices=["direita", "esquerda"], help="lado do Muhlipe")
    ap.add_argument("--saida", required=True)
    a = ap.parse_args()

    j = dict(JOGOS.get(a.jogo, JOGOS["outro"]))
    nome = a.nome_jogo or j["nome"] or a.jogo
    for k in ("cenario", "luz", "roupa", "pose"):
        if getattr(a, k):
            j[k] = getattr(a, k)
    lado_m = "direito" if a.lado == "direita" else "esquerdo"
    livre = "esquerdo" if a.lado == "direita" else "direito"

    refs = [REF / "muhlipe_perfil.jpg", REF / "folha_expressoes_muhlipe.png"]
    refs += sorted((RAIZ / "assets/THUMBNAILS").glob("*.[jp][pn]g"))[-2:]  # últimas capas aprovadas
    if a.aquiles:
        refs.append(REF / "aquiles_referencia_oficial.png")
    estilo = sorted((RAIZ / "assets/REFERENCIAS_ESTILO").glob("*.[jp][pn]g"))

    cena = (f"Cena no universo do jogo {nome}: {a.momento}. O personagem principal é {a.papel}. "
            f"Cenário: {j['cenario']}. Iluminação: {j['luz']}. Roupa: {j['roupa']}. Pose: {j['pose']}. "
            f"Expressão: {a.expressao}. Paleta: {j['paleta']}. Personagem principal no lado {lado_m}; o terço "
            f"{livre} mais calmo, com espaço para um título que será colocado depois.")
    if a.aquiles:
        cena += f" O gato Aquiles aparece: {a.aquiles}."
    prompt = "\n\n".join([cena, IDENTIDADE] + ([AQUILES] if a.aquiles else []) + [ESTILO, "Evite: " + NEGATIVO])

    md = f"""# Briefing de capa — {nome}

## Conteúdo (verificado)
- **Momento real:** {a.momento}
- **Onde aparece no vídeo:** {a.minuto}  ← conferir antes de produzir
- **Papel do Muhlipe:** {a.papel}
- **Aquiles:** {a.aquiles or "não aparece"}
- **Texto (aplicado depois, fora da arte):** {a.texto or "sem texto"}

## Direção
| Item | Escolha |
|---|---|
| Cenário | {j['cenario']} |
| Iluminação | {j['luz']} |
| Roupa | {j['roupa']} |
| Pose | {j['pose']} |
| Expressão | {a.expressao} |
| Paleta | {j['paleta']} |
| Composição | Muhlipe no lado {lado_m}; lado {livre} mais calmo para o título; primeiro plano, plano médio e fundo |

## Identidade que não pode mudar
Cabelo preto cacheado e volumoso · óculos retangulares de armação fina (sempre) · pele marrom
quente · barba rala e bigode fino · rubor magenta · verde-oliva como cor-assinatura.

## Referências para anexar
""" + "\n".join(f"- `{p.relative_to(RAIZ)}`" for p in refs) + "\n" + \
        ("\n".join(f"- estilo (só inspiração de luz/composição, não copiar): `{p.relative_to(RAIZ)}`" for p in estilo) or "") + f"""

## Prompt (para IA de imagem; anexar as referências acima)
```
{prompt}
```

## Depois de receber a arte
1. Conferir a identidade com o checklist de DIRECAO_DE_CAPAS.md.
2. `montar_capa.py --arte ARTE --texto "{a.texto}" --lado {a.lado} --saida capa.jpg`
3. Conferir `capa_mini.png` e levar ao Muhlipe para aprovação.
"""
    out = Path(a.saida); out.parent.mkdir(parents=True, exist_ok=True); out.write_text(md, encoding="utf-8")
    print(f"Briefing: {out}")


if __name__ == "__main__":
    main()
