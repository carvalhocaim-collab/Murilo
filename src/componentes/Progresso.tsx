import { cartoes, ehCartaoDaTrilha } from '../conteudo';
import { useEstado } from '../dados/estado';
import { calibracao, diasPorSemana, firme, leituraCalibracao, placar } from '../dados/srs';
import { pct } from '../formatos';
import { Anfora } from './Templo';

/** Placar honesto e dias de estudo por semana. Mora em Revisões, onde a pergunta "estou lembrando?" faz sentido. */
export function Progresso() {
  const { estados, revisoes, escritas, ajustes } = useEstado();
  const agora = new Date();
  const p = placar(revisoes, agora);
  const firmes = [...estados.values()].filter((e) => ehCartaoDaTrilha(e.id) && firme(e)).length;
  const estudadosTrilha = [...estados.keys()].filter(ehCartaoDaTrilha).length;
  const semanas = diasPorSemana([...revisoes.map((r) => r.em), ...escritas.map((e) => e.em)], agora);
  const meta = ajustes.rotina?.dias.length ?? 5;

  return (
    <div className="grade-progresso">
      <section className="painel painel-escuro placar" aria-labelledby="placar">
        <h2 className="sobretitulo" id="placar">Placar honesto · 30 dias</h2>
        <div className="placar-linha">
          <Anfora cheia={p.taxa ?? 0} />
          {p.taxa === null ? (
            <p>Mostra quanto você lembra nas revisões feitas dias depois. Aparece depois das primeiras revisões.</p>
          ) : (
            <div>
              <p className="numero-grande">{pct(p.taxa)}</p>
              <p>Você lembrou {p.lembrou} de {p.total} revisões.</p>
            </div>
          )}
        </div>
        <p className="nota-lateral">
          {firmes} de {cartoes.length} cartões da trilha firmes · {estudadosTrilha} estudados
        </p>
      </section>

      <section className="painel" aria-labelledby="semanas">
        <h2 className="sobretitulo" id="semanas">Dias de estudo por semana</h2>
        <div className="semanas">
          {semanas.map((s, i) => (
            <div key={s.inicio.getTime()} className={i === semanas.length - 1 ? 'semana atual' : 'semana'}>
              <div className="semana-barra" aria-hidden="true">
                <span style={{ height: `${Math.min(100, (s.dias / meta) * 100)}%` }} />
              </div>
              <strong>{s.dias} de {meta}</strong>
              {i === semanas.length - 1 ? 'esta semana' : `semana de ${s.inicio.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}`}
            </div>
          ))}
        </div>
        <p className="nota-lateral">Conta semanas, não sequências: faltar um dia não zera nada.</p>
      </section>

      <Calibracao />
    </div>
  );
}

const ROTULO_CERTEZA = ['Chute', 'Acho que sei', 'Tenho certeza'];
/** Referência de quem está bem calibrado, para comparar cada barra. */
const ESPERADO = [0.35, 0.65, 0.92];

/** Calibração: a certeza que você marca antes de conferir bate com o quanto você acerta? */
export function Calibracao() {
  const { revisoes } = useEstado();
  const c = calibracao(revisoes, new Date());
  const total = c.reduce((s, x) => s + x.total, 0);
  const leitura = leituraCalibracao(c);
  return (
    <section className="painel calibracao" aria-labelledby="t-calibracao">
      <h2 className="sobretitulo" id="t-calibracao">Calibração · 60 dias</h2>
      {total < 20 ? (
        <p className="nota-lateral">
          Antes de conferir cada cartão, marque quanta certeza você tem. Depois de umas 20 respostas, aqui aparece se a sua
          certeza bate com o seu acerto. Saber o que você não sabe é o que diz onde revisar. Faltam {20 - total}.
        </p>
      ) : (
        <>
          <div className="calibracao-barras" role="list">
            {c.map((x, i) => (
              <div key={x.nivel} className="calibracao-linha" role="listitem">
                <span className="calibracao-rotulo">{ROTULO_CERTEZA[i]}</span>
                <span className="calibracao-trilho" aria-hidden="true">
                  <span className="calibracao-barra" style={{ width: `${Math.round((x.taxa ?? 0) * 100)}%` }} />
                  <span className="calibracao-esperado" style={{ left: `${ESPERADO[i] * 100}%` }} />
                </span>
                <span className="calibracao-valor">
                  {x.taxa === null ? 'sem respostas' : `${pct(x.taxa)} de acerto`} <small>({x.total})</small>
                </span>
              </div>
            ))}
          </div>
          <p className="nota-lateral">O risco vertical marca o acerto típico de quem está bem calibrado.</p>
          {leitura && <p>{leitura}</p>}
        </>
      )}
    </section>
  );
}
