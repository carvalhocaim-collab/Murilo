import { cartoes, ehCartaoDaTrilha } from '../conteudo';
import { useEstado } from '../dados/estado';
import { diasPorSemana, firme, placar } from '../dados/srs';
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
    </div>
  );
}
