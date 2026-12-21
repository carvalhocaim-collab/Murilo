import type { ReactNode } from 'react';
import type { Modulo } from '../conteudo';

/** Etiqueta do tipo de afirmação, para separar definição, pesquisa, debate e hipótese. */
function Etiqueta({ tipo }: { tipo: 'definicao' | 'pesquisa' | 'debate' | 'hipotese' | 'leitura' | 'pratica' }) {
  const t = {
    definicao: 'Definição',
    pesquisa: 'Pesquisa empírica',
    debate: 'Debate aberto',
    hipotese: 'Tensão: hipótese para a versão 0.6',
    leitura: 'Fontes',
    pratica: 'Para escrever',
  }[tipo];
  return <span className={`etiqueta etiqueta-${tipo}`}>{t}</span>;
}

function Secao({ titulo, etiqueta, children }: { titulo: string; etiqueta: Parameters<typeof Etiqueta>[0]['tipo']; children: ReactNode }) {
  return (
    <section className="secao-texto">
      <div className="secao-cabeca">
        <h3>{titulo}</h3>
        <Etiqueta tipo={etiqueta} />
      </div>
      {children}
    </section>
  );
}

/** Módulos que tratam de sofrimento psíquico ou de finitude recebem uma nota de cuidado. */
const MODULOS_SENSIVEIS = new Set(['m5', 'm6']);

export function TextoBase({ modulo }: { modulo: Modulo }) {
  return (
    <div className="texto-base">
      <p className="sentencas">
        <span className="sobretitulo">Sentenças-âncora · Livro {modulo.livro}</span>
        {modulo.sentencas}
      </p>

      <Secao titulo="Conceitos-chave" etiqueta="definicao">
        <dl className="conceitos">
          {modulo.conceitos.map((c) => (
            <div key={c.nome}>
              <dt>
                {c.nome} {c.disciplina && <span className="disciplina">{c.disciplina}</span>}
              </dt>
              <dd>{c.definicao}</dd>
            </div>
          ))}
        </dl>
      </Secao>

      <Secao titulo="Autores e leituras" etiqueta="leitura">
        <ul className="lista">
          {modulo.autores.map((a, i) => (
            <li key={i}>
              {a.rotulo && <strong>{a.rotulo}: </strong>}
              {a.texto}
            </li>
          ))}
        </ul>
      </Secao>

      {modulo.evidencias.length > 0 && (
        <Secao titulo="Evidências" etiqueta="pesquisa">
          <ul className="lista">
            {modulo.evidencias.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </Secao>
      )}

      <Secao titulo="Críticas" etiqueta="debate">
        <ul className="lista">
          {modulo.criticas.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </Secao>

      <Secao titulo="Tensões com o Rascunho" etiqueta="hipotese">
        <ul className="lista">
          {modulo.tensoes.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </Secao>

      {MODULOS_SENSIVEIS.has(modulo.id) && <NotaCuidado />}
    </div>
  );
}

export function NotaCuidado({ abertura = 'Este módulo trata de temas pesados.' }: { abertura?: string }) {
  return (
    <aside className="nota-cuidado">
      {abertura} Estudá-los não substitui cuidado. Se você estiver passando por sofrimento, o CVV
      atende de graça, 24 horas, pelo telefone 188 ou em <a href="https://cvv.org.br" target="_blank" rel="noreferrer">cvv.org.br</a>.
    </aside>
  );
}
