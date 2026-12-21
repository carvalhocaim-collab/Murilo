import { useState } from 'react';
import dados from '../conteudo/imagens.json';

type Retrato = { arquivo: string; nome: string; autor: string; licenca: string; fonte: string };
type Capa = { arquivo: string; edicao: string; fonte: string };
const pessoas = dados.pessoas as Record<string, Retrato>;
const livros = dados.livros as Record<string, Capa>;
const daFicha = dados.retratoDaFicha as Record<string, string>;

const caminho = (pasta: string, arq: string) => `${import.meta.env.BASE_URL}imagens/${pasta}/${arq}`;

/** Chave do retrato de uma aula (pelo id da aula, ou pela ficha do pensador). */
export const retratoDaAula = (a: { id: string; ficha: string }) => (pessoas[a.id] ? a.id : daFicha[a.ficha]);
export const retratoDaFicha = (ficha: string) => daFicha[ficha];
/** Nome da pessoa do retrato (útil nas aulas de tema, em que a foto é de alguém ligado ao tema). */
export const pessoaDoRetrato = (chave?: string) => (chave ? pessoas[chave]?.nome : undefined);
export const temRetrato = (chave?: string) => !!(chave && pessoas[chave]);
export const temCapa = (id: string) => !!livros[id];
export const creditosRetratos = () => Object.entries(pessoas);
export const creditosCapas = () => Object.entries(livros);

/** Foto de uma pessoa, do Wikimedia Commons, com crédito e licença. Sem foto, não mostra nada. */
export function Retrato({ chave, nome, tamanho = 'medio' }: { chave?: string; nome: string; tamanho?: 'pequeno' | 'medio' }) {
  const [falhou, setFalhou] = useState(false);
  const r = chave ? pessoas[chave] : undefined;
  if (!r || falhou) return null;
  return (
    <figure className={`retrato retrato-${tamanho}`}>
      <img src={caminho('pessoas', r.arquivo)} alt={`Retrato de ${nome}`} loading="lazy" onError={() => setFalhou(true)} />
      {tamanho === 'medio' && (
        <figcaption>
          <a href={r.fonte}>{r.autor}</a> · {r.licenca}, via Wikimedia Commons
        </figcaption>
      )}
    </figure>
  );
}

/** Capa de um livro, da Open Library. Sem capa, mostra um bloco com o título. */
export function Capa({ id, titulo, autor, tamanho = 'pequeno' }: { id: string; titulo: string; autor: string; tamanho?: 'pequeno' | 'grande' }) {
  const [falhou, setFalhou] = useState(false);
  const c = livros[id];
  if (!c || falhou) {
    return (
      <span className={`capa capa-${tamanho} capa-vazia`} aria-hidden="true">
        <span>{titulo}</span>
        <small>{autor}</small>
      </span>
    );
  }
  return (
    <figure className={`capa capa-${tamanho}`}>
      <img src={caminho('livros', c.arquivo)} alt={`Capa de ${titulo}`} loading="lazy" onError={() => setFalhou(true)} />
      {tamanho === 'grande' && (
        <figcaption>
          {c.edicao === 'edição em português' ? 'Capa de uma edição em português' : 'Capa de outra edição, para reconhecer o livro'} ·{' '}
          <a href={c.fonte}>Open Library</a>
        </figcaption>
      )}
    </figure>
  );
}
