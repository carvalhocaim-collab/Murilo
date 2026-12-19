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
      <header className="cabeca-pagina">
        <span className="sobretitulo">Método e fontes</span>
        <h1>Como esta trilha funciona</h1>
      </header>

      <section className="painel">
        <h2 className="titulo-secao">A trilha</h2>
        <Blocos blocos={introducao} />
      </section>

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
    </div>
  );
}
