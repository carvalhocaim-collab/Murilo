import { Partes } from '../componentes/Dividir';
import { bibliografia, introducao, NIVEIS, type Bloco } from '../conteudo';
import { NotaCuidado } from '../componentes/TextoBase';
import { LIMIAR_FIRME_DIAS } from '../dados/srs';

function Blocos({ blocos }: { blocos: Bloco[] }) {
  return (
    <>
      {blocos.map((b, i) => (
        <div key={i} className="bloco">
          {b.titulo && <h3>{b.titulo}</h3>}
          {b.paragrafos.map((p, j) => (
            <p key={j} className="texto-leitura">
              {p}
            </p>
          ))}
          {b.itens.length > 0 && (
            <ul className="lista">
              {b.itens.map((t, j) => (
                <li key={j}>{t}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </>
  );
}

export function Metodo() {
  return (
    <div className="pagina estreita">
      <a href="#/ajustes" className="voltar">‹ Ajustes</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Método e fontes</span>
        <h1>Como esta trilha funciona</h1>
      </header>

      <Partes chave="metodo" rotulo="Partes do Método" partes={[
        { id: 'niveis', nome: 'Níveis', conteudo: <>
      <section className="painel">
        <h2 className="titulo-secao">Os cinco níveis</h2>
        <ol className="lista-niveis claro">
          {NIVEIS.map((n) => (
            <li key={n.nivel}>
              <strong>
                {n.nivel} · {n.nome}
              </strong>{' '}
              <span className="parte">{n.parte}</span>
              <span>{n.descricao}</span>
            </li>
          ))}
        </ol>
        <h3>Regras</h3>
        <ul className="lista">
          <li>O nível 1 está sempre aberto. Cada nível seguinte abre quando você estuda todos os cartões do anterior.</li>
          <li>
            Um nível só fica de pé quando todos os cartões dele estão firmes: lembrados sem consulta em revisões, com a
            memória durando {LIMIAR_FIRME_DIAS} dias ou mais.
          </li>
          <li>Se você esquecer um cartão, ele volta para revisão e a parte do templo baixa. Isso é informação, não punição.</li>
          <li>O nível 5 (Autoria) pede os exercícios escritos do módulo, guardados como versões datadas.</li>
        </ul>
        <h3>Por que assim</h3>
        <p className="texto-leitura">
          As técnicas com mais evidência são tentar lembrar antes de consultar (prática de recuperação) e espalhar o estudo
          no tempo (espaçamento), segundo a revisão de Dunlosky e colegas (2013). Reler e grifar dão sensação de domínio,
          mas rendem pouco. Por isso o app pede que você escreva de memória antes de mostrar a referência, e agenda as
          revisões com o FSRS, o algoritmo de código aberto usado pelo Anki.
        </p>
        <p className="texto-leitura">
          A nota que você dá a si mesmo decide quando o cartão volta. Marcar “Bom” sem ter lembrado só adia o esquecimento.
        </p>
      </section>

</> },
        { id: 'caderno', nome: 'Caderno', conteudo: <>
      <section className="painel" id="caderno">
        <h2 className="titulo-secao">Estudar com o caderno e fora do app</h2>
        <p className="texto-leitura">
          O app não precisa ser o único lugar do estudo. O que importa é o tipo de esforço, não a tela. Estas técnicas
          funcionam com papel e caneta, e estão em ordem da mais para a menos comprovada.
        </p>
        <ol className="lista metodos">
          <li>
            <strong>Folha em branco.</strong> Depois de uma aula ou de um capítulo, feche tudo e escreva no caderno tudo o
            que lembrar. Só depois confira e complete com outra cor. É a prática de recuperação, a técnica com mais
            evidência (Roediger e Karpicke, 2006). Nos cartões, toque em “Prefiro responder no caderno” para fazer o
            mesmo aqui.
          </li>
          <li>
            <strong>Revisar se testando, em dias diferentes.</strong> Em vez de reler o caderno, cubra as respostas e
            tente lembrar. Volte ao mesmo assunto depois de um dia, de uma semana e de um mês (espaçamento).
          </li>
          <li>
            <strong>Explicar com suas palavras.</strong> Escreva como explicaria a ideia para alguém de 12 anos, ou
            explique em voz alta para outra pessoa. Onde você travar, está o que ainda não entendeu (autoexplicação, e o
            teste de Feynman).
          </li>
          <li>
            <strong>Misturar assuntos.</strong> Numa sessão, alterne perguntas de áreas ou capítulos diferentes em vez de
            fazer vinte iguais em sequência. Dá a sensação de ir pior, mas ensina a distinguir ideias parecidas (prática
            intercalada).
          </li>
          <li>
            <strong>Mapa de conceitos de memória.</strong> Desenhe, sem consultar, como os conceitos de um tema se
            ligam. Mapas feitos de memória funcionaram melhor que mapas copiados do texto (Blunt e Karpicke, 2014). É um
            ótimo jeito de ligar uma área à outra, como Marx à Revolução Industrial e a Thompson.
          </li>
          <li>
            <strong>Palavras e imagens juntas.</strong> Linhas do tempo, mapas e esquemas ao lado do texto ajudam a
            lembrar. Use a linha do tempo e o mapa do app como modelo e faça os seus.
          </li>
          <li>
            <strong>Ler com o caderno aberto.</strong> Antes do capítulo, escreva uma pergunta. Durante, pare a cada
            seção e anote a ideia principal sem olhar. Depois, em três linhas: a tese, o argumento e uma objeção.
          </li>
        </ol>
        <h3>O que a pesquisa não confirma</h3>
        <ul className="lista">
          <li>
            Reler e grifar dão sensação de domínio, mas rendem pouco sozinhos (Dunlosky e colegas, 2013).
          </li>
          <li>
            Escrever à mão parecia render mais que digitar (Mueller e Oppenheimer, 2014), mas uma repetição do estudo não
            encontrou diferença clara (Morehead, Dunlosky e Rawson, 2019). O que importa é resumir com suas palavras, e
            não copiar, seja no papel ou na tela.
          </li>
          <li>Métodos de anotação famosos, como o Cornell, ajudam a organizar, mas têm pouca evidência direta.</li>
          <li>“Estilos de aprendizagem” (visual, auditivo) não têm comprovação: todo mundo aprende melhor testando a memória.</li>
        </ul>
        <p className="nota-lateral">
          Para ir além: Brown, Roediger e McDaniel, Fixe o conhecimento (Make It Stick), um livro de divulgação escrito por
          pesquisadores da área.
        </p>
      </section>

</> },
        { id: 'trilha', nome: 'Trilha', conteudo: <>
      <section className="painel">
        <h2 className="titulo-secao">A trilha</h2>
        <Blocos blocos={introducao} />
      </section>

</> },
        { id: 'fontes', nome: 'Fontes', conteudo: <>
      <section className="painel">
        <h2 className="titulo-secao">Bibliografia e fontes confiáveis</h2>
        <Blocos blocos={bibliografia} />
      </section>

      <section className="painel">
        <h2 className="titulo-secao">Sobre o conteúdo</h2>
        <p className="texto-leitura">
          Os textos dos módulos vêm da “Trilha de estudos da Filosofia do Rascunho”. As perguntas dos cartões de crítica
          e de tensão (níveis 3 e 4) foram escritas a partir dela e ainda esperam sua revisão; elas aparecem marcadas.
        </p>
        <NotaCuidado abertura="A trilha trata de temas pesados, como sofrimento, dependência e finitude." />
      </section>
</> },
      ]} />
    </div>
  );
}
