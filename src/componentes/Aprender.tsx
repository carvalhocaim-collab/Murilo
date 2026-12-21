import { useState } from 'react';
import { aulas, type Aula, type CartaoConteudo } from '../conteudo';
import { useEstado } from '../dados/estado';
import { Escrita } from './Escrita';

const anoCurto = (n: number) => (n < 0 ? `${-n} a.C.` : `${n}`);

/** Três cartões da aula, espalhados do começo ao fim, preferindo os mais básicos. */
export function cartoesDoPreTeste(a: Aula): CartaoConteudo[] {
  const base = a.cartoes.filter((c) => c.nivel <= 2);
  const lista = base.length >= 3 ? base : a.cartoes;
  if (lista.length <= 3) return lista;
  return [0, Math.floor(lista.length / 2), lista.length - 1].map((i) => lista[i]);
}

/** Índices das escritas do pré-teste: a pergunta de abertura usa o 0. */
const INDICE_PALPITE = (i: number) => i + 1;

/**
 * Pré-teste: tentar responder antes de ler, mesmo sem saber.
 * Errar aqui não conta nada; serve para a leitura procurar as respostas.
 */
export function PreTeste({ aula, aoTerminar }: { aula: Aula; aoTerminar: () => void }) {
  const { escrever } = useEstado();
  const perguntas = cartoesDoPreTeste(aula);
  const [palpites, setPalpites] = useState<string[]>(() => perguntas.map(() => ''));
  const [salvando, setSalvando] = useState(false);

  async function guardar() {
    setSalvando(true);
    try {
      for (const [i, p] of palpites.entries()) {
        await escrever(`aula:${aula.id}`, 'abertura', INDICE_PALPITE(i), p.trim() || '(não sei)');
      }
      aoTerminar();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section className="painel painel-faixa pre-teste" aria-labelledby="t-preteste">
      <span className="sobretitulo">Pré-teste · 3 perguntas</span>
      <h2 id="t-preteste" className="titulo-secao">Chute antes de ler</h2>
      <p className="nota-lateral">
        Você ainda não leu a aula, então é normal não saber. Tentar responder antes faz a leitura procurar as respostas, e
        isso ajuda a lembrar depois. Escreva o que imagina, ou deixe em branco. No fim da aula você compara.
      </p>
      <ol className="lista-preteste">
        {perguntas.map((c, i) => (
          <li key={c.id}>
            <label htmlFor={`palpite-${c.id}`} className="rotulo">{c.frente}</label>
            <textarea
              id={`palpite-${c.id}`}
              rows={2}
              value={palpites[i]}
              onChange={(e) => setPalpites((l) => l.map((x, k) => (k === i ? e.target.value : x)))}
            />
          </li>
        ))}
      </ol>
      <div className="acoes">
        <button type="button" className="botao" disabled={salvando} onClick={guardar}>
          Guardar os chutes e ler a aula
        </button>
        <button type="button" className="botao-secundario" onClick={aoTerminar}>
          Pular
        </button>
      </div>
    </section>
  );
}

/** Depois da aula: o que você chutou antes de ler, ao lado da resposta. */
export function PalpitesComparados({ aula }: { aula: Aula }) {
  const { versoes } = useEstado();
  const perguntas = cartoesDoPreTeste(aula);
  const feitos = perguntas.map((c, i) => ({ c, palpite: versoes(`aula:${aula.id}`, 'abertura', INDICE_PALPITE(i))[0]?.texto }));
  if (!feitos.some((f) => f.palpite)) return null;
  return (
    <div className="citacao palpites">
      <span className="sobretitulo">Seus chutes antes de ler</span>
      <ul className="lista-palpites">
        {feitos.map(({ c, palpite }) => (
          <li key={c.id}>
            <strong>{c.frente}</strong>
            <span>Você chutou: {palpite ?? '(não respondeu)'}</span>
            <span>Resposta: {c.verso}</span>
          </li>
        ))}
      </ul>
      <p className="nota-lateral">Repare no que mudou: o erro de antes é o que mais marca o que você aprendeu.</p>
    </div>
  );
}

/** Pergunta "por quê?" de um conceito: explicar a razão prende a ideia ao que você já sabe. */
export function PorQue({ aula, indice, conceito }: { aula: Aula; indice: number; conceito: string }) {
  const { versoes } = useEstado();
  const respondida = versoes(`aula:${aula.id}`, 'exercicio', 10 + indice).length > 0;
  return (
    <details className="por-que" open={false}>
      <summary>{respondida ? 'Por quê? (respondido)' : 'Por quê? Explique com suas palavras'}</summary>
      <Escrita
        modulo={`aula:${aula.id}`}
        tipo="exercicio"
        indice={10 + indice}
        linhas={3}
        rotulo={`Por que “${conceito}” faz sentido? O que no exemplo mostra isso? Use algo que você já conhece.`}
      />
    </details>
  );
}

/** Mapa da aula: a pergunta no centro e as ideias em volta, para ver o todo de uma vez. */
export function MapaAula({ aula }: { aula: Aula }) {
  return (
    <figure className="mapa-aula" aria-labelledby={`mapa-${aula.id}`}>
      <div className="mapa-centro">
        <strong>{aula.nome}</strong>
        <span>{aula.pergunta}</span>
      </div>
      <ul className="mapa-ramos">
        {aula.conceitos.map((c, i) => (
          <li key={c.nome}>
            <span className="mapa-numero" aria-hidden="true">{i + 1}</span>
            <strong>{c.nome}</strong>
          </li>
        ))}
      </ul>
      <figcaption id={`mapa-${aula.id}`} className="nota-lateral">
        O mapa da aula. Feche os olhos e tente lembrar as {aula.conceitos.length} ideias em volta da pergunta.
      </figcaption>
    </figure>
  );
}

/** A aula na linha do tempo da sua área: quem veio antes e quem veio depois. */
export function LinhaDaArea({ aula }: { aula: Aula }) {
  const lista = aulas.filter((x) => x.area === aula.area).sort((a, b) => a.ano - b.ano);
  if (lista.length < 3) return null;
  const pos = lista.indexOf(aula);
  const passo = 100 / (lista.length - 1);
  return (
    <figure className="linha-area">
      <div className="linha-area-trilho">
        {lista.map((x, i) => (
          <a
            key={x.id}
            href={`#/aula/${x.id}`}
            className={`linha-area-ponto${x.id === aula.id ? ' atual' : ''}`}
            style={{ left: `${i * passo}%` }}
            title={`${x.nome} · ${anoCurto(x.ano)}`}
            aria-label={`${x.nome}, ${anoCurto(x.ano)}`}
            aria-current={x.id === aula.id ? 'page' : undefined}
          />
        ))}
      </div>
      <figcaption className="linha-area-legenda">
        <span>{pos > 0 ? `‹ ${lista[pos - 1].nome} (${anoCurto(lista[pos - 1].ano)})` : ''}</span>
        <strong>{aula.nome} · {anoCurto(aula.ano)}</strong>
        <span>{pos < lista.length - 1 ? `${lista[pos + 1].nome} (${anoCurto(lista[pos + 1].ano)}) ›` : ''}</span>
      </figcaption>
    </figure>
  );
}
