import { Escrita } from '../componentes/Escrita';
import { LegendaSelos, Selo } from '../componentes/Selo';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { Templo } from '../componentes/Templo';
import { useEstado } from '../dados/estado';
import {
  AULAS_PSI, EXERCICIOS_PSI, MODULO_PSI, NIVEIS_PSI, aulaPsiPorId, cartoesDaAulaPsi, situacaoPsi,
} from '../dados/psicologiaRelacoes';
import { NaoEncontrado } from './Modulo';

function useSituacaoPsi() {
  const { estados, exerciciosFeitos } = useEstado();
  return situacaoPsi(estados, exerciciosFeitos.get(MODULO_PSI) ?? 0);
}

/** A trilha "Psicologia das relações": o templo, os níveis e as aulas de cada nível. */
export function TrilhaPsicologia() {
  const { estados } = useEstado();
  const sit = useSituacaoPsi();

  return (
    <div className="pagina">
      <a className="voltar" href="#/relacoes">‹ Relações</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Relações · Aprender</span>
        <h1>Psicologia das relações</h1>
        <p className="subtitulo">
          Personalidade, apego, infância, o que aproxima, como brigar e fazer as pazes, e os mitos. Em cinco níveis, como no Templo.
        </p>
        <p className="aviso-pequeno">Aulas escritas pelo Claude a partir de pesquisas conhecidas, ainda a revisar.</p>
      </header>

      <section className="painel painel-escuro templo-detalhe" aria-labelledby="niveis-psi">
        <Templo situacao={sit} rotulo="Templo da psicologia das relações" />
        <div>
          <h2 id="niveis-psi" className="sobretitulo">Níveis</h2>
          <ol className="lista-niveis">
            {sit.map((s) => {
              const n = NIVEIS_PSI[s.nivel - 1];
              return (
                <li key={s.nivel} className={s.erguido ? 'erguido' : s.liberado ? 'liberado' : 'fechado'}>
                  <strong>{s.nivel} · {n.nome}</strong>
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
          <p className="nota-lateral claro">Um cartão fica firme quando a memória dele dura duas semanas ou mais, medida nas revisões.</p>
        </div>
      </section>

      <section className="painel painel-faixa" aria-labelledby="t-me-conhecer-link">
        <h2 id="t-me-conhecer-link" className="sobretitulo">Antes de começar, ou junto</h2>
        <p>
          Em <a href="#/relacoes/eu">Me conhecer</a> você responde dois questionários usados em pesquisa, um de personalidade e um de apego.
          As aulas ficam mais concretas quando você se vê nas escalas.
        </p>
      </section>

      {NIVEIS_PSI.map((n) => {
        const s = sit[n.nivel - 1];
        const aulas = AULAS_PSI.filter((a) => a.nivel === n.nivel);
        return (
          <section key={n.nivel} className="nivel-psi" aria-labelledby={`nivel-psi-${n.nivel}`}>
            <h2 id={`nivel-psi-${n.nivel}`} className="titulo-secao">
              Nível {n.nivel} · {n.nome}
              {!s.liberado && <span className="etiqueta-fechado">fechado</span>}
            </h2>
            <p className="nota-lateral">{n.foco}</p>
            {aulas.length > 0 && (
              <ul className="lista-aulas-psi">
                {aulas.map((a) => {
                  const cs = cartoesDaAulaPsi(a.id);
                  const feitos = cs.filter((c) => estados.has(c.id)).length;
                  return (
                    <li key={a.id}>
                      <a href={`#/relacoes/aprender/${a.id}`} className="painel aula-psi">
                        <strong>{a.titulo}</strong>
                        <span className="marco-pergunta">{a.pergunta}</span>
                        <span className="nota-lateral">{feitos === 0 ? `${cs.length} cartões` : `${feitos} de ${cs.length} cartões estudados`}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
            {n.nivel === 5 && (
              s.liberado ? (
                <div className="exercicios-psi">
                  {EXERCICIOS_PSI.map((e, i) => (
                    <div className="painel" key={e.titulo}>
                      <span className="sobretitulo">{e.titulo}</span>
                      <p className="texto-leitura">{e.enunciado}</p>
                      <Escrita modulo={MODULO_PSI} tipo="exercicio" indice={i} rotulo="Seu texto" linhas={8} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="nota-lateral">Os exercícios aparecem quando você tiver estudado todos os cartões dos níveis 1 a 4.</p>
              )
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Uma aula da trilha: texto, ideias com selo de evidência e cartões. */
export function AulaPsicologia({ id }: { id?: string }) {
  const sit = useSituacaoPsi();
  const a = id ? aulaPsiPorId.get(id) : undefined;
  if (!a) return <NaoEncontrado />;
  const liberado = sit[a.nivel - 1].liberado;
  const i = AULAS_PSI.indexOf(a);
  const proxima = AULAS_PSI[i + 1];

  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/relacoes/aprender">‹ Psicologia das relações</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Nível {a.nivel} · {NIVEIS_PSI[a.nivel - 1].nome}</span>
        <h1>{a.titulo}</h1>
      </header>
      <p className="aviso-pequeno">Aula escrita pelo Claude a partir de pesquisas conhecidas, ainda a revisar.</p>

      <section className="painel painel-faixa">
        <span className="sobretitulo">Antes de ler</span>
        <p className="pergunta-grande">{a.pergunta}</p>
        <p className="nota-lateral">Pense um minuto na sua resposta. Depois compare com o que a pesquisa diz.</p>
      </section>

      <section aria-labelledby="t-texto-psi">
        <h2 id="t-texto-psi" className="titulo-secao">O que se sabe</h2>
        {a.texto.map((p, k) => <p key={k} className="texto-leitura">{p}</p>)}
      </section>

      <section aria-labelledby="t-ideias-psi">
        <h2 id="t-ideias-psi" className="titulo-secao">Ideias e a força de cada uma</h2>
        <div className="conceitos-aula">
          {a.ideias.map((d) => (
            <div key={d.titulo} className="painel conceito-aula">
              <h3>{d.titulo}</h3>
              <p className="texto-leitura">{d.texto}</p>
              <p className="nota-selo"><Selo selo={d.selo} /> <span>{d.fonte}</span></p>
            </div>
          ))}
        </div>
        <LegendaSelos />
      </section>

      <section className="painel painel-escuro" aria-labelledby="t-pratica-psi">
        <h2 id="t-pratica-psi" className="sobretitulo">Na prática</h2>
        <p>{a.naPratica}</p>
      </section>

      <section aria-labelledby="t-cartoes-psi">
        <h2 id="t-cartoes-psi" className="titulo-secao">Cartões</h2>
        {liberado ? (
          <SessaoCartoes id="t-cartoes-psi" cartoes={cartoesDaAulaPsi(a.id)} mostrarNiveis={false} rotuloBotao="Estudar os cartões desta aula" />
        ) : (
          <p className="painel">
            Você pode ler esta aula, mas os cartões dela abrem quando você estudar todos os cartões do nível {a.nivel - 1}.
          </p>
        )}
      </section>

      {proxima && (
        <p className="acoes">
          <a className="botao-secundario" href={`#/relacoes/aprender/${proxima.id}`}>Próxima aula: {proxima.titulo} ›</a>
        </p>
      )}
    </div>
  );
}
