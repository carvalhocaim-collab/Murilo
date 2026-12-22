import { useMemo } from 'react';
import { DISCIPLINAS_ENEM, NIVEIS, marcos, temasBrasil, temasEnem, type Aula } from '../conteudo';
import { PAGINAS_POLITICA } from '../dados/direitos';
import { AREAS_CAP } from '../dados/capacidades';
import { degrauAtual } from '../dados/escada';
import { useEstado } from '../dados/estado';
import {
  MATERIAS, atividadeDeLicoes, aulasDaMateria, atividadePorMateria, diasNaSemana, diasSem, esquecidas, materiaDoDia, materiaPorId,
  proximaAula, type Atividade, type Materia,
} from '../dados/materias';
import { moduloAtual, nivelAtual, situacaoModulo } from '../dados/srs';
import { EscadaArea, useEscadaDaArea } from './Biblioteca';
import { PainelArea, useFirmesCap, useMatematicaDoDia } from './Capacidades';
import { ROTULO_MATEMATICA } from '../dados/matematicaDoDia';
import { NaoEncontrado } from './Modulo';
import './direitos.css';
import { Retrato, retratoDaAula } from '../componentes/Imagens';

export function useAtividade(): Atividade {
  const { revisoes, escritas } = useEstado();
  return useMemo(() => atividadePorMateria(revisoes, escritas), [revisoes, escritas]);
}

export function quando(d: number | undefined): string {
  if (d === undefined) return 'ainda não começou';
  if (d === 0) return 'estudou hoje';
  if (d === 1) return 'estudou ontem';
  return `há ${d} dias sem estudar`;
}

/** O estudo de matéria nova, que decide a matéria do dia. */
export function useAtividadeLicoes(): Atividade {
  const { revisoes, escritas } = useEstado();
  return useMemo(() => atividadeDeLicoes(revisoes, escritas), [revisoes, escritas]);
}

function NivelAulas({ id }: { id: string }) {
  const n = degrauAtual(useEscadaDaArea(id));
  return <>{n === 0 ? 'Escada: começando' : `Degrau ${n} de 5 · ${NIVEIS[n - 1].nome}`}</>;
}

function NivelCap({ indices }: { indices: number[] }) {
  const areas = AREAS_CAP.filter((a) => indices.includes(a.indice));
  return <>{areas.map((a, i) => <NivelCapArea key={a.id} area={a} primeiro={i === 0} />)} degraus firmes</>;
}
function NivelCapArea({ area, primeiro }: { area: (typeof AREAS_CAP)[number]; primeiro: boolean }) {
  const { firmes, total } = useFirmesCap(area);
  return <>{primeiro ? '' : ' + '}{firmes}/{total}</>;
}

function NivelRascunho() {
  const { estados, exerciciosFeitos } = useEstado();
  const atual = moduloAtual(estados, exerciciosFeitos);
  const n = nivelAtual(situacaoModulo(atual, estados, exerciciosFeitos.get(atual.id) ?? 0));
  return <>Módulo {atual.numero}{n > 0 ? ` · erguido até ${NIVEIS[n - 1].nome}` : ''}</>;
}

export function NivelMateria({ m }: { m: Materia }) {
  if (m.tipo === 'aulas') return <NivelAulas id={m.id} />;
  if (m.tipo === 'capacidade') return <NivelCap indices={m.indicesCap!} />;
  return <NivelRascunho />;
}

/** Sete bolinhas: os últimos sete dias, a de hoje por último. */
function Semana({ datas }: { datas: Date[] | undefined }) {
  const agora = new Date();
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - (6 - i));
    return (datas ?? []).some((x) => x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate());
  });
  const n = dias.filter(Boolean).length;
  return (
    <span className="semana-materia" role="img" aria-label={`${n} de 7 dias com estudo nesta semana`}>
      {dias.map((on, i) => <span key={i} className={on ? 'on' : ''} />)}
    </span>
  );
}

/** Cartão de uma matéria, usado no Início e na lista de Matérias. */
export function CartaoMateria({ m, atv, hoje }: { m: Materia; atv: Atividade; hoje?: boolean }) {
  const d = diasSem(atv.get(m.id), new Date());
  return (
    <a className={`cartao-materia${hoje ? ' materia-hoje' : ''}`} href={`#/materia/${m.id}`}>
      {hoje && <span className="sobretitulo">Matéria de hoje</span>}
      <strong className="titulo-modulo pequeno">{m.nome}</strong>
      <span className="nota-lateral"><NivelMateria m={m} /></span>
      <span className="linha-semana">
        <Semana datas={atv.get(m.id)} />
        <span className={`nota-lateral${d !== undefined && d >= 10 ? ' alerta-texto' : ''}`}>{quando(d)}</span>
      </span>
    </a>
  );
}

export function AvisoEsquecidas({ atv }: { atv: Atividade }) {
  const lista = esquecidas(atv, new Date());
  if (!lista.length) return null;
  return (
    <p className="aviso" role="status">
      {lista.length === 1 ? 'Ficou para trás: ' : 'Ficaram para trás: '}
      {lista.map((x, i) => (
        <span key={x.m.id}>
          {i > 0 && (i === lista.length - 1 ? ' e ' : ', ')}
          <a href={`#/materia/${x.m.id}`}>{x.m.nome}</a> ({x.dias} dias)
        </span>
      ))}
      . Uma aula curta já traz de volta.
    </p>
  );
}

/** #/materias: todas as matérias, com a semana de cada uma. */
export function MateriasTela() {
  const atv = useAtividade();
  const licoes = useAtividadeLicoes();
  const agora = new Date();
  const doDia = materiaDoDia(licoes, agora);
  const total = MATERIAS.filter((m) => diasNaSemana(atv.get(m.id), agora) > 0).length;
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Matérias</span>
        <h1>Tudo o que você estuda</h1>
        <p className="subtitulo">
          Cada matéria tem a sua trilha, a sua escada de cinco níveis, livros e questões. A lição do dia gira entre elas, para nenhuma ficar para trás.
        </p>
      </header>
      <section className="painel" aria-labelledby="t-semana">
        <h2 id="t-semana" className="titulo-secao">Esta semana</h2>
        <p className="nota-lateral">
          Você estudou {total} de {MATERIAS.length} matérias nos últimos sete dias. Cada bolinha é um dia.
        </p>
        <AvisoEsquecidas atv={atv} />
      </section>
      <ul className="grade-materias">
        {MATERIAS.map((m) => (
          <li key={m.id}><CartaoMateria m={m} atv={atv} hoje={m.id === doDia.id} /></li>
        ))}
      </ul>
    </div>
  );
}

function LinhaAula({ a, n, atual = false, lado = 0 }: { a: Aula; n: number; atual?: boolean; lado?: number }) {
  const { estados } = useEstado();
  const feitos = a.cartoes.filter((c) => estados.has(c.id)).length;
  const estado = feitos === 0 ? 'nova' : feitos < a.cartoes.length ? 'comecada' : 'feita';
  return (
    <li className={`aula-trilha aula-${estado}${atual ? ' aula-atual' : ''}`} style={{ '--lado': lado } as React.CSSProperties}>
      <span className="num" aria-hidden="true">{estado === 'feita' ? '✓' : n}</span>
      {atual && <span className="balao-comecar balao-trilha" aria-hidden="true">{estado === 'nova' ? 'Começar' : 'Continuar'}</span>}
      <a href={`#/aula/${a.id}`} className="aula-trilha-link">
        <Retrato chave={retratoDaAula(a)} nome={a.nome} tamanho="pequeno" />
        <span className="aula-trilha-texto">
        <strong>{a.nome}</strong>
        <span className="nota-lateral">{a.pergunta}</span>
        </span>
      </a>
      <span className="nota-lateral">{estado === 'nova' ? 'nova' : `${feitos}/${a.cartoes.length}`}</span>
    </li>
  );
}

const ENEM_DA_MATERIA: Record<string, string[]> = {
  historia: ['historia', 'geografia'],
  sociologia: ['sociologia'],
  filosofia: ['filosofia'],
  politica: ['sociologia', 'filosofia'],
  economia: ['geografia', 'sociologia'],
};

function MateriaAulas({ m }: { m: Materia }) {
  const { estados } = useEstado();
  const lista = aulasDaMateria(m.id);
  const prox = proximaAula(m.id, estados);
  const disc = new Set(ENEM_DA_MATERIA[m.id] ?? []);
  const temas = temasEnem.filter((t) => disc.has(t.disciplina) && t.ligacoes.aulas.some((a) => lista.some((x) => x.id === a)));
  const outros = temasEnem.filter((t) => disc.has(t.disciplina) && !temas.includes(t));
  const nMarcos = marcos.filter((x) => x.areas.includes(m.id)).length;
  return (
    <>
      <div className="acoes">
        {prox ? (
          <a className="botao botao-grande" href={`#/aula/${prox.id}`}>
            {prox.cartoes.some((c) => estados.has(c.id)) ? 'Continuar' : 'Próxima aula'}
            <span className="botao-detalhe">{prox.nome}</span>
          </a>
        ) : (
          <a className="botao" href="#/revisoes">Todas as aulas estudadas: revisar</a>
        )}
      </div>

      {m.id === 'politica' && (
        <section aria-labelledby="t-governo">
          <h2 id="t-governo" className="titulo-secao">Como o Brasil é governado</h2>
          <nav className="portas-direitos" aria-labelledby="t-governo">
            {PAGINAS_POLITICA.map((x) => (
              <a key={x.rota} href={x.rota} className="painel painel-faixa">
                <strong>{x.titulo}</strong>
                <span>{x.resumo}</span>
              </a>
            ))}
          </nav>
        </section>
      )}

      <EscadaArea area={m.id} nome={m.nome} />

      <section aria-labelledby="t-trilha">
        <h2 id="t-trilha" className="titulo-secao">Trilha · {lista.length} aulas</h2>
        <p className="nota-lateral">Em ordem histórica. Cada aula: a pergunta, a vida, as ideias, um argumento, as críticas e cartões para lembrar.</p>
        <ol className="trilha-materia">{lista.map((a, i) => <LinhaAula key={a.id} a={a} n={i + 1} atual={a.id === prox?.id} lado={[0, 1, 2, 1, 0, -1, -2, -1][i % 8]} />)}</ol>
      </section>

      <section className="painel" aria-labelledby="t-mais">
        <h2 id="t-mais" className="titulo-secao">Para ir além</h2>
        <ul className="lista">
          <li><a href={`#/biblioteca/${m.id}`}>Livros de {m.nome}, do mais fácil ao mais difícil</a>, e as fichas dos pensadores</li>
          {nMarcos > 0 && <li><a href={`#/marcos/${m.id}`}>{nMarcos} momentos que marcaram {m.nome}</a></li>}
          {m.id === 'politica' && <li><a href="#/direitos">Direitos e leis</a>: o que você não pode fazer e o que pode exigir</li>}
          {temasBrasil.filter((t) => t.area === m.id).map((t) => (
            <li key={t.id}><a href={`#/brasil/${t.id}`}>Brasil hoje: {t.titulo}</a>, com números, causas e soluções em disputa</li>
          ))}
          {m.id === 'psicologia' && (
            <>
              <li><a href="#/relacoes/aprender">Psicologia das relações</a>: personalidade, apego, o que aproxima e afasta</li>
              <li><a href="#/relacoes/eu">Me conhecer</a>: questionários de personalidade e apego</li>
            </>
          )}
          {m.id === 'filosofia' && <li><a href="#/materia/rascunho">Filosofia do Rascunho</a>: a sua filosofia em diálogo com a tradição</li>}
          <li><a href="#/coruja">Perguntar à Coruja</a> sobre qualquer aula</li>
        </ul>
      </section>

      {(temas.length > 0 || outros.length > 0) && (
        <section className="painel" aria-labelledby="t-enem">
          <h2 id="t-enem" className="titulo-secao">No ENEM</h2>
          <ul className="lista">
            {[...temas, ...outros].slice(0, 8).map((t) => (
              <li key={t.id}>
                <a href={`#/enem/tema/${t.id}`}>{t.titulo}</a>{' '}
                <span className="nota-lateral">({DISCIPLINAS_ENEM.find((d) => d.id === t.disciplina)?.nome})</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** O botão da matemática de hoje, a mesma que aparece na sessão do Início. */
function MatematicaHoje() {
  const d = useMatematicaDoDia();
  return (
    <section className="painel painel-faixa" aria-labelledby="t-mat-hoje">
      <span className="sobretitulo">Matemática todo dia</span>
      <h2 id="t-mat-hoje" className="titulo-secao">{d.habilidade?.nome ?? 'Questões do ENEM'}</h2>
      <p>{d.feito ? 'Feito hoje. Amanhã vem o próximo passo.' : `${ROTULO_MATEMATICA[d.tipo]}.`}</p>
      <div className="acoes">
        <a className={d.feito ? 'botao-secundario' : 'botao'} href={d.href}>{d.feito ? 'Treinar mais' : d.tipo === 'aula' ? 'Começar a aula' : 'Treinar'}</a>
        <a className="botao-secundario" href="#/enem/area/matematica">Matemática no ENEM</a>
      </div>
    </section>
  );
}

function MateriaCap({ m }: { m: Materia }) {
  const areas = AREAS_CAP.filter((a) => m.indicesCap!.includes(a.indice));
  return (
    <>
      {m.id === 'matematica' && <MatematicaHoje />}
      {m.id !== 'estudo' && <p className="acoes"><a className="botao" href="#/capacidades/hoje">Fazer o treino do dia (5 min)</a></p>}
      <div className="grade-capacidades">{areas.map((a) => <PainelArea key={a.id} area={a} />)}</div>
      {m.id === 'portugues' && (
        <section className="painel">
          <h2 className="titulo-secao">Escrever</h2>
          <p><a href="#/enem/redacao">Treino de redação do ENEM</a>, com correção nas cinco competências.</p>
        </section>
      )}
    </>
  );
}

function MateriaRascunho() {
  const { estados, exerciciosFeitos } = useEstado();
  const atual = moduloAtual(estados, exerciciosFeitos);
  return (
    <>
      <div className="acoes">
        <a className="botao botao-grande" href={`#/estudar/${atual.id}`}>
          Lição do módulo {atual.numero}
          <span className="botao-detalhe">{atual.titulo}</span>
        </a>
      </div>
      <section className="painel">
        <ul className="lista">
          <li><a href="#/templo">O Templo</a>: os 13 módulos e os cinco níveis de cada um</li>
          <li><a href="#/rascunho">Área do Rascunho</a>: versões, textos, conceitos, críticas e conexões</li>
          <li><a href={`#/modulo/${atual.id}#exercicios`}>Exercícios de escrita do módulo {atual.numero}</a></li>
        </ul>
      </section>
    </>
  );
}

/** #/materia/<id>: a página de uma matéria. */
export function MateriaTela({ id }: { id?: string }) {
  const atv = useAtividade();
  const m = id ? materiaPorId.get(id) : undefined;
  if (!m) return <NaoEncontrado />;
  const agora = new Date();
  const d = diasSem(atv.get(m.id), agora);
  return (
    <div className="pagina">
      <a href="#/materias" className="voltar">‹ Matérias</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Matéria</span>
        <h1>{m.nome}</h1>
        <p className="subtitulo">{m.resumo}</p>
        <p className="nota-lateral linha-semana">
          <Semana datas={atv.get(m.id)} /> {diasNaSemana(atv.get(m.id), agora)} de 7 dias nesta semana · {quando(d)}
        </p>
      </header>
      {m.tipo === 'aulas' && <MateriaAulas m={m} />}
      {m.tipo === 'capacidade' && <MateriaCap m={m} />}
      {m.tipo === 'rascunho' && <MateriaRascunho />}
    </div>
  );
}
