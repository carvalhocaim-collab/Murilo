import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  abrirNoClaude, acompanharPedido, guardarAnonimo, querAnonimo, copiarPergunta, desistirDoPedido, entregarResposta, lerCopiado, ouvirCompartilhada, pedidoAtual,
  type PedidoAoClaude,
} from '../dados/ponteClaude';
import { Coruja } from './Templo';
import './ponteClaude.css';

/** A janela que leva a pergunta ao app do Claude e recebe a resposta. Fica montada no App. */
export function PonteClaude() {
  const p = useSyncExternalStore(acompanharPedido, pedidoAtual);
  return p ? <Janela key={p.id} p={p} /> : null;
}

function Janela({ p }: { p: PedidoAoClaude }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [abriu, setAbriu] = useState(false);
  const [aviso, setAviso] = useState('');
  const [aMao, setAMao] = useState(false);
  const [texto, setTexto] = useState('');
  const [anonimo, setAnonimo] = useState(querAnonimo);
  const semVolta = p.volta === 'nada';
  const comAnonimo = anonimo && !p.imagem;

  useEffect(() => { janela.current?.showModal(); }, []);
  useEffect(() => ouvirCompartilhada((t) => setAviso(entregarResposta(t) ?? '')), []);
  // Trocar de tela com o botão de voltar do celular também fecha a janela.
  useEffect(() => {
    window.addEventListener('hashchange', desistirDoPedido);
    return () => window.removeEventListener('hashchange', desistirDoPedido);
  }, []);

  async function abrir() {
    setAviso('');
    setAbriu(true);
    try {
      await abrirNoClaude(p, comAnonimo);
    } catch {
      setAviso('Não consegui abrir o Claude. Toque em “Copiar a pergunta”, abra o Claude e cole lá.');
    }
  }
  async function copiar() {
    try {
      await copiarPergunta(p.texto);
      setAviso('Pergunta copiada. No Claude, segure o dedo no campo de mensagem e toque em Colar.');
    } catch {
      setAviso('Este navegador não deixou copiar.');
    }
  }
  async function colar() {
    let copiado: string;
    try {
      copiado = await lerCopiado();
    } catch {
      setAMao(true);
      setAviso('Não consegui ler o que você copiou. Cole a resposta no campo abaixo.');
      return;
    }
    setAviso(entregarResposta(copiado) ?? '');
  }

  return (
    <dialog ref={janela} className="ponte" aria-labelledby="t-ponte" onCancel={(e) => { e.preventDefault(); desistirDoPedido(); }}>
      <div className="ponte-cabeca">
        <Coruja tamanho={36} />
        <h2 id="t-ponte" className="titulo-secao">{semVolta ? 'Continuar no Claude' : 'Perguntar no Claude'}</h2>
      </div>
      <p className="nota-lateral">Usa a sua conta do Claude. Não precisa de chave nem tem cobrança à parte.</p>
      <ol className="ponte-passos">
        <li>
          {comAnonimo
            ? <p>A pergunta já fica copiada. No Claude, toque no fantasma no alto da tela para abrir um chat anônimo, segure o dedo no campo de mensagem, cole e envie.</p>
            : <p>{p.imagem ? 'O print e a pergunta já vão prontos.' : 'A pergunta já vai pronta.'} No Claude, confira e toque em enviar.</p>}
          <button type="button" className={abriu && !semVolta ? 'botao-secundario' : 'botao'} onClick={abrir}>{abriu ? 'Abrir o Claude de novo' : 'Abrir no Claude'}</button>
        </li>
        {!semVolta && (
          <li>
            <p>Quando ele responder, toque em copiar embaixo da resposta e volte aqui.</p>
            <button type="button" className={abriu ? 'botao' : 'botao-secundario'} onClick={colar}>Colar a resposta</button>
          </li>
        )}
      </ol>
      <label className="linha-check ponte-anonimo">
        <input type="checkbox" checked={anonimo} onChange={(e) => { setAnonimo(e.target.checked); guardarAnonimo(e.target.checked); }} />
        Usar chat anônimo (não fica no seu histórico do Claude)
      </label>
      {anonimo && (
        <p className="nota-lateral">
          {p.imagem ? 'Com print, a pergunta vai direto e abre um chat normal. ' : ''}
          O chat anônimo some do histórico, mas o Claude ainda o guarda por 30 dias. Se não aparecer o fantasma, é só apagar a conversa depois.
        </p>
      )}
      {aviso && <p className="ponte-aviso" role="status">{aviso}</p>}
      {aMao && (
        <form onSubmit={(e) => { e.preventDefault(); setAviso(entregarResposta(texto) ?? ''); }}>
          <label className="rotulo" htmlFor="ponte-resposta">Resposta do Claude</label>
          <textarea id="ponte-resposta" rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button type="submit" className="botao-secundario" disabled={!texto.trim()}>Usar esta resposta</button>
        </form>
      )}
      {p.volta === 'texto' && <p className="nota-lateral">Se preferir, continue a conversa lá mesmo e feche esta janela.</p>}
      <div className="ponte-fim">
        <button type="button" className="link-botao" onClick={copiar}>Copiar a pergunta</button>
        {!semVolta && !aMao && <button type="button" className="link-botao" onClick={() => setAMao(true)}>Colar à mão</button>}
        <button type="button" className="link-botao" onClick={desistirDoPedido}>Fechar</button>
      </div>
    </dialog>
  );
}
