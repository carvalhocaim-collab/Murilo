import { areaPorId, areas, comecarSemana, dialogos, introBiblioteca, livroPorId, planoAnual, type Livro } from '../conteudo/biblioteca';
import { NIVEIS } from '../conteudo';
import { Escrita } from '../componentes/Escrita';
import type { EstadoLeitura } from '../dados/db';
import { useEstado } from '../dados/estado';
import { NaoEncontrado } from './Modulo';
import { aulas } from '../conteudo';
import { aulasDaArea, AulasDaFicha } from './Aula';

const ESTADOS: { v: EstadoLeitura; rotulo: string }[] = [
  { v: 'quero', rotulo: 'Quero ler' },
  { v: 'lendo', rotulo: 'Lendo' },
  { v: 'lido', rotulo: 'Lido' },
];

function Blocos({ linhas }: { linhas: string[] }) {
  // Linhas curtas sem ponto final são subtítulos; "- " são itens.
  const out: React.ReactNode[] = [];
  let itens: string[] = [];
  const fecharLista = () => {
    if (itens.length) out.push(<ul className="lista" key={out.length}>{itens.map((t, i) => <li key={i}>{t}</li>)}</ul>);
    itens = [];
  };
  for (const l of linhas) {
    if (l.startsWith('- ')) { itens.push(l.slice(2)); continue; }
    fecharLista();
    if (l.length < 50 && !l.endsWith('.')) out.push(<h3 key={out.length}>{l}</h3>);
    else out.push(<p className="texto-leitura" key={out.length}>{l}</p>);
  }
  fecharLista();
  return <>{out}</>;
}

function SituacaoLivro({ id }: { id: string }) {
  const { leituras, marcarLeitura } = useEstado();
  const atual = leituras.get(id)?.estado;
  return (
    <div className="estado-livro" role="group" aria-label="Situação do livro">
      {ESTADOS.map((e) => (
        <button
          key={e.v}
          type="button"
          aria-pressed={atual === e.v}
          className={atual === e.v ? `marcado estado-${e.v}` : ''}
          onClick={() => marcarLeitura(id, atual === e.v ? null : e.v)}
        >
          {e.rotulo}
        </button>
      ))}
    </div>
  );
}

function LinhaLivro({ l }: { l: Livro }) {
  const { leituras } = useEstado();
  const e = leituras.get(l.id)?.estado;
  return (
    <li className={`livro ${e ? `livro-${e}` : ''}`}>
      <a href={`#/livro/${l.id}`} className="livro-titulo">
        {l.titulo}
      </a>
      <span className="livro-autor">
        {l.autor} · {l.edicao}
      </span>
      <span className="livro-porque">{l.porque}</span>
      <SituacaoLivro id={l.id} />
    </li>
  );
}

export function Biblioteca() {
  const { leituras } = useEstado();
  const lendo = [...leituras.values()].filter((l) => l.estado === 'lendo').map((l) => livroPorId.get(l.id)).filter(Boolean);
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Biblioteca</span>
        <h1>Pensadores e leituras</h1>
        <p className="subtitulo">{introBiblioteca[0]}</p>
      </header>

      {lendo.length > 0 && (
        <section className="painel painel-faixa">
          <span className="sobretitulo">Lendo agora</span>
          <ul className="lista-simples">
            {lendo.map((l) => (
              <li key={l!.id}>
                <a href={`#/livro/${l!.id}`}>{l!.titulo}</a> · {l!.autor} <span className="nota-lateral">({l!.area.nome}, nível {l!.nivel})</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <a className="painel painel-faixa destaque-aulas" href="#/aulas">
        <span className="sobretitulo">Aulas dos pensadores</span>
        <strong className="titulo-modulo pequeno">Linha do tempo de todas as áreas</strong>
        <span>
          {aulas.length} aulas, de Heródoto a Amartya Sen: a vida de cada pensador, o mundo em que viveu, as ideias, um
          argumento passo a passo e as críticas. Os cartões entram nas revisões.
        </span>
      </a>

      <ul className="grade-areas">
        {areas.map((a) => {
          const lidos = a.leituras.filter((l) => leituras.get(l.id)?.estado === 'lido').length;
          return (
            <li key={a.id}>
              <a className="cartao-modulo" href={`#/biblioteca/${a.id}`}>
                <span className="sobretitulo">Área {a.numero}</span>
                <strong className="titulo-modulo pequeno">{a.nome}</strong>
                <span className="nota-lateral">
                  {a.pensadores.length} fichas de pensadores · {a.leituras.length} livros · {lidos} lidos
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <section className="painel">
        <h2 className="titulo-secao">Para começar esta semana</h2>
        <ul className="lista">{comecarSemana.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </section>

      <section className="painel">
        <h2 className="titulo-secao">Plano de 12 meses</h2>
        <p className="nota-lateral">Níveis 1 a 3 das sete áreas em um ano, com 30 a 45 minutos de leitura por dia.</p>
        <ol className="plano-meses">
          {planoAnual.map((m) => (
            <li key={m.mes}>
              <span className="mes">Mês {m.mes}</span>
              <strong>{m.foco}</strong>
              <span>{m.leituras}</span>
              <span className="nota-lateral">Nível {m.nivel} · {NIVEIS[m.nivel - 1].nome}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="painel">
        <h2 className="titulo-secao">Diálogos do Rascunho</h2>
        <p className="nota-lateral">Cada conceito seu ao lado dos pensadores com quem ele precisa conversar.</p>
        <dl className="dialogos">
          {dialogos.map((d) => (
            <div key={d.conceito}>
              <dt>{d.conceito}</dt>
              <dd>
                <strong>{d.pensadores}.</strong> {d.porque}.
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="painel">
        <h2 className="titulo-secao">Como usar a Biblioteca</h2>
        <Blocos linhas={introBiblioteca.slice(1)} />
      </section>
    </div>
  );
}

export function AreaBiblioteca({ id }: { id: string }) {
  const a = areaPorId.get(id);
  if (!a) return <NaoEncontrado />;
  return (
    <div className="pagina">
      <a href="#/biblioteca" className="voltar">‹ Biblioteca</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Área {a.numero}</span>
        <h1>{a.nome}</h1>
        <p className="subtitulo">{a.intro}</p>
      </header>

      {aulasDaArea(a.id).length > 0 && (
        <a className="painel painel-faixa destaque-aulas" href={`#/aulas/${a.id}`}>
          <span className="sobretitulo">Aulas dos pensadores · {aulasDaArea(a.id).length} aulas</span>
          <strong className="titulo-modulo pequeno">Linha do tempo {a.nome.endsWith('s') ? 'das' : 'da'} {a.nome}</strong>
          <span>Comece por aqui: uma aula por pensador, em ordem histórica, com cartões para lembrar.</span>
        </a>
      )}

      <section aria-labelledby="escada">
        <h2 id="escada" className="titulo-secao">Escada de leituras</h2>
        <p className="nota-lateral">Do mais fácil ao mais difícil. Comece pelo nível 1: ele dá o vocabulário para todo o resto.</p>
        {[1, 2, 3, 4, 5].map((n) => {
          const livros = a.leituras.filter((l) => l.nivel === n);
          if (!livros.length) return null;
          return (
            <div key={n} className="degrau">
              <h3>
                <span className="degrau-num">{n}</span> {NIVEIS[n - 1].nome}
              </h3>
              <ul className="livros">{livros.map((l) => <LinhaLivro key={l.id} l={l} />)}</ul>
            </div>
          );
        })}
      </section>

      <section aria-labelledby="pensadores">
        <h2 id="pensadores" className="titulo-secao">Pensadores de referência</h2>
        <p className="nota-lateral">Leia a ficha antes de um clássico: saber quando e contra quem o autor escrevia muda a leitura.</p>
        {a.pensadores.map((p) => (
          <details key={p.id} className="ficha">
            <summary>{p.nome}</summary>
            <p className="texto-leitura">{p.biografia}</p>
            <AulasDaFicha ficha={p.id} />
            {p.ideia && (
              <p className="texto-leitura">
                <strong>Ideia central:</strong> {p.ideia}
              </p>
            )}
            {p.ligacao && (
              <p className="texto-leitura">
                <strong>Ligação com o Rascunho:</strong> {p.ligacao}
              </p>
            )}
            {p.cuidados.map((c, i) => (
              <p key={i} className="cuidado">
                <strong>Cuidado:</strong> {c}
              </p>
            ))}
          </details>
        ))}
      </section>

      <section className="painel" aria-labelledby="criticas">
        <h2 id="criticas" className="titulo-secao">Críticas para conhecer junto</h2>
        <ul className="lista">{a.criticas.map((c, i) => <li key={i}>{c}</li>)}</ul>
        {a.fontes && <p className="nota-lateral">{a.fontes}</p>}
      </section>
    </div>
  );
}

export function LivroTela({ id }: { id: string }) {
  const l = livroPorId.get(id);
  if (!l) return <NaoEncontrado />;
  return (
    <div className="pagina estreita">
      <a href={`#/biblioteca/${l.area.id}`} className="voltar">‹ {l.area.nome}</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">
          {l.area.nome} · Nível {l.nivel} · {NIVEIS[l.nivel - 1].nome}
        </span>
        <h1>{l.titulo}</h1>
        <p className="subtitulo">
          {l.autor} · {l.edicao}
        </p>
      </header>
      <section className="painel">
        <p className="texto-leitura">{l.porque}</p>
        <SituacaoLivro id={l.id} />
        <p className="nota-lateral">Antes de comprar, confira a edição mais recente e prefira as que têm introdução e notas.</p>
      </section>
      <section className="painel painel-faixa">
        <span className="sobretitulo">Caderno de leitura</span>
        <p className="texto-leitura">
          Para cada capítulo, escreva em três linhas: a tese, o argumento principal e uma objeção. Cada vez que salvar, fica
          uma versão datada.
        </p>
        <Escrita modulo={`livro:${l.id}`} tipo="leitura" rotulo="Suas notas" linhas={10} />
      </section>
    </div>
  );
}
