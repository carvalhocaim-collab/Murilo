import { creditosRetratos } from '../componentes/Imagens';
import { CORRECOES, FONTES, LIMITES, REVISAO } from '../conteudo/revisao';

export function Fontes() {
  return (
    <div className="pagina estreita">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Mundo · Revisão de fatos</span>
        <h1>Fontes e correções</h1>
        <p className="subtitulo">Revisão de {REVISAO.data}. {REVISAO.oQue}</p>
      </header>

      <section className="painel">
        <h2 className="sobretitulo">O que foi corrigido</h2>
        <ol className="lista-correcoes">
          {CORRECOES.map((c) => (
            <li key={c.onde}>
              <h3>{c.onde}</h3>
              <p><span className="selo-antes">Antes</span> {c.antes}</p>
              <p><span className="selo-depois">Agora</span> {c.depois}</p>
              <p className="aviso-pequeno">Fonte: {c.fonte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Obras usadas na conferência</h2>
        <ul className="lista-fontes">
          {FONTES.map((f) => (
            <li key={f.nome}><strong>{f.nome}</strong>: {f.usadaPara}.</li>
          ))}
        </ul>
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Limites desta revisão</h2>
        <p>{LIMITES}</p>
        <p><a href="#/coruja" className="botao-secundario">Perguntar à Coruja</a></p>
      </section>

      <section className="painel" aria-labelledby="t-imagens">
        <h2 id="t-imagens" className="sobretitulo">Imagens</h2>
        <p>
          Os retratos vêm do Wikimedia Commons, só com licenças livres (domínio público ou Creative Commons), e cada um leva o crédito do autor.
          As capas vêm da Open Library e servem para reconhecer o livro; quando não há capa da edição em português, aparece a de outra edição.
        </p>
        {creditosRetratos().length > 0 && (
          <details className="perguntas">
            <summary>Créditos dos {creditosRetratos().length} retratos</summary>
            <ul className="lista">
              {creditosRetratos().map(([k, r]) => (
                <li key={k}>{r.nome}: <a href={r.fonte}>{r.autor}</a>, {r.licenca}</li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </div>
  );
}
