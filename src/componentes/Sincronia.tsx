import { useEffect, useState } from 'react';
import {
  CRIAR_TOKEN, SINCRONIZOU, criarSincronia, desligarSincronia, entrarNaSincronia, escreverCodigo, lerCodigo, lerSincronia, sincronizar, ultimaSincronia,
} from '../dados/sincronia';
import { dataHora } from '../formatos';

/** Ajustes: ligar a sincronização entre o celular e o computador. */
export function Sincronia() {
  const [codigo, setCodigo] = useState(lerSincronia);
  const [ultima, setUltima] = useState(ultimaSincronia);
  const [texto, setTexto] = useState('');
  const [ocupada, setOcupada] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [aMostra, setAMostra] = useState(false);
  useEffect(() => {
    const f = () => setUltima(ultimaSincronia());
    window.addEventListener(SINCRONIZOU, f);
    return () => window.removeEventListener(SINCRONIZOU, f);
  }, []);

  async function fazer(tarefa: () => Promise<unknown>, pronto: string) {
    setOcupada(true);
    setMensagem('');
    try {
      await tarefa();
      setMensagem(pronto);
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : 'Não deu certo. Tente de novo.');
    } finally {
      setCodigo(lerSincronia());
      setUltima(ultimaSincronia());
      setOcupada(false);
    }
  }

  function ligar() {
    const t = texto.trim();
    const c = lerCodigo(t);
    if (c) fazer(() => entrarNaSincronia(c), 'Pronto. Os dois aparelhos agora têm tudo.').then(() => setTexto(''));
    else if (/^(github_pat_|ghp_)\w+$/.test(t)) fazer(() => criarSincronia(t), 'Pronto. Agora copie o código para o outro aparelho.').then(() => setTexto(''));
    else setMensagem('Isso não parece um token do GitHub nem um código do Rascunho. Copie de novo, inteiro.');
  }

  async function copiar() {
    if (!codigo) return;
    try {
      await navigator.clipboard.writeText(escreverCodigo(codigo));
      setMensagem('Código copiado. Cole em Ajustes no outro aparelho.');
    } catch {
      setAMostra(true);
      setMensagem('Não deu para copiar sozinho. Selecione o código abaixo e copie.');
    }
  }

  return (
    <section className="painel" id="sincronia">
      <h2 className="sobretitulo">Celular e computador juntos</h2>
      {codigo ? (
        <>
          <p>
            Ligado. O app junta os dados ao abrir, ao sair e a cada 5 minutos de uso.
            {ultima && ` Última vez: ${dataHora(ultima)}.`}
          </p>
          <div className="acoes">
            <button type="button" className="botao" disabled={ocupada} onClick={() => fazer(() => sincronizar(), 'Tudo em dia.')}>
              {ocupada ? 'Sincronizando…' : 'Sincronizar agora'}
            </button>
            <button type="button" className="botao-secundario" onClick={copiar}>Copiar o código para outro aparelho</button>
            <button type="button" className="botao-perigo" disabled={ocupada} onClick={() => {
              if (window.confirm('Desligar a sincronização neste aparelho? Seus dados continuam aqui e no GitHub.')) fazer(desligarSincronia, 'Desligada neste aparelho.');
            }}>Desligar</button>
          </div>
          {aMostra && <textarea className="codigo-sincronia" readOnly rows={4} value={escreverCodigo(codigo)} aria-label="Código para outro aparelho" onFocus={(e) => e.target.select()} />}
          <p className="nota-lateral">O código funciona como uma senha: quem tiver ele lê os seus dados. Não mande para ninguém.</p>
        </>
      ) : (
        <>
          <p>
            Junta o progresso, os textos e as fichas dos seus aparelhos, sem apagar o que cada um tem. Os dados ficam na sua conta do GitHub, cifrados: sem o código, ninguém lê.
          </p>
          <ol className="passos-sincronia">
            <li>No primeiro aparelho, <a href={CRIAR_TOKEN} target="_blank" rel="noreferrer">crie um token no GitHub</a>. A permissão “Gists” já vem marcada; role até o fim, toque em “Generate token” e copie.</li>
            <li>Cole o token aqui e ligue. O app mostra um código.</li>
            <li>No outro aparelho, cole esse código nesta mesma tela.</li>
          </ol>
          <label className="rotulo" htmlFor="codigo-sincronia">Token do GitHub ou código do outro aparelho</label>
          <input id="codigo-sincronia" type="password" autoComplete="off" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <div className="acoes">
            <button type="button" className="botao" disabled={ocupada || !texto.trim()} onClick={ligar}>{ocupada ? 'Ligando…' : 'Ligar'}</button>
          </div>
        </>
      )}
      <p role="status" className="nota-lateral">{mensagem}</p>
    </section>
  );
}
