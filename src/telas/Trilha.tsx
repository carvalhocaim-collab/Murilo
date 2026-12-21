import { etapas, mapaIntro, modulos, NIVEIS } from '../conteudo';
import { Templo } from '../componentes/Templo';
import { useEstado } from '../dados/estado';
import { nivelAtual, situacaoModulo } from '../dados/srs';

export function Trilha() {
  const { estados, exerciciosFeitos } = useEstado();
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">O templo da</span>
        <h1>Filosofia do Rascunho</h1>
        <p className="subtitulo">{mapaIntro}</p>
      </header>
      {etapas.map((e) => (
        <section key={e.numero} className="etapa" aria-labelledby={`etapa-${e.numero}`}>
          <h2 id={`etapa-${e.numero}`} className="titulo-etapa">
            <span>Etapa {e.numero}</span> {e.nome}: {e.subtitulo}
          </h2>
          <ul className="grade-modulos">
            {modulos
              .filter((m) => m.etapa === e.numero)
              .map((m) => {
                const sit = situacaoModulo(m, estados, exerciciosFeitos.get(m.id) ?? 0);
                const n = nivelAtual(sit);
                const iniciado = sit.some((s) => s.introduzidos > 0);
                return (
                  <li key={m.id}>
                    <a className={iniciado ? 'cartao-modulo erguendo' : 'cartao-modulo'} href={`#/modulo/${m.id}`}>
                      <Templo situacao={sit} compacto />
                      <span className="sobretitulo">
                        Módulo {m.numero} · Livro {m.livro}
                      </span>
                      <strong className="titulo-modulo pequeno">{m.titulo}</strong>
                      <span className="pergunta-curta">{m.perguntaCurta}</span>
                      <span className="nota-lateral">
                        {n > 0 ? `Erguido até: ${NIVEIS[n - 1].nome}` : iniciado ? 'Em construção' : 'Não iniciado'} · {n} de 5 partes
                      </span>
                      <span className="niveis-mini" aria-hidden="true">
                        {sit.map((s) => (
                          <span key={s.nivel} className={s.liberado ? '' : 'fechado'}>
                            {s.liberado && <i style={{ width: `${Math.round(s.progresso * 100)}%` }} />}
                          </span>
                        ))}
                      </span>
                    </a>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
