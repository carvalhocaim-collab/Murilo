import { FAIXAS, melhoresHorarios, rotuloFaixa, type Faixa, type Periodo } from '../dados/horarios';
import type { Pessoa } from '../dados/relacoes';
import { tocar } from '../dados/sons';

const PERIODOS: { id: Periodo; rotulo: string }[] = [{ id: 'semana', rotulo: 'Dia de semana' }, { id: 'fds', rotulo: 'Fim de semana' }];

/** Quando costuma ser melhor falar com a pessoa: pela conversa importada e pela rotina que você marca. */
export function MelhorHorario({ p, salvar }: { p: Pessoa; salvar: (p: Pessoa) => Promise<unknown> | void }) {
  const nome = p.nome.split(/\s+/)[0];
  const h = p.jeito?.conversa?.horarios;
  const recs = melhoresHorarios(p);
  const rotina = p.rotina ?? { semana: [], fds: [] };

  function alternar(per: Periodo, f: Faixa) {
    const atual = rotina[per] ?? [];
    const nova = { ...rotina, [per]: atual.includes(f) ? atual.filter((x) => x !== f) : [...atual, f] };
    tocar('toque');
    return salvar({ ...p, rotina: nova, atualizadaEm: new Date() });
  }

  return (
    <section className="painel horarios" aria-labelledby={`t-horario-${p.id}`}>
      <h2 id={`t-horario-${p.id}`} className="sobretitulo">Melhor horário para falar com {nome}</h2>
      {recs.length > 0 ? (
        <ul className="horario-recs">
          {recs.map((r) => (
            <li key={r.periodo}>
              <strong>{r.periodo === 'semana' ? 'Dia de semana' : 'Fim de semana'}: {rotuloFaixa(r.faixa).toLowerCase()}</strong>
              <span className="nota-lateral">
                {r.forca === 'rotina' ? 'pela rotina que você marcou' : `${r.pct}% das vezes respondeu em até 30 min, em ${r.n} casos${r.forca === 'fraca' ? ' (poucos: veja como tendência fraca)' : ''}`}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="nota-lateral">Ainda sem dados. Importe a conversa do WhatsApp em “Jeito de falar” ou marque abaixo quando {nome} costuma estar livre.</p>
      )}

      {h && (
        <details className="perguntas">
          <summary>Ver todos os horários</summary>
          <table className="tabela-horarios">
            <thead><tr><th>Faixa</th>{PERIODOS.map((x) => <th key={x.id}>{x.rotulo}</th>)}</tr></thead>
            <tbody>
              {FAIXAS.map((f) => (
                <tr key={f.id}>
                  <th scope="row">{f.rotulo}</th>
                  {PERIODOS.map((per) => {
                    const c = h[per.id][f.id];
                    return <td key={per.id}>{c.n ? `${Math.round((c.rapidas / c.n) * 100)}% · ${c.n}` : '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="nota-lateral">% de vezes que {nome} respondeu em até 30 minutos quando você começou a falar nessa faixa · número de casos. Com menos de 8 casos, a faixa não entra na recomendação.</p>
        </details>
      )}

      <fieldset className="rotina">
        <legend className="rotulo">Quando {nome} costuma estar livre (você marca)</legend>
        {PERIODOS.map((per) => (
          <div key={per.id} className="rotina-linha">
            <span className="nota-lateral">{per.rotulo}</span>
            <span className="chips">
              {FAIXAS.filter((f) => f.id !== 'madrugada').map((f) => (
                <button key={f.id} type="button" className={`chip-escolha${(rotina[per.id] ?? []).includes(f.id) ? ' marcado' : ''}`} aria-pressed={(rotina[per.id] ?? []).includes(f.id)} onClick={() => alternar(per.id, f.id)}>
                  {f.rotulo.split(' (')[0]}
                </button>
              ))}
            </span>
          </div>
        ))}
      </fieldset>
      <p className="nota-lateral">
        É uma tendência, não uma regra: mostra quando {nome} costumou responder mais rápido, não quando está livre ou com vontade de falar. Aula, trabalho e sono mudam isso. E para quem não tem conversa no WhatsApp, como pessoas que você vê todo dia, a rotina marcada à mão ajuda.
      </p>
    </section>
  );
}
