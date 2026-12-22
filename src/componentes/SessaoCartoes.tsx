import { BarraProgresso, FimDeSessao } from './Celebrar';
import { useState, type ReactNode } from 'react';
import { NIVEIS, type CartaoConteudo } from '../conteudo';
import { useEstado } from '../dados/estado';
import { Rating, type Grade } from '../dados/srs';
import { CartaoEstudo } from './CartaoEstudo';

/**
 * Estudo dos cartões novos de uma aula ou de um país: responder de memória,
 * e o que errar volta no fim até acertar. Depois eles entram nas revisões.
 */
export function SessaoCartoes({
  id,
  cartoes,
  mostrarNiveis = true,
  rotuloBotao = 'Estudar estes cartões',
  depois,
}: {
  /** id do título da seção, para rolar até ela */
  id: string;
  cartoes: CartaoConteudo[];
  mostrarNiveis?: boolean;
  rotuloBotao?: string;
  /** o que mostrar ao terminar, além do resumo */
  depois?: ReactNode;
}) {
  const { estados } = useEstado();
  const [sessao, setSessao] = useState<CartaoConteudo[] | null>(null);
  const [indice, setIndice] = useState(0);
  const novos = cartoes.filter((c) => !estados.has(c.id));
  const unicos = sessao ? new Set(sessao.map((c) => c.id)).size : 0;

  function depoisDeResponder(nota: Grade) {
    if (nota === Rating.Again && sessao) setSessao([...sessao, sessao[indice]]);
    setIndice((i) => i + 1);
  }

  if (sessao === null) {
    return (
      <div className="painel">
        {novos.length > 0 ? (
          <>
            <p>
              {novos.length === cartoes.length
                ? `São ${cartoes.length} cartões.`
                : `Faltam ${novos.length} de ${cartoes.length} cartões.`}{' '}
              Responda de memória, sem olhar o texto. Depois eles voltam nas suas revisões, misturados com os outros.
            </p>
            {mostrarNiveis && (
              <ul className="lista-simples nivel-cartoes">
                {[1, 2, 3, 4].map((n) => {
                  const q = novos.filter((c) => c.nivel === n).length;
                  return q ? <li key={n}>{q} de {NIVEIS[n - 1].nome.toLowerCase()}</li> : null;
                })}
              </ul>
            )}
            <button
              type="button"
              className="botao"
              onClick={() => {
                setSessao(novos);
                setIndice(0);
                document.getElementById(id)?.scrollIntoView();
              }}
            >
              {rotuloBotao}
            </button>
            <p className="nota-lateral">Eles contam no seu limite de cartões novos por dia.</p>
          </>
        ) : (
          <p>Todos estes cartões já estão nas suas revisões.</p>
        )}
      </div>
    );
  }

  if (indice < sessao.length) {
    return (
      <>
        <BarraProgresso
          feitos={indice}
          total={sessao.length}
          rotulo={<>Cartão {indice + 1} de {sessao.length}{sessao.length > unicos && ` (${sessao.length - unicos} de volta para reaprender)`}.</>}
        />
        <CartaoEstudo key={indice} cartao={sessao[indice]} onFeito={depoisDeResponder} />
      </>
    );
  }

  return (
    <FimDeSessao titulo="Pronto!" numeros={[{ valor: unicos, rotulo: unicos === 1 ? 'cartão novo nas revisões' : 'cartões novos nas revisões' }]}>
      <p className="nota-lateral">Todos acertados ao menos uma vez.</p>
      {depois}
    </FimDeSessao>
  );
}
