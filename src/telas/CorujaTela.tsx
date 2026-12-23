import { AbasArea } from '../componentes/Dividir';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Coruja } from '../componentes/Templo';
import {
  descreverContexto,
  explicarErro,
  lerConversa,
  MODOS,
  perguntarCoruja,
  salvarConversa,
  type Mensagem,
  type Modo,
} from '../dados/coruja';

const MARCAS: Record<string, string> = {
  'Fato:': 'fato',
  'Hipótese:': 'hipotese',
  'Em debate:': 'debate',
  'Correção:': 'correcao',
  'Discordo:': 'discordo',
};

/** Negrito com **texto**, sem HTML vindo de fora. */
function emLinha(texto: string): ReactNode[] {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p,
  );
}

function marcado(par: string, chave: number): ReactNode {
  const limpo = par.replace(/^\*\*([^*]+:)\*\*/, '$1');
  for (const [prefixo, classe] of Object.entries(MARCAS)) {
    if (limpo.startsWith(prefixo)) {
      return (
        <p key={chave} className={`coruja-marca marca-${classe}`}>
          <span className="coruja-selo">{prefixo.replace(':', '')}</span> {emLinha(limpo.slice(prefixo.length).trim())}
        </p>
      );
    }
  }
  return <p key={chave}>{emLinha(par)}</p>;
}

export function TextoCoruja({ texto }: { texto: string }) {
  const blocos = texto.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocos.map((b, i) => {
        const linhas = b.split('\n');
        if (linhas.every((l) => /^\s*[-•]\s/.test(l))) {
          return (
            <ul key={i}>
              {linhas.map((l, j) => (
                <li key={j}>{emLinha(l.replace(/^\s*[-•]\s/, ''))}</li>
              ))}
            </ul>
          );
        }
        return linhas.length > 1 && linhas.slice(1).every((l) => /^\s*[-•]\s/.test(l)) ? (
          <div key={i}>
            {marcado(linhas[0], 0)}
            <ul>
              {linhas.slice(1).map((l, j) => (
                <li key={j}>{emLinha(l.replace(/^\s*[-•]\s/, ''))}</li>
              ))}
            </ul>
          </div>
        ) : (
          marcado(linhas.join(' '), i)
        );
      })}
    </>
  );
}

const ATALHOS = ['Mais simples', 'Mais fundo', 'Isso é fato ou interpretação?', 'Como isso cai no ENEM?', 'Me dá um exemplo'];

export function CorujaTela({ tipo, id, modoInicial }: { tipo?: string; id?: string; modoInicial?: string }) {
  const ctx = descreverContexto(tipo, id);
  const chaveContexto = ctx ? `${tipo}/${id}` : '';
  const [modo, setModo] = useState<Modo>(() => MODOS.find((m) => m.id === modoInicial)?.id ?? 'explicar');
  const [mensagens, setMensagens] = useState<Mensagem[]>(() => {
    const salva = lerConversa();
    return salva && salva.contexto === chaveContexto ? salva.mensagens : [];
  });
  const [texto, setTexto] = useState('');
  const [escrevendo, setEscrevendo] = useState('');
  const [ocupada, setOcupada] = useState(false);
  const [erro, setErro] = useState('');
  const parar = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    salvarConversa(chaveContexto, mensagens);
  }, [chaveContexto, mensagens]);
  useEffect(() => {
    fim.current?.scrollIntoView?.({ block: 'end' });
  }, [mensagens.length, escrevendo]);
  useEffect(() => {
    return () => parar.current?.abort();
  }, []);

  async function enviar(conteudo: string) {
    const t = conteudo.trim();
    if (!t || ocupada) return;
    const historico = [...mensagens, { papel: 'estudante' as const, texto: t, modo }];
    setMensagens(historico);
    setTexto('');
    setErro('');
    setOcupada(true);
    setEscrevendo('');
    parar.current = new AbortController();
    try {
      const resposta = await perguntarCoruja({
        contexto: ctx?.texto ?? null,
        historico,
        aoEscrever: setEscrevendo,
        sinal: parar.current.signal,
      });
      setMensagens([...historico, { papel: 'coruja', texto: resposta }]);
    } catch (e) {
      setErro(explicarErro(e));
      setMensagens(historico);
    } finally {
      setOcupada(false);
      setEscrevendo('');
    }
  }

  const modoAtual = MODOS.find((m) => m.id === modo)!;
  return (
    <div className="pagina estreita coruja">
      <AbasArea area="coruja" atual="coruja" />
      <header className="cabeca-pagina coruja-cabeca">
        <Coruja tamanho={54} />
        <div>
          <span className="sobretitulo">Professora IA</span>
          <h1>Coruja</h1>
          <p className="subtitulo">
            {ctx ? <>Conversando sobre <strong>{ctx.titulo}</strong>.</> : 'Explica em níveis, corrige, discorda quando precisa e separa fato de hipótese.'}
          </p>
        </div>
      </header>

      <div className="filtro-areas" role="group" aria-label="Modo da conversa">
        {MODOS.map((m) => (
          <button key={m.id} type="button" aria-pressed={modo === m.id} onClick={() => setModo(m.id)}>
            {m.nome}
          </button>
        ))}
      </div>
      <p className="aviso-pequeno">{modoAtual.dica}</p>

      <div className="coruja-conversa" aria-live="polite">
        {mensagens.length === 0 && !ocupada && (
          <div className="coruja-vazia">
            <p>Comece por uma pergunta. Alguns exemplos:</p>
            <ul className="coruja-sugestoes">
              {(ctx
                ? [`Me explica ${ctx.titulo} do começo`, 'Quais são os pontos mais importantes para o ENEM?', 'O que ainda é debatido sobre isso?']
                : ['Por que a escravidão durou tanto no Brasil?', 'O que é o imperativo categórico de Kant?', 'Me testa sobre a Revolução Francesa']
              ).map((s) => (
                <li key={s}>
                  <button type="button" className="botao-secundario" onClick={() => enviar(s)}>{s}</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {mensagens.map((m, i) => (
          <div key={i} className={`balao balao-${m.papel}`}>
            {m.papel === 'coruja' ? <TextoCoruja texto={m.texto} /> : <p>{m.texto}</p>}
          </div>
        ))}
        {ocupada && (
          <div className="balao balao-coruja">
            {escrevendo ? <TextoCoruja texto={escrevendo} /> : <p className="coruja-pensando">A Coruja está pensando…</p>}
          </div>
        )}
        <div ref={fim} />
      </div>

      {erro && <p className="erro-coruja" role="alert">{erro}</p>}

      {mensagens.some((m) => m.papel === 'coruja') && !ocupada && (
        <div className="coruja-atalhos">
          {ATALHOS.map((a) => (
            <button key={a} type="button" className="chip-botao" onClick={() => enviar(a)}>{a}</button>
          ))}
        </div>
      )}

      <form
        className="coruja-form"
        onSubmit={(e) => {
          e.preventDefault();
          enviar(texto);
        }}
      >
        <label htmlFor="pergunta-coruja" className="sr-only">Sua mensagem para a Coruja</label>
        <textarea
          id="pergunta-coruja"
          rows={3}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              enviar(texto);
            }
          }}
          placeholder={modo === 'corrigir' ? 'Cole aqui sua resposta ou o que você entendeu…' : modo === 'debater' ? 'Defenda uma ideia…' : 'Escreva sua pergunta…'}
        />
        <div className="coruja-acoes">
          {ocupada ? (
            <button type="button" className="botao-secundario" onClick={() => parar.current?.abort()}>Parar</button>
          ) : (
            <button type="submit" className="botao" disabled={!texto.trim()}>Enviar</button>
          )}
          {mensagens.length > 0 && !ocupada && (
            <button type="button" className="botao-secundario" onClick={() => { setMensagens([]); setErro(''); }}>Nova conversa</button>
          )}
        </div>
      </form>
      <p className="aviso-pequeno">
        A Coruja usa IA e pode errar. Quando um dado importar, confira na fonte. As conversas ficam neste aparelho, e a pergunta vai para a sua conta do Claude.
      </p>
    </div>
  );
}
