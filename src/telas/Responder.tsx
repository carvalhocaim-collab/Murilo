import { AbasArea } from '../componentes/Dividir';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Coruja } from '../componentes/Templo';
import { parecePrint, pegarArquivoCompartilhado, prepararImagem, quadrosDoVideo, tipoDoArquivo, transcrever } from '../dados/anexo';
import { SEM_PERMISSAO } from '../dados/coruja';
import { erroIA, useIA, type Imagem } from '../dados/ia';
import { noAndroid } from '../dados/nativo';
import { pegarCompartilhado } from '../dados/compartilhado';
import { adicionarExemplo } from '../dados/jeitoFalar';
import { novoId, type Pessoa } from '../dados/relacoes';
import {
  acharPessoa,
  anotarNaFicha,
  lerMeuJeito,
  lerRecebida,
  lerSugestoes,
  linkWhatsApp,
  promptResposta,
  ROTULO_DESTINO,
  salvarMeuJeito,
  type Sugestoes,
} from '../dados/superCoruja';
import { usePessoas } from './Relacoes';
import { useEscondidas } from '../dados/esconder';

const OBJETIVOS = ['Aceitar', 'Recusar com carinho', 'Puxar assunto', 'Pedir desculpa', 'Consolar', 'Marcar um encontro'];

/** Responder com a Coruja: a mensagem que chegou + a ficha da pessoa = três sugestões. Você escolhe e envia. */
export function Responder({ pessoaId }: { pessoaId?: string }) {
  const { pessoas: todas, salvar } = usePessoas();
  // Relações escondidas: a Coruja não vê nem cita as fichas
  const escondidas = useEscondidas();
  const pessoas = escondidas ? todas && [] : todas;
  const ia = useIA();
  const [bruto, setBruto] = useState('');
  const [remetente, setRemetente] = useState('');
  const [escolhida, setEscolhida] = useState<string>(pessoaId ?? '');
  const [objetivo, setObjetivo] = useState('');
  const [meuJeito, setMeuJeito] = useState(lerMeuJeito);
  const [res, setRes] = useState<Sugestoes | null>(null);
  const [editadas, setEditadas] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(-1);
  const [guardados, setGuardados] = useState<Set<number>>(new Set());
  const [print, setPrint] = useState<Imagem | null>(null);
  /** o que é a imagem: print de conversa, foto que a pessoa mandou ou quadros de um vídeo */
  const [midia, setMidia] = useState<'print' | 'foto' | 'video'>('print');
  const [segundos, setSegundos] = useState(0);
  const [preparando, setPreparando] = useState('');
  const [deAudio, setDeAudio] = useState(false);
  const [exemploGuardado, setExemploGuardado] = useState(false);
  const parar = useRef<AbortController | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);

  /** Print vai para a IA junto do pedido; áudio e arquivo de texto viram texto no campo, para conferir antes. */
  async function trazer(f: File) {
    setErro('');
    setRes(null);
    const tipo = tipoDoArquivo(f);
    if (!tipo) { setErro('A Coruja abre prints, fotos, vídeos, áudios e arquivos de texto.'); return; }
    setPreparando(tipo === 'audio' ? 'Transformando o áudio em texto no seu celular. Na primeira vez pode demorar mais…' : tipo === 'video' ? 'Separando quatro momentos do vídeo…' : 'Abrindo o arquivo…');
    try {
      if (tipo === 'video') {
        const q = await quadrosDoVideo(f);
        setPrint({ tipo: q.tipo, dados: q.dados });
        setSegundos(q.segundos);
        setMidia('video');
      } else if (tipo === 'imagem') {
        const img = await prepararImagem(f);
        const dims = await createImageBitmap(f).then((b) => { const d = [b.width, b.height]; b.close(); return d; }).catch(() => [1, 2]);
        setPrint(img);
        setMidia(parecePrint(dims[0], dims[1]) ? 'print' : 'foto');
      } else {
        const t = tipo === 'audio' ? await transcrever(f) : await f.text();
        setBruto((b) => (b.trim() ? `${b.trim()}\n${t}` : t));
        setRemetente('');
        setDeAudio(tipo === 'audio');
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível abrir o arquivo.');
    } finally {
      setPreparando('');
      if (arquivo.current) arquivo.current.value = '';
    }
  }

  // O que veio pelo Compartilhar do WhatsApp
  useEffect(() => {
    const c = pegarCompartilhado();
    if (c) {
      setBruto(c.texto);
      if (c.de) setRemetente(c.de);
      if (c.arquivo) {
        pegarArquivoCompartilhado(c.arquivo).catch(() => null).then((f) => {
          if (f) return trazer(f);
          setErro('Não foi possível abrir o que você compartilhou. O arquivo pode ser grande demais; o limite é 16 MB.');
        });
      }
    }
    return () => parar.current?.abort();
  }, []);

  const lida = useMemo(() => lerRecebida(bruto), [bruto]);
  const nomeDetectado = remetente || lida.remetente;
  // Quando a mensagem traz um nome que bate com uma ficha, escolhe a ficha sozinho (você pode trocar).
  useEffect(() => {
    if (!pessoas || pessoaId) return;
    const p = nomeDetectado ? acharPessoa(nomeDetectado, pessoas) : undefined;
    if (p) setEscolhida(p.id);
  }, [nomeDetectado, pessoas, pessoaId]);

  if (!pessoas) return <div className="carregando" role="status">Abrindo…</div>;
  const pessoa: Pessoa | undefined = pessoas.find((p) => p.id === escolhida);
  const ordenadas = [...pessoas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  const mensagem = (remetente ? bruto : lida.texto).trim();

  async function sugerir() {
    if (!ia || (!mensagem && !print) || ocupado) return;
    salvarMeuJeito(meuJeito);
    setOcupado(true);
    setErro('');
    setRes(null);
    setGuardados(new Set());
    setExemploGuardado(false);
    parar.current = new AbortController();
    try {
      const v = await ia.json(promptResposta({ pessoa, remetente: nomeDetectado, mensagem, print: !!print, midia, objetivo, meuJeito }), { modelTier: 'default', signal: parar.current.signal, ...(print ? { imagem: print } : {}) });
      const s = lerSugestoes(v);
      if (!s) throw new Error('A Coruja não devolveu sugestões desta vez. Tente de novo.');
      setRes(s);
      setEditadas(s.respostas.map((r) => r.texto));
    } catch (e) {
      if ((e as { name?: string })?.name !== 'AbortError') setErro(erroIA(e));
    } finally {
      setOcupado(false);
    }
  }

  async function copiar(i: number) {
    try {
      await navigator.clipboard.writeText(editadas[i]);
      setCopiado(i);
    } catch { /* sem área de transferência */ }
  }

  /** Guarda a mensagem como exemplo do jeito de falar da pessoa (na ficha). */
  async function guardarExemplo() {
    if (!pessoa || !res) return;
    // de foto ou vídeo, "lido" é uma descrição, não o jeito de falar da pessoa
    const t = print ? (midia === 'print' ? res.lido : mensagem) : mensagem;
    if (!t.trim()) return;
    await salvar({ ...pessoa, jeito: adicionarExemplo(pessoa.jeito, t, print ? 'print' : deAudio ? 'audio' : 'texto', novoId()) });
    setExemploGuardado(true);
  }

  async function guardar(i: number) {
    if (!pessoa || !res) return;
    const g = res.guardar[i];
    await salvar(anotarNaFicha(pessoa, g.destino, g.texto));
    setGuardados((s) => new Set(s).add(i));
  }

  return (
    <div className="pagina estreita responder">
      <AbasArea area="coruja" atual="responder" />
      <header className="cabeca-pagina coruja-cabeca">
        <Coruja tamanho={54} />
        <div>
          <span className="sobretitulo">Coruja</span>
          <h1>Responder com a Coruja</h1>
          <p className="subtitulo">Traga o que chegou: texto, print, foto, vídeo ou áudio. A Coruja lê a ficha da pessoa e sugere três respostas no seu jeito. Ela não envia nada: você escolhe, edita e manda.</p>
        </div>
      </header>

      <section className="painel">
        <label htmlFor="msg-recebida" className="sobretitulo">Mensagem que chegou</label>
        <textarea
          id="msg-recebida" rows={4} value={bruto} onChange={(e) => { setBruto(e.target.value); setRemetente(''); setDeAudio(false); }}
          placeholder={'Cole aqui. Ex.: "Rafa: bora no cinema sábado?"'}
        />
        {deAudio && <p className="aviso-pequeno">Este texto veio do áudio. O celular pode ter entendido alguma palavra errada: confira antes de pedir as respostas.</p>}
        <div className="coruja-acoes">
          <label className="botao-secundario">
            {noAndroid() ? 'Escolher print, foto, vídeo ou áudio' : 'Escolher print, foto ou vídeo'}
            <input
              ref={arquivo} type="file" className="escondido" disabled={!!preparando || ocupado}
              accept={noAndroid() ? 'image/*,video/*,audio/*,.opus,.ogg,text/plain' : 'image/*,video/*,text/plain'}
              onChange={(e) => e.target.files?.[0] && trazer(e.target.files[0])}
            />
          </label>
        </div>
        {preparando && <p className="coruja-pensando" role="status">{preparando}</p>}
        {print && (
          <figure className="print-recebido">
            <img src={`data:${print.tipo};base64,${print.dados}`} alt={midia === 'video' ? 'Quatro momentos do vídeo' : midia === 'foto' ? 'Foto que você escolheu' : 'Print que você escolheu'} />
            <figcaption>
              {midia !== 'video' && (
                <span className="midia-escolha" role="group" aria-label="O que é a imagem">
                  <button type="button" className={`filtro${midia === 'print' ? ' ativo' : ''}`} aria-pressed={midia === 'print'} onClick={() => setMidia('print')}>Print da conversa</button>
                  <button type="button" className={`filtro${midia === 'foto' ? ' ativo' : ''}`} aria-pressed={midia === 'foto'} onClick={() => setMidia('foto')}>Foto que a pessoa mandou</button>
                </span>
              )}
              {midia === 'video' && <span className="bloco">Vídeo{segundos ? ` de ${segundos} s` : ''}: vão quatro momentos dele, sem o som. Se falam algo importante, escreva acima.</span>}
              {midia === 'foto' && <span className="bloco">Se a pessoa escreveu algo junto da foto, escreva acima.</span>}
              {ia && !ia.veImagem
                ? 'Aqui a Coruja não consegue ver imagens: isso só funciona no app do celular. Você pode escrever a mensagem acima.'
                : `${midia === 'print' ? 'O print vai inteiro' : 'A imagem vai'} para o Claude. ${midia === 'print' ? 'Corte antes o que não quiser mostrar, como telefones.' : 'Mande só o que a pessoa não se importaria de ver mostrado.'}`}{' '}
              <button type="button" className="link-botao" onClick={() => { setPrint(null); setMidia('print'); }}>Tirar {midia === 'video' ? 'o vídeo' : midia === 'foto' ? 'a foto' : 'o print'}</button>
            </figcaption>
          </figure>
        )}
        <p className="aviso-pequeno">
          Dica: no WhatsApp, segure a mensagem, a foto, o vídeo ou o áudio e toque em Compartilhar.{' '}
          {noAndroid() ? 'Escolha “Centro de Estudos” na lista.' : 'Com o app instalado no Android, ele aparece na lista.'} Se não houver Compartilhar, copie e cole.
        </p>

        <label htmlFor="msg-pessoa" className="sobretitulo">Quem mandou</label>
        <select id="msg-pessoa" value={escolhida} onChange={(e) => setEscolhida(e.target.value)}>
          <option value="">{nomeDetectado ? `${nomeDetectado} (sem ficha)` : 'Sem ficha'}</option>
          {ordenadas.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
        </select>
        {pessoa
          ? <p className="aviso-pequeno">A Coruja vai usar a ficha de {pessoa.nome}: o que disse, gostos, o que evitar, datas e últimas conversas.</p>
          : nomeDetectado && !escondidas && <p className="aviso-pequeno">Não achei ficha de “{nomeDetectado}”. As sugestões serão mais genéricas. <a href="#/relacoes">Criar ficha</a></p>}

        <label htmlFor="msg-objetivo" className="sobretitulo">O que você quer com a resposta (opcional)</label>
        <input id="msg-objetivo" type="text" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} placeholder="Ex.: aceitar, mas só depois das 18h" />
        <div className="coruja-atalhos">
          {OBJETIVOS.map((o) => (
            <button key={o} type="button" className="chip-botao" aria-pressed={objetivo === o} onClick={() => setObjetivo(objetivo === o ? '' : o)}>{o}</button>
          ))}
        </div>

        <details className="perguntas">
          <summary>Meu jeito de escrever {meuJeito ? '(guardado)' : ''}</summary>
          <p className="aviso-pequeno">Cole duas ou três mensagens suas, do jeito que você escreve. A Coruja imita o tom. Fica só neste aparelho.</p>
          <textarea rows={3} value={meuJeito} onChange={(e) => setMeuJeito(e.target.value)} placeholder="Ex.: kkkk mano bora sim, chego lá umas 7" aria-label="Exemplos do seu jeito de escrever" />
        </details>

        {ia === null && (
          <p className="nota-lateral aviso-ia">{SEM_PERMISSAO}</p>
        )}
        <div className="coruja-acoes">
          {ocupado
            ? <button type="button" className="botao-secundario" onClick={() => parar.current?.abort()}>Parar</button>
            : <button type="button" className="botao" disabled={!ia || !!preparando || (print ? !ia.veImagem : !mensagem)} onClick={sugerir}>Sugerir respostas</button>}
        </div>
        {ocupado && <p className="coruja-pensando" role="status">A Coruja está lendo a mensagem e a ficha…</p>}
        {erro && <p className="erro-coruja" role="alert">{erro}</p>}
      </section>

      {res && (
        <section className="painel" aria-labelledby="t-sugestoes">
          <h2 id="t-sugestoes" className="sobretitulo">O que a Coruja leu</h2>
          {res.lido && <p><strong>{midia === 'print' ? 'No print' : midia === 'video' ? 'No vídeo' : 'Na foto'}:</strong> {res.lido}</p>}
          {res.fato && <p className="coruja-marca marca-fato"><span className="coruja-selo">Fato</span> {res.fato}</p>}
          {res.hipotese && <p className="coruja-marca marca-hipotese"><span className="coruja-selo">Hipótese</span> {res.hipotese}</p>}
          {res.cuidado && <p className="coruja-marca marca-correcao"><span className="coruja-selo">Cuidado</span> {res.cuidado}</p>}

          <h2 className="sobretitulo">Sugestões</h2>
          <ul className="lista-respostas">
            {res.respostas.map((r, i) => (
              <li key={i} className="resposta-sugerida">
                <span className="chip-tipo">{r.tom}</span>
                <textarea rows={3} value={editadas[i] ?? ''} aria-label={`Sugestão ${r.tom}`} onChange={(e) => setEditadas((l) => l.map((x, j) => (j === i ? e.target.value : x)))} />
                <span className="botoes-nota">
                  <button type="button" className="botao-secundario" onClick={() => copiar(i)}>{copiado === i ? 'Copiado' : 'Copiar'}</button>
                  <a className="botao" href={linkWhatsApp(editadas[i] ?? '')} target="_blank" rel="noreferrer">Abrir no WhatsApp</a>
                </span>
              </li>
            ))}
          </ul>
          <p className="aviso-pequeno">“Abrir no WhatsApp” leva o texto pronto; você escolhe a conversa e toca em enviar.</p>

          {pessoa && (print ? (midia === 'print' ? res.lido : mensagem) : mensagem) && (
            <div className="guardar-jeito">
              <span>Guardar esta mensagem para o app aprender o jeito de {pessoa.nome.split(/\s+/)[0]} escrever?</span>
              <button type="button" className="link-botao" disabled={exemploGuardado} onClick={guardarExemplo}>{exemploGuardado ? 'Guardada no Jeito de falar' : 'Guardar'}</button>
            </div>
          )}

          {pessoa && res.guardar.length > 0 && (
            <>
              <h2 className="sobretitulo">Guardar na ficha de {pessoa.nome}?</h2>
              <ul className="lista-guardar">
                {res.guardar.map((g, i) => (
                  <li key={i}>
                    <span><strong>{ROTULO_DESTINO[g.destino]}:</strong> {g.texto}</span>
                    <button type="button" className="link-botao" disabled={guardados.has(i)} onClick={() => guardar(i)}>{guardados.has(i) ? 'Guardado' : 'Guardar'}</button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      <p className="aviso-pequeno">
        A mensagem e a ficha são enviadas à IA só para gerar as sugestões; telefones, e-mails e números de documento são tirados do texto antes. O áudio vira texto no próprio celular e não é enviado. Nada fica guardado fora deste aparelho.
      </p>
    </div>
  );
}
