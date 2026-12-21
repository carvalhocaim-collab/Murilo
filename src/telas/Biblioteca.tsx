import { useState } from 'react';
import { areaPorId, areas, comecarSemana, dialogos, introBiblioteca, livroPorId, planoAnual, type Livro } from '../conteudo/biblioteca';
import { NIVEIS } from '../conteudo';
import { Escrita } from '../componentes/Escrita';
import type { EstadoLeitura } from '../dados/db';
import { useEstado } from '../dados/estado';
import { NaoEncontrado } from './Modulo';
import { aulas, marcos, paises, pessoas } from '../conteudo';
import { aulaSugerida, aulasDaArea, AulasDaFicha } from './Aula';
import { Templo } from '../componentes/Templo';
import { Capa, Retrato, retratoDaFicha } from '../componentes/Imagens';
import { COMO_SUBIR, ESCRITA_AUTORIA, ESCRITA_CRITICA, aulasDe, degrauAtual, escadaDaArea, moduloDaArea } from '../dados/escada';

/** A escada de 5 níveis de uma área, calculada com os cartões e os textos já guardados. */
export function useEscadaDaArea(area: string) {
  const { estados, versoes } = useEstado();
  return escadaDaArea(area, {
    estados,
    temTexto: (m, t, i = 0) => versoes(m, t, i).some((v) => v.texto.trim().length > 0),
  });
}

function GrauDaArea({ area }: { area: string }) {
  const n = degrauAtual(useEscadaDaArea(area));
  return <span className="nota-lateral">Escada: {n === 0 ? 'começando' : `degrau ${n} de 5 · ${NIVEIS[n - 1].nome}`}</span>;
}

export function EscadaArea({ area, nome }: { area: string; nome: string }) {
  const sit = useEscadaDaArea(area);
  const lista = aulasDe(area);
  const atual = degrauAtual(sit);
  const proximo = sit.find((s) => !s.erguido);
  const m = moduloDaArea(area);
  if (!lista.length) return null;
  return (
    <section className="escada-area" aria-labelledby="escada-area">
      <div className="painel painel-escuro templo-detalhe">
        <Templo situacao={sit} rotulo={`Templo de ${nome}`} />
        <div>
          <h2 id="escada-area" className="sobretitulo">Sua escada em {nome}</h2>
          <p className="claro">
            {atual === 0 ? 'Você está no começo.' : `Você está no degrau ${atual} de 5: ${NIVEIS[atual - 1].nome}.`}
          </p>
          <ol className="lista-niveis">
            {sit.map((s) => (
              <li key={s.nivel} className={s.erguido ? 'erguido' : s.liberado ? 'liberado' : 'fechado'}>
                <strong>{s.nivel} · {NIVEIS[s.nivel - 1].nome}</strong>
                <span className="nota-lateral">
                  {!s.liberado
                    ? 'Abre quando você começar tudo do degrau anterior.'
                    : s.nivel === 1 || s.nivel === 3
                      ? `${s.firmes} de ${s.total} cartões firmes · ${s.introduzidos} estudados`
                      : s.nivel === 2
                        ? `${s.firmes} de ${s.total} aulas fechadas`
                        : s.erguido ? 'Texto escrito' : 'Falta escrever'}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {proximo && (
        <div className="painel">
          <span className="sobretitulo">Próximo passo · {proximo.nivel} {NIVEIS[proximo.nivel - 1].nome}</span>
          <p className="texto-leitura">{COMO_SUBIR[proximo.nivel]}</p>
          {!proximo.liberado ? (
            <p className="nota-lateral">Primeiro termine de começar o degrau anterior.</p>
          ) : proximo.nivel <= 3 ? (
            <a className="botao" href={`#/aulas/${area}`}>Abrir as aulas de {nome}</a>
          ) : (
            <>
              <Escrita
                modulo={m}
                tipo="exercicio"
                indice={proximo.nivel === 4 ? ESCRITA_CRITICA : ESCRITA_AUTORIA}
                linhas={10}
                rotulo={proximo.nivel === 4 ? 'Sua crítica' : 'Sua posição'}
              />
              <a className="botao-secundario" href="#/coruja">Pedir para a Coruja comentar</a>
            </>
          )}
        </div>
      )}
      {!proximo && (
        <p className="nota-lateral">Os cinco degraus estão de pé. Continue nas revisões para eles não caírem, e reescreva sua posição quando ela mudar.</p>
      )}
    </section>
  );
}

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
    <li className={`livro livro-com-capa ${e ? `livro-${e}` : ''}`}>
      <a href={`#/livro/${l.id}`} className="livro-capa-link" tabIndex={-1} aria-hidden="true">
        <Capa id={l.id} titulo={l.titulo} autor={l.autor} />
      </a>
      <div className="livro-corpo">
        <a href={`#/livro/${l.id}`} className="livro-titulo">
          {l.titulo}
        </a>
        <span className="livro-autor">
          {l.autor} · {l.edicao}
        </span>
        <span className="livro-porque">{l.porque}</span>
        <SituacaoLivro id={l.id} />
      </div>
    </li>
  );
}

export function Biblioteca() {
  const { leituras, estados } = useEstado();
  const sugestao = aulaSugerida((id) => estados.has(id));
  const [aba, setAba] = useState<'areas' | 'plano' | 'dialogos' | 'como'>('areas');
  const lendo = [...leituras.values()].filter((l) => l.estado === 'lendo').map((l) => livroPorId.get(l.id)).filter(Boolean);
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Biblioteca</span>
        <h1>Pensadores e leituras</h1>
        <p className="subtitulo">{introBiblioteca[0]}</p>
      </header>

      <nav className="filtro-areas abas-biblioteca" aria-label="Partes da Biblioteca">
        {([
          ['areas', 'Áreas e aulas'],
          ['plano', 'Plano de 12 meses'],
          ['dialogos', 'Diálogos do Rascunho'],
          ['como', 'Como usar'],
        ] as const).map(([id, nome]) => (
          <button key={id} type="button" aria-pressed={aba === id} onClick={() => setAba(id)}>
            {nome}
          </button>
        ))}
      </nav>

      {aba === 'areas' && (
        <>
      {sugestao && (
        <a className="painel painel-escuro aula-sugerida" href={`#/aula/${sugestao.aula.id}`}>
          <span className="sobretitulo">
            {sugestao.continuar ? 'Continuar a aula' : 'Próxima aula'} · {areaPorId.get(sugestao.aula.area)?.nome}
          </span>
          <strong className="titulo-modulo pequeno">{sugestao.aula.nome}</strong>
          <span className="marco-pergunta">{sugestao.aula.pergunta}</span>
        </a>
      )}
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

      <div className="grade-destaques">
      <a className="painel painel-faixa destaque-aulas" href="#/aulas">
        <span className="sobretitulo">Aulas dos pensadores</span>
        <strong className="titulo-modulo pequeno">Linha do tempo de todas as áreas</strong>
        <span>
          {aulas.length} aulas, de Heródoto a Amartya Sen: a vida de cada pensador, o mundo em que viveu, as ideias, um
          argumento passo a passo e as críticas. Os cartões entram nas revisões.
        </span>
      </a>
      <a className="painel painel-faixa destaque-aulas" href="#/marcos">
        <span className="sobretitulo">Momentos que marcaram</span>
        <strong className="titulo-modulo pequeno">A história em {marcos.length} momentos</strong>
        <span>Fatos e datas que mudaram cada área, ligados aos países, aos pensadores e às outras matérias.</span>
      </a>
      <a className="painel painel-faixa destaque-aulas" href="#/mundo">
        <span className="sobretitulo">Mundo</span>
        <strong className="titulo-modulo pequeno">Mapa do mundo</strong>
        <span>Toque num país e leia a história dele: {paises.length} países, e por que cada um importa.</span>
      </a>
      <a className="painel painel-faixa destaque-aulas" href="#/personagens">
        <span className="sobretitulo">Sub-histórias</span>
        <strong className="titulo-modulo pequeno">Pessoas que mudaram a história</strong>
        <span>{pessoas.length} vidas por trás dos grandes momentos: quem liderou, quem resistiu, quem foi esquecido.</span>
      </a>
      </div>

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
                <GrauDaArea area={a.id} />
              </a>
            </li>
          );
        })}
      </ul>

      <section className="painel">
        <h2 className="titulo-secao">Para começar esta semana</h2>
        <ul className="lista">{comecarSemana.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </section>

        </>
      )}
      {aba === 'plano' && (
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
      )}
      {aba === 'dialogos' && (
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
      )}
      {aba === 'como' && (
      <section className="painel">
        <h2 className="titulo-secao">Como usar a Biblioteca</h2>
        <Blocos linhas={introBiblioteca.slice(1)} />
      </section>
      )}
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

      {marcos.some((m) => m.areas.includes(a.id)) && (
        <a className="painel destaque-aulas" href={`#/marcos/${a.id}`}>
          <span className="sobretitulo">Momentos que marcaram</span>
          <strong className="titulo-modulo pequeno">
            A história {a.nome.endsWith('s') ? 'das' : 'da'} {a.nome} em {marcos.filter((m) => m.areas.includes(a.id)).length} momentos
          </strong>
        </a>
      )}

      <EscadaArea area={a.id} nome={a.nome} />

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
            <Retrato chave={retratoDaFicha(p.id)} nome={p.nome} />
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

/** Sobrenomes que aparecem no nome do autor, para achar a aula dele. */
function aulasDoAutor(autor: string) {
  const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const a = norm(autor);
  return aulas.filter((x) => {
    const partes = norm(x.nome).split(/\s+/);
    return a.includes(partes[partes.length - 1]);
  });
}

/** O que fazer antes de abrir um livro: a aula do autor, os degraus de baixo e um teste rápido de nível. */
function AntesDeLer({ id }: { id: string }) {
  const { leituras } = useEstado();
  const l = livroPorId.get(id)!;
  const doAutor = aulasDoAutor(l.autor);
  const abaixo = l.area.leituras.filter((x) => x.nivel < l.nivel && leituras.get(x.id)?.estado !== 'lido');
  return (
    <section className="painel" aria-labelledby="antes">
      <h2 id="antes" className="titulo-secao">Antes de ler: está no seu nível?</h2>
      {doAutor.length > 0 && (
        <p className="texto-leitura">
          <strong>Comece pela aula do autor, aqui no app.</strong> Ela dá o contexto, as ideias centrais e as críticas
          em vinte minutos, e o livro fica bem mais fácil.{' '}
          {doAutor.map((a) => (
            <a key={a.id} href={`#/aula/${a.id}`} className="botao-secundario">
              Aula: {a.nome}
            </a>
          ))}
        </p>
      )}
      {abaixo.length > 0 && (
        <>
          <p className="texto-leitura">
            Na escada de {l.area.nome}, este livro está no nível {l.nivel}. Você ainda não marcou como lidos estes dos
            degraus de baixo:
          </p>
          <ul className="lista-simples">
            {abaixo.slice(0, 4).map((x) => (
              <li key={x.id}>
                <a href={`#/livro/${x.id}`}>{x.titulo}</a> · {x.autor} (nível {x.nivel})
              </li>
            ))}
          </ul>
        </>
      )}
      <details className="ficha">
        <summary>Teste de duas páginas</summary>
        <ol className="lista">
          <li>Leia duas páginas seguidas, sem parar para pesquisar.</li>
          <li>Feche o livro e escreva no caderno, em três linhas, o que o autor disse.</li>
          <li>Conte as palavras e ideias que você não conseguiria explicar a ninguém.</li>
          <li>
            Se conseguiu resumir e travou em poucas coisas, o livro está no seu nível: siga, anotando as dúvidas. Se não
            conseguiu resumir, ou travou em muitas coisas, não é falta de capacidade: falta um degrau. Faça a aula do
            autor, leia um livro do nível de baixo e volte depois.
          </li>
        </ol>
        <p className="nota-lateral">
          É uma regra prática, adaptada da “regra dos cinco dedos” que professores usam para escolher livros, e não um
          teste científico. O princípio por trás dela é sólido: aprendemos melhor o que se apoia em algo que já sabemos.
        </p>
      </details>
    </section>
  );
}

export function LivroTela({ id }: { id: string }) {
  const l = livroPorId.get(id);
  if (!l) return <NaoEncontrado />;
  return (
    <div className="pagina estreita">
      <a href={`#/biblioteca/${l.area.id}`} className="voltar">‹ {l.area.nome}</a>
      <header className="cabeca-pagina cabeca-com-imagem">
        <Capa id={l.id} titulo={l.titulo} autor={l.autor} tamanho="grande" />
        <div>
          <span className="sobretitulo">
            {l.area.nome} · Nível {l.nivel} · {NIVEIS[l.nivel - 1].nome}
          </span>
          <h1>{l.titulo}</h1>
          <p className="subtitulo">
            {l.autor} · {l.edicao}
          </p>
        </div>
      </header>
      <section className="painel">
        <p className="texto-leitura">{l.porque}</p>
        <SituacaoLivro id={l.id} />
        <p className="nota-lateral">Antes de comprar, confira a edição mais recente e prefira as que têm introdução e notas.</p>
      </section>
      <AntesDeLer id={l.id} />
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
