import { useEffect, useMemo, useState } from 'react';
import { Escrita } from '../componentes/Escrita';
import { Markdown } from '../componentes/Markdown';
import { LegendaSelos, Selo } from '../componentes/Selo';
import {
  CONCEITOS, CONEXOES, CRITICAS, FRASE_GUIA, LUGAR, ORIGENS, SITUACOES, TEXTOS, VERSAO_ATUAL, VERSOES,
  lerDecisao, pendente, textoPorId, type Conceito, type Decisao, type IdTexto, type Situacao,
} from '../conteudo/rascunho';
import { dividir, JOGO_HTML, ORIGINAIS } from '../conteudo/rascunhoTextos';
import { useEstado } from '../dados/estado';
import { dataHora } from '../formatos';
import { NaoEncontrado } from './Modulo';

const ABAS = [
  { id: '', nome: 'Visão geral' },
  { id: 'versoes', nome: 'Versões' },
  { id: 'ler', nome: 'Ler' },
  { id: 'conceitos', nome: 'Conceitos' },
  { id: 'criticas', nome: 'Críticas' },
  { id: 'conexoes', nome: 'Conexões' },
  { id: 'caderno', nome: 'Meu caderno' },
];

export function Rascunho({ partes }: { partes: string[] }) {
  const [, aba = '', a, b] = partes;
  let tela;
  switch (aba) {
    case '': tela = <VisaoGeral />; break;
    case 'versoes': tela = <Versoes />; break;
    case 'ler': tela = a ? <Leitura id={a as IdTexto} parte={Number(b ?? 0)} key={`${a}/${b}`} /> : <Textos />; break;
    case 'conceitos': tela = <Conceitos />; break;
    case 'criticas': tela = <Criticas />; break;
    case 'conexoes': tela = <Conexoes />; break;
    case 'caderno': tela = <Caderno />; break;
    default: return <NaoEncontrado />;
  }
  return (
    <div className="pagina rascunho">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Sua filosofia · versão {VERSAO_ATUAL}</span>
        <h1>Filosofia do Rascunho</h1>
      </header>
      <nav className="abas-rascunho" aria-label="Partes da Filosofia do Rascunho">
        {ABAS.map((x) => (
          <a key={x.id} href={`#/rascunho${x.id ? `/${x.id}` : ''}`} aria-current={aba === x.id ? 'page' : undefined}>
            {x.nome}
          </a>
        ))}
      </nav>
      {tela}
    </div>
  );
}

// ---------------------------------------------------------------- Decisões salvas

function useDecisoes() {
  const { escritas } = useEstado();
  return useMemo(() => {
    const m = new Map<string, { decisao: Decisao; em: Date }>();
    for (const e of escritas) {
      if (e.tipo !== 'decisao' || !e.modulo.startsWith('rascunho:conceito:')) continue;
      const d = lerDecisao(e.texto);
      const id = e.modulo.slice('rascunho:conceito:'.length);
      const atual = m.get(id);
      if (d && (!atual || e.em >= atual.em)) m.set(id, { decisao: d, em: e.em });
    }
    return m;
  }, [escritas]);
}

// ---------------------------------------------------------------- Visão geral

function VisaoGeral() {
  const decisoes = useDecisoes();
  const pendentes = CONCEITOS.filter((x) => pendente(x, decisoes.get(x.id)?.decisao ?? null)).length;
  const aprovados = [...decisoes.values()].filter((d) => d.decisao.situacao === 'aprovado').length;
  const respondidas = useEstado().escritas.filter((e) => e.modulo.startsWith('rascunho:critica:') && e.texto.trim());
  const criticasRespondidas = new Set(respondidas.map((e) => e.modulo)).size;

  return (
    <>
      <blockquote className="frase-guia">“{FRASE_GUIA}”</blockquote>

      <section className="imagens-rascunho" aria-label="As três imagens centrais">
        <div className="painel">
          <h2>A lama</h2>
          <p>As condições que dificultam a existência: materiais, psicológicas, sociais, políticas.</p>
        </div>
        <div className="painel">
          <h2>O Sol</h2>
          <p>A orientação que cada pessoa procura para enxergar uma direção.</p>
        </div>
        <div className="painel">
          <h2>O Rascunho</h2>
          <p>A construção de sentidos, valores e convicções, sempre aberta à revisão.</p>
        </div>
      </section>

      <section className="painel painel-faixa">
        <h2 className="sobretitulo">Onde a filosofia está</h2>
        <ul className="numeros-rascunho">
          <li><strong>{VERSAO_ATUAL}</strong> versão atual</li>
          <li><strong>{pendentes}</strong> ideias esperando sua decisão</li>
          <li><strong>{aprovados}</strong> ideias que você aprovou</li>
          <li><strong>{criticasRespondidas}/{CRITICAS.length}</strong> críticas respondidas</li>
        </ul>
        <p>
          <a className="botao" href="#/rascunho/conceitos">Decidir as ideias pendentes</a>{' '}
          <a className="botao-secundario" href="#/rascunho/criticas">Enfrentar uma crítica</a>
        </p>
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Como esta área cuida das suas ideias</h2>
        <ul className="lista">
          <li>Os textos originais aparecem como você os escreveu. O app nunca os altera.</li>
          <li>Cada ideia mostra de quem ela é: <strong>formulação sua</strong>, da versão 0.4, ou <strong>proposta do assistente</strong> ainda não aprovada.</li>
          <li>Suas decisões e respostas ficam guardadas com data, e nada é apagado: dá para ver como seu pensamento mudou.</li>
          <li>As críticas são objeções reais de outros autores. Servem para testar a filosofia, não para concordar com ela.</li>
        </ul>
      </section>

      <section className="painel">
        <h2 className="sobretitulo">Por onde seguir</h2>
        <ul className="atalhos-rascunho">
          <li><a href="#/rascunho/versoes"><strong>Versões</strong><span>Da 0.4 à 0.5, o que mudou e as ideias de cada uma.</span></a></li>
          <li><a href="#/rascunho/ler"><strong>Ler</strong><span>O documento geral, o Livro, os Salmos, o conto e o jogo.</span></a></li>
          <li><a href="#/rascunho/conexoes"><strong>Conexões</strong><span>Onde a filosofia encontra Sartre, Freire, Sêneca, Bourdieu e outros.</span></a></li>
          <li><a href="#/rascunho/caderno"><strong>Meu caderno</strong><span>Formulações novas e o que você quer mudar na 0.6.</span></a></li>
        </ul>
      </section>
    </>
  );
}

// ---------------------------------------------------------------- Versões

function Versoes() {
  return (
    <>
      <p className="subtitulo">Da mais antiga para a mais nova. Datas tiradas do histórico do repositório.</p>
      <ol className="linha-versoes">
        {VERSOES.map((v) => (
          <li key={v.id} className={`painel versao${v.semTexto ? ' sem-texto' : ''}`}>
            <span className="sobretitulo">{v.data}</span>
            <h2>{v.nome}</h2>
            {v.semTexto && <p className="aviso-pequeno">Texto não está no repositório.</p>}
            <h3>O que mudou</h3>
            <ul className="lista">{v.mudou.map((m) => <li key={m}>{m}</li>)}</ul>
            {v.ideias.length > 0 && (
              <>
                <h3>Ideias centrais</h3>
                <ul className="lista">{v.ideias.map((m) => <li key={m}>{m}</li>)}</ul>
              </>
            )}
            {v.textos && (
              <p className="acoes-versao">
                {v.textos.map((t) => (
                  <a key={t} className="botao-secundario" href={`#/rascunho/ler/${t}`}>{textoPorId.get(t)!.titulo}</a>
                ))}
              </p>
            )}
          </li>
        ))}
      </ol>
      <p><a className="botao-secundario" href="#/rascunho/ler/indice">Ler o índice completo de versões</a></p>
    </>
  );
}

// ---------------------------------------------------------------- Ler

function Textos() {
  return (
    <ul className="lista-textos">
      {TEXTOS.map((t) => (
        <li key={t.id}>
          <a className="painel texto-cartao" href={`#/rascunho/ler/${t.id}`}>
            <span className="sobretitulo">{t.tipo} · {t.data}</span>
            <strong>{t.titulo}</strong>
            <span>{t.resumo}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Jogo() {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const u = URL.createObjectURL(new Blob([JOGO_HTML], { type: 'text/html' }));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, []);
  const info = textoPorId.get('jogo')!;
  return (
    <section className="painel">
      <span className="sobretitulo">{info.tipo} · {info.data}</span>
      <h2>{info.titulo}</h2>
      <p>{info.resumo}</p>
      <p>
        <a className="botao" href={url || undefined} target="_blank" rel="noopener">Abrir o jogo</a>
      </p>
      <p><a href="#/rascunho/ler">Voltar aos textos</a></p>
    </section>
  );
}

function Leitura({ id, parte }: { id: IdTexto; parte: number }) {
  const info = textoPorId.get(id);
  const partes = useMemo(() => (id === 'jogo' || !info ? [] : dividir(ORIGINAIS[id])), [id, info]);
  if (!info) return <NaoEncontrado />;
  if (id === 'jogo') return <Jogo />;
  const i = Math.min(Math.max(0, Number.isFinite(parte) ? parte : 0), partes.length - 1);
  const atual = partes[i];
  const link = (n: number) => `#/rascunho/ler/${id}/${n}`;
  return (
    <div className="leitura-rascunho">
      <div className="barra-leitura">
        <a href="#/rascunho/ler">← Textos</a>
        <span className="sobretitulo">{info.titulo}</span>
      </div>
      {partes.length > 1 && (
        <label className="seletor-parte">
          <span className="rotulo">Parte {i + 1} de {partes.length}</span>
          <select value={i} onChange={(e) => { window.location.hash = link(Number(e.target.value)); }}>
            {partes.map((p, n) => <option key={n} value={n}>{p.titulo}</option>)}
          </select>
        </label>
      )}
      <article className="painel texto-original">
        <Markdown texto={atual.texto} />
      </article>
      {partes.length > 1 && (
        <nav className="paginacao" aria-label="Partes do texto">
          {i > 0 ? <a className="botao-secundario" href={link(i - 1)}>← {partes[i - 1].titulo}</a> : <span />}
          {i < partes.length - 1 && <a className="botao" href={link(i + 1)}>{partes[i + 1].titulo} →</a>}
        </nav>
      )}
      <p className="aviso-pequeno">Texto original, sem nenhuma alteração. Para mudar, crie uma versão nova no repositório.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Conceitos

type Filtro = 'pendentes' | 'todos' | 'seus' | 'principios' | 'livro';
const FILTROS: { id: Filtro; nome: string; f: (c: Conceito, d: Decisao | null) => boolean }[] = [
  { id: 'pendentes', nome: 'Esperando decisão', f: (c, d) => pendente(c, d) },
  { id: 'todos', nome: 'Todos', f: () => true },
  { id: 'seus', nome: 'Formulações suas', f: (c) => c.origem === 'autor' },
  { id: 'principios', nome: 'Princípios 17 a 26', f: (c) => c.tipo === 'principio' },
  { id: 'livro', nome: 'Do Livro', f: (c) => c.versao === 'Livro' },
];

function Conceitos() {
  const decisoes = useDecisoes();
  const [filtro, setFiltro] = useState<Filtro>('pendentes');
  const f = FILTROS.find((x) => x.id === filtro)!;
  const lista = CONCEITOS.filter((c) => f.f(c, decisoes.get(c.id)?.decisao ?? null));
  return (
    <>
      <p className="subtitulo">
        Cada ideia diz de onde veio. As que não são formulações suas esperam a sua decisão. Decidir não muda o texto original: serve para
        preparar a próxima versão.
      </p>
      <div className="filtros" role="group" aria-label="Filtrar ideias">
        {FILTROS.map((x) => (
          <button key={x.id} type="button" className="filtro" aria-pressed={filtro === x.id} onClick={() => setFiltro(x.id)}>
            {x.nome} ({CONCEITOS.filter((c) => x.f(c, decisoes.get(c.id)?.decisao ?? null)).length})
          </button>
        ))}
      </div>
      {lista.length === 0 && <p className="painel">Nenhuma ideia aqui. {filtro === 'pendentes' && 'Você já decidiu todas.'}</p>}
      <ul className="lista-conceitos">
        {lista.map((c) => <CartaoConceito key={c.id} conceito={c} atual={decisoes.get(c.id)} />)}
      </ul>
    </>
  );
}

function CartaoConceito({ conceito: c, atual }: { conceito: Conceito; atual?: { decisao: Decisao; em: Date } }) {
  const { escrever, versoes } = useEstado();
  const [aberto, setAberto] = useState(false);
  const [situacao, setSituacao] = useState<Situacao | null>(atual?.decisao.situacao ?? null);
  const [nota, setNota] = useState(atual?.decisao.nota ?? '');
  const historico = versoes(LUGAR.decisao(c.id), 'decisao').map((v) => ({ v, d: lerDecisao(v.texto) })).filter((x) => x.d);
  const nomeSit = (s: Situacao) => SITUACOES.find((x) => x.id === s)!.nome;

  async function salvar() {
    if (!situacao) return;
    await escrever(LUGAR.decisao(c.id), 'decisao', 0, JSON.stringify({ situacao, nota: nota.trim() }));
    setAberto(false);
  }

  return (
    <li className={`painel conceito origem-${c.origem}`}>
      <div className="conceito-cabeca">
        <h2>{c.nome}</h2>
        <span className="etiqueta etiqueta-origem">{ORIGENS[c.origem]}</span>
        {atual && <span className={`etiqueta decisao-${atual.decisao.situacao}`}>{nomeSit(atual.decisao.situacao)}</span>}
      </div>
      <p>{c.resumo}</p>
      <p className="aviso-pequeno">Onde: {c.onde} · {c.versao === 'Livro' ? 'O Livro do Rascunho' : `versão ${c.versao}`}</p>
      {atual?.decisao.nota && <p className="nota-decisao">Sua nota: {atual.decisao.nota}</p>}
      {c.origem === 'autor' && !aberto ? (
        <p className="aviso-pequeno">Ideia sua. <button type="button" className="link-botao" onClick={() => setAberto(true)}>Registrar uma revisão</button></p>
      ) : !aberto ? (
        <p>
          <button type="button" className="botao-secundario" onClick={() => setAberto(true)}>{atual ? 'Mudar decisão' : 'Decidir'}</button>{' '}
          <a href={`#/coruja/conceito/${c.id}`}>Discutir com a Coruja</a>
        </p>
      ) : (
        <div className="decidir">
          <div className="filtros" role="group" aria-label="Sua decisão">
            {SITUACOES.map((s) => (
              <button key={s.id} type="button" className="filtro" aria-pressed={situacao === s.id} onClick={() => setSituacao(s.id)}>
                {s.nome}
              </button>
            ))}
          </div>
          <label className="rotulo" htmlFor={`nota-${c.id}`}>Por quê? Se quer modificar, escreva como ficaria.</label>
          <textarea id={`nota-${c.id}`} rows={3} value={nota} onChange={(e) => setNota(e.target.value)} />
          <p>
            <button type="button" className="botao" disabled={!situacao} onClick={salvar}>Salvar decisão</button>{' '}
            <button type="button" className="botao-secundario" onClick={() => setAberto(false)}>Cancelar</button>
          </p>
        </div>
      )}
      {historico.length > 1 && (
        <details className="historico">
          <summary>Decisões anteriores ({historico.length - 1})</summary>
          <ol>
            {historico.slice(1).map(({ v, d }) => (
              <li key={v.id}>
                <span className="sobretitulo">{dataHora(v.em)}</span> {nomeSit(d!.situacao)}{d!.nota && `: ${d!.nota}`}
              </li>
            ))}
          </ol>
        </details>
      )}
    </li>
  );
}

// ---------------------------------------------------------------- Críticas

function Criticas() {
  return (
    <>
      <p className="subtitulo">
        Objeções que um leitor sério faria à filosofia, com os autores que as formulam. Responda por escrito: uma filosofia que
        sobrevive às críticas fica mais forte, e uma que muda por causa delas também.
      </p>
      <LegendaSelos />
      <ol className="lista-criticas">
        {CRITICAS.map((c) => (
          <li key={c.id} className="painel critica" id={`critica-${c.id}`}>
            <div className="conceito-cabeca">
              <h2>{c.titulo}</h2>
              <Selo selo={c.selo} />
            </div>
            <p className="alvo"><strong>Tese em questão</strong> ({c.onde}): {c.alvo}</p>
            <h3>A objeção</h3>
            {c.objecao.map((o) => <p key={o}>{o}</p>)}
            <p className="aviso-pequeno"><strong>Quem levanta:</strong> {c.quem}</p>
            <h3>Uma resposta possível</h3>
            <p>{c.resposta}</p>
            <p className="pergunta-critica">{c.pergunta}</p>
            <Escrita modulo={LUGAR.critica(c.id)} tipo="rascunho" rotulo="Sua resposta" linhas={4} />
            <p><a href={`#/coruja/critica/${c.id}`}>Debater essa crítica com a Coruja</a></p>
          </li>
        ))}
      </ol>
    </>
  );
}

// ---------------------------------------------------------------- Conexões

function Conexoes() {
  return (
    <>
      <p className="subtitulo">
        Onde a filosofia se aproxima de outros autores e onde se afasta deles. Reconhecer a semelhança é o primeiro passo para mostrar o que é
        seu (cap. 21).
      </p>
      <nav className="sumario-conexoes" aria-label="Temas">
        {CONEXOES.map((t) => <a key={t.id} href={`#/rascunho/conexoes`} onClick={(e) => { e.preventDefault(); document.getElementById(`tema-${t.id}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.tema}</a>)}
      </nav>
      {CONEXOES.map((t) => (
        <section key={t.id} className="painel tema-conexao" id={`tema-${t.id}`}>
          <h2>{t.tema}</h2>
          <p className="aviso-pequeno">{t.ideia}</p>
          <ul className="lista-conexoes">
            {t.conexoes.map((x) => (
              <li key={x.autor}>
                <h3>{x.autor} <span className="obra">{x.obra}</span></h3>
                <p><span className="marca-parecido">Parecido</span> {x.parecido}</p>
                <p><span className="marca-diferente">Diferente</span> {x.diferente}</p>
                {x.aula && <a href={`#/aula/${x.aula}`}>Ver a aula sobre {x.autor.split(' ').slice(-1)[0]}</a>}
              </li>
            ))}
          </ul>
          <p><a href={`#/coruja/conexao/${t.id}`}>Perguntar à Coruja sobre este tema</a></p>
        </section>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- Caderno

function Caderno() {
  return (
    <>
      <p className="subtitulo">
        Seu espaço de autor. Cada “Salvar versão” guarda uma cópia datada, e as anteriores continuam aqui. É daqui que pode sair a versão 0.6.
      </p>
      <section className="painel">
        <Escrita modulo={LUGAR.caderno} tipo="rascunho" indice={0} rotulo="Formulações novas: frases, conceitos e imagens que surgiram" linhas={8} />
      </section>
      <section className="painel">
        <Escrita modulo={LUGAR.caderno} tipo="rascunho" indice={1} rotulo="O que deve mudar na versão 0.6" linhas={8} />
      </section>
      <section className="painel">
        <Escrita modulo={LUGAR.caderno} tipo="rascunho" indice={2} rotulo="Perguntas que quero investigar" linhas={6} />
      </section>
      <section className="painel">
        <Escrita
          modulo={LUGAR.caderno}
          tipo="rascunho"
          indice={3}
          rotulo="O que é o Contrarrascunho? (está na lista da 0.4, mas sem definição)"
          linhas={4}
        />
      </section>
    </>
  );
}
