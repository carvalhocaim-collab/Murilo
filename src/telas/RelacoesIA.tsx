import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { comecos, erroIA, instrucoes, montarConversa, useIA, type Mensagem, type Sample } from '../dados/ia';
import type { Pessoa } from '../dados/relacoes';
import { FonteComSelo, LegendaSelos } from '../componentes/Selo';
import { guiaDe, tipoDe, type Guia } from '../dados/vinculos';

/** Mostra o texto da IA com parágrafos, listas e títulos simples. Nunca como HTML. */
export function TextoIA({ texto }: { texto: string }) {
  const blocos: ReactNode[] = [];
  let itens: string[] = [];
  const limpa = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/, '');
  const fechar = () => {
    if (itens.length) blocos.push(<ul key={`l${blocos.length}`}>{itens.map((t, i) => <li key={i}>{limpa(t)}</li>)}</ul>);
    itens = [];
  };
  for (const linha of texto.split('\n')) {
    const l = linha.trim();
    const item = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)/);
    if (item) { itens.push(item[1]); continue; }
    fechar();
    if (!l) continue;
    if (/^#+\s/.test(l) || /^\*\*[^*]+\*\*:?$/.test(l)) blocos.push(<h4 key={`h${blocos.length}`} className="titulo-pequeno">{limpa(l).replace(/:$/, '')}</h4>);
    else blocos.push(<p key={`p${blocos.length}`}>{limpa(l)}</p>);
  }
  fechar();
  return <div className="texto-ia">{blocos}</div>;
}

export function SemIA() {
  return (
    <p className="nota-lateral aviso-ia">
      O conselheiro usa a mesma IA da Coruja. Ele funciona dentro do Claude (na prévia) ou com a sua chave da Anthropic, guardada em <a href="#/ajustes/coruja">Ajustes</a>. Enquanto isso, use o guia abaixo e as ferramentas das outras abas, que rodam no aparelho.
    </p>
  );
}

/** Conversa com o Claude, que conhece a ficha e o tipo de relação. */
export function Conselheiro({ p }: { p: Pessoa }) {
  const ia = useIA();
  const [msgs, setMsgs] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState('');
  const [parcial, setParcial] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(-1);
  const fim = useRef<HTMLDivElement>(null);
  const parar = useRef<AbortController | null>(null);
  const g = guiaDe(tipoDe(p));

  useEffect(() => () => parar.current?.abort(), []);
  useEffect(() => { if (msgs.length) fim.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [msgs.length]);

  async function perguntar(pergunta: string) {
    if (!ia || !pergunta.trim() || ocupado) return;
    const novas: Mensagem[] = [...msgs, { role: 'user', content: pergunta.trim() }];
    setMsgs(novas);
    setTexto('');
    setErro('');
    setOcupado(true);
    setParcial('');
    parar.current = new AbortController();
    try {
      const r = await ia(montarConversa(p, novas), {
        modelTier: 'default', cache: false, signal: parar.current.signal,
        onText: ({ text }) => setParcial(text),
      });
      setMsgs([...novas, { role: 'assistant', content: r.text }]);
    } catch (e) {
      if ((e as { name?: string })?.name !== 'AbortError') {
        setErro(erroIA(e));
        setMsgs(msgs);
        setTexto(pergunta);
      }
    } finally {
      setOcupado(false);
      setParcial('');
    }
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    perguntar(texto);
  }

  return (
    <section className="painel conselheiro" aria-labelledby="t-conselheiro">
      <h2 id="t-conselheiro" className="sobretitulo">Conselheiro · {g.nome}</h2>
      <p className="nota-lateral">
        O Claude lê a ficha de {p.nome} e segue a abordagem para {g.plural.toLowerCase()}, com base em pesquisa. Ele sugere; você decide.
      </p>
      {ia === undefined && <p className="nota-lateral" role="status">Procurando a IA…</p>}
      {ia === null && <SemIA />}
      {ia && (
        <>
          {msgs.length === 0 && (
            <ul className="comecos">
              {comecos(p).map((c) => (
                <li key={c}><button type="button" className="filtro" onClick={() => perguntar(c)} disabled={ocupado}>{c}</button></li>
              ))}
            </ul>
          )}
          <div className="chat" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`bolha ${m.role === 'user' ? 'minha' : 'dele'}`}>
                {m.role === 'user' ? <p>{m.content}</p> : <TextoIA texto={m.content} />}
                {m.role === 'assistant' && (
                  <button type="button" className="link-botao discreto" onClick={async () => { try { await navigator.clipboard.writeText(m.content); setCopiado(i); } catch { /* sem área de transferência */ } }}>
                    {copiado === i ? 'Copiado' : 'Copiar'}
                  </button>
                )}
              </div>
            ))}
            {ocupado && (
              <div className="bolha dele">
                {parcial ? <TextoIA texto={parcial} /> : <p className="pensando">Pensando…</p>}
              </div>
            )}
            <div ref={fim} />
          </div>
          {erro && <p className="nota-lateral" role="alert">{erro}</p>}
          <form className="form-chat" onSubmit={enviar}>
            <label className="escondido" htmlFor="chat-texto">Sua pergunta</label>
            <textarea
              id="chat-texto" rows={2} value={texto} onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); perguntar(texto); } }}
              placeholder={`Pergunte sobre você e ${p.nome.split(/\s+/)[0]}…`}
            />
            <div className="acoes">
              {ocupado
                ? <button className="botao-secundario" type="button" onClick={() => parar.current?.abort()}>Parar</button>
                : <button className="botao" type="submit" disabled={!texto.trim()}>Perguntar</button>}
              {msgs.length > 0 && !ocupado && <button className="link-botao" type="button" onClick={() => setMsgs([])}>Nova conversa</button>}
            </div>
          </form>
          <p className="nota-lateral">A conversa não fica guardada. Números de documento, telefones e e-mails são tirados antes de enviar.</p>
        </>
      )}
    </section>
  );
}

/** Pede ao Claude para explicar um estudo ou livro e como aplicar com esta pessoa. */
function Aprofundar({ ia, p, g, tema }: { ia: Sample; p: Pessoa; g: Guia; tema: string }) {
  const [res, setRes] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  async function pedir() {
    setOcupado(true);
    setErro('');
    try {
      const r = await ia(
        `${instrucoes(g, p.nome)}\n\nExplique para estudo, em até 180 palavras: "${tema}".\n` +
          'Partes, com títulos curtos: "O que diz" (a ideia central), "De onde vem" (quem estudou, como, e o que ainda não se sabe; se não tiver certeza de um detalhe, diga que não tem), ' +
          `"Como usar com ${p.nome.split(/\s+/)[0]}" (um passo concreto para esta semana).`,
        { modelTier: 'default', onText: ({ text }) => setRes(text) },
      );
      setRes(r.text);
    } catch (e) {
      setErro(erroIA(e));
    } finally {
      setOcupado(false);
    }
  }
  if (res) return <div className="aprofundado"><TextoIA texto={res} /></div>;
  return (
    <>
      <button type="button" className="link-botao" onClick={pedir} disabled={ocupado}>{ocupado ? 'Pensando…' : 'Aprofundar com a IA'}</button>
      {erro && <span className="nota-lateral" role="alert">{erro}</span>}
    </>
  );
}

/** O guia do tipo de relação: abordagem, livros, perguntas e cuidados. */
export function GuiaVinculo({ p }: { p: Pessoa }) {
  const ia = useIA();
  const g = guiaDe(tipoDe(p));
  return (
    <section className="painel painel-escuro" aria-labelledby="t-guia">
      <h2 id="t-guia" className="sobretitulo">Como cuidar: {g.nome.toLowerCase()}</h2>
      <p>{g.resumo}</p>
      <ul className="lista-principios">
        {g.abordagem.map((a) => (
          <li key={a.titulo}>
            <strong>{a.titulo}</strong>
            <span>{a.texto}</span>
            <FonteComSelo titulo={a.titulo} texto={a.fonte} />
            {ia && <Aprofundar ia={ia} p={p} g={g} tema={`${a.titulo}: ${a.texto} (${a.fonte})`} />}
          </li>
        ))}
      </ul>
      <h3 className="titulo-pequeno">Livros para esta relação</h3>
      <ul className="lista-principios livros-guia">
        {g.livros.map((l) => (
          <li key={l.titulo}>
            <strong>{l.autor}, <em>{l.titulo}</em></strong>
            <span>{l.ideia}</span>
            <FonteComSelo titulo={l.titulo} texto={l.evidencia} />
            {ia && <Aprofundar ia={ia} p={p} g={g} tema={`o livro ${l.titulo}, de ${l.autor}: ${l.ideia}`} />}
          </li>
        ))}
      </ul>
      <details className="perguntas">
        <summary>Perguntas para fazer, uma de cada vez</summary>
        <ul>{g.perguntas.map((q) => <li key={q}>{q}</li>)}</ul>
      </details>
      <p className="nota-lateral">Cuidado: {g.cuidado}</p>
      <LegendaSelos />
    </section>
  );
}
