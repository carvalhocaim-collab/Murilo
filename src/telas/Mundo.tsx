import { AbasArea, Capitulos, Partes } from '../componentes/Dividir';
import { Retrato } from '../componentes/Imagens';
import { useState } from 'react';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { AvisoConferido } from '../componentes/AvisoConferido';
import { aulaPorId, marcos, paisPorId, paises, pessoasDoMarco, pessoasDoPais, temasDoMarco, type Marco, type Pessoa } from '../conteudo';
import { areaPorId, areas } from '../conteudo/biblioteca';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { NaoEncontrado } from './Modulo';
import { useRolarAte } from '../componentes/PecasDireitos';

const daArea = (nome: string) => (nome.endsWith('s') ? `das ${nome}` : `da ${nome}`);

function era(n: number) {
  if (n < -3000) return 'Pré-história';
  if (n < 476) return 'Antiguidade';
  if (n < 1453) return 'Idade Média';
  if (n < 1789) return 'Idade Moderna';
  if (n < 1914) return 'Século XIX';
  if (n < 2000) return 'Século XX';
  return 'Século XXI';
}

/** Um momento histórico: a data e o título sempre à vista; ao tocar, o texto e as ligações. */
export function MarcoCartao({ m, mostrarAreas = true, aberto = false }: { m: Marco; mostrarAreas?: boolean; aberto?: boolean }) {
  const ref = useRolarAte(aberto);
  return (
    <details className="marco-dobra" open={aberto} ref={ref}>
      <summary>
        <span className="marco-ano">{m.data}</span>
        <strong>{m.titulo}</strong>
      </summary>
      <div className="marco-corpo">
        <p className="texto-leitura">{m.texto}</p>
        <p className="porque-marco">
          <strong>Por que marcou:</strong> {m.porque}
        </p>
        <p className="ligacoes">
          {mostrarAreas &&
            m.areas.map((id) => (
              <a key={id} href={`#/marcos/${id}`} className="etiqueta etiqueta-area">
                {areaPorId.get(id)?.nome}
              </a>
            ))}
          {m.paises.map((id) => (
            <a key={id} href={`#/pais/${id}`} className="etiqueta etiqueta-pais">
              {paisPorId.get(id)?.nome}
            </a>
          ))}
          {m.aulas.map((id) => (
            <a key={id} href={`#/aula/${id}`} className="etiqueta etiqueta-aula">
              Aula: {aulaPorId.get(id)?.nome}
            </a>
          ))}
        </p>
        {temasDoMarco(m.id).length > 0 && (
          <p className="ligacoes">
            {temasDoMarco(m.id).map((t) => (
              <a key={t.id} href={`#/enem/tema/${t.id}`} className="etiqueta etiqueta-enem">Cai no ENEM: {t.titulo}</a>
            ))}
          </p>
        )}
        {pessoasDoMarco(m.id).length > 0 && (
          <p className="ligacoes quem-fez">
            <span className="nota-lateral">Quem fez parte:</span>
            {pessoasDoMarco(m.id).map((p) => (
              <a key={p.id} href={`#/personagem/${p.id}`} className="etiqueta etiqueta-pessoa">{p.nome}</a>
            ))}
          </p>
        )}
        <PerguntarCoruja tipo="marco" id={m.id} />
      </div>
    </details>
  );
}

export function CartoesPessoas({ lista }: { lista: Pessoa[] }) {
  return (
    <ul className="grade-pessoas">
      {lista.map((p) => (
        <li key={p.id}>
          <a href={`#/personagem/${p.id}`} className="cartao-pessoa">
            <Retrato chave={`pessoa-${p.id}`} nome={p.nome} tamanho="pequeno" />
            <span className="sobretitulo">{p.vida}</span>
            <strong>{p.nome}</strong>
            <span>{p.papel}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ListaMarcos({ lista, mostrarAreas = true, aberto }: { lista: Marco[]; mostrarAreas?: boolean; aberto?: string }) {
  return (
    <div className="lista-marcos">
      {lista.map((m) => (
        <MarcoCartao key={m.id} m={m} mostrarAreas={mostrarAreas} aberto={m.id === aberto} />
      ))}
    </div>
  );
}

/** Momentos marcantes: de uma área (#/marcos/<área>) ou de todas (#/marcos). */
export function Marcos({ area, momento }: { area?: string; momento?: string }) {
  const a = area ? areaPorId.get(area) : undefined;
  if (area && !a) return <NaoEncontrado />;
  const lista = a ? marcos.filter((m) => m.areas.includes(a.id)) : marcos;
  const eras = [...new Set(lista.map((m) => era(m.ano)))];
  const alvo = marcos.find((m) => m.id === momento);
  const comMarcos = areas.filter((ar) => marcos.some((m) => m.areas.includes(ar.id)));
  return (
    <div className="pagina">
      <AbasArea area="mundo" atual="marcos" />
      <header className="cabeca-pagina">
        <span className="sobretitulo">Momentos que marcaram{a && ` · ${a.nome}`}</span>
        <h1>{a ? `A história ${daArea(a.nome)} em ${lista.length} momentos` : 'A história em momentos marcantes'}</h1>
        <p className="subtitulo">
          Escolha uma época e toque num momento para ler o que aconteceu, por que marcou e o que ele tem a ver com as
          outras áreas.
        </p>
      </header>
      <nav className="filtro-areas" aria-label="Escolher área">
        <a href="#/marcos" aria-current={!a ? 'page' : undefined}>Todas</a>
        {comMarcos.map((ar) => (
          <a key={ar.id} href={`#/marcos/${ar.id}`} aria-current={a?.id === ar.id ? 'page' : undefined}>
            {ar.nome}
          </a>
        ))}
      </nav>
      <AvisoConferido />
      <Capitulos
        inicial={alvo ? era(alvo.ano) : eras.length <= 2 ? eras[0] : null}
        itens={eras.map((e) => {
          const daEra = lista.filter((m) => era(m.ano) === e);
          return {
            id: e,
            titulo: e,
            sobre: daEra.length === 1 ? `1 momento · ${daEra[0].data}` : `${daEra.length} momentos · de ${daEra[0].data} a ${daEra[daEra.length - 1].data}`,
            conteudo: <ListaMarcos lista={daEra} aberto={momento} />,
          };
        })}
      />
    </div>
  );
}

/** A página de um país: o resumo, por que importa, a linha do tempo, as ligações e os cartões. */
export function PaisTela({ id }: { id: string }) {
  const p = paisPorId.get(id);
  if (!p) return <NaoEncontrado />;
  const marcosAqui = marcos.filter((m) => m.paises.includes(p.id));
  return (
    <div className="pagina estreita">
      <a href="#/mundo" className="voltar">‹ Mapa do mundo</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Mundo · {p.continente}</span>
        <h1>{p.nome}</h1>
        <p className="subtitulo">{p.resumo}</p>
      </header>
      <AvisoConferido />
      <PerguntarCoruja tipo="pais" id={p.id} texto={`Perguntar à Coruja sobre ${p.nome}`} />

      {p.id === 'brasil' && (
        <p><a href="#/brasil" className="botao-secundario">Brasil hoje: problemas e soluções</a>{' '}
          <a href="#/direitos" className="botao-secundario">Direitos e leis</a></p>
      )}

      <Partes chave={`pais:${p.id}`} rotulo={`Partes da página: ${p.nome}`} partes={[
        { id: 'resumo', nome: 'Resumo', conteudo: <>
      {p.ficha && (
        <dl className="ficha-pais">
          {p.ficha.map((f) => (
            <div key={f.rotulo}>
              <dt>{f.rotulo}</dt>
              <dd>{f.valor}</dd>
            </div>
          ))}
        </dl>
      )}

      <section className="painel painel-faixa" aria-labelledby="porque">
        <h2 id="porque" className="titulo-secao">Por que importa para o mundo</h2>
        <ul className="lista">{p.porque.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </section>

      <section aria-labelledby="conexoes">
        <h2 id="conexoes" className="titulo-secao">Como este país aparece nas outras áreas</h2>
        <div className="conexoes">
          {p.conexoes.map((c, i) => (
            <div key={i} className="conexao">
              <a href={`#/biblioteca/${c.area}`} className="etiqueta etiqueta-area">
                {areaPorId.get(c.area)?.nome}
              </a>
              <p className="texto-leitura">{c.texto}</p>
            </div>
          ))}
        </div>
      </section>

</> },
        p.capitulos && { id: 'historia', nome: 'História', conteudo: <>
      {p.capitulos && (
        <section aria-labelledby="capitulos">
          <h2 id="capitulos" className="titulo-secao">A história em {p.capitulos.length} capítulos</h2>
          <Capitulos
            numerar
            itens={p.capitulos.map((c) => ({
              id: c.titulo,
              titulo: c.titulo,
              sobre: c.periodo,
              conteudo: c.paragrafos.map((t, j) => <p key={j} className="texto-leitura">{t}</p>),
            }))}
          />
        </section>
      )}

</> },
        { id: 'tempo', nome: 'Linha do tempo', conteudo: <>
      <section aria-labelledby="linha">
        <h2 id="linha" className="titulo-secao">A história em {p.linha.length} momentos</h2>
        <div className="lista-marcos">
          {p.linha.map((l) => (
            <details key={l.ano + l.titulo} className="marco-dobra">
              <summary>
                <span className="marco-ano">{l.ano}</span>
                <strong>{l.titulo}</strong>
              </summary>
              <p className="marco-corpo texto-leitura">{l.texto}</p>
            </details>
          ))}
        </div>
      </section>

      {marcosAqui.length > 0 && (
        <section aria-labelledby="marcos-pais">
          <h2 id="marcos-pais" className="titulo-secao">Momentos marcantes que aconteceram aqui</h2>
          <ListaMarcos lista={marcosAqui} />
        </section>
      )}

</> },
        pessoasDoPais(p.id).length > 0 && { id: 'pessoas', nome: 'Pessoas', conteudo: <>
      {pessoasDoPais(p.id).length > 0 && (
        <section aria-labelledby="pessoas-pais">
          <h2 id="pessoas-pais" className="titulo-secao">Pessoas que mudaram essa história</h2>
          <CartoesPessoas lista={pessoasDoPais(p.id)} />
        </section>
      )}

</> },
        p.geografia && { id: 'geografia', nome: 'Geografia', conteudo: <>
      {p.geografia && (
        <section className="painel" aria-labelledby="geografia">
          <h2 id="geografia" className="titulo-secao">Geografia</h2>
          {p.geografia.map((t, i) => <p key={i} className="texto-leitura">{t}</p>)}
        </section>
      )}

</> },
        !!(p.livros || p.aulas.length || p.leia) && { id: 'livros', nome: 'Livros e aulas', conteudo: <>
      {p.livros && (
        <section className="painel" aria-labelledby="livros">
          <h2 id="livros" className="titulo-secao">Livros sobre {p.nome}, do mais fácil ao mais difícil</h2>
          <p className="nota-lateral">Nível 1: leitura gostosa, romance ou relato. Nível 2: história para o público geral. Nível 3: obra densa ou acadêmica. Confira a edição em português antes de comprar.</p>
          <ol className="lista-livros-pais">
            {p.livros.map((l) => (
              <li key={l.titulo}>
                <span className={`nivel-livro n${l.nivel}`}>Nível {l.nivel}</span>
                <div>
                  <strong>{l.titulo}</strong>, <span>{l.autor}</span>
                  <p>{l.sobre}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {(p.aulas.length > 0 || p.leia) && (
        <section className="painel" aria-labelledby="ir-alem">
          <h2 id="ir-alem" className="titulo-secao">Para ir além</h2>
          {p.aulas.length > 0 && (
            <p className="links-aula">
              {p.aulas.map((a) => (
                <a key={a} href={`#/aula/${a}`} className="botao-secundario">
                  Aula: {aulaPorId.get(a)?.nome}
                </a>
              ))}
            </p>
          )}
          {p.leia && (
            <p className="texto-leitura">
              <strong>Para ler:</strong> {p.leia}
            </p>
          )}
        </section>
      )}

</> },
        { id: 'cartoes', nome: 'Lembrar', conteudo: <>
      <section aria-labelledby="cartoes-pais">
        <h2 id="cartoes-pais" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="cartoes-pais" cartoes={p.cartoes} mostrarNiveis={false} rotuloBotao={`Estudar os cartões: ${p.nome}`} />
      </section>
</> },
      ]} />
    </div>
  );
}

/** Lista dos países com página, por continente: alternativa ao mapa e atalho no celular. */
export function ListaPaises() {
  const continentes = [...new Set(paises.map((p) => p.continente))].sort((a, b) => a.localeCompare(b, 'pt'));
  const [filtro, setFiltro] = useState<string | null>(null);
  const lista = continentes.filter((c) => !filtro || c === filtro);
  return (
    <div className="lista-paises-caixa">
      <nav className="filtro-areas" aria-label="Filtrar por continente">
        <button type="button" aria-pressed={filtro === null} onClick={() => setFiltro(null)}>
          Todos
        </button>
        {continentes.map((c) => (
          <button key={c} type="button" aria-pressed={filtro === c} onClick={() => setFiltro(c)}>
            {c}
          </button>
        ))}
      </nav>
      <div className="lista-paises">
        {lista.map((c) => (
          <div key={c}>
            <h3>{c}</h3>
            <ul>
              {paises
                .filter((p) => p.continente === c)
                .map((p) => (
                  <li key={p.id}>
                    <a href={`#/pais/${p.id}`}>{p.nome}</a>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
