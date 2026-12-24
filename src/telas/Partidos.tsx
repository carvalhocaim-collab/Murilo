import { useState, type ReactNode } from 'react';
import { Capitulos, Partes } from '../componentes/Dividir';
import { Escrita } from '../componentes/Escrita';
import { Fontes as FontesDe } from '../componentes/Fontes';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { dadosDosPartidos as dados, partidoPorId, type Partido, type SituacaoCaso, type VotacaoPartidos } from '../conteudo';
import { dataConferida, numerosVelhos } from '../dados/brasil';
import { coincidencias, milhoes, SITUACOES, totalDoado, umaCasa, type Resposta, type Respostas } from '../dados/partidos';
import { NaoEncontrado } from './Modulo';
import './partidos.css';

const Fontes = ({ ids }: { ids: string[] }) => <FontesDe t={dados} ids={ids} />;
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** #/politica/partidos e #/politica/partidos/<id>. O conteúdo vem de conteudo/partidos/. */
export function Partidos({ id }: { id?: string }) {
  if (!id) return <Todos />;
  const p = partidoPorId.get(id);
  return p ? <UmPartido p={p} key={p.id} /> : <NaoEncontrado />;
}

function Conferido() {
  return (
    <>
      <p className="aviso-pequeno">Escrito pelo Claude e conferido em {dataConferida(dados.conferido)}. Ainda a revisar por você.</p>
      {numerosVelhos(dados.conferido, new Date()) && (
        <p className="aviso" role="status">Esta página já tem alguns meses, e a política muda rápido. Abra as fontes antes de usar.</p>
      )}
    </>
  );
}

function Todos() {
  return (
    <div className="pagina estreita">
      <a href="#/materia/politica" className="voltar">‹ Política</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Política</span>
        <h1>Os partidos, com fatos</h1>
        <p className="subtitulo">O que cada um diz, como votou, quanto dinheiro recebeu e o que a Justiça decidiu. O app não dá nota: quem julga é você.</p>
      </header>
      <Conferido />
      <Partes chave="politica:partidos" rotulo="Partes desta página" partes={[
        { id: 'lista', nome: 'Os partidos', conteudo: <Lista /> },
        { id: 'cegas', nome: 'Voto às cegas', conteudo: <VotoAsCegas /> },
        { id: 'comparar', nome: 'Comparar', conteudo: <Comparar /> },
        { id: 'divisao', nome: 'Por que a divisão', conteudo: <Divisao /> },
        { id: 'julgar', nome: 'Julgar', conteudo: <Julgar /> },
      ]} />
      <PerguntarCoruja tipo="direito" id="partidos" texto="Tirar dúvidas com a Coruja" />
    </div>
  );
}

function Lista() {
  return (
    <>
      <section aria-labelledby="t-lista-partidos">
        <h2 id="t-lista-partidos" className="titulo-secao">Partidos com deputados eleitos em 2026</h2>
        <p className="nota-lateral">Do maior para o menor. A ordem é o tamanho da bancada, e não uma avaliação.</p>
        <ul className="lista-partidos">
          {dados.partidos.map((p) => (
            <li key={p.id}>
              <a href={`#/politica/partidos/${p.id}`}>
                <strong>{p.sigla}</strong>
                <span>{p.nome === p.sigla ? `Número ${p.numero}` : p.nome}</span>
                <span className="nota-lateral">{plural(p.deputados, 'deputado', 'deputados')}{p.senadores > 0 && ` · ${plural(p.senadores, 'senador', 'senadores')}`}</span>
              </a>
            </li>
          ))}
        </ul>
        <p><Fontes ids={['eleitos', 'bancadas', 'senadores', 'tse']} /></p>
      </section>
      <details className="painel">
        <summary>Os {dados.semDeputado.length} partidos sem deputados</summary>
        <dl className="ficha-lei">
          {dados.semDeputado.map((p) => <div key={p.id}><dt>{p.sigla} · {p.numero}</dt><dd>{p.texto} <Fontes ids={p.fontes} /></dd></div>)}
        </dl>
      </details>
      <section className="painel" aria-labelledby="t-criterio">
        <h2 id="t-criterio" className="titulo-secao">O critério é o mesmo para todos</h2>
        <ul className="lista">
          <li>O que o partido diz vem dele mesmo ou de quem noticiou o seu programa.</li>
          <li>Os casos são decisões e acusações formais contra parlamentares e dirigentes nacionais, investigações confirmadas e punições ao partido. Parente sem cargo fica de fora.</li>
          <li>A lista de casos não é completa. Partido maior e mais antigo tem mais políticos, e por isso tende a ter mais casos: contar não basta para comparar.</li>
          <li>Todo partido termina com uma pergunta difícil, tirada do que ele disse e do que fez.</li>
        </ul>
      </section>
    </>
  );
}

/** Uma barra dividida entre sim e não. Os números ao lado dizem o mesmo em texto. */
function BarraVoto({ votos: [sim, nao] }: { votos: number[] }) {
  return (
    <span className="barra-voto" aria-hidden="true">
      {sim > 0 && <i className="voto-sim" style={{ flexGrow: sim }} />}
      {nao > 0 && <i className="voto-nao" style={{ flexGrow: nao }} />}
    </span>
  );
}

const LegendaVoto = () => (
  <p className="legenda-voto nota-lateral"><span><i className="voto-sim" /> Sim</span><span><i className="voto-nao" /> Não</span></p>
);

function LinhaVoto({ nome, votos }: { nome: ReactNode; votos: number[] }) {
  return (
    <li>
      <span className="linha-voto-nome">{nome}</span>
      <BarraVoto votos={votos} />
      <span className="linha-voto-placar">{votos[0]} sim, {votos[1]} não</span>
    </li>
  );
}

function PlacarPorPartido({ v }: { v: VotacaoPartidos }) {
  return (
    <>
      <LegendaVoto />
      <ul className="linhas-voto">
        {dados.partidos.filter((p) => v.votos[p.id]).map((p) => <LinhaVoto key={p.id} nome={<a href={`#/politica/partidos/${p.id}`}>{p.sigla}</a>} votos={v.votos[p.id]} />)}
        {dados.semDeputado.filter((p) => v.votos[p.id]).map((p) => <LinhaVoto key={p.id} nome={p.sigla} votos={v.votos[p.id]} />)}
        {v.outros.map((o) => <LinhaVoto key={o.nome} nome={`${o.nome} (extinto)`} votos={o.votos} />)}
      </ul>
    </>
  );
}

const nomeDoVoto = (r: Resposta) => (r === 'sim' ? 'A favor' : 'Contra');

/** A pessoa decide antes de saber quem votou o quê. As respostas ficam só nesta tela. */
function VotoAsCegas() {
  const [i, setI] = useState(0);
  const [respostas, setRespostas] = useState<Respostas>({});
  const lista = dados.votacoes;
  const v = lista[i];
  const responder = (r?: Resposta) => {
    if (r) setRespostas((x) => ({ ...x, [v.id]: r }));
    setI(i + 1);
  };
  const respondidas = lista.filter((x) => respostas[x.id]);

  return (
    <section className="painel painel-faixa voto-cegas" aria-labelledby="t-cegas">
      <span className="sobretitulo">Teste</span>
      <h2 id="t-cegas" className="titulo-secao">O que você faria, sem ver o partido?</h2>
      {v ? (
        <>
          <p className="nota-lateral">Votação {i + 1} de {lista.length}, na Câmara. As suas respostas não são guardadas.</p>
          <p className="pergunta-grande">{v.oque}</p>
          <dl className="ficha-lei">
            <div><dt>Quem é a favor diz</dt><dd>{v.sim}</dd></div>
            <div><dt>Quem é contra diz</dt><dd>{v.nao}</dd></div>
          </dl>
          <div className="acoes">
            <button type="button" className="botao-secundario" onClick={() => responder('sim')}>A favor</button>
            <button type="button" className="botao-secundario" onClick={() => responder('nao')}>Contra</button>
            <button type="button" className="botao-secundario" onClick={() => responder()}>Não sei</button>
          </div>
        </>
      ) : (
        <div className="resposta-quem" role="status">
          {respondidas.length === 0 ? <p>Você não votou em nenhuma. “Não sei” também é uma resposta honesta: leia as votações em Comparar e volte depois.</p> : (
            <>
              <p>Em quantas votações a maioria de cada partido ficou do seu lado:</p>
              <div className="tabela-rolagem">
                <table className="tabela-partidos">
                  <thead><tr><th scope="col">Partido</th><th scope="col">Do seu lado</th></tr></thead>
                  <tbody>
                    {coincidencias(respostas).filter((x) => x.total > 0).map((x) => (
                      <tr key={x.partido.id}><th scope="row"><a href={`#/politica/partidos/${x.partido.id}`}>{x.partido.sigla}</a></th><td>{x.iguais} de {x.total}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="cuidado"><strong>Isto não diz em quem votar.</strong> São só {lista.length} votações, escolhidas por serem conhecidas, e partidos votam igual por motivos opostos. A ordem é o tamanho da bancada. Empate ou ausência não entra na conta.</p>
              <h3>As suas respostas</h3>
              <ul className="lista">{respondidas.map((x) => <li key={x.id}><strong>{x.nome}:</strong> {nomeDoVoto(respostas[x.id]).toLowerCase()}. A Câmara aprovou por {x.total[0]} a {x.total[1]}.</li>)}</ul>
              <p>Algum partido coincidiu mais do que você esperava? E algum menos? Vale anotar isso na parte Julgar.</p>
            </>
          )}
          <button type="button" className="botao-secundario" onClick={() => { setI(0); setRespostas({}); }}>Fazer de novo</button>
        </div>
      )}
    </section>
  );
}

/** Cada votação num capítulo: o que era, os dois lados e o placar por partido. */
const Votacoes = ({ lista }: { lista: VotacaoPartidos[] }) => (
  <Capitulos inicial={null} itens={lista.map((v) => ({
    id: v.id, titulo: v.nome, sobre: `${v.data} · ${v.total[0]} a ${v.total[1]}`,
    conteudo: (
      <>
        <p className="texto-leitura">{v.oque}</p>
        <dl className="ficha-lei">
          <div><dt>Quem é a favor diz</dt><dd>{v.sim}</dd></div>
          <div><dt>Quem é contra diz</dt><dd>{v.nao}</dd></div>
          {v.repare && <div><dt>Repare</dt><dd>{v.repare}</dd></div>}
          {v.depois && <div><dt>E depois?</dt><dd>{v.depois}</dd></div>}
        </dl>
        {v.ver && <p><a href={v.ver.rota}>{v.ver.texto}</a></p>}
        <PlacarPorPartido v={v} />
        <Fontes ids={v.fontes} />
      </>
    ),
  }))} />
);

const notaTexto = (n: number | null) => (n === null ? 'sem nota' : umaCasa(n));

function Comparar() {
  const maior = Math.max(...dados.partidos.map((p) => p.fundo));
  const linhas = [...dados.partidos, ...dados.semDeputado].sort((a, b) => b.fundo - a.fundo);
  const doadas = linhas.map((p) => ({ ...p, total: totalDoado(p.id) })).sort((a, b) => b.total - a.total);
  return (
    <>
      <section aria-labelledby="t-votacoes">
        <h2 id="t-votacoes" className="titulo-secao">Como votaram na Câmara</h2>
        <p className="nota-lateral">Seis votações conhecidas, de 2023 a 2026. Os placares foram conferidos com os votos registrados na Câmara e contam os partidos como eram no dia.</p>
        <Votacoes lista={dados.votacoes} />
      </section>

      <section aria-labelledby="t-votacoes-senado">
        <h2 id="t-votacoes-senado" className="titulo-secao">Como votaram no Senado</h2>
        <p className="nota-lateral">Dez votações conhecidas, de 2023 a 2026: cinco são as mesmas propostas da Câmara. A PEC da Blindagem não aparece porque parou numa comissão. Os placares vêm dos votos registrados no Senado, com o partido de cada senador no dia.</p>
        <Votacoes lista={dados.votacoesSenado} />
      </section>

      <section className="painel" aria-labelledby="t-juntos">
        <h2 id="t-juntos" className="titulo-secao">Quando os rivais votam juntos</h2>
        <dl className="ficha-lei">{dados.juntos.map((x) => <div key={x.titulo}><dt>{x.titulo} · {x.data}</dt><dd>{x.texto} <Fontes ids={x.fontes} /></dd></div>)}</dl>
      </section>

      <section aria-labelledby="t-dinheiro">
        <h2 id="t-dinheiro" className="titulo-secao">De onde vem o dinheiro</h2>
        <dl className="ficha-lei">{dados.dinheiro.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto} <Fontes ids={x.fontes} /></dd></div>)}</dl>
        <details className="painel">
          <summary>Fundo Eleitoral de 2026, partido por partido</summary>
          <p className="nota-lateral">Em milhões de reais.</p>
          <ul className="linhas-voto">
            {linhas.map((p) => (
              <li key={p.id}>
                <span className="linha-voto-nome">{p.sigla}</span>
                <span className="barra-voto" aria-hidden="true"><i className="barra-fundo" style={{ width: `${(p.fundo / maior) * 100}%` }} /></span>
                <span className="linha-voto-placar">{umaCasa(p.fundo)}</span>
              </li>
            ))}
          </ul>
          <Fontes ids={['fundao']} />
        </details>
        <details className="painel">
          <summary>Doações de pessoas em 2026, partido por partido</summary>
          <p className="nota-lateral">Em milhões de reais, somando o que foi doado ao partido e aos candidatos dele. Não entra dinheiro público, nem o que o candidato pôs do próprio bolso.</p>
          <ul className="linhas-voto">
            {doadas.map((p) => (
              <li key={p.id}>
                <span className="linha-voto-nome">{p.sigla}</span>
                <span className="barra-voto" aria-hidden="true"><i className="barra-fundo" style={{ width: `${(p.total / doadas[0].total) * 100}%` }} /></span>
                <span className="linha-voto-placar">{umaCasa(p.total)}</span>
              </li>
            ))}
          </ul>
          <p className="nota-lateral">Os maiores doadores estão na página de cada partido. Para ver todos, um por um, abra o <a href="https://divulgacandcontas.tse.jus.br" target="_blank" rel="noreferrer">DivulgaCandContas</a>, do TSE.</p>
          <Fontes ids={dados.doacoes.fontes} />
        </details>
      </section>

      <section aria-labelledby="t-regras-partidos">
        <h2 id="t-regras-partidos" className="titulo-secao">As regras do jogo</h2>
        <dl className="ficha-lei">{dados.comoFunciona.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto} <Fontes ids={x.fontes} /></dd></div>)}</dl>
      </section>
    </>
  );
}

function Divisao() {
  const { numeros, imagina, ideia, leituras, historia, melhora } = dados.polarizacao;
  return (
    <>
      <section aria-labelledby="t-ideia">
        <h2 id="t-ideia" className="titulo-secao">{ideia.titulo}</h2>
        {ideia.texto.map((p) => <p key={p} className="texto-leitura">{p}</p>)}
        <Fontes ids={ideia.fontes} />
        <p><a href="#/rascunho">Compare com as ideias da Filosofia do Rascunho</a></p>
      </section>

      <section aria-labelledby="t-numeros-pol">
        <h2 id="t-numeros-pol" className="titulo-secao">O tamanho da divisão</h2>
        <ul className="numeros-brasil">
          {numeros.map((n) => <li key={n.valor} className="painel"><strong>{n.valor}</strong><span>{n.texto}</span><span className="nota-lateral">{n.ano}</span><Fontes ids={n.fontes} /></li>)}
        </ul>
      </section>

      <section className="painel" aria-labelledby="t-imagina">
        <h2 id="t-imagina" className="titulo-secao">Imaginamos o outro lado pior do que ele é</h2>
        <p className="texto-leitura">{imagina.texto}</p>
        <ul className="lista-imagina">
          {imagina.itens.map((x) => (
            <li key={x.frase}>
              <strong>“{x.frase}”</strong>
              <span className="imagina-linha"><span>{x.de} dizem</span><span className="barra-voto" aria-hidden="true"><i className="voto-sim" style={{ width: `${x.real}%` }} /></span><b>{x.real}</b></span>
              <span className="imagina-linha"><span>{x.por} imaginam</span><span className="barra-voto" aria-hidden="true"><i className="voto-nao" style={{ width: `${x.imaginado}%` }} /></span><b>{x.imaginado}</b></span>
            </li>
          ))}
        </ul>
        <p className="cuidado"><strong>Limite.</strong> {imagina.limite}</p>
        <Fontes ids={imagina.fontes} />
      </section>

      <section aria-labelledby="t-leituras-pol">
        <h2 id="t-leituras-pol" className="titulo-secao">Por que isso acontece? Três explicações</h2>
        <Capitulos inicial={null} itens={leituras.map((x) => ({ id: x.nome, titulo: x.nome, conteudo: <><p className="texto-leitura">{x.texto}</p><p className="cuidado"><strong>O que pesa contra.</strong> {x.limite}</p><Fontes ids={x.fontes} /></> }))} />
      </section>

      <section aria-labelledby="t-historia-pol">
        <h2 id="t-historia-pol" className="titulo-secao">Isso já aconteceu antes</h2>
        <Capitulos inicial={null} itens={historia.map((x) => ({
          id: x.titulo, titulo: x.titulo,
          conteudo: <><p className="texto-leitura">{x.texto}</p><dl className="ficha-lei"><div><dt>Parecido com hoje</dt><dd>{x.parecido}</dd></div><div><dt>Diferente de hoje</dt><dd>{x.diferente}</dd></div></dl><Fontes ids={x.fontes} /></>,
        }))} />
      </section>

      <section className="painel" aria-labelledby="t-melhora">
        <h2 id="t-melhora" className="titulo-secao">O que parece ajudar</h2>
        <p className="texto-leitura">{melhora.texto}</p>
        <Fontes ids={melhora.fontes} />
      </section>
    </>
  );
}

function Julgar() {
  const { passos, pergunta } = dados.julgar;
  return (
    <>
      <section aria-labelledby="t-passos-julgar">
        <h2 id="t-passos-julgar" className="titulo-secao">Seis passos para julgar um partido</h2>
        <ol className="caminho-lei">{passos.map((x) => <li key={x.nome}><strong>{x.nome}</strong><p className="texto-leitura">{x.texto}</p></li>)}</ol>
      </section>
      <section className="painel" aria-label="O seu critério">
        <Escrita modulo="direito:partidos" tipo="exercicio" rotulo={pergunta} linhas={7} />
      </section>
      <section aria-labelledby="t-cartoes-partidos">
        <h2 id="t-cartoes-partidos" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-partidos" cartoes={dados.cartoes} />
      </section>
    </>
  );
}

function UmPartido({ p }: { p: Partido }) {
  const usadas = (Object.keys(SITUACOES) as SituacaoCaso[]).filter((s) => p.casos.some((c) => c.status === s));
  const votacoes = dados.votacoes.filter((v) => v.votos[p.id]);
  const noSenado = dados.votacoesSenado.filter((v) => v.votos[p.id]);
  const doado = dados.doacoes.porPartido[p.id];
  return (
    <div className="pagina estreita">
      <a href="#/politica/partidos" className="voltar">‹ Os partidos</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Partido · número {p.numero}</span>
        <h1>{p.sigla}</h1>
        {p.nome !== p.sigla && <p className="subtitulo">{p.nome}</p>}
      </header>
      <Conferido />

      <dl className="ficha-partido">
        <div><dt>Deputados</dt><dd>{p.deputados} <small>de 513</small></dd></div>
        <div><dt>Senadores</dt><dd>{p.senadores} <small>de 81</small></dd></div>
        <div><dt>Fundo Eleitoral</dt><dd>{milhoes(p.fundo)}</dd></div>
        <div><dt>Registro</dt><dd>{p.registro}</dd></div>
      </dl>
      <p><Fontes ids={['eleitos', 'bancadas', 'senadores', 'fundao', 'tse']} /></p>

      <section aria-labelledby="t-diz">
        <h2 id="t-diz" className="titulo-secao">O que ele diz de si</h2>
        <p className="texto-leitura">{p.diz.texto}</p>
        <Fontes ids={p.diz.fontes} />
      </section>

      <section className="painel" aria-labelledby="t-onde">
        <h2 id="t-onde" className="titulo-secao">Onde os cientistas políticos o põem</h2>
        {p.nota === null ? <p>O partido não existia quando a pesquisa foi feita, em 2018.</p> : (
          <>
            <div className="escala-partido" aria-hidden="true"><i style={{ left: `${p.nota * 10}%` }} /></div>
            <div className="escala-nomes nota-lateral" aria-hidden="true"><span>0, esquerda</span><span>10, direita</span></div>
            <p>Média <strong>{notaTexto(p.nota)}</strong>, de 0 (esquerda) a 10 (direita), na resposta de 519 cientistas políticos em 2018{p.notaDe && `. É a nota de: ${p.notaDe}`}.</p>
            <p className="nota-lateral">É a opinião de especialistas daquele ano. O partido pode ter mudado desde então.</p>
          </>
        )}
        <Fontes ids={['ideologia']} />
      </section>

      <section aria-labelledby="t-votou">
        <h2 id="t-votou" className="titulo-secao">Como votou</h2>
        {votacoes.length + noSenado.length > 0 ? <LegendaVoto /> : <p>Não há votos deste partido nas votações desta área.</p>}
        {votacoes.length > 0 && <><h3>Na Câmara</h3><ul className="linhas-voto larga">{votacoes.map((v) => <LinhaVoto key={v.id} nome={v.nome} votos={v.votos[p.id]} />)}</ul></>}
        {noSenado.length > 0 && <><h3>No Senado</h3><ul className="linhas-voto larga">{noSenado.map((v) => <LinhaVoto key={v.id} nome={v.nome} votos={v.votos[p.id]} />)}</ul></>}
        <p className="nota-lateral">O que era cada votação e as fontes estão na parte Comparar, em <a href="#/politica/partidos">Os partidos</a>.</p>
      </section>

      <section aria-labelledby="t-doou">
        <h2 id="t-doou" className="titulo-secao">Quem doou em 2026</h2>
        <p className="texto-leitura">{plural(doado.pessoas, 'pessoa doou', 'pessoas doaram')} {milhoes(totalDoado(p.id))}: {milhoes(doado.partido)} ao partido e {milhoes(doado.candidatos)} direto aos candidatos dele.</p>
        {doado.maiores.length > 0 && <p>Quem mais doou: {doado.maiores.map((x) => `${x.nome} (${milhoes(x.valor)})`).join(', ')}.</p>}
        <p className="nota-lateral">Doar é legal, e a lei manda mostrar quem doou. O nome aparece aqui a partir de R$ 100 mil, e a mesma pessoa pode doar a vários partidos. Contas entregues ao TSE até {dataConferida(dados.doacoes.conferido)}.</p>
        <Fontes ids={dados.doacoes.fontes} />
      </section>

      <section aria-labelledby="t-casos">
        <h2 id="t-casos" className="titulo-secao">Casos na Justiça e punições</h2>
        {p.casos.length === 0 ? (
          <p>Não achei casos deste partido no critério usado para todos. Isso não prova que não existam.</p>
        ) : (
          <>
            <ul className="casos-partido">
              {p.casos.map((c) => (
                <li key={c.titulo} className="painel">
                  <span className="etiqueta-caso">{SITUACOES[c.status].rotulo}</span>
                  <h3>{c.titulo}</h3>
                  <p className="texto-leitura">{c.texto}</p>
                  <Fontes ids={c.fontes} />
                </li>
              ))}
            </ul>
            <details className="painel">
              <summary>O que cada palavra quer dizer</summary>
              <dl className="ficha-lei">{usadas.map((s) => <div key={s}><dt>{SITUACOES[s].rotulo}</dt><dd>{SITUACOES[s].texto}</dd></div>)}</dl>
            </details>
            <p className="nota-lateral">A lista não é completa. O caso é da pessoa, e não de todos os filiados.</p>
          </>
        )}
      </section>

      <section className="painel painel-faixa" aria-labelledby="t-cobrar">
        <h2 id="t-cobrar" className="titulo-secao">Uma pergunta para cobrar</h2>
        <p className="texto-leitura">{p.cobrar.texto}</p>
        <Fontes ids={p.cobrar.fontes} />
      </section>

      <section aria-labelledby="t-origem">
        <h2 id="t-origem" className="titulo-secao">De onde veio e com quem anda</h2>
        <dl className="ficha-lei">
          <div><dt>Origem</dt><dd>{p.origem.texto} <Fontes ids={p.origem.fontes} /></dd></div>
          <div><dt>Na eleição de 2026</dt><dd>{p.em2026} <Fontes ids={['t1', 't2']} /></dd></div>
          {p.federacao && <div><dt>Federação</dt><dd>{p.federacao}</dd></div>}
          {p.agora && <div><dt>Agora</dt><dd>{p.agora.texto} <Fontes ids={p.agora.fontes} /></dd></div>}
        </dl>
      </section>
      <PerguntarCoruja tipo="direito" id={`partidos.${p.id}`} texto={`Conversar sobre o ${p.sigla} com a Coruja`} />
    </div>
  );
}
