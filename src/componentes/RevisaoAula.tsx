import type { RevisaoAula as Revisao } from '../conteudo';
import { dataConferida } from '../dados/brasil';

/** Selo da aula conferida, com as fontes abertas na conferência e o que mudou no texto. */
export function RevisaoAula({ revisao }: { revisao: Revisao }) {
  const { em, fontes, correcoes } = revisao;
  return (
    <details className="revisao-aula">
      <summary>
        <span className="selo-conferido">Fatos conferidos</span> {fontes.length} {fontes.length === 1 ? 'fonte' : 'fontes'}
        {correcoes.length > 0 && ` · ${correcoes.length} ${correcoes.length === 1 ? 'correção' : 'correções'}`}
      </summary>
      <p className="aviso-pequeno">
        Conferida pelo Claude, uma IA, em {dataConferida(em)}: datas, vidas, números e ideias principais. As críticas resumem outros autores, e as obras deles não foram abertas.
      </p>
      <h2 className="sobretitulo">Fontes</h2>
      <ul className="lista-fontes">
        {fontes.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{f.nome}</a></li>)}
      </ul>
      {correcoes.length > 0 && (
        <>
          <h2 className="sobretitulo">O que foi corrigido</h2>
          <ol className="lista-correcoes">
            {correcoes.map((c) => (
              <li key={c.antes}>
                <p><span className="selo-antes">Antes</span> {c.antes}</p>
                <p><span className="selo-depois">Agora</span> {c.depois}</p>
                {c.fonte && <p className="aviso-pequeno"><a href={c.fonte} target="_blank" rel="noreferrer">Ver a fonte</a></p>}
              </li>
            ))}
          </ol>
        </>
      )}
    </details>
  );
}
