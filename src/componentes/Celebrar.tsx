import { useEffect, useRef, useState, type ReactNode } from 'react';
import { celebrar, tocar } from '../dados/sons';
import { inicioDaSemana, inicioDoDia } from '../dados/srs';
import { Coruja } from './Templo';

/** Barra que enche a cada cartão. Com 3 acertos seguidos ou mais, ela brilha. */
export function BarraProgresso({ feitos, total, seguidos = 0, rotulo }: { feitos: number; total: number; seguidos?: number; rotulo?: ReactNode }) {
  const f = total ? Math.min(1, feitos / total) : 0;
  return (
    <div className="barra-sessao">
      <div
        className={`barra-sessao-trilho${seguidos >= 3 ? ' em-sequencia' : ''}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={feitos}
        aria-label="Progresso desta rodada"
      >
        <span style={{ width: `${f * 100}%` }} />
      </div>
      <span className="nota-lateral">
        {rotulo}
        {seguidos >= 3 && <strong className="seguidos"> · {seguidos} seguidos</strong>}
      </span>
    </div>
  );
}

/** Tela de fim de rodada: a Coruja feliz, confete e os números do que você fez. */
export function FimDeSessao({ titulo, numeros, children }: { titulo: string; numeros: { valor: ReactNode; rotulo: string }[]; children?: ReactNode }) {
  const feito = useRef(false);
  const cabeca = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (feito.current) return;
    feito.current = true;
    tocar('licao');
    void celebrar(true);
    cabeca.current?.focus();
  }, []);
  return (
    <section className="painel fim-sessao" aria-labelledby="fim-sessao">
      <div className="fim-coruja" aria-hidden="true"><Coruja tamanho={96} humor="feliz" /></div>
      <h2 id="fim-sessao" className="titulo-secao" ref={cabeca} tabIndex={-1}>{titulo}</h2>
      <ul className="fim-numeros">
        {numeros.map((n) => (
          <li key={n.rotulo}><strong>{n.valor}</strong><span>{n.rotulo}</span></li>
        ))}
      </ul>
      {children}
    </section>
  );
}

/** Minutos desde que a tela abriu, para o fim de sessão. */
export function useMinutos() {
  const [inicio] = useState(() => Date.now());
  return () => Math.max(1, Math.round((Date.now() - inicio) / 60000));
}

const LETRAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const NOMES = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

/** Os 7 dias desta semana; acende o dia em que houve estudo. Faltar um dia não apaga os outros. */
export function SemanaDias({ datas, agora = new Date() }: { datas: Date[]; agora?: Date }) {
  const ini = inicioDaSemana(agora).getTime();
  const hoje = Math.round((inicioDoDia(agora).getTime() - ini) / 864e5);
  const estudou = new Set(
    datas.map((d) => Math.round((inicioDoDia(d).getTime() - ini) / 864e5)).filter((i) => i >= 0 && i < 7),
  );
  return (
    <ol className="semana-dias" aria-label={`Esta semana: ${estudou.size} de 7 dias com estudo`}>
      {LETRAS.map((l, i) => (
        <li key={i} className={`${estudou.has(i) ? 'aceso' : ''}${i === hoje ? ' hoje' : ''}`} aria-label={`${NOMES[i]}${estudou.has(i) ? ', estudou' : ''}`}>
          {l}
        </li>
      ))}
    </ol>
  );
}

/** Quando o nível de um templo sobe desde a última visita, devolve true uma vez (e toca o som de pedra). */
export function useNivelSubiu(chave: string, nivel: number) {
  const [subiu, setSubiu] = useState(false);
  useEffect(() => {
    const k = `rascunho.nivelVisto.${chave}`;
    let visto = 0;
    try { visto = Number(localStorage.getItem(k) ?? NaN); } catch { /* sem armazenamento */ }
    if (Number.isNaN(visto)) { try { localStorage.setItem(k, String(nivel)); } catch { /* */ } return; }
    if (nivel > visto) {
      setSubiu(true);
      tocar('pedra');
      void celebrar(true);
    }
    try { localStorage.setItem(k, String(nivel)); } catch { /* */ }
  }, [chave, nivel]);
  return subiu;
}
