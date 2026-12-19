import { useEffect, useMemo, useRef, useState } from 'react';
import { moduloPorId, NIVEIS, perguntaARevisar, type CartaoConteudo } from '../conteudo';
import { useEstado } from '../dados/estado';
import { novoEstado, previsaoIntervalos, Rating, type Grade } from '../dados/srs';
import { intervalo } from '../formatos';

const NOTAS: { nota: Grade; rotulo: string; dica: string }[] = [
  { nota: Rating.Again, rotulo: 'Errei', dica: 'não lembrei ou errei o essencial' },
  { nota: Rating.Hard, rotulo: 'Difícil', dica: 'lembrei em parte, com esforço' },
  { nota: Rating.Good, rotulo: 'Bom', dica: 'lembrei o essencial' },
  { nota: Rating.Easy, rotulo: 'Fácil', dica: 'lembrei tudo, sem esforço' },
];

/**
 * Um cartão: primeiro você escreve de memória, depois confere com a referência
 * e marca com honestidade como foi. A nota decide quando o cartão volta.
 */
export function CartaoEstudo({
  cartao,
  onFeito,
  mostrarModulo = false,
}: {
  cartao: CartaoConteudo;
  onFeito: () => void;
  mostrarModulo?: boolean;
}) {
  const { estados, ajustes, responderCartao } = useEstado();
  const [resposta, setResposta] = useState('');
  const [conferindo, setConferindo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setResposta('');
    setConferindo(false);
    campo.current?.focus();
  }, [cartao.id]);

  useEffect(() => {
    if (conferindo) titulo.current?.focus();
  }, [conferindo]);

  const previsao = useMemo(() => {
    if (!conferindo) return null;
    const agora = new Date();
    return previsaoIntervalos(estados.get(cartao.id) ?? novoEstado(cartao.id, agora), agora, ajustes.retencao);
  }, [conferindo, estados, cartao.id, ajustes.retencao]);

  const modulo = moduloPorId.get(cartao.modulo)!;
  const nivel = NIVEIS[cartao.nivel - 1];

  async function marcar(nota: Grade) {
    setSalvando(true);
    try {
      await responderCartao(cartao.id, nota, resposta);
      onFeito();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section className="cartao painel painel-faixa" aria-labelledby={`frente-${cartao.id}`}>
      <span className="sobretitulo">
        {mostrarModulo && <>Módulo {modulo.numero} · {modulo.titulo} · </>}
        Nível {cartao.nivel} · {nivel.nome}
      </span>
      <h2 id={`frente-${cartao.id}`} className="cartao-frente">
        {cartao.frente}
      </h2>
      {perguntaARevisar(cartao) && (
        <p className="aviso-pequeno">Pergunta escrita a partir da trilha, ainda a revisar.</p>
      )}

      {!conferindo ? (
        <>
          <label htmlFor={`resp-${cartao.id}`} className="rotulo">
            Sua resposta, de memória e com suas palavras
          </label>
          <textarea
            id={`resp-${cartao.id}`}
            ref={campo}
            rows={5}
            value={resposta}
            onChange={(e) => setResposta(e.target.value)}
          />
          <div className="acoes">
            <button type="button" className="botao" onClick={() => setConferindo(true)}>
              Conferir
            </button>
            {!resposta.trim() && (
              <button type="button" className="botao-secundario" onClick={() => setConferindo(true)}>
                Não lembro
              </button>
            )}
            <span className="nota-lateral">A referência só aparece depois da sua tentativa.</span>
          </div>
        </>
      ) : (
        <>
          <div className="comparacao">
            <div>
              <h3 className="sobretitulo" ref={titulo} tabIndex={-1}>
                Você escreveu
              </h3>
              <p className="texto-leitura pre">{resposta.trim() || <em>(sem resposta)</em>}</p>
            </div>
            <div>
              <h3 className="sobretitulo">Referência da trilha</h3>
              <p className="texto-leitura pre">{cartao.verso}</p>
            </div>
          </div>
          <p className="nota-lateral">
            Compare o essencial, não as palavras. Marque com honestidade: é isso que decide quando o cartão volta.
          </p>
          <div className="notas" role="group" aria-label="Como foi?">
            {NOTAS.map((n) => (
              <button
                key={n.nota}
                type="button"
                className={`nota nota-${n.nota}`}
                disabled={salvando}
                onClick={() => marcar(n.nota)}
              >
                <strong>{n.rotulo}</strong>
                <span>{n.dica}</span>
                {previsao && <span className="nota-quando">volta em {intervalo(previsao[n.nota])}</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
