import type { ReactNode } from 'react';
import { esquemas, type Esquema, type ItemEsquema } from '../conteudo/esquemas';
import './esquema.css';

const Item = ({ i }: { i: ItemEsquema }) => (
  <>
    <strong>{i.t}</strong>
    {i.d && <span>{i.d}</span>}
  </>
);

function Corpo({ e }: { e: Esquema }) {
  switch (e.tipo) {
    case 'fluxo':
    case 'ciclo':
    case 'linha':
    case 'camadas':
    case 'eixo':
      return (
        <>
          <ol className={`esq-${e.tipo}`}>
            {e.itens.map((i, n) => (
              <li key={n} style={e.tipo === 'camadas' ? { width: `${62 + (38 * n) / Math.max(1, e.itens.length - 1)}%` } : undefined}><Item i={i} /></li>
            ))}
          </ol>
          {e.tipo === 'ciclo' && <p className="esq-volta">↻ e volta ao começo</p>}
        </>
      );
    case 'rede':
      return (
        <div className="esq-rede">
          <p className="esq-centro"><Item i={{ t: e.centro.split(' | ')[0], d: e.centro.split(' | ')[1] }} /></p>
          <ul>{e.itens.map((i) => <li key={i.t}><Item i={i} /></li>)}</ul>
        </div>
      );
    case 'comparar':
      return (
        <table className={`esq-tabela${e.colunas.length > 2 ? ' esq-justa' : ''}`}>
          <thead><tr>{e.colunas.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          {e.linhas.map((l) => (
            <tbody key={l.rotulo}>
              <tr className="esq-rotulo"><th colSpan={e.colunas.length} scope="rowgroup">{l.rotulo}</th></tr>
              <tr>{l.valores.map((v, n) => <td key={n}>{v}</td>)}</tr>
            </tbody>
          ))}
        </table>
      );
    case 'quadro':
      return (
        <>
          <table className="esq-tabela esq-quadro esq-justa">
            <thead><tr><td />{e.colunas.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {e.linhas.map((l, y) => (
                <tr key={l}>
                  <th scope="row">{l}</th>
                  {e.celulas[y].map((c, x) => <td key={x} className={e.destaque?.some(([a, b]) => a === y && b === x) ? 'esq-destaque' : undefined}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {e.nota && <p className="nota-lateral">{e.nota}</p>}
        </>
      );
    case 'desenho':
      return <>{DESENHO[e.desenho]}<p className="nota-lateral">{e.legenda}</p></>;
  }
}

/** Os esquemas de uma aula: o desenho da ideia ao lado do texto. */
export function EsquemasDaAula({ id }: { id: string }) {
  const lista = esquemas[id];
  if (!lista?.length) return null;
  return (
    <div className="esquemas">
      {lista.map((e) => (
        <figure key={e.titulo} className="esquema">
          <figcaption>{e.titulo}</figcaption>
          <Corpo e={e} />
        </figure>
      ))}
    </div>
  );
}

const pontos = (f: (x: number) => number, de: number, ate: number, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => de + ((ate - de) * i) / n).map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${f(x).toFixed(1)}`).join('');

const PARES = ['A–T', 'C–G', 'T–A', 'G–C', 'A–T', 'G–C', 'T–A'];
const fita = (x: number, lado: number) => 80 + lado * 38 * Math.cos(((x - 20) / 280) * Math.PI * 2);

function Dna() {
  return (
    <svg viewBox="0 0 320 175" role="img" aria-label="Duas fitas torcidas ligadas por pares de bases: A com T, C com G. Um trecho está marcado como gene.">
      <rect x="112" y="28" width="96" height="104" rx="8" className="esq-area" />
      {PARES.map((p, i) => {
        const x = 34 + i * 42;
        const [y1, y2] = [fita(x, 1), fita(x, -1)];
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={y1} y2={y2} className="esq-traco" />
            {Math.abs(y1 - y2) > 52 && <text x={x + 4} y={84} className="esq-mini">{p}</text>}
          </g>
        );
      })}
      <path d={pontos((x) => fita(x, 1), 20, 300)} className="esq-linha1" />
      <path d={pontos((x) => fita(x, -1), 20, 300)} className="esq-linha2" />
      <text x="160" y="155" textAnchor="middle">um gene: um trecho do DNA</text>
    </svg>
  );
}

const DESENHO: Record<'queda' | 'estufa' | 'dna' | 'juros' | 'esquecimento', ReactNode> = {
  queda: (
    <svg viewBox="0 0 320 190" role="img" aria-label="Uma bola pesada e uma leve, soltas da mesma altura, lado a lado em cada instante da queda.">
      {[24, 34, 64, 114].map((y, i) => (
        <g key={y} opacity={0.35 + i * 0.21}>
          <circle cx="110" cy={y + 18} r="17" className="esq-cheio" />
          <circle cx="210" cy={y + 18} r="8" className="esq-cheio2" />
          <line x1="132" x2="198" y1={y + 18} y2={y + 18} className="esq-traco" strokeDasharray="3 4" />
        </g>
      ))}
      <line x1="50" x2="270" y1="151" y2="151" className="esq-eixo-l" />
      <text x="110" y="173" textAnchor="middle">pesada</text>
      <text x="210" y="173" textAnchor="middle">leve</text>
    </svg>
  ),
  estufa: (
    <svg viewBox="0 0 320 200" role="img" aria-label="A luz do Sol atravessa a camada de gases e aquece a Terra; parte do calor escapa e parte é devolvida pelos gases.">
      <defs>
        <marker id="esq-seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="context-stroke" /></marker>
      </defs>
      <circle cx="36" cy="32" r="18" className="esq-sol" />
      <rect x="0" y="76" width="320" height="26" className="esq-area" />
      <text x="312" y="93" textAnchor="end" className="esq-mini">gases: CO₂, metano</text>
      <path d="M0 176Q160 146 320 176V200H0Z" className="esq-cheio2" />
      <path d="M54 46 112 154" className="esq-linha-sol" markerEnd="url(#esq-seta)" />
      <path d="M140 154 164 26" className="esq-linha1" markerEnd="url(#esq-seta)" />
      <path d="M176 154 200 92 226 152" className="esq-linha1" markerEnd="url(#esq-seta)" />
      <text x="62" y="28" className="esq-mini">luz do Sol</text>
      <text x="172" y="34" className="esq-mini">parte do calor escapa</text>
      <text x="232" y="134" className="esq-mini">parte volta</text>
    </svg>
  ),
  dna: <Dna />,
  juros: (
    <svg viewBox="0 0 320 200" role="img" aria-label="Gráfico: em 30 anos, os juros simples sobem em linha reta até 4 mil reais; os compostos fazem uma curva até cerca de 17.400 reais.">
      <path d="M40 14V166H300" className="esq-eixo-l" fill="none" />
      <path d={pontos((x) => 166 - (1 + 0.1 * ((x - 40) / 8)) * 8, 40, 280)} className="esq-linha2" />
      <path d={pontos((x) => 166 - 1.1 ** ((x - 40) / 8) * 8, 40, 280)} className="esq-linha1" />
      <text x="272" y="22" textAnchor="end">compostos: R$ 17.400</text>
      <text x="298" y="160" textAnchor="end">simples: R$ 4.000</text>
      <text x="40" y="184" textAnchor="middle" className="esq-mini">hoje</text>
      <text x="160" y="184" textAnchor="middle" className="esq-mini">15 anos</text>
      <text x="280" y="184" textAnchor="middle" className="esq-mini">30 anos</text>
    </svg>
  ),
  esquecimento: (
    <svg viewBox="0 0 320 200" role="img" aria-label="A lembrança cai rápido sem revisão. Depois de cada revisão ela volta ao alto e cai mais devagar.">
      <path d="M34 14V166H308" className="esq-eixo-l" fill="none" />
      <path d={pontos((x) => 158 - 132 * Math.exp(-(x - 34) / 42), 34, 300)} className="esq-linha2" strokeDasharray="5 5" />
      <path d={`${pontos((x) => 158 - 132 * Math.exp(-(x - 34) / 42), 34, 74)}L74 26${pontos((x) => 158 - 132 * Math.exp(-(x - 74) / 110), 74, 150).replace('M', 'L')}L150 26${pontos((x) => 158 - 132 * Math.exp(-(x - 150) / 330), 150, 300).replace('M', 'L')}`} className="esq-linha1" />
      <text x="74" y="18" textAnchor="middle" className="esq-mini">revisão</text>
      <text x="150" y="18" textAnchor="middle" className="esq-mini">revisão</text>
      <text x="300" y="104" textAnchor="end" className="esq-mini">com revisões</text>
      <text x="300" y="146" textAnchor="end" className="esq-mini">sem revisão</text>
      <text x="300" y="184" textAnchor="end" className="esq-mini">tempo</text>
      <text x="24" y="100" transform="rotate(-90 24 100)" textAnchor="middle" className="esq-mini">lembrança</text>
    </svg>
  ),
};
