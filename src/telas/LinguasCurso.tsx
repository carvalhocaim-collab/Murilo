// Telas do curso de Línguas: etapas, gramática, pronúncia e o método.
import { useEffect, useMemo, useRef, useState } from 'react';
import { cartaoPorId } from '../conteudo';
import { CartaoEstudo } from '../componentes/CartaoEstudo';
import { BotaoOuvir, falar, useVozDisponivel } from '../componentes/Ouvir';
import { useEstado } from '../dados/estado';
import {
  ETAPAS, FONTES_PRONUNCIA, INDICE_PRONUNCIA, MODULO_LINGUAS, PALAVRAS_TONICA_RU, PRINCIPIOS,
  ehEscuta, etapaAtual, falaDoCartao, idsDaLicao, licaoFeita, licoesDe, montarPares, pronunciaDe, resultadosPronuncia, silabasRu,
  situacaoEtapas, ultimoPorTopico,
  type Lingua, type Licao, type ResultadoPronuncia, type TopicoPronuncia,
} from '../dados/linguas';
import { Rating, type Grade } from '../dados/srs';
import { NaoEncontrado } from './Modulo';
import { Exercicios } from './LinguasProfessor';

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** Uma sessão de cartões de língua: a frase nova aparece primeiro para ouvir e ler; o que errar volta no fim. */
export function SessaoLingua({ l, ids, novos, aoTerminar }: { l: Lingua; ids: string[]; novos: Set<string>; aoTerminar: () => void }) {
  const { estados } = useEstado();
  const [fila, setFila] = useState(ids);
  const [indice, setIndice] = useState(0);
  const [apresentado, setApresentado] = useState(false);
  const atual = fila[indice] ? cartaoPorId.get(fila[indice]) : undefined;
  useEffect(() => { if (!atual) aoTerminar(); }, [atual]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!atual) return null;
  function depois(nota: Grade) {
    if (nota === Rating.Again) setFila((f) => [...f, f[indice]]);
    setIndice((i) => i + 1);
    setApresentado(false);
  }
  const ehNovo = novos.has(atual.id) && !estados.has(atual.id) && !ehEscuta(atual.id);
  const fala = falaDoCartao(atual.id);
  return (
    <section className="sessao-lingua">
      <p className="nota-lateral">{indice + 1} de {fila.length}{ehNovo && ' · frase nova'}</p>
      {ehNovo && !apresentado ? (
        <div className="painel painel-faixa apresentacao">
          <span className="sobretitulo">Frase nova: primeiro ouça e leia</span>
          <h2 className="cartao-frente">{atual.frente}</h2>
          <p className="texto-leitura pre frase-alvo" lang={l.id}>{atual.verso}</p>
          {fala && <BotaoOuvir texto={fala} lang={l.voz} />}
          <p className="nota-lateral">Repita em voz alta duas ou três vezes, imitando o ritmo. Depois tente lembrar sem olhar.</p>
          <button type="button" className="botao" onClick={() => setApresentado(true)}>Agora tentar de memória</button>
        </div>
      ) : (
        <CartaoEstudo key={`${indice}-${atual.id}`} cartao={atual} onFeito={depois} />
      )}
    </section>
  );
}

// ---- Etapas ----

export function Etapas({ l }: { l: Lingua }) {
  const { estados, escritas } = useEstado();
  const sit = situacaoEtapas(l.id, estados, escritas, new Date());
  const atual = etapaAtual(sit);
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          O caminho do zero ao B2 em {sit.length} etapas. Cada etapa diz o que aprender, quanto vocabulário buscar e quando seguir adiante.
          Você está na <strong>etapa {atual}</strong>. Os tempos são estimativas para quem estuda todo dia; o que conta é cumprir os critérios.
        </p>
      </section>
      <ol className="etapas-lingua">
        {ETAPAS[l.id].map((e, i) => {
          const s = sit[i];
          const estado = s.completa ? 'feita' : e.numero === atual ? 'atual' : 'depois';
          return (
            <li key={e.numero} className={`painel etapa-${estado}`}>
              <span className="sobretitulo">Etapa {e.numero} · {e.nivel} · {e.quando}{estado === 'atual' && ' · você está aqui'}{estado === 'feita' && ' · concluída'}</span>
              <h2 className="titulo-secao">{e.nome}</h2>
              <p><strong>Objetivo:</strong> {e.objetivo}</p>
              <p><strong>Vocabulário:</strong> {e.vocabulario}</p>
              <h3 className="titulo-pequeno">O que estudar</h3>
              <ul className="lista-simples">{e.habilidades.map((h) => <li key={h}>{h}</li>)}</ul>
              <h3 className="titulo-pequeno">Pronto para seguir quando</h3>
              <ul className="lista-simples">{e.pronto.map((h) => <li key={h}>{h}</li>)}</ul>
              <div className="progresso-etapa">
                {s.licoes.total > 0 && (
                  <span>
                    Lições: {s.licoes.feitas} de {s.licoes.total}
                    <span className="barra-cap situacao-progredindo" aria-hidden="true"><span style={{ width: `${Math.max(3, pct(s.licoes.feitas, s.licoes.total))}%` }} /></span>
                  </span>
                )}
                <span>
                  Input: {Math.min(s.horas.feitas, e.horas)} de {e.horas} h
                  <span className="barra-cap situacao-progredindo" aria-hidden="true"><span style={{ width: `${Math.max(3, pct(Math.min(s.horas.feitas, e.horas), e.horas))}%` }} /></span>
                </span>
              </div>
              {estado === 'atual' && (
                <div className="acoes">
                  {s.licoes.total > 0 && <a className="botao" href={`#/linguas/${l.id}/gramatica`}>Lições da etapa</a>}
                  <a className="botao-secundario" href={`#/linguas/${l.id}/pronuncia`}>Pronúncia</a>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

// ---- Gramática ----

export function Gramatica({ l, id }: { l: Lingua; id?: string }) {
  const { estados, escritas } = useEstado();
  const licoes = licoesDe(l.id);
  if (id) {
    const x = licoes.find((y) => y.id === id);
    return x ? <LicaoTela l={l} x={x} key={x.id} /> : <NaoEncontrado />;
  }
  const atual = etapaAtual(situacaoEtapas(l.id, estados, escritas, new Date()));
  const etapas = [...new Set(licoes.map((x) => x.etapa))];
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          Lições curtas, na ordem em que costumam ser aprendidas. Cada uma explica a regra, mostra exemplos com áudio, aponta o erro típico de quem fala português
          e termina com frases de treino, que entram nas suas revisões.
        </p>
      </section>
      {etapas.map((n) => {
        const e = ETAPAS[l.id].find((x) => x.numero === n);
        return (
          <section key={n} aria-labelledby={`t-et-${n}`}>
            <h2 id={`t-et-${n}`} className="titulo-secao">Etapa {n}{e && `: ${e.nome}`}{n === atual && <span className="etiqueta-hoje">você está aqui</span>}</h2>
            <ol className="lista-licoes">
              {licoes.filter((x) => x.etapa === n).map((x) => (
                <li key={x.id}>
                  <a href={`#/linguas/${l.id}/gramatica/${x.id}`} className={licaoFeita(x, estados) ? 'feita' : ''}>
                    <strong>{x.titulo}</strong>
                    <span>{x.resumo}</span>
                    {licaoFeita(x, estados) && <span className="etiqueta-hoje">feita</span>}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      {l.id === 'ru' && <p className="nota-lateral">A etapa 1 do russo é o alfabeto e os sons: está em Frases e em Pronúncia.</p>}
    </>
  );
}

function LicaoTela({ l, x }: { l: Lingua; x: Licao }) {
  const { estados } = useEstado();
  const [sessao, setSessao] = useState<{ ids: string[]; novos: Set<string> } | null>(null);
  const [feito, setFeito] = useState(false);
  const [exercitando, setExercitando] = useState(false);
  const [placar, setPlacar] = useState<string>('');
  const ids = idsDaLicao(x);
  const novos = ids.filter((i) => !estados.has(i));
  const proxima = licoesDe(l.id).find((y) => !licaoFeita(y, estados) && y.id !== x.id);
  if (sessao) return <SessaoLingua l={l} ids={sessao.ids} novos={sessao.novos} aoTerminar={() => { setSessao(null); setFeito(true); }} />;
  if (exercitando) return <Exercicios l={l} x={x} aoTerminar={(a, t) => { setExercitando(false); setPlacar(`Exercícios: ${a} de ${t} certos.`); }} />;
  return (
    <article className="leitura-lingua">
      <a className="voltar" href={`#/linguas/${l.id}/gramatica`}>‹ Todas as lições</a>
      <span className="sobretitulo">Etapa {x.etapa} · gramática</span>
      <h2 className="titulo-secao">{x.titulo}</h2>
      <p className="aviso-pequeno">Escrito pelo Claude, ainda a revisar.</p>
      <p className="texto-leitura"><strong>{x.resumo}</strong></p>
      {x.explicacao.map((p) => <p key={p} className="texto-leitura">{p}</p>)}
      <section className="painel">
        <h3 className="sobretitulo">Exemplos</h3>
        <ul className="lista-frases">
          {x.exemplos.map((e) => (
            <li key={e.alvo}>
              <span lang={l.id} className="frase-alvo">{e.alvo}</span>
              <span>{e.pt}</span>
              <button type="button" className="link-botao" onClick={() => falar(e.alvo, l.voz)}>Ouvir</button>
            </li>
          ))}
        </ul>
      </section>
      {x.cuidado && <p className="caderno-aviso"><strong>Cuidado:</strong> {x.cuidado}</p>}
      <section className="painel painel-faixa">
        <h3 className="sobretitulo">Treinar</h3>
        <p>
          <strong>1. Exercícios:</strong> 10 rodadas de escolher, montar a frase, completar e ouvir e escrever.{placar && <> <span role="status">{placar}</span></>}
        </p>
        <div className="acoes">
          <button type="button" className="botao" onClick={() => setExercitando(true)}>{placar ? 'Fazer de novo' : 'Fazer os exercícios'}</button>
        </div>
        <p>
          <strong>2. Frases de memória:</strong>{' '}
          {novos.length ? `${novos.length} ${novos.length === 1 ? 'frase' : 'frases'} para dizer em ${l.nome.toLowerCase()}, de memória.` : 'Você já treinou todas as frases desta lição. Elas voltam nas revisões.'}
          {' '}Depois elas voltam nas revisões, nos intervalos certos.
        </p>
        {feito && <p role="status">Lição treinada.{proxima && <> Próxima: <a href={`#/linguas/${l.id}/gramatica/${proxima.id}`}>{proxima.titulo} ›</a></>}</p>}
        <div className="acoes">
          {novos.length > 0 && <button type="button" className={placar ? 'botao' : 'botao-secundario'} onClick={() => setSessao({ ids: novos, novos: new Set(novos) })}>Treinar as frases</button>}
          <a className="botao-secundario" href={`#/linguas/${l.id}/conversa`}>Usar na conversa com a IA</a>
        </div>
      </section>
    </article>
  );
}

// ---- Pronúncia ----

export function Pronuncia({ l, id }: { l: Lingua; id?: string }) {
  const { escritas } = useEstado();
  const topicos = pronunciaDe(l.id);
  const ultimos = ultimoPorTopico(resultadosPronuncia(escritas, l.id));
  if (id === 'tonica' && l.id === 'ru') return <TreinoTonica l={l} />;
  if (id) {
    const t = topicos.find((x) => x.id === id);
    return t ? <TopicoTela l={l} t={t} key={t.id} /> : <NaoEncontrado />;
  }
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          Os sons que mais dão trabalho para quem fala português, em ordem. Em cada um: por que é difícil, como fazer o som e um treino de ouvido.
          Treinar o ouvido a separar sons parecidos ajuda a pronúncia, principalmente quando vem junto com a explicação de como fazer o som.
        </p>
      </section>
      <ol className="lista-licoes">
        {topicos.map((t) => {
          const u = ultimos.get(t.id);
          return (
            <li key={t.id}>
              <a href={`#/linguas/${l.id}/pronuncia/${t.id}`}>
                <strong>{t.titulo}</strong>
                <span>Etapa {t.etapa}{t.pares ? ` · treino de ouvido com ${t.pares.length} pares` : ''}</span>
                {u && <span className="etiqueta-hoje">último treino: {pct(u.acertos, u.total)}%</span>}
              </a>
            </li>
          );
        })}
        {l.id === 'ru' && (
          <li>
            <a href={`#/linguas/ru/pronuncia/tonica`}>
              <strong>Treino da sílaba tônica</strong>
              <span>Toque na sílaba forte de {PALAVRAS_TONICA_RU.length} palavras comuns</span>
              {ultimos.get('tonica') && <span className="etiqueta-hoje">último treino: {pct(ultimos.get('tonica')!.acertos, ultimos.get('tonica')!.total)}%</span>}
            </a>
          </li>
        )}
      </ol>
      <p className="nota-lateral">
        Fontes: {FONTES_PRONUNCIA.map((f, i) => <span key={f.link}>{i > 0 && '; '}<a href={f.link} target="_blank" rel="noreferrer">{f.titulo}</a></span>)}.
        O áudio usa as vozes sintéticas do aparelho: são boas para treinar, mas confira com falantes reais nos vídeos.
      </p>
    </>
  );
}

function TopicoTela({ l, t }: { l: Lingua; t: TopicoPronuncia }) {
  return (
    <article className="leitura-lingua">
      <a className="voltar" href={`#/linguas/${l.id}/pronuncia`}>‹ Todos os sons</a>
      <span className="sobretitulo">Pronúncia · etapa {t.etapa}</span>
      <h2 className="titulo-secao">{t.titulo}</h2>
      <p className="aviso-pequeno">Escrito pelo Claude, ainda a revisar.</p>
      <p className="texto-leitura"><strong>Por que é difícil:</strong> {t.porque}</p>
      <section className="painel">
        <h3 className="sobretitulo">Como fazer</h3>
        <ol className="lista-simples">{t.como.map((c) => <li key={c}>{c}</li>)}</ol>
        <h3 className="sobretitulo">Ouça e repita</h3>
        <div className="palavras-som">
          {t.palavras.map((p) => (
            <button key={p} type="button" className="filtro" lang={l.id} onClick={() => falar(p, l.voz)}>{p}</button>
          ))}
        </div>
      </section>
      {t.pares && <TreinoPares l={l} t={t} />}
      <Gravar />
    </article>
  );
}

const RODADAS = 12;

/** Treino de pares mínimos: o app fala uma das duas palavras, com uma voz diferente a cada vez. */
function TreinoPares({ l, t }: { l: Lingua; t: TopicoPronuncia }) {
  const { escrever } = useEstado();
  const tem = useVozDisponivel(l.voz);
  const [rodadas, setRodadas] = useState(() => montarPares(t.pares!, RODADAS));
  const [i, setI] = useState(-1);
  const [acertos, setAcertos] = useState(0);
  const [resposta, setResposta] = useState<0 | 1 | null>(null);
  const salvo = useRef(false);
  const vozes = useMemo(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(l.voz.slice(0, 2)));
  }, [l.voz, tem]); // eslint-disable-line react-hooks/exhaustive-deps

  const r = rodadas[i];
  function tocar() {
    if (!r || !('speechSynthesis' in window)) return;
    const s = window.speechSynthesis;
    s.cancel();
    const u = new SpeechSynthesisUtterance(r.par[r.certa]);
    u.lang = l.voz;
    u.rate = 0.85;
    if (vozes.length) u.voice = vozes[i % vozes.length];
    s.speak(u);
  }
  useEffect(() => { if (i >= 0 && i < RODADAS) tocar(); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (i === RODADAS && !salvo.current) {
      salvo.current = true;
      const res: ResultadoPronuncia = { lingua: l.id, topico: t.id, acertos, total: RODADAS };
      escrever(MODULO_LINGUAS, 'questionario', INDICE_PRONUNCIA, JSON.stringify(res));
    }
  }, [i, acertos, escrever, l.id, t.id]);

  function escolher(k: 0 | 1) {
    if (resposta !== null || !r) return;
    setResposta(k);
    if (k === r.certa) setAcertos((a) => a + 1);
  }
  function proxima() {
    setResposta(null);
    setI((x) => x + 1);
  }

  return (
    <section className="painel painel-faixa treino-pares" aria-labelledby={`t-pares-${t.id}`}>
      <h3 id={`t-pares-${t.id}`} className="sobretitulo">Treino de ouvido</h3>
      {tem === false && <p className="nota-lateral">Este aparelho não tem voz em {l.nome.toLowerCase()} instalada, então o treino não toca. Instale a voz nas configurações do sistema.</p>}
      {i === -1 && (
        <>
          <p>O app fala uma de duas palavras parecidas. Você toca na que ouviu. São {RODADAS} rodadas{vozes.length > 1 ? `, com ${vozes.length} vozes diferentes, o que treina melhor o ouvido` : ''}.</p>
          <button type="button" className="botao" onClick={() => setI(0)} disabled={tem === false}>Começar</button>
        </>
      )}
      {r && (
        <>
          <p className="nota-lateral">Rodada {i + 1} de {RODADAS} · {acertos} certas</p>
          <div className="acoes">
            <button type="button" className="botao-secundario" onClick={tocar}>Ouvir de novo</button>
          </div>
          <div className="opcoes-par" role="group" aria-label="Qual você ouviu?">
            {[0, 1].map((k) => (
              <button
                key={k}
                type="button"
                lang={l.id}
                className={`opcao-par ${resposta !== null && k === r.certa ? 'certa' : ''} ${resposta === k && k !== r.certa ? 'errada' : ''}`}
                onClick={() => escolher(k as 0 | 1)}
              >
                {r.par[k]}
              </button>
            ))}
          </div>
          {resposta !== null && (
            <div className="acoes">
              <span role="status">{resposta === r.certa ? 'Certo.' : `Era "${r.par[r.certa]}".`}</span>
              <button type="button" className="botao" onClick={proxima}>{i + 1 < RODADAS ? 'Próxima' : 'Ver resultado'}</button>
            </div>
          )}
        </>
      )}
      {i === RODADAS && (
        <>
          <p role="status"><strong>{acertos} de {RODADAS}</strong> ({pct(acertos, RODADAS)}%). {acertos >= RODADAS * 0.8 ? 'Seu ouvido já separa bem esses sons.' : 'Treine de novo amanhã: a percepção melhora com sessões curtas e repetidas.'}</p>
          <button type="button" className="botao-secundario" onClick={() => { setRodadas(montarPares(t.pares!, RODADAS)); setAcertos(0); setResposta(null); salvo.current = false; setI(0); }}>Treinar de novo</button>
        </>
      )}
    </section>
  );
}

/** Treino da sílaba tônica do russo: tocar na sílaba forte. */
function TreinoTonica({ l }: { l: Lingua }) {
  const { escrever } = useEstado();
  const [ordem, setOrdem] = useState(() => [...PALAVRAS_TONICA_RU].sort(() => Math.random() - 0.5).slice(0, 12));
  const [i, setI] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const salvo = useRef(false);
  const palavra = ordem[i];
  const sil = palavra ? silabasRu(palavra) : null;
  useEffect(() => {
    if (i === ordem.length && !salvo.current) {
      salvo.current = true;
      const res: ResultadoPronuncia = { lingua: 'ru', topico: 'tonica', acertos, total: ordem.length };
      escrever(MODULO_LINGUAS, 'questionario', INDICE_PRONUNCIA, JSON.stringify(res));
    }
  }, [i, acertos, ordem.length, escrever]);
  const limpa = (s: string) => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
  return (
    <article className="leitura-lingua">
      <a className="voltar" href={`#/linguas/${l.id}/pronuncia`}>‹ Todos os sons</a>
      <span className="sobretitulo">Pronúncia</span>
      <h2 className="titulo-secao">Treino da sílaba tônica</h2>
      <p className="texto-leitura">Leia a palavra em voz alta e toque na sílaba que você acha que é a forte. Depois ouça e confira. Lembre: fora da tônica, o О soa como "a".</p>
      {sil && (
        <section className="painel painel-faixa">
          <p className="nota-lateral">{i + 1} de {ordem.length} · {acertos} certas</p>
          <div className="silabas" role="group" aria-label="Sílabas">
            {sil.silabas.map((s, k) => (
              <button
                key={k}
                type="button"
                lang="ru"
                className={`silaba ${escolha !== null && k === sil.tonica ? 'certa' : ''} ${escolha === k && k !== sil.tonica ? 'errada' : ''}`}
                onClick={() => { if (escolha !== null) return; setEscolha(k); if (k === sil.tonica) setAcertos((a) => a + 1); falar(palavra, l.voz); }}
              >
                {limpa(s)}
              </button>
            ))}
          </div>
          {escolha !== null && (
            <div className="acoes">
              <span role="status" lang="ru">{escolha === sil.tonica ? 'Certo: ' : 'A forte é: '}<strong>{palavra}</strong></span>
              <button type="button" className="link-botao" onClick={() => falar(palavra, l.voz)}>Ouvir</button>
              <button type="button" className="botao" onClick={() => { setEscolha(null); setI((x) => x + 1); }}>Próxima</button>
            </div>
          )}
        </section>
      )}
      {i === ordem.length && (
        <section className="painel" role="status">
          <p><strong>{acertos} de {ordem.length}</strong> ({pct(acertos, ordem.length)}%).</p>
          <button type="button" className="botao-secundario" onClick={() => { setOrdem([...PALAVRAS_TONICA_RU].sort(() => Math.random() - 0.5).slice(0, 12)); setI(0); setAcertos(0); salvo.current = false; }}>Treinar de novo</button>
        </section>
      )}
    </article>
  );
}

/** Gravar a própria voz e ouvir em seguida (funciona no app instalado; na prévia, o navegador pode bloquear o microfone). */
function Gravar() {
  const [estado, setEstado] = useState<'parado' | 'gravando' | 'erro'>('parado');
  const [url, setUrl] = useState('');
  const rec = useRef<MediaRecorder | null>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (typeof window === 'undefined' || !('MediaRecorder' in window) || !navigator.mediaDevices?.getUserMedia) return null;
  async function comecar() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(s);
      const partes: Blob[] = [];
      r.ondataavailable = (e) => partes.push(e.data);
      r.onstop = () => {
        s.getTracks().forEach((t) => t.stop());
        setUrl((antigo) => { if (antigo) URL.revokeObjectURL(antigo); return URL.createObjectURL(new Blob(partes, { type: r.mimeType })); });
        setEstado('parado');
      };
      rec.current = r;
      r.start();
      setEstado('gravando');
    } catch {
      setEstado('erro');
    }
  }
  return (
    <section className="painel">
      <h3 className="sobretitulo">Grave e compare</h3>
      <p className="nota-lateral">Ouça uma palavra, grave você dizendo e ouça as duas. A gravação fica só nesta tela e some ao sair.</p>
      <div className="acoes">
        {estado === 'gravando'
          ? <button type="button" className="botao" onClick={() => rec.current?.stop()}>Parar</button>
          : <button type="button" className="botao-secundario" onClick={comecar}>Gravar minha voz</button>}
        {url && <audio controls src={url} />}
      </div>
      {estado === 'erro' && <p className="nota-lateral" role="alert">Não consegui usar o microfone aqui. No app instalado no celular ou no computador, permita o microfone quando o navegador pedir.</p>}
    </section>
  );
}

// ---- Método ----

export function Metodo({ l }: { l: Lingua }) {
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          Por que esta área funciona do jeito que funciona: cada parte do app segue um resultado de pesquisa. Os estudos medem médias de grupos;
          eles dizem o que tende a funcionar, não garantem o resultado de cada pessoa.
        </p>
      </section>
      <ol className="lista-principios metodo-lingua">
        {PRINCIPIOS.map((p) => (
          <li key={p.titulo} className="painel">
            <strong>{p.titulo}</strong>
            <span>{p.texto}</span>
            <span><em>No app:</em> {p.noApp}</span>
            <a href={p.link} target="_blank" rel="noreferrer" className="nota-lateral">{p.fonte}</a>
          </li>
        ))}
      </ol>
      <section className="painel">
        <h2 className="sobretitulo">Uma semana típica de {l.nome.toLowerCase()}</h2>
        <ul className="lista-simples">
          <li>Todo dia: revisões e frases novas (10 a 15 min) e input (20 a 30 min{l.id === 'ru' ? ', menos no russo' : ''}).</li>
          <li>3 vezes por semana: uma lição de gramática ou um som de pronúncia, com o treino de ouvido.</li>
          <li>{l.id === 'en' ? 'A partir da etapa 2' : 'A partir da etapa 3'}: uma conversa de 30 minutos com uma pessoa (troca de idiomas ou professor), além da IA.</li>
          <li>A cada 3 meses: o teste de nível.</li>
        </ul>
      </section>
    </>
  );
}
