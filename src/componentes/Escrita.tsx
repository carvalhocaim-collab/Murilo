import { useState } from 'react';
import { useEstado } from '../dados/estado';
import type { TipoEscrita } from '../dados/db';
import { dataHora } from '../formatos';

/**
 * Campo de escrita com histórico: cada "Salvar versão" guarda uma nova versão datada.
 * Nada é apagado nem sobrescrito.
 */
export function Escrita({
  modulo,
  tipo,
  indice = 0,
  rotulo,
  linhas = 6,
  aoSalvar,
}: {
  modulo: string;
  tipo: TipoEscrita;
  indice?: number;
  rotulo: string;
  linhas?: number;
  aoSalvar?: () => void;
}) {
  const { versoes, escrever } = useEstado();
  const lista = versoes(modulo, tipo, indice);
  const [texto, setTexto] = useState(lista[0]?.texto ?? '');
  const [salvo, setSalvo] = useState(false);
  const id = `escrita-${modulo}-${tipo}-${indice}`;
  const mudou = texto.trim() !== (lista[0]?.texto ?? '').trim();

  async function salvar() {
    await escrever(modulo, tipo, indice, texto);
    setSalvo(true);
    aoSalvar?.();
  }

  return (
    <div className="escrita">
      <label htmlFor={id} className="rotulo">
        {rotulo}
      </label>
      <textarea
        id={id}
        rows={linhas}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setSalvo(false);
        }}
      />
      <div className="acoes">
        <button type="button" className="botao" disabled={!texto.trim() || !mudou} onClick={salvar}>
          Salvar versão
        </button>
        <span className="nota-lateral" role="status">
          {salvo && !mudou
            ? 'Versão salva neste aparelho.'
            : lista[0]
              ? `Última versão: ${dataHora(lista[0].em)}`
              : ''}
        </span>
      </div>
      {lista.length > 1 && (
        <details className="historico">
          <summary>Versões anteriores ({lista.length - 1})</summary>
          <ol>
            {lista.slice(1).map((v) => (
              <li key={v.id}>
                <span className="sobretitulo">{dataHora(v.em)}</span>
                <p className="texto-leitura pre">{v.texto}</p>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
