import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useEstado } from '../dados/estado';
import {
  CENAS, JEITOS, MODULO_ENSAIO, NOMES_PERSONAGEM, montarEnsaio, notaDoRetorno, pedidoRetorno, type Cena, type Jeito,
} from '../dados/ensaio';
import { erroIA, useIA, type Mensagem } from '../dados/ia';
import { celebrar, tocar } from '../dados/sons';
import { licaoRelPorId } from '../dados/trilhaRelacoes';
import { SemIA, TextoIA } from './RelacoesIA';

const sortear = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

/** Ensaiar uma conversa difícil com um personagem inventado, e receber um retorno no fim. */
export function EnsaioConversa() {
  const ia = useIA();
  const { escrever, versoes } = useEstado();
  const [cena, setCena] = useState<Cena>(CENAS[0]);
  const [jeito, setJeito] = useState<Jeito>(JEITOS[0]);
  const [nome, setNome] = useState(() => sortear(NOMES_PERSONAGEM));
  const [msgs, setMsgs] = useState<Mensagem[] | null>(null);
  const [texto, setTexto] = useState('');
  const [parcial, setParcial] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [retorno, setRetorno] = useState('');
  const parar = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement>(null);
  const feitos = CENAS.reduce((s, _, i) => s + versoes(MODULO_ENSAIO, 'exercicio', i).length, 0);

  useEffect(() => () => parar.current?.abort(), []);
  useEffect(() => { fim.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [msgs?.length, retorno]);

  async function falar(historico: Mensagem[]) {
    if (!ia) return;
    setOcupado(true);
    setErro('');
    setParcial('');
    parar.current = new AbortController();
    try {
      const r = await ia(montarEnsaio(jeito, cena, nome, historico), {
        modelTier: 'default', cache: false, signal: parar.current.signal, onText: ({ text }) => setParcial(text),
      });
      setMsgs([...historico, { role: 'assistant', content: r.text.trim() }]);
    } catch (e) {
      if ((e as { name?: string })?.name !== 'AbortError') setErro(erroIA(e));
      if (!historico.length) setMsgs(null);
      else { setMsgs(historico.slice(0, -1)); setTexto(historico[historico.length - 1].content); }
    } finally {
      setOcupado(false);
      setParcial('');
    }
  }

  function comecar() {
    setRetorno('');
    setMsgs([]);
    tocar('toque');
    void falar([]);
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!msgs || !texto.trim() || ocupado) return;
    const novas: Mensagem[] = [...msgs, { role: 'user', content: texto.trim() }];
    setMsgs(novas);
    setTexto('');
    void falar(novas);
  }

  async function terminar() {
    if (!ia || !msgs) return;
    setOcupado(true);
    setErro('');
    try {
      const r = await ia(pedidoRetorno(jeito, cena, nome, msgs), { modelTier: 'default', onText: ({ text }) => setRetorno(text) });
      setRetorno(r.text);
      const nota = notaDoRetorno(r.text);
      const falas = msgs.filter((m) => m.role === 'user').length;
      await escrever(MODULO_ENSAIO, 'exercicio', CENAS.indexOf(cena), JSON.stringify({ cena: cena.id, jeito: jeito.id, nota, falas, em: new Date().toISOString() }));
      tocar(nota !== null && nota >= 4 ? 'conquista' : 'licao');
      if (nota !== null && nota >= 4) void celebrar();
    } catch (e) {
      setErro(erroIA(e));
    } finally {
      setOcupado(false);
    }
  }

  function novoEnsaio() {
    setMsgs(null);
    setRetorno('');
    setNome(sortear(NOMES_PERSONAGEM.filter((n) => n !== nome)));
  }

  const falasMinhas = msgs?.filter((m) => m.role === 'user').length ?? 0;
  const nota = retorno ? notaDoRetorno(retorno) : null;

  return (
    <div className="pagina estreita ensaio">
      <a className="voltar" href="#/relacoes">‹ Relações</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Relações · Ensaiar</span>
        <h1>Ensaiar uma conversa</h1>
        <p className="subtitulo">
          Treine com um personagem inventado antes da conversa de verdade. Ele nunca imita alguém real. No fim, você recebe um retorno com base nas lições da trilha.
        </p>
        {feitos > 0 && <p className="nota-lateral">{feitos} {feitos === 1 ? 'ensaio feito' : 'ensaios feitos'}.</p>}
      </header>

      {ia === undefined && <p className="nota-lateral" role="status">Procurando a IA…</p>}
      {ia === null && <SemIA />}

      {ia && msgs === null && (
        <section className="painel" aria-labelledby="t-escolher-ensaio">
          <h2 id="t-escolher-ensaio" className="sobretitulo">1. A situação</h2>
          <div className="cenas-ensaio" role="radiogroup" aria-label="Situação">
            {CENAS.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={cena.id === c.id} className={`cena-ensaio${cena.id === c.id ? ' ativa' : ''}`} onClick={() => { setCena(c); tocar('toque'); }}>
                <strong>{c.nome}</strong>
                <span>{c.situacao}</span>
              </button>
            ))}
          </div>
          <h2 className="sobretitulo">2. O jeito de {nome}</h2>
          <div className="filtros" role="radiogroup" aria-label="Jeito do personagem">
            {JEITOS.map((j) => (
              <button key={j.id} type="button" role="radio" aria-checked={jeito.id === j.id} className={`filtro${jeito.id === j.id ? ' ativo' : ''}`} onClick={() => setJeito(j)} title={j.descricao}>
                {j.nome}
              </button>
            ))}
          </div>
          <p className="nota-lateral">{jeito.descricao}</p>
          <p className="objetivo-ensaio"><strong>Seu objetivo:</strong> {cena.objetivo}</p>
          <div className="acoes"><button type="button" className="botao" onClick={comecar}>Começar o ensaio</button></div>
          <p className="nota-lateral">O ensaio não fica guardado, só a nota. Números de documento, telefones e e-mails são tirados antes de enviar.</p>
        </section>
      )}

      {ia && msgs !== null && (
        <section className="painel" aria-labelledby="t-cena">
          <div className="plano-topo">
            <h2 id="t-cena" className="sobretitulo">{cena.nome} · {nome}, {jeito.nome.toLowerCase()}</h2>
            {!retorno && <button type="button" className="link-botao" onClick={novoEnsaio} disabled={ocupado}>Trocar</button>}
          </div>
          <p className="nota-lateral">{cena.situacao} <strong>Objetivo:</strong> {cena.objetivo}</p>
          <div className="chat" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`bolha ${m.role === 'user' ? 'minha' : 'dele'}`}>
                {m.role === 'assistant' && <span className="quem-fala">{nome}</span>}
                <p>{m.content}</p>
              </div>
            ))}
            {ocupado && !retorno && (
              <div className="bolha dele"><span className="quem-fala">{nome}</span><p className={parcial ? '' : 'pensando'}>{parcial || 'digitando…'}</p></div>
            )}
            <div ref={fim} />
          </div>
          {erro && <p className="nota-lateral" role="alert">{erro}</p>}

          {!retorno ? (
            <form className="form-chat" onSubmit={enviar}>
              <label className="escondido" htmlFor="ensaio-texto">Sua fala</label>
              <textarea
                id="ensaio-texto" rows={2} value={texto} onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); enviar(e); } }}
                placeholder={`O que você diria para ${nome}?`} disabled={ocupado && !msgs.length}
              />
              <div className="acoes">
                {ocupado
                  ? <button className="botao-secundario" type="button" onClick={() => parar.current?.abort()}>Parar</button>
                  : <button className="botao" type="submit" disabled={!texto.trim()}>Falar</button>}
                <button type="button" className="botao-secundario" onClick={terminar} disabled={ocupado || falasMinhas < 2}>
                  {falasMinhas < 2 ? 'Fale ao menos 2 vezes' : 'Terminar e ver retorno'}
                </button>
              </div>
            </form>
          ) : (
            <div className="retorno-ensaio">
              <h3 className="titulo-pequeno">Retorno</h3>
              {nota !== null && <p className="estrelas" aria-label={`Nota ${nota} de 5`}>{'★'.repeat(nota)}<span>{'★'.repeat(5 - nota)}</span></p>}
              <TextoIA texto={retorno} />
              <h3 className="titulo-pequeno">Lições desta cena</h3>
              <ul className="licoes-ligadas">
                {cena.licoes.map((id) => licaoRelPorId.get(id)).filter(Boolean).map((l) => (
                  <li key={l!.id}><a href={`#/relacoes/licao/${l!.id}`}>{l!.titulo}</a></li>
                ))}
              </ul>
              {!ocupado && (
                <div className="acoes">
                  <button type="button" className="botao" onClick={novoEnsaio}>Novo ensaio</button>
                  <a className="botao-secundario" href="#/relacoes/trilha">Ir para a trilha</a>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
