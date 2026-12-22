import { useEffect, useState, type ReactNode } from 'react';
import { cartaoPorId } from '../conteudo';
import { CartaoEstudo } from '../componentes/CartaoEstudo';
import { useEstado } from '../dados/estado';
import { filaRevisoes, Rating, type Grade } from '../dados/srs';
import { cartoesEscapando, enemVencidas } from '../dados/esquecendo';
import { carregarRespostasEnem } from '../dados/db';
import { Vazio } from '../componentes/Templo';
import { BarraProgresso, FimDeSessao, useMinutos } from '../componentes/Celebrar';
import { Progresso } from '../componentes/Progresso';
import { MATERIAS, materiaDoCartao } from '../dados/materias';

/** Revisão misturada: os cartões se alternam entre matérias (e, dentro de uma, entre aulas e módulos). */
const grupoDoCartao = (id: string) => materiaDoCartao(id) ?? id.split('-')[0];
const nomeMateria = new Map(MATERIAS.map((m) => [m.id, m.nome]));

const MAX_REFORCO = 15;

export function Revisoes() {
  const { estados, ajustes } = useEstado();
  const [reforco, setReforco] = useState(false);
  const [enemHoje, setEnemHoje] = useState(0);
  useEffect(() => {
    carregarRespostasEnem().then((rs) => setEnemHoje(enemVencidas(rs, new Date()).length));
  }, []);
  // A fila é fixada ao abrir a tela, para os cartões não trocarem de lugar enquanto você responde.
  const [fila, setFila] = useState(() => filaRevisoes(estados, new Date(), grupoDoCartao).map((e) => e.id));
  const [indice, setIndice] = useState(0);
  const atual = fila[indice] ? cartaoPorId.get(fila[indice]) : undefined;
  const unicos = new Set(fila).size;
  const [errados, setErrados] = useState<Set<string>>(() => new Set());
  const [seguidos, setSeguidos] = useState(0);
  const minutos = useMinutos();

  // Reaprendizagem: o cartão errado volta para o fim da fila desta sessão até você acertar.
  function depoisDeResponder(nota: Grade) {
    if (nota === Rating.Again) {
      setFila((f) => [...f, f[indice]]);
      setErrados((e) => new Set(e).add(fila[indice]));
      setSeguidos(0);
    } else setSeguidos((n) => n + 1);
    setIndice((i) => i + 1);
  }
  const voltaram = !atual ? filaRevisoes(estados, new Date(), grupoDoCartao) : [];
  const mistura = [...new Set(fila.map((id) => materiaDoCartao(id)).filter((m): m is string => !!m))].map((m) => nomeMateria.get(m) ?? m);
  const escapando = !atual ? cartoesEscapando(estados, new Date(), ajustes.retencao) : [];

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Revisões</span>
        <h1>Lembrar sem consultar</h1>
        <p className="subtitulo">
          Os cartões de matérias diferentes vêm misturados, para você aprender a distinguir ideias parecidas e a
          escolher o que usar em cada pergunta, como na prova.
        </p>
        {mistura.length > 1 && atual && <p className="nota-lateral">Nesta revisão: {mistura.join(', ')}.</p>}
      </header>
      {atual ? (
        <>
          <BarraProgresso
            feitos={indice}
            total={fila.length}
            seguidos={seguidos}
            rotulo={<>{reforco && 'Reforço · '}{indice + 1} de {fila.length}{fila.length > unicos && ` (${fila.length - unicos} de volta para reaprender)`}</>}
          />
          <CartaoEstudo key={indice} cartao={atual} mostrarModulo onFeito={depoisDeResponder} />
        </>
      ) : (
        <FimOuVazio vazio={fila.length === 0} lembrados={unicos - errados.size} total={unicos} minutos={minutos}>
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
        </FimOuVazio>
      )}
      {!atual && (escapando.length > 0 || enemHoje > 0) && (
        <section className="painel painel-faixa escapando" aria-labelledby="t-escapando">
          <h2 id="t-escapando" className="titulo-secao">O que está escapando</h2>
          {escapando.length > 0 && (
            <>
              <p>
                {escapando.length} {escapando.length === 1 ? 'cartão está' : 'cartões estão'} ficando fracos: você já esqueceu duas vezes
                ou mais, ou a chance de lembrar caiu abaixo de 85% antes da data da revisão.
              </p>
              <ul className="lista-escapando">
                {escapando.slice(0, 5).map((x) => (
                  <li key={x.estado.id}>
                    <span>{cartaoPorId.get(x.estado.id)?.frente ?? x.estado.id}</span>
                    <span className="nota-lateral">
                      {Math.round(x.chance * 100)}% de chance de lembrar{x.lapsos >= 2 && ` · esquecido ${x.lapsos} vezes`}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="botao"
                onClick={() => {
                  setFila(escapando.slice(0, MAX_REFORCO).map((x) => x.estado.id));
                  setIndice(0);
                  setReforco(true);
                }}
              >
                Reforçar agora ({Math.min(escapando.length, MAX_REFORCO)})
              </button>
            </>
          )}
          {enemHoje > 0 && (
            <p>
              <a href="#/enem/refazer">
                {enemHoje} {enemHoje === 1 ? 'questão do ENEM que você errou volta' : 'questões do ENEM que você errou voltam'} hoje para refazer ›
              </a>
            </p>
          )}
        </section>
      )}
      {!atual && <Progresso />}
    </div>
  );
}

function FimOuVazio({ vazio, lembrados, total, minutos, children }: { vazio: boolean; lembrados: number; total: number; minutos: () => number; children: ReactNode }) {
  const [min] = useState(minutos);
  if (vazio) {
    return (
      <div className="painel">
        <Vazio titulo="Nenhuma ânfora para encher agora">
          <p className="nota-lateral">
            As revisões voltam quando um cartão está perto de ser esquecido. Enquanto isso, a lição de hoje ergue mais
            uma parte do templo.
          </p>
        </Vazio>
        {children}
      </div>
    );
  }
  return (
    <FimDeSessao
      titulo={lembrados === total ? 'Rodada perfeita!' : 'Revisões de agora concluídas'}
      numeros={[
        { valor: `${lembrados}/${total}`, rotulo: 'lembrados de primeira' },
        { valor: min, rotulo: min === 1 ? 'minuto' : 'minutos' },
        { valor: total, rotulo: total === 1 ? 'cartão mais firme' : 'cartões mais firmes' },
      ]}
    >
      <p className="nota-lateral">O que você lembrou hoje ficou mais firme. Os que errou voltaram até você acertar.</p>
      {children}
    </FimDeSessao>
  );
}
