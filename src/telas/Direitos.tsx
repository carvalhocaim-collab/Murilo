import { Escrita } from '../componentes/Escrita';
import { Conferido, Fontes, useRolarAte } from '../componentes/PecasDireitos';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { aulaPorId, direitos, temaDireitoPorId, temaEnemPorId, type LeiExplicada, type TemaDireito } from '../conteudo';
import { leisGuardadas, lugarDaLei, marcador } from '../dados/direitos';
import { useEstado } from '../dados/estado';
import { NaoEncontrado } from './Modulo';
import './brasil.css';
import './direitos.css';

export function Direitos({ id, item }: { id?: string; item?: string }) {
  if (!id) return <Inicio />;
  const t = temaDireitoPorId.get(id);
  return t ? <Tema t={t} aberta={item} key={`${id}/${item ?? ''}`} /> : <NaoEncontrado />;
}

function Inicio() {
  const { escritas } = useEstado();
  const guardadas = leisGuardadas(escritas);
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Direitos e leis</span>
        <h1>O que a lei proíbe e o que ela garante</h1>
        <p className="subtitulo">Cada lei em palavras simples: o que diz, por que existe, exemplos do dia a dia, até onde vai e o que fazer.</p>
      </header>

      {guardadas.length > 0 && (
        <section aria-labelledby="t-guardados">
          <h2 id="t-guardados" className="titulo-secao">As leis que você guardou</h2>
          <ul className="lista">
            {guardadas.map(({ tema, lei }) => (
              <li key={`${tema.id}/${lei.id}`}><a href={`#/direitos/${tema.id}/${lei.id}`}>{lei.nome}</a> <span className="nota-lateral">· {tema.titulo}</span></li>
            ))}
          </ul>
        </section>
      )}

      <GradeTemas tipo="dever" titulo="O que você não pode, ou não deve, fazer" nota="O que é crime, o que dá multa e o que é obrigação." />
      <GradeTemas tipo="direito" titulo="O que é seu por direito" nota="O que você pode exigir, e de quem cobrar." />

      <section className="painel" aria-labelledby="t-aconteceu">
        <h2 id="t-aconteceu" className="titulo-secao">Aconteceu comigo</h2>
        <ul className="situacoes-direitos">
          {direitos.situacoes.map((s) => <li key={s.ir}><a href={`#/direitos/${s.ir}`}>{s.texto}</a></li>)}
        </ul>
        <p className="nota-lateral">Em perigo agora, ligue 190.</p>
      </section>

      <p className="nota-lateral">
        Como o governo e a Justiça funcionam agora fica em <a href="#/materia/politica">Política</a>.
      </p>
    </div>
  );
}

function GradeTemas({ tipo, titulo, nota }: { tipo: TemaDireito['tipo']; titulo: string; nota: string }) {
  const { estados } = useEstado();
  return (
    <section aria-labelledby={`t-temas-${tipo}`}>
      <h2 id={`t-temas-${tipo}`} className="titulo-secao">{titulo}</h2>
      <p className="nota-lateral">{nota}</p>
      <ul className="grade-temas">
        {direitos.temas.filter((t) => t.tipo === tipo).map((t) => {
          const estudados = t.cartoes.filter((c) => estados.has(c.id)).length;
          return (
            <li key={t.id}>
              <a href={`#/direitos/${t.id}`} className="cartao-tema">
                <strong>{t.titulo}</strong>
                <span>{t.pergunta}</span>
                <span className="nota-lateral">
                  {t.leis.length} leis explicadas{estudados > 0 && ` · ${estudados} de ${t.cartoes.length} cartões estudados`}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Tema({ t, aberta }: { t: TemaDireito; aberta?: string }) {
  return (
    <div className="pagina estreita">
      <a href="#/direitos" className="voltar">‹ Direitos e leis</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">{t.tipo === 'dever' ? 'O que não pode' : 'Os seus direitos'}</span>
        <h1>{t.titulo}</h1>
        <p className="subtitulo">{t.resumo}</p>
      </header>
      <Conferido em={t.conferido} />

      <section aria-labelledby="t-leis">
        <h2 id="t-leis" className="titulo-secao">As leis</h2>
        <p className="nota-lateral">Toque em uma para abrir.</p>
        <div className="leis-direitos">
          {t.leis.map((l) => <Lei key={l.id} t={t} l={l} aberta={l.id === aberta} />)}
        </div>
      </section>

      <section className="painel painel-faixa" aria-labelledby="t-debate">
        <span className="sobretitulo">Em debate</span>
        <h2 id="t-debate" className="pergunta-grande">{t.debate.pergunta}</h2>
        <dl className="ficha-lei">
          {t.debate.lados.map((x) => <div key={x.nome}><dt>{x.nome}</dt><dd>{x.texto}</dd></div>)}
        </dl>
        <Fontes ids={t.debate.fontes} />
        <Escrita modulo={`direito:${t.id}`} tipo="exercicio" linhas={5} rotulo={`${t.debate.pensar} Escreva a sua posição e o melhor argumento contra ela.`} />
      </section>

      <section aria-labelledby="t-cartoes-direito">
        <h2 id="t-cartoes-direito" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-direito" cartoes={t.cartoes} rotuloBotao="Estudar os cartões deste tema" />
      </section>

      <section className="painel" aria-labelledby="t-alem-direito">
        <h2 id="t-alem-direito" className="titulo-secao">Para entender melhor</h2>
        <p className="ligacoes">
          {t.ligacoes.aulas.map((a) => <a key={a} href={`#/aula/${a}`} className="etiqueta etiqueta-aula">Aula: {aulaPorId.get(a)?.nome}</a>)}
          {t.ligacoes.temas.map((x) => <a key={x} href={`#/enem/tema/${x}`} className="etiqueta etiqueta-enem">ENEM: {temaEnemPorId.get(x)?.titulo}</a>)}
        </p>
        <PerguntarCoruja tipo="direito" id={`${t.id}/debater`} texto="Debater este tema com a Coruja" />
      </section>
    </div>
  );
}

function Lei({ t, l, aberta }: { t: TemaDireito; l: LeiExplicada; aberta: boolean }) {
  const { versoes, escrever } = useEstado();
  const ref = useRolarAte(aberta);
  const lugar = lugarDaLei(t.id, l.id);
  const guardada = versoes(lugar, 'decisao')[0]?.texto === marcador(true);
  return (
    <details className="painel lei-direito" open={aberta} ref={ref}>
      <summary>
        <strong>{l.nome}</strong>
        <span className="nota-lateral">{l.norma}</span>
        {l.nova && <span className="etiqueta-nova">{l.nova}</span>}
      </summary>
      <div className="corpo-lei">
        <h3>O que a lei diz</h3>
        <p className="texto-leitura">{l.diz}</p>
        <h3>Por que ela existe</h3>
        <p className="texto-leitura">{l.porque}</p>
        <h3>Como funciona na prática</h3>
        <ul className="casos-lei">
          {l.exemplos.map((e) => <li key={e.caso}><em>{e.caso}</em><span>{e.vale}</span></li>)}
        </ul>
        <h3>Até onde vai</h3>
        <p className="texto-leitura">{l.limites}</p>
        <h3>{t.tipo === 'dever' ? 'Como se cuidar' : 'O que fazer'}</h3>
        <ol className="passos-lei">{l.usar.map((p) => <li key={p}>{p}</li>)}</ol>
        <Fontes ids={l.fontes} />
        <div className="acoes">
          <button type="button" className="botao-secundario" aria-pressed={guardada} onClick={() => escrever(lugar, 'decisao', 0, marcador(!guardada))}>
            {guardada ? 'Guardado. Tirar da lista' : 'Guardar na minha lista'}
          </button>
          <PerguntarCoruja tipo="direito" id={`${t.id}.${l.id}`} texto="Perguntar sobre esta lei" />
        </div>
      </div>
    </details>
  );
}
