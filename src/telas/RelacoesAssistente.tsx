import { comArtigo, comLembretes, quandoTexto } from '../dados/lembrar';
import { useState, type FormEvent } from 'react';
import {
  CENARIOS, aplicarSugestoes, analisarConversa, avaliarMensagem, extrairDoRelato, lerConversa, mapaDescobertas, nomeCategoria,
  prepararEncontro, termometro, type Analise, type Sugerido,
} from '../dados/assistente';
import { novoId, type Pessoa } from '../dados/relacoes';
import { erroIA, pedidoAnalise, sugestoesDoRelato, useIA } from '../dados/ia';
import { TextoIA } from './RelacoesIA';

type Salvar = (p: Pessoa) => Promise<Pessoa>;

const DESTINO: Record<Sugerido['destino'], string> = {
  disse: 'O que disse', acho: 'Eu acho', evitar: 'Evitar', favorito: 'Favorito', data: 'Data',
};

/** 1. Diário: conte como foi; o app sugere o que guardar e você aprova. */
export function Diario({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const [relato, setRelato] = useState('');
  const [prox, setProx] = useState(0);
  const [sug, setSug] = useState<Sugerido[] | null>(null);
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState('');
  const [lendo, setLendo] = useState(false);
  const ia = useIA();

  /** Pelo app do Claude, a leitura com IA é outro botão: ler só com as regras do aparelho não gasta toques. */
  async function ler(comIA: boolean) {
    let s = extrairDoRelato(relato);
    setMsg('');
    if (ia && comIA) {
      setLendo(true);
      try {
        const daIA = await sugestoesDoRelato(ia, p, relato);
        const vistos = new Set(s.map((x) => x.texto.toLowerCase()));
        s = [...s, ...daIA.filter((x) => !vistos.has(x.texto.toLowerCase())).map((x) => ({ ...x, id: novoId() } as Sugerido))];
      } catch (err) {
        setMsg(`${erroIA(err)} Usei só as regras do aparelho.`);
      } finally {
        setLendo(false);
      }
    }
    setSug(s);
    setMarcadas(new Set(s.map((x) => x.id)));
  }

  async function guardar() {
    const aprovadas = (sug ?? []).filter((s) => marcadas.has(s.id));
    const { pessoa: comFicha, novos } = comLembretes(aplicarSugestoes(p, aprovadas), [{ texto: relato, em: new Date() }], 'diario', novoId);
    await salvar({
      ...comFicha,
      conversas: [...comFicha.conversas, { id: novoId(), em: new Date(), plano: '', reflexao: relato.trim(), ...(prox ? { proximidade: prox } : {}) }],
    });
    const lembrete = novos[0] ? ` Vou te lembrar ${quandoTexto(novos[0].perguntarEm)} de perguntar sobre ${comArtigo(novos[0].assunto)}.` : '';
    setMsg((aprovadas.length ? `Guardado no diário, e ${aprovadas.length} ${aprovadas.length === 1 ? 'coisa foi' : 'coisas foram'} para a ficha.` : 'Guardado no diário.') + lembrete);
    setRelato('');
    setProx(0);
    setSug(null);
  }

  const alternar = (id: string) => setMarcadas((m) => { const n = new Set(m); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <section className="painel painel-faixa" aria-labelledby="t-diario">
      <h2 id="t-diario" className="sobretitulo">Diário: como foi com {p.nome}?</h2>
      <form onSubmit={(e) => { e.preventDefault(); void ler(!ia?.deFora); }}>
        <label className="rotulo" htmlFor="diario-texto">{ia && !ia.deFora ? 'Conte do seu jeito. A IA lê o relato e sugere o que guardar; você aprova.' : 'Conte do seu jeito. Frases como “ela adora…”, “não gosta de…”, “disse que…” viram sugestões.'}</label>
        <textarea id="diario-texto" rows={3} value={relato} onChange={(e) => setRelato(e.target.value)} placeholder="Ex.: Hoje a gente jogou Peak. Ela disse que quer voltar pro teatro. Ela não gosta de filme de terror." />
        <fieldset className="termometro-escolha">
          <legend>Quão próximos vocês se sentiram? (opcional)</legend>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" className={`grau${prox === n ? ' ativo' : ''}`} aria-pressed={prox === n} onClick={() => setProx(prox === n ? 0 : n)}>
              {n}
            </button>
          ))}
          <span className="nota-lateral">1 distante · 5 muito próximos</span>
        </fieldset>
        <div className="acoes">
          <button className="botao" type="submit" disabled={!relato.trim() || lendo}>{lendo ? 'Lendo…' : ia && !ia.deFora ? 'Ler com IA e sugerir' : 'Ler e sugerir'}</button>
          {ia?.deFora && <button className="botao-secundario" type="button" disabled={!relato.trim() || lendo} onClick={() => ler(true)}>Ler com o Claude</button>}
          {msg && <span className="nota-lateral" role="status">{msg}</span>}
        </div>
      </form>
      {sug && (
        <div className="sugestoes-ficha">
          {sug.length === 0 ? (
            <p className="nota-lateral">Não achei nada para a ficha neste relato. Ele fica guardado no diário mesmo assim.</p>
          ) : (
            <>
              <h3 className="titulo-pequeno">Sugestões para a ficha (desmarque o que não quiser)</h3>
              <ul>
                {sug.map((s) => (
                  <li key={s.id}>
                    <label>
                      <input type="checkbox" checked={marcadas.has(s.id)} onChange={() => alternar(s.id)} />
                      <span className="etiqueta-hoje">{DESTINO[s.destino]}{s.categoria ? ` · ${nomeCategoria(s.categoria)}` : ''}</span>
                      <span>{s.texto}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="acoes">
            <button className="botao" type="button" onClick={guardar}>Guardar</button>
            <button className="botao-secundario" type="button" onClick={() => setSug(null)}>Voltar e editar</button>
          </div>
        </div>
      )}
    </section>
  );
}

/** 2. Analisador de conversa colada. Nada é guardado: o texto fica só nesta tela. */
export function Analisador({ p }: { p: Pessoa }) {
  const [texto, setTexto] = useState('');
  const [eu, setEu] = useState('');
  const [res, setRes] = useState<Analise | null>(null);
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(-1);
  const ia = useIA();
  const [leitura, setLeitura] = useState('');
  const [lendo, setLendo] = useState(false);

  async function lerComIA() {
    if (!ia || !res) return;
    setLendo(true);
    setLeitura('');
    try {
      const r = await ia(pedidoAnalise(p, texto, eu), { modelTier: 'default', onText: ({ text }) => setLeitura(text) });
      setLeitura(r.text);
    } catch (err) {
      setLeitura(erroIA(err));
    } finally {
      setLendo(false);
    }
  }

  function analisar(e: FormEvent) {
    e.preventDefault();
    const msgs = lerConversa(texto);
    if (msgs.length < 3) { setErro('Não reconheci a conversa. Copie as mensagens do WhatsApp com data e nome, como “[19/12, 3:36 AM] Nome: texto”.'); setRes(null); return; }
    const nomes = [...new Set(msgs.map((m) => m.autor))];
    const meuNome = eu.trim() || nomes.find((n) => n.toLowerCase() !== p.nome.toLowerCase()) || nomes[0];
    setEu(meuNome);
    setErro('');
    setLeitura('');
    setRes(analisarConversa(msgs, meuNome));
  }

  const total = res ? res.autores.reduce((s, a) => s + a.mensagens, 0) : 0;

  return (
    <section className="painel" aria-labelledby="t-analisador">
      <h2 id="t-analisador" className="sobretitulo">Analisar uma conversa</h2>
      <p className="nota-lateral">
        Cole mensagens do WhatsApp. O texto não é guardado.{' '}
        {ia ? 'A análise básica roda no aparelho; a leitura com IA só envia a conversa se você apertar o botão.' : 'Nada é enviado: fica só nesta tela.'}
      </p>
      <form onSubmit={analisar}>
        <label className="rotulo" htmlFor="conv-colar">Conversa</label>
        <textarea id="conv-colar" rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="[19/12, 3:36 AM] Você: Tem o link??" />
        <label className="rotulo" htmlFor="conv-eu">Seu nome na conversa</label>
        <input id="conv-eu" type="text" value={eu} onChange={(e) => setEu(e.target.value)} placeholder="Ex.: Murilo" autoComplete="off" />
        <div className="acoes">
          <button className="botao" type="submit" disabled={!texto.trim()}>Analisar</button>
          {texto && <button className="botao-secundario" type="button" onClick={() => { setTexto(''); setRes(null); setLeitura(''); }}>Limpar</button>}
        </div>
        {erro && <p className="nota-lateral" role="alert">{erro}</p>}
      </form>
      {res && (
        <div className="analise" aria-live="polite">
          <h3 className="titulo-pequeno">Equilíbrio</h3>
          <div className="equilibrio" role="img" aria-label={res.autores.map((a) => `${a.nome}: ${a.mensagens} mensagens`).join(', ')}>
            {res.autores.map((a, i) => (
              <span key={a.nome} className={`fatia f${i % 3}`} style={{ width: `${(a.mensagens / total) * 100}%` }}>
                {a.nome} {Math.round((a.mensagens / total) * 100)}%
              </span>
            ))}
          </div>
          <p className="nota-lateral">{res.autores.map((a) => `${a.nome} fez ${a.perguntas} ${a.perguntas === 1 ? 'pergunta' : 'perguntas'}`).join(' · ')}</p>
          <h3 className="titulo-pequeno">O que dá para melhorar</h3>
          {res.achados.length === 0 ? <p>Nada chamou atenção. Boa conversa!</p> : (
            <ul className="lista-achados">
              {res.achados.map((a, i) => (
                <li key={i}>
                  <span>{a.texto}</span>
                  {a.exemplo && <span className="fonte">“{a.exemplo.slice(0, 80)}”</span>}
                </li>
              ))}
            </ul>
          )}
          <h3 className="titulo-pequeno">Ideias para a próxima mensagem</h3>
          <ul className="lista-ideias">
            {res.proxima.map((t, i) => (
              <li key={i}>
                <span>{t}</span>
                <button type="button" className="link-botao" onClick={async () => { try { await navigator.clipboard.writeText(t); setCopiado(i); } catch { setCopiado(-2); } }}>
                  {copiado === i ? 'Copiado' : 'Copiar'}
                </button>
              </li>
            ))}
          </ul>
          {copiado === -2 && <p className="nota-lateral">Não deu para copiar aqui. Selecione o texto e copie.</p>}
          {ia && (
            <div className="leitura-ia">
              <h3 className="titulo-pequeno">Leitura do conselheiro</h3>
              {leitura ? <TextoIA texto={leitura} /> : (
                <button className="botao-secundario" type="button" onClick={lerComIA} disabled={lendo}>{lendo ? 'Lendo…' : 'Pedir uma leitura mais profunda à IA'}</button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** 3. Preparar encontro: um resumo para ler antes de ver a pessoa. */
export function PrepararEncontro({ p }: { p: Pessoa }) {
  const [aberto, setAberto] = useState(false);
  const r = prepararEncontro(p);
  return (
    <section className={`painel painel-escuro encontro${aberto ? ' aberto' : ''}`} aria-labelledby="t-encontro">
      <div className="encontro-topo">
        <h2 id="t-encontro" className="sobretitulo">Vou encontrar {p.nome}</h2>
        <button type="button" className="botao" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>{aberto ? 'Fechar' : 'Preparar'}</button>
      </div>
      {aberto && (
        <div className="encontro-corpo">
          {r.data && <p><strong>Atenção:</strong> {r.data}.</p>}
          {r.retomar && <p><strong>Retome:</strong> da última vez você anotou “{r.retomar.slice(0, 140)}”. Pergunte como ficou.</p>}
          {r.recentes.length > 0 && (<><h3 className="titulo-pequeno">Novidades que {p.nome} contou</h3><ul>{r.recentes.map((t) => <li key={t}>{t}</li>)}</ul></>)}
          {r.assuntos.length > 0 && (<><h3 className="titulo-pequeno">Assuntos que rendem</h3><ul className="chips claros">{r.assuntos.map((t) => <li key={t} className="chip">{t}</li>)}</ul></>)}
          {r.evitar.length > 0 && (<><h3 className="titulo-pequeno">Evite</h3><ul>{r.evitar.map((t) => <li key={t}>{t}</li>)}</ul></>)}
          <h3 className="titulo-pequeno">Uma pergunta para aprofundar</h3>
          <p className="pergunta-destaque">“{r.pergunta}”</p>
          {r.missao && <p className="nota-lateral">Missão do plano que cabe no encontro: {r.missao}</p>}
          <p className="nota-lateral">Celular de lado. Escute mais do que fala.</p>
        </div>
      )}
    </section>
  );
}

/** 6. Treino de conversa difícil: você escreve, o app mostra o que já tem e o que falta. */
export function TreinoDificil() {
  const [id, setId] = useState<(typeof CENARIOS)[number]['id']>(CENARIOS[0].id);
  const [texto, setTexto] = useState('');
  const [ver, setVer] = useState(false);
  const c = CENARIOS.find((x) => x.id === id)!;
  const ret = ver ? avaliarMensagem(id, texto) : [];
  return (
    <section className="painel" aria-labelledby="t-dificil">
      <h2 id="t-dificil" className="sobretitulo">Treinar uma conversa difícil</h2>
      <div className="filtros" role="tablist" aria-label="Situação">
        {CENARIOS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={x.id === id} className={`filtro${x.id === id ? ' ativo' : ''}`} onClick={() => { setId(x.id); setVer(false); }}>
            {x.titulo}
          </button>
        ))}
      </div>
      <p className="plano-objetivo">{c.situacao}</p>
      <label className="rotulo" htmlFor="dificil-texto">Escreva o que você diria</label>
      <textarea id="dificil-texto" rows={3} value={texto} onChange={(e) => { setTexto(e.target.value); setVer(false); }} />
      <div className="acoes">
        <button className="botao" type="button" disabled={!texto.trim()} onClick={() => setVer(true)}>Conferir</button>
      </div>
      {ver && (
        <ul className="checklist-retorno" aria-live="polite">
          {ret.map((r) => (
            <li key={r.texto} className={r.ok ? 'ok' : 'falta'}>
              <span aria-hidden="true">{r.ok ? '✓' : '○'}</span> {r.texto}
            </li>
          ))}
        </ul>
      )}
      <p className="nota-lateral">{c.dica} Inspirado na Comunicação Não Violenta (Rosenberg) e na escuta de Rogers. É um espelho, não uma nota.</p>
    </section>
  );
}

/** 7. Termômetro: média de proximidade por mês. */
export function Termometro({ p }: { p: Pessoa }) {
  const meses = termometro(p);
  const tem = meses.some((m) => m.media !== null);
  return (
    <section className="painel" aria-labelledby="t-termo">
      <h2 id="t-termo" className="sobretitulo">Termômetro da relação</h2>
      {!tem ? (
        <p className="nota-lateral">Marque de 1 a 5 quão próximos vocês se sentiram ao registrar no diário. Aqui aparece a média de cada mês.</p>
      ) : (
        <>
          <div className="termo-grafico" role="img" aria-label={meses.map((m) => `${m.rotulo}: ${m.media ? m.media.toFixed(1) : 'sem registro'}`).join(', ')}>
            {meses.map((m, i) => (
              <div key={i} className="termo-coluna">
                <span className="termo-valor">{m.media ? m.media.toFixed(1) : ''}</span>
                <span className="termo-barra"><span style={{ height: `${((m.media ?? 0) / 5) * 100}%` }} /></span>
                <span className="termo-mes">{m.rotulo}</span>
              </div>
            ))}
          </div>
          <p className="nota-lateral">Média do quanto você se sentiu próximo, de 1 a 5. É a sua percepção, não a dela.</p>
        </>
      )}
    </section>
  );
}

/** 8. Mapa de descobertas: o que você já sabe e uma pergunta natural para o resto. */
export function MapaDescobertas({ p }: { p: Pessoa }) {
  const mapa = mapaDescobertas(p);
  const [aberta, setAberta] = useState<string | null>(null);
  const sabe = mapa.filter((a) => a.conhecida).length;
  return (
    <section className="painel" aria-labelledby="t-mapa">
      <div className="plano-topo">
        <h2 id="t-mapa" className="sobretitulo">Mapa de descobertas</h2>
        <span className="nota-lateral">{sabe} de {mapa.length} áreas</span>
      </div>
      <p className="nota-lateral">Toque numa área em aberto para ver uma pergunta natural.</p>
      <ul className="mapa-areas">
        {mapa.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              className={`area${a.conhecida ? ' conhecida' : ''}${aberta === a.id ? ' aberta' : ''}`}
              aria-expanded={aberta === a.id}
              onClick={() => setAberta(aberta === a.id ? null : a.id)}
            >
              <span aria-hidden="true">{a.conhecida ? '✦' : '?'}</span> {a.nome}
            </button>
          </li>
        ))}
      </ul>
      {aberta && (() => {
        const a = mapa.find((x) => x.id === aberta)!;
        return (
          <p className="pergunta-area" role="status">
            {a.conhecida ? 'Você já anotou algo aqui. Para ir mais fundo: ' : 'Ainda em aberto. Experimente: '}
            <strong>“{a.pergunta}”</strong>
          </p>
        );
      })()}
    </section>
  );
}
