import { useEffect, useState } from 'react';
import { Selo } from './Selo';

const CHAVE_DESLIGADO = 'pausas-desligadas';
const CHAVE_TEMPO = 'pausas-tempo-visivel';
/** Depois de quanto tempo de estudo seguido sugerir uma pausa. */
export const MINUTOS_ATE_PAUSA = 30;
const MINUTOS_PAUSA = 5;
const MINUTOS_ADIAR = 15;

/** Soma o tempo com o app visível; zera depois de 20 minutos longe (a pausa já aconteceu). */
function useMinutosEstudando() {
  const [seg, setSeg] = useState(() => Number(sessionStorage.getItem(CHAVE_TEMPO)) || 0);
  useEffect(() => {
    let ultimaVez = Date.now();
    const t = setInterval(() => {
      const agora = Date.now();
      const passou = (agora - ultimaVez) / 1000;
      ultimaVez = agora;
      if (document.visibilityState !== 'visible') return;
      setSeg((s) => {
        const novo = passou > 20 * 60 ? 0 : s + passou;
        sessionStorage.setItem(CHAVE_TEMPO, String(Math.round(novo)));
        return novo;
      });
    }, 30_000);
    return () => clearInterval(t);
  }, []);
  const zerar = () => {
    sessionStorage.setItem(CHAVE_TEMPO, '0');
    setSeg(0);
  };
  return { minutos: seg / 60, zerar, adiar: () => setSeg((s) => Math.max(0, s - MINUTOS_ADIAR * 60)) };
}

/** Lembrete discreto de pausa depois de meia hora seguida de estudo. */
export function LembretePausa() {
  const [desligado, setDesligado] = useState(() => localStorage.getItem(CHAVE_DESLIGADO) === '1');
  const { minutos, zerar, adiar } = useMinutosEstudando();
  const [pausaAte, setPausaAte] = useState<number | null>(null);
  const [agora, setAgora] = useState(Date.now());

  useEffect(() => {
    if (pausaAte === null) return;
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [pausaAte]);

  if (desligado) return null;

  if (pausaAte !== null) {
    const resta = Math.max(0, Math.ceil((pausaAte - agora) / 1000));
    return (
      <aside className="lembrete-pausa" role="status">
        {resta > 0 ? (
          <p>
            <strong>Pausa: {Math.floor(resta / 60)}:{String(resta % 60).padStart(2, '0')}</strong> Levante, beba água e olhe
            para longe. Sem celular, se der: deixar a cabeça à toa também ajuda a guardar o que você estudou.
          </p>
        ) : (
          <p><strong>Pausa feita.</strong> Pode voltar.</p>
        )}
        <button type="button" className="botao-secundario" onClick={() => { setPausaAte(null); zerar(); }}>
          {resta > 0 ? 'Voltar antes' : 'Voltar a estudar'}
        </button>
      </aside>
    );
  }

  if (minutos < MINUTOS_ATE_PAUSA) return null;
  return (
    <aside className="lembrete-pausa" role="status" aria-live="polite">
      <p>
        <strong>Você está estudando há {Math.round(minutos)} minutos.</strong> Uma pausa de {MINUTOS_PAUSA} minutos ajuda a
        manter a atenção no que vem depois. <Selo selo="media" />
      </p>
      <div className="acoes">
        <button type="button" className="botao" onClick={() => { setPausaAte(Date.now() + MINUTOS_PAUSA * 60_000); setAgora(Date.now()); }}>
          Fazer a pausa
        </button>
        <button type="button" className="botao-secundario" onClick={adiar}>Daqui a {MINUTOS_ADIAR} min</button>
        <button
          type="button"
          className="link-botao"
          onClick={() => {
            localStorage.setItem(CHAVE_DESLIGADO, '1');
            setDesligado(true);
          }}
        >
          Não lembrar mais
        </button>
      </div>
    </aside>
  );
}

export const pausasDesligadas = () => localStorage.getItem(CHAVE_DESLIGADO) === '1';
export function religarPausas() {
  localStorage.removeItem(CHAVE_DESLIGADO);
}

/** À noite, no Início: uma revisão curta antes de dormir e o sono para fixar o dia. */
export function AntesDeDormir({ vencidas }: { vencidas: number }) {
  const h = new Date().getHours();
  if (h < 21 && h >= 4) return null;
  return (
    <section className="painel painel-faixa antes-de-dormir" aria-labelledby="t-dormir">
      <h2 id="t-dormir" className="sobretitulo">Antes de dormir</h2>
      <p>
        Dormir bem depois de estudar é parte do estudo: é durante o sono que a memória do dia se firma. <Selo selo="forte" />
      </p>
      <p>
        Uma revisão curta, de 5 a 10 minutos, pouco antes de deitar pode dar um ganho a mais. <Selo selo="media" />{' '}
        {vencidas > 0 ? <a href="#/revisoes">Revisar {Math.min(vencidas, 10)} cartões</a> : 'Hoje não há revisões pendentes.'}
      </p>
      <p className="nota-lateral">Tente dormir de 7 a 9 horas, em horário parecido todo dia, e deixe a tela de lado na última meia hora.</p>
    </section>
  );
}
