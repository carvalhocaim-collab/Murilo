import { useEffect, useRef, useState } from 'react';
import { Coruja } from '../componentes/Templo';
import { carregarRespostasEnem } from '../dados/db';
import { cartoesEscapando, enemVencidas } from '../dados/esquecendo';
import { useEstado } from '../dados/estado';
import { erroIA, useIA, type Mensagem } from '../dados/ia';
import { filaRevisoes, inicioDoDia, moduloAtual, placar, State } from '../dados/srs';
import {
  acharPessoa,
  anotarNaFicha,
  arquivoIcs,
  descreverRetrato,
  extrairAcoes,
  PEDIDOS_RAPIDOS,
  resultadoDaConsulta,
  ROTULO_DESTINO,
  SISTEMA_ASSISTENTE,
  type Acao,
} from '../dados/superCoruja';
import type { Pessoa } from '../dados/relacoes';
import { usePessoas } from './Relacoes';
import { avisos, noAndroid, type EstadoAvisos } from '../dados/nativo';
import { TextoCoruja } from './CorujaTela';

type Fala = { papel: 'eu' | 'coruja'; texto: string; acoes?: Acao[]; consultou?: string[] };
const GUARDA = 'rascunho.assistente';

function lerGuardado(): { falas: Fala[]; api: Mensagem[] } {
  try {
    const t = localStorage.getItem(GUARDA);
    if (!t) return { falas: [], api: [] };
    const o = JSON.parse(t);
    // datas dos lembretes voltam como texto
    o.falas = o.falas.map((f: Fala) => ({ ...f, acoes: f.acoes?.map((a) => (a.tipo === 'lembrete' ? { ...a, quando: new Date(a.quando) } : a)) }));
    return o;
  } catch {
    return { falas: [], api: [] };
  }
}

// ---- voz: ouvir (reconhecimento do navegador) e falar (síntese de voz) ----
type Reconhecedor = { lang: string; interimResults: boolean; start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void };
const ReconhecedorVoz = (globalThis as { SpeechRecognition?: new () => Reconhecedor; webkitSpeechRecognition?: new () => Reconhecedor }).SpeechRecognition
  ?? (globalThis as { webkitSpeechRecognition?: new () => Reconhecedor }).webkitSpeechRecognition;

function falar(texto: string) {
  const s = globalThis.speechSynthesis;
  if (!s) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(texto.replace(/\*\*/g, '').replace(/^- /gm, ''));
  u.lang = 'pt-BR';
  const voz = s.getVoices().find((v) => v.lang.toLowerCase().startsWith('pt-br'));
  if (voz) u.voice = voz;
  s.speak(u);
}

/** A Super Coruja: conversa sobre o seu dia, estudos, pessoas e ideias, com botões para agir. */
export function Assistente() {
  const { estados, revisoes, exerciciosFeitos, ajustes } = useEstado();
  const { pessoas, salvar } = usePessoas();
  const ia = useIA();
  const inicial = useRef(lerGuardado());
  const [falas, setFalas] = useState<Fala[]>(inicial.current.falas);
  const [api, setApi] = useState<Mensagem[]>(inicial.current.api);
  const [texto, setTexto] = useState('');
  const [parcial, setParcial] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [ouvindo, setOuvindo] = useState(false);
  const [vozLigada, setVozLigada] = useState(() => localStorage.getItem('rascunho.coruja.voz') === '1');
  const [feitas, setFeitas] = useState<Set<string>>(new Set());
  const parar = useRef<AbortController | null>(null);
  const ouvido = useRef<Reconhecedor | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (falas.length) localStorage.setItem(GUARDA, JSON.stringify({ falas: falas.slice(-30), api: api.slice(-24) }));
      else localStorage.removeItem(GUARDA);
    } catch { /* sem espaço */ }
  }, [falas, api]);
  useEffect(() => { fim.current?.scrollIntoView?.({ block: 'end' }); }, [falas.length, parcial]);
  useEffect(() => () => { parar.current?.abort(); ouvido.current?.stop(); globalThis.speechSynthesis?.cancel(); }, []);

  async function retrato(lista: Pessoa[]) {
    const agora = new Date();
    const enem = await carregarRespostasEnem().catch(() => []);
    const p = placar(revisoes, agora);
    const m = moduloAtual(estados, exerciciosFeitos);
    return descreverRetrato({
      agora,
      revisoesVencidas: filaRevisoes(estados, agora).length,
      modulo: { numero: m.numero, titulo: m.titulo, id: m.id },
      revisouHoje: revisoes.some((r) => r.em.getTime() >= inicioDoDia(agora).getTime() && r.estadoAntes !== State.New),
      placar30: p.taxa,
      enemParaRefazer: enemVencidas(enem, agora).length,
      escapando: cartoesEscapando(estados, agora, ajustes.retencao).length,
      pessoas: lista,
    });
  }

  async function enviar(conteudo: string) {
    const t = conteudo.trim();
    if (!t || ocupado || !ia || !pessoas) return;
    setTexto('');
    setErro('');
    setOcupado(true);
    setParcial('');
    globalThis.speechSynthesis?.cancel();
    const novasFalas: Fala[] = [...falas, { papel: 'eu', texto: t }];
    setFalas(novasFalas);
    // A IA não tem memória: as instruções e o retrato do dia vão na primeira mensagem.
    const pergunta = api.length ? t : `${SISTEMA_ASSISTENTE}\n\n---\nComo está o app agora:\n${await retrato(pessoas)}\n---\n\nPedido dele:\n${t}`;
    let conversa: Mensagem[] = [...api, { role: 'user', content: pergunta }];
    const consultou: string[] = [];
    parar.current = new AbortController();
    try {
      for (let passo = 0; ; passo++) {
        const r = await ia(conversa, {
          modelTier: 'default', signal: parar.current.signal,
          onText: ({ text }) => setParcial(extrairAcoes(text.replace(/\[\[[^\]]*$/, '')).texto),
        });
        const { texto: limpo, acoes } = extrairAcoes(r.text);
        const consultas = acoes.filter((a) => a.tipo === 'ficha' || a.tipo === 'buscar');
        conversa = [...conversa, { role: 'assistant', content: r.text }];
        if (!consultas.length || passo >= 2) {
          const botoes = acoes.filter((a) => a.tipo !== 'ficha' && a.tipo !== 'buscar').slice(0, 4);
          setFalas([...novasFalas, { papel: 'coruja', texto: limpo || 'Pronto.', acoes: botoes, consultou }]);
          setApi(conversa);
          if (vozLigada && limpo) falar(limpo);
          break;
        }
        // Ela pediu uma ficha ou uma busca: o app responde e ela continua.
        for (const c of consultas) consultou.push(c.tipo === 'ficha' ? `ficha de ${c.nome}` : `busca por “${c.termo}”`);
        const resultados = consultas.map((c) => resultadoDaConsulta(c, pessoas)).filter(Boolean).join('\n\n');
        conversa = [...conversa, { role: 'user', content: `[Resposta do app, não do usuário]\n${resultados}\n\nAgora responda ao pedido dele.` }];
        setParcial('');
      }
    } catch (e) {
      if ((e as { name?: string })?.name !== 'AbortError') setErro(erroIA(e).replace(/a IA/, 'a Coruja'));
      setFalas(falas);
      setTexto(t);
    } finally {
      setOcupado(false);
      setParcial('');
    }
  }

  function ouvir() {
    if (!ReconhecedorVoz) return;
    if (ouvindo) { ouvido.current?.stop(); return; }
    const r = new ReconhecedorVoz();
    r.lang = 'pt-BR';
    r.interimResults = true;
    r.onresult = (e) => setTexto(Array.from(e.results).map((x) => x[0].transcript).join(' '));
    r.onend = () => setOuvindo(false);
    r.onerror = () => setOuvindo(false);
    ouvido.current = r;
    setOuvindo(true);
    r.start();
  }

  async function executar(a: Acao, chave: string) {
    if (a.tipo === 'anotar') {
      const p = acharPessoa(a.nome, pessoas ?? []);
      if (!p) { setErro(`Não achei a ficha de ${a.nome}.`); return; }
      await salvar(anotarNaFicha(p, a.destino, a.texto));
    } else if (a.tipo === 'lembrete') {
      const url = URL.createObjectURL(new Blob([arquivoIcs(a.texto, a.quando)], { type: 'text/calendar' }));
      const link = Object.assign(document.createElement('a'), { href: url, download: 'lembrete-coruja.ics' });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    setFeitas((s) => new Set(s).add(chave));
  }

  function Botao({ a, chave }: { a: Acao; chave: string }) {
    const feita = feitas.has(chave);
    switch (a.tipo) {
      case 'abrir':
        return <a className="botao-secundario" href={a.rota}>{a.rotulo}</a>;
      case 'responder': {
        const p = acharPessoa(a.nome, pessoas ?? []);
        return <a className="botao-secundario" href={p ? `#/responder/${p.id}` : '#/responder'}>Responder {p?.nome ?? a.nome}</a>;
      }
      case 'anotar':
        return (
          <button type="button" className="botao-secundario" disabled={feita} onClick={() => executar(a, chave)}>
            {feita ? 'Guardado na ficha' : `Guardar em ${a.nome} · ${ROTULO_DESTINO[a.destino]}: ${a.texto}`}
          </button>
        );
      case 'lembrete':
        return (
          <button type="button" className="botao-secundario" disabled={feita} onClick={() => executar(a, chave)}>
            {feita ? 'Lembrete baixado' : `Lembrete: ${a.texto} (${a.quando.toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })})`}
          </button>
        );
      default:
        return null;
    }
  }

  return (
    <div className="pagina estreita coruja assistente">
      <header className="cabeca-pagina coruja-cabeca">
        <Coruja tamanho={54} />
        <div>
          <span className="sobretitulo">Super Coruja</span>
          <h1>Sua assistente</h1>
          <p className="subtitulo">Sabe como está o seu dia, seus estudos e suas fichas. Organiza, lembra, sugere e abre a tela certa. Ela sugere; você decide.</p>
        </div>
      </header>

      <nav className="atalhos-assistente" aria-label="Atalhos da Coruja">
        <a className="painel painel-escuro atalho-psi" href="#/responder">
          <span className="sobretitulo">Mensagens</span>
          <strong>Responder com a Coruja</strong>
          <span>Cole ou compartilhe uma mensagem do WhatsApp e receba três respostas no estilo da pessoa.</span>
        </a>
        <a className="painel painel-escuro atalho-psi" href="#/coruja">
          <span className="sobretitulo">Estudar</span>
          <strong>Coruja professora</strong>
          <span>Explica em níveis, corrige, debate e te testa.</span>
        </a>
      </nav>

      <AvisosWhatsApp />

      {ia === undefined && <p className="coruja-pensando" role="status">Procurando a IA…</p>}
      {ia === null && (
        <p className="nota-lateral aviso-ia">A Super Coruja usa IA: funciona dentro do Claude ou com a sua chave da Anthropic, guardada em <a href="#/ajustes">Ajustes</a>.</p>
      )}

      <div className="coruja-conversa" aria-live="polite">
        {falas.length === 0 && !ocupado && ia && (
          <div className="coruja-vazia">
            <p>Peça qualquer coisa. Alguns começos:</p>
            <ul className="coruja-sugestoes">
              {PEDIDOS_RAPIDOS.map((p) => (
                <li key={p.rotulo}><button type="button" className="botao-secundario" onClick={() => enviar(p.texto)}>{p.rotulo}</button></li>
              ))}
            </ul>
          </div>
        )}
        {falas.map((f, i) => (
          <div key={i} className={`balao balao-${f.papel === 'eu' ? 'estudante' : 'coruja'}`}>
            {f.papel === 'coruja' ? <TextoCoruja texto={f.texto} /> : <p>{f.texto}</p>}
            {!!f.consultou?.length && <p className="aviso-pequeno consultou">Consultou: {f.consultou.join(', ')}</p>}
            {!!f.acoes?.length && (
              <div className="acoes-coruja">
                {f.acoes.map((a, j) => <Botao key={j} a={a} chave={`${i}-${j}`} />)}
              </div>
            )}
            {f.papel === 'coruja' && globalThis.speechSynthesis && (
              <button type="button" className="link-botao discreto" onClick={() => falar(f.texto)}>Ouvir</button>
            )}
          </div>
        ))}
        {ocupado && (
          <div className="balao balao-coruja">
            {parcial ? <TextoCoruja texto={parcial} /> : <p className="coruja-pensando">A Coruja está pensando…</p>}
          </div>
        )}
        <div ref={fim} />
      </div>

      {erro && <p className="erro-coruja" role="alert">{erro}</p>}

      <form className="coruja-form" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
        <label htmlFor="pedido-coruja" className="sr-only">Seu pedido para a Coruja</label>
        <textarea
          id="pedido-coruja" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); enviar(texto); } }}
          placeholder={ouvindo ? 'Ouvindo…' : 'Peça algo: “o que eu estudo agora?”, “o que mando pra Rafa?”…'}
          disabled={!ia}
        />
        <div className="coruja-acoes">
          {ocupado
            ? <button type="button" className="botao-secundario" onClick={() => parar.current?.abort()}>Parar</button>
            : <button type="submit" className="botao" disabled={!texto.trim() || !ia}>Enviar</button>}
          {ReconhecedorVoz && (
            <button type="button" className="botao-secundario" aria-pressed={ouvindo} onClick={ouvir} disabled={!ia || ocupado}>
              {ouvindo ? 'Parar de ouvir' : 'Falar'}
            </button>
          )}
          {globalThis.speechSynthesis && (
            <label className="interruptor-voz">
              <input type="checkbox" checked={vozLigada} onChange={(e) => { setVozLigada(e.target.checked); localStorage.setItem('rascunho.coruja.voz', e.target.checked ? '1' : '0'); }} />
              Ler respostas em voz alta
            </label>
          )}
          {falas.length > 0 && !ocupado && (
            <button type="button" className="link-botao" onClick={() => { setFalas([]); setApi([]); setErro(''); }}>Nova conversa</button>
          )}
        </div>
      </form>
      <p className="aviso-pequeno">
        A cada conversa nova, a Coruja recebe um resumo do seu dia (revisões, módulo, ENEM e a lista das fichas). Ela só abre uma ficha inteira quando precisa e mostra que consultou.
        Nada é guardado ou enviado sem você tocar no botão.
      </p>
    </div>
  );
}

/** Ligar os avisos do WhatsApp (só no app Android). No navegador, explica como funciona. */
function AvisosWhatsApp() {
  const android = noAndroid();
  const [e, setE] = useState<EstadoAvisos | null>(null);
  const [erro, setErro] = useState('');
  useEffect(() => {
    if (!android) return;
    const ler = () => avisos.estado().then(setE).catch(() => setErro('Esta versão do app ainda não tem os avisos.'));
    ler();
    // volta das configurações do Android: confere de novo
    const f = () => { if (document.visibilityState === 'visible') ler(); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [android]);

  if (!android) {
    return (
      <details className="perguntas avisos-whatsapp">
        <summary>Avisos do WhatsApp (no app Android)</summary>
        <p className="aviso-pequeno">
          No app Android do Rascunho, a Coruja pode ler as notificações do WhatsApp. Quando chega mensagem de alguém que tem ficha em Relações, ela mostra um aviso;
          tocar abre Responder com a Coruja já com a mensagem. Ela nunca responde sozinha. No navegador, use Compartilhar ou cole a mensagem.
        </p>
      </details>
    );
  }
  if (erro) return <p className="aviso-pequeno">{erro}</p>;
  if (!e) return null;
  const pronto = e.podeLer && e.ligado;
  return (
    <section className="painel avisos-whatsapp" aria-labelledby="t-avisos">
      <h2 id="t-avisos" className="sobretitulo">Avisos do WhatsApp {pronto ? '· ligados' : ''}</h2>
      <p className="aviso-pequeno">
        Quando chegar mensagem de alguém com ficha, a Coruja avisa; tocar no aviso abre as sugestões de resposta. Ela só lê as notificações do WhatsApp,
        só de quem tem ficha, e não guarda nem responde nada sozinha.
      </p>
      {!e.podeLer ? (
        <>
          <p>1. Permita que o Rascunho leia as notificações. Na tela que abrir, toque em <strong>Rascunho</strong> e em Permitir.</p>
          <button type="button" className="botao" onClick={() => avisos.abrirPermissao()}>Abrir permissão do Android</button>
        </>
      ) : (
        <div className="coruja-acoes">
          <label className="interruptor-voz">
            <input type="checkbox" checked={e.ligado} onChange={async (x) => setE(await avisos.ligar(x.target.checked))} />
            Avisar quando chegar mensagem de alguém com ficha
          </label>
          {e.ligado && !e.podeAvisar && <p className="aviso-pequeno">Falta permitir que o app mostre avisos (Configurações do Android → Apps → Rascunho → Notificações).</p>}
          <button type="button" className="link-botao" onClick={() => avisos.abrirPermissao()}>Tirar a permissão</button>
        </div>
      )}
    </section>
  );
}
