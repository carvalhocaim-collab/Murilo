// O professor de Línguas: aula do dia, exercícios variados, diário corrigido,
// caderno de erros e conversas com missão.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { cartaoPorId } from '../conteudo';
import { BotaoOuvir, useVozDisponivel } from '../componentes/Ouvir';
import { falar } from '../dados/voz';
import { useEstado } from '../dados/estado';
import { SEM_PERMISSAO } from '../dados/coruja';
import { erroIA, useIA, type Mensagem } from '../dados/ia';
import {
  INDICE_DIARIO, INDICE_ERRO, INDICE_EXERCICIOS, INDICE_MISSAO, MODULO_LINGUAS, NOMES_EXERCICIO, TEMAS_DIARIO,
  aulaDoDia, conferir, diarioDe, errosDaCorrecao, errosDoCaderno, errosDoDiario, etapaAtual, feitoHoje, frasesDe, lerAvaliacaoMissao,
  lerCorrecaoDiario, licaoDeHoje, licaoFeita, licoesDe, melhorPorMissao, missaoPorId, missoesDe, montarConversaMissao, montarExercicios,
  palavrasDe, pedidoAvaliacaoMissao, pedidoCorrecaoDiario, pronunciaDe, resultadosMissoes, resultadosPronuncia,
  resumoInput, registrosInput, separarCorrecao, sessaoDoDia, situacaoEtapas, testesNivel, ultimoPorTopico, ETAPAS, proximoTeste,
  type AvaliacaoMissao, type CorrecaoDiario, type EntradaDiario, type Erro, type Exercicio, type Licao, type Lingua, type Missao,
  type ResultadoExercicios, type ResultadoMissao,
} from '../dados/linguas';
import { NaoEncontrado } from './Modulo';
import { SessaoLingua } from './LinguasCurso';
import { TextoIA } from './RelacoesIA';

const nivelAtual = (escritas: Parameters<typeof testesNivel>[0], l: Lingua) => testesNivel(escritas, l.id).at(-1)?.nivel ?? 'Pré-A1';

/** Guarda erros no caderno: cada um vira um cartão de revisão. */
function useGuardarErros(l: Lingua) {
  const { escrever } = useEstado();
  return async (erros: { errado: string; certo: string; explicacao: string }[], origem: string) => {
    for (const e of erros) {
      const x: Erro = { lingua: l.id, ...e, origem };
      await escrever(MODULO_LINGUAS, 'questionario', INDICE_ERRO, JSON.stringify(x));
    }
  };
}

function AvisoSemIA() {
  return (
    <p className="nota-lateral aviso-ia">
      {SEM_PERMISSAO}
    </p>
  );
}

// ---- Aula do dia ----

/** Os passos da aula de hoje e a etapa em que você está. */
export function usePassosAula(l: Lingua) {
  const { estados, escritas, revisoes } = useEstado();
  const agora = new Date();
  const cartoes = [...cartaoPorId.values()].filter((c) => c.id.startsWith(`l.${l.id}.`));
  const s = sessaoDoDia(l.id, estados, cartoes, agora, l.novosPorDia);
  const n = etapaAtual(situacaoEtapas(l.id, estados, escritas, agora));
  const hojeIni = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime();
  const deHoje = licaoDeHoje(l.id, estados, escritas, agora);
  // Só lições da etapa atual ou de antes: quem está no alfabeto do russo não recebe a gramática da etapa 2.
  const proximaLicao = deHoje ?? licoesDe(l.id).find((x) => x.etapa <= n && !licaoFeita(x, estados));
  const pron = resultadosPronuncia(escritas, l.id);
  const ultimos = ultimoPorTopico(pron);
  const somDeHoje = pron.filter((r) => feitoHoje([r.em], agora)).at(-1);
  const proximoSom = somDeHoje
    ? pronunciaDe(l.id).find((t) => t.id === somDeHoje.topico) ?? { id: somDeHoje.topico, titulo: 'Sílaba tônica' }
    : pronunciaDe(l.id).find((t) => t.etapa <= n && t.pares && (ultimos.get(t.id)?.acertos ?? 0) < (ultimos.get(t.id)?.total ?? 1) * 0.8);
  const missoes = resultadosMissoes(escritas, l.id);
  const melhores = melhorPorMissao(missoes);
  const proximaMissao = missoesDe(l.id).find((m) => m.etapa <= Math.max(n, 1) && (melhores.get(m.id) ?? 0) < 7) ?? missoesDe(l.id)[0];
  const respondidasHoje = revisoes.filter((r) => r.cartao.startsWith(`l.${l.id}.`) && r.em.getTime() >= hojeIni).length;
  const passos = aulaDoDia({
    l: l.id, agora,
    pendentesFrases: s.revisar.length + s.novos.length,
    revisadasHoje: respondidasHoje,
    proximaLicao, licaoHoje: !!deHoje,
    proximoSom: proximoSom ? { id: proximoSom.id, titulo: proximoSom.titulo } : undefined, somHoje: !!somDeHoje,
    minutosInputHoje: resumoInput(registrosInput(escritas, l.id), agora).hoje,
    diarioHoje: feitoHoje(diarioDe(escritas, l.id).map((d) => d.em), agora),
    missaoHoje: feitoHoje(missoes.map((m) => m.em), agora),
    proximaMissao,
  });
  return { passos, etapa: ETAPAS[l.id].find((e) => e.numero === n)!, totalEtapas: ETAPAS[l.id].length, testes: testesNivel(escritas, l.id) };
}

/** A aula de hoje num cartão só: um botão, e os passos riscando conforme você faz. */
export function AulaDoDia({ l }: { l: Lingua }) {
  const { passos, etapa, totalEtapas, testes } = usePassosAula(l);
  const feitos = passos.filter((p) => p.feito).length;
  const minutos = passos.filter((p) => !p.feito).reduce((a, p) => a + p.minutos, 0);
  const proximo = passos.find((p) => !p.feito);
  const prox = proximoTeste(testes, new Date());
  return (
    <section className="painel painel-faixa aula-do-dia" aria-labelledby="t-aula">
      <span className="sobretitulo">Etapa {etapa.numero} de {totalEtapas} · {etapa.nome}</span>
      <h2 id="t-aula" className="titulo-secao">{proximo ? 'Aula de hoje' : 'Aula de hoje completa'}</h2>
      <p className="nota-lateral">{proximo ? `${feitos} de ${passos.length} passos feitos · faltam cerca de ${minutos} min` : 'Tudo feito. Amanhã tem mais.'}</p>
      <div className="progresso-aula" aria-hidden="true"><span style={{ width: `${Math.round((feitos / passos.length) * 100)}%` }} /></div>
      {proximo && (
        <a className="botao botao-grande comecar-passo" href={proximo.href}>
          {feitos ? 'Continuar a aula' : 'Começar a aula de hoje'}
          <span>{proximo.titulo}: {proximo.texto}</span>
        </a>
      )}
      <ol className="plano-dia">
        {passos.map((p) => (
          <li key={p.id} className={p.feito ? 'feito' : p === proximo ? 'agora' : ''}>
            <a href={p.href}>
              <strong>{p.titulo}</strong>
              <span className="nota-lateral">{p.feito ? 'feito' : `${p.minutos} min`}</span>
            </a>
          </li>
        ))}
      </ol>
      {prox.vencido && (
        <p className="nota-lateral">
          {testes.length ? 'Já faz 3 meses do último teste de nível.' : 'Ainda não há teste de nível.'}{' '}
          <a href={`#/linguas/${l.id}/nivel`}>Fazer o teste (5 min) ›</a>
        </p>
      )}
    </section>
  );
}

/** Dentro de um passo da aula: mostra em que passo você está e leva ao seguinte. */
export function BarraDaAula({ l, rota }: { l: Lingua; rota: string }) {
  const { passos } = usePassosAula(l);
  const i = passos.findIndex((p) => p.href === rota);
  if (i < 0) return null;
  const seguinte = passos.slice(i + 1).find((p) => !p.feito) ?? passos.find((p, j) => j !== i && !p.feito);
  return (
    <nav className="barra-aula" aria-label="Aula de hoje">
      <a href={`#/linguas/${l.id}`}>‹ Aula · passo {i + 1} de {passos.length}</a>
      {seguinte
        ? <a className="botao" href={seguinte.href}>Próximo: {seguinte.titulo} ›</a>
        : <a className="botao" href={`#/linguas/${l.id}`}>Fechar a aula ›</a>}
    </nav>
  );
}

// ---- Exercícios variados ----

/** Os exercícios de uma lição: escolher, montar, completar e ouvir e escrever. */
export function Exercicios({ l, x, aoTerminar }: { l: Lingua; x: Licao; aoTerminar: (acertos: number, total: number) => void }) {
  const { escrever } = useEstado();
  const temVoz = useVozDisponivel(l.voz);
  const outras = useMemo(
    () => [...licoesDe(l.id).filter((y) => y.id !== x.id).flatMap((y) => [...y.exemplos, ...y.treino]), ...frasesDe(l.id).filter((f) => f.grupo !== 'Alfabeto')],
    [l.id, x.id],
  );
  const [lista] = useState(() => montarExercicios([...x.exemplos, ...x.treino], outras, { comVoz: temVoz !== false }));
  const [i, setI] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [certo, setCerto] = useState<boolean | null>(null);
  const salvo = useRef(false);
  const ex = lista[i];

  useEffect(() => {
    if (i === lista.length && !salvo.current) {
      salvo.current = true;
      const r: ResultadoExercicios = { lingua: l.id, licao: x.id, acertos, total: lista.length };
      escrever(MODULO_LINGUAS, 'questionario', INDICE_EXERCICIOS, JSON.stringify(r));
    }
  }, [i, acertos, lista.length, escrever, l.id, x.id]);

  function responder(ok: boolean) {
    if (certo !== null) return;
    setCerto(ok);
    if (ok) setAcertos((a) => a + 1);
  }

  if (!ex) {
    const pc = lista.length ? Math.round((acertos / lista.length) * 100) : 0;
    return (
      <section className="painel painel-faixa exercicios">
        <h3 className="sobretitulo">Exercícios concluídos</h3>
        <p><strong>{acertos} de {lista.length}</strong> certos ({pc}%).</p>
        <p>{pc >= 80 ? 'Muito bem. As frases desta lição voltam nas revisões.' : 'Vale repetir amanhã: errar e ver a forma certa também ensina, desde que você tente de novo depois.'}</p>
        <button type="button" className="botao" onClick={() => aoTerminar(acertos, lista.length)}>Voltar à lição</button>
      </section>
    );
  }

  return (
    <section className="painel painel-faixa exercicios" aria-live="polite">
      <p className="nota-lateral">{i + 1} de {lista.length} · {acertos} certos</p>
      <div className="progresso-etapa" aria-hidden="true"><span style={{ width: `${Math.round((i / lista.length) * 100)}%` }} /></div>
      <h3 className="sobretitulo">{NOMES_EXERCICIO[ex.tipo]}</h3>
      <UmExercicio key={i} l={l} ex={ex} certo={certo} responder={responder} />
      {certo !== null && (
        <div className={`retorno-exercicio ${certo ? 'certo' : 'errado'}`} role="status">
          <strong>{certo ? 'Certo!' : 'Ainda não.'}</strong>
          <span lang={l.id} className="frase-alvo">{ex.alvo}</span>
          <span>{ex.pt}</span>
          <div className="acoes">
            <BotaoOuvir texto={ex.alvo} lang={l.voz} />
            <button type="button" className="botao" onClick={() => { setCerto(null); setI((k) => k + 1); }}>{i + 1 < lista.length ? 'Continuar' : 'Ver resultado'}</button>
          </div>
        </div>
      )}
    </section>
  );
}

function UmExercicio({ l, ex, certo, responder }: { l: Lingua; ex: Exercicio; certo: boolean | null; responder: (ok: boolean) => void }) {
  const [escolha, setEscolha] = useState<string | null>(null);
  const [montada, setMontada] = useState<number[]>([]);
  const [texto, setTexto] = useState('');
  const respondido = certo !== null;
  useEffect(() => { if (ex.tipo === 'ditado') falar(ex.alvo, l.voz); }, [ex, l.voz]);

  if (ex.tipo === 'escolher' || ex.tipo === 'completar') {
    const opcoes = ex.opcoes;
    const certa = ex.tipo === 'escolher' ? ex.alvo : ex.falta;
    return (
      <>
        <p className="cartao-frente">{ex.tipo === 'escolher' ? `"${ex.pt}"` : ex.pt}</p>
        {ex.tipo === 'completar' && (
          <p className="frase-alvo frase-lacuna" lang={l.id}>{ex.antes} <span className="lacuna">{respondido ? ex.falta : '____'}</span>{ex.depois.match(/^[,;:.!?]/) ? '' : ' '}{ex.depois}</p>
        )}
        <div className={ex.tipo === 'escolher' ? 'opcoes-lista' : 'opcoes-par'} role="group" aria-label="Opções">
          {opcoes.map((o) => (
            <button
              key={o} type="button" lang={l.id} disabled={respondido && o !== certa && o !== escolha}
              className={`opcao-par ${respondido && conferir(o, certa) ? 'certa' : ''} ${respondido && escolha === o && !conferir(o, certa) ? 'errada' : ''}`}
              onClick={() => { if (respondido) return; setEscolha(o); responder(conferir(o, certa)); }}
            >{o}</button>
          ))}
        </div>
      </>
    );
  }

  if (ex.tipo === 'ordenar') {
    const usadas = new Set(montada);
    const frase = montada.map((k) => ex.pecas[k]).join(' ');
    return (
      <>
        <p className="cartao-frente">"{ex.pt}"</p>
        <p className="frase-montada frase-alvo" lang={l.id} aria-label="Sua frase">{frase || <span className="nota-lateral">Toque nas palavras na ordem certa.</span>}</p>
        <div className="pecas" role="group" aria-label="Palavras">
          {ex.pecas.map((p, k) => (
            <button key={k} type="button" lang={l.id} className="filtro" disabled={usadas.has(k) || respondido} onClick={() => setMontada((m) => [...m, k])}>{p}</button>
          ))}
        </div>
        {!respondido && (
          <div className="acoes">
            <button type="button" className="botao" disabled={montada.length !== ex.pecas.length} onClick={() => responder(conferir(frase, palavrasDe(ex.alvo).join(' ')))}>Conferir</button>
            {montada.length > 0 && <button type="button" className="link-botao" onClick={() => setMontada((m) => m.slice(0, -1))}>Desfazer</button>}
          </div>
        )}
      </>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!respondido && texto.trim()) responder(conferir(texto, ex.alvo)); }}>
      <p>Ouça a frase e escreva o que ouviu.</p>
      <div className="acoes">
        <button type="button" className="botao-secundario" onClick={() => falar(ex.alvo, l.voz)}>Ouvir de novo</button>
      </div>
      <label className="escondido" htmlFor="ditado">O que você ouviu</label>
      <input id="ditado" type="text" lang={l.id} autoComplete="off" autoCapitalize="off" spellCheck={false} value={texto} disabled={respondido} onChange={(e) => setTexto(e.target.value)} />
      {!respondido && (
        <div className="acoes">
          <button type="submit" className="botao" disabled={!texto.trim()}>Conferir</button>
          <button type="button" className="link-botao" onClick={() => responder(false)}>Não entendi</button>
        </div>
      )}
      {respondido && !certo && texto.trim() && <p className="nota-lateral">Você escreveu: <span lang={l.id}>{texto}</span></p>}
    </form>
  );
}

// ---- Diário corrigido ----

export function Diario({ l }: { l: Lingua }) {
  const { escritas, escrever } = useEstado();
  const ia = useIA();
  const guardarErros = useGuardarErros(l);
  const entradas = diarioDe(escritas, l.id);
  const tema = TEMAS_DIARIO[l.id][new Date().getDate() % TEMAS_DIARIO[l.id].length];
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [resultado, setResultado] = useState<CorrecaoDiario | null>(null);

  async function corrigir(e: FormEvent) {
    e.preventDefault();
    if (!ia || !texto.trim() || ocupado) return;
    setOcupado(true);
    setErro('');
    try {
      const c = lerCorrecaoDiario(await ia.json(pedidoCorrecaoDiario(l.id, nivelAtual(escritas, l), texto), { modelTier: 'default', cache: false }));
      if (!c) throw new Error('A correção veio num formato que o app não entendeu. Tente de novo.');
      const x: EntradaDiario = { lingua: l.id, texto: texto.trim(), correcao: c };
      await escrever(MODULO_LINGUAS, 'questionario', INDICE_DIARIO, JSON.stringify(x));
      await guardarErros(errosDoDiario(c), 'Diário');
      setResultado(c);
      setTexto('');
    } catch (e) {
      setErro(e instanceof Error && !/api|fetch|network/i.test(e.message) ? e.message : erroIA(e));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      <section className="painel painel-faixa" aria-labelledby="t-diario">
        <h2 id="t-diario" className="titulo-secao">Diário</h2>
        <p>
          Escreva 3 a 5 frases em {l.nome.toLowerCase()}, do jeito que conseguir. A Coruja corrige frase por frase e explica a regra.
          Cada erro vai para o seu <a href={`#/linguas/${l.id}/erros`}>caderno de erros</a> e volta nas revisões.
        </p>
        <p className="nota-lateral"><strong>Tema de hoje (se quiser):</strong> {tema}</p>
        {ia === undefined && <p className="nota-lateral" role="status">Procurando a IA…</p>}
        {ia === null && <AvisoSemIA />}
        <form onSubmit={corrigir}>
          <label className="escondido" htmlFor="diario">Seu texto</label>
          <textarea id="diario" rows={5} lang={l.id} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={l.id === 'en' ? 'Today I…' : 'Сего́дня я…'} />
          <div className="acoes">
            <button className="botao" type="submit" disabled={!ia || !texto.trim() || ocupado}>{ocupado ? 'Corrigindo…' : 'Corrigir'}</button>
          </div>
        </form>
        {erro && <p className="nota-lateral" role="alert">{erro}</p>}
      </section>
      {resultado && <CorrecaoTela l={l} c={resultado} />}
      {entradas.length > 0 && (
        <section aria-labelledby="t-diarios">
          <h2 id="t-diarios" className="titulo-secao">Dias anteriores</h2>
          {[...entradas].reverse().slice(0, 20).map((d) => (
            <details key={d.id} className="perguntas">
              <summary>{d.em.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}: {d.texto.slice(0, 60)}{d.texto.length > 60 ? '…' : ''}</summary>
              {d.correcao ? <CorrecaoTela l={l} c={d.correcao} /> : <p lang={l.id}>{d.texto}</p>}
            </details>
          ))}
        </section>
      )}
      <p className="nota-lateral">A IA também erra, principalmente em russo. Na dúvida, confira com um professor ou nativo.</p>
    </>
  );
}

function CorrecaoTela({ l, c }: { l: Lingua; c: CorrecaoDiario }) {
  const erros = errosDoDiario(c).length;
  return (
    <section className="painel correcao-diario">
      <span className="sobretitulo">{erros ? `${erros} ${erros === 1 ? 'frase corrigida' : 'frases corrigidas'}, já no caderno de erros` : 'Tudo certo'}</span>
      <ol className="lista-correcoes">
        {c.frases.map((f, i) => {
          const ok = !f.explicacao && f.original.trim() === f.certa.trim();
          return (
            <li key={i} className={ok ? 'certa' : 'corrigida'}>
              {!ok && <span className="original" lang={l.id}><s>{f.original}</s></span>}
              <span className="frase-alvo" lang={l.id}>{f.certa}</span>
              {f.explicacao && <span className="nota-lateral">{f.explicacao}</span>}
              <button type="button" className="link-botao" onClick={() => falar(f.certa, l.voz)}>Ouvir</button>
            </li>
          );
        })}
      </ol>
      {c.comentario && <p><TextoIA texto={c.comentario} /></p>}
    </section>
  );
}

// ---- Caderno de erros ----

export function Caderno({ l }: { l: Lingua }) {
  const { escritas, estados } = useEstado();
  const erros = errosDoCaderno(escritas, l.id);
  const [sessao, setSessao] = useState<string[] | null>(null);
  const [terminou, setTerminou] = useState(false);
  const agora = new Date();
  const paraTreinar = erros.filter((e) => cartaoPorId.has(e.cartao) && (!estados.has(e.cartao) || estados.get(e.cartao)!.card.due.getTime() <= agora.getTime()));
  if (sessao) return <SessaoLingua l={l} ids={sessao} novos={new Set(sessao.filter((id) => !estados.has(id)))} aoTerminar={() => { setSessao(null); setTerminou(true); }} />;
  return (
    <>
      <section className="painel painel-faixa">
        <h2 className="titulo-secao">Caderno de erros</h2>
        <p>
          Cada erro que a Coruja corrige no diário e nas conversas fica aqui e vira um cartão: você vê a frase errada e tenta corrigir de memória.
          Revisar os próprios erros, em intervalos, é o jeito mais direto de parar de repeti-los.
        </p>
        {terminou && <p role="status">Treino concluído. Os erros voltam quando estiverem perto de serem esquecidos.</p>}
        <p>{erros.length ? `${erros.length} ${erros.length === 1 ? 'erro guardado' : 'erros guardados'}; ${paraTreinar.length} para treinar agora.` : 'Nenhum erro guardado ainda. Escreva no diário ou faça uma missão de conversa.'}</p>
        {paraTreinar.length > 0 && <button type="button" className="botao" onClick={() => setSessao(paraTreinar.map((e) => e.cartao))}>Treinar os erros</button>}
      </section>
      {erros.length > 0 && (
        <ul className="lista-frases">
          {[...erros].reverse().map((e) => (
            <li key={e.id}>
              <span lang={l.id}><s>{e.errado}</s></span>
              <span lang={l.id} className="frase-alvo">{e.certo}</span>
              <span className="nota-lateral">{e.explicacao}{e.origem ? ` · ${e.origem}` : ''}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Botão para guardar no caderno os erros apontados numa correção da conversa. */
export function GuardarErrosDaConversa({ l, correcao }: { l: Lingua; correcao: string }) {
  const guardar = useGuardarErros(l);
  const [feito, setFeito] = useState(false);
  const erros = errosDaCorrecao(correcao);
  if (!erros.length) return null;
  return feito
    ? <span className="nota-lateral" role="status">No caderno de erros.</span>
    : <button type="button" className="link-botao" onClick={async () => { await guardar(erros, 'Conversa'); setFeito(true); }}>Guardar {erros.length === 1 ? 'o erro' : `os ${erros.length} erros`} no caderno</button>;
}

// ---- Conversas com missão ----

export function Missoes({ l, id }: { l: Lingua; id?: string }) {
  const { escritas, estados } = useEstado();
  if (id) {
    const m = missaoPorId(id);
    return m && m.lingua === l.id ? <MissaoTela l={l} m={m} key={m.id} /> : <NaoEncontrado />;
  }
  const melhores = melhorPorMissao(resultadosMissoes(escritas, l.id));
  const n = etapaAtual(situacaoEtapas(l.id, estados, escritas, new Date()));
  return (
    <>
      <section className="painel painel-faixa">
        <p>
          Cada missão é uma cena com um objetivo: pedir um café, perguntar o caminho, contar o fim de semana. A Coruja faz o papel da outra pessoa,
          corrige cada mensagem e, no fim, diz quais objetivos você cumpriu e dá uma nota. Conversas com objetivo ensinam mais do que papo solto.
        </p>
      </section>
      <ol className="lista-licoes">
        {missoesDe(l.id).map((m) => {
          const nota = melhores.get(m.id);
          return (
            <li key={m.id} className={m.etapa > n ? 'mais-tarde' : ''}>
              <a href={`#/linguas/${l.id}/missoes/${m.id}`}>
                <strong>{m.titulo}</strong>
                <span>Etapa {m.etapa} · {m.cena}</span>
                {nota !== undefined && <span className="etiqueta-hoje">melhor nota: {nota}/10</span>}
              </a>
            </li>
          );
        })}
      </ol>
      <p className="nota-lateral">Quer conversar sem roteiro? Use a aba <a href={`#/linguas/${l.id}/conversa`}>Conversa</a>.</p>
    </>
  );
}

function MissaoTela({ l, m }: { l: Lingua; m: Missao }) {
  const { escritas, escrever } = useEstado();
  const ia = useIA();
  const guardarErros = useGuardarErros(l);
  const nivel = nivelAtual(escritas, l);
  const [msgs, setMsgs] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState('');
  const [parcial, setParcial] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [nota, setNota] = useState<AvaliacaoMissao | null>(null);
  const parar = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement>(null);
  useEffect(() => () => parar.current?.abort(), []);
  useEffect(() => { if (msgs.length) fim.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [msgs.length, nota]);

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
      const r = await ia(montarConversaMissao(m, nivel, novas), { modelTier: 'default', cache: false, signal: parar.current.signal, onText: ({ text }) => setParcial(text) });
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

  async function terminar() {
    if (!ia || ocupado) return;
    setOcupado(true);
    setErro('');
    try {
      const so = msgs.map((x) => (x.role === 'assistant' ? { ...x, content: separarCorrecao(x.content).conversa } : x));
      const a = lerAvaliacaoMissao(await ia.json(pedidoAvaliacaoMissao(m, so), { modelTier: 'default', cache: false }), m);
      if (!a) throw new Error('A avaliação veio num formato que o app não entendeu. Tente de novo.');
      const r: ResultadoMissao = { lingua: l.id, missao: m.id, nota: a.nota, objetivos: a.objetivos };
      await escrever(MODULO_LINGUAS, 'questionario', INDICE_MISSAO, JSON.stringify(r));
      await guardarErros(a.erros, `Missão: ${m.titulo}`);
      setNota(a);
    } catch (e) {
      setErro(e instanceof Error && !/api|fetch|network/i.test(e.message) ? e.message : erroIA(e));
    } finally {
      setOcupado(false);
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
          </div>
        )}
        {conversa && <BotaoOuvir texto={conversa} lang={l.voz} />}
      </>
    );
  };

  const falasDoAluno = msgs.filter((x) => x.role === 'user').length;

  return (
    <>
      <a className="voltar" href={`#/linguas/${l.id}/missoes`}>‹ Todas as missões</a>
      <section className="painel painel-faixa">
        <span className="sobretitulo">Missão · etapa {m.etapa}</span>
        <h2 className="titulo-secao">{m.titulo}</h2>
        <p>{m.cena}</p>
        <h3 className="titulo-pequeno">Seus objetivos</h3>
        <ul className="lista-objetivos">
          {m.objetivos.map((o, i) => <li key={o} className={nota ? (nota.objetivos[i] ? 'certa' : 'errada') : ''}>{nota ? (nota.objetivos[i] ? '✓ ' : '✗ ') : ''}{o}</li>)}
        </ul>
        <details className="perguntas">
          <summary>Frases que ajudam</summary>
          <ul className="lista-frases">
            {m.ajuda.map((a) => <li key={a}><span lang={l.id} className="frase-alvo">{a}</span><button type="button" className="link-botao" onClick={() => falar(a, l.voz)}>Ouvir</button></li>)}
          </ul>
        </details>
      </section>
      <section className="painel conselheiro" aria-label="Conversa">
        {ia === undefined && <p className="nota-lateral" role="status">Procurando a IA…</p>}
        {ia === null && <AvisoSemIA />}
        {ia && (
          <>
            <div className="chat" aria-live="polite">
              <div className="bolha dele"><p lang={l.id}>{m.abertura}</p><BotaoOuvir texto={m.abertura} lang={l.voz} /></div>
              {msgs.map((x, i) => (
                <div key={i} className={`bolha ${x.role === 'user' ? 'minha' : 'dele'}`}>
                  {x.role === 'user' ? <p lang={l.id}>{x.content}</p> : <Resposta t={x.content} />}
                </div>
              ))}
              {ocupado && <div className="bolha dele">{parcial ? <TextoIA texto={parcial} /> : <p className="pensando">Pensando…</p>}</div>}
              <div ref={fim} />
            </div>
            {erro && <p className="nota-lateral" role="alert">{erro}</p>}
            {nota ? (
              <div className="painel nota-missao" role="status">
                <span className="sobretitulo">Resultado</span>
                <p className="nota-grande"><strong>{nota.nota}/10</strong> · {nota.objetivos.filter(Boolean).length} de {m.objetivos.length} objetivos</p>
                {nota.bom && <p><strong>Bom:</strong> {nota.bom}</p>}
                {nota.melhorar && <p><strong>Para melhorar:</strong> {nota.melhorar}</p>}
                {nota.erros.length > 0 && <p className="nota-lateral">{nota.erros.length} {nota.erros.length === 1 ? 'erro foi' : 'erros foram'} para o <a href={`#/linguas/${l.id}/erros`}>caderno de erros</a>.</p>}
                <div className="acoes">
                  <button type="button" className="botao-secundario" onClick={() => { setMsgs([]); setNota(null); }}>Tentar de novo</button>
                  <a className="botao" href={`#/linguas/${l.id}/missoes`}>Outras missões</a>
                </div>
              </div>
            ) : (
              <form className="form-chat" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
                <label className="escondido" htmlFor="chat-missao">Sua mensagem</label>
                <textarea
                  id="chat-missao" rows={2} lang={l.id} value={texto} onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); enviar(texto); } }}
                  placeholder={l.id === 'en' ? 'Write in English…' : 'Напиши́те по-ру́сски…'}
                />
                <div className="acoes">
                  {ocupado
                    ? <button className="botao-secundario" type="button" onClick={() => parar.current?.abort()}>Parar</button>
                    : <button className="botao" type="submit" disabled={!texto.trim()}>Enviar</button>}
                  {falasDoAluno >= 2 && !ocupado && <button className="botao-secundario" type="button" onClick={terminar}>Terminar e ver a nota</button>}
                </div>
              </form>
            )}
          </>
        )}
      </section>
    </>
  );
}
