import { AbasArea } from '../componentes/Dividir';
import { useEffect, useRef, useState } from 'react';
import { Coruja } from '../componentes/Templo';
import { carregarRespostasEnem } from '../dados/db';
import { cartoesEscapando, enemVencidas } from '../dados/esquecendo';
import { useEstado } from '../dados/estado';
import { SEM_PERMISSAO } from '../dados/coruja';
import { erroIA, useIA, type Mensagem } from '../dados/ia';
import { filaRevisoes, inicioDoDia, moduloAtual, placar, State } from '../dados/srs';
import {
  acharPessoa,
  anotarNaFicha,
  arquivoIcs,
  descreverRetrato,
  extrairAcoes,
  fichasCitadas,
  PEDIDOS_RAPIDOS,
  resultadoDaConsulta,
  ROTULO_DESTINO,
  SISTEMA_ASSISTENTE,
  type Acao,
} from '../dados/superCoruja';
import type { Pessoa } from '../dados/relacoes';
import { usePessoas } from './Relacoes';
import { salvarArquivo } from '../dados/arquivo';
import { noAndroid } from '../dados/nativo';
import { falar, parar as pararVoz, temVoz } from '../dados/voz';
import { TextoCoruja } from './CorujaTela';
import { useEscondidas } from '../dados/esconder';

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

// ---- voz: ouvir (reconhecimento do navegador) e falar ----
type Reconhecedor = { lang: string; interimResults: boolean; start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void };
const ReconhecedorVoz = (globalThis as { SpeechRecognition?: new () => Reconhecedor; webkitSpeechRecognition?: new () => Reconhecedor }).SpeechRecognition
  ?? (globalThis as { webkitSpeechRecognition?: new () => Reconhecedor }).webkitSpeechRecognition;

const falarCoruja = (texto: string) => void falar(texto, 'pt-BR', 1);

/** A Super Coruja: conversa sobre o seu dia, estudos, pessoas e ideias, com botões para agir. */
export function Assistente() {
  const { estados, revisoes, exerciciosFeitos, ajustes } = useEstado();
  const { pessoas: todas, salvar } = usePessoas();
  // Relações escondidas: a Coruja não vê nem cita as fichas
  const escondidas = useEscondidas();
  const pessoas = escondidas ? todas && [] : todas;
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
  useEffect(() => () => { parar.current?.abort(); ouvido.current?.stop(); pararVoz(); }, []);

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
    pararVoz();
    const novasFalas: Fala[] = [...falas, { papel: 'eu', texto: t }];
    setFalas(novasFalas);
    // A IA não tem memória: as instruções e o retrato do dia vão na primeira mensagem.
    const pergunta = api.length ? t : `${SISTEMA_ASSISTENTE}\n\n---\nComo está o app agora:\n${await retrato(pessoas)}\n---\n\nPedido dele:\n${t}`;
    const consultou: string[] = [];
    // Pelo app do Claude, cada ida e volta custa toques: as fichas citadas já vão junto e não há consulta no meio.
    const citadas = ia.deFora ? fichasCitadas(t, pessoas) : [];
    citadas.forEach((p) => consultou.push(`ficha de ${p.nome}`));
    const extra = ia.deFora
      ? `\n\n[Aviso do app: nesta resposta não use [[ficha]] nem [[buscar]].${citadas.length ? ' As fichas citadas vão abaixo.' : ''}]${citadas.map((p) => `\n\n${resultadoDaConsulta({ tipo: 'ficha', nome: p.nome }, pessoas)}`).join('')}`
      : '';
    let conversa: Mensagem[] = [...api, { role: 'user', content: pergunta + extra }];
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
        if (!consultas.length || passo >= 2 || ia.deFora) {
          const botoes = acoes.filter((a) => a.tipo !== 'ficha' && a.tipo !== 'buscar').slice(0, 4);
          setFalas([...novasFalas, { papel: 'coruja', texto: limpo || 'Pronto.', acoes: botoes, consultou }]);
          setApi(conversa);
          if (vozLigada && limpo) falarCoruja(limpo);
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
      try {
        if (!(await salvarArquivo('lembrete-coruja.ics', arquivoIcs(a.texto, a.quando), 'text/calendar'))) return;
      } catch {
        setErro('Não deu para guardar o lembrete. Tente de novo.');
        return;
      }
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
      <AbasArea area="coruja" atual="assistente" />
      <header className="cabeca-pagina coruja-cabeca">
        <Coruja tamanho={54} />
        <div>
          <span className="sobretitulo">Coruja</span>
          <h1>Sua assistente</h1>
          <p className="subtitulo">Sabe como está o seu dia, seus estudos e suas fichas. Organiza, lembra, sugere e abre a tela certa. Ela sugere; você decide.</p>
        </div>
      </header>

      <MensagensWhatsApp />

      {ia === undefined && <p className="coruja-pensando" role="status">Procurando a IA…</p>}
      {ia === null && (
        <p className="nota-lateral aviso-ia">{SEM_PERMISSAO}</p>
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
            {f.papel === 'coruja' && temVoz() && (
              <button type="button" className="link-botao discreto" onClick={() => falarCoruja(f.texto)}>Ouvir</button>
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
          {temVoz() && (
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

/** Como levar uma mensagem do WhatsApp para a Coruja. */
function MensagensWhatsApp() {
  return (
    <details className="perguntas avisos-whatsapp">
      <summary>Mensagens do WhatsApp</summary>
      <p className="aviso-pequeno">
        {noAndroid()
          ? <>Mande textos, prints e áudios para <a href="#/responder">Responder com a Coruja</a>. No WhatsApp, use Compartilhar e escolha Centro de Estudos, ou copie e cole.</>
          : <>Cole a mensagem ou escolha um print em <a href="#/responder">Responder com a Coruja</a>. No app Android, dá para mandar áudios também.</>}
      </p>
      <p className="aviso-pequeno">
        Os avisos automáticos, quando chegava mensagem de alguém com ficha, não estão disponíveis nesta versão. Para ter esses avisos, o app
        precisaria ler as notificações do celular, e o Google Play Protect bloqueia a instalação de apps baixados da internet que pedem isso.
      </p>
    </details>
  );
}
