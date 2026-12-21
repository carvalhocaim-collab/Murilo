import { useState } from 'react';
import { cartaoPorId } from '../conteudo';
import { CartaoEstudo } from '../componentes/CartaoEstudo';
import { useEstado } from '../dados/estado';
import { filaRevisoes, Rating, type Grade } from '../dados/srs';

export function Revisoes() {
  const { estados } = useEstado();
  // A fila é fixada ao abrir a tela, para os cartões não trocarem de lugar enquanto você responde.
  const [fila, setFila] = useState(() => filaRevisoes(estados, new Date()).map((e) => e.id));
  const [indice, setIndice] = useState(0);
  const atual = fila[indice] ? cartaoPorId.get(fila[indice]) : undefined;
  const unicos = new Set(fila).size;

  // Reaprendizagem: o cartão errado volta para o fim da fila desta sessão até você acertar.
  function depoisDeResponder(nota: Grade) {
    if (nota === Rating.Again) setFila((f) => [...f, f[indice]]);
    setIndice((i) => i + 1);
  }
  const voltaram = !atual ? filaRevisoes(estados, new Date()) : [];

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Revisões</span>
        <h1>Lembrar sem consultar</h1>
        <p className="subtitulo">
          Os cartões de módulos diferentes vêm misturados, para você aprender a distinguir ideias parecidas.
        </p>
      </header>
      {atual ? (
        <>
          <p className="nota-lateral">
            {indice + 1} de {fila.length}
            {fila.length > unicos && ` (${fila.length - unicos} de volta para reaprender)`}
          </p>
          <CartaoEstudo key={indice} cartao={atual} mostrarModulo onFeito={depoisDeResponder} />
        </>
      ) : (
        <div className="painel">
          {fila.length === 0 ? <p>Nenhuma revisão vencida agora.</p> : <p>Revisões de agora concluídas.</p>}
          {voltaram.length > 0 ? (
            <>
              <p>
                {voltaram.length} {voltaram.length === 1 ? 'cartão já venceu' : 'cartões já venceram'} de novo desde que
                você abriu esta tela.
              </p>
              <button
                type="button"
                className="botao"
                onClick={() => {
                  setFila(voltaram.map((e) => e.id));
                  setIndice(0);
                }}
              >
                Revisar de novo
              </button>
            </>
          ) : (
            <a className="botao" href="#/">
              Voltar ao início
            </a>
          )}
        </div>
      )}
    </div>
  );
}
