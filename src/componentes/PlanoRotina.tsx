import { salvarArquivo } from '../dados/arquivo';
import { useState } from 'react';
import { arquivoIcs, frasePlano, linkGoogleAgenda, NOMES_DIAS } from '../dados/calendario';
import type { Rotina } from '../dados/db';
import { useEstado } from '../dados/estado';

const ORDEM = [1, 2, 3, 4, 5, 6, 0]; // segunda a domingo

/**
 * Plano "quando eu ___, às ___, eu estudo": planos assim ajudam a começar e a não desistir
 * (Gollwitzer e Sheeran, 2006). O lembrete vai para o calendário do aparelho.
 */
export function PlanoRotina({ aoSalvar }: { aoSalvar?: () => void }) {
  const { ajustes, mudarAjustes } = useEstado();
  const r = ajustes.rotina;
  const [editando, setEditando] = useState(!r);
  const [dias, setDias] = useState<number[]>(r?.dias ?? [1, 2, 3, 4, 5]);
  const [hora, setHora] = useState(r?.hora ?? '19:30');
  const [gatilho, setGatilho] = useState(r?.gatilho ?? '');
  const [minutos, setMinutos] = useState(r?.minutos ?? 35);
  const [aviso, setAviso] = useState('');

  async function salvar() {
    if (!dias.length || !gatilho.trim()) return;
    const nova: Rotina = { dias, hora, gatilho: gatilho.trim(), minutos, criadaEm: r?.criadaEm ?? new Date() };
    await mudarAjustes({ rotina: nova });
    setEditando(false);
    aoSalvar?.();
  }

  async function baixarIcs(rot: Rotina) {
    try {
      const ok = await salvarArquivo('rotina-de-estudo.ics', arquivoIcs(rot), 'text/calendar');
      if (ok) setAviso('Arquivo guardado. Abra-o para adicionar o lembrete ao seu calendário.');
    } catch {
      setAviso('Não deu para guardar o arquivo. Tente de novo.');
    }
  }

  if (r && !editando) {
    return (
      <div className="plano">
        <p className="frase-plano">{frasePlano(r)}</p>
        <div className="acoes">
          <a className="botao" href={linkGoogleAgenda(r)} target="_blank" rel="noreferrer">
            Lembrete no Google Agenda
          </a>
          <button type="button" className="botao-secundario" onClick={() => baixarIcs(r)}>
            Baixar arquivo de calendário
          </button>
          <button type="button" className="botao-secundario" onClick={() => setEditando(true)}>
            Mudar o plano
          </button>
        </div>
        <p className="nota-lateral" role="status">
          {aviso || 'Crie o lembrete uma vez: ele se repete nos dias escolhidos, mesmo com o app fechado.'}
        </p>
      </div>
    );
  }

  return (
    <form
      className="plano"
      onSubmit={(e) => {
        e.preventDefault();
        salvar();
      }}
    >
      <p className="texto-leitura">
        Um plano com hora e gatilho ajuda a começar e a continuar. Escolha algo que já acontece no seu dia, como
        “chegar do trabalho” ou “terminar o jantar”.
      </p>
      <label className="rotulo" htmlFor="gatilho">
        Quando eu…
      </label>
      <input
        id="gatilho"
        type="text"
        className="campo-texto"
        placeholder="terminar o jantar"
        value={gatilho}
        onChange={(e) => setGatilho(e.target.value)}
        required
      />
      <fieldset className="opcoes dias">
        <legend>Em quais dias</legend>
        {ORDEM.map((d) => (
          <label key={d}>
            <input
              type="checkbox"
              checked={dias.includes(d)}
              onChange={(e) => setDias((l) => (e.target.checked ? [...l, d] : l.filter((x) => x !== d)))}
            />
            {NOMES_DIAS[d]}
          </label>
        ))}
      </fieldset>
      <div className="linha-campos">
        <div>
          <label className="rotulo" htmlFor="hora">
            Às
          </label>
          <input id="hora" type="time" className="campo-texto" value={hora} onChange={(e) => setHora(e.target.value)} required />
        </div>
        <div>
          <label className="rotulo" htmlFor="minutos">
            Minutos por sessão
          </label>
          <select id="minutos" value={minutos} onChange={(e) => setMinutos(+e.target.value)}>
            {[30, 35, 40, 45].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="nota-lateral">
        Um hábito costuma levar uns dois meses para ficar automático, e varia muito de pessoa para pessoa. Faltar um dia quase
        não atrapalha. As primeiras semanas são as mais difíceis, e isso é normal.
      </p>
      <div className="acoes">
        <button type="submit" className="botao" disabled={!dias.length || !gatilho.trim()}>
          Salvar plano
        </button>
        {r && (
          <button type="button" className="botao-secundario" onClick={() => setEditando(false)}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
