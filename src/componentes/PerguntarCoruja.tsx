import { Coruja } from './Templo';

/** Atalho para abrir a Coruja já sabendo o que o estudante está estudando. */
export function PerguntarCoruja({ tipo, id, texto = 'Perguntar à Coruja' }: { tipo: string; id: string; texto?: string }) {
  return (
    <a className="perguntar-coruja" href={`#/coruja/${tipo}/${id}`}>
      <Coruja tamanho={22} />
      <span>{texto}</span>
    </a>
  );
}
