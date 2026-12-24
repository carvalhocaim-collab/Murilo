import type { ReactNode } from 'react';

/** Uma ferramenta guardada: fechada por padrão, abre com um toque. Deixa a tela mais limpa. */
export function Gaveta({ titulo, resumo, children, aberta = false, id }: { titulo: string; resumo?: string; children: ReactNode; aberta?: boolean; id?: string }) {
  return (
    <details className="gaveta" open={aberta} id={id}>
      <summary>
        <span className="gaveta-titulo">{titulo}</span>
        {resumo && <span className="gaveta-resumo">{resumo}</span>}
      </summary>
      <div className="gaveta-conteudo">{children}</div>
    </details>
  );
}
