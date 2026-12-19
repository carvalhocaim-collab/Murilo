import { useState } from 'react';
import { cartaoPorId } from '../conteudo';
import { CartaoEstudo } from '../componentes/CartaoEstudo';
import { useEstado } from '../dados/estado';
import { filaRevisoes } from '../dados/srs';

export function Revisoes() {
  const { estados } = useEstado();
  // A fila é fixada ao abrir a tela, para os cartões não trocarem de lugar enquanto você responde.
  const [fila, setFila] = useState(() => filaRevisoes(estados, new Date()).map((e) => e.id));
  const [indice, setIndice] = useState(0);
  const atual = fila[indice] ? cartaoPorId.get(fila[indice]) : undefined;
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
          </p>
          <CartaoEstudo cartao={atual} mostrarModulo onFeito={() => setIndice((i) => i + 1)} />
        </>
      ) : (
        <div className="painel">
          {fila.length === 0 ? <p>Nenhuma revisão vencida agora.</p> : <p>Revisões de agora concluídas.</p>}
          {voltaram.length > 0 ? (
            <>
              <p>
                {voltaram.length} {voltaram.length === 1 ? 'cartão voltou' : 'cartões voltaram'} porque você errou ou achou
                difícil há pouco.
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
