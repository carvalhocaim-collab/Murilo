import { useId } from 'react';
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

export function Coruja({ tamanho = 30 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M16 15l7 6h18l7-6v22a16 16 0 0 1-32 0z" fill="#C8643B" />
      <circle cx="26" cy="31" r="6" fill="#F1E5CE" />
      <circle cx="38" cy="31" r="6" fill="#F1E5CE" />
      <circle cx="26" cy="31" r="2.6" fill="#14100D" />
      <circle cx="38" cy="31" r="2.6" fill="#14100D" />
      <path d="M30 39l2 3.4 2-3.4z" fill="#C9A24A" />
    </svg>
  );
}
