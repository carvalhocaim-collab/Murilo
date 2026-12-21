import { useEffect, useRef, useState } from 'react';
import { aulaPorId } from '../conteudo';
import { COMPETENCIAS, contarTexto, NOTA_ZERO, PROPOSTAS, propostaPorId, type Proposta } from '../conteudo/redacao';
import { explicarErro, iaDoClaude, lerChave, perguntarCoruja } from '../dados/coruja';
import { useEstado } from '../dados/estado';
import { lerCorrecao, lerRedacao, pedidoCorrecao, SISTEMA_CORRETORA, type Correcao, type RedacaoGuardada } from '../dados/redacao';
import { NaoEncontrado } from './Modulo';

const MODULO = 'redacao';
const dataCurta = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

/** Todas as redações guardadas, da mais nova para a mais antiga. */
function useRedacoes() {
  const { escritas } = useEstado();
  return escritas
    .filter((e) => e.modulo === MODULO && e.tipo === 'redacao')
    .map((e) => ({ em: e.em, r: lerRedacao(e.texto) }))
    .filter((x): x is { em: Date; r: RedacaoGuardada } => !!x.r)
    .sort((a, b) => b.em.getTime() - a.em.getTime());
}

/** A Coruja está disponível? (chave guardada, ou o app aberto dentro do Claude) */
function useCorujaDisponivel() {
  const [ok, setOk] = useState<boolean | null>(() => (lerChave() ? true : null));
  useEffect(() => {
    if (ok) return;
    const t = setTimeout(() => iaDoClaude().then((ia) => setOk(!!ia)), (globalThis as { claude?: unknown }).claude ? 0 : 1200);
    return () => clearTimeout(t);
  }, [ok]);
  return ok;
}

export function RedacaoInicio() {
  const todas = useRedacoes();
  const corrigidas = todas.filter((x) => x.r.correcao).slice().reverse();
  return (
    <div className="pagina estreita">
      <a href="#/enem" className="voltar">‹ ENEM</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">ENEM · Redação</span>
        <h1>Treino de redação</h1>
        <p className="subtitulo">
          A redação vale até 1.000 pontos, divididos em 5 competências de 200. Escolha um tema, escreva e peça a correção da Coruja em cada competência.
        </p>
      </header>

      {corrigidas.length > 0 && (
        <section className="painel painel-faixa">
          <h2 className="titulo-secao">Sua evolução</h2>
          <ul className="lista-evolucao">
            {corrigidas.slice(-8).map((x, i, arr) => {
              const antes = i > 0 ? arr[i - 1].r.correcao!.total : null;
              const t = x.r.correcao!.total;
              return (
                <li key={x.em.getTime()}>
                  <span>{dataCurta(x.em)}</span>
                  <span className="barra-cap situacao-progredindo" aria-hidden="true"><span style={{ width: `${Math.max(4, t / 10)}%` }} /></span>
                  <span>{t}{antes !== null && t !== antes && <span className="variacao"> ({t > antes ? '+' : '−'}{Math.abs(t - antes)})</span>}</span>
                </li>
              );
            })}
          </ul>
          <p className="nota-lateral">Competência mais fraca na última correção: {fraca(corrigidas[corrigidas.length - 1].r.correcao!)}.</p>
        </section>
      )}

      <section aria-labelledby="t-temas">
        <h2 id="t-temas" className="titulo-secao">Temas para treinar</h2>
        <p className="nota-lateral">Temas originais no formato do ENEM, para treino. Não são temas oficiais.</p>
        <ul className="lista-temas-redacao">
          {PROPOSTAS.map((p) => {
            const ultima = todas.find((x) => x.r.proposta === p.id && x.r.correcao);
            const rascunho = todas.find((x) => x.r.proposta === p.id);
            return (
              <li key={p.id}>
                <a href={`#/enem/redacao/${p.id}`} className="painel tema-redacao">
                  <strong>{p.tema}</strong>
                  <span className="nota-lateral">
                    {ultima ? `Última nota: ${ultima.r.correcao!.total}` : rascunho ? 'Rascunho guardado' : 'Ainda não escrita'}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="t-comp">
        <h2 id="t-comp" className="titulo-secao">As 5 competências</h2>
        {COMPETENCIAS.map((c) => (
          <details key={c.n} className="perguntas competencia">
            <summary><strong>{c.n}.</strong> {c.nome}</summary>
            <p>{c.oQueAvalia}</p>
            <h3 className="titulo-pequeno">Para tirar 200</h3>
            <ul>{c.paraTirar200.map((x) => <li key={x}>{x}</li>)}</ul>
            <h3 className="titulo-pequeno">Erros comuns</h3>
            <ul>{c.errosComuns.map((x) => <li key={x}>{x}</li>)}</ul>
          </details>
        ))}
        <details className="perguntas competencia">
          <summary>O que dá nota zero</summary>
          <ul>{NOTA_ZERO.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="nota-lateral">Segundo a Cartilha do Participante do INEP. Confira a cartilha do ano da sua prova.</p>
        </details>
      </section>
    </div>
  );
}

function fraca(c: Correcao) {
  const m = c.competencias.reduce((a, b) => (b.nota < a.nota ? b : a));
  return `${m.n}, ${COMPETENCIAS[m.n - 1]?.nome.toLowerCase() ?? ''} (${m.nota})`;
}

export function RedacaoTela({ id }: { id?: string }) {
  const p = id ? propostaPorId.get(id) : undefined;
  if (!p) return <NaoEncontrado />;
  return <Escrever p={p} key={p.id} />;
}

function Escrever({ p }: { p: Proposta }) {
  const { escrever } = useEstado();
  const indice = PROPOSTAS.indexOf(p);
  const versoes = useRedacoes().filter((x) => x.r.proposta === p.id);
  const [texto, setTexto] = useState(() => versoes[0]?.r.texto ?? '');
  const [correcao, setCorrecao] = useState<Correcao | null>(() => versoes[0]?.r.correcao ?? null);
  const [estado, setEstado] = useState<'livre' | 'corrigindo'>('livre');
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const [auto, setAuto] = useState<number[]>(() => versoes[0]?.r.autoavaliacao ?? [0, 0, 0, 0, 0]);
  const coruja = useCorujaDisponivel();
  const parar = useRef<AbortController | null>(null);
  const { palavras, paragrafos, linhas } = contarTexto(texto);

  useEffect(() => {
    if (inicio === null) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [inicio]);
  useEffect(() => {
    return () => parar.current?.abort();
  }, []);

  async function guardar(extra: Partial<RedacaoGuardada> = {}) {
    await escrever(MODULO, 'redacao', indice, JSON.stringify({ proposta: p.id, texto, ...extra }));
  }

  async function corrigir() {
    setErro('');
    setEstado('corrigindo');
    parar.current = new AbortController();
    try {
      const resposta = await perguntarCoruja({
        chave: lerChave(),
        sistema: SISTEMA_CORRETORA,
        contexto: null,
        historico: [{ papel: 'estudante', texto: pedidoCorrecao(p, texto) }],
        aoEscrever: () => {},
        sinal: parar.current.signal,
      });
      const c = lerCorrecao(resposta);
      if (!c) throw new Error('A correção veio num formato que o app não conseguiu ler. Tente de novo.');
      setCorrecao(c);
      await guardar({ correcao: c });
    } catch (e) {
      setErro(explicarErro(e));
    } finally {
      setEstado('livre');
    }
  }

  const minutos = inicio === null ? 0 : Math.floor((agora - inicio) / 60000);
  const curta = linhas > 0 && linhas <= 7;
  const longa = linhas > 30;

  return (
    <div className="pagina estreita redacao">
      <a href="#/enem/redacao" className="voltar">‹ Treino de redação</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Proposta de treino</span>
        <h1 className="tema-redacao-titulo">{p.tema}</h1>
      </header>

      <section className="painel textos-motivadores" aria-label="Textos motivadores">
        {p.textos.map((t, i) => (
          <div key={i} className="texto-motivador">
            <span className="sobretitulo">Texto {['I', 'II', 'III'][i]}</span>
            <p>{t.texto}</p>
            <p className="nota-lateral">{t.fonte}</p>
          </div>
        ))}
        <p className="aviso-pequeno">
          A partir da leitura dos textos e dos seus conhecimentos, escreva um texto dissertativo-argumentativo em norma padrão sobre o tema, com uma proposta de intervenção que respeite os direitos humanos.
        </p>
      </section>

      <details className="perguntas">
        <summary>Dica de recorte e repertório</summary>
        <p>{p.dicaRecorte}</p>
        <p>Repertório que você já estudou aqui:</p>
        <ul>
          {p.aulas.map((a) => aulaPorId.get(a)).filter(Boolean).map((a) => (
            <li key={a!.id}><a href={`#/aula/${a!.id}`}>{a!.nome}</a>: {a!.pergunta}</li>
          ))}
        </ul>
      </details>

      <div className="barra-redacao">
        <span>{palavras} palavras · {paragrafos} parágrafos · cerca de {linhas} linhas</span>
        {inicio === null ? (
          <button type="button" className="link-botao" onClick={() => setInicio(Date.now())}>Cronometrar</button>
        ) : (
          <span className={minutos >= 60 ? 'alerta' : ''}>{minutos} min{minutos >= 60 && ' (na prova, reserve cerca de 1 hora)'}</span>
        )}
      </div>
      {(curta || longa) && (
        <p className="erro-coruja" role="status">
          {curta ? 'Até 7 linhas dá nota zero no ENEM. Desenvolva mais.' : 'A folha do ENEM tem 30 linhas. Corte o que for repetido.'}
        </p>
      )}
      <label htmlFor="texto-redacao" className="sr-only">Sua redação</label>
      <textarea
        id="texto-redacao"
        className="campo-redacao"
        rows={18}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Introdução com a sua tese. Dois parágrafos de desenvolvimento, um argumento em cada. Conclusão com a proposta de intervenção (agente, ação, meio, finalidade e detalhamento)."
      />
      <div className="acoes">
        <button
          type="button"
          className="botao-secundario"
          disabled={!texto.trim()}
          onClick={async () => { await guardar({ autoavaliacao: auto }); setAviso('Rascunho guardado.'); }}
        >
          Guardar rascunho
        </button>
        {coruja && (
          estado === 'corrigindo' ? (
            <button type="button" className="botao-secundario" onClick={() => parar.current?.abort()}>Parar</button>
          ) : (
            <button type="button" className="botao" disabled={palavras < 60} onClick={corrigir}>
              Corrigir com a Coruja
            </button>
          )
        )}
        {coruja === false && <a href="#/coruja" className="nota-lateral">Ligar a Coruja para corrigir</a>}
      </div>
      {estado === 'corrigindo' && <p className="coruja-pensando" role="status">A Coruja está lendo sua redação nas 5 competências…</p>}
      {aviso && <p className="nota-lateral" role="status">{aviso}</p>}
      {erro && <p className="erro-coruja" role="alert">{erro}</p>}

      {correcao && <ResultadoCorrecao c={correcao} />}

      {!correcao && (
        <section className="painel autoavaliacao" aria-labelledby="t-auto">
          <h2 id="t-auto" className="titulo-secao">Confira você mesmo</h2>
          <p className="nota-lateral">Antes de corrigir, ou se a Coruja não estiver disponível, dê uma nota honesta a cada competência.</p>
          {COMPETENCIAS.map((c, i) => (
            <div key={c.n} className="auto-comp">
              <strong>{c.n}. {c.nome}</strong>
              <ul>{c.confira.map((x) => <li key={x}>{x}</li>)}</ul>
              <div className="filtro-areas" role="group" aria-label={`Sua nota na competência ${c.n}`}>
                {[0, 40, 80, 120, 160, 200].map((n) => (
                  <button key={n} type="button" aria-pressed={auto[i] === n} onClick={() => setAuto(auto.map((v, k) => (k === i ? n : v)))}>{n}</button>
                ))}
              </div>
            </div>
          ))}
          <p><strong>Sua estimativa: {auto.reduce((a, b) => a + b, 0)}</strong></p>
        </section>
      )}

      {versoes.length > 1 && (
        <details className="perguntas">
          <summary>Versões anteriores ({versoes.length})</summary>
          <ul>
            {versoes.map((v) => (
              <li key={v.em.getTime()}>
                {v.em.toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                {v.r.correcao ? ` · nota ${v.r.correcao.total}` : ' · rascunho'}{' '}
                <button type="button" className="link-botao" onClick={() => { setTexto(v.r.texto); setCorrecao(v.r.correcao ?? null); }}>abrir</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function ResultadoCorrecao({ c }: { c: Correcao }) {
  return (
    <section className="painel resultado-redacao" aria-labelledby="t-nota" role="status">
      <h2 id="t-nota" className="titulo-secao">Correção da Coruja</h2>
      <p className="numero-grande">{c.total}<span className="nota-lateral"> de 1000</span></p>
      {c.zero && <p className="erro-coruja">Nota zero: {c.zero}</p>}
      <ol className="lista-competencias">
        {c.competencias.map((k) => (
          <li key={k.n}>
            <div className="linha-comp">
              <strong>{k.n}. {COMPETENCIAS[k.n - 1]?.nome}</strong>
              <span className="nota-comp">{k.nota}</span>
            </div>
            <span className="barra-cap situacao-progredindo" aria-hidden="true"><span style={{ width: `${Math.max(3, k.nota / 2)}%` }} /></span>
            <p>{k.porque}</p>
            <p><strong>Para subir:</strong> {k.melhorar}</p>
          </li>
        ))}
      </ol>
      {c.pontosFortes.length > 0 && (
        <>
          <h3 className="titulo-pequeno">O que está bom</h3>
          <ul>{c.pontosFortes.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      )}
      {c.prioridade && <p className="prioridade-redacao"><strong>Prioridade para a próxima:</strong> {c.prioridade}</p>}
      {c.reescrita && (
        <div className="reescrita">
          <p><span className="selo-antes">Antes</span> {c.reescrita.antes}</p>
          <p><span className="selo-depois">Melhor</span> {c.reescrita.depois}</p>
        </div>
      )}
      <p className="aviso-pequeno">Correção feita por IA, para treino. Ela pode errar; a nota real depende de dois corretores do INEP.</p>
    </section>
  );
}
