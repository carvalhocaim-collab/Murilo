import { useId, type ReactNode } from 'react';
import { NIVEIS } from '../conteudo';
import type { SituacaoNivel } from '../dados/srs';

type Parte = { nivel: number; d: string; direcao: 'horizontal' | 'vertical'; caixa: [number, number, number, number] };

// Cada parte do templo corresponde a um nível. Coordenadas num quadro de 320 × 250.
const COLUNAS = [40, 82, 124, 166, 208, 250].map((x) => `M${x} 128h22v80h-22z`).join('');
const PARTES: Parte[] = [
  { nivel: 1, d: 'M20 212h280v14H20zM8 228h304v14H8z', direcao: 'horizontal', caixa: [8, 212, 304, 30] },
  { nivel: 2, d: COLUNAS, direcao: 'vertical', caixa: [40, 128, 232, 80] },
  { nivel: 3, d: 'M26 102h268v22H26z', direcao: 'horizontal', caixa: [26, 102, 268, 22] },
  { nivel: 4, d: 'M20 98 160 50l140 48z', direcao: 'vertical', caixa: [20, 50, 280, 48] },
  {
    nivel: 5,
    d: 'M160 6a7 7 0 1 1 0 14a7 7 0 1 1 0-14zM151 46l3-22h12l3 22z',
    direcao: 'vertical',
    caixa: [151, 6, 18, 40],
  },
];

export function Templo({ situacao, rotulo, compacto = false }: { situacao: SituacaoNivel[]; rotulo?: string; compacto?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const resumo = situacao
    .map((s) => `${NIVEIS[s.nivel - 1].nome}: ${s.liberado ? `${s.firmes} de ${s.total} firmes` : 'ainda fechado'}`)
    .join('; ');
  return (
    <svg
      viewBox="0 0 320 250"
      className={compacto ? 'templo templo-compacto' : 'templo'}
      role="img"
      aria-label={`${rotulo ? rotulo + '. ' : ''}${resumo}`}
    >
      <defs>
        {PARTES.map((p) => {
          const s = situacao[p.nivel - 1];
          const [x, y, w, h] = p.caixa;
          const f = s?.progresso ?? 0;
          return (
            <clipPath id={`${uid}-${p.nivel}`} key={p.nivel}>
              {p.direcao === 'horizontal' ? (
                <rect x={x} y={y} width={w * f} height={h} />
              ) : (
                <rect x={x} y={y + h * (1 - f)} width={w} height={h * f} />
              )}
            </clipPath>
          );
        })}
      </defs>
      {PARTES.map((p) => {
        const s = situacao[p.nivel - 1];
        const fechado = !s?.liberado;
        return (
          <g key={p.nivel}>
            <path d={p.d} className={fechado ? 'templo-fechado' : 'templo-base'} />
            {!fechado && <path d={p.d} className="templo-cheio" clipPath={`url(#${uid}-${p.nivel})`} />}
          </g>
        );
      })}
    </svg>
  );
}

/** Faixa de meandro grego, decorativa. */
export function Meandro({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`meandro ${className}`} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="24" height="14" patternUnits="userSpaceOnUse">
          <rect width="24" height="14" className="meandro-fundo" />
          <path d="M0 12H18V2H5V9H13V5H9" fill="none" className="meandro-traco" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="100%" height="14" fill={`url(#${id})`} />
    </svg>
  );
}

export type Humor = 'atenta' | 'feliz' | 'pensando' | 'consolando';

/** A Coruja do app. O humor muda só os olhos e o bico: feliz (olhos em arco), pensando (olhar para o lado), consolando (olhos suaves). */
export function Coruja({ tamanho = 30, humor = 'atenta' }: { tamanho?: number; humor?: Humor }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden="true" className={`coruja coruja-${humor}`}>
      <path d="M16 15l7 6h18l7-6v22a16 16 0 0 1-32 0z" fill="#C8643B" />
      <circle cx="26" cy="31" r="6" fill="#F1E5CE" />
      <circle cx="38" cy="31" r="6" fill="#F1E5CE" />
      {humor === 'feliz' ? (
        <path d="M22.5 32.5q3.5-4.5 7 0M34.5 32.5q3.5-4.5 7 0" fill="none" stroke="#14100D" strokeWidth="2.2" strokeLinecap="round" />
      ) : humor === 'consolando' ? (
        <path d="M22.8 30.5q3.2 3 6.4 0M34.8 30.5q3.2 3 6.4 0" fill="none" stroke="#14100D" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <>
          <circle cx={humor === 'pensando' ? 28 : 26} cy={humor === 'pensando' ? 29 : 31} r="2.6" fill="#14100D" />
          <circle cx={humor === 'pensando' ? 40 : 38} cy={humor === 'pensando' ? 29 : 31} r="2.6" fill="#14100D" />
        </>
      )}
      <path d="M30 39l2 3.4 2-3.4z" fill="#C9A24A" />
      {humor === 'feliz' && <path d="M21 38.5h3M40 38.5h3" stroke="#E2825A" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}

const ANFORA =
  'M22 4H38V10C38 14 34 16 34 20C48 26 54 40 52 58C50 74 40 86 34 92H26C20 86 10 74 8 58C6 40 12 26 26 20C26 16 22 14 22 10Z';

/** Ânfora que se enche de 0 a 1: usada no placar e nos estados vazios. */
export function Anfora({ cheia = 0, tamanho = 56 }: { cheia?: number; tamanho?: number }) {
  const id = useId().replace(/:/g, '');
  const f = Math.max(0, Math.min(1, cheia));
  return (
    <svg className="anfora" width={tamanho * 0.6} height={tamanho} viewBox="0 0 60 100" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <rect x="0" y={8 + 90 * (1 - f)} width="60" height={90 * f} />
        </clipPath>
      </defs>
      <path d="M26 23C13 20 12 36 20 39M34 23C47 20 48 36 40 39" fill="none" className="anfora-alca" strokeWidth="3" />
      <path d={ANFORA} className="anfora-vazia" />
      <path d={ANFORA} className="anfora-cheia" clipPath={`url(#${id})`} />
      <rect x="23" y="92" width="14" height="6" className="anfora-pe" />
      <path d="M11 50H49M10 62H50" className="anfora-faixa" strokeWidth="2.5" />
    </svg>
  );
}

/** Estado vazio com ilustração e um próximo passo. */
export function Vazio({
  desenho = 'anfora',
  titulo,
  children,
}: {
  desenho?: 'anfora' | 'coruja' | 'coluna';
  titulo: string;
  children?: ReactNode;
}) {
  return (
    <div className="vazio">
      <div className="vazio-desenho" aria-hidden="true">
        {desenho === 'coruja' ? (
          <Coruja tamanho={64} />
        ) : desenho === 'coluna' ? (
          <svg width="48" height="72" viewBox="0 0 48 72">
            <path d="M4 4h40v6H4zM10 12h28v46H10zM4 60h40v8H4z" className="anfora-vazia" />
            <path d="M17 14v42M24 14v42M31 14v42" className="anfora-faixa" strokeWidth="1.5" />
          </svg>
        ) : (
          <Anfora cheia={0} tamanho={72} />
        )}
      </div>
      <div className="vazio-texto">
        <strong>{titulo}</strong>
        {children}
      </div>
    </div>
  );
}
