import { useState } from 'react';
import { Selo } from '../componentes/Selo';
import { useEstado } from '../dados/estado';
import {
  ALVOS, ESCALA_ECR, ESCALA_IPIP, INDICE_ECR, INDICE_IPIP, ITENS_ECR, ITENS_IPIP, MODULO_EU, ORDEM_TRACOS, TRACOS,
  faixaIPIP, leituraECR, lerResultado, pontuarECR, pontuarIPIP, type Alvo, type ResultadoECR, type ResultadoIPIP,
} from '../dados/meConhecer';

const SEIS_MESES = 182 * 86400000;
const dataCurta = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

/** "Me conhecer": personalidade (IPIP) e apego (ECR-RS), com histórico. */
export function MeConhecer() {
  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/relacoes">‹ Relações</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Relações · Me conhecer</span>
        <h1>Me conhecer</h1>
        <p className="subtitulo">
          Antes de entender os outros, vale entender o próprio jeito. Dois questionários usados em pesquisa: um de personalidade e um de apego.
        </p>
      </header>
      <section className="painel painel-faixa aviso-eu">
        <p>
          <strong>Isto não é avaliação psicológica nem diagnóstico.</strong> São questionários de pesquisa, traduzidos pelo Claude e
          ainda sem estudos no Brasil. Por isso o resultado compara você com o meio da escala, e não com outras pessoas.
        </p>
        <p className="nota-lateral">
          As respostas ficam só neste aparelho e entram na cópia de segurança. Refaça a cada seis meses para ver como você muda: a
          personalidade e o apego mudam com o tempo.
        </p>
      </section>
      <Personalidade />
      <Apego />
      <p className="nota-lateral">
        Fontes: IPIP, 50 itens dos Cinco Grandes (Goldberg, 1992; domínio público, ipip.ori.org). ECR-RS, Experiences in Close
        Relationships, Relationship Structures (Fraley, Heffernan, Vicary e Brumbaugh, 2011).
      </p>
    </div>
  );
}

function Opcoes({ nome, n, valor, rotulos, mudar, legenda }: {
  nome: string; n: number; valor?: number; rotulos: string[]; mudar: (v: number) => void; legenda: string;
}) {
  return (
    <fieldset className="item-q">
      <legend>{legenda}</legend>
      <div className={`opcoes-q opcoes-${n}`}>
        {Array.from({ length: n }, (_, i) => i + 1).map((v) => (
          <label key={v} className={valor === v ? 'marcada' : ''}>
            <input type="radio" name={nome} value={v} checked={valor === v} onChange={() => mudar(v)} aria-label={`${v}${rotulos[v - 1] ? `, ${rotulos[v - 1]}` : ''}`} />
            <span aria-hidden="true">{v}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Personalidade() {
  const { versoes, escrever } = useEstado();
  const historico = versoes(MODULO_EU, 'questionario', INDICE_IPIP)
    .map((e) => ({ em: e.em, r: lerResultado<ResultadoIPIP>(e.texto) }))
    .filter((x): x is { em: Date; r: ResultadoIPIP } => !!x.r?.medias);
  const [respondendo, setRespondendo] = useState(false);
  const [resp, setResp] = useState<(number | undefined)[]>(() => Array(ITENS_IPIP.length).fill(undefined));
  const feitas = resp.filter(Boolean).length;
  const ultimo = historico[0];
  const anterior = historico[1];

  async function salvar() {
    const respostas = resp as number[];
    const r: ResultadoIPIP = { respostas, medias: pontuarIPIP(respostas) };
    await escrever(MODULO_EU, 'questionario', INDICE_IPIP, JSON.stringify(r));
    setRespondendo(false);
    setResp(Array(ITENS_IPIP.length).fill(undefined));
    document.getElementById('t-personalidade')?.scrollIntoView();
  }

  return (
    <section aria-labelledby="t-personalidade">
      <h2 id="t-personalidade" className="titulo-secao">Personalidade: os Cinco Grandes</h2>
      <p className="nota-lateral">
        <Selo selo="forte" /> O modelo mais aceito na psicologia científica. Cada traço é uma escala, não uma caixa. São 50 frases, uns 8 minutos.
      </p>

      {!respondendo && ultimo && (
        <div className="painel resultado-eu">
          <p className="nota-lateral">Resultado de {dataCurta(ultimo.em)}{anterior && `, comparado com ${dataCurta(anterior.em)}`}.</p>
          <ul className="barras-tracos">
            {ORDEM_TRACOS.map((t) => {
              const m = ultimo.r.medias[t];
              const f = faixaIPIP(m);
              const dif = anterior ? m - anterior.r.medias[t] : 0;
              const info = TRACOS[t];
              return (
                <li key={t}>
                  <div className="traco-cabeca">
                    <strong>{info.nome}</strong>
                    <span>
                      {m.toFixed(1).replace('.', ',')} de 5
                      {anterior && Math.abs(dif) >= 0.2 && (
                        <span className="variacao"> ({dif > 0 ? '+' : '−'}{Math.abs(dif).toFixed(1).replace('.', ',')})</span>
                      )}
                    </span>
                  </div>
                  <div className="barra-traco" role="img" aria-label={`${info.nome}: ${m.toFixed(1)} de 5, ${f === 'meio' ? 'perto do meio' : f}`}>
                    <span className="barra-meio" />
                    <span className="barra-ponto" style={{ left: `${((m - 1) / 4) * 100}%` }} />
                  </div>
                  <p className="nota-lateral">{info.mede}</p>
                  <p>{f === 'alta' ? info.alta : f === 'baixa' ? info.baixa : 'Você fica perto do meio: depende da situação.'}</p>
                  <p className="nota-lateral">{info.relacoes}</p>
                </li>
              );
            })}
          </ul>
          <p className="nota-lateral">
            A linha do meio é o 3 (“mais ou menos”). Lembre: o traço diz “tende a”, não “vai”, e muda com o tempo.
          </p>
          {Date.now() - ultimo.em.getTime() < SEIS_MESES && (
            <p className="nota-lateral">Sugestão: refazer a partir de {dataCurta(new Date(ultimo.em.getTime() + SEIS_MESES))}.</p>
          )}
          <button type="button" className="botao-secundario" onClick={() => setRespondendo(true)}>Responder de novo</button>
        </div>
      )}

      {!respondendo && !ultimo && (
        <div className="painel">
          <p>Responda pensando em como você costuma ser, não em como gostaria de ser. Não há resposta certa.</p>
          <button type="button" className="botao" onClick={() => setRespondendo(true)}>Começar o questionário</button>
        </div>
      )}

      {respondendo && (
        <div className="painel questionario">
          <p className="legenda-escala">
            {ESCALA_IPIP.map((r, i) => <span key={r}><strong>{i + 1}</strong> {r}</span>)}
          </p>
          {ITENS_IPIP.map((it, i) => (
            <Opcoes
              key={i}
              nome={`ipip-${i}`}
              n={5}
              valor={resp[i]}
              rotulos={ESCALA_IPIP}
              legenda={`${i + 1}. ${it.texto}`}
              mudar={(v) => setResp((r) => r.map((x, k) => (k === i ? v : x)))}
            />
          ))}
          <div className="fixas-q">
            <button type="button" className="botao" disabled={feitas < ITENS_IPIP.length} onClick={salvar}>Ver meu resultado</button>
            <span className="nota-lateral" role="status">{feitas} de {ITENS_IPIP.length}</span>
          </div>
          <button type="button" className="link-botao" onClick={() => setRespondendo(false)}>Cancelar sem salvar</button>
        </div>
      )}
    </section>
  );
}

function Apego() {
  const { versoes, escrever } = useEstado();
  const historico = versoes(MODULO_EU, 'questionario', INDICE_ECR)
    .map((e) => ({ em: e.em, r: lerResultado<ResultadoECR>(e.texto) }))
    .filter((x): x is { em: Date; r: ResultadoECR } => !!x.r?.porAlvo);
  const ultimo = historico[0];
  const [respondendo, setRespondendo] = useState(false);
  const [alvo, setAlvo] = useState<Alvo>('mae');
  const vazio = () => Object.fromEntries(ALVOS.map((a) => [a.id, Array(9).fill(undefined)])) as Record<Alvo, (number | undefined)[]>;
  const [resp, setResp] = useState(vazio);
  const completo = (a: Alvo) => resp[a].every(Boolean);
  const algumCompleto = ALVOS.some((a) => completo(a.id));

  async function salvar() {
    const porAlvo: ResultadoECR['porAlvo'] = {};
    for (const a of ALVOS) {
      if (!completo(a.id)) continue;
      const respostas = resp[a.id] as number[];
      porAlvo[a.id] = { respostas, ...pontuarECR(respostas) };
    }
    await escrever(MODULO_EU, 'questionario', INDICE_ECR, JSON.stringify({ porAlvo }));
    setRespondendo(false);
    setResp(vazio());
    document.getElementById('t-apego')?.scrollIntoView();
  }

  const pontos = ultimo ? ALVOS.filter((a) => ultimo.r.porAlvo[a.id]).map((a) => ({ a, ...ultimo.r.porAlvo[a.id]! })) : [];

  return (
    <section aria-labelledby="t-apego">
      <h2 id="t-apego" className="titulo-secao">Apego: como você se sente perto de quem importa</h2>
      <p className="nota-lateral">
        <Selo selo="forte" /> Duas escalas: <strong>ansiedade</strong> (medo de ser deixado de lado) e <strong>evitação</strong> (desconforto em se abrir e
        depender). São 9 frases para cada relação. Pode pular as que não se aplicam.
      </p>

      {!respondendo && ultimo && pontos.length > 0 && (
        <div className="painel resultado-eu">
          <p className="nota-lateral">Resultado de {dataCurta(ultimo.em)}.</p>
          <MapaApego pontos={pontos.map((p) => ({ nome: p.a.nome, ansiedade: p.ansiedade, evitacao: p.evitacao }))} />
          <ul className="lista-principios leitura-apego">
            {pontos.map((p) => (
              <li key={p.a.id}>
                <strong>{p.a.nome}</strong>
                <span>{leituraECR(p.ansiedade, p.evitacao)}</span>
                <span className="nota-lateral">
                  Ansiedade {p.ansiedade.toFixed(1).replace('.', ',')} · Evitação {p.evitacao.toFixed(1).replace('.', ',')} (de 1 a 7; o meio é 4)
                </span>
              </li>
            ))}
          </ul>
          <p className="nota-lateral">
            É normal o resultado mudar de uma relação para outra (Fraley e colegas, 2011). Isto mostra tendências, não um tipo fixo. Veja a aula{' '}
            <a href="#/relacoes/aprender/apego">Apego: Bowlby e Ainsworth</a>.
          </p>
          <button type="button" className="botao-secundario" onClick={() => setRespondendo(true)}>Responder de novo</button>
        </div>
      )}

      {!respondendo && !ultimo && (
        <div className="painel">
          <p>Responda pensando em como você se sente de verdade nessa relação, nos últimos tempos.</p>
          <button type="button" className="botao" onClick={() => setRespondendo(true)}>Começar o questionário</button>
        </div>
      )}

      {respondendo && (
        <div className="painel questionario">
          <div className="filtros" role="group" aria-label="Relação">
            {ALVOS.map((a) => (
              <button key={a.id} type="button" className={`filtro${alvo === a.id ? ' ativo' : ''}`} aria-pressed={alvo === a.id} onClick={() => setAlvo(a.id)}>
                {a.nome}{completo(a.id) ? ' ✓' : ''}
              </button>
            ))}
          </div>
          <p className="nota-lateral">{ALVOS.find((a) => a.id === alvo)!.ajuda}</p>
          <p className="legenda-escala">
            <span><strong>1</strong> Discordo totalmente</span>
            <span><strong>4</strong> Nem concordo nem discordo</span>
            <span><strong>7</strong> Concordo totalmente</span>
          </p>
          {ITENS_ECR.map((t, i) => (
            <Opcoes
              key={`${alvo}-${i}`}
              nome={`ecr-${alvo}-${i}`}
              n={7}
              valor={resp[alvo][i]}
              rotulos={ESCALA_ECR}
              legenda={`${i + 1}. ${t}`}
              mudar={(v) => setResp((r) => ({ ...r, [alvo]: r[alvo].map((x, k) => (k === i ? v : x)) }))}
            />
          ))}
          {ALVOS.findIndex((a) => a.id === alvo) < ALVOS.length - 1 && (
            <p className="acoes">
              <button
                type="button"
                className="botao-secundario"
                onClick={() => {
                  setAlvo(ALVOS[ALVOS.findIndex((a) => a.id === alvo) + 1].id);
                  document.getElementById('t-apego')?.scrollIntoView();
                }}
              >
                Próxima relação ›
              </button>
            </p>
          )}
          <div className="fixas-q">
            <button type="button" className="botao" disabled={!algumCompleto} onClick={salvar}>Ver meu resultado</button>
            <span className="nota-lateral" role="status">
              {ALVOS.filter((a) => completo(a.id)).length} de {ALVOS.length} relações
            </span>
          </div>
          <button type="button" className="link-botao" onClick={() => setRespondendo(false)}>Cancelar sem salvar</button>
        </div>
      )}
    </section>
  );
}

/** Plano com ansiedade (vertical) e evitação (horizontal), um ponto por relação. */
function MapaApego({ pontos }: { pontos: { nome: string; ansiedade: number; evitacao: number }[] }) {
  const L = 260;
  const M = 34;
  const x = (v: number) => M + ((v - 1) / 6) * L;
  const y = (v: number) => M + L - ((v - 1) / 6) * L;
  return (
    <svg viewBox={`0 0 ${L + M * 2} ${L + M * 2}`} className="mapa-apego" role="img"
      aria-label={pontos.map((p) => `${p.nome}: ansiedade ${p.ansiedade.toFixed(1)}, evitação ${p.evitacao.toFixed(1)}`).join('; ')}>
      <rect x={M} y={M} width={L} height={L} className="mapa-fundo" />
      <line x1={x(4)} y1={M} x2={x(4)} y2={M + L} className="mapa-meio" />
      <line x1={M} y1={y(4)} x2={M + L} y2={y(4)} className="mapa-meio" />
      <text x={M + 6} y={M + L - 8} className="mapa-canto">mais seguro</text>
      <text x={M + L / 2} y={M + L + 24} textAnchor="middle" className="mapa-eixo">evitação →</text>
      <text x={12} y={M + L / 2} textAnchor="middle" className="mapa-eixo" transform={`rotate(-90 12 ${M + L / 2})`}>ansiedade →</text>
      {pontos.map((p) => (
        <g key={p.nome}>
          <circle cx={x(p.evitacao)} cy={y(p.ansiedade)} r={7} className="mapa-ponto" />
          <text x={x(p.evitacao) + 10} y={y(p.ansiedade) + 4} className="mapa-rotulo">{p.nome === 'Melhor amigo ou amiga' ? 'Amigo' : p.nome}</text>
        </g>
      ))}
    </svg>
  );
}
