import { Retrato, pessoaDoRetrato, retratoDaAula } from '../componentes/Imagens';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { Coruja } from '../componentes/Templo';
import { EsquemasDaAula } from '../componentes/Esquema';
import { esquemas } from '../conteudo/esquemas';
import { Capitulos, Partes } from '../componentes/Dividir';
import { LinhaDaArea, MapaAula, PalpitesComparados, PorQue, PreTeste } from '../componentes/Aprender';
import { AntesEDepois, AvisoConferido, LeiturasEmDisputa, LinhaDosFatos, VerTambem } from '../componentes/HistoriaRecente';
import { OuvirAula } from '../componentes/OuvirAula';
import { RevisaoAula } from '../componentes/RevisaoAula';
import { useState } from 'react';
import { aulaPorId, aulas, marcos, type Aula } from '../conteudo';
import { areaPorId, areas } from '../conteudo/biblioteca';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { LegendaSelos, Selo } from '../componentes/Selo';
import { Escrita } from '../componentes/Escrita';
import { useEstado } from '../dados/estado';
import { firme } from '../dados/srs';
import { NaoEncontrado } from './Modulo';
import { ListaMarcos } from './Mundo';

const ano = (n: number) => (n < 0 ? `${-n} a.C.` : `${n}`);

/** "da Filosofia", "das Ciências" */
const daArea = (nome: string) => (nome.endsWith('s') ? `das ${nome}` : `da ${nome}`);

/** Aulas de uma área: as escritas para ela e as de pensadores que também têm ficha nela (como Marx em Economia). */
export function aulasDaArea(area: string) {
  const fichas = new Set(areaPorId.get(area)?.pensadores.map((p) => p.id) ?? []);
  return aulas.filter((a) => a.area === area || fichas.has(a.ficha));
}

function useProgressoAula(a: Aula) {
  const { estados } = useEstado();
  const estudados = a.cartoes.filter((c) => estados.has(c.id)).length;
  const firmes = a.cartoes.filter((c) => {
    const e = estados.get(c.id);
    return e && firme(e);
  }).length;
  return { estudados, firmes, total: a.cartoes.length };
}

/** Linha do tempo: de uma área (#/aulas/<área>) ou de todas (#/aulas). */
export function Aulas({ area }: { area?: string }) {
  const { estados } = useEstado();
  const a = area ? areaPorId.get(area) : undefined;
  if (area && !a) return <NaoEncontrado />;
  const lista = a ? aulasDaArea(a.id) : aulas;
  if (!lista.length) return <NaoEncontrado />;
  const estudadas = lista.filter((x) => x.cartoes.some((c) => estados.has(c.id))).length;
  const areasComAula = areas.filter((ar) => aulasDaArea(ar.id).length);
  return (
    <div className="pagina">
      <a href={a ? `#/biblioteca/${a.id}` : '#/biblioteca'} className="voltar">‹ {a?.nome ?? 'Biblioteca'}</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Aulas dos pensadores{a && ` · ${a.nome}`}</span>
        <h1>{a ? `Linha do tempo ${daArea(a.nome)}` : 'Linha do tempo de todas as áreas'}</h1>
        <p className="subtitulo">
          {lista.length} aulas em ordem histórica. Cada uma conta quem foi o pensador, em que mundo viveu, as ideias
          centrais, um argumento passo a passo e as críticas que recebeu. Os cartões de cada aula entram nas suas
          revisões.
        </p>
        <p className="nota-lateral">{estudadas} de {lista.length} aulas começadas.</p>
      </header>
      <nav className="filtro-areas" aria-label="Escolher área">
        <a href="#/aulas" aria-current={!a ? 'page' : undefined}>Todas</a>
        {areasComAula.map((ar) => (
          <a key={ar.id} href={`#/aulas/${ar.id}`} aria-current={a?.id === ar.id ? 'page' : undefined}>
            {ar.nome}
          </a>
        ))}
      </nav>
      <p className="aviso-pequeno">Aulas escritas pelo Claude a partir de fontes conhecidas, ainda a revisar.</p>
      {a ? (
        <ol className="linha-tempo">{lista.map((x) => <li key={x.id}><ItemLinha a={x} /></li>)}</ol>
      ) : (
        <Capitulos
          inicial={null}
          itens={[...new Set(lista.map((x) => era(x.ano)))].map((e) => {
            const daEra = lista.filter((x) => era(x.ano) === e);
            return {
              id: e,
              titulo: e,
              sobre: `${daEra.length} aulas, de ${daEra[0].nome} a ${daEra[daEra.length - 1].nome}`,
              conteudo: <ol className="linha-tempo">{daEra.map((x) => <li key={x.id}><ItemLinha a={x} mostrarArea /></li>)}</ol>,
            };
          })}
        />
      )}
    </div>
  );
}

function era(n: number) {
  if (n < 500) return 'Antiguidade';
  if (n < 1450) return 'Idade Média';
  if (n < 1800) return 'Modernidade';
  if (n < 1900) return 'Século XIX';
  if (n < 2001) return 'Século XX';
  return 'Século XXI';
}

function ItemLinha({ a, mostrarArea = false }: { a: Aula; mostrarArea?: boolean }) {
  const { estudados, firmes, total } = useProgressoAula(a);
  return (
    <a href={`#/aula/${a.id}`} className="marco">
      <span className="marco-ano">{ano(a.ano)}</span>
      <Retrato chave={retratoDaAula(a)} nome={a.nome} tamanho="pequeno" />
      <span className="marco-corpo">
        <strong>{a.nome}</strong>
        <span className="marco-pergunta">{a.pergunta}</span>
        <span className="nota-lateral">
          {mostrarArea && `${areaPorId.get(a.area)?.nome} · `}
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
  const { versoes } = useEstado();
  const [abriu, setAbriu] = useState(() => !!(a && versoes(`aula:${a.id}`, 'abertura').length));
  // Quem já tinha aberto a aula antes do pré-teste existir não precisa fazê-lo.
  const [pretestou, setPretestou] = useState(abriu);
  if (!a) return <NaoEncontrado />;

  const area = areaPorId.get(a.area);
  const lista = aulas.filter((x) => x.area === a.area);
  const pos = lista.indexOf(a);

  return (
    <div className="pagina estreita">
      <a href={`#/aulas/${a.area}`} className="voltar">‹ Linha do tempo</a>
      <header className="cabeca-pagina">
        <Retrato chave={retratoDaAula(a)} nome={a.tema ? (pessoaDoRetrato(retratoDaAula(a)) ?? a.nome) : a.nome} />
        <span className="sobretitulo">
          Aula {pos + 1} de {lista.length} · {area?.nome ?? a.area}
        </span>
        <h1>{a.nome}</h1>
        <p className="subtitulo">{a.datas}</p>
      </header>
      {a.conferido ? (
        <AvisoConferido conferido={a.conferido} />
      ) : a.revisao ? (
        <RevisaoAula revisao={a.revisao} />
      ) : (
        <p className="aviso-pequeno">Aula escrita pelo Claude a partir de fontes conhecidas, ainda a revisar.</p>
      )}
      {a.guiada && (
        <a className="ensinar-coruja guiada-entrada" href={`#/guiada/${a.id}`}>
          <Coruja tamanho={28} />
          <span>
            <strong>{versoes(`aula:${a.id}`, 'guiada').length ? 'Refazer a aula com a Coruja' : 'Aula com a Coruja, passo a passo'}</strong>
            <small>Ela explica cada ideia, pergunta e só avança quando você acerta, com ajuda em degraus. Cerca de 25 minutos.</small>
          </span>
        </a>
      )}
      <PerguntarCoruja tipo="aula" id={a.id} texto={`Tirar dúvidas sobre ${a.nome} com a Coruja`} />

      <section className="painel painel-faixa">
        <span className="sobretitulo">Antes de ler</span>
        <p className="pergunta-grande">{a.pergunta}</p>
        {abriu ? (
          <p className="nota-lateral">
            {versoes(`aula:${a.id}`, 'abertura')[0]
              ? 'Sua resposta está guardada. Releia no fim da aula e veja o que mudou.'
              : 'Você pulou esta pergunta. Ela volta no fim da aula, para responder depois de ler.'}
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

      {abriu && !pretestou && <PreTeste aula={a} aoTerminar={() => { setPretestou(true); requestAnimationFrame(() => document.querySelector('.partes-nav')?.scrollIntoView()); }} />}

      {abriu && pretestou && (
        <>
          <OuvirAula key={a.id} aula={a} />
          <Partes seguir chave={`aula:${a.id}`} rotulo="Passos da aula" partes={[
        { id: 'contexto', nome: 'Contexto', conteudo: <>
          <LinhaDaArea aula={a} />
          <section aria-labelledby="vida">
            <h2 id="vida" className="titulo-secao">{a.tema ? "O contexto" : "Quem foi e em que mundo viveu"}</h2>
            {a.contexto.map((p, i) => (
              <p key={i} className="texto-leitura">{p}</p>
            ))}
          </section>

          {marcos.some((m) => m.aulas.includes(a.id)) && (
            <section aria-labelledby="marcos-aula">
              <h2 id="marcos-aula" className="titulo-secao">Momentos da história ligados a esta aula</h2>
              <ListaMarcos lista={marcos.filter((m) => m.aulas.includes(a.id))} />
            </section>
          )}

</> },
        ...(a.comparacao ? [{ id: 'comparar', nome: 'Antes e depois', conteudo: <AntesEDepois aula={a} linhas={a.comparacao} /> }] : []),
        ...(a.linha ? [{ id: 'fatos', nome: 'Fatos', conteudo: <LinhaDosFatos aula={a} fatos={a.linha} /> }] : []),
        { id: 'ideias', nome: 'Ideias', conteudo: <>
          <section aria-labelledby="ideias">
            <h2 id="ideias" className="titulo-secao">Ideias centrais</h2>
            {esquemas[a.id] ? <EsquemasDaAula id={a.id} /> : <MapaAula aula={a} />}
            <Capitulos
              numerar
              itens={a.conceitos.map((c, i) => ({
                id: c.nome,
                titulo: c.nome,
                conteudo: (
                  <>
                    <p className="texto-leitura">{c.explicacao}</p>
                    <p className="exemplo"><strong>Exemplo:</strong> {c.exemplo}</p>
                    {c.selo && (
                      <p className="nota-selo">
                        <Selo selo={c.selo} /> <span>{c.seloNota}</span>
                      </p>
                    )}
                    <PorQue aula={a} indice={i} conceito={c.nome} />
                  </>
                ),
              }))}
            />
            {a.conceitos.some((c) => c.selo) && <LegendaSelos />}
          </section>
</> },
        { id: 'argumento', nome: 'Argumento', conteudo: <>
          <section className="painel" aria-labelledby="argumento">
            <span className="sobretitulo">Argumento passo a passo</span>
            <h2 id="argumento" className="titulo-secao">{a.argumento.titulo}</h2>
            <ol className="passos-argumento fluxo">
              {a.argumento.passos.map((p, i) => (
                <li key={i} className={i === a.argumento.passos.length - 1 ? 'conclusao' : ''}>{p}</li>
              ))}
            </ol>
            <p className="nota-lateral">Fonte: {a.argumento.fonte}</p>
          </section>

</> },
        ...(a.leituras ? [{ id: 'leituras', nome: 'Leituras', conteudo: <LeiturasEmDisputa aula={a} leituras={a.leituras} /> }] : []),
        { id: 'criticas', nome: a.tema ? 'Debates' : 'Críticas', conteudo: <>
          <section aria-labelledby="criticas">
            <h2 id="criticas" className="titulo-secao">{a.tema ? "Debates e cuidados" : "Críticas que recebeu"}</h2>
            {a.criticas.map((c) => (
              <div key={c.quem} className="cuidado critica-aula">
                <strong>{c.quem}.</strong> {c.texto}
              </div>
            ))}
          </section>

          <section className="painel painel-faixa">
            <span className="sobretitulo">{a.tema ? "Para a sua vida" : "Ligação com o Rascunho"}</span>
            <p className="texto-leitura">{a.ligacao}</p>
            <p className="texto-leitura">
              <strong>Para ler depois:</strong> {a.leia}{' '}
              {area && <a href={`#/biblioteca/${area.id}`}>Ver a escada de leituras</a>}
            </p>
          </section>
          {a.ver && <VerTambem links={a.ver} />}

</> },
        { id: 'lembrar', nome: 'Lembrar', conteudo: <>
          <section aria-labelledby="cartoes-aula">
            <h2 id="cartoes-aula" className="titulo-secao">Lembrar sem olhar</h2>
            <SessaoCartoes
              id="cartoes-aula"
              cartoes={a.cartoes}
              rotuloBotao="Estudar os cartões desta aula"
              depois={
                <>
                  <PalpitesComparados aula={a} />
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
                  <a className="ensinar-coruja" href={`#/coruja/aula/${a.id}/ensinar`}>
                    <Coruja tamanho={28} />
                    <span>
                      <strong>Ensine esta aula para a Coruja</strong>
                      <small>Explique como se ela nunca tivesse ouvido falar. Ela faz perguntas de aluna e mostra o que faltou.</small>
                    </span>
                  </a>
                </>
              }
            />
          </section>
</> },
      ]} />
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

