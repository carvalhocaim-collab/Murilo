import { moduloPorId, NIVEIS } from '../conteudo';
import { Escrita } from '../componentes/Escrita';
import { Templo } from '../componentes/Templo';
import { TextoBase } from '../componentes/TextoBase';
import { useEstado } from '../dados/estado';
import { proximosNovos, situacaoModulo } from '../dados/srs';
import { dataHora } from '../formatos';

export function Modulo({ id }: { id: string }) {
  const { estados, exerciciosFeitos, versoes } = useEstado();
  const m = moduloPorId.get(id);
  if (!m) return <NaoEncontrado />;
  const feitos = exerciciosFeitos.get(m.id) ?? 0;
  const sit = situacaoModulo(m, estados, feitos);
  const novos = proximosNovos(m, estados, feitos).length;
  const abertura = versoes(m.id, 'abertura')[0];
  const fechamento = versoes(m.id, 'fechamento')[0];

  return (
    <div className="pagina">
      <a href="#/templo" className="voltar">
        ‹ Templo
      </a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">
          Módulo {m.numero} · Livro {m.livro} · {m.disciplinas}
        </span>
        <h1>{m.titulo}</h1>
        <p className="pergunta">{m.pergunta}</p>
        <div className="acoes">
          <a className="botao" href={`#/estudar/${m.id}`}>
            {novos > 0 ? 'Estudar este módulo' : 'Abrir a lição'}
          </a>
          <a className="botao-secundario" href="#exercicios">
            Exercícios
          </a>
        </div>
      </header>

      <section className="painel painel-escuro templo-detalhe" aria-labelledby="niveis">
        <Templo situacao={sit} rotulo={`Templo do módulo ${m.numero}`} />
        <div>
          <h2 id="niveis" className="sobretitulo">
            Níveis
          </h2>
          <ol className="lista-niveis">
            {sit.map((s) => {
              const n = NIVEIS[s.nivel - 1];
              return (
                <li key={s.nivel} className={s.erguido ? 'erguido' : s.liberado ? 'liberado' : 'fechado'}>
                  <strong>
                    {s.nivel} · {n.nome}
                  </strong>{' '}
                  <span className="parte">{n.parte}</span>
                  <span className="nota-lateral">
                    {!s.liberado
                      ? 'Abre quando você estudar todos os cartões do nível anterior.'
                      : s.nivel === 5
                        ? `${s.firmes} de ${s.total} exercícios escritos${s.erguido ? '' : '. Fica de pé com os níveis 1 a 4 erguidos.'}`
                        : `${s.firmes} de ${s.total} firmes · ${s.introduzidos} estudados`}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="nota-lateral claro">
            Um cartão fica firme quando a memória dele dura duas semanas ou mais, medida nas revisões.
          </p>
        </div>
      </section>

      <section aria-labelledby="texto">
        <h2 id="texto" className="titulo-secao">
          Texto-base
        </h2>
        {abertura ? (
          <TextoBase modulo={m} />
        ) : (
          <div className="painel">
            <p>
              O texto-base abre depois que você responder à pergunta de abertura. Escrever antes de ler ajuda a perceber o
              que você já pensa e o que muda depois.
            </p>
            <a className="botao" href={`#/estudar/${m.id}`}>
              Responder à pergunta de abertura
            </a>
          </div>
        )}
      </section>

      <section id="exercicios" aria-labelledby="titulo-exercicios">
        <h2 id="titulo-exercicios" className="titulo-secao">
          Exercícios
        </h2>
        <p className="nota-lateral">
          Os textos ficam guardados como versões datadas neste aparelho. Eles são a base do nível 5 (Autoria) e, mais
          tarde, do caderno Meu Rascunho.
        </p>
        {m.exercicios.map((e, i) => (
          <div className="painel" key={i}>
            <span className="sobretitulo">{e.rotulo || `Exercício ${i + 1}`}</span>
            <p className="texto-leitura">{e.texto}</p>
            <Escrita modulo={m.id} tipo="exercicio" indice={i} rotulo="Seu texto" linhas={8} />
          </div>
        ))}
      </section>

      {(abertura || fechamento) && (
        <section aria-labelledby="titulo-respostas">
          <h2 id="titulo-respostas" className="titulo-secao">
            Antes e depois
          </h2>
          <div className="comparacao">
            <div className="painel">
              <span className="sobretitulo">Pergunta de abertura{abertura && ` · ${dataHora(abertura.em)}`}</span>
              <p className="texto-leitura pre">{abertura?.texto ?? '—'}</p>
            </div>
            <div className="painel">
              <span className="sobretitulo">Fechamento{fechamento && ` · ${dataHora(fechamento.em)}`}</span>
              <p className="texto-leitura pre">{fechamento?.texto ?? 'Ainda não escrito.'}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export function NaoEncontrado() {
  return (
    <div className="pagina">
      <h1>Página não encontrada</h1>
      <a href="#/">Voltar ao início</a>
    </div>
  );
}
