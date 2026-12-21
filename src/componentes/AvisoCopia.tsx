import { useState } from 'react';
import { DIAS_PARA_AVISAR, diasSemCopia, guardarCopia } from '../dados/backup';

/** Lembrete no Início quando faz mais de uma semana sem cópia de segurança. */
export function AvisoCopia() {
  const [dias, setDias] = useState(() => diasSemCopia());
  const [fechado, setFechado] = useState(false);
  if (fechado || (dias !== null && dias < DIAS_PARA_AVISAR)) return null;
  return (
    <section className="painel aviso-copia" role="status">
      <p>
        <strong>{dias === null ? 'Você ainda não guardou nenhuma cópia.' : `Faz ${dias} dias desde a última cópia.`}</strong>{' '}
        Seus estudos e fichas ficam só neste aparelho. Uma cópia no Drive ou no WhatsApp protege tudo se o celular quebrar ou for trocado.
      </p>
      <div className="acoes">
        <button type="button" className="botao" onClick={async () => { if ((await guardarCopia()) !== 'cancelada') setDias(diasSemCopia()); }}>
          Guardar cópia agora
        </button>
        <button type="button" className="link-botao" onClick={() => setFechado(true)}>Depois</button>
        <a href="#/ajustes">Cópia automática</a>
      </div>
    </section>
  );
}
