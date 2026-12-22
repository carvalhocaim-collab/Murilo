import { AbasArea } from '../componentes/Dividir';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Coruja } from '../componentes/Templo';
import { erroIA, useIA } from '../dados/ia';
import { pegarCompartilhado } from '../dados/compartilhado';
import type { Pessoa } from '../dados/relacoes';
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

const OBJETIVOS = ['Aceitar', 'Recusar com carinho', 'Puxar assunto', 'Pedir desculpa', 'Consolar', 'Marcar um encontro'];

/** Responder com a Coruja: a mensagem que chegou + a ficha da pessoa = três sugestões. Você escolhe e envia. */
export function Responder({ pessoaId }: { pessoaId?: string }) {
  const { pessoas, salvar } = usePessoas();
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
  const parar = useRef<AbortController | null>(null);

  // Texto compartilhado do WhatsApp ou de uma notificação
  useEffect(() => {
    const c = pegarCompartilhado();
    if (c) {
      setBruto(c.texto);
      if (c.de) setRemetente(c.de);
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
    if (!ia || !mensagem || ocupado) return;
    salvarMeuJeito(meuJeito);
    setOcupado(true);
    setErro('');
    setRes(null);
    setGuardados(new Set());
    parar.current = new AbortController();
    try {
      const v = await ia.json(promptResposta({ pessoa, remetente: nomeDetectado, mensagem, objetivo, meuJeito }), { modelTier: 'default', signal: parar.current.signal });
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
          <p className="subtitulo">Cole ou compartilhe a mensagem que chegou. A Coruja lê a ficha da pessoa e sugere três respostas no seu jeito. Ela não envia nada: você escolhe, edita e manda.</p>
        </div>
      </header>

      <section className="painel">
        <label htmlFor="msg-recebida" className="sobretitulo">Mensagem que chegou</label>
        <textarea
          id="msg-recebida" rows={4} value={bruto} onChange={(e) => { setBruto(e.target.value); setRemetente(''); }}
          placeholder={'Cole aqui. Ex.: "Rafa: bora no cinema sábado?"'}
        />
        <p className="aviso-pequeno">
          Dica: no WhatsApp, segure a mensagem, toque em ⋮ e em Compartilhar (ou Copiar). Com o app instalado no Android, “Rascunho” aparece na lista de compartilhar.
        </p>

        <label htmlFor="msg-pessoa" className="sobretitulo">Quem mandou</label>
        <select id="msg-pessoa" value={escolhida} onChange={(e) => setEscolhida(e.target.value)}>
          <option value="">{nomeDetectado ? `${nomeDetectado} (sem ficha)` : 'Sem ficha'}</option>
          {ordenadas.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
        </select>
        {pessoa
          ? <p className="aviso-pequeno">A Coruja vai usar a ficha de {pessoa.nome}: o que disse, gostos, o que evitar, datas e últimas conversas.</p>
          : nomeDetectado && <p className="aviso-pequeno">Não achei ficha de “{nomeDetectado}”. As sugestões serão mais genéricas. <a href="#/relacoes">Criar ficha</a></p>}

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
          <p className="nota-lateral aviso-ia">Para sugerir respostas, a Coruja precisa da IA: funciona dentro do Claude ou com a sua chave da Anthropic em <a href="#/ajustes">Ajustes</a>.</p>
        )}
        <div className="coruja-acoes">
          {ocupado
            ? <button type="button" className="botao-secundario" onClick={() => parar.current?.abort()}>Parar</button>
            : <button type="button" className="botao" disabled={!ia || !mensagem} onClick={sugerir}>Sugerir respostas</button>}
        </div>
        {ocupado && <p className="coruja-pensando" role="status">A Coruja está lendo a mensagem e a ficha…</p>}
        {erro && <p className="erro-coruja" role="alert">{erro}</p>}
      </section>

      {res && (
        <section className="painel" aria-labelledby="t-sugestoes">
          <h2 id="t-sugestoes" className="sobretitulo">O que a Coruja leu</h2>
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
        A mensagem e a ficha são enviadas à IA só para gerar as sugestões; telefones, e-mails e números de documento são tirados antes. Nada fica guardado fora deste aparelho.
      </p>
    </div>
  );
}
