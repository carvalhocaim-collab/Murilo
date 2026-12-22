import { useEffect, useRef, useState } from 'react';
import { PalpitesComparados, PreTeste } from '../componentes/Aprender';
import { Coruja } from '../componentes/Templo';
import { aulaPorId, aulas, type Aula, type CartaoConteudo } from '../conteudo';
import {
  cartoesDeRevisao,
  COMO_VENCEU,
  degrauPara,
  extrairAvaliacao,
  instrucaoAvaliar,
  instrucaoExplicar,
  instrucaoPratica,
  instrucaoRevisao,
  paraRevisar,
  passoNovo,
  registrarAvaliacao,
  semEtiquetaParcial,
  sistemaGuiada,
  type Avaliacao,
  type RegistroGuiada,
  type ResultadoPasso,
} from '../dados/aulaGuiada';
import { explicarErro, iaDoClaude, lerChave, perguntarCoruja, salvarChave, type Mensagem } from '../dados/coruja';
import { useEstado } from '../dados/estado';
import { areaPorId } from '../conteudo/biblioteca';
import { ConfigurarCoruja, TextoCoruja } from './CorujaTela';
import { NaoEncontrado } from './Modulo';

type Etapa = 'inicio' | 'revisao' | 'preteste' | 'passo' | 'pratica' | 'fim';
/** O que a tela espera agora: a explicação da Coruja, a resposta do estudante ou um toque para seguir. */
type Espera = 'coruja' | 'resposta' | 'seguir';
type Balao = { de: 'coruja' | 'estudante' | 'app'; texto: string };

type Sessao = {
  etapa: Etapa;
  espera: Espera;
  revisaoIdx: number;
  revisao: Avaliacao[];
  passoIdx: number;
  passos: ResultadoPasso[];
  pratica: Avaliacao | null;
  baloes: Balao[];
  /** a conversa enviada à IA, com as instruções do app */
  api: Mensagem[];
};

const guardada = (id: string) => `rascunho.guiada.${id}`;

function sessaoNova(a: Aula): Sessao {
  return {
    etapa: 'inicio', espera: 'seguir', revisaoIdx: 0, revisao: [], passoIdx: 0,
    passos: a.guiada!.passos.map(passoNovo), pratica: null, baloes: [], api: [],
  };
}

function lerSessao(a: Aula): Sessao {
  try {
    const t = localStorage.getItem(guardada(a.id));
    const s = t ? (JSON.parse(t) as Sessao) : null;
    if (s && s.etapa !== 'fim' && s.passos?.length === a.guiada!.passos.length) {
      // Uma resposta que estava chegando quando o app fechou não volta: pede de novo.
      return s.espera === 'coruja' ? { ...s, espera: 'seguir' } : s;
    }
  } catch {
    /* segue com uma sessão nova */
  }
  return sessaoNova(a);
}

export function AulaGuiada({ id }: { id: string }) {
  const a = aulaPorId.get(id);
  if (!a?.guiada) return <NaoEncontrado />;
  return <Guiada aula={a} />;
}

function Guiada({ aula: a }: { aula: Aula }) {
  const { estados, versoes, escrever } = useEstado();
  const g = a.guiada!;
  const [chave, setChave] = useState(lerChave);
  const [noClaude, setNoClaude] = useState<boolean | undefined>(undefined);
  const [s, setS] = useState<Sessao>(() => lerSessao(a));
  const [texto, setTexto] = useState('');
  const [chegando, setChegando] = useState('');
  const [erro, setErro] = useState('');
  const [certeza, setCerteza] = useState<1 | 2 | 3 | null>(null);
  const [salvo, setSalvo] = useState(false);
  const parar = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement>(null);
  const [revisar] = useState<CartaoConteudo[]>(() => cartoesDeRevisao(a, aulas, estados));
  const jaChutou = versoes(`aula:${a.id}`, 'abertura', 1).length > 0;

  useEffect(() => {
    let vivo = true;
    const t = setTimeout(() => iaDoClaude().then((ia) => vivo && setNoClaude(!!ia)), (globalThis as { claude?: unknown }).claude ? 0 : 1200);
    return () => {
      vivo = false;
      clearTimeout(t);
      parar.current?.abort();
    };
  }, []);
  useEffect(() => {
    try {
      if (s.etapa === 'inicio' || s.etapa === 'fim') localStorage.removeItem(guardada(a.id));
      else localStorage.setItem(guardada(a.id), JSON.stringify(s));
    } catch {
      /* sem espaço: segue sem guardar */
    }
  }, [a.id, s]);
  useEffect(() => {
    fim.current?.scrollIntoView?.({ block: 'end' });
  }, [s.baloes.length, chegando]);

  /** Manda uma instrução à Coruja e devolve o texto limpo e a avaliação. */
  async function chamar(base: Sessao, instrucao: string, falaDoEstudante?: string) {
    const api: Mensagem[] = [...base.api, { papel: 'estudante', texto: instrucao }];
    const baloes: Balao[] = falaDoEstudante ? [...base.baloes, { de: 'estudante', texto: falaDoEstudante }] : base.baloes;
    setS({ ...base, api, baloes, espera: 'coruja' });
    setErro('');
    setChegando('');
    parar.current = new AbortController();
    try {
      const bruto = await perguntarCoruja({
        chave, contexto: null, historico: api, sistema: sistemaGuiada(a),
        aoEscrever: (t) => setChegando(semEtiquetaParcial(t)), sinal: parar.current.signal,
      });
      const { texto: limpo, avaliacao } = extrairAvaliacao(bruto);
      return { api: [...api, { papel: 'coruja' as const, texto: bruto }], baloes: [...baloes, { de: 'coruja' as const, texto: limpo }], avaliacao };
    } catch (e) {
      setErro(explicarErro(e));
      setS(base);
      if (falaDoEstudante) setTexto(falaDoEstudante);
      return null;
    } finally {
      setChegando('');
    }
  }

  async function explicarPasso(base: Sessao, i: number) {
    const comAviso: Sessao = {
      ...base, etapa: 'passo', passoIdx: i,
      baloes: [...base.baloes, { de: 'app', texto: `Passo ${i + 1} de ${g.passos.length} · ${g.passos[i].conceito}` }],
    };
    const r = await chamar(comAviso, instrucaoExplicar(a, i));
    if (r) setS({ ...comAviso, api: r.api, baloes: r.baloes, espera: 'resposta' });
  }

  function irParaPratica(base: Sessao) {
    setS({
      ...base, etapa: 'pratica', espera: 'resposta',
      baloes: [...base.baloes, { de: 'app', texto: `Prática sem ajuda\n${g.pratica.pergunta}` }],
    });
  }

  function mostrarRevisao(base: Sessao, i: number) {
    setS({
      ...base, etapa: 'revisao', revisaoIdx: i, espera: 'resposta',
      baloes: [...base.baloes, { de: 'app', texto: `Revisão ${i + 1} de ${revisar.length}\n${revisar[i].frente}` }],
    });
  }

  function depoisDaRevisao(base: Sessao) {
    if (jaChutou) explicarPasso(base, 0);
    else setS({ ...base, etapa: 'preteste', espera: 'seguir' });
  }

  function comecar() {
    const base = sessaoNova(a);
    if (revisar.length) mostrarRevisao(base, 0);
    else depoisDaRevisao(base);
  }

  async function responder(resposta: string) {
    const t = resposta.trim();
    if (!t || s.espera !== 'resposta') return;
    setTexto('');
    if (s.etapa === 'revisao') {
      const r = await chamar(s, instrucaoRevisao(revisar[s.revisaoIdx], t), t);
      if (r) setS({ ...s, api: r.api, baloes: r.baloes, revisao: [...s.revisao, r.avaliacao ?? 'parcial'], espera: 'seguir' });
    } else if (s.etapa === 'passo') {
      const atual = s.passos[s.passoIdx];
      const r = await chamar(s, instrucaoAvaliar(a, s.passoIdx, atual.falhas, t), t);
      if (!r) return;
      const novo = registrarAvaliacao(atual, r.avaliacao ?? 'parcial');
      setS({
        ...s, api: r.api, baloes: r.baloes,
        passos: s.passos.map((p, i) => (i === s.passoIdx ? novo : p)),
        espera: novo.concluido ? 'seguir' : 'resposta',
      });
    } else if (s.etapa === 'pratica') {
      const r = await chamar(s, instrucaoPratica(a, t), t);
      if (r) setS({ ...s, api: r.api, baloes: r.baloes, pratica: r.avaliacao ?? 'parcial', espera: 'seguir' });
    }
  }

  /** O botão de seguir, conforme a etapa. Também retoma quando uma resposta foi interrompida. */
  function seguir() {
    if (s.etapa === 'revisao') {
      if (s.revisao.length <= s.revisaoIdx) return mostrarRevisao({ ...s, baloes: s.baloes.slice(0, -1) }, s.revisaoIdx);
      if (s.revisaoIdx + 1 < revisar.length) return mostrarRevisao(s, s.revisaoIdx + 1);
      return depoisDaRevisao(s);
    }
    if (s.etapa === 'passo') {
      const atual = s.passos[s.passoIdx];
      const explicou = s.api.length > 0 && s.api[s.api.length - 1].papel === 'coruja';
      if (!atual.concluido) {
        // Voltou de uma interrupção: se a explicação não chegou, pede de novo.
        if (!explicou) return explicarPasso({ ...s, baloes: s.baloes.slice(0, -1) }, s.passoIdx);
        return setS({ ...s, espera: 'resposta' });
      }
      if (s.passoIdx + 1 < g.passos.length) return explicarPasso(s, s.passoIdx + 1);
      return irParaPratica(s);
    }
    if (s.etapa === 'pratica') {
      if (!s.pratica) return setS({ ...s, espera: 'resposta' });
      return setS({ ...s, etapa: 'fim', espera: 'seguir' });
    }
  }

  async function guardar(c: 1 | 2 | 3) {
    setCerteza(c);
    const registro: RegistroGuiada = { passos: s.passos, revisao: s.revisao, pratica: s.pratica, certeza: c };
    await escrever(`aula:${a.id}`, 'guiada', 0, JSON.stringify(registro));
    setSalvo(true);
  }

  if (!chave && noClaude === undefined) return <div className="carregando" role="status">Chamando a Coruja…</div>;
  if (!chave && !noClaude) return <ConfigurarCoruja aoSalvar={(c) => { salvarChave(c); setChave(lerChave()); }} />;

  const ocupada = s.espera === 'coruja';
  const feitos = s.passos.filter((p) => p.concluido).length;
  const rotuloSeguir =
    s.etapa === 'revisao'
      ? s.revisao.length <= s.revisaoIdx ? 'Mostrar a pergunta de novo' : s.revisaoIdx + 1 < revisar.length ? 'Próxima revisão' : 'Começar a aula'
      : s.etapa === 'passo'
        ? !s.passos[s.passoIdx].concluido ? 'Continuar' : s.passoIdx + 1 < g.passos.length ? 'Próximo passo' : 'Ir para a prática'
        : s.pratica ? 'Ver o resumo' : 'Continuar';

  return (
    <div className="pagina estreita coruja guiada">
      <a href={`#/aula/${a.id}`} className="voltar">‹ Aula: {a.nome}</a>
      <header className="cabeca-pagina coruja-cabeca">
        <Coruja tamanho={54} />
        <div>
          <span className="sobretitulo">Aula guiada · {areaPorId.get(a.area)?.nome ?? a.area}</span>
          <h1>{a.nome}</h1>
          <p className="subtitulo">{a.pergunta}</p>
        </div>
      </header>

      {s.etapa !== 'inicio' && (
        <ol className="guiada-trilha" aria-label="Andamento da aula">
          {revisar.length > 0 && <li className={s.etapa === 'revisao' ? 'atual' : 'feito'}>Revisão</li>}
          <li className={s.etapa === 'preteste' ? 'atual' : s.etapa === 'revisao' ? '' : 'feito'}>Chute</li>
          {g.passos.map((p, i) => (
            <li key={p.conceito} className={s.passos[i].concluido ? 'feito' : s.etapa === 'passo' && s.passoIdx === i ? 'atual' : ''} title={p.conceito}>
              {i + 1}
            </li>
          ))}
          <li className={s.etapa === 'pratica' ? 'atual' : s.etapa === 'fim' ? 'feito' : ''}>Prática</li>
          <li className={s.etapa === 'fim' ? 'atual' : ''}>Fim</li>
        </ol>
      )}

      {s.etapa === 'inicio' && (
        <section className="painel painel-faixa">
          <span className="sobretitulo">Como funciona · 20 a 30 minutos</span>
          <ol className="guiada-roteiro">
            {revisar.length > 0 && <li><strong>Revisão:</strong> {revisar.length === 1 ? 'uma pergunta' : 'duas perguntas'} de aulas anteriores.</li>}
            {!jaChutou && <li><strong>Chute:</strong> 3 perguntas para tentar antes de aprender.</li>}
            <li><strong>{g.passos.length} passos curtos:</strong> a Coruja explica um conceito e pergunta. Você só avança quando acertar o essencial.</li>
            <li><strong>Ajuda em degraus:</strong> se faltar algo, ela primeiro pede mais, depois dá uma dica, depois a palavra-chave e só no fim a resposta.</li>
            <li><strong>Prática sem ajuda</strong> e um resumo do que você já domina e do que volta na revisão.</li>
          </ol>
          <p className="nota-lateral">Tente responder com suas palavras, mesmo sem certeza. Errar e completar com ajuda faz parte do método. Você pode sair e continuar depois de onde parou.</p>
          <button type="button" className="botao" onClick={comecar}>Começar a aula</button>
        </section>
      )}

      {s.etapa !== 'inicio' && (
        <div className="coruja-conversa" aria-live="polite">
          {s.baloes.map((b, i) =>
            b.de === 'app' ? (
              <div key={i} className="balao-app">
                {b.texto.split('\n').map((l, j) => (j === 0 ? <span key={j} className="sobretitulo">{l}</span> : <p key={j}>{l}</p>))}
              </div>
            ) : (
              <div key={i} className={`balao balao-${b.de}`}>
                {b.de === 'coruja' ? <TextoCoruja texto={b.texto} /> : <p>{b.texto}</p>}
              </div>
            ),
          )}
          {ocupada && (
            <div className="balao balao-coruja">
              {chegando ? <TextoCoruja texto={chegando} /> : <p className="coruja-pensando">A Coruja está pensando…</p>}
            </div>
          )}
          <div ref={fim} />
        </div>
      )}

      {erro && <p className="erro-coruja" role="alert">{erro}</p>}

      {s.etapa === 'preteste' && <PreTeste aula={a} aoTerminar={() => explicarPasso(s, 0)} />}

      {s.espera === 'resposta' && (s.etapa === 'revisao' || s.etapa === 'passo' || s.etapa === 'pratica') && (
        <form
          className="coruja-form"
          onSubmit={(e) => {
            e.preventDefault();
            responder(texto);
          }}
        >
          <label htmlFor="resposta-guiada" className="sr-only">Sua resposta</label>
          <textarea
            id="resposta-guiada"
            rows={3}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                responder(texto);
              }
            }}
            placeholder={s.etapa === 'pratica' ? 'Responda sozinho, com suas palavras…' : 'Responda com suas palavras…'}
          />
          <div className="coruja-acoes">
            <button type="submit" className="botao" disabled={!texto.trim()}>Responder</button>
            {s.etapa === 'passo' && (
              <button type="button" className="botao-secundario" onClick={() => responder('Não sei.')}>Não sei</button>
            )}
          </div>
          {s.etapa === 'passo' && s.passos[s.passoIdx].falhas > 0 && (
            <p className="aviso-pequeno">Próxima ajuda, se precisar: {COMO_VENCEU[degrauPara(s.passos[s.passoIdx].falhas)].toLowerCase()}.</p>
          )}
        </form>
      )}

      {ocupada && (
        <div className="coruja-acoes">
          <button type="button" className="botao-secundario" onClick={() => parar.current?.abort()}>Parar</button>
        </div>
      )}

      {s.espera === 'seguir' && (s.etapa === 'revisao' || s.etapa === 'passo' || s.etapa === 'pratica') && (
        <div className="coruja-acoes">
          <button type="button" className="botao" onClick={seguir}>{rotuloSeguir}</button>
        </div>
      )}

      {s.etapa === 'fim' && (
        <section className="painel painel-faixa resumo-guiada" aria-labelledby="t-resumo">
          <span className="sobretitulo">Fim da aula guiada</span>
          <h2 id="t-resumo" className="titulo-secao">Como foi cada passo</h2>
          <ul className="lista-resumo-guiada">
            {s.passos.map((p) => (
              <li key={p.conceito} className={p.ajuda === null ? 'sozinho' : p.ajuda === 'resposta' ? 'resposta' : 'ajuda'}>
                <strong>{p.conceito}</strong>
                <span>{COMO_VENCEU[p.ajuda ?? 'sozinho']}{p.errou ? ' · apareceu um erro comum' : ''}</span>
              </li>
            ))}
          </ul>
          <p className="texto-leitura">
            {feitos} de {g.passos.length} passos vencidos.{' '}
            {paraRevisar(s.passos).length
              ? `Para revisar com atenção: ${paraRevisar(s.passos).map((p) => p.conceito).join(', ')}.`
              : 'Nenhum passo precisou de dica: ótimo sinal, mas o teste de verdade é lembrar daqui a alguns dias.'}
            {s.pratica && ` Na prática sem ajuda, a resposta foi avaliada como ${s.pratica}.`}
          </p>
          <PalpitesComparados aula={a} />
          {!salvo ? (
            <>
              <p className="rotulo">Quanta certeza você tem de que vai lembrar disso daqui a uma semana?</p>
              <div className="coruja-acoes" role="group" aria-label="Certeza">
                {([[1, 'Pouca'], [2, 'Média'], [3, 'Muita']] as const).map(([v, n]) => (
                  <button key={v} type="button" className={certeza === v ? 'botao' : 'botao-secundario'} onClick={() => guardar(v)}>{n}</button>
                ))}
              </div>
            </>
          ) : (
            <p className="nota-lateral">Resultado guardado. Agora estude os cartões da aula: é a revisão espaçada que faz isso ficar.</p>
          )}
          <div className="acoes">
            <a className="botao" href={`#/aula/${a.id}`}>Voltar à aula e estudar os cartões</a>
            <button type="button" className="botao-secundario" onClick={() => { setS(sessaoNova(a)); setSalvo(false); setCerteza(null); }}>
              Refazer a aula guiada
            </button>
          </div>
        </section>
      )}

      <p className="aviso-pequeno">
        A Coruja usa IA e pode errar; o conteúdo da aula foi escrito pelo Claude e ainda está a revisar. A aula guiada precisa de internet. Cada passo
        faz algumas perguntas à IA, então com a sua chave a aula custa mais que uma conversa curta.
      </p>
    </div>
  );
}
