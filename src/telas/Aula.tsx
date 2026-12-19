import { useState } from 'react';
import { aulaPorId, aulas, NIVEIS, type Aula, type CartaoConteudo } from '../conteudo';
import { areaPorId } from '../conteudo/biblioteca';
import { CartaoEstudo } from '../componentes/CartaoEstudo';
import { Escrita } from '../componentes/Escrita';
import { useEstado } from '../dados/estado';
import { firme, Rating, type Grade } from '../dados/srs';
import { NaoEncontrado } from './Modulo';

const NOMES_AREA: Record<string, string> = { filosofia: 'Filosofia' };

const ano = (n: number) => (n < 0 ? `${-n} a.C.` : `${n}`);

function useProgressoAula(a: Aula) {
  const { estados } = useEstado();
  const estudados = a.cartoes.filter((c) => estados.has(c.id)).length;
  const firmes = a.cartoes.filter((c) => {
    const e = estados.get(c.id);
    return e && firme(e);
  }).length;
  return { estudados, firmes, total: a.cartoes.length };
}

/** Lista das aulas de uma área, como linha do tempo. */
export function Aulas({ area = 'filosofia' }: { area?: string }) {
  const lista = aulas.filter((a) => a.area === area);
  if (!lista.length) return <NaoEncontrado />;
  const nome = NOMES_AREA[area] ?? area;
  return (
    <div className="pagina">
      <a href={`#/biblioteca/${area}`} className="voltar">‹ {areaPorId.get(area)?.nome ?? 'Biblioteca'}</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Aulas dos pensadores · {nome}</span>
        <h1>Linha do tempo da {nome}</h1>
        <p className="subtitulo">
          {lista.length} aulas, da Grécia antiga ao século XX. Cada uma conta quem foi o pensador, em que mundo viveu, as
          ideias centrais, um argumento passo a passo e as críticas que recebeu. Os cartões de cada aula entram nas suas
          revisões.
        </p>
      </header>
      <p className="aviso-pequeno">Aulas escritas pelo Claude a partir de fontes conhecidas, ainda a revisar.</p>
      <ol className="linha-tempo">
        {lista.map((a, i) => {
          const anterior = lista[i - 1];
          const novaEra = !anterior || era(anterior.ano) !== era(a.ano);
          return (
            <li key={a.id}>
              {novaEra && <span className="era">{era(a.ano)}</span>}
              <ItemLinha a={a} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function era(n: number) {
  if (n < 500) return 'Antiguidade';
  if (n < 1500) return 'Idade Média';
  if (n < 1800) return 'Modernidade';
  if (n < 1900) return 'Século XIX';
  return 'Século XX';
}

function ItemLinha({ a }: { a: Aula }) {
  const { estudados, firmes, total } = useProgressoAula(a);
  return (
    <a href={`#/aula/${a.id}`} className="marco">
      <span className="marco-ano">{ano(a.ano)}</span>
      <span className="marco-corpo">
        <strong>{a.nome}</strong>
        <span className="marco-pergunta">{a.pergunta}</span>
        <span className="nota-lateral">
          {a.datas} ·{' '}
          {estudados === 0 ? `${total} cartões` : `${estudados} de ${total} cartões estudados · ${firmes} firmes`}
        </span>
      </span>
    </a>
  );
}

/** Uma aula: abrir com a pergunta, ler, e estudar os cartões que vão para as revisões. */
export function AulaTela({ id }: { id: string }) {
  const a = aulaPorId.get(id);
  const { estados, versoes } = useEstado();
  const [sessao, setSessao] = useState<CartaoConteudo[] | null>(null);
  const [indice, setIndice] = useState(0);
  const [abriu, setAbriu] = useState(() => !!(a && versoes(`aula:${a.id}`, 'abertura').length));
  if (!a) return <NaoEncontrado />;

  const area = areaPorId.get(a.area);
  const lista = aulas.filter((x) => x.area === a.area);
  const pos = lista.indexOf(a);
  const novos = a.cartoes.filter((c) => !estados.has(c.id));
  const unicos = sessao ? new Set(sessao.map((c) => c.id)).size : 0;

  function depoisDeResponder(nota: Grade) {
    if (nota === Rating.Again && sessao) setSessao([...sessao, sessao[indice]]);
    setIndice((i) => i + 1);
  }

  return (
    <div className="pagina estreita">
      <a href={`#/aulas/${a.area}`} className="voltar">‹ Linha do tempo</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">
          Aula {pos + 1} de {lista.length} · {area?.nome ?? a.area}
        </span>
        <h1>{a.nome}</h1>
        <p className="subtitulo">{a.datas}</p>
      </header>
      <p className="aviso-pequeno">Aula escrita pelo Claude a partir de fontes conhecidas, ainda a revisar.</p>

      <section className="painel painel-faixa">
        <span className="sobretitulo">Antes de ler</span>
        <p className="pergunta-grande">{a.pergunta}</p>
        {abriu ? (
          <p className="nota-lateral">
            Sua resposta está guardada. Releia no fim da aula e veja o que mudou.
          </p>
        ) : (
          <>
            <Escrita
              modulo={`aula:${a.id}`}
              tipo="abertura"
              linhas={4}
              rotulo="Responda em duas ou três linhas o que você pensa hoje. Tentar antes de ler ajuda a lembrar depois."
              aoSalvar={() => setAbriu(true)}
            />
            <button type="button" className="botao-secundario" onClick={() => setAbriu(true)}>
              Pular e ler direto
            </button>
          </>
        )}
      </section>

      {abriu && (
        <>
          <section aria-labelledby="vida">
            <h2 id="vida" className="titulo-secao">Quem foi e em que mundo viveu</h2>
            {a.contexto.map((p, i) => (
              <p key={i} className="texto-leitura">{p}</p>
            ))}
          </section>

          <section aria-labelledby="ideias">
            <h2 id="ideias" className="titulo-secao">Ideias centrais</h2>
            <div className="conceitos-aula">
              {a.conceitos.map((c) => (
                <div key={c.nome} className="painel conceito-aula">
                  <h3>{c.nome}</h3>
                  <p className="texto-leitura">{c.explicacao}</p>
                  <p className="exemplo"><strong>Exemplo:</strong> {c.exemplo}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="painel" aria-labelledby="argumento">
            <span className="sobretitulo">Argumento passo a passo</span>
            <h2 id="argumento" className="titulo-secao">{a.argumento.titulo}</h2>
            <ol className="passos-argumento">
              {a.argumento.passos.map((p, i) => (
                <li key={i} className={i === a.argumento.passos.length - 1 ? 'conclusao' : ''}>{p}</li>
              ))}
            </ol>
            <p className="nota-lateral">Fonte: {a.argumento.fonte}</p>
          </section>

          <section aria-labelledby="criticas">
            <h2 id="criticas" className="titulo-secao">Críticas que recebeu</h2>
            {a.criticas.map((c) => (
              <div key={c.quem} className="cuidado critica-aula">
                <strong>{c.quem}.</strong> {c.texto}
              </div>
            ))}
          </section>

          <section className="painel painel-faixa">
            <span className="sobretitulo">Ligação com o Rascunho</span>
            <p className="texto-leitura">{a.ligacao}</p>
            <p className="texto-leitura">
              <strong>Para ler depois:</strong> {a.leia}{' '}
              {area && <a href={`#/biblioteca/${area.id}`}>Ver a escada de leituras</a>}
            </p>
          </section>

          <section aria-labelledby="cartoes-aula">
            <h2 id="cartoes-aula" className="titulo-secao">Lembrar sem olhar</h2>
            {sessao === null ? (
              <div className="painel">
                {novos.length > 0 ? (
                  <>
                    <p>
                      {novos.length === a.cartoes.length
                        ? `Esta aula tem ${a.cartoes.length} cartões.`
                        : `Faltam ${novos.length} de ${a.cartoes.length} cartões desta aula.`}{' '}
                      Feche o texto da cabeça e responda de memória. Depois eles voltam nas suas revisões, misturados com
                      os da trilha.
                    </p>
                    <ul className="lista-simples nivel-cartoes">
                      {[1, 2, 3, 4].map((n) => {
                        const q = novos.filter((c) => c.nivel === n).length;
                        return q ? <li key={n}>{q} de {NIVEIS[n - 1].nome.toLowerCase()}</li> : null;
                      })}
                    </ul>
                    <button
                      type="button"
                      className="botao"
                      onClick={() => {
                        setSessao(novos);
                        setIndice(0);
                        document.getElementById('cartoes-aula')?.scrollIntoView();
                      }}
                    >
                      Estudar os cartões desta aula
                    </button>
                    <p className="nota-lateral">Eles contam no seu limite de cartões novos por dia.</p>
                  </>
                ) : (
                  <p>Todos os cartões desta aula já estão nas suas revisões.</p>
                )}
              </div>
            ) : indice < sessao.length ? (
              <>
                <p className="nota-lateral">
                  Cartão {indice + 1} de {sessao.length}
                  {sessao.length > unicos && ` (${sessao.length - unicos} de volta para reaprender)`}.
                </p>
                <CartaoEstudo key={indice} cartao={sessao[indice]} onFeito={depoisDeResponder} />
              </>
            ) : (
              <div className="painel">
                <p>
                  Pronto: {unicos} {unicos === 1 ? 'cartão entrou' : 'cartões entraram'} nas suas revisões, todos
                  acertados ao menos uma vez.
                </p>
                {versoes(`aula:${a.id}`, 'abertura')[0] && (
                  <div className="citacao">
                    <span className="sobretitulo">Você respondeu antes de ler</span>
                    <p className="texto-leitura pre">{versoes(`aula:${a.id}`, 'abertura')[0].texto}</p>
                  </div>
                )}
                <Escrita
                  modulo={`aula:${a.id}`}
                  tipo="fechamento"
                  linhas={4}
                  rotulo={`E agora? Responda de novo: ${a.pergunta}`}
                />
              </div>
            )}
          </section>
        </>
      )}

      <nav className="vizinhos" aria-label="Outras aulas">
        {pos > 0 ? <a href={`#/aula/${lista[pos - 1].id}`}>‹ {lista[pos - 1].nome}</a> : <span />}
        {pos < lista.length - 1 && <a href={`#/aula/${lista[pos + 1].id}`}>{lista[pos + 1].nome} ›</a>}
      </nav>
    </div>
  );
}

/** Links para as aulas ligadas a uma ficha da Biblioteca. */
export function AulasDaFicha({ ficha }: { ficha: string }) {
  const lista = aulas.filter((a) => a.ficha === ficha);
  if (!lista.length) return null;
  return (
    <p className="links-aula">
      {lista.map((a) => (
        <a key={a.id} href={`#/aula/${a.id}`} className="botao-secundario">
          Aula: {a.nome}
        </a>
      ))}
    </p>
  );
}

export const areasComAulas = new Set(aulas.map((a) => a.area));
