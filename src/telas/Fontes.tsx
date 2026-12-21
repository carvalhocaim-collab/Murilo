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
    </div>
  );
}
