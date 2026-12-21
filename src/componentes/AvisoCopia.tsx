import { useState } from 'react';
import { DIAS_PARA_AVISAR, diasSemCopia, guardarCopia } from '../dados/backup';

/** Lembrete no Início quando faz mais de uma semana sem cópia de segurança. */
export function AvisoCopia() {
  const [dias, setDias] = useState(() => diasSemCopia());
  const [fechado, setFechado] = useState(false);
  if (fechado || (dias !== null && dias < DIAS_PARA_AVISAR)) return null;
  return (
    <p className="aviso-copia" role="status">
      <span>{dias === null ? 'Seus estudos ainda não têm cópia de segurança.' : `Última cópia há ${dias} dias.`}</span>
      <button type="button" className="link-botao" onClick={async () => { if ((await guardarCopia()) !== 'cancelada') setDias(diasSemCopia()); }}>
        Guardar cópia
      </button>
      <button type="button" className="link-botao discreto" onClick={() => setFechado(true)} aria-label="Lembrar depois">
        Depois
      </button>
    </p>
  );
}
