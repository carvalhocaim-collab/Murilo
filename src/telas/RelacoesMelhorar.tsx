import { useState } from 'react';
import { erroIA, useIA } from '../dados/ia';
import { lerMelhoria, lerRascunho, pedidoMelhorar, type Melhoria } from '../dados/melhorar';
import type { Pessoa } from '../dados/relacoes';
import { tocar } from '../dados/sons';

/** Melhorar a mensagem antes de mandar. O rascunho não é guardado. */
export function MelhorarMensagem({ p }: { p: Pessoa }) {
  const ia = useIA();
  const nome = p.nome.split(/\s+/)[0];
  const [rascunho, setRascunho] = useState('');
  const [recebida, setRecebida] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [res, setRes] = useState<Melhoria | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(-1);
  const avisos = lerRascunho(rascunho, p, recebida);

  async function melhorar() {
    if (!ia || !rascunho.trim()) return;
    setOcupado(true);
    setErro('');
    setRes(null);
    try {
      const r = lerMelhoria(await ia.json(pedidoMelhorar(p, rascunho, recebida, objetivo), { modelTier: 'default' }));
      if (!r) throw new Error('A IA não devolveu sugestões desta vez. Tente de novo.');
      setRes(r);
      tocar('acerto');
    } catch (e) {
      setErro(e instanceof Error && !('status' in e) ? e.message : erroIA(e));
    } finally {
      setOcupado(false);
    }
  }

  async function copiar(t: string, i: number) {
    try { await navigator.clipboard.writeText(t); setCopiado(i); } catch { /* sem área de transferência */ }
  }

  return (
    <section className="painel melhorar" id="melhorar-mensagem" aria-labelledby="t-melhorar">
      <h2 id="t-melhorar" className="sobretitulo">Melhorar minha mensagem</h2>
      <p className="nota-lateral">
        Escreva o que você vai mandar para {nome}. O app sugere ajustes com base no que sabe de {nome} (como escreve, do que gosta, o que já funcionou), mantendo o seu jeito. O rascunho não fica guardado.
      </p>
      <label className="rotulo" htmlFor={`melhorar-${p.id}`}>O que você vai mandar</label>
      <textarea id={`melhorar-${p.id}`} rows={3} value={rascunho} onChange={(e) => { setRascunho(e.target.value); setRes(null); }} placeholder={`Ex.: ${nome}, bora jogar hoje?`} />
      <details className="perguntas">
        <summary>Dar mais contexto (opcional)</summary>
        <label className="rotulo" htmlFor={`recebida-${p.id}`}>O que {nome} mandou antes</label>
        <textarea id={`recebida-${p.id}`} rows={2} value={recebida} onChange={(e) => setRecebida(e.target.value)} placeholder="Cole a última mensagem, se for uma resposta." />
        <label className="rotulo" htmlFor={`objetivo-${p.id}`}>O que você quer com a mensagem</label>
        <input id={`objetivo-${p.id}`} type="text" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} placeholder="Ex.: chamar para sair, pedir desculpas, animar" autoComplete="off" />
      </details>

      {avisos.length > 0 && (
        <ul className="avisos-rascunho" aria-live="polite">
          {avisos.map((a) => <li key={a.texto} className={`aviso-${a.tipo}`}>{a.tipo === 'bom' ? '✓ ' : '! '}{a.texto}</li>)}
        </ul>
      )}

      {ia && (
        <div className="acoes">
          <button type="button" className="botao" disabled={!rascunho.trim() || ocupado} onClick={melhorar}>
            {ocupado ? 'Pensando…' : ia.deFora ? 'Melhorar no Claude' : 'Melhorar com a IA'}
          </button>
        </div>
      )}
      {ia && <p className="nota-lateral">Vai para a IA: o rascunho, o contexto que você escreveu e um resumo da ficha de {nome}, sem CPF, telefone e e-mail. A conversa importada não vai.</p>}
      {erro && <p className="nota-lateral" role="alert">{erro}</p>}

      {res && (
        <div className="versoes" aria-live="polite">
          {res.versoes.map((v, i) => (
            <div key={i} className="versao">
              <span className="sobretitulo">{i === 0 ? 'Perto do seu' : 'Um pouco mais caprichada'}</span>
              <p className="versao-texto">{v.texto}</p>
              {v.porque && <span className="nota-lateral">{v.porque}</span>}
              <span className="botoes-nota">
                <button type="button" className="botao-secundario" onClick={() => copiar(v.texto, i)}>{copiado === i ? 'Copiado' : 'Copiar'}</button>
                <button type="button" className="link-botao" onClick={() => { setRascunho(v.texto); setRes(null); }}>Editar a partir desta</button>
              </span>
            </div>
          ))}
          {res.dica && <p className="nota-lateral">{res.dica}</p>}
          <p className="nota-lateral">São sugestões. Mande só o que soar como você.</p>
        </div>
      )}
    </section>
  );
}
