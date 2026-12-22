import { useEffect, useRef, useState } from 'react';
import { Escrita } from '../componentes/Escrita';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { aulaPorId, cargoPorId, direitos, temaDireitoPorId, temaEnemPorId, type Cargo, type LeiExplicada, type TemaDireito } from '../conteudo';
import { dataConferida, numerosVelhos } from '../dados/brasil';
import { leisGuardadas, lugarDaLei, marcador } from '../dados/direitos';
import { useEstado } from '../dados/estado';
import { NaoEncontrado } from './Modulo';
import './brasil.css';
import './direitos.css';

export function Direitos({ id, item }: { id?: string; item?: string }) {
  if (!id) return <Inicio />;
  if (id === 'poderes') return <Poderes aberto={item} key={item ?? 'poderes'} />;
  if (id === 'leis') return <ComoFunciona />;
  const t = temaDireitoPorId.get(id);
  return t ? <Tema t={t} aberta={item} key={`${id}/${item ?? ''}`} /> : <NaoEncontrado />;
}

function Fontes({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <span className="fonte-brasil">
      {ids.length > 1 ? 'Fontes: ' : 'Fonte: '}
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && '; '}
          <a href={direitos.fontes[id].url} target="_blank" rel="noreferrer">{direitos.fontes[id].nome}</a>
        </span>
      ))}
    </span>
  );
}

function Conferido({ em }: { em: string }) {
  return (
    <>
      <p className="aviso-pequeno">Escrito pelo Claude e conferido em {dataConferida(em)}. Ainda a revisar por você. Serve para estudar e não substitui um advogado.</p>
      {numerosVelhos(em, new Date()) && (
        <p className="aviso" role="status">Esta página já tem alguns meses, e leis mudam. Abra as fontes antes de usar.</p>
      )}
    </>
  );
}

function Inicio() {
  const { estados, escritas } = useEstado();
  const guardadas = leisGuardadas(escritas);
  const { escola } = direitos.comoFunciona;
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Direitos e leis</span>
        <h1>O que é seu por direito, e quem cobrar</h1>
        <p className="subtitulo">Cada lei em palavras simples: o que diz, por que existe, exemplos do dia a dia, até onde vai e o que fazer quando não cumprem.</p>
      </header>

      <nav className="portas-direitos" aria-label="Para entender o básico">
        <a href="#/direitos/poderes" className="painel painel-faixa">
          <strong>Quem faz o quê</strong>
          <span>Presidente, ministros, senadores, governadores, prefeitos e a Justiça.</span>
        </a>
        <a href="#/direitos/leis" className="painel painel-faixa">
          <strong>Como uma lei funciona</strong>
          <span>Como ela nasce, quem pode mudar e como ler um artigo.</span>
        </a>
      </nav>

      {guardadas.length > 0 && (
        <section aria-labelledby="t-guardados">
          <h2 id="t-guardados" className="titulo-secao">Os direitos que você guardou</h2>
          <ul className="lista">
            {guardadas.map(({ tema, lei }) => (
              <li key={`${tema.id}/${lei.id}`}><a href={`#/direitos/${tema.id}/${lei.id}`}>{lei.nome}</a> <span className="nota-lateral">· {tema.titulo}</span></li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-temas-direitos">
        <h2 id="t-temas-direitos" className="titulo-secao">Os seus direitos</h2>
        <ul className="grade-temas">
          {direitos.temas.map((t) => {
            const estudados = t.cartoes.filter((c) => estados.has(c.id)).length;
            return (
              <li key={t.id}>
                <a href={`#/direitos/${t.id}`} className="cartao-tema">
                  <strong>{t.titulo}</strong>
                  <span>{t.pergunta}</span>
                  <span className="nota-lateral">
                    {t.leis.length} leis explicadas{estudados > 0 && ` · ${estudados} de ${t.cartoes.length} cartões estudados`}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="painel" aria-labelledby="t-aconteceu">
        <h2 id="t-aconteceu" className="titulo-secao">Aconteceu comigo</h2>
        <ul className="situacoes-direitos">
          {direitos.situacoes.map((s) => <li key={s.ir}><a href={`#/direitos/${s.ir}`}>{s.texto}</a></li>)}
        </ul>
        <p className="nota-lateral">Em perigo agora, ligue 190.</p>
      </section>

      <section className="painel" aria-labelledby="t-escola">
        <h2 id="t-escola" className="titulo-secao">{escola.titulo}</h2>
        {escola.texto.map((p) => <p key={p} className="texto-leitura">{p}</p>)}
        <p className="cuidado"><strong>Em debate.</strong> {escola.debate}</p>
        <Fontes ids={escola.fontes} />
      </section>
    </div>
  );
}

function Tema({ t, aberta }: { t: TemaDireito; aberta?: string }) {
  return (
    <div className="pagina estreita">
      <a href="#/direitos" className="voltar">‹ Direitos e leis</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Os seus direitos</span>
        <h1>{t.titulo}</h1>
        <p className="subtitulo">{t.resumo}</p>
      </header>
      <Conferido em={t.conferido} />

      <section aria-labelledby="t-leis">
        <h2 id="t-leis" className="titulo-secao">As leis</h2>
        <p className="nota-lateral">Toque em uma para abrir.</p>
        <div className="leis-direitos">
          {t.leis.map((l) => <Lei key={l.id} t={t} l={l} aberta={l.id === aberta} />)}
        </div>
      </section>

      <section className="painel painel-faixa" aria-labelledby="t-debate">
        <span className="sobretitulo">Em debate</span>
        <h2 id="t-debate" className="pergunta-grande">{t.debate.pergunta}</h2>
        <dl className="ficha-lei">
          {t.debate.lados.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto}</dd></div>)}
        </dl>
        <Fontes ids={t.debate.fontes} />
        <Escrita modulo={`direito:${t.id}`} tipo="exercicio" linhas={5} rotulo={`${t.debate.pensar} Escreva a sua posição e o melhor argumento contra ela.`} />
      </section>

      <section aria-labelledby="t-cartoes-direito">
        <h2 id="t-cartoes-direito" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-direito" cartoes={t.cartoes} rotuloBotao="Estudar os cartões deste tema" />
      </section>

      <section className="painel" aria-labelledby="t-alem-direito">
        <h2 id="t-alem-direito" className="titulo-secao">Para entender melhor</h2>
        <p className="ligacoes">
          {t.ligacoes.aulas.map((a) => <a key={a} href={`#/aula/${a}`} className="etiqueta etiqueta-aula">Aula: {aulaPorId.get(a)?.nome}</a>)}
          {t.ligacoes.temas.map((x) => <a key={x} href={`#/enem/tema/${x}`} className="etiqueta etiqueta-enem">ENEM: {temaEnemPorId.get(x)?.titulo}</a>)}
        </p>
        <PerguntarCoruja tipo="direito" id={`${t.id}/debater`} texto="Debater este tema com a Coruja" />
      </section>
    </div>
  );
}

/** Rola até o item pedido na rota, depois que a tela abriu. */
function useRolarAte(ligado: boolean) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ligado) ref.current?.scrollIntoView({ block: 'start' });
  }, [ligado]);
  return ref;
}

function Lei({ t, l, aberta }: { t: TemaDireito; l: LeiExplicada; aberta: boolean }) {
  const { versoes, escrever } = useEstado();
  const ref = useRolarAte(aberta);
  const lugar = lugarDaLei(t.id, l.id);
  const guardada = versoes(lugar, 'decisao')[0]?.texto === marcador(true);
  return (
    <details className="painel lei-direito" open={aberta} ref={ref}>
      <summary>
        <strong>{l.nome}</strong>
        <span className="nota-lateral">{l.norma}</span>
        {l.nova && <span className="etiqueta-nova">{l.nova}</span>}
      </summary>
      <div className="corpo-lei">
        <h3>O que a lei diz</h3>
        <p className="texto-leitura">{l.diz}</p>
        <h3>Por que ela existe</h3>
        <p className="texto-leitura">{l.porque}</p>
        <h3>Como funciona na prática</h3>
        <ul className="casos-lei">
          {l.exemplos.map((e) => <li key={e.caso}><em>{e.caso}</em><span>{e.vale}</span></li>)}
        </ul>
        <h3>Até onde vai</h3>
        <p className="texto-leitura">{l.limites}</p>
        <h3>O que fazer</h3>
        <ol className="passos-lei">{l.usar.map((p) => <li key={p}>{p}</li>)}</ol>
        <Fontes ids={l.fontes} />
        <div className="acoes">
          <button type="button" className="botao-secundario" aria-pressed={guardada} onClick={() => escrever(lugar, 'decisao', 0, marcador(!guardada))}>
            {guardada ? 'Guardado. Tirar da lista' : 'Guardar nos meus direitos'}
          </button>
          <PerguntarCoruja tipo="direito" id={`${t.id}.${l.id}`} texto="Perguntar sobre esta lei" />
        </div>
      </div>
    </details>
  );
}

const NIVEIS = ['País', 'Estado', 'Cidade', 'Justiça e controle'];

function Poderes({ aberto }: { aberto?: string }) {
  const { poderes } = direitos;
  return (
    <div className="pagina estreita">
      <a href="#/direitos" className="voltar">‹ Direitos e leis</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Direitos e leis</span>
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
      <a href="#/direitos" className="voltar">‹ Direitos e leis</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Direitos e leis</span>
        <h1>Como uma lei funciona</h1>
        <p className="subtitulo">Quais regras mandam mais, como uma ideia vira lei e como ler o texto sem se perder.</p>
      </header>
      <Conferido em={c.conferido} />

      <section aria-labelledby="t-piramide">
        <h2 id="t-piramide" className="titulo-secao">Qual regra vale mais</h2>
        <p className="nota-lateral">Todas devem respeitar a Constituição. A emenda passa a fazer parte dela, e a medida provisória tem a mesma força de uma lei. Decretos e portarias ficam abaixo das leis.</p>
        <ol className="piramide-leis">
          {c.piramide.map((x) => <li key={x.nome}><strong>{x.nome}</strong><span>{x.texto}</span></li>)}
        </ol>
      </section>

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

      <section className="painel" aria-labelledby="t-regras">
        <h2 id="t-regras" className="titulo-secao">Quatro regras que valem para todas</h2>
        <dl className="ficha-lei">{c.regras.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto}</dd></div>)}</dl>
      </section>

      <section className="painel" aria-labelledby="t-ler">
        <h2 id="t-ler" className="titulo-secao">Como ler um artigo</h2>
        <dl className="ficha-lei">{c.ler.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto}</dd></div>)}</dl>
        <Fontes ids={c.fontes} />
      </section>

      <section aria-labelledby="t-cartoes-leis">
        <h2 id="t-cartoes-leis" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-leis" cartoes={c.cartoes} />
      </section>
      <PerguntarCoruja tipo="direito" id="leis" texto="Tirar dúvidas com a Coruja" />
    </div>
  );
}
