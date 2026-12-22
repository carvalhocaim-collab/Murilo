import { useMemo, useRef, useState, type FormEvent } from 'react';
import { useEstado } from '../dados/estado';
import { Rating } from '../dados/srs';
import {
  AREAS_CAP, MODULO_CAP, areaDaHabilidade, areasDoDia, diasSeguidos, montarDiario, planoDoDia, treinouHoje, POR_HABILIDADE_NO_TESTE, SITUACOES, TAMANHO_TREINO, areaCapPorId, cartaoDaQuestao, confere, evolucao,
  lerSessao, mapaDaArea, montarTeste, proximoDegrau, questoesDe, sorteio,
  type AreaCap, type Estimativa, type Habilidade, type Questao, type Resposta, type SessaoDatada,
} from '../dados/capacidades';
import { aulaMatematicaPorId } from '../dados/capacidades/aulasMatematica';
import { AREAS_MATEMATICA, matematicaDoDia } from '../dados/matematicaDoDia';
import { NaoEncontrado } from './Modulo';

const dataCurta = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

function useSessoes(area: AreaCap): SessaoDatada[] {
  const { versoes } = useEstado();
  return versoes(MODULO_CAP, 'questionario', area.indice)
    .map((e) => ({ em: e.em, s: lerSessao(e.texto) }))
    .filter((x) => x.s)
    .map((x) => ({ ...x.s!, em: x.em }));
}

/** A aula ou o treino de matemática de hoje. */
export function useMatematicaDoDia(fezEnemHoje = false) {
  const { versoes } = useEstado();
  return matematicaDoDia(AREAS_MATEMATICA.map((area) => ({
    area,
    sessoes: versoes(MODULO_CAP, 'questionario', area.indice).flatMap((e) => {
      const s = lerSessao(e.texto);
      return s ? [{ ...s, em: e.em }] : [];
    }),
  })), new Date(), fezEnemHoje);
}

/** A página principal: o mapa das duas áreas. */
export function Capacidades() {
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Capacidades</span>
        <h1>Mapa de capacidades</h1>
        <p className="subtitulo">
          O que você já sabe fazer, degrau por degrau, e quanto você avançou. Comece pelo teste de cada área; depois treine o primeiro degrau que ainda não está firme.
        </p>
      </header>
      <section className="painel painel-faixa">
        <p>
          <strong>Isto não é teste de QI.</strong> Ele mede habilidades que se aprendem, e compara você só com você mesmo, ao longo do tempo.
          As contas de matemática mudam a cada vez, para medir a habilidade e não a memória das respostas.
        </p>
      </section>
      <p className="acoes"><a className="botao" href="#/capacidades/hoje">Fazer o treino do dia (5 min)</a></p>
      <div className="grade-capacidades">
        {AREAS_CAP.map((a) => <PainelArea key={a.id} area={a} />)}
      </div>
    </div>
  );
}

function Barra({ e }: { e: Estimativa }) {
  return (
    <span className={`barra-cap situacao-${e.situacao}`} aria-hidden="true">
      <span style={{ width: `${e.taxa === null ? 0 : Math.max(4, e.taxa * 100)}%` }} />
    </span>
  );
}

/** Degraus firmes de uma área de capacidades, para o painel de matérias. */
export function useFirmesCap(area: AreaCap) {
  const mapa = mapaDaArea(area, useSessoes(area));
  return { firmes: mapa.filter((e) => e.situacao === 'firme').length, total: area.habilidades.length };
}

export function PainelArea({ area }: { area: AreaCap }) {
  const sessoes = useSessoes(area);
  const mapa = mapaDaArea(area, sessoes);
  const testes = evolucao(area, sessoes);
  const prox = proximoDegrau(area, mapa);
  const firmes = mapa.filter((e) => e.situacao === 'firme').length;
  const ultimo = testes[testes.length - 1];

  return (
    <section className="painel area-cap" aria-labelledby={`t-${area.id}`}>
      <span className="sobretitulo">{firmes} de {area.habilidades.length} degraus firmes</span>
      <h2 id={`t-${area.id}`} className="titulo-secao">{area.nome}</h2>
      <p className="nota-lateral">{area.resumo}</p>
      <div className="acoes">
        <a className={testes.length ? 'botao-secundario' : 'botao'} href={`#/capacidades/${area.id}/teste`}>
          {testes.length ? 'Fazer o teste de novo' : 'Fazer o teste de entrada'}
        </a>
        {prox && testes.length > 0 && (
          <a className="botao" href={`#/capacidades/${area.id}/${prox.id}`}>Treinar: {prox.nome}</a>
        )}
      </div>
      <ol className="degraus-cap">
        {area.habilidades.map((h, i) => {
          const e = mapa[i];
          return (
            <li key={h.id}>
              <a href={`#/capacidades/${area.id}/${h.id}`} className="degrau-cap">
                <span className="degrau-cap-numero">{i + 1}</span>
                <span className="degrau-cap-corpo">
                  <strong>{h.nome}</strong>
                  <Barra e={e} />
                  <span className="nota-lateral">
                    {SITUACOES[e.situacao].nome}
                    {e.taxa !== null && ` · ${e.acertos} de ${e.respostas} nas últimas respostas`}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      {testes.length > 0 && (
        <details className="perguntas evolucao-cap" open={testes.length > 1}>
          <summary>Sua evolução nos testes</summary>
          <ul className="lista-evolucao">
            {testes.slice(-6).map((t, i, arr) => {
              const p = pct(t.acertos, t.total);
              const antes = i > 0 ? pct(arr[i - 1].acertos, arr[i - 1].total) : null;
              return (
                <li key={t.em.getTime()}>
                  <span>{dataCurta(t.em)}</span>
                  <span className="barra-cap situacao-progredindo" aria-hidden="true"><span style={{ width: `${Math.max(4, p)}%` }} /></span>
                  <span>{p}%{antes !== null && p !== antes && <span className="variacao"> ({p > antes ? '+' : '−'}{Math.abs(p - antes)})</span>}</span>
                </li>
              );
            })}
          </ul>
          {ultimo && <p className="nota-lateral">Último teste: {ultimo.acertos} de {ultimo.total} certas. Refaça o teste quando sentir que avançou, ou uma vez por mês.</p>}
        </details>
      )}
    </section>
  );
}

/** Teste da área inteira: sem correção na hora; no fim, o resultado e os erros explicados. */
export function TesteCapacidade({ area: id }: { area?: string }) {
  const area = id ? areaCapPorId.get(id as AreaCap['id']) : undefined;
  if (!area) return <NaoEncontrado />;
  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/capacidades">‹ Mapa de capacidades</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Teste · {area.nome}</span>
        <h1>Onde você está agora</h1>
        <p className="subtitulo">
          São {area.habilidades.length * POR_HABILIDADE_NO_TESTE} questões, {POR_HABILIDADE_NO_TESTE} de cada degrau, do mais fácil ao mais difícil.
          Não tem problema errar: é para descobrir por onde começar. Se não souber, toque em “Não sei”.
        </p>
      </header>
      <Sessao area={area} modo="teste" criar={() => montarTeste(area, sorteio())} />
    </div>
  );
}

/** Uma habilidade: a explicação, um exemplo e o treino com correção na hora. */
export function HabilidadeTela({ area: idArea, habilidade }: { area?: string; habilidade?: string }) {
  const area = idArea ? areaCapPorId.get(idArea as AreaCap['id']) : undefined;
  const h = area?.habilidades.find((x) => x.id === habilidade);
  const [rodada, setRodada] = useState(0);
  if (!area || !h) return <NaoEncontrado />;
  const i = area.habilidades.indexOf(h);
  const proxima = area.habilidades[i + 1];
  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/capacidades">‹ Mapa de capacidades</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">{area.nome} · degrau {i + 1} de {area.habilidades.length}</span>
        <h1>{h.nome}</h1>
        <p className="subtitulo">{h.resumo}</p>
      </header>
      {aulaMatematicaPorId.has(h.id) && (
        <p className="acoes"><a className="botao" href={`#/capacidades/${area.id}/${h.id}/aula`}>Aula explicada, passo a passo</a></p>
      )}
      <section aria-labelledby="t-explica">
        <h2 id="t-explica" className="titulo-secao">Como funciona</h2>
        {h.explica.map((p, k) => <p key={k} className="texto-leitura">{p}</p>)}
        <p className="exemplo painel"><strong>Exemplo:</strong> {h.exemplo}</p>
      </section>
      <section aria-labelledby="t-treino-cap">
        <h2 id="t-treino-cap" className="titulo-secao">Treino</h2>
        <p className="nota-lateral">{TAMANHO_TREINO} questões com correção na hora.{h.banco && ' O que você errar vira cartão nas suas revisões.'}</p>
        <Sessao key={rodada} area={area} modo="treino" habilidade={h} criar={() => questoesDe(h, TAMANHO_TREINO, sorteio())} denovo={() => setRodada((n) => n + 1)} />
      </section>
      {proxima && (
        <p className="acoes">
          <a className="botao-secundario" href={`#/capacidades/${area.id}/${proxima.id}`}>Próximo degrau: {proxima.nome} ›</a>
        </p>
      )}
    </div>
  );
}

export function Sessao({ area, modo, habilidade, criar, denovo, aula, aoTerminar }: {
  /** sem área: treino do dia, com as duas áreas misturadas */
  area?: AreaCap; modo: 'teste' | 'treino'; habilidade?: Habilidade; criar: () => Questao[]; denovo?: () => void;
  /** o treino do fim de uma aula explicada */
  aula?: boolean; aoTerminar?: () => void;
}) {
  const { escrever, estados, responderCartao } = useEstado();
  const questoes = useMemo(criar, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [comecou, setComecou] = useState(modo === 'treino');
  const [i, setI] = useState(0);
  const [texto, setTexto] = useState('');
  const [escolha, setEscolha] = useState<number | null>(null);
  const [conferida, setConferida] = useState<boolean | null>(null);
  const [respostas, setRespostas] = useState<(Resposta & { dada: string })[]>([]);
  const [fim, setFim] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const q = questoes[i];

  if (!comecou) {
    return (
      <div className="painel">
        <button type="button" className="botao" onClick={() => setComecou(true)}>Começar</button>
      </div>
    );
  }

  async function terminar(todas: (Resposta & { dada: string })[]) {
    setFim(true);
    // O treino do dia guarda uma sessão por área, para cada mapa contar as próprias respostas.
    const porArea = area ? [area] : AREAS_CAP.filter((a) => todas.some((r) => areaDaHabilidade(r.h).id === a.id));
    for (const a of porArea) {
      const delas = area ? todas : todas.filter((r) => areaDaHabilidade(r.h).id === a.id);
      await escrever(MODULO_CAP, 'questionario', a.indice, JSON.stringify({
        modo, ...(habilidade ? { habilidade: habilidade.id } : {}), ...(area ? {} : { diario: true }), ...(aula ? { aula: true } : {}),
        respostas: delas.map(({ h, q: qid, ok }) => ({ h, q: qid, ok })),
      }));
    }
    // Erros de português viram cartões nas revisões (só os que ainda não estão lá).
    for (const r of todas) {
      if (r.ok) continue;
      const qq = questoes.find((x) => x.id === r.q);
      const id = qq && cartaoDaQuestao(qq);
      if (id && !estados.has(id)) await responderCartao(id, Rating.Again, r.dada);
    }
    aoTerminar?.();
  }

  function registrar(ok: boolean, dada: string) {
    const nova = [...respostas, { h: q.habilidade, q: q.id, ok, dada }];
    setRespostas(nova);
    return nova;
  }

  function avancar(nova: (Resposta & { dada: string })[]) {
    setTexto('');
    setEscolha(null);
    setConferida(null);
    if (i + 1 >= questoes.length) terminar(nova);
    else {
      setI(i + 1);
      setTimeout(() => campo.current?.focus(), 0);
    }
  }

  function responder(e?: FormEvent, naoSei = false) {
    e?.preventDefault();
    if (conferida !== null) {
      avancar(respostas);
      return;
    }
    const valor = q.tipo === 'escolha' ? escolha : texto;
    if (!naoSei && (valor === null || valor === '')) return;
    const ok = !naoSei && confere(q, valor as string | number);
    const dada = naoSei ? 'não sei' : q.tipo === 'escolha' ? q.opcoes![escolha!] : texto;
    const nova = registrar(ok, dada);
    if (modo === 'teste') avancar(nova);
    else setConferida(ok);
  }

  if (fim) {
    const acertos = respostas.filter((r) => r.ok).length;
    const erros = respostas.filter((r) => !r.ok);
    return (
      <div className="painel resultado-cap" role="status">
        <p className="numero-grande">{acertos}/{respostas.length}</p>
        <p>{modo === 'teste' ? 'Resultado guardado. O mapa já mostra por onde começar.' : 'Treino guardado no seu mapa.'}</p>
        {erros.length > 0 && (
          <>
            <h3 className="titulo-pequeno">O que revisar</h3>
            <ul className="lista-principios erros-cap">
              {erros.map((r, k) => {
                const qq = questoes.find((x) => x.id === r.q)!;
                return (
                  <li key={k}>
                    <strong>{qq.enunciado}</strong>
                    <span>Você respondeu: {r.dada}. Certo: {qq.tipo === 'escolha' ? qq.opcoes![qq.resposta] : qq.respostaTexto ?? qq.resposta.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}.</span>
                    <span className="nota-lateral">{qq.explicacao}</span>
                  </li>
                );
              })}
            </ul>
            {erros.some((r) => areaDaHabilidade(r.h).id === 'portugues') && <p className="nota-lateral">Os erros de português entraram como cartões nas suas Revisões.</p>}
          </>
        )}
        <div className="acoes">
          <a className="botao" href="#/capacidades">Ver o mapa</a>
          {denovo && <button type="button" className="botao-secundario" onClick={denovo}>Treinar de novo</button>}
        </div>
      </div>
    );
  }

  const nomeHab = areaDaHabilidade(q.habilidade).habilidades.find((h) => h.id === q.habilidade)!.nome;
  return (
    <form className="painel questao-cap" onSubmit={responder}>
      <p className="nota-lateral">
        Questão {i + 1} de {questoes.length}{(modo === 'teste' || !area) && ` · ${nomeHab}`}
      </p>
      <progress max={questoes.length} value={i} aria-hidden="true" />
      <p className="pergunta-grande" id={`enunciado-${q.id}`}>{q.enunciado}</p>
      {q.tipo === 'numero' ? (
        <input
          ref={campo}
          className="campo-numero"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-labelledby={`enunciado-${q.id}`}
          value={texto}
          disabled={conferida !== null}
          onChange={(e) => setTexto(e.target.value)}
          autoFocus
        />
      ) : (
        <div className="opcoes-cap" role="radiogroup" aria-labelledby={`enunciado-${q.id}`}>
          {q.opcoes!.map((o, k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={escolha === k}
              disabled={conferida !== null}
              className={`opcao-cap${escolha === k ? ' marcada' : ''}${conferida !== null && k === q.resposta ? ' certa' : ''}`}
              onClick={() => setEscolha(k)}
            >
              {o}
            </button>
          ))}
        </div>
      )}
      {conferida !== null && (
        <div className={`retorno-cap ${conferida ? 'acertou' : 'errou'}`} role="status">
          <strong>{conferida ? 'Certo!' : 'Não foi dessa vez.'}</strong> {q.explicacao}
        </div>
      )}
      <div className="acoes">
        <button type="submit" className="botao" disabled={conferida === null && (q.tipo === 'escolha' ? escolha === null : !texto.trim())}>
          {conferida !== null ? (i + 1 >= questoes.length ? 'Ver resultado' : 'Próxima') : modo === 'teste' ? 'Responder' : 'Conferir'}
        </button>
        {conferida === null && (
          <button type="button" className="link-botao" onClick={() => responder(undefined, true)}>Não sei</button>
        )}
      </div>
    </form>
  );
}

/** Datas dos treinos do dia já feitos (qualquer área). */
export function useTreinosDoDia(): Date[] {
  const { versoes } = useEstado();
  const datas = AREAS_CAP.flatMap((a) =>
    versoes(MODULO_CAP, 'questionario', a.indice)
      .filter((e) => lerSessao(e.texto)?.diario)
      .map((e) => e.em),
  );
  return datas;
}

/** Treino do dia: 8 questões rápidas, matemática e português intercalados, no degrau de cada um. */
export function TreinoDoDia() {
  const { versoes } = useEstado();
  const [rodada, setRodada] = useState(0);
  const datas = useTreinosDoDia();
  const sequencia = diasSeguidos(datas);
  const areas = areasDoDia(AREAS_CAP.map((area) => {
    const sessoes = versoes(MODULO_CAP, 'questionario', area.indice)
      .map((e) => ({ em: e.em, s: lerSessao(e.texto) }))
      .filter((x) => x.s)
      .map((x) => ({ ...x.s!, em: x.em }));
    return { area, mapa: mapaDaArea(area, sessoes) };
  }));
  const semente = useMemo(() => Date.now(), [rodada]); // eslint-disable-line react-hooks/exhaustive-deps
  const planos = areas.map(({ area, mapa }) => ({ area, ...planoDoDia(area, mapa, sorteio(semente)) }));
  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/capacidades">‹ Mapa de capacidades</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Capacidades · cerca de 5 minutos</span>
        <h1>Treino do dia</h1>
        <p className="subtitulo">
          Oito questões curtas, matemática e português intercalados. Em cada área entra o degrau que você ainda está firmando e um degrau anterior, para não esquecer.
        </p>
      </header>
      <section className="painel painel-faixa">
        <p>
          {sequencia > 0 ? <><strong>{sequencia} {sequencia === 1 ? 'dia' : 'dias'} seguidos.</strong> </> : null}
          {treinouHoje(datas) ? 'O treino de hoje já está feito. Pode repetir se quiser.' : 'Hoje ainda não treinou.'}
        </p>
        <ul className="lista-principios">
          {planos.map((p) => (
            <li key={p.area.id}><strong>{p.area.nome}:</strong> {p.atual.nome}{p.revisao && ` + revisão de ${p.revisao.nome.toLowerCase()}`}</li>
          ))}
        </ul>
      </section>
      <Sessao key={rodada} modo="treino" criar={() => montarDiario(areas, sorteio(semente))} denovo={() => setRodada((n) => n + 1)} />
    </div>
  );
}
