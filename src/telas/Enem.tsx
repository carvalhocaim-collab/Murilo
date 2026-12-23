import { enemVencidas } from '../dados/esquecendo';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AREAS_ENEM, DISCIPLINAS_ENEM, areaDoTemaEnem, aulaPorId, marcos, paisPorId, pessoaPorId, questaoEnemPorId, questoesDaAreaEnem, questoesEnem, temaEnemPorId, temasEnem,
  type AreaEnem, type QuestaoEnem, type TemaEnem,
} from '../conteudo';
import { carregarRespostasEnem, mudarMotivoEnem, salvarRespostaEnem, type MotivoErro, type RespostaEnem } from '../dados/db';
import { areaDaHabilidade, habilidadePorId } from '../dados/capacidades';
import './matematica.css';
import { NaoEncontrado } from './Modulo';

const oficiais = questoesEnem.filter((q) => q.oficial);

const LETRAS = ['A', 'B', 'C', 'D', 'E'];
/** Ritmo de referência: o 1º dia tem 90 questões e a redação em 5h30, então cerca de 3 minutos por questão. */
const SEGUNDOS_POR_QUESTAO = 180;

export const MOTIVOS: { id: MotivoErro; rotulo: string; dica: string }[] = [
  { id: 'conteudo', rotulo: 'Não sabia o conteúdo', dica: 'Volte ao tema e às ligações no app, depois refaça.' },
  { id: 'leitura', rotulo: 'Li rápido demais', dica: 'Sublinhe no caderno o que o enunciado pede (ex.: EXCETO, contraria).' },
  { id: 'interpretacao', rotulo: 'Entendi errado o texto', dica: 'Resuma o texto-base numa frase antes de ler as alternativas.' },
  { id: 'tempo', rotulo: 'Faltou tempo', dica: 'Treine com o cronômetro e pule as questões longas para o fim.' },
  { id: 'chute', rotulo: 'Chutei', dica: 'Elimine as alternativas absurdas antes de chutar: a TRI premia coerência.' },
];

function useRespostas() {
  const [respostas, setRespostas] = useState<RespostaEnem[] | null>(null);
  const recarregar = () => carregarRespostasEnem().then(setRespostas);
  useEffect(() => { recarregar(); }, []);
  return { respostas, recarregar };
}

/** A última resposta de cada questão. */
function ultimas(respostas: RespostaEnem[]) {
  const m = new Map<string, RespostaEnem>();
  for (const r of [...respostas].sort((a, b) => a.em.getTime() - b.em.getTime())) m.set(r.questao, r);
  return m;
}

/** Já respondeu hoje alguma questão de matemática do ENEM? (o Início usa quando os degraus estão firmes) */
export function useFezMatematicaEnemHoje() {
  const { respostas } = useRespostas();
  const hoje = new Date().toDateString();
  return !!respostas?.some((r) => {
    const q = questaoEnemPorId.get(r.questao);
    return q && r.em.toDateString() === hoje && areaDoTemaEnem(q.tema) === 'matematica';
  });
}

function tempo(seg: number) {
  const m = Math.floor(seg / 60);
  const s = Math.round(seg % 60);
  return `${m}min${String(s).padStart(2, '0')}s`;
}

export function Enem() {
  const { respostas } = useRespostas();
  const ult = respostas ? ultimas(respostas) : new Map<string, RespostaEnem>();
  const feitas = ult.size;
  const certas = [...ult.values()].filter((r) => r.certa).length;
  const erros = feitas - certas;

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">ENEM</span>
        <h1>Estudar para a prova</h1>
      </header>

      <section className="painel" aria-labelledby="t-treino">
        <h2 id="t-treino" className="sobretitulo">Seu treino</h2>
        {feitas === 0 ? (
          <p>Comece com um simulado curto, de 5 questões.</p>
        ) : (
          <p className="placar-enem">
            <span><strong>{feitas}</strong> de {questoesEnem.length} questões feitas</span>
            <span><strong>{Math.round((certas / feitas) * 100)}%</strong> de acerto</span>
            <span><strong>{erros}</strong> no caderno de erros</span>
          </p>
        )}
        <div className="acoes">
          <a className="botao" href="#/enem/simulado">Simulado das quatro áreas</a>
          <a className="botao-secundario" href="#/enem/erros">Caderno de erros{erros ? ` (${erros})` : ''}</a>
        </div>
      </section>

      <section aria-labelledby="t-areas" className="disciplina-enem">
        <h2 id="t-areas" className="titulo-secao">Escolha uma área</h2>
        <ul className="grade-temas grade-areas-enem">
          {AREAS_ENEM.map((a) => {
            const qs = questoesDaAreaEnem(a.id);
            const rs = qs.flatMap((q) => ult.get(q.id) ?? []);
            return (
              <li key={a.id}>
                <a href={`#/enem/area/${a.id}`} className="cartao-tema">
                  <strong>{a.nome}</strong>
                  <span className="peso">{a.resumo}</span>
                  <span className="nota-lateral">
                    {qs.length} questões no app{rs.length ? ` · ${rs.length} feitas, ${rs.filter((x) => x.certa).length} certas` : ''}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <a className="painel painel-faixa destaque-coruja redacao-card" href="#/enem/redacao">
        <span className="sobretitulo">Redação · até 1.000 pontos</span>
        <strong className="titulo-modulo pequeno">Treino de redação com a Coruja</strong>
        <span>8 temas no formato do ENEM. Escreva, e a Coruja corrige nas 5 competências e mostra o que fazer para subir a nota.</span>
      </a>

      <details className="painel mais-info">
        <summary>Como é a prova</summary>
        <ul className="lista">
          <li>São 180 questões e uma redação, em dois dias. No 1º: Linguagens, Humanas e redação, em 5h30. No 2º: Natureza e Matemática, em 5 horas. Dá cerca de 3 minutos por questão.</li>
          <li>Quase toda questão traz um texto, uma figura ou um gráfico. O ENEM cobra mais interpretar e relacionar do que decorar.</li>
          <li>A nota usa a TRI: errar questões fáceis e acertar difíceis parece chute e vale menos. Garanta primeiro as fáceis.</li>
        </ul>
      </details>

      <AvisoOrigem />
    </div>
  );
}

function AvisoOrigem() {
  return (
    <p className="aviso-pequeno">
      {oficiais.length > 0 && <>{oficiais.length} questões saíram das provas oficiais do Inep, com o ano e o número de cada uma. </>}
      As outras imitam o estilo do ENEM e foram escritas pelo Claude; cada questão diz de onde veio. As explicações são do Claude.
    </p>
  );
}

/** #/enem/area/<id>: os temas de uma das quatro áreas. */
export function AreaEnemTela({ id }: { id?: string }) {
  const { respostas } = useRespostas();
  const area = AREAS_ENEM.find((a) => a.id === id);
  if (!area) return <NaoEncontrado />;
  const ult = respostas ? ultimas(respostas) : new Map<string, RespostaEnem>();
  return (
    <div className="pagina">
      <a href="#/enem" className="voltar">‹ ENEM</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">ENEM</span>
        <h1>{area.nome}</h1>
        <p className="subtitulo">{area.resumo}. Estude um tema e responda as questões dele, ou misture tudo num simulado.</p>
      </header>
      <div className="acoes">
        <a className="botao" href={`#/enem/simulado/area/${area.id}`}>Simulado de {area.nome}</a>
        {area.id === 'matematica' && <a className="botao-secundario" href="#/materia/matematica">Aulas de matemática</a>}
      </div>
      {DISCIPLINAS_ENEM.filter((d) => d.area === area.id).map((d, _, todas) => (
        <section key={d.id} aria-labelledby={`d-${d.id}`} className="disciplina-enem">
          <h2 id={`d-${d.id}`} className="titulo-secao">{todas.length > 1 ? d.nome : 'Temas'}</h2>
          <ul className="grade-temas">
            {temasEnem.filter((t) => t.disciplina === d.id).map((t) => {
              const qs = questoesEnem.filter((q) => q.tema === t.id);
              const feitasT = qs.filter((q) => ult.has(q.id)).length;
              return (
                <li key={t.id}>
                  <a href={`#/enem/tema/${t.id}`} className="cartao-tema">
                    <strong>{t.titulo}</strong>
                    {t.peso && <span className="peso">{t.peso}</span>}
                    <span className="nota-lateral">{qs.length} {qs.length === 1 ? 'questão' : 'questões'}{feitasT ? ` · ${feitasT} feitas` : ''}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <AvisoOrigem />
      {area.id === 'humanas' && (
        <p className="aviso-pequeno">
          A frequência dos temas vem de levantamentos da plataforma SAS Educação sobre as provas de 2009 a 2024, divulgados pela imprensa.
        </p>
      )}
    </div>
  );
}

function Ligacoes({ t }: { t: TemaEnem }) {
  const ms = marcos.filter((m) => t.ligacoes.marcos.includes(m.id));
  const caps = (t.ligacoes.capacidades ?? []).flatMap((id) => habilidadePorId.get(id) ?? []);
  const temAlgo = caps.length + ms.length + t.ligacoes.pessoas.length + t.ligacoes.paises.length + t.ligacoes.aulas.length > 0;
  if (!temAlgo) return null;
  return (
    <section className="painel" aria-labelledby="t-ligacoes">
      <h2 id="t-ligacoes" className="titulo-secao">Para entender a fundo, estude no app</h2>
      <p className="nota-lateral">Primeiro o estudo amplo, depois as questões. Cada item abre a parte do app sobre ele.</p>
      {caps.length > 0 && (
        <>
          <h3 className="titulo-pequeno">Aulas de matemática</h3>
          <p className="ligacoes">{caps.map((h) => <a key={h.id} className="etiqueta etiqueta-aula" href={`#/capacidades/${areaDaHabilidade(h.id).id}/${h.id}/aula`}>{h.nome}</a>)}</p>
        </>
      )}
      {ms.length > 0 && (
        <>
          <h3 className="titulo-pequeno">Momentos</h3>
          <p className="ligacoes">{ms.map((m) => <a key={m.id} className="etiqueta etiqueta-area" href={`#/marcos/m/${m.id}`}>{m.data} · {m.titulo}</a>)}</p>
        </>
      )}
      {t.ligacoes.pessoas.length > 0 && (
        <>
          <h3 className="titulo-pequeno">Pessoas</h3>
          <p className="ligacoes">{t.ligacoes.pessoas.map((id) => <a key={id} className="etiqueta etiqueta-pessoa" href={`#/personagem/${id}`}>{pessoaPorId.get(id)?.nome}</a>)}</p>
        </>
      )}
      {t.ligacoes.aulas.length > 0 && (
        <>
          <h3 className="titulo-pequeno">Aulas</h3>
          <p className="ligacoes">{t.ligacoes.aulas.map((id) => <a key={id} className="etiqueta etiqueta-aula" href={`#/aula/${id}`}>{aulaPorId.get(id)?.nome}</a>)}</p>
        </>
      )}
      {t.ligacoes.paises.length > 0 && (
        <>
          <h3 className="titulo-pequeno">Países</h3>
          <p className="ligacoes">{t.ligacoes.paises.map((id) => <a key={id} className="etiqueta etiqueta-pais" href={`#/pais/${id}`}>{paisPorId.get(id)?.nome}</a>)}</p>
        </>
      )}
    </section>
  );
}

/** Exemplo resolvido: um passo por vez, para tentar antes de ver. */
function ExemploResolvido({ exemplo }: { exemplo: NonNullable<TemaEnem['exemplo']> }) {
  const [vistos, setVistos] = useState(0);
  const { problema, passos, resposta } = exemplo;
  const acabou = vistos >= passos.length;
  return (
    <section className="painel exemplo-enem" aria-labelledby="t-exemplo">
      <h2 id="t-exemplo" className="titulo-secao">Exemplo resolvido</h2>
      <p className="texto-leitura">{problema}</p>
      <ol className="mat-passos" aria-live="polite">
        {passos.slice(0, vistos).map((p, i) => <li key={i}><strong>{p.faz}</strong><span>{p.porque}</span></li>)}
      </ol>
      {acabou
        ? <p className="resposta-exemplo"><strong>Resposta:</strong> {resposta}</p>
        : (
          <>
            <p className="nota-lateral">{vistos ? 'Tente adivinhar o próximo passo antes de tocar.' : 'Tente resolver no papel antes de ver o primeiro passo.'}</p>
            <button type="button" className="botao-secundario" onClick={() => setVistos(vistos + 1)}>{vistos ? 'Próximo passo' : 'Ver o primeiro passo'} ({vistos + 1} de {passos.length})</button>
          </>
        )}
    </section>
  );
}

export function TemaEnemTela({ id }: { id?: string }) {
  const t = id ? temaEnemPorId.get(id) : undefined;
  if (!t) return <NaoEncontrado />;
  const qs = questoesEnem.filter((q) => q.tema === t.id);
  const disc = DISCIPLINAS_ENEM.find((d) => d.id === t.disciplina)!;
  return (
    <div className="pagina estreita">
      <a href={`#/enem/area/${disc.area}`} className="voltar">‹ {AREAS_ENEM.find((a) => a.id === disc.area)!.nome}</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">ENEM · {disc.nome}</span>
        <h1>{t.titulo}</h1>
        {t.peso && <p className="peso">{t.peso}</p>}
        {t.competencia && <p className="nota-lateral">Competência da matriz do ENEM: {t.competencia}</p>}
      </header>
      <PerguntarCoruja tipo="tema" id={t.id} texto="Estudar este tema com a Coruja" />
      <section className="painel painel-faixa" aria-labelledby="t-como">
        <h2 id="t-como" className="titulo-secao">Como costuma cair</h2>
        <p className="texto-leitura">{t.comoCai}</p>
      </section>
      <section aria-labelledby="t-saber">
        <h2 id="t-saber" className="titulo-secao">O essencial para a prova</h2>
        <ul className="lista texto-leitura">{t.saber.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>
      <section className="painel aviso-armadilha" aria-labelledby="t-armadilhas">
        <h2 id="t-armadilhas" className="titulo-secao">Armadilhas comuns</h2>
        <ul className="lista">{t.armadilhas.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>
      {t.exemplo && <ExemploResolvido key={t.id} exemplo={t.exemplo} />}
      <Ligacoes t={t} />
      <section className="painel painel-escuro" aria-labelledby="t-treinar">
        <h2 id="t-treinar" className="sobretitulo">Treinar este tema</h2>
        <p>{qs.length} {qs.length === 1 ? 'questão' : 'questões'}{qs.some((q) => q.oficial) ? `, ${qs.filter((q) => q.oficial).length} de provas oficiais` : ' no estilo do ENEM'}, com explicação de cada resposta.</p>
        <a className="botao" href={`#/enem/simulado/${t.id}`}>Responder as questões deste tema</a>
      </section>
    </div>
  );
}

function embaralhar<T>(lista: T[]) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Feita = { questao: QuestaoEnem; escolha: number; certa: boolean; segundos: number; idResposta?: number };

/** Sorteia as questões do simulado, com a mesma quantidade de cada área quando ele é geral. */
function sortear(base: QuestaoEnem[], quantas: number, geral: boolean) {
  if (!geral) return embaralhar(base).slice(0, quantas);
  const filas = embaralhar(AREAS_ENEM.map((a) => embaralhar(base.filter((q) => areaDoTemaEnem(q.tema) === a.id))));
  const out: QuestaoEnem[] = [];
  while (out.length < quantas && filas.some((f) => f.length)) for (const f of filas) if (f.length && out.length < quantas) out.push(f.pop()!);
  return out;
}
/** No simulado entram só questões oficiais, se houver. */
const soOficiais = (qs: QuestaoEnem[]) => (qs.some((q) => q.oficial) ? qs.filter((q) => q.oficial) : qs);

/** Simulado: de um tema, de uma área, dos erros ou das quatro áreas. */
export function Simulado({ tema, area, deErros }: { tema?: string; area?: string; deErros?: boolean }) {
  const { respostas } = useRespostas();
  const [lista, setLista] = useState<QuestaoEnem[] | null>(null);
  const [quantas, setQuantas] = useState(5);
  const [cronometro, setCronometro] = useState(true);
  const [prova, setProva] = useState(false);

  const base = useMemo(() => {
    if (tema) return questoesEnem.filter((q) => q.tema === tema);
    if (deErros && respostas) {
      // Só as que voltam hoje: 1 dia depois do erro e, a cada acerto seguido, em 3, 7, 21 e 60 dias.
      return enemVencidas(respostas, new Date()).map((r) => questaoEnemPorId.get(r.questao)!).filter(Boolean);
    }
    return soOficiais(area ? questoesDaAreaEnem(area as AreaEnem) : questoesEnem);
  }, [tema, area, deErros, respostas]);

  const dadosArea = AREAS_ENEM.find((a) => a.id === area);
  if ((tema && !temaEnemPorId.get(tema)) || (area && !dadosArea)) return <NaoEncontrado />;
  if (deErros && !respostas) return <div className="carregando" role="status">Abrindo o caderno de erros…</div>;

  const titulo = tema ? temaEnemPorId.get(tema)!.titulo : deErros ? 'Refazer os erros' : dadosArea ? `Simulado de ${dadosArea.nome}` : 'Simulado das quatro áreas';

  if (!lista) {
    const direto = !!tema || !!deErros;
    return (
      <div className="pagina estreita">
        <a href={tema ? `#/enem/tema/${tema}` : area ? `#/enem/area/${area}` : '#/enem'} className="voltar">‹ {tema ? 'Tema' : dadosArea?.nome ?? 'ENEM'}</a>
        <header className="cabeca-pagina">
          <span className="sobretitulo">ENEM · Treino</span>
          <h1>{titulo}</h1>
        </header>
        {base.length === 0 ? (
          <p>
            {deErros
              ? 'Nenhuma questão para refazer hoje. As que você errou voltam 1 dia depois do erro e, a cada acerto seguido, em 3, 7, 21 e 60 dias.'
              : 'Nenhuma questão aqui.'}
          </p>
        ) : (
          <section className="painel">
            {!direto && (
              <fieldset className="opcoes">
                <legend>Quantas questões?</legend>
                {[5, 10, 20, base.length].filter((n, i, a) => n <= base.length && a.indexOf(n) === i).map((n) => (
                  <label key={n}>
                    <input type="radio" name="quantas" checked={quantas === n} onChange={() => setQuantas(n)} />
                    {n === base.length ? `Todas (${n})` : n}
                  </label>
                ))}
              </fieldset>
            )}
            {direto && <p>{base.length} {base.length === 1 ? 'questão' : 'questões'}.</p>}
            <label className="linha-check">
              <input type="checkbox" checked={cronometro || prova} disabled={prova} onChange={(e) => setCronometro(e.target.checked)} />
              Mostrar cronômetro (meta: 3 minutos por questão)
            </label>
            <label className="linha-check">
              <input type="checkbox" checked={prova} onChange={(e) => setProva(e.target.checked)} />
              <span>
                <strong>Condição de prova</strong>: tempo limite de 3 minutos por questão no total, sem ver a correção até o fim,
                sem voltar e sem consultar. Treinar como vai ser no dia ajuda o que você sabe a aparecer na hora da prova.
              </span>
            </label>
            {prova && (
              <p className="nota-lateral">
                Antes de começar: celular no silencioso, caderno e caneta ao lado, nada aberto além do app. No fim você vê a
                correção de todas e marca por que errou cada uma.
              </p>
            )}
            <p className="nota-lateral">Dica: tenha o caderno ao lado. Anote em uma linha o que o texto-base diz antes de ler as alternativas.</p>
            <button className="botao" type="button" onClick={() => setLista(sortear(base, direto ? base.length : quantas, !direto && !area))}>
              Começar
            </button>
          </section>
        )}
      </div>
    );
  }
  return <Rodada lista={lista} titulo={prova ? `${titulo} · condição de prova` : titulo} cronometro={cronometro || prova} prova={prova} />;
}

function Rodada({ lista, titulo, cronometro, prova = false }: { lista: QuestaoEnem[]; titulo: string; cronometro: boolean; prova?: boolean }) {
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [conferida, setConferida] = useState(false);
  const [feitas, setFeitas] = useState<Feita[]>([]);
  const [agora, setAgora] = useState(Date.now());
  const inicioQuestao = useRef(Date.now());
  const inicioTotal = useRef(Date.now());
  const fimTotal = useRef<number | null>(null);
  const topo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cronometro) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [cronometro]);

  const limite = lista.length * SEGUNDOS_POR_QUESTAO;
  const seg = (agora - inicioQuestao.current) / 1000;
  const segTotal = (agora - inicioTotal.current) / 1000;
  const esgotou = prova && segTotal >= limite;

  if (i >= lista.length || esgotou) {
    // Fixa o tempo do fim, para o resultado não mudar enquanto o relógio continua.
    fimTotal.current ??= Math.min((Date.now() - inicioTotal.current) / 1000, prova ? limite : Infinity);
    return (
      <Resultado
        feitas={feitas}
        titulo={titulo}
        totalSeg={fimTotal.current}
        prova={prova}
        semResposta={lista.length - feitas.length}
      />
    );
  }

  const q = lista[i];

  async function conferir() {
    if (escolha === null) return;
    const segundos = Math.round((Date.now() - inicioQuestao.current) / 1000);
    const certa = escolha === q.correta;
    const idResposta = await salvarRespostaEnem({ questao: q.id, escolha, certa, segundos, em: new Date() });
    setFeitas((f) => [...f, { questao: q, escolha, certa, segundos, idResposta }]);
    // Na condição de prova a correção só aparece no fim.
    if (prova) proxima();
    else setConferida(true);
  }

  function proxima() {
    setI(i + 1);
    setEscolha(null);
    setConferida(false);
    inicioQuestao.current = Date.now();
    setAgora(Date.now());
    topo.current?.scrollIntoView();
  }

  return (
    <div className="pagina estreita" ref={topo}>
      <header className="cabeca-questao">
        <span className="sobretitulo">{titulo} · Questão {i + 1} de {lista.length}</span>
        {cronometro && (
          <span className={`cronometro${seg > SEGUNDOS_POR_QUESTAO ? ' passou' : ''}`} role="timer" aria-live="off">
            {prova ? `${tempo(Math.max(0, limite - segTotal))} restantes` : `${tempo(seg)} nesta · ${tempo(segTotal)} no total`}
          </span>
        )}
      </header>
      <article className="questao-enem">
        {(q.texto || q.imagem) && (
          <blockquote className="texto-base">
            {q.texto && q.texto.split('\n').map((p, k) => <p key={k} className={p.length < 70 || p.startsWith('•') ? 'linha-curta' : ''}>{p}</p>)}
            {q.imagem && <img className="figura-enem" src={`${import.meta.env.BASE_URL}${q.imagem.arquivo}`} alt={q.imagem.descricao} />}
            {q.fonte && <cite>{q.fonte}</cite>}
          </blockquote>
        )}
        <p className="enunciado">{q.enunciado}</p>
        <fieldset className="alternativas" disabled={conferida}>
          <legend className="sr-only">Alternativas</legend>
          {q.alternativas.map((a, k) => {
            const estado = conferida ? (k === q.correta ? ' certa' : k === escolha ? ' errada' : '') : '';
            return (
              <label key={k} className={`alternativa${escolha === k ? ' marcada' : ''}${estado}`}>
                <input type="radio" name={`q-${q.id}`} checked={escolha === k} onChange={() => setEscolha(k)} />
                <span className="letra">{LETRAS[k]}</span>
                <span>{a}</span>
              </label>
            );
          })}
        </fieldset>
        {!conferida ? (
          <button className="botao" type="button" disabled={escolha === null} onClick={conferir}>
            {prova ? (i + 1 < lista.length ? 'Confirmar e seguir' : 'Confirmar e terminar') : 'Confirmar resposta'}
          </button>
        ) : (
          <div className={`painel resultado-questao ${escolha === q.correta ? 'acertou' : 'errou'}`} role="status">
            <strong>{escolha === q.correta ? 'Você acertou.' : `Resposta certa: ${LETRAS[q.correta]}.`}</strong>
            <p className="texto-leitura explicacao-enem">{q.explicacao}</p>
            <PerguntarCoruja tipo="questao" id={q.id} texto="Não entendi: pedir à Coruja" />
            <a className="link-aula" href={`#/enem/tema/${q.tema}`}>Tema: {temaEnemPorId.get(q.tema)?.titulo}</a>
            <button className="botao" type="button" onClick={proxima}>{i + 1 < lista.length ? 'Próxima questão' : 'Ver resultado'}</button>
          </div>
        )}
      </article>
      <p className="aviso-pequeno"><Origem q={q} /></p>
    </div>
  );
}

function Origem({ q }: { q: QuestaoEnem }) {
  return q.oficial
    ? <>Questão {q.oficial.numero} do ENEM {q.oficial.ano}, caderno {q.oficial.caderno} (Inep).</>
    : <>Questão no estilo do ENEM, escrita pelo Claude para treino.</>;
}

function SeletorMotivo({ idResposta, inicial }: { idResposta?: number; inicial?: MotivoErro }) {
  const [motivo, setMotivo] = useState<MotivoErro | ''>(inicial ?? '');
  if (idResposta === undefined) return null;
  const dica = MOTIVOS.find((m) => m.id === motivo)?.dica;
  return (
    <div className="motivo-erro">
      <label className="rotulo" htmlFor={`motivo-${idResposta}`}>Por que você errou?</label>
      <select
        id={`motivo-${idResposta}`}
        value={motivo}
        onChange={async (e) => {
          const m = e.target.value as MotivoErro;
          setMotivo(m);
          await mudarMotivoEnem(idResposta, m);
        }}
      >
        <option value="" disabled>Escolha</option>
        {MOTIVOS.map((m) => <option key={m.id} value={m.id}>{m.rotulo}</option>)}
      </select>
      {dica && <p className="nota-lateral">{dica}</p>}
    </div>
  );
}

function Resultado({ feitas, titulo, totalSeg, prova = false, semResposta = 0 }: { feitas: Feita[]; titulo: string; totalSeg: number; prova?: boolean; semResposta?: number }) {
  const certas = feitas.filter((f) => f.certa).length;
  const media = feitas.length ? totalSeg / feitas.length : 0;
  const erradas = feitas.filter((f) => !f.certa);
  const lentas = feitas.filter((f) => f.segundos > SEGUNDOS_POR_QUESTAO);
  const variasAreas = new Set(feitas.map((f) => areaDoTemaEnem(f.questao.tema))).size > 1;
  const porDisciplina = (variasAreas ? AREAS_ENEM : DISCIPLINAS_ENEM).map((d) => {
    const fs = feitas.filter((f) => (variasAreas ? areaDoTemaEnem(f.questao.tema) : temaEnemPorId.get(f.questao.tema)?.disciplina) === d.id);
    return { ...d, total: fs.length, certas: fs.filter((f) => f.certa).length };
  }).filter((d) => d.total > 0);
  return (
    <div className="pagina estreita">
      <header className="cabeca-pagina">
        <span className="sobretitulo">{titulo} · Resultado</span>
        <h1>{certas} de {feitas.length} certas</h1>
        <p className="subtitulo">
          Tempo médio: {tempo(media)} por questão {media <= SEGUNDOS_POR_QUESTAO ? '(dentro da meta de 3 minutos).' : '(acima da meta de 3 minutos; treine o ritmo).'}
        </p>
        {semResposta > 0 && (
          <p className="aviso-pequeno">
            O tempo acabou com {semResposta} {semResposta === 1 ? 'questão sem resposta' : 'questões sem resposta'}. Na prova, deixe as
            longas para o fim e nunca deixe em branco: marque a mais coerente.
          </p>
        )}
      </header>
      {feitas.length > 0 && (porDisciplina.length > 1 || lentas.length > 0) && (
        <section className="painel painel-faixa" aria-labelledby="t-analise">
          <h2 id="t-analise" className="sobretitulo">Análise da rodada</h2>
          {porDisciplina.length > 1 && (
            <ul className="lista-simples">
              {porDisciplina.map((d) => (
                <li key={d.id}><strong>{d.nome}</strong>: {d.certas} de {d.total}</li>
              ))}
            </ul>
          )}
          {lentas.length > 0 && (
            <p>
              {lentas.length} {lentas.length === 1 ? 'questão passou' : 'questões passaram'} de 3 minutos
              {lentas.some((f) => !f.certa) && `, e ${lentas.filter((f) => !f.certa).length} delas você errou`}. Questão que trava
              custa tempo das outras: na prova, pule e volte.
            </p>
          )}
        </section>
      )}
      {erradas.length > 0 ? (
        <section aria-labelledby="t-erradas">
          <h2 id="t-erradas" className="titulo-secao">O que errou</h2>
          <p className="nota-lateral">Marcar o motivo ajuda a saber o que treinar. As questões erradas vão para o caderno de erros.</p>
          <ul className="lista-erros">
            {erradas.map((f) => (
              <li key={f.questao.id} className="painel">
                <p><strong>{f.questao.enunciado}</strong></p>
                <p>Você marcou {LETRAS[f.escolha]}; a certa é {LETRAS[f.questao.correta]}: {f.questao.alternativas[f.questao.correta]}</p>
                {prova && (
                  <details>
                    <summary>Ver explicação</summary>
                    <p className="texto-leitura explicacao-enem">{f.questao.explicacao}</p>
                  </details>
                )}
                <SeletorMotivo idResposta={f.idResposta} />
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="painel">Nenhum erro nesta rodada. Na próxima, tente um tema diferente.</p>
      )}
      <div className="acoes">
        <a className="botao" href="#/enem">Voltar ao ENEM</a>
        {erradas.length > 0 && <a className="botao-secundario" href="#/enem/erros">Abrir o caderno de erros</a>}
      </div>
    </div>
  );
}

export function CadernoErros() {
  const { respostas } = useRespostas();
  if (!respostas) return <div className="carregando" role="status">Abrindo o caderno de erros…</div>;
  const ult = ultimas(respostas);
  const erros = [...ult.values()].filter((r) => !r.certa).sort((a, b) => b.em.getTime() - a.em.getTime());
  const contagem = MOTIVOS.map((m) => ({ ...m, n: erros.filter((r) => r.motivo === m.id).length })).filter((m) => m.n > 0);
  return (
    <div className="pagina estreita">
      <a href="#/enem" className="voltar">‹ ENEM</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">ENEM</span>
        <h1>Caderno de erros</h1>
        <p className="subtitulo">
          Cada questão que você errou fica aqui até você acertá-la de novo. Refazer o que errou alguns dias depois é um dos jeitos mais eficazes de aprender.
        </p>
      </header>
      {erros.length === 0 ? (
        <p className="painel">Nenhum erro guardado. Faça um simulado para começar.</p>
      ) : (
        <>
          {contagem.length > 0 && (
            <section className="painel painel-faixa" aria-labelledby="t-padroes">
              <h2 id="t-padroes" className="sobretitulo">Seus padrões de erro</h2>
              <ul className="lista">{contagem.map((m) => <li key={m.id}><strong>{m.rotulo}</strong>: {m.n}. {m.dica}</li>)}</ul>
            </section>
          )}
          <a className="botao" href="#/enem/refazer">Refazer os que voltam hoje</a>
          <ul className="lista-erros">
            {erros.map((r) => {
              const q = questaoEnemPorId.get(r.questao);
              if (!q) return null;
              return (
                <li key={r.questao} className="painel">
                  <a className="sobretitulo" href={`#/enem/tema/${q.tema}`}>{temaEnemPorId.get(q.tema)?.titulo}</a>
                  <p><strong>{q.enunciado}</strong></p>
                  <p>Você marcou {LETRAS[r.escolha]}. Certa: {LETRAS[q.correta]}, {q.alternativas[q.correta]}</p>
                  <details>
                    <summary>Ver explicação</summary>
                    <p className="texto-leitura explicacao-enem">{q.explicacao}</p>
            <PerguntarCoruja tipo="questao" id={q.id} texto="Não entendi: pedir à Coruja" />
                  </details>
                  <SeletorMotivo idResposta={r.id} inicial={r.motivo} />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
