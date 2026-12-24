import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { apagarPessoa, carregarPessoas, salvarPessoa } from '../dados/db';
import { salvarArquivo } from '../dados/arquivo';
import { SINCRONIZOU } from '../dados/sincronia';
import {
  CATEGORIAS, CONSTRUIR_CONVERSA, DESCOBRIR_EVITAR, LIVROS, PERGUNTAS, PRINCIPIOS, diasDesde, exportarFicha, juntarFichas, lerFicha,
  perguntasParaLembrar, CARTOES_RELACOES, PRECOS, hojeNasRelacoes, ideias, type Preco, CANAIS, FASES, progressoPlano, textoMissao, type Canal, haQuanto, iniciais, novaPessoa, novoId, proximaData,
  sugestoes, ultimaConversa, type Categoria, type DataImportante, type Nota, type Pessoa,
} from '../dados/relacoes';
import { NaoEncontrado } from './Modulo';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { FonteComSelo, LegendaSelos } from '../componentes/Selo';
import { Meandro, Vazio } from '../componentes/Templo';
import { ideiaRetomar } from '../dados/assistente';
import { Analisador, Diario, MapaDescobertas, PrepararEncontro, Termometro, TreinoDificil } from './RelacoesAssistente';
import { Conselheiro, GuiaVinculo } from './RelacoesIA';
import { MiniRetrato, PreverConferir, RetratoPessoa } from './RelacoesRetrato';
import { PainelTrilha } from './RelacoesTrilha';
import { JeitoDeFalar } from './RelacoesJeito';
import { CaminhoRelacao, FaleiHoje } from './RelacoesCaminho';
import { AvisosCelular } from './RelacoesAvisos';
import { AjusteTrava } from './TravaRelacoes';
import { travaLigada, useTravado } from '../dados/trava';
import { esconderRelacoes, useEscondidas } from '../dados/esconder';
import { lerAjustesAvisos } from '../dados/avisos';
import { faixaCurta, melhorHoraHoje } from '../dados/horarios';
import { sugestaoDoDia } from '../dados/caminho';
import { MelhorarMensagem } from './RelacoesMelhorar';
import { Gaveta } from './Gaveta';
import { reagendarAvisos, reagendarDepois } from '../dados/avisosNativo';
import { MelhorHorario } from './RelacoesHorarios';
import { comArtigo, comLembretes, quandoTexto } from '../dados/lembrar';
import { MapaDoAmor, MarcosRelacao, ProgramasNovos } from './RelacoesAproximar';
import { EscutaAtiva, Gratidao, Limites, Reparo, RevisaoDoMes } from './RelacoesCuidado';
import { GUIAS, guiaDe, tipoDe, type TipoVinculo } from '../dados/vinculos';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function usePessoas() {
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  useEffect(() => {
    let vivo = true;
    const ler = () => { carregarPessoas().then((p) => vivo && setPessoas(p)); };
    ler();
    // chegou coisa do outro aparelho: sem reler, salvar daqui desfaria o que veio de lá
    window.addEventListener(SINCRONIZOU, ler);
    return () => { vivo = false; window.removeEventListener(SINCRONIZOU, ler); };
  }, []);
  async function salvar(p: Pessoa) {
    const nova = { ...p, atualizadaEm: new Date() };
    await salvarPessoa(nova);
    reagendarDepois();
    setPessoas((lista) => {
      const resto = (lista ?? []).filter((x) => x.id !== nova.id);
      return [...resto, nova];
    });
    return nova;
  }
  async function remover(id: string) {
    await apagarPessoa(id);
    setPessoas((lista) => (lista ?? []).filter((x) => x.id !== id));
  }
  return { pessoas, salvar, remover };
}

function Avatar({ p, grande }: { p: Pessoa; grande?: boolean }) {
  return (
    <span className={`avatar${grande ? ' grande' : ''}`} style={{ background: p.cor }} aria-hidden="true">
      {iniciais(p.nome)}
    </span>
  );
}

function AvisoPrivado() {
  return (
    <p className="aviso-privado">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
      Só você vê. As fichas ficam guardadas neste aparelho e entram na cópia de segurança.
    </p>
  );
}

export function Relacoes() {
  const { pessoas, salvar } = usePessoas();
  const [nome, setNome] = useState('');
  const [vinculo, setVinculo] = useState('');
  const [tipo, setTipo] = useState<TipoVinculo>('amizade');
  const [area, setArea] = useState<TipoVinculo | 'todas'>('todas');
  const [aviso, setAviso] = useState('');
  const [avisosLigados, setAvisosLigados] = useState(() => lerAjustesAvisos().ligado);
  const escondidas = useEscondidas();
  const arquivo = useRef<HTMLInputElement>(null);

  if (!pessoas) return <div className="carregando" role="status">Abrindo as Relações…</div>;

  async function importarFicha(f: File) {
    try {
      const nova = lerFicha(await f.text());
      const existente = pessoas!.find((x) => x.nome.trim().toLowerCase() === nova.nome.toLowerCase());
      if (existente) {
        if (!window.confirm(`Já existe uma ficha de ${existente.nome}. Juntar as anotações novas a ela? Nada do que já está lá será apagado.`)) return;
        await salvar(juntarFichas(existente, nova));
        location.hash = `#/pessoa/${existente.id}`;
      } else {
        const p = await salvar({ ...nova, cor: nova.cor || novaPessoa(nova.nome, '', pessoas!.length).cor });
        location.hash = `#/pessoa/${p.id}`;
      }
    } catch (e) {
      setAviso(e instanceof Error && e.message.includes('ficha') ? e.message : 'Não foi possível ler o arquivo.');
    } finally {
      if (arquivo.current) arquivo.current.value = '';
    }
  }

  const hoje = new Date();
  const ordenadas = [...pessoas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  const datas = pessoas
    .flatMap((p) => p.datas.map((d) => ({ p, d, dias: proximaData({ ...p, datas: [d] }, hoje)!.dias })))
    .sort((a, b) => a.dias - b.dias)
    .slice(0, 4);
  const semContato = pessoas
    .map((p) => ({ p, ult: ultimaConversa(p) }))
    .filter((x) => x.ult && diasDesde(x.ult, hoje) >= 21)
    .sort((a, b) => a.ult!.getTime() - b.ult!.getTime());

  const grupos = GUIAS.map((g) => ({ g, lista: ordenadas.filter((p) => tipoDe(p) === g.id) })).filter((x) => x.lista.length);

  async function adicionar(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    const p = await salvar(novaPessoa(nome, vinculo, pessoas!.length, tipo));
    setNome('');
    setVinculo('');
    location.hash = `#/pessoa/${p.id}`;
  }

  return (
    <div className="pagina pagina-relacoes">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Relações</span>
        <h1>Suas pessoas</h1>
        <p className="nota-lateral">Uma ficha para cada pessoa, com o que fazer hoje e a melhor hora para falar.</p>
      </header>

      <section className="painel" aria-labelledby="t-pessoas">
        <h2 id="t-pessoas" className="sr-only">Pessoas</h2>
        {ordenadas.length === 0 ? (
          <Vazio desenho="coluna" titulo="Ninguém por aqui ainda">
            <p className="nota-lateral">Comece por quem você mais quer cuidar agora: toque em “Adicionar pessoa”, logo abaixo.</p>
          </Vazio>
        ) : (
          <>
            {grupos.length > 1 && (
              <div className="filtros areas" role="group" aria-label="Áreas">
                <button type="button" className={`filtro${area === 'todas' ? ' ativo' : ''}`} aria-pressed={area === 'todas'} onClick={() => setArea('todas')}>Todas · {ordenadas.length}</button>
                {grupos.map(({ g, lista }) => (
                  <button key={g.id} type="button" className={`filtro${area === g.id ? ' ativo' : ''}`} aria-pressed={area === g.id} onClick={() => setArea(g.id)}>
                    {g.plural} · {lista.length}
                  </button>
                ))}
              </div>
            )}
            {grupos.filter(({ g }) => area === 'todas' || area === g.id).map(({ g, lista }) => (
              <div key={g.id} className={`area-pessoas area-${g.id}`}>
                <h3 className="titulo-pequeno">{g.plural}</h3>
                <ul className="lista-pessoas">
                  {lista.map((p) => <LinhaPessoa key={p.id} p={p} salvar={salvar} hoje={hoje} />)}
                </ul>
              </div>
            ))}
          </>
        )}
        <details className="adicionar-pessoa" open={ordenadas.length === 0}>
          <summary>+ Adicionar ou importar pessoa</summary>
          <form onSubmit={adicionar} className="form-pessoa">
            <label className="rotulo" htmlFor="nova-nome">Nome ou apelido</label>
            <input id="nova-nome" type="text" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" />
            <label className="rotulo" htmlFor="nova-tipo">Que relação vocês têm</label>
            <select id="nova-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoVinculo)}>
              {GUIAS.map((g) => <option key={g.id} value={g.id}>{g.rotuloNovo}</option>)}
            </select>
            <label className="rotulo" htmlFor="nova-vinculo">De onde vocês se conhecem (opcional)</label>
            <input id="nova-vinculo" type="text" value={vinculo} onChange={(e) => setVinculo(e.target.value)} placeholder="Escola, trabalho, bairro…" autoComplete="off" />
            <button className="botao" type="submit" disabled={!nome.trim()}>Criar ficha</button>
          </form>
          <div className="acoes">
            <label className="botao-secundario">
              Importar ficha
              <input ref={arquivo} type="file" accept="application/json,.json" className="escondido" onChange={(e) => e.target.files?.[0] && importarFicha(e.target.files[0])} />
            </label>
            {aviso && <span className="nota-lateral" role="status">{aviso}</span>}
          </div>
          <p className="nota-lateral">Uma ficha pronta, em arquivo, entra aqui. Se a pessoa já existir, as anotações novas são juntadas.</p>
        </details>
      </section>

      {(datas.length > 0 || semContato.length > 0) && (
        <section className="painel painel-faixa" aria-labelledby="t-datas">
          {datas.length > 0 && (
            <>
              <h2 id="t-datas" className="sobretitulo">Próximas datas</h2>
              <ul className="cartoes-data">
                {datas.map(({ p, d, dias }) => <CartaoData key={d.id} d={d} dias={dias} nome={p.nome} href={`#/pessoa/${p.id}`} />)}
              </ul>
            </>
          )}
          {semContato.length > 0 && (
            <>
              <h2 className="sobretitulo">Faz tempo que vocês não conversam</h2>
              <ul className="lista-simples">
                {semContato.map(({ p, ult }) => (
                  <li key={p.id}><a href={`#/pessoa/${p.id}`}>{p.nome}</a>: última conversa {haQuanto(diasDesde(ult!, hoje))}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      <div className="gavetas">
        <Gaveta titulo="Esconder Relações" resumo={escondidas ? 'escondidas' : undefined}><AjusteEsconder /></Gaveta>
        <Gaveta titulo="Trava com digital" resumo={travaLigada() ? 'ligada' : 'desligada'}><AjusteTrava /></Gaveta>
        <Gaveta titulo="Avisos no celular" resumo={avisosLigados ? 'ligados' : 'desligados'}><AvisosCelular pessoas={pessoas} aoMudar={setAvisosLigados} /></Gaveta>
      </div>
      <AvisoPrivado />

      <section className="estudar-relacoes" aria-labelledby="t-estudar">
        <h2 id="t-estudar" className="sobretitulo gavetas-titulo">Estudar e treinar</h2>
        <ul className="atalhos-lista">
          {ATALHOS.map((a) => (
            <li key={a.href}>
              <a href={a.href}><strong>{a.titulo}</strong><span>{a.texto}</span></a>
            </li>
          ))}
        </ul>
        <div className="gavetas">
          <Gaveta titulo="Trilha de Relações"><PainelTrilha pessoas={pessoas} /></Gaveta>
          <Gaveta titulo={`Revisão de ${MESES[hoje.getMonth()]}`}><RevisaoDoMes pessoas={pessoas} /></Gaveta>
          <Gaveta titulo="O que a pesquisa diz que aproxima"><Principios /></Gaveta>
          <Gaveta titulo="Cartões para virar hábito">
            <section className="painel" aria-labelledby="t-treino">
              <h2 id="t-treino" className="sobretitulo">Treinar até virar hábito</h2>
              <SessaoCartoes id="t-treino" cartoes={CARTOES_RELACOES} mostrarNiveis={false} rotuloBotao="Estudar os cartões de Relações" />
              <p className="nota-lateral">Depois de estudados, eles voltam nas suas Revisões, como os cartões das aulas.</p>
            </section>
          </Gaveta>
        </div>
      </section>
    </div>
  );
}

/** Esconder Relações do menu e do resto do app. Mais discreto que uma trava: não aparece nada para quem olha. */
function AjusteEsconder() {
  const escondidas = useEscondidas();
  return (
    <div className="trava-ajuste">
      <label className="linha-check">
        <input type="checkbox" checked={escondidas} onChange={(e) => { esconderRelacoes(e.target.checked); reagendarAvisos(); }} />
        <span>Esconder Relações do app</span>
      </label>
      <p className="nota-lateral">
        Some do menu, do Início e da Coruja, e os avisos no celular param. Nada é apagado: as fichas continuam aqui.
      </p>
      <p className="nota-lateral"><strong>Para abrir depois:</strong> segure o nome do app, lá no topo (“Centro de Estudos do Rascunho”), por 1 segundo.</p>
      <p className="nota-lateral"><strong>Se esquecer:</strong> em Ajustes › Sobre o app, toque 5 vezes seguidas em “Versão do app”.</p>
    </div>
  );
}

const ATALHOS = [
  { href: '#/relacoes/ensaio', titulo: 'Treinar uma conversa', texto: 'Com um personagem inventado' },
  { href: '#/relacoes/aprender', titulo: 'Psicologia das relações', texto: 'Apego, conflito e mitos' },
  { href: '#/relacoes/eu', titulo: 'Seu jeito nas relações', texto: 'Personalidade e apego' },
  { href: '#/relacoes/circulos', titulo: 'Quem está perto', texto: 'Círculos de proximidade' },
  { href: '#/relacoes/defesa', titulo: 'Lidar com manipulação', texto: 'Reconhecer e responder' },
];

/** Uma pessoa na lista: o que fazer hoje, a melhor hora e o "Falei hoje", sem precisar abrir a ficha. */
function LinhaPessoa({ p, salvar, hoje }: { p: Pessoa; salvar: (p: Pessoa) => Promise<Pessoa>; hoje: Date }) {
  const dia = sugestaoDoDia(p, hoje);
  const hora = melhorHoraHoje(p, hoje);
  const prox = proximaData(p, hoje);
  return (
    <li className="item-pessoa">
      <a href={`#/pessoa/${p.id}`} className="linha-pessoa">
        <Avatar p={p} />
        <span>
          <strong>{p.nome}</strong>
          <span className="pessoa-hoje">{dia.titulo.replace(/^Hoje: /, '')}{prox && prox.dias <= 7 && dia.tipo !== 'data' ? ` · ${prox.data.titulo} ${prox.dias === 0 ? 'hoje' : `em ${prox.dias} d`}` : ''}</span>
          {hora && <span className="pessoa-hora"><span aria-hidden="true">🕒</span> melhor hora: {faixaCurta(hora.faixa)}</span>}
        </span>
      </a>
      <FaleiHoje p={p} salvar={salvar} compacto />
    </li>
  );
}

function Principios() {
  return (
    <section className="painel painel-escuro" aria-labelledby="t-principios">
      <h2 id="t-principios" className="sobretitulo">O que a pesquisa diz que aproxima</h2>
      <ul className="lista-principios">
        {PRINCIPIOS.map((p) => (
          <li key={p.titulo}>
            <strong>{p.titulo}</strong>
            <span>{p.texto}</span>
            <FonteComSelo titulo={p.titulo} texto={p.fonte} />
          </li>
        ))}
      </ul>
      <details className="perguntas">
        <summary>Livros sobre amizade e conversa</summary>
        <ul className="lista-principios">
          {LIVROS.map((l) => (
            <li key={l.titulo}>
              <strong>{l.autor}, <em>{l.titulo}</em></strong>
              <span>{l.ideia}</span>
              <FonteComSelo titulo={l.titulo} texto={l.evidencia} />
            </li>
          ))}
        </ul>
      </details>
      <p className="nota-lateral">
        Pouca evidência: “linguagens do amor” e tipos como o MBTI não servem para rotular ninguém. Aqui você anota o que a pessoa mostra, e pergunta o resto.
      </p>
      <LegendaSelos />
    </section>
  );
}

type Destino = 'disse' | 'acho' | 'favorito' | 'evitar';
const DESTINOS: { id: Destino; rotulo: string }[] = [
  { id: 'disse', rotulo: 'A pessoa disse ou mostrou' },
  { id: 'acho', rotulo: 'Eu acho (a confirmar)' },
  { id: 'favorito', rotulo: 'Favorito' },
  { id: 'evitar', rotulo: 'Não gosta, evitar' },
];

function AnotarRapido({ p, salvar }: { p: Pessoa; salvar: (p: Pessoa) => Promise<Pessoa> }) {
  const [texto, setTexto] = useState('');
  const [destino, setDestino] = useState<Destino>('disse');
  const [categoria, setCategoria] = useState<Categoria>('comida');
  const [aviso, setAviso] = useState('');

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const t = texto.trim();
    if (!t) return;
    const nota: Nota = { id: novoId(), texto: t, em: new Date() };
    const { pessoa: comLembrete, novos } = destino === 'favorito' ? { pessoa: p, novos: [] } : comLembretes(p, [{ texto: t, em: new Date() }], 'anotacao', novoId);
    if (destino === 'favorito') await salvar({ ...p, favoritos: [...p.favoritos, { ...nota, categoria }] });
    else await salvar({ ...comLembrete, [destino]: [...p[destino], nota] });
    setTexto('');
    const lembrete = novos[0] ? ` Vou te lembrar ${quandoTexto(novos[0].perguntarEm)} de perguntar sobre ${comArtigo(novos[0].assunto)}.` : '';
    setAviso(
      (destino === 'acho'
        ? 'Guardado como impressão. Lembre: isso é o que você supõe, não um fato. Na próxima conversa, pergunte.'
        : 'Guardado.') + lembrete,
    );
  }

  return (
    <form className="painel painel-faixa anotar" onSubmit={enviar}>
      <h2 className="sobretitulo">Anotar sobre {p.nome}</h2>
      <label className="rotulo" htmlFor="anotar-texto">O que você descobriu ou percebeu?</label>
      <textarea id="anotar-texto" rows={2} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: ama pizza de calabresa; está procurando estágio; não gosta de ligação sem aviso" />
      <fieldset className="opcoes">
        <legend>Onde guardar</legend>
        {DESTINOS.map((d) => (
          <label key={d.id}>
            <input type="radio" name="destino" value={d.id} checked={destino === d.id} onChange={() => setDestino(d.id)} />
            {d.rotulo}
          </label>
        ))}
      </fieldset>
      {destino === 'favorito' && (
        <>
          <label className="rotulo" htmlFor="anotar-cat">Tipo de favorito</label>
          <select id="anotar-cat" value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)}>
            {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.rotulo}</option>)}
          </select>
        </>
      )}
      <div className="acoes">
        <button className="botao" type="submit" disabled={!texto.trim()}>Guardar</button>
        {aviso && <span className="nota-lateral" role="status">{aviso}</span>}
      </div>
    </form>
  );
}

function ListaNotas({ notas, vazio, remover, acao }: {
  notas: Nota[]; vazio: string; remover: (id: string) => void; acao?: { rotulo: string; fazer: (id: string) => void };
}) {
  if (!notas.length) return <p className="nota-lateral">{vazio}</p>;
  return (
    <ul className="lista-notas">
      {notas.map((n) => (
        <li key={n.id}>
          <span>{n.texto}</span>
          <span className="botoes-nota">
            {acao && <button type="button" className="link-botao" onClick={() => acao.fazer(n.id)}>{acao.rotulo}</button>}
            <button type="button" className="link-botao discreto" onClick={() => remover(n.id)} aria-label={`Apagar: ${n.texto}`}>Apagar</button>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Um cartão de data: dia grande, contagem regressiva e idade que a pessoa vai fazer. */
function CartaoData({ d, dias, nome, href, apagar }: {
  d: DataImportante; dias: number; nome?: string; href?: string; apagar?: () => void;
}) {
  const [m, dd] = d.dia.split('-').map(Number);
  const hoje = new Date();
  const anoAlvo = hoje.getFullYear() + (new Date(hoje.getFullYear(), m - 1, dd) < new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) ? 1 : 0);
  const idade = d.ano && /anivers/i.test(d.titulo) ? anoAlvo - d.ano : null;
  const perto = dias <= 7;
  const titulo = nome ? `${nome}: ${d.titulo.toLowerCase()}` : d.titulo;
  const corpo = (
    <>
      <span className="data-dia" aria-hidden="true"><strong>{dd}</strong><span>{MESES[m - 1].slice(0, 3)}</span></span>
      <span className="data-texto">
        <strong>{titulo}</strong>
        <span className="nota-lateral">
          {dd} de {MESES[m - 1]}{idade ? ` · vai fazer ${idade} anos` : ''}
        </span>
      </span>
      <span className={`data-falta${perto ? ' perto' : ''}`}>{dias === 0 ? 'Hoje!' : dias === 1 ? 'Amanhã' : <><strong>{dias}</strong> dias</>}</span>
    </>
  );
  return (
    <li className={`cartao-data${perto ? ' perto' : ''}`}>
      {href ? <a href={href} className="cartao-data-link">{corpo}</a> : corpo}
      {apagar && <button type="button" className="chip-x" aria-label={`Apagar data: ${d.titulo}`} onClick={apagar}>×</button>}
    </li>
  );
}

function Datas({ p, salvar }: { p: Pessoa; salvar: (p: Pessoa) => Promise<Pessoa> }) {
  const temAniversario = p.datas.some((d) => /anivers/i.test(d.titulo));
  const [abrir, setAbrir] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [dia, setDia] = useState(1);
  const [mes, setMes] = useState(1);
  const [ano, setAno] = useState('');
  const hoje = new Date();
  const ordenadas = useMemo(
    () => p.datas.map((d) => ({ d, dias: proximaData({ ...p, datas: [d] }, hoje)!.dias })).sort((a, b) => a.dias - b.dias),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.datas],
  );
  const sugeridas = (temAniversario ? [] : ['Aniversário']).concat(
    tipoDe(p) === 'amor' ? ['Dia que começamos', 'Primeiro encontro'] : tipoDe(p) === 'amizade' ? ['Dia que nos conhecemos'] : ['Dia especial'],
  ).filter((t) => !p.datas.some((d) => d.titulo.toLowerCase() === t.toLowerCase()));

  async function adicionar(e: FormEvent) {
    e.preventDefault();
    if (!titulo.trim()) return;
    const diaStr = `${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    const n = Number(ano);
    await salvar({ ...p, datas: [...p.datas, { id: novoId(), titulo: titulo.trim(), dia: diaStr, ...(n > 1900 && n <= hoje.getFullYear() ? { ano: n } : {}) }] });
    setTitulo('');
    setAno('');
    setAbrir(false);
  }

  return (
    <section className="painel" aria-labelledby="t-datas-p">
      <h2 id="t-datas-p" className="sobretitulo">Datas que importam</h2>
      {ordenadas.length === 0 && <p className="nota-lateral">Nenhuma data ainda. Comece pelo aniversário.</p>}
      {ordenadas.length > 0 && (
        <ul className="cartoes-data">
          {ordenadas.map(({ d, dias }) => (
            <CartaoData key={d.id} d={d} dias={dias} apagar={() => {
              if (window.confirm(`Apagar a data “${d.titulo}”?`)) salvar({ ...p, datas: p.datas.filter((x) => x.id !== d.id) });
            }} />
          ))}
        </ul>
      )}
      {!abrir ? (
        <button className="botao-secundario" type="button" onClick={() => { setTitulo(sugeridas[0] ?? ''); setAbrir(true); }}>+ Adicionar data</button>
      ) : (
        <form className="form-data" onSubmit={adicionar}>
          {sugeridas.length > 0 && (
            <div className="filtros">
              {sugeridas.map((t) => (
                <button key={t} type="button" className={`filtro${titulo === t ? ' ativo' : ''}`} aria-pressed={titulo === t} onClick={() => setTitulo(t)}>{t}</button>
              ))}
            </div>
          )}
          <div>
            <label className="rotulo" htmlFor="data-titulo">O quê</label>
            <input id="data-titulo" type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Formatura, apresentação, prova…" />
          </div>
          <div className="linha-data">
            <div>
              <label className="rotulo" htmlFor="data-dia">Dia</label>
              <select id="data-dia" value={dia} onChange={(e) => setDia(Number(e.target.value))}>
                {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
              </select>
            </div>
            <div>
              <label className="rotulo" htmlFor="data-mes">Mês</label>
              <select id="data-mes" value={mes} onChange={(e) => setMes(Number(e.target.value))}>
                {MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="rotulo" htmlFor="data-ano">Ano (opcional)</label>
              <input id="data-ano" type="number" inputMode="numeric" min={1900} max={hoje.getFullYear()} value={ano} onChange={(e) => setAno(e.target.value)} placeholder="2007" />
            </div>
          </div>
          <div className="acoes">
            <button className="botao" type="submit" disabled={!titulo.trim()}>Guardar data</button>
            <button className="botao-secundario" type="button" onClick={() => setAbrir(false)}>Cancelar</button>
          </div>
        </form>
      )}
    </section>
  );
}

function Conversas({ p, salvar }: { p: Pessoa; salvar: (p: Pessoa) => Promise<Pessoa> }) {
  const [plano, setPlano] = useState('');
  const [reflexao, setReflexao] = useState('');
  const [msg, setMsg] = useState('');
  const lista = useMemo(() => [...p.conversas].sort((a, b) => b.em.getTime() - a.em.getTime()), [p.conversas]);
  const sug = sugestoes(p);

  async function registrar(e: FormEvent) {
    e.preventDefault();
    if (!plano.trim() && !reflexao.trim()) return;
    await salvar({ ...p, conversas: [...p.conversas, { id: novoId(), em: new Date(), plano: plano.trim(), reflexao: reflexao.trim() }] });
    setPlano('');
    setReflexao('');
    setMsg('Conversa registrada.');
  }

  return (
    <>
      <section className="painel painel-escuro" aria-labelledby="t-preparar">
        <h2 id="t-preparar" className="sobretitulo">Preparar a próxima conversa</h2>
        {sug.length > 0 ? (
          <ol className="lista-sugestoes">
            {sug.map((s, i) => <li key={i}>{s.texto}</li>)}
          </ol>
        ) : (
          <p>Tudo em dia. Uma boa conversa começa com uma pergunta aberta e muita escuta.</p>
        )}
        <details className="perguntas">
          <summary>Perguntas para conhecer melhor</summary>
          <p className="nota-lateral">
            Vão das leves às profundas. A proximidade cresce quando as perguntas ficam mais pessoais aos poucos e os dois lados respondem (Aron e colegas, 1997).
            Não faça como entrevista: uma por conversa basta.
          </p>
          {PERGUNTAS.map((g) => (
            <div key={g.nivel}>
              <h3 className="titulo-pequeno">{g.nivel}</h3>
              <ul>{g.itens.map((q) => <li key={q}>{q}</li>)}</ul>
            </div>
          ))}
        </details>
        <details className="perguntas">
          <summary>Conversas com mais construção</summary>
          <p className="nota-lateral">Hábitos comuns em mensagens que fazem o assunto morrer, e o que fazer no lugar.</p>
          <ul className="lista-principios">
            {CONSTRUIR_CONVERSA.map((c) => (
              <li key={c.trava}>
                <strong>{c.trava}</strong>
                <span className="fonte">{c.exemplo}</span>
                <span>{c.melhor}</span>
              </li>
            ))}
          </ul>
        </details>
      </section>

      <form className="painel" onSubmit={registrar} aria-labelledby="t-registrar">
        <h2 id="t-registrar" className="sobretitulo">Registrar uma conversa</h2>
        <label className="rotulo" htmlFor="conv-plano">O que você quer falar ou perguntar (antes)</label>
        <textarea id="conv-plano" rows={2} value={plano} onChange={(e) => setPlano(e.target.value)} />
        <label className="rotulo" htmlFor="conv-reflexao">Depois: o que funcionou? O que você descobriu que não sabia?</label>
        <textarea id="conv-reflexao" rows={3} value={reflexao} onChange={(e) => setReflexao(e.target.value)} />
        <p className="nota-lateral">Se descobriu um gosto ou um fato novo, guarde também em “Anotar”, para aparecer na ficha.</p>
        <div className="acoes">
          <button className="botao" type="submit" disabled={!plano.trim() && !reflexao.trim()}>Registrar</button>
          {msg && <span className="nota-lateral" role="status">{msg}</span>}
        </div>
        {lista.length > 0 && (
          <>
            <h3 className="titulo-pequeno">Conversas anteriores</h3>
            <ul className="lista-conversas">
              {lista.map((c) => (
                <li key={c.id}>
                  <span className="sobretitulo">{c.em.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  {c.plano && <p><strong>Plano:</strong> {c.plano}</p>}
                  {c.reflexao && <p><strong>Depois:</strong> {c.reflexao}</p>}
                </li>
              ))}
            </ul>
          </>
        )}
      </form>
    </>
  );
}

function EditarPessoa({ p, salvar, remover, fechar }: {
  p: Pessoa; salvar: (p: Pessoa) => Promise<Pessoa>; remover: (id: string) => Promise<void>; fechar: () => void;
}) {
  const [nome, setNome] = useState(p.nome);
  const [vinculo, setVinculo] = useState(p.vinculo);
  const [tipo, setTipo] = useState<TipoVinculo>(tipoDe(p));
  return (
    <form
      className="painel"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!nome.trim()) return;
        await salvar({ ...p, nome: nome.trim(), vinculo: vinculo.trim(), tipo });
        fechar();
      }}
    >
      <label className="rotulo" htmlFor="ed-nome">Nome ou apelido</label>
      <input id="ed-nome" type="text" value={nome} onChange={(e) => setNome(e.target.value)} />
      <label className="rotulo" htmlFor="ed-tipo">Que relação vocês têm</label>
      <select id="ed-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoVinculo)}>
        {GUIAS.map((g) => <option key={g.id} value={g.id}>{g.rotuloNovo}</option>)}
      </select>
      <label className="rotulo" htmlFor="ed-vinculo">De onde vocês se conhecem</label>
      <input id="ed-vinculo" type="text" value={vinculo} onChange={(e) => setVinculo(e.target.value)} />
      <div className="acoes">
        <button className="botao" type="submit">Salvar</button>
        <button className="botao-secundario" type="button" onClick={fechar}>Cancelar</button>
        <button
          className="botao-perigo"
          type="button"
          onClick={async () => {
            if (!window.confirm(`Apagar a ficha de ${p.nome}, com todas as anotações? Isso não pode ser desfeito.`)) return;
            await remover(p.id);
            location.hash = '#/relacoes';
          }}
        >
          Apagar ficha
        </button>
      </div>
    </form>
  );
}

const ICONE_CANAL: Record<Canal, string> = {
  pessoalmente: 'M7 21v-2a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  chamada: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  audio: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3',
  mensagem: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  redes: 'M23 7l-7 5 7 5V7zM1 5h15v14H1z',
};

function IconeCanal({ canal }: { canal: Canal }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONE_CANAL[canal]} />
    </svg>
  );
}

const NOME_CANAL = Object.fromEntries(CANAIS.map((c) => [c.id, c.nome])) as Record<Canal, string>;

function PlanoAproximacao({ p, salvar }: { p: Pessoa; salvar: (p: Pessoa) => Promise<Pessoa> }) {
  const prog = progressoPlano(p);
  const [faseId, setFaseId] = useState(prog.atual.id);
  const [anotando, setAnotando] = useState<string | null>(null);
  const [nota, setNota] = useState('');
  const fase = FASES.find((f) => f.id === faseId) ?? FASES[0];
  const feitas = new Map((p.missoes ?? []).map((m) => [m.id, m]));
  const pct = Math.round((prog.feitas / prog.total) * 100);

  async function marcar(id: string) {
    if (feitas.has(id)) {
      await salvar({ ...p, missoes: (p.missoes ?? []).filter((m) => m.id !== id) });
      if (anotando === id) setAnotando(null);
      return;
    }
    await salvar({ ...p, missoes: [...(p.missoes ?? []), { id, em: new Date() }] });
    setNota('');
    setAnotando(id);
  }

  async function guardarNota(e: FormEvent, missaoTexto: string) {
    e.preventDefault();
    const t = nota.trim();
    if (t && anotando) {
      await salvar({
        ...p,
        missoes: (p.missoes ?? []).map((m) => (m.id === anotando ? { ...m, nota: t } : m)),
        conversas: [...p.conversas, { id: novoId(), em: new Date(), plano: missaoTexto, reflexao: t }],
      });
    }
    setAnotando(null);
  }

  return (
    <section className="painel plano" aria-labelledby="t-plano">
      <div className="plano-topo">
        <div>
          <h2 id="t-plano" className="sobretitulo">Plano de aproximação</h2>
          <p className="nota-lateral">Quatro semanas, três missões pequenas por semana. Marque quando fizer e conte como foi.</p>
        </div>
        <div className="plano-medidor" role="img" aria-label={`${prog.feitas} de ${prog.total} missões feitas`}>
          <strong>{prog.feitas}<span>/{prog.total}</span></strong>
          <span className="barra"><span style={{ width: `${pct}%` }} /></span>
        </div>
      </div>

      <div className="fases" role="tablist" aria-label="Fases do plano">
        {prog.fases.map(({ fase: f, feitas: n }, i) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={f.id === fase.id}
            className={`fase${f.id === fase.id ? ' ativa' : ''}${n === f.missoes.length ? ' completa' : ''}`}
            onClick={() => setFaseId(f.id)}
          >
            <span className="fase-num">{n === f.missoes.length ? '✓' : i + 1}</span>
            <span>{f.titulo}</span>
          </button>
        ))}
      </div>

      <p className="plano-objetivo">{fase.objetivo}</p>
      <ul className="missoes">
        {fase.missoes.map((m) => {
          const feita = feitas.get(m.id);
          const texto = textoMissao(m, p);
          return (
            <li key={m.id} className={`missao${feita ? ' feita' : ''}`}>
              <label className="missao-linha">
                <input type="checkbox" checked={!!feita} onChange={() => marcar(m.id)} />
                <span className="missao-corpo">
                  <span className="missao-texto">{texto}</span>
                  <span className="missao-canal"><IconeCanal canal={m.canal} /> {NOME_CANAL[m.canal]}</span>
                  <span className="missao-porque">{m.porque}</span>
                  {feita?.nota && <span className="missao-nota">Como foi: {feita.nota}</span>}
                </span>
              </label>
              {anotando === m.id && (
                <form className="missao-form" onSubmit={(e) => guardarNota(e, texto)}>
                  <label className="rotulo" htmlFor={`nota-${m.id}`}>Boa! Como foi? O que você descobriu? (opcional)</label>
                  <textarea id={`nota-${m.id}`} rows={2} value={nota} onChange={(e) => setNota(e.target.value)} autoFocus />
                  <div className="acoes">
                    <button className="botao" type="submit">{nota.trim() ? 'Guardar' : 'Pular'}</button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
      {prog.feitas === prog.total && (
        <p className="plano-fim" role="status">Plano completo. Recomece quando quiser: amizade se mantém com contato regular (Dunbar, 2021).</p>
      )}
    </section>
  );
}

function Canais() {
  return (
    <section className="painel" aria-labelledby="t-canais">
      <h2 id="t-canais" className="sobretitulo">Cada jeito de conversar serve para uma coisa</h2>
      <p className="nota-lateral">Do que mais aproxima ao que menos aproxima (Sherman, Michikyan e Greenfield, 2013; Kumar e Epley, 2021).</p>
      <ol className="canais">
        {CANAIS.map((c) => (
          <li key={c.id}>
            <span className="canal-icone"><IconeCanal canal={c.id} /></span>
            <span>
              <strong>{c.nome}</strong>
              <span>{c.bom}</span>
              <span className="fonte">{c.cuidado}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Cartão do Início: o que fazer hoje pelas suas relações. */
export function HojeRelacoes() {
  const travado = useTravado();
  const escondidas = useEscondidas();
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  useEffect(() => {
    let vivo = true;
    carregarPessoas().then((p) => vivo && setPessoas(p)).catch(() => vivo && setPessoas([]));
    return () => { vivo = false; };
  }, []);
  if (!pessoas || escondidas) return null;
  if (travado) {
    return (
      <section className="painel painel-faixa hoje-relacoes" aria-labelledby="hoje-rel">
        <span className="sobretitulo" id="hoje-rel">Hoje nas Relações</span>
        <p className="nota-lateral">As Relações estão travadas. <a href="#/relacoes">Abrir Relações</a></p>
      </section>
    );
  }
  const itens = hojeNasRelacoes(pessoas);
  const rotulo = { data: 'Data', missao: 'Missão', contato: 'Contato' } as const;
  return (
    <section className="painel painel-faixa hoje-relacoes" aria-labelledby="hoje-rel">
      <span className="sobretitulo" id="hoje-rel">Hoje nas Relações</span>
      {itens.length === 0 ? (
        <p className="nota-lateral">
          {pessoas.length ? 'Nada pendente. Uma mensagem de “lembrei de você” nunca é demais.' : 'Crie a ficha de um amigo para receber lembretes aqui.'}{' '}
          <a href="#/relacoes">Abrir Relações</a>
        </p>
      ) : (
        <ul className="lista-hoje">
          {itens.map((i, k) => (
            <li key={k}>
              <span className={`etiqueta-hoje ${i.tipo}`}>{rotulo[i.tipo]}</span>
              <span>
                <a href={`#/pessoa/${i.pessoa.id}`}>{i.texto}</a>
                {i.tipo === 'contato' && <span className="nota-lateral bloco">{ideiaRetomar(i.pessoa).texto}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Ideias({ p }: { p: Pessoa }) {
  const [preco, setPreco] = useState<Preco>(1);
  const [tipo, setTipo] = useState<'todos' | 'presente' | 'programa'>('todos');
  const lista = ideias(p).filter((i) => i.preco <= preco && (tipo === 'todos' || i.tipo === tipo));
  return (
    <section className="painel" aria-labelledby="t-ideias">
      <h2 id="t-ideias" className="sobretitulo">Ideias de presente e programa</h2>
      <p className="nota-lateral">Montadas a partir dos favoritos. O gesto vale mais que o preço (Flynn e Adams, 2009).</p>
      <div className="filtros" role="group" aria-label="Até quanto gastar">
        {PRECOS.map((x) => (
          <button key={x.id} type="button" className={`filtro${preco === x.id ? ' ativo' : ''}`} aria-pressed={preco === x.id} onClick={() => setPreco(x.id)}>
            {x.rotulo}
          </button>
        ))}
      </div>
      <div className="filtros" role="group" aria-label="Tipo de ideia">
        {(['todos', 'presente', 'programa'] as const).map((t) => (
          <button key={t} type="button" className={`filtro${tipo === t ? ' ativo' : ''}`} aria-pressed={tipo === t} onClick={() => setTipo(t)}>
            {t === 'todos' ? 'Tudo' : t === 'presente' ? 'Presentes' : 'Programas'}
          </button>
        ))}
      </div>
      {lista.length === 0 ? (
        <p className="nota-lateral">Nenhuma ideia com esse filtro. Anote mais favoritos para ter mais ideias.</p>
      ) : (
        <ul className="lista-ideias">
          {lista.map((i) => (
            <li key={i.texto}>
              <span className="ideia-tipo">{i.tipo === 'presente' ? 'Presente' : 'Programa'} · {PRECOS[i.preco].rotulo.toLowerCase()}</span>
              <span>{i.texto}</span>
            </li>
          ))}
        </ul>
      )}
      {p.evitar.length > 0 && (
        <p className="nota-lateral aviso-evitar"><strong>Lembre de evitar:</strong> {p.evitar.map((n) => n.texto).join('; ')}.</p>
      )}
    </section>
  );
}

function baixarFicha(p: Pessoa) {
  salvarArquivo(`ficha-${p.nome.toLowerCase().replace(/[^a-z0-9à-ú]+/gi, '-')}.json`, exportarFicha(p), 'application/json')
    .catch(() => window.alert('Não deu para guardar a ficha. Tente de novo.'));
}

function Lembrar({ p }: { p: Pessoa }) {
  const qs = perguntasParaLembrar(p);
  return (
    <section className="painel" aria-labelledby="t-lembrar">
      <h2 id="t-lembrar" className="sobretitulo">Perguntas para você lembrar</h2>
      <p className="nota-lateral">Responda de cabeça e guarde em “Anotar”. Se não souber, vira assunto para a próxima conversa.</p>
      <ul className="lista-simples">{qs.map((q) => <li key={q}>{q}</li>)}</ul>
    </section>
  );
}

type Aba = 'ficha' | 'guia' | 'plano' | 'conversas' | 'treino';
const ABAS: { id: Aba; rotulo: string; icone: string }[] = [
  { id: 'ficha', rotulo: 'Ficha', icone: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5' },
  { id: 'guia', rotulo: 'Conselho', icone: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z' },
  { id: 'plano', rotulo: 'Plano', icone: 'M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z' },
  { id: 'conversas', rotulo: 'Conversas', icone: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
  { id: 'treino', rotulo: 'Treino', icone: 'M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18 12h3M16.3 7.7l2.1-2.1M8 21h8M9 17h6a3 3 0 0 0-6 0z' },
];

export function PessoaTela({ id }: { id?: string }) {
  const { pessoas, salvar, remover } = usePessoas();
  const [editando, setEditando] = useState(false);
  const [aba, setAba] = useState<Aba>(() => {
    try { return (sessionStorage.getItem('aba-ficha') as Aba) || 'ficha'; } catch { return 'ficha'; }
  });
  useEffect(() => {
    const topo = document.querySelector<HTMLElement>('.topo');
    const medir = () => document.documentElement.style.setProperty('--topo', `${topo?.offsetHeight ?? 0}px`);
    medir();
    addEventListener('resize', medir);
    return () => removeEventListener('resize', medir);
  }, []);
  function trocarAba(a: Aba) {
    setAba(a);
    const ancora = document.querySelector('.cabeca-pessoa');
    const topo = document.querySelector<HTMLElement>('.topo')?.offsetHeight ?? 0;
    if (ancora) {
      const y = ancora.getBoundingClientRect().bottom + scrollY - topo;
      if (scrollY > y) scrollTo({ top: y });
    }
    try { sessionStorage.setItem('aba-ficha', a); } catch { /* sem armazenamento */ }
  }
  if (!pessoas) return <div className="carregando" role="status">Abrindo a ficha…</div>;
  const p = pessoas.find((x) => x.id === id);
  if (!p) return <NaoEncontrado />;

  const porCategoria = CATEGORIAS.map((c) => ({ ...c, itens: p.favoritos.filter((f) => f.categoria === c.id) })).filter((c) => c.itens.length);
  const tirar = (campo: 'disse' | 'acho' | 'evitar') => (nid: string) => salvar({ ...p, [campo]: p[campo].filter((n) => n.id !== nid) });
  const confirmar = (nid: string) => {
    const nota = p.acho.find((n) => n.id === nid)!;
    return salvar({ ...p, acho: p.acho.filter((n) => n.id !== nid), disse: [...p.disse, { ...nota, em: new Date() }] });
  };
  const ult = ultimaConversa(p);

  return (
    <div className="pagina">
      <a className="voltar" href="#/relacoes">← Relações</a>
      <header className="cabeca-pessoa">
        <Avatar p={p} grande />
        <div>
          <h1>{p.nome}</h1>
          <p className="nota-lateral">
            {[p.vinculo, ult ? `última conversa ${haQuanto(diasDesde(ult))}` : 'nenhuma conversa registrada'].filter(Boolean).join(' · ')}
          </p>
          <p className="resumo-ficha">
            <span className="chip-tipo">{guiaDe(tipoDe(p)).nome}</span>
            <span>{p.disse.length + p.acho.length} anotações</span>
            <span>{p.favoritos.length} favoritos</span>
            <span>Plano {progressoPlano(p).feitas}/{progressoPlano(p).total}</span>
          </p>
          <MiniRetrato p={p} />
          <MarcosRelacao p={p} />
        </div>
        {!editando && (
          <span className="botoes-nota">
            <button className="link-botao" type="button" onClick={() => baixarFicha(p)}>Baixar ficha</button>
            <button className="link-botao" type="button" onClick={() => setEditando(true)}>Editar</button>
          </span>
        )}
      </header>
      <Meandro className="meandro-ficha" />
      {editando && <EditarPessoa p={p} salvar={salvar} remover={remover} fechar={() => setEditando(false)} />}
      <nav className="abas-ficha" role="tablist" aria-label="Partes da ficha">
        {ABAS.map((a) => (
          <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} className={`aba${aba === a.id ? ' ativa' : ''}`} onClick={() => trocarAba(a.id)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={a.icone} /></svg>
            <span>{a.rotulo}</span>
          </button>
        ))}
      </nav>

      {aba === 'ficha' && (
      <div className="grade-ficha aba-conteudo">
        <div className="coluna-ficha">
          <CaminhoRelacao p={p} salvar={salvar} irPara={trocarAba} />
          <AnotarRapido p={p} salvar={salvar} />
          <div className="duas-colunas">
            <section className="painel" aria-labelledby="t-disse">
              <h2 id="t-disse" className="sobretitulo azul">O que {p.nome} disse ou mostrou</h2>
              <ListaNotas notas={p.disse} vazio="Nada ainda. É a fonte mais confiável: o que a pessoa contou." remover={tirar('disse')} />
            </section>
            <section className="painel" aria-labelledby="t-acho">
              <h2 id="t-acho" className="sobretitulo">O que eu acho (a confirmar)</h2>
              <ListaNotas
                notas={p.acho}
                vazio="Impressões suas, não fatos. Quando confirmar com a pessoa, passe para o lado do que ela disse."
                remover={tirar('acho')}
                acao={{ rotulo: 'Confirmei', fazer: confirmar }}
              />
            </section>
          </div>
          <section className="painel" aria-labelledby="t-fav">
            <h2 id="t-fav" className="sobretitulo">Favoritos</h2>
            {porCategoria.length === 0 ? (
              <p className="nota-lateral">Nenhum favorito ainda. Em “Anotar”, escolha “Favorito” e o tipo.</p>
            ) : (
              <div className="favoritos">
                {porCategoria.map((c) => (
                  <div key={c.id}>
                    <h3 className="titulo-pequeno">{c.rotulo}</h3>
                    <ul className="chips">
                      {c.itens.map((f) => (
                        <li key={f.id} className="chip">
                          <span aria-hidden="true">★</span> {f.texto}
                          <button type="button" className="chip-x" aria-label={`Apagar favorito: ${f.texto}`} onClick={() => salvar({ ...p, favoritos: p.favoritos.filter((x) => x.id !== f.id) })}>×</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="painel" aria-labelledby="t-evitar">
            <h2 id="t-evitar" className="sobretitulo">Não gosta, evitar</h2>
            <ListaNotas notas={p.evitar} vazio="Assuntos, brincadeiras ou coisas que incomodam. Saber disso também é cuidado." remover={tirar('evitar')} />
            <details className="perguntas perguntas-claras">
              <summary>Como descobrir, com respeito</summary>
              <p className="nota-lateral">Perguntar funciona melhor que adivinhar (Eyal, Steffel e Epley, 2018).</p>
              <h3 className="titulo-pequeno">Perguntas leves</h3>
              <ul>{DESCOBRIR_EVITAR.leves.map((q) => <li key={q}>{q}</li>)}</ul>
              <h3 className="titulo-pequeno">Sobre a amizade (uma de cada vez)</h3>
              <ul>{DESCOBRIR_EVITAR.amizade.map((q) => <li key={q}>{q}</li>)}</ul>
              <h3 className="titulo-pequeno">Cuidados</h3>
              <ul>{DESCOBRIR_EVITAR.cuidados.map((q) => <li key={q}>{q}</li>)}</ul>
            </details>
          </section>
        </div>
        <div className="coluna-ficha gavetas">
          <h2 className="sobretitulo gavetas-titulo">Mais sobre {p.nome.split(/\s+/)[0]}</h2>
          <Gaveta titulo="Jeito de falar" resumo={p.jeito?.conversa ? `${p.jeito.conversa.mensagens} mensagens lidas` : p.jeito?.exemplos.length ? `${p.jeito.exemplos.length} mensagens` : 'importar conversa'}><JeitoDeFalar p={p} salvar={salvar} /></Gaveta>
          <Gaveta id="gaveta-horario" titulo="Melhor horário para falar" resumo={p.jeito?.conversa?.horarios ? 'pela conversa' : p.rotina && (p.rotina.semana.length || p.rotina.fds.length) ? 'pela rotina' : undefined}><MelhorHorario p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Retrato de personalidade" resumo={p.retrato?.respostas.some((v) => v > 0) ? 'feito' : 'por fazer'}><RetratoPessoa p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Datas" resumo={p.datas.length ? `${p.datas.length}` : undefined}><Datas p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Mapa de descobertas"><MapaDescobertas p={p} /></Gaveta>
          <Gaveta titulo="Gratidão" resumo={p.gratidao?.length ? `${p.gratidao.length}` : undefined}><Gratidao p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Lembretes da ficha"><Lembrar p={p} /></Gaveta>
        </div>
      </div>
      )}

      {aba === 'guia' && (
      <div className="grade-ficha aba-conteudo">
        <div className="coluna-ficha">
          <Conselheiro p={p} />
        </div>
        <div className="coluna-ficha">
          <GuiaVinculo p={p} />
        </div>
      </div>
      )}

      {aba === 'plano' && (
      <div className="aba-conteudo">
        <PlanoAproximacao p={p} salvar={salvar} />
        <div className="gavetas">
          <h2 className="sobretitulo gavetas-titulo">Mais ideias</h2>
          <Gaveta titulo="Mapa do amor" resumo={p.mapa?.length ? `${p.mapa.filter((r) => r.resultado).length} conferidas` : undefined}><MapaDoAmor p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Programas novos"><ProgramasNovos p={p} /></Gaveta>
          <Gaveta titulo="Ideias de presente e passeio"><Ideias p={p} /></Gaveta>
          <Gaveta titulo="Qual canal usar"><Canais /></Gaveta>
        </div>
      </div>
      )}

      {aba === 'conversas' && (
      <div className="grade-ficha aba-conteudo">
        <div className="coluna-ficha">
          <MelhorarMensagem p={p} />
          <Diario p={p} salvar={salvar} />
        </div>
        <div className="coluna-ficha gavetas">
          <h2 className="sobretitulo gavetas-titulo">Mais ferramentas</h2>
          <Gaveta titulo="Prever e conferir" resumo={(p.previsoes ?? []).some((v) => !v.resultado) ? 'tem previsão para conferir' : undefined}><PreverConferir p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Preparar um encontro"><PrepararEncontro p={p} /></Gaveta>
          <Gaveta titulo="Analisar uma conversa colada"><Analisador p={p} /></Gaveta>
          <Gaveta titulo="Depois de uma briga"><Reparo p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Limites"><Limites p={p} salvar={salvar} /></Gaveta>
          <Gaveta titulo="Termômetro da relação"><Termometro p={p} /></Gaveta>
          <Gaveta titulo="Planejar uma conversa" resumo={p.conversas.length ? `${p.conversas.length} no diário` : undefined}><Conversas p={p} salvar={salvar} /></Gaveta>
        </div>
      </div>
      )}

      {aba === 'treino' && (
      <div className="grade-ficha aba-conteudo">
        <div className="coluna-ficha">
          <EscutaAtiva p={p} />
          <TreinoDificil />
        </div>
        <div className="coluna-ficha">
          <Principios />
        </div>
      </div>
      )}
    </div>
  );
}
