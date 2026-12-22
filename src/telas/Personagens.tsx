import { AbasArea } from '../componentes/Dividir';
import { Retrato } from '../componentes/Imagens';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { AvisoConferido } from '../componentes/AvisoConferido';
import { useState } from 'react';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { aulaPorId, marcos, paisPorId, pessoaPorId, pessoas } from '../conteudo';
import { areaPorId } from '../conteudo/biblioteca';
import { CartoesPessoas, MarcoCartao } from './Mundo';
import { NaoEncontrado } from './Modulo';

export function Personagens() {
  const [area, setArea] = useState<string>('');
  const [busca, setBusca] = useState('');
  const termo = busca.trim().toLowerCase();
  const lista = pessoas.filter(
    (p) =>
      (!area || p.areas.includes(area)) &&
      (!termo || `${p.nome} ${p.papel} ${p.paises.map((x) => paisPorId.get(x)?.nome).join(' ')}`.toLowerCase().includes(termo)),
  );
  const areasUsadas = [...new Set(pessoas.flatMap((p) => p.areas))];
  return (
    <div className="pagina">
      <AbasArea area="mundo" atual="personagens" />
      <header className="cabeca-pagina">
        <span className="sobretitulo">Sub-histórias</span>
        <h1>Pessoas que mudaram a história</h1>
        <p className="subtitulo">
          Cada grande momento é feito de gente: quem liderou, quem resistiu, quem foi esquecido. Aqui estão {pessoas.length} pessoas,
          cada uma ligada aos momentos e países onde fez diferença.
        </p>
      </header>
      <AvisoConferido />
      <div className="filtros-pessoas">
        <label className="rotulo" htmlFor="busca-pessoa">Procurar por nome, papel ou país</label>
        <input id="busca-pessoa" type="text" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: Haiti, abolição, Gandhi" />
        <div className="filtro-areas" role="group" aria-label="Filtrar por área">
          <button type="button" aria-pressed={!area} onClick={() => setArea('')}>Todas</button>
          {areasUsadas.map((a) => (
            <button key={a} type="button" aria-pressed={area === a} onClick={() => setArea(a)}>{areaPorId.get(a)?.nome}</button>
          ))}
        </div>
      </div>
      {lista.length ? <CartoesPessoas lista={lista} /> : <p>Ninguém encontrado com esse filtro.</p>}
    </div>
  );
}

export function PersonagemTela({ id }: { id?: string }) {
  const p = id ? pessoaPorId.get(id) : undefined;
  if (!p) return <NaoEncontrado />;
  const momentos = marcos.filter((m) => p.marcos.includes(m.id));
  return (
    <div className="pagina estreita">
      <a href="#/personagens" className="voltar">‹ Pessoas da história</a>
      <header className="cabeca-pagina">
        <Retrato chave={`pessoa-${p.id}`} nome={p.nome} />
        <span className="sobretitulo">{p.vida}</span>
        <h1>{p.nome}</h1>
        <p className="subtitulo">{p.papel}</p>
        <p className="ligacoes">
          {p.paises.map((x) => (
            <a key={x} href={`#/pais/${x}`} className="etiqueta etiqueta-pais">{paisPorId.get(x)?.nome}</a>
          ))}
          {p.areas.map((x) => (
            <a key={x} href={`#/marcos/${x}`} className="etiqueta etiqueta-area">{areaPorId.get(x)?.nome}</a>
          ))}
        </p>
      </header>
      <AvisoConferido />
      <PerguntarCoruja tipo="pessoa" id={p.id} texto={`Perguntar à Coruja sobre ${p.nome}`} />
      <section className="capitulo" aria-label="A história">
        {p.historia.map((t, i) => <p key={i} className="texto-leitura">{t}</p>)}
      </section>
      <section className="painel painel-faixa" aria-labelledby="mudou">
        <h2 id="mudou" className="titulo-secao">O que mudou por causa dela</h2>
        <p className="texto-leitura">{p.mudou}</p>
      </section>
      {momentos.length > 0 && (
        <section aria-labelledby="momentos">
          <h2 id="momentos" className="titulo-secao">A história maior de que fez parte</h2>
          <div className="lista-marcos">{momentos.map((m) => <MarcoCartao key={m.id} m={m} />)}</div>
        </section>
      )}
      {p.aulas.length > 0 && (
        <p className="links-aula">
          {p.aulas.map((a) => (
            <a key={a} href={`#/aula/${a}`} className="botao-secundario">Aula: {aulaPorId.get(a)?.nome}</a>
          ))}
        </p>
      )}
      <section aria-labelledby="cartoes-pessoa">
        <h2 id="cartoes-pessoa" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="cartoes-pessoa" cartoes={p.cartoes} mostrarNiveis={false} rotuloBotao="Estudar os cartões" />
      </section>
    </div>
  );
}
