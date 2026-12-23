import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { cartaoPorId, type CartaoConteudo } from '../conteudo';
import { BotaoOuvir } from '../componentes/Ouvir';
import { useEstado } from '../dados/estado';
import { erroIA, useIA, type Mensagem } from '../dados/ia';
import {
  CONSIGO, FRASES_RU, INDICE_FRASE, INDICE_INPUT, INDICE_LEITURA, INDICE_NIVEL, LINGUAS, MARCOS_HORAS, MODULO_LINGUAS, SITUACOES_CONVERSA, TEXTOS, TIPOS_INPUT, TRILHA_VIDEOS,
  ETAPAS, alfabetoCompleto, etapaAtual, licaoFeita, licoesDe, pronunciaDe, resultadosPronuncia, situacaoEtapas, ultimoPorTopico, buscaYoutube, comecoDaLingua, embutirYoutube, frasesDe, frasesMinhas, idDoYoutube, linguaPorId, mesDeEstudo,
  minutosPorSemana, montarConversaLingua, nivelEstimado, planoDoDia, proximoTeste, registrarFrasesMinhas, registrosInput, resumoFrases, resumoInput,
  revisoesHoje, separarCorrecao, sessaoDoDia, testesNivel,
  leituras, textosDe,
  type Entendi, type LeituraFeita, type FraseMinha, type IdLingua, type Lingua, type RegistroInput, type RespostaConsigo, type TesteNivel, type TipoInput,
} from '../dados/linguas';
import { NaoEncontrado } from './Modulo';
import { Etapas, Gramatica, Metodo, Pronuncia, SessaoLingua } from './LinguasCurso';
import { AulaDoDia, Caderno, Diario, GuardarErrosDaConversa, Missoes } from './LinguasProfessor';
import './linguas.css';
import { TextoIA } from './RelacoesIA';

const dataCurta = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
const horas = (min: number) => (min < 60 ? `${min} min` : `${(min / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} h`);

/** Mantém as frases guardadas por você no mapa de cartões, para aparecerem nas revisões. */
export function useFrasesMinhas() {
  const { escritas } = useEstado();
  useMemo(() => registrarFrasesMinhas(escritas, cartaoPorId), [escritas]);
}

/** Todos os cartões de uma língua: os do baralho e os que você guardou. */
function useCartoesDaLingua(l: IdLingua): CartaoConteudo[] {
  const { escritas } = useEstado();
  useFrasesMinhas();
  return useMemo(() => [...cartaoPorId.values()].filter((c) => c.id.startsWith(`l.${l}.`)), [l, escritas]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** #/linguas, #/linguas/en, #/linguas/en/frases… */
export function Linguas({ partes }: { partes: string[] }) {
  const [, id, secao, extra] = partes;
  if (!id) return <VisaoGeral />;
  const l = linguaPorId.get(id as IdLingua);
  if (!l) return <NaoEncontrado />;
  const conteudo =
    !secao ? <Hoje l={l} />
      : secao === 'frases' ? <Frases l={l} />
        : secao === 'input' ? <Input l={l} />
          : secao === 'conversa' ? <Conversa l={l} />
            : secao === 'videos' ? <Videos l={l} />
              : secao === 'leitura' ? (extra ? <Leitura l={l} id={extra} key={extra} /> : <Leituras l={l} />)
                : secao === 'nivel' ? <Nivel l={l} />
                  : secao === 'etapas' ? <Etapas l={l} />
                  : secao === 'gramatica' ? <Gramatica l={l} id={extra} key={extra ?? 'todas'} />
                  : secao === 'pronuncia' ? <Pronuncia l={l} id={extra} key={extra ?? 'todos'} />
                  : secao === 'metodo' ? <Metodo l={l} />
                  : secao === 'diario' ? <Diario l={l} />
                  : secao === 'erros' ? <Caderno l={l} />
                  : secao === 'missoes' ? <Missoes l={l} id={extra} key={extra ?? 'todas'} />
                  : <NaoEncontrado />;
  const abas = [
    ['', 'Hoje'], ['etapas', 'Etapas'], ['frases', 'Frases'], ['gramatica', 'Gramática'], ['pronuncia', 'Pronúncia'], ['missoes', 'Missões'], ['diario', 'Diário'],
    ['erros', 'Caderno de erros'], ['input', 'Horas de input'], ['conversa', 'Conversa'], ['videos', 'Vídeos'], ['leitura', 'Leitura'], ['nivel', 'Nível'], ['metodo', 'Por que funciona'],
  ];
  return (
    <div className="pagina linguas">
      <a className="voltar" href="#/linguas">‹ Línguas</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Línguas</span>
        <h1>{l.nome}</h1>
      </header>
      <nav className="filtro-areas abas-linguas" aria-label={`Partes de ${l.nome}`} ref={(n) => n?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })}>
        {abas.map(([s, rotulo]) => (
          <a key={s} href={`#/linguas/${l.id}${s ? `/${s}` : ''}`} aria-current={(secao ?? '') === s ? 'page' : undefined}>{rotulo}</a>
        ))}
      </nav>
      {conteudo}
    </div>
  );
}

function VisaoGeral() {
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Línguas</span>
        <h1>Inglês e russo, do zero</h1>
      </header>
      <div className="grade-linguas">
        {LINGUAS.map((l) => <PainelLingua key={l.id} l={l} />)}
      </div>
      <details className="painel mais-info">
        <summary>Como dividir o tempo entre as duas</summary>
        <p>
          O inglês como língua principal agora, uns 45 minutos por dia. O russo em ritmo menor, 20 a 30 minutos,
          porque leva cerca do dobro do tempo para quem fala português. Nos 2 primeiros meses de russo, só o alfabeto.
        </p>
        <p>
          O que mais funciona, segundo as pesquisas: ouvir e ler muito, revisar frases com repetição espaçada e conversar recebendo correção.
        </p>
      </details>
      <p className="nota-lateral">
        O conteúdo desta área (frases, textos e trilha) foi escrito pelo Claude e ainda está a revisar. As frases em russo marcam a sílaba tônica com um acento (´),
        que não aparece em textos russos comuns.
      </p>
    </div>
  );
}

function PainelLingua({ l }: { l: Lingua }) {
  const { estados, escritas } = useEstado();
  const cartoes = useCartoesDaLingua(l.id);
  const agora = new Date();
  const f = resumoFrases(l.id, estados, cartoes);
  const inp = resumoInput(registrosInput(escritas, l.id), agora);
  const testes = testesNivel(escritas, l.id);
  const mes = mesDeEstudo(comecoDaLingua(l.id, estados, escritas), agora);
  const { fase } = planoDoDia(l.id, mes);
  const s = sessaoDoDia(l.id, estados, cartoes, agora, l.novosPorDia);
  const ultimo = testes[testes.length - 1];
  return (
    <section className="painel painel-lingua" aria-labelledby={`t-${l.id}`}>
      <span className="sobretitulo">{l.minutosPorDia} por dia</span>
      <h2 id={`t-${l.id}`} className="titulo-secao">{l.nome}</h2>
      <p className="nota-lateral">{fase}</p>
      <div className="acoes">
        <a className="botao" href={`#/linguas/${l.id}`}>Estudar {l.nome.toLowerCase()} hoje</a>
        {s.revisar.length + s.novos.length > 0 && <span className="nota-lateral">{s.revisar.length + s.novos.length} frases para hoje</span>}
      </div>
      <dl className="numeros-lingua">
        <div><dt>Frases firmes</dt><dd>{f.firmes} <span>de {f.total}</span></dd></div>
        <div><dt>Input</dt><dd>{horas(inp.minutos)}</dd></div>
        <div><dt>Nível</dt><dd>{ultimo ? ultimo.nivel : '—'}</dd></div>
      </dl>
    </section>
  );
}

// ---- Hoje: o plano do dia ----

function Hoje({ l }: { l: Lingua }) {
  const { estados, escritas, revisoes } = useEstado();
  const cartoes = useCartoesDaLingua(l.id);
  const agora = new Date();
  const mes = mesDeEstudo(comecoDaLingua(l.id, estados, escritas), agora);
  const plano = planoDoDia(l.id, mes);
  const s = sessaoDoDia(l.id, estados, cartoes, agora, l.novosPorDia);
  const inp = resumoInput(registrosInput(escritas, l.id), agora);
  const feitasHoje = revisoesHoje(revisoes, l.id, agora);
  const prox = proximoTeste(testesNivel(escritas, l.id), agora);

  return (
    <>
      <AulaDoDia l={l} />
      <p className="nota-lateral">
        {plano.fase}. Hoje: {feitasHoje} {feitasHoje === 1 ? 'cartão revisado' : 'cartões revisados'} e {inp.hoje} min de escuta.
        {l.id === 'en' && mes >= 3 && ' Nesta fase, some uma conversa de 30 minutos por semana (troca de idiomas ou professor).'}
      </p>
      <ProximoPasso l={l} />
      {prox.vencido && (
        <section className="painel">
          <p>
            {testesNivel(escritas, l.id).length ? 'Já se passaram 3 meses desde o último teste de nível.' : 'Faça o primeiro teste de nível para ter um ponto de partida.'}{' '}
            <a href={`#/linguas/${l.id}/nivel`}>Fazer o teste de nível ›</a>
          </p>
        </section>
      )}
      <details className="painel mais-info">
        <summary>Escolher outro treino</summary>
        <ul className="grade-atalhos">
          <li><a href={`#/linguas/${l.id}/frases`}><strong>Frases</strong><span>{s.revisar.length} para revisar, {s.novos.length} novas hoje</span></a></li>
          <li><a href={`#/linguas/${l.id}/input`}><strong>Horas de input</strong><span>{horas(inp.minutos)} no total{inp.proximo ? `; próximo marco: ${inp.proximo} h` : ''}</span></a></li>
          <li><a href={`#/linguas/${l.id}/missoes`}><strong>Missões de conversa</strong><span>Uma cena com objetivo, correção e nota no fim</span></a></li>
          <li><a href={`#/linguas/${l.id}/diario`}><strong>Diário</strong><span>3 a 5 frases por dia, corrigidas pela Coruja</span></a></li>
          <li><a href={`#/linguas/${l.id}/erros`}><strong>Caderno de erros</strong><span>Seus erros viram cartões de revisão</span></a></li>
          <li><a href={`#/linguas/${l.id}/conversa`}><strong>Conversa livre</strong><span>Escreva, receba correção e continue</span></a></li>
          <li><a href={`#/linguas/${l.id}/videos`}><strong>Vídeos por nível</strong><span>Com legenda em {l.nome.toLowerCase()} e botão para guardar frases</span></a></li>
          <li><a href={`#/linguas/${l.id}/leitura`}><strong>Leitura</strong><span>Textos curtos de filosofia, história e ciências</span></a></li>
          <li><a href={`#/linguas/${l.id}/nivel`}><strong>Teste de nível</strong><span>{prox.vencido ? 'Pode fazer agora' : `Próximo em ${prox.dias} dias`}</span></a></li>
        </ul>
      </details>
    </>
  );
}

/** A etapa em que você está e o próximo passo dela: a lição ou o som que falta. */
function ProximoPasso({ l }: { l: Lingua }) {
  const { estados, escritas } = useEstado();
  const sit = situacaoEtapas(l.id, estados, escritas, new Date());
  const n = etapaAtual(sit);
  const e = ETAPAS[l.id].find((x) => x.numero === n)!;
  const licao = licoesDe(l.id).find((x) => x.etapa <= n && !licaoFeita(x, estados));
  const feitos = ultimoPorTopico(resultadosPronuncia(escritas, l.id));
  const som = pronunciaDe(l.id).find((t) => t.etapa <= n && t.pares && (feitos.get(t.id)?.acertos ?? 0) < (feitos.get(t.id)?.total ?? 1) * 0.8);
  return (
    <section className="painel">
      <span className="sobretitulo">Etapa {n} de {ETAPAS[l.id].length} · {e.nivel}</span>
      <h2 className="titulo-secao">{e.nome}</h2>
      <p>{e.objetivo}</p>
      <ul className="grade-atalhos">
        {licao && <li><a href={`#/linguas/${l.id}/gramatica/${licao.id}`}><strong>Próxima lição</strong><span>{licao.titulo}</span></a></li>}
        {som && <li><a href={`#/linguas/${l.id}/pronuncia/${som.id}`}><strong>Treinar o som</strong><span>{som.titulo}</span></a></li>}
        {l.id === 'ru' && n === 1 && <li><a href="#/linguas/ru/pronuncia/tonica"><strong>Sílaba tônica</strong><span>Toque na sílaba forte</span></a></li>}
        <li><a href={`#/linguas/${l.id}/etapas`}><strong>Ver todas as etapas</strong><span>O que vem depois, do zero ao B2</span></a></li>
      </ul>
    </section>
  );
}

// ---- Frases: revisão espaçada com áudio ----

function Frases({ l }: { l: Lingua }) {
  const { estados, escritas } = useEstado();
  const cartoes = useCartoesDaLingua(l.id);
  const [sessao, setSessao] = useState<{ ids: string[]; novos: Set<string> } | null>(null);
  const [terminou, setTerminou] = useState(false);
  const agora = new Date();
  const s = sessaoDoDia(l.id, estados, cartoes, agora, l.novosPorDia);
  const r = resumoFrases(l.id, estados, cartoes);
  const minhas = frasesMinhas(escritas).filter((f) => f.lingua === l.id);

  function comecar() {
    setSessao({ ids: [...s.revisar, ...s.novos].map((c) => c.id), novos: new Set(s.novos.map((c) => c.id)) });
    setTerminou(false);
  }

  if (sessao) return <SessaoLingua l={l} ids={sessao.ids} novos={sessao.novos} aoTerminar={() => { setSessao(null); setTerminou(true); }} />;

  return (
    <>
      <section className="painel">
        {terminou ? <p>Sessão concluída. As frases voltam quando estiverem perto de serem esquecidas.</p> : null}
        <p>
          {s.revisar.length + s.novos.length === 0
            ? 'Nada para hoje. Volte amanhã: espaçar as revisões é o que fixa a memória.'
            : `Hoje: ${s.revisar.length} para revisar e ${s.novos.length} ${s.novos.length === 1 ? 'nova' : 'novas'}.`}
        </p>
        {s.revisar.length + s.novos.length > 0 && <button type="button" className="botao" onClick={comecar}>{terminou ? 'Continuar' : 'Começar'}</button>}
        <p className="nota-lateral">
          {r.vistas} de {r.total} frases já vistas, {r.firmes} firmes (lembradas com memória de duas semanas ou mais). Elas também aparecem nas Revisões gerais, misturadas com as outras matérias.
        </p>
        {l.id === 'ru' && !alfabetoCompleto(estados) && (
          <p className="nota-lateral">As frases em russo começam depois das {FRASES_RU.filter((f) => f.grupo === 'Alfabeto').length} letras do alfabeto.</p>
        )}
      </section>
      <section aria-labelledby="t-baralho">
        <h2 id="t-baralho" className="titulo-secao">O baralho</h2>
        {[...new Set(frasesDe(l.id).map((f) => f.grupo))].map((g) => (
          <details key={g} className="perguntas">
            <summary>{g} ({frasesDe(l.id).filter((f) => f.grupo === g).length})</summary>
            <ul className="lista-frases">
              {frasesDe(l.id).filter((f) => f.grupo === g).map((f) => (
                <li key={f.id}>
                  <span lang={l.id} className="frase-alvo">{f.alvo}</span>
                  <span>{f.pt}</span>
                  <span className="nota-lateral">{estados.has(`l.${l.id}.${f.id}`) ? 'já vista' : 'ainda não vista'}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <details className="perguntas" open={minhas.length > 0}>
          <summary>Frases que você guardou ({minhas.length})</summary>
          {minhas.length === 0
            ? <p className="nota-lateral">Guarde frases dos vídeos e das leituras: elas viram cartões e entram aqui.</p>
            : (
              <ul className="lista-frases">
                {minhas.map((f) => (
                  <li key={f.id}><span lang={l.id} className="frase-alvo">{f.alvo}</span><span>{f.pt}</span><span className="nota-lateral">{f.origem}</span></li>
                ))}
              </ul>
            )}
          <GuardarFrase l={l} origem="" />
        </details>
      </section>
    </>
  );
}

/** Guarda uma frase como cartão de revisão. */
function GuardarFrase({ l, origem, inicial = '', inicialPt = '' }: { l: Lingua; origem: string; inicial?: string; inicialPt?: string }) {
  const { escrever } = useEstado();
  const [alvo, setAlvo] = useState(inicial);
  const [pt, setPt] = useState('');
  const [de, setDe] = useState(origem);
  const [ok, setOk] = useState('');
  useEffect(() => setDe(origem), [origem]);
  useEffect(() => { setAlvo(inicial); setPt(inicialPt); }, [inicial, inicialPt]);
  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!alvo.trim()) return;
    const f: FraseMinha = { lingua: l.id, alvo: alvo.trim(), pt: pt.trim(), origem: de.trim() };
    await escrever(MODULO_LINGUAS, 'questionario', INDICE_FRASE, JSON.stringify(f));
    setOk(`Guardada: "${f.alvo}". Ela entra no seu baralho de frases e depois nas revisões.`);
    setAlvo('');
    setPt('');
  }
  return (
    <form className="form-lingua" onSubmit={salvar}>
      <span className="sobretitulo">Guardar uma frase como cartão</span>
      <label className="rotulo" htmlFor={`alvo-${l.id}-${origem}`}>Frase em {l.nome.toLowerCase()}</label>
      <input type="text" id={`alvo-${l.id}-${origem}`} lang={l.id} value={alvo} onChange={(e) => setAlvo(e.target.value)} placeholder={l.id === 'en' ? 'I want to learn.' : 'Я хочу́ учи́ться.'} />
      <label className="rotulo" htmlFor={`pt-${l.id}-${origem}`}>O que quer dizer, em português</label>
      <input type="text" id={`pt-${l.id}-${origem}`} value={pt} onChange={(e) => setPt(e.target.value)} placeholder="Eu quero aprender." />
      <label className="rotulo" htmlFor={`de-${l.id}-${origem}`}>De onde veio (opcional)</label>
      <input type="text" id={`de-${l.id}-${origem}`} value={de} onChange={(e) => setDe(e.target.value)} placeholder="Nome do vídeo ou do texto" />
      <div className="acoes">
        <button type="submit" className="botao" disabled={!alvo.trim()}>Guardar frase</button>
      </div>
      {ok && <p className="nota-lateral" role="status">{ok}</p>}
    </form>
  );
}

// ---- Horas de input ----

function RegistrarInput({ l, tituloInicial = '', tipoInicial = 'video' }: { l: Lingua; tituloInicial?: string; tipoInicial?: TipoInput }) {
  const { escrever } = useEstado();
  const [tipo, setTipo] = useState<TipoInput>(tipoInicial);
  const [titulo, setTitulo] = useState(tituloInicial);
  const [minutos, setMinutos] = useState('');
  const [entendi, setEntendi] = useState(50);
  const [ok, setOk] = useState('');
  useEffect(() => setTitulo(tituloInicial), [tituloInicial]);
  const min = Math.round(Number(minutos.replace(',', '.')));
  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!(min > 0 && min <= 600)) return;
    const r: RegistroInput = { lingua: l.id, tipo, titulo: titulo.trim(), minutos: min, entendi };
    await escrever(MODULO_LINGUAS, 'questionario', INDICE_INPUT, JSON.stringify(r));
    setOk(`Registrado: ${min} min.`);
    setMinutos('');
  }
  return (
    <form className="form-lingua" onSubmit={salvar}>
      <span className="sobretitulo">Registrar o que você assistiu, ouviu ou leu</span>
      <fieldset className="filtros" aria-label="Tipo">
        {TIPOS_INPUT.map((t) => (
          <button key={t.id} type="button" className="filtro" aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>{t.nome}</button>
        ))}
      </fieldset>
      <label className="rotulo" htmlFor={`tit-${l.id}`}>O quê (opcional)</label>
      <input type="text" id={`tit-${l.id}`} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Nome do vídeo, podcast ou texto" />
      <label className="rotulo" htmlFor={`min-${l.id}`}>Minutos</label>
      <input type="text" id={`min-${l.id}`} inputMode="numeric" value={minutos} onChange={(e) => setMinutos(e.target.value.replace(/[^\d,.]/g, ''))} placeholder="20" />
      <label className="rotulo" htmlFor={`ent-${l.id}`}>Quanto você entendeu: {entendi}%</label>
      <input id={`ent-${l.id}`} type="range" min={0} max={100} step={10} value={entendi} onChange={(e) => setEntendi(Number(e.target.value))} />
      <p className="nota-lateral">O ideal é entender entre 70% e 90%. Muito menos que isso: procure algo mais fácil. Quase tudo: suba um degrau.</p>
      <div className="acoes"><button type="submit" className="botao" disabled={!(min > 0 && min <= 600)}>Registrar</button></div>
      {ok && <p className="nota-lateral" role="status">{ok}</p>}
    </form>
  );
}

function Input({ l }: { l: Lingua }) {
  const { escritas } = useEstado();
  const agora = new Date();
  const regs = registrosInput(escritas, l.id);
  const r = resumoInput(regs, agora);
  const semanas = minutosPorSemana(regs, agora);
  const maximo = Math.max(60, ...semanas.map((s) => s.minutos));
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          Quanto mais horas você passa entendendo a língua, mais ela entra. Registrar mostra o progresso de verdade, não só quantos dias seguidos você abriu o app.
        </p>
        <dl className="numeros-lingua">
          <div><dt>Total</dt><dd>{horas(r.minutos)}</dd></div>
          <div><dt>Últimos 7 dias</dt><dd>{horas(r.ultimos7)}</dd></div>
          <div><dt>Entendeu, em média</dt><dd>{r.entendi === null ? '—' : `${r.entendi}%`}</dd></div>
        </dl>
        {r.proximo && (
          <p className="nota-lateral">
            Próximo marco: {r.proximo} horas. Faltam {horas(Math.max(1, Math.round(r.proximo * 60 - r.minutos)))}.
            Marcos: {MARCOS_HORAS.map((m) => (r.horas >= m ? `${m} h ✓` : `${m} h`)).join(' · ')}
          </p>
        )}
      </section>
      <section className="painel">
        <h2 className="sobretitulo">Minutos por semana</h2>
        <ul className="barras-semana" aria-label="Minutos de input por semana">
          {semanas.map((s) => (
            <li key={s.inicio.getTime()}>
              <span className="barra-semana" style={{ height: `${Math.max(2, (s.minutos / maximo) * 100)}%` }} aria-hidden="true" />
              <span className="nota-lateral">{s.minutos}</span>
              <span className="nota-lateral">{s.inicio.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span>
            </li>
          ))}
        </ul>
      </section>
      <RegistrarInput l={l} />
      {regs.length > 0 && (
        <section aria-labelledby="t-hist-input">
          <h2 id="t-hist-input" className="titulo-secao">Últimos registros</h2>
          <ul className="lista-frases">
            {regs.slice(0, 15).map((x) => (
              <li key={x.em.getTime()}>
                <span>{x.titulo || TIPOS_INPUT.find((t) => t.id === x.tipo)?.nome}</span>
                <span>{x.minutos} min · entendeu {x.entendi}%</span>
                <span className="nota-lateral">{dataCurta(x.em)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

// ---- Conversa com IA ----

function Conversa({ l }: { l: Lingua }) {
  const { escritas } = useEstado();
  const ia = useIA();
  const ultimo = testesNivel(escritas, l.id).at(-1);
  const nivel = ultimo?.nivel ?? 'Pré-A1';
  const [msgs, setMsgs] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState('');
  const [parcial, setParcial] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const parar = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement>(null);
  useEffect(() => () => parar.current?.abort(), []);
  useEffect(() => { if (msgs.length) fim.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [msgs.length]);

  async function enviar(t: string) {
    if (!ia || !t.trim() || ocupado) return;
    const novas: Mensagem[] = [...msgs, { role: 'user', content: t.trim() }];
    setMsgs(novas);
    setTexto('');
    setErro('');
    setOcupado(true);
    setParcial('');
    parar.current = new AbortController();
    try {
      const r = await ia(montarConversaLingua(l.id, nivel, novas), {
        modelTier: 'default', cache: false, signal: parar.current.signal, onText: ({ text }) => setParcial(text),
      });
      setMsgs([...novas, { role: 'assistant', content: r.text }]);
    } catch (e) {
      if ((e as { name?: string })?.name !== 'AbortError') {
        setErro(erroIA(e));
        setMsgs(msgs);
        setTexto(t);
      }
    } finally {
      setOcupado(false);
      setParcial('');
    }
  }

  const Resposta = ({ t }: { t: string }) => {
    const { conversa, correcao } = separarCorrecao(t);
    return (
      <>
        <div lang={l.id}><TextoIA texto={conversa} /></div>
        {correcao && (
          <div className="correcao-lingua">
            <span className="sobretitulo">Correção</span>
            <TextoIA texto={correcao} />
            <GuardarErrosDaConversa l={l} correcao={correcao} />
          </div>
        )}
        {conversa && <BotaoOuvir texto={conversa.split('\n').filter((x) => !/^\s*\(/.test(x)).join(' ')} lang={l.voz} />}
      </>
    );
  };

  return (
    <section className="painel conselheiro" aria-labelledby="t-conversa">
      <h2 id="t-conversa" className="sobretitulo">Parceiro de conversa · nível {nivel}</h2>
      <p className="nota-lateral">
        Escreva em {l.nome.toLowerCase()} (ou em português, se travar). A IA responde no seu nível, aponta cada erro com a regra e não elogia frase errada.
        Ela também erra, principalmente em russo: na dúvida, confira com um professor ou nativo.
      </p>
      {ia === undefined && <p className="nota-lateral" role="status">Procurando a IA…</p>}
      {ia === null && (
        <p className="nota-lateral aviso-ia">
          A conversa usa a mesma IA da Coruja. Ela funciona dentro do Claude (na prévia) ou com a sua chave da Anthropic, guardada em <a href="#/ajustes/coruja">Ajustes</a>.
        </p>
      )}
      {ia && (
        <>
          {msgs.length === 0 && (
            <ul className="comecos">
              {SITUACOES_CONVERSA[l.id].map((s) => (
                <li key={s.titulo}><button type="button" className="filtro" disabled={ocupado} onClick={() => enviar(s.abertura)}>{s.titulo}</button></li>
              ))}
            </ul>
          )}
          <div className="chat" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`bolha ${m.role === 'user' ? 'minha' : 'dele'}`}>
                {m.role === 'user' ? <p lang={l.id}>{m.content}</p> : <Resposta t={m.content} />}
              </div>
            ))}
            {ocupado && <div className="bolha dele">{parcial ? <TextoIA texto={parcial} /> : <p className="pensando">Pensando…</p>}</div>}
            <div ref={fim} />
          </div>
          {erro && <p className="nota-lateral" role="alert">{erro}</p>}
          <form className="form-chat" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
            <label className="escondido" htmlFor="chat-lingua">Sua mensagem</label>
            <textarea
              id="chat-lingua" rows={2} lang={l.id} value={texto} onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); enviar(texto); } }}
              placeholder={l.id === 'en' ? 'Write in English…' : 'Напиши́те по-ру́сски…'}
            />
            <div className="acoes">
              {ocupado
                ? <button className="botao-secundario" type="button" onClick={() => parar.current?.abort()}>Parar</button>
                : <button className="botao" type="submit" disabled={!texto.trim()}>Enviar</button>}
              {msgs.length > 0 && !ocupado && <button className="link-botao" type="button" onClick={() => setMsgs([])}>Nova conversa</button>}
            </div>
          </form>
          <p className="nota-lateral">A conversa não fica guardada. Se uma correção ensinar algo útil, guarde a frase certa em Frases.</p>
        </>
      )}
    </section>
  );
}

// ---- Vídeos por nível ----

function Videos({ l }: { l: Lingua }) {
  const [link, setLink] = useState('');
  const [video, setVideo] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const idLido = idDoYoutube(link);
  const degraus = TRILHA_VIDEOS[l.id];
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          Assistir vídeos na língua tem efeito forte no aprendizado, e vídeos educativos rendem mais que séries e filmes.
          Use legenda em {l.nome.toLowerCase()}, não em português: ajuda mais o vocabulário.
        </p>
      </section>
      <section className="painel">
        <h2 className="sobretitulo">Assistir aqui</h2>
        <form className="form-lingua" onSubmit={(e) => { e.preventDefault(); if (idLido) { setVideo(idLido); } }}>
          <label className="rotulo" htmlFor={`yt-${l.id}`}>Cole o link de um vídeo do YouTube</label>
          <input type="text" id={`yt-${l.id}`} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" inputMode="url" />
          <label className="rotulo" htmlFor={`ytn-${l.id}`}>Nome do vídeo (para o registro)</label>
          <input type="text" id={`ytn-${l.id}`} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: In Simple Russian, episódio 1" />
          <div className="acoes">
            <button type="submit" className="botao" disabled={!idLido}>Abrir com legenda em {l.nome.toLowerCase()}</button>
            {link.trim() && !idLido && <span className="nota-lateral" role="alert">Esse link não parece ser de um vídeo do YouTube.</span>}
          </div>
        </form>
        {video && (
          <>
            <div className="video-lingua">
              <iframe
                src={embutirYoutube(video, l.legenda)}
                title={nome || 'Vídeo'}
                allow="encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
              />
            </div>
            <p className="nota-lateral">
              Se o vídeo não abrir aqui, <a href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noreferrer">abra no YouTube</a> e ligue a legenda em {l.nome.toLowerCase()} no botão CC.
            </p>
            <div className="grade-dupla">
              <GuardarFrase l={l} origem={nome} />
              <RegistrarInput l={l} tituloInicial={nome} tipoInicial="video" />
            </div>
          </>
        )}
      </section>
      <section aria-labelledby="t-trilha-videos">
        <h2 id="t-trilha-videos" className="titulo-secao">Trilha por nível</h2>
        <ol className="trilha-videos">
          {degraus.map((d) => (
            <li key={d.nivel} className="painel">
              <span className="sobretitulo">{d.quando}</span>
              <h3 className="titulo-pequeno">{d.nivel}</h3>
              <p>{d.dica}</p>
              <ul className="lista-frases">
                {d.sugestoes.map((s) => (
                  <li key={s.titulo}>
                    <a href={buscaYoutube(s.busca)} target="_blank" rel="noreferrer">{s.titulo} ›</a>
                    <span className="nota-lateral">{s.porque}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <p className="nota-lateral">Os links abrem uma busca no YouTube. Escolha um vídeo, copie o link e cole acima para assistir com a legenda certa e guardar frases.</p>
      </section>
    </>
  );
}

// ---- Leitura ligada às outras matérias ----

function Leituras({ l }: { l: Lingua }) {
  const { escritas } = useEstado();
  const textos = textosDe(l.id);
  const lidos = new Set(leituras(escritas, l.id).map((r) => r.texto));
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          Textos curtos sobre o que você estuda nas outras áreas do app. Leia em voz alta, tente entender sem a tradução e só depois confira.
        </p>
        <p className="nota-lateral">{textos.filter((t) => lidos.has(t.id)).length} de {textos.length} lidos, do mais fácil ao mais difícil.</p>
      </section>
      <ul className="grade-atalhos">
        {textos.map((t) => (
          <li key={t.id}>
            <a href={`#/linguas/${l.id}/leitura/${t.id}`}>
              <strong lang={l.id}>{t.titulo}</strong>
              <span>{t.materia} · nível {t.nivel.toLowerCase()}{lidos.has(t.id) && ' · lido ✓'}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

function Leitura({ l, id }: { l: Lingua; id: string }) {
  const t = TEXTOS.find((x) => x.id === id && x.lingua === l.id);
  const [frase, setFrase] = useState({ alvo: '', pt: '' });
  if (!t) return <NaoEncontrado />;
  return (
    <article className="leitura-lingua">
      <a className="voltar" href={`#/linguas/${l.id}/leitura`}>‹ Todos os textos</a>
      <span className="sobretitulo">{t.materia} · nível {t.nivel.toLowerCase()}</span>
      <h2 className="titulo-secao" lang={l.id}>{t.titulo}</h2>
      <p className="aviso-pequeno">Escrito pelo Claude, ainda a revisar.</p>
      <div className="painel texto-alvo" lang={l.id}>
        {t.paragrafos.map((p) => <p key={p}>{p}</p>)}
        <BotaoOuvir texto={t.paragrafos.join(' ')} lang={l.voz} rotulo="Ouvir o texto" />
      </div>
      <details className="perguntas">
        <summary>Palavras ({t.glossario.length})</summary>
        <ul className="lista-frases">
          {t.glossario.map((g) => (
            <li key={g.alvo}>
              <span lang={l.id} className="frase-alvo">{g.alvo}</span>
              <span>{g.pt}</span>
              <button type="button" className="link-botao" onClick={() => setFrase(g)}>Guardar</button>
            </li>
          ))}
        </ul>
      </details>
      <details className="perguntas">
        <summary>Perguntas sobre o texto</summary>
        <ol>
          {t.perguntas.map((q) => (
            <li key={q.pergunta}>
              <p lang={l.id}>{q.pergunta}</p>
              <details><summary>Ver resposta</summary><p>{q.resposta}</p></details>
            </li>
          ))}
        </ol>
      </details>
      <details className="perguntas">
        <summary>Tradução (só depois de tentar)</summary>
        {t.traducao.map((p) => <p key={p}>{p}</p>)}
      </details>
      <TerminarLeitura l={l} id={t.id} />
      <GuardarFrase l={l} origem={`Texto: ${t.titulo}`} inicial={frase.alvo} inicialPt={frase.pt} />
      {t.ligacao && <p><a href={t.ligacao.href}>{t.ligacao.rotulo} ›</a></p>}
      <RegistrarInput l={l} tituloInicial={`Texto: ${t.titulo}`} tipoInicial="leitura" />
    </article>
  );
}

const ENTENDI: { v: Entendi; rotulo: string }[] = [
  { v: 1, rotulo: 'Pouco' },
  { v: 2, rotulo: 'Mais ou menos' },
  { v: 3, rotulo: 'Quase tudo' },
];

/** Fecha a leitura com um toque: marca o texto como lido e conta como o inglês do dia. */
function TerminarLeitura({ l, id }: { l: Lingua; id: string }) {
  const { escritas, escrever } = useEstado();
  const [agora, setAgora] = useState<Entendi | null>(null);
  const antes = leituras(escritas, l.id).filter((r) => r.texto === id).at(-1);
  async function terminar(entendi: Entendi) {
    setAgora(entendi);
    const r: LeituraFeita = { lingua: l.id, texto: id, entendi };
    await escrever(MODULO_LINGUAS, 'questionario', INDICE_LEITURA, JSON.stringify(r));
  }
  return (
    <section className="painel painel-faixa" aria-labelledby="t-terminar">
      <h3 id="t-terminar" className="sobretitulo">Terminou? Quanto você entendeu?</h3>
      {agora ? (
        <div role="status">
          <p>{agora === 1 ? 'Leitura guardada. Entender pouco no começo é normal: leia este texto de novo daqui a alguns dias.' : 'Leitura guardada. Se quiser fixar, guarde uma ou duas palavras novas aqui embaixo.'}</p>
          <div className="acoes"><a className="botao" href="#/">Voltar à sessão de hoje</a></div>
        </div>
      ) : (
        <>
          {antes && <p className="nota-lateral">Você já leu este texto em {dataCurta(antes.em)}.</p>}
          <div className="acoes">
            {ENTENDI.map((o) => <button key={o.v} type="button" className="botao-secundario" onClick={() => terminar(o.v)}>{o.rotulo}</button>)}
          </div>
        </>
      )}
    </section>
  );
}

// ---- Teste de nível ----

const OPCOES: { v: RespostaConsigo; rotulo: string }[] = [
  { v: 0, rotulo: 'Ainda não' },
  { v: 1, rotulo: 'Com dificuldade' },
  { v: 2, rotulo: 'Consigo' },
];

function Nivel({ l }: { l: Lingua }) {
  const { estados, escritas, escrever } = useEstado();
  const cartoes = useCartoesDaLingua(l.id);
  const agora = new Date();
  const testes = testesNivel(escritas, l.id);
  const prox = proximoTeste(testes, agora);
  const [respostas, setRespostas] = useState<(RespostaConsigo | undefined)[]>(() => CONSIGO.map(() => undefined));
  const [externo, setExterno] = useState('');
  const [salvo, setSalvo] = useState(false);
  const completo = respostas.every((r) => r !== undefined);
  const firmes = resumoFrases(l.id, estados, cartoes).firmes;
  const horasInput = Math.round(resumoInput(registrosInput(escritas, l.id), agora).horas * 10) / 10;

  async function salvar(e: FormEvent) {
    e.preventDefault();
    if (!completo) return;
    const t: TesteNivel = { lingua: l.id, respostas: respostas as RespostaConsigo[], externo: externo.trim() || undefined, frasesFirmes: firmes, horasInput };
    await escrever(MODULO_LINGUAS, 'questionario', INDICE_NIVEL, JSON.stringify(t));
    setSalvo(true);
  }

  return (
    <>
      <section className="painel painel-faixa">
        <p>
          A cada 3 meses, marque o que você já consegue fazer. O app guarda junto as medidas que ele próprio vê (frases firmes e horas de input),
          para você comparar com você mesmo. É uma estimativa, não um certificado.
        </p>
        <p className="nota-lateral">
          {testes.length === 0 ? 'Você ainda não fez nenhum teste.' : prox.vencido ? 'Já pode fazer o próximo teste.' : `Próximo teste em ${prox.dias} dias (${dataCurta(prox.data)}).`}
          {l.id === 'en' && ' Para uma medida de fora, a partir do mês 3 faça também um teste gratuito como o EF SET e anote o resultado abaixo.'}
        </p>
      </section>
      {testes.length > 0 && (
        <section className="painel">
          <h2 className="sobretitulo">Sua evolução</h2>
          <table className="tabela-nivel">
            <thead><tr><th>Data</th><th>Nível estimado</th><th>Frases firmes</th><th>Input</th><th>Teste de fora</th></tr></thead>
            <tbody>
              {testes.slice().reverse().map((t) => (
                <tr key={t.em.getTime()}>
                  <td>{dataCurta(t.em)}</td><td>{t.nivel}</td><td>{t.frasesFirmes}</td><td>{t.horasInput} h</td><td>{t.externo ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {salvo ? (
        <section className="painel" role="status">
          <p>Teste guardado. Nível estimado agora: <strong>{nivelEstimado(respostas as RespostaConsigo[])}</strong>. O próximo fica para daqui a 3 meses.</p>
        </section>
      ) : (
        <form className="painel form-nivel" onSubmit={salvar}>
          <h2 className="sobretitulo">Em {l.nome.toLowerCase()}, eu…</h2>
          {(['A1', 'A2', 'B1'] as const).map((n) => (
            <fieldset key={n} className="grupo-consigo">
              <legend>Nível {n}</legend>
              {CONSIGO.map((f, i) => f.nivel !== n ? null : (
                <div key={i} className="linha-consigo" role="radiogroup" aria-label={f.texto}>
                  <p><span className="etiqueta">{f.habilidade}</span> {f.texto}</p>
                  <div className="filtros">
                    {OPCOES.map((o) => (
                      <label key={o.v} className={`filtro ${respostas[i] === o.v ? 'marcada' : ''}`}>
                        <input type="radio" className="escondido" name={`c-${i}`} checked={respostas[i] === o.v} onChange={() => setRespostas((r) => r.map((x, j) => (j === i ? o.v : x)))} />
                        {o.rotulo}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </fieldset>
          ))}
          <label className="rotulo" htmlFor={`ext-${l.id}`}>Resultado de um teste de fora (opcional)</label>
          <input type="text" id={`ext-${l.id}`} value={externo} onChange={(e) => setExterno(e.target.value)} placeholder="Ex.: EF SET 32/100 (A1)" />
          <p className="nota-lateral">Hoje o app vê: {firmes} frases firmes e {horasInput} h de input.</p>
          <div className="acoes">
            <button type="submit" className="botao" disabled={!completo}>Guardar o teste</button>
            {!completo && <span className="nota-lateral">Falta responder {respostas.filter((r) => r === undefined).length}.</span>}
          </div>
        </form>
      )}
    </>
  );
}
