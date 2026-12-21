import { REVISAO } from '../conteudo/revisao';

/** Selo de fatos conferidos, com link para as fontes e as correções. */
export function AvisoConferido() {
  return (
    <p className="aviso-pequeno aviso-conferido">
      <span className="selo-conferido">Conferido em {REVISAO.dataCurta}</span> Datas e números revisados com obras de referência.{' '}
      <a href="#/fontes">Ver fontes e correções</a>
    </p>
  );
}
