// Os desenhos das aulas de matemática. Cada um sai dos dados da aula, em SVG ou tabela, e a legenda
// diz em palavras o que o desenho mostra (também para leitor de tela).
import type { Esquema } from '../dados/capacidades/aulasMatematica';

const L = 320; // largura do desenho
const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

function Desenho({ e }: { e: Esquema }) {
  switch (e.tipo) {
    case 'grade': {
      const total = e.colunas.reduce((s, c) => s + c.n, 0);
      const vao = (e.colunas.length - 1) * 10;
      const q = Math.min(24, (L - 34 - vao) / total);
      let x = 28;
      const altura = q * e.linhas;
      return (
        <svg viewBox={`0 0 ${x + total * q + vao + 6} ${altura + 34}`} style={{ maxWidth: x + total * q + vao + 40 }}>
          <text x={10} y={altura / 2 + 5} textAnchor="middle">{e.rotuloLinhas}</text>
          {e.colunas.map((c, k) => {
            const x0 = x;
            x += c.n * q + 10;
            return (
              <g key={k}>
                {Array.from({ length: c.n * e.linhas }, (_, i) => (
                  <rect key={i} className={k % 2 ? 'mat-b' : 'mat-a'} x={x0 + (i % c.n) * q + 0.5} y={Math.floor(i / c.n) * q + 0.5} width={q - 1} height={q - 1} />
                ))}
                <text x={x0 + (c.n * q) / 2} y={altura + 22} textAnchor="middle">{c.rotulo}</text>
              </g>
            );
          })}
        </svg>
      );
    }
    case 'fracoes':
      return (
        <svg viewBox={`0 0 ${L} ${e.barras.length * 40}`}>
          {e.barras.map((b, k) => (
            <g key={k}>
              <text x={0} y={k * 40 + 23}>{b.rotulo}</text>
              {Array.from({ length: b.d }, (_, i) => (
                <rect key={i} className={i < b.n ? 'mat-a' : 'mat-vazio'} x={44 + (i * (L - 46)) / b.d} y={k * 40 + 4} width={(L - 46) / b.d} height={28} />
              ))}
            </g>
          ))}
        </svg>
      );
    case 'reta': {
      const px = (v: number) => 20 + ((v - e.de) / (e.ate - e.de)) * (L - 40);
      return (
        <svg viewBox={`0 0 ${L} 78`}>
          <line className="mat-eixo" x1={12} x2={L - 12} y1={42} y2={42} />
          {Array.from({ length: 11 }, (_, i) => <line key={i} className="mat-eixo" x1={px(e.de + ((e.ate - e.de) * i) / 10)} x2={px(e.de + ((e.ate - e.de) * i) / 10)} y1={i % 10 ? 38 : 34} y2={i % 10 ? 46 : 50} />)}
          <text x={px(e.de)} y={68} textAnchor="middle">{fmt(e.de)}</text>
          <text x={px(e.ate)} y={68} textAnchor="middle">{fmt(e.ate)}</text>
          {e.pontos.map((p) => (
            <g key={p.v}>
              <circle className="mat-a" cx={px(p.v)} cy={42} r={6} />
              <text x={px(p.v)} y={24} textAnchor="middle">{p.rotulo}</text>
            </g>
          ))}
        </svg>
      );
    }
    case 'cem':
      return (
        <svg viewBox="0 0 200 200" style={{ maxWidth: 220 }}>
          {Array.from({ length: 100 }, (_, i) => <rect key={i} className={i < e.p ? 'mat-a' : 'mat-vazio'} x={(i % 10) * 20 + 1} y={Math.floor(i / 10) * 20 + 1} width={18} height={18} />)}
        </svg>
      );
    case 'barras': {
      const max = Math.max(...e.valores.map((v) => v.v), e.linha?.v ?? 0);
      const w = (L - 20) / e.valores.length;
      const y = (v: number) => 20 + (1 - v / max) * 120;
      return (
        <svg viewBox={`0 0 ${L} 166`}>
          {e.valores.map((v, i) => (
            <g key={i}>
              <rect className="mat-a" x={10 + i * w + w * 0.2} y={y(v.v)} width={w * 0.6} height={140 - y(v.v)} />
              <text x={10 + i * w + w / 2} y={y(v.v) - 5} textAnchor="middle">{fmt(v.v)}</text>
              <text x={10 + i * w + w / 2} y={160} textAnchor="middle">{v.rotulo}</text>
            </g>
          ))}
          <line className="mat-eixo" x1={6} x2={L - 6} y1={140} y2={140} />
          {e.linha && (
            <>
              <line className="mat-media" x1={6} x2={L - 6} y1={y(e.linha.v)} y2={y(e.linha.v)} />
              <text x={8} y={y(e.linha.v) - 6}>{e.linha.rotulo}</text>
            </>
          )}
        </svg>
      );
    }
    case 'pizza': {
      let a = -Math.PI / 2;
      return (
        <svg viewBox="0 0 320 170">
          {e.fatias.map((f, i) => {
            const b = a + (f.pct / 100) * 2 * Math.PI;
            const d = `M85 85 L${85 + 78 * Math.cos(a)} ${85 + 78 * Math.sin(a)} A78 78 0 ${f.pct > 50 ? 1 : 0} 1 ${85 + 78 * Math.cos(b)} ${85 + 78 * Math.sin(b)} Z`;
            a = b;
            const cor = ['mat-a', 'mat-b', 'mat-c'][i % 3];
            return (
              <g key={i}>
                <path className={cor} d={d} />
                <rect className={cor} x={184} y={44 + i * 30} width={14} height={14} />
                <text x={204} y={56 + i * 30}>{f.rotulo}</text>
              </g>
            );
          })}
        </svg>
      );
    }
    case 'retangulo':
      return (
        <svg viewBox="0 0 320 210">
          <rect className="mat-claro" x={50} y={12} width={200} height={160} />
          {e.diagonal !== undefined && <line className="mat-media" x1={50} y1={172} x2={250} y2={12} />}
          <text x={150} y={196} textAnchor="middle">{e.base}</text>
          <text x={258} y={97}>{e.altura}</text>
          <text x={105} y={62} textAnchor="middle">{e.dentro}</text>
        </svg>
      );
    case 'triangulo':
      return (
        <svg viewBox="0 0 280 230" style={{ maxWidth: 300 }}>
          <path className="mat-claro" d="M50 195 H200 V10 Z" />
          <path className="mat-eixo" d="M184 195 V179 H200" fill="none" />
          <text x={125} y={218} textAnchor="middle">{e.base} (cateto)</text>
          <text x={207} y={106}>{e.altura}</text>
          <text x={207} y={123}>(cateto)</text>
          <text x={112} y={88} textAnchor="end">{e.lado}</text>
          <text x={101} y={105} textAnchor="end">(hipotenusa)</text>
        </svg>
      );
    case 'caixa':
      return (
        <svg viewBox="0 0 320 190">
          <path className="mat-a" d="M40 70 H200 V150 H40 Z" />
          <path className="mat-claro" d="M40 70 L90 25 H250 L200 70 Z" />
          <path className="mat-b" d="M200 70 L250 25 V105 L200 150 Z" />
          <text x={120} y={174} textAnchor="middle">{e.comprimento}</text>
          <text x={232} y={144}>{e.largura}</text>
          <text x={34} y={114} textAnchor="end">{e.altura}</text>
        </svg>
      );
    case 'arvore': {
      const n = e.galhos.length * e.folhas.length;
      const h = n * 26 + 8;
      const yf = (g: number, f: number) => (g * e.folhas.length + f) * 26 + 20;
      return (
        <svg viewBox={`0 0 ${L} ${h}`}>
          <text x={0} y={h / 2 + 4}>{e.raiz}</text>
          {e.galhos.map((g, i) => {
            const yg = (yf(i, 0) + yf(i, e.folhas.length - 1)) / 2;
            return (
              <g key={g}>
                <line className="mat-eixo" x1={58} y1={h / 2} x2={96} y2={yg} />
                <text x={100} y={yg + 4}>{g}</text>
                {e.folhas.map((f, k) => (
                  <g key={f}>
                    <line className="mat-eixo" x1={186} y1={yg} x2={224} y2={yf(i, k)} />
                    <text x={228} y={yf(i, k) + 4}>{f}</text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      );
    }
    case 'funcao': {
      const px = (x: number) => 40 + (x / e.xMax) * 264;
      const py = (y: number) => 170 - (y / e.yMax) * 145;
      const f = (x: number) => e.a * x * x + e.b * x + e.c;
      const d = Array.from({ length: 81 }, (_, i) => (i * e.xMax) / 80).filter((x) => f(x) >= -1e-9 && f(x) <= e.yMax).map((x, i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(f(x)).toFixed(1)}`).join('');
      return (
        <svg viewBox="0 0 320 212">
          <path className="mat-eixo" d="M40 14 V170 H312" fill="none" />
          {Array.from({ length: e.xMax + 1 }, (_, i) => <text key={i} x={px(i)} y={187} textAnchor="middle">{i}</text>)}
          <text x={176} y={206} textAnchor="middle">{e.eixoX}</text>
          <text x={46} y={16}>{e.eixoY}</text>
          <path className="mat-curva" d={d} fill="none" />
          {e.pontos.map((p) => (
            <g key={p.x}>
              <circle className="mat-b" cx={px(p.x)} cy={py(f(p.x))} r={5} />
              <text x={p.x === 0 ? px(0) - 6 : px(p.x)} y={p.x === 0 ? py(f(0)) + 4 : py(f(p.x)) - 11} textAnchor={p.x === 0 ? 'end' : 'middle'}>{p.rotulo}</text>
            </g>
          ))}
        </svg>
      );
    }
    case 'linhas':
      return (
        <ol className="mat-linhas">
          {e.linhas.map((l, i) => <li key={i}><strong>{l.conta}</strong><span>{l.nota}</span></li>)}
        </ol>
      );
    case 'tabela':
      return (
        <table className="mat-tabela">
          <thead><tr>{e.cabeca.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>{e.linhas.map((l, i) => <tr key={i}>{l.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
        </table>
      );
  }
}

export function EsquemaMatematica({ e }: { e: Esquema }) {
  const texto = e.tipo === 'linhas' || e.tipo === 'tabela';
  return (
    <figure className="mat-esquema">
      <div aria-hidden={texto ? undefined : true}><Desenho e={e} /></div>
      <figcaption>{e.legenda}</figcaption>
    </figure>
  );
}
