import { Partes } from '../componentes/Dividir';
import { useState } from 'react';
import { Conferido, Fontes, useRolarAte } from '../componentes/PecasDireitos';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { cargoPorId, direitos, type Cargo } from '../conteudo';
import { Conferir } from './Conferir';
import { NaoEncontrado } from './Modulo';
import { Partidos } from './Partidos';
import './brasil.css';
import './direitos.css';

/** #/politica/<id>: como o governo, as leis e a Justiça funcionam. O conteúdo vem de conteudo/direitos/ e conteudo/partidos/. */
export function Politica({ id, item }: { id: string; item?: string }) {
  if (id === 'poderes') return <Poderes aberto={item} key={item ?? 'poderes'} />;
  if (id === 'leis') return <ComoFunciona />;
  if (id === 'judiciario') return <Judiciario />;
  if (id === 'partidos') return <Partidos id={item} />;
  if (id === 'conferir') return <Conferir />;
  return <NaoEncontrado />;
}

const NIVEIS = ['País', 'Estado', 'Cidade', 'Justiça e controle'];

function Poderes({ aberto }: { aberto?: string }) {
  const { poderes } = direitos;
  return (
    <div className="pagina estreita">
      <a href="#/materia/politica" className="voltar">‹ Política</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Política</span>
        <h1>Quem faz o quê na política</h1>
        <p className="subtitulo">O Legislativo faz as leis e fiscaliza. O Executivo governa. O Judiciário julga. Um limita o outro, para ninguém mandar sozinho.</p>
      </header>
      <Conferido em={poderes.conferido} />
      {NIVEIS.map((n) => (
        <section key={n} aria-labelledby={`t-nivel-${n}`}>
          <h2 id={`t-nivel-${n}`} className="titulo-secao">{n}</h2>
          <div className="leis-direitos">
            {poderes.cargos.filter((c) => c.nivel === n).map((c) => <CargoTela key={c.id} c={c} aberto={c.id === aberto} />)}
          </div>
        </section>
      ))}
      <DeQuemE />
      <section aria-labelledby="t-cartoes-poderes">
        <h2 id="t-cartoes-poderes" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-poderes" cartoes={poderes.cartoes} />
      </section>
      <Escola />
      <PerguntarCoruja tipo="direito" id="poderes" texto="Tirar dúvidas com a Coruja" />
    </div>
  );
}

function CargoTela({ c, aberto }: { c: Cargo; aberto: boolean }) {
  const ref = useRolarAte(aberto);
  return (
    <details className="painel lei-direito" open={aberto} ref={ref}>
      <summary>
        <strong>{c.nome}</strong>
        <span className="nota-lateral">{c.poder}</span>
      </summary>
      <div className="corpo-lei">
        <h3>O que faz</h3>
        <ul className="passos-lei">{c.faz.map((f) => <li key={f}>{f}</li>)}</ul>
        <h3>O que não faz</h3>
        <p className="texto-leitura">{c.naoFaz}</p>
        <dl className="ficha-lei">
          <div><dt>Como chega lá</dt><dd>{c.chega}</dd></div>
          <div><dt>Quanto tempo fica</dt><dd>{c.tempo}</dd></div>
          {c.recente && <div><dt>Bom saber</dt><dd>{c.recente}</dd></div>}
          {c.debate && <div><dt>Em debate</dt><dd>{c.debate}</dd></div>}
        </dl>
        <Fontes ids={c.fontes} />
      </div>
    </details>
  );
}

/** Um problema de cada vez: o estudante escolhe quem deve resolver e vê o porquê. */
function DeQuemE() {
  const { quem } = direitos.poderes;
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const q = quem[i];
  return (
    <section className="painel painel-faixa" aria-labelledby="t-de-quem">
      <span className="sobretitulo">Teste</span>
      <h2 id="t-de-quem" className="titulo-secao">De quem é a tarefa?</h2>
      {!q ? (
        <>
          <p role="status">Você acertou {acertos} de {quem.length}.</p>
          <button type="button" className="botao-secundario" onClick={() => { setI(0); setEscolha(null); setAcertos(0); }}>Fazer de novo</button>
        </>
      ) : (
        <>
          <p className="nota-lateral">{i + 1} de {quem.length}</p>
          <p className="pergunta-grande">{q.situacao}</p>
          <div className="opcoes-quem">
            {q.opcoes.map((o) => (
              <button
                key={o}
                type="button"
                disabled={!!escolha}
                className={`opcao-quem ${escolha && o === q.certa ? 'certa' : ''} ${escolha === o && o !== q.certa ? 'errada' : ''}`}
                onClick={() => { setEscolha(o); if (o === q.certa) setAcertos((n) => n + 1); }}
              >
                {cargoPorId.get(o)?.nome}
              </button>
            ))}
          </div>
          {escolha && (
            <div role="status" className="resposta-quem">
              <p><strong>{escolha === q.certa ? 'Isso.' : `É tarefa de: ${cargoPorId.get(q.certa)?.nome}.`}</strong> {q.porque}</p>
              <button type="button" className="botao" onClick={() => { setI(i + 1); setEscolha(null); }}>{i + 1 < quem.length ? 'Próxima' : 'Ver resultado'}</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ComoFunciona() {
  const c = direitos.comoFunciona;
  return (
    <div className="pagina estreita">
      <a href="#/materia/politica" className="voltar">‹ Política</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Política</span>
        <h1>Como uma lei funciona</h1>
        <p className="subtitulo">Quais regras mandam mais, como uma ideia vira lei e como ler o texto sem se perder.</p>
      </header>
      <Conferido em={c.conferido} />

      <Partes seguir chave="politica:leis" rotulo="Partes desta página" partes={[
        { id: 'piramide', nome: 'Qual vale mais', conteudo: <>
      <section aria-labelledby="t-piramide">
        <h2 id="t-piramide" className="titulo-secao">Qual regra vale mais</h2>
        <p className="nota-lateral">Todas devem respeitar a Constituição. A emenda passa a fazer parte dela, e a medida provisória tem a mesma força de uma lei. Decretos e portarias ficam abaixo das leis.</p>
        <ol className="piramide-leis">
          {c.piramide.map((x) => <li key={x.nome}><strong>{x.nome}</strong><span>{x.texto}</span></li>)}
        </ol>
      </section>

</> },
        { id: 'caminho', nome: 'O caminho', conteudo: <>
      <section aria-labelledby="t-caminho">
        <h2 id="t-caminho" className="titulo-secao">O caminho de uma lei</h2>
        <p className="nota-lateral">O exemplo é a lei de 2026 que pôs educação política na escola.</p>
        <ol className="caminho-lei">
          {c.caminho.map((x) => (
            <li key={x.passo}>
              <strong>{x.passo}</strong>
              <p className="texto-leitura">{x.texto}</p>
              <p className="nota-lateral">{x.exemplo}</p>
            </li>
          ))}
        </ol>
      </section>

</> },
        { id: 'ler', nome: 'Como ler', conteudo: <>
      <section className="painel" aria-labelledby="t-regras">
        <h2 id="t-regras" className="titulo-secao">Quatro regras que valem para todas</h2>
        <dl className="ficha-lei">{c.regras.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto}</dd></div>)}</dl>
      </section>

      <section className="painel" aria-labelledby="t-ler">
        <h2 id="t-ler" className="titulo-secao">Como ler um artigo</h2>
        <dl className="ficha-lei">{c.ler.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto}</dd></div>)}</dl>
        <Fontes ids={c.fontes} />
      </section>

</> },
        { id: 'lembrar', nome: 'Lembrar', conteudo: <>
      <section aria-labelledby="t-cartoes-leis">
        <h2 id="t-cartoes-leis" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-leis" cartoes={c.cartoes} />
      </section>
</> },
      ]} />
      <PerguntarCoruja tipo="direito" id="leis" texto="Tirar dúvidas com a Coruja" />
    </div>
  );
}

function Escola() {
  const { escola } = direitos.comoFunciona;
  return (
    <section className="painel" aria-labelledby="t-escola">
      <h2 id="t-escola" className="titulo-secao">{escola.titulo}</h2>
      {escola.texto.map((p) => <p key={p} className="texto-leitura">{p}</p>)}
      <p className="cuidado"><strong>Em debate.</strong> {escola.debate}</p>
      <Fontes ids={escola.fontes} />
    </section>
  );
}

function Lista({ itens }: { itens: { nome: string; texto: string }[] }) {
  return <dl className="ficha-lei">{itens.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto}</dd></div>)}</dl>;
}

function Judiciario() {
  const j = direitos.judiciario;
  return (
    <div className="pagina estreita">
      <a href="#/materia/politica" className="voltar">‹ Política</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Política</span>
        <h1>Como a Justiça funciona</h1>
        <p className="subtitulo">Quem investiga, quem acusa, quem defende e quem julga, e o que acontece do boletim de ocorrência até a sentença.</p>
      </header>
      <Conferido em={j.conferido} />

      <Partes seguir chave="politica:judiciario" rotulo="Partes desta página" partes={[
        { id: 'quem', nome: 'Quem é quem', conteudo: <>
      <section className="painel" aria-labelledby="t-tipos">
        <h2 id="t-tipos" className="titulo-secao">Civil ou criminal?</h2>
        <Lista itens={j.tipos} />
      </section>

      <section className="painel" aria-labelledby="t-quem-e-quem">
        <h2 id="t-quem-e-quem" className="titulo-secao">Quem é quem</h2>
        <Lista itens={j.quem} />
      </section>

</> },
        { id: 'caminho', nome: 'O caminho', conteudo: <>
      <section aria-labelledby="t-caminho-caso">
        <h2 id="t-caminho-caso" className="titulo-secao">O caminho de um caso criminal</h2>
        <ol className="caminho-lei">
          {j.caminho.map((x) => (
            <li key={x.passo}>
              <strong>{x.passo}</strong>
              <p className="texto-leitura">{x.texto}</p>
              <p className="nota-lateral">{x.exemplo}</p>
            </li>
          ))}
        </ol>
      </section>

</> },
        { id: 'tribunais', nome: 'Tribunais', conteudo: <>
      <section className="painel" aria-labelledby="t-degraus">
        <h2 id="t-degraus" className="titulo-secao">Os degraus da Justiça</h2>
        <Lista itens={j.degraus} />
      </section>

      <section className="painel" aria-labelledby="t-ramos">
        <h2 id="t-ramos" className="titulo-secao">Para qual Justiça vai o caso</h2>
        <Lista itens={j.ramos} />
      </section>

</> },
        { id: 'penas', nome: 'Penas', conteudo: <>
      <section className="painel" aria-labelledby="t-palavras">
        <h2 id="t-palavras" className="titulo-secao">Como entender uma pena</h2>
        <Lista itens={j.palavras} />
        <Fontes ids={j.fontes} />
      </section>

</> },
        { id: 'lembrar', nome: 'Lembrar', conteudo: <>
      <section aria-labelledby="t-cartoes-judiciario">
        <h2 id="t-cartoes-judiciario" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-judiciario" cartoes={j.cartoes} />
      </section>
</> },
      ]} />
      <p>Precisa usar a Justiça? Veja <a href="#/direitos/justica">como fazer um direito valer</a>, até sem dinheiro.</p>
      <PerguntarCoruja tipo="direito" id="judiciario" texto="Tirar dúvidas com a Coruja" />
    </div>
  );
}
