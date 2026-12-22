import type { Aula, Comparacao, FatoDatado, Leituras } from '../conteudo';
import { dataConferida, numerosVelhos } from '../dados/brasil';
import { Fontes } from './Fontes';
import './historiaRecente.css';

/** Partes das aulas de história recente: fatos com fonte e leituras de linhas diferentes. */

export function AvisoConferido({ conferido }: { conferido: string }) {
  return (
    <>
      <p className="aviso-pequeno">Escrita pelo Claude, com os fatos pesquisados até {dataConferida(conferido)}. Ainda a revisar por você.</p>
      {numerosVelhos(conferido, new Date()) && (
        <p className="aviso" role="status">Já se passaram alguns meses desde a pesquisa. Abra as fontes para ver o que mudou.</p>
      )}
    </>
  );
}

export function LinhaDosFatos({ aula, fatos }: { aula: Aula; fatos: FatoDatado[] }) {
  return (
    <section aria-labelledby="fatos">
      <h2 id="fatos" className="titulo-secao">O que aconteceu</h2>
      <p className="nota-lateral">Aqui ficam os fatos, cada um com a fonte. As opiniões sobre eles estão em Leituras.</p>
      <ol className="linha-tempo fatos-aula">
        {fatos.map((f) => (
          <li key={f.titulo} className="fato-aula">
            <span className="fato-data">{f.data}</span>
            <h3>{f.titulo}</h3>
            <p className="texto-leitura">{f.texto}</p>
            <Fontes t={aula} ids={f.fontes} />
          </li>
        ))}
      </ol>
    </section>
  );
}

export function AntesEDepois({ aula, linhas }: { aula: Aula; linhas: Comparacao[] }) {
  return (
    <section aria-labelledby="antes-depois">
      <h2 id="antes-depois" className="titulo-secao">Antes e depois, em números</h2>
      <ul className="antes-depois">
        {linhas.map((l) => (
          <li key={l.tema} className="painel">
            <h3>{l.tema}</h3>
            <div className="par-numeros">
              <p><strong>{l.antes}</strong><span>{l.quandoAntes}</span></p>
              <p><strong>{l.depois}</strong><span>{l.quandoDepois}</span></p>
            </div>
            <Fontes t={aula} ids={l.fontes} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LeiturasEmDisputa({ aula, leituras }: { aula: Aula; leituras: Leituras[] }) {
  return (
    <section aria-labelledby="leituras" className="leituras-aula">
      <h2 id="leituras" className="titulo-secao">Leituras em disputa</h2>
      <p className="nota-lateral">Os fatos são os mesmos. O que muda é o peso que cada um dá a eles. O app não diz qual está certa.</p>
      {leituras.map((l) => (
        <div key={l.pergunta} className="grupo-leituras">
          <h3 className="pergunta-leituras">{l.pergunta}</h3>
          <ul className="causas-brasil">
            {l.itens.map((x) => (
              <li key={x.nome} className="painel">
                <h4>{x.nome}</h4>
                <span className="nota-lateral">{x.quem}</span>
                <p className="texto-leitura">{x.texto}</p>
                <p className="limite-leitura"><strong>O que pesa contra:</strong> {x.limite}</p>
                <Fontes t={aula} ids={x.fontes} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export function VerTambem({ links }: { links: NonNullable<Aula['ver']> }) {
  return (
    <section aria-labelledby="ver-tambem">
      <h2 id="ver-tambem" className="titulo-secao">Continue no app</h2>
      <p className="links-aula">
        {links.map((l) => <a key={l.rota} href={l.rota} className="botao-secundario">{l.texto}</a>)}
      </p>
    </section>
  );
}
