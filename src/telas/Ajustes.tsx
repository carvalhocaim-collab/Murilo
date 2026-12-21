import { useRef, useState } from 'react';
import { PlanoRotina } from '../componentes/PlanoRotina';
import { lerChave, salvarChave } from '../dados/coruja';
import { apagarTudo, exportar, importar, lerCopia } from '../dados/db';
import { useEstado } from '../dados/estado';
import { dataHora } from '../formatos';

export function Ajustes() {
  const { ajustes, mudarAjustes, recarregar, estados, escritas } = useEstado();
  const [mensagem, setMensagem] = useState('');
  const arquivo = useRef<HTMLInputElement>(null);

  async function baixar() {
    const texto = await exportar();
    const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `rascunho-copia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMensagem('Cópia baixada. Guarde o arquivo num lugar seguro.');
  }

  async function restaurar(f: File) {
    try {
      const texto = await f.text();
      const copia = lerCopia(texto);
      const ok = window.confirm(
        `Restaurar a cópia de ${dataHora(copia.exportadoEm)}? ` +
          `Ela tem ${copia.cartoes.length} cartões estudados, ${copia.escritas.length} textos e ${copia.pessoas.length} fichas de Relações. ` +
          `Os dados atuais deste aparelho (${estados.size} cartões, ${escritas.length} textos) serão substituídos.`,
      );
      if (!ok) return;
      await importar(texto);
      await recarregar();
      setMensagem('Cópia restaurada.');
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : 'Não foi possível ler o arquivo.');
    } finally {
      if (arquivo.current) arquivo.current.value = '';
    }
  }

  async function apagar() {
    if (!window.confirm('Apagar todo o progresso, todos os textos e as fichas de Relações deste aparelho? Isso não pode ser desfeito. Baixe uma cópia antes, se quiser guardar.')) return;
    await apagarTudo();
    await recarregar();
    setMensagem('Dados apagados.');
  }

  return (
    <div className="pagina estreita">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Ajustes</span>
        <h1>Do seu jeito</h1>
      </header>

      <ChaveCoruja />

      <section className="painel" id="rotina">
        <h2 className="sobretitulo">Plano de estudo</h2>
        <PlanoRotina />
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Leitura</h2>
        <fieldset className="opcoes">
          <legend>Tema</legend>
          {(
            [
              ['auto', 'Igual ao aparelho'],
              ['claro', 'Claro (pergaminho)'],
              ['escuro', 'Escuro (vaso)'],
            ] as const
          ).map(([v, r]) => (
            <label key={v}>
              <input type="radio" name="tema" checked={ajustes.tema === v} onChange={() => mudarAjustes({ tema: v })} />
              {r}
            </label>
          ))}
        </fieldset>
        <label className="rotulo" htmlFor="escala">
          Tamanho da letra: {Math.round(ajustes.escala * 100)}%
        </label>
        <input
          id="escala"
          type="range"
          min={0.85}
          max={1.4}
          step={0.05}
          value={ajustes.escala}
          onChange={(e) => mudarAjustes({ escala: +e.target.value })}
        />
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Revisões</h2>
        <label className="rotulo" htmlFor="retencao">
          Meta de lembrança
        </label>
        <select id="retencao" value={ajustes.retencao} onChange={(e) => mudarAjustes({ retencao: +e.target.value })}>
          <option value={0.85}>85%: menos revisões, mais esquecimento</option>
          <option value={0.9}>90%: equilíbrio (recomendado)</option>
          <option value={0.95}>95%: mais revisões, menos esquecimento</option>
        </select>
        <p className="nota-lateral">
          O algoritmo FSRS marca cada revisão para quando a chance de você lembrar cair até essa meta.
        </p>
        <label className="rotulo" htmlFor="novos">
          Cartões novos por dia
        </label>
        <input
          id="novos"
          type="number"
          min={1}
          max={40}
          value={ajustes.novosPorDia}
          onChange={(e) => mudarAjustes({ novosPorDia: Math.max(1, Math.min(40, +e.target.value || 1)) })}
        />
        <p className="nota-lateral">Cada cartão novo gera algumas revisões nas semanas seguintes.</p>
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Seus dados</h2>
        <p>
          Tudo fica guardado só neste aparelho, sem conta e sem servidor. O progresso do celular e o do computador não se
          sincronizam sozinhos: para levar de um para o outro, baixe a cópia num e restaure no outro.
        </p>
        <div className="acoes">
          <button type="button" className="botao" onClick={baixar}>
            Baixar cópia de segurança
          </button>
          <label className="botao-secundario">
            Restaurar cópia
            <input
              ref={arquivo}
              type="file"
              accept="application/json,.json"
              className="escondido"
              onChange={(e) => e.target.files?.[0] && restaurar(e.target.files[0])}
            />
          </label>
        </div>
        <p role="status" className="nota-lateral">
          {mensagem}
        </p>
        <button type="button" className="botao-perigo" onClick={apagar}>
          Apagar tudo deste aparelho
        </button>
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Instalar</h2>
        <p>
          No celular, abra o menu do navegador e escolha “Adicionar à tela inicial” (ou “Instalar app”). No computador,
          use o ícone de instalar na barra de endereço. Depois de aberto uma vez, o app funciona sem internet.
        </p>
      </section>
    </div>
  );
}

function ChaveCoruja() {
  const [tem, setTem] = useState(() => !!lerChave());
  return (
    <section className="painel" id="coruja">
      <h2 className="sobretitulo">Coruja, a professora IA</h2>
      {tem ? (
        <>
          <p>A chave da Anthropic está guardada neste aparelho. Ela não entra na cópia de segurança.</p>
          <button type="button" className="botao-perigo" onClick={() => { salvarChave(''); setTem(false); }}>Apagar a chave</button>
        </>
      ) : (
        <p>A Coruja ainda não está ligada. <a href="#/coruja">Ligar a Coruja</a></p>
      )}
    </section>
  );
}
