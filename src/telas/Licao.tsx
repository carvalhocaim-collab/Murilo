import { useState } from 'react';
import { moduloPorId, type CartaoConteudo } from '../conteudo';
import { CartaoEstudo } from '../componentes/CartaoEstudo';
import { Escrita } from '../componentes/Escrita';
import { TextoBase } from '../componentes/TextoBase';
import { useEstado } from '../dados/estado';
import { filaRevisoes, introduzidosHoje, proximosNovos, Rating, type Grade } from '../dados/srs';
import { NaoEncontrado } from './Modulo';

const PASSOS = ['Abrir', 'Ler', 'Lembrar', 'Fechar'] as const;

/**
 * Sessão de estudo de um módulo, na ordem do plano de aprendizagem:
 * pergunta de abertura → texto-base → explicar de memória (cartões novos) → fechamento.
 */
export function Licao({ id }: { id: string }) {
  const { estados, exerciciosFeitos, versoes, ajustes } = useEstado();
  const m = moduloPorId.get(id);
  const temAbertura = !!(m && versoes(m.id, 'abertura').length);
  const [passo, setPasso] = useState(temAbertura ? 1 : 0);
  // Os cartões da sessão são escolhidos ao entrar no passo "Lembrar" e não mudam enquanto você responde.
  const [sessao, setSessao] = useState<CartaoConteudo[] | null>(null);
  const [indice, setIndice] = useState(0);

  if (!m) return <NaoEncontrado />;

  // Reaprendizagem: um cartão marcado "Errei" volta para o fim da sessão até você acertar.
  function depoisDeResponder(nota: Grade) {
    if (nota === Rating.Again && sessao) setSessao([...sessao, sessao[indice]]);
    setIndice((i) => i + 1);
  }
  const unicos = sessao ? new Set(sessao.map((c) => c.id)).size : 0;

  const agora = new Date();
  const vencidas = filaRevisoes(estados, agora).length;
  const restamHoje = Math.max(0, ajustes.novosPorDia - introduzidosHoje(estados, agora));

  function irPara(p: number) {
    if (p === 2 && sessao === null) {
      setSessao(proximosNovos(m!, estados, exerciciosFeitos.get(m!.id) ?? 0).slice(0, restamHoje));
      setIndice(0);
    }
    setPasso(p);
    window.scrollTo(0, 0);
  }

  return (
    <div className="pagina">
      <a href={`#/modulo/${m.id}`} className="voltar">
        ‹ Módulo {m.numero}
      </a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">
          Lição · Módulo {m.numero} · Livro {m.livro}
        </span>
        <h1>{m.titulo}</h1>
      </header>

      <ol className="passos" aria-label="Etapas da lição">
        {PASSOS.map((p, i) => {
          const liberado = i === 0 || temAbertura;
          return (
            <li key={p} className={i === passo ? 'atual' : i < passo ? 'feito' : ''}>
              <button
                type="button"
                onClick={() => irPara(i)}
                disabled={!liberado}
                aria-current={i === passo ? 'step' : undefined}
              >
                <span className="passo-barra" aria-hidden="true" />
                {i + 1}. {p}
              </button>
            </li>
          );
        })}
      </ol>

      {vencidas > 0 && passo < 2 && (
        <p className="aviso">
          Você tem {vencidas} {vencidas === 1 ? 'revisão vencida' : 'revisões vencidas'}. A sessão rende mais se começar
          por elas. <a href="#/revisoes">Revisar primeiro</a>
        </p>
      )}

      {passo === 0 && (
        <section className="painel painel-faixa">
          <span className="sobretitulo">Sua vez · antes de ler</span>
          <p className="pergunta-grande">{m.pergunta}</p>
          <Escrita
            modulo={m.id}
            tipo="abertura"
            rotulo="O que você pensa hoje, com suas palavras. Não há resposta certa: ela fica guardada para comparar no fim."
            aoSalvar={() => irPara(1)}
          />
          <p className="nota-lateral">O texto-base abre depois da sua resposta.</p>
        </section>
      )}

      {passo === 1 && (
        <section>
          <TextoBase modulo={m} />
          <div className="acoes fim-secao">
            <button type="button" className="botao" onClick={() => irPara(2)}>
              Fechar o texto e lembrar
            </button>
          </div>
        </section>
      )}

      {passo === 2 && sessao !== null && (
        <section>
          {indice < sessao.length ? (
            <>
              <p className="nota-lateral">
                Cartão {indice + 1} de {sessao.length}
                {sessao.length > unicos && ` (${sessao.length - unicos} de volta para reaprender)`}. Responda sem olhar o
                texto.
              </p>
              <CartaoEstudo key={indice} cartao={sessao[indice]} onFeito={depoisDeResponder} />
            </>
          ) : (
            <div className="painel">
              {sessao.length > 0 ? (
                <p>
                  Pronto: {unicos} {unicos === 1 ? 'cartão entrou' : 'cartões entraram'} nas suas revisões, todos
                  acertados ao menos uma vez. Eles voltam quando estiverem perto de ser esquecidos.
                </p>
              ) : restamHoje === 0 ? (
                <p>
                  Você já estudou {ajustes.novosPorDia} cartões novos hoje, o limite que escolheu. Mais que isso costuma
                  virar revisão demais nos dias seguintes. Você pode mudar o limite em <a href="#/ajustes">Ajustes</a>.
                </p>
              ) : (
                <p>
                  Não há cartões novos liberados neste módulo agora. Os próximos níveis abrem quando os anteriores forem
                  estudados. Enquanto isso, escreva os <a href={`#/modulo/${m.id}#exercicios`}>exercícios</a> ou siga
                  para o próximo módulo.
                </p>
              )}
              <button type="button" className="botao" onClick={() => irPara(3)}>
                Ir para o fechamento
              </button>
            </div>
          )}
        </section>
      )}

      {passo === 3 && (
        <section className="painel painel-faixa">
          <span className="sobretitulo">Fechamento</span>
          <p className="pergunta-grande">{m.pergunta}</p>
          <div className="citacao">
            <span className="sobretitulo">Você respondeu antes de ler</span>
            <p className="texto-leitura pre">{versoes(m.id, 'abertura')[0]?.texto}</p>
          </div>
          <Escrita
            modulo={m.id}
            tipo="fechamento"
            rotulo="E agora? O que mudou, o que se manteve e o que ainda está confuso?"
          />
          <p className="nota-lateral">
            Depois, escreva os <a href={`#/modulo/${m.id}#exercicios`}>exercícios do módulo</a>.
          </p>
        </section>
      )}
    </div>
  );
}
