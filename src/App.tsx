import { ComTrava } from './telas/TravaRelacoes';
import { abrirRelacoes, useEscondidas } from './dados/esconder';
import { useSegurar } from './componentes/Segurar';
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LembretePausa } from './componentes/Pausas';
import { PonteClaude } from './componentes/PonteClaude';
import { Coruja, Meandro } from './componentes/Templo';
import { cartaoPorId } from './conteudo';
import { soNaMemoria } from './dados/db';
import { registrarFrasesMinhas } from './dados/linguas';
import { useEstado } from './dados/estado';
import { filaRevisoes, moduloAtual } from './dados/srs';
import { useRota } from './rota';
import { Ajustes } from './telas/Ajustes';
import { Aulas, AulaTela } from './telas/Aula';
import { Marcos, PaisTela } from './telas/Mundo';

const AulaGuiada = lazy(() => import('./telas/AulaGuiada').then((m) => ({ default: m.AulaGuiada })));
const CorujaTela = lazy(() => import('./telas/CorujaTela').then((m) => ({ default: m.CorujaTela })));
const Assistente = lazy(() => import('./telas/Assistente').then((m) => ({ default: m.Assistente })));
const Responder = lazy(() => import('./telas/Responder').then((m) => ({ default: m.Responder })));
const Rascunho = lazy(() => import('./telas/Rascunho').then((m) => ({ default: m.Rascunho })));
const Linguas = lazy(() => import('./telas/Linguas').then((m) => ({ default: m.Linguas })));
const AulaMatematicaTela = lazy(() => import('./telas/AulaMatematica').then((m) => ({ default: m.AulaMatematicaTela })));
const BrasilHoje = lazy(() => import('./telas/BrasilHoje').then((m) => ({ default: m.BrasilHoje })));
const Defesa = lazy(() => import('./telas/RelacoesDefesa').then((m) => ({ default: m.Defesa })));
const Direitos = lazy(() => import('./telas/Direitos').then((m) => ({ default: m.Direitos })));
const Politica = lazy(() => import('./telas/Politica').then((m) => ({ default: m.Politica })));
const MapaMundo = lazy(() => import('./telas/MapaMundo').then((m) => ({ default: m.MapaMundo })));
import { AreaBiblioteca, Biblioteca, LivroTela } from './telas/Biblioteca';
import { MateriaTela, MateriasTela } from './telas/Materias';
import { Inicio } from './telas/Inicio';
import { Licao } from './telas/Licao';
import { Metodo } from './telas/Metodo';
import { Modulo, NaoEncontrado } from './telas/Modulo';
import { PessoaTela, Relacoes } from './telas/Relacoes';
import { AulaPsicologia, TrilhaPsicologia } from './telas/RelacoesPsicologia';
import { MeConhecer } from './telas/MeConhecer';
import { LicaoRelacao, TrilhaRelacoes } from './telas/RelacoesTrilha';
import { EnsaioConversa } from './telas/RelacoesEnsaio';
import { CirculosProximidade } from './telas/RelacoesAproximar';
import { Capacidades, HabilidadeTela, TesteCapacidade, TreinoDoDia } from './telas/Capacidades';
import { Personagens, PersonagemTela } from './telas/Personagens';
import { AreaEnemTela, CadernoErros, Enem, Simulado, TemaEnemTela } from './telas/Enem';
import { Revisoes } from './telas/Revisoes';
import { Fontes } from './telas/Fontes';
import { RedacaoInicio, RedacaoTela } from './telas/Redacao';

const ICONES: Record<string, ReactNode> = {
  inicio: <path d="M3 10 12 4l9 6M5 10v9h14v-9M9 19v-5h6v5" />,
  materias: <path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" />,
  revisoes: <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" />,
  mundo: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 9h17M3.5 15h17M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9s1-6.4 3.5-9z" />,
  linguas: <path d="M4 5h16v11H10l-5 4v-4H4zM9 13l3-6 3 6M10 11h4" />,
  brasil: <path d="M12 4 22 12 12 20 2 12zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" />,
  direitos: <path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />,
  enem: <path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h4M15.5 15.5l1.5 1.5 3-3" />,
  relacoes: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 11a3 3 0 1 0 0-6M17.5 14a5.5 5.5 0 0 1 4 6" />,
  rascunho: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4M4 20l3-1" />,
  biblioteca: <path d="M4 4h4v16H4zM10 4h4v16h-4zM16.5 5.2l3.8-1 3.2 15.4-3.8 1z" />,
  coruja: <path d="M5 5l3 3h8l3-3v9a7 7 0 0 1-14 0zM9.5 12.5h.01M14.5 12.5h.01M11 16l1 1.5 1-1.5" />,
  ajustes: <path d="M4 7h10M18 7h2M4 17h4M12 17h8M14 5v4M8 15v4" />,
  mais: <path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z" />,
};

function Icone({ nome }: { nome: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONES[nome]}
    </svg>
  );
}

export function App() {
  const { pronto, estados, exerciciosFeitos, escritas } = useEstado();
  const escondidas = useEscondidas();
  const segurarParaAbrir = useSegurar(abrirRelacoes);
  const partes = useRota();
  // As frases que você guardou em Línguas viram cartões: entram no mapa antes de qualquer tela abrir.
  useMemo(() => registrarFrasesMinhas(escritas, cartaoPorId), [escritas]);

  if (!pronto) {
    return (
      <div className="carregando" role="status">
        Abrindo o Centro de Estudos…
      </div>
    );
  }

  const atual = moduloAtual(estados, exerciciosFeitos);
  const vencidas = filaRevisoes(estados, new Date()).length;
  const [secao, arg] = partes;

  let tela: ReactNode;
  let ativa = secao ?? 'inicio';
  switch (secao) {
    case undefined:
      tela = <Inicio />;
      ativa = 'inicio';
      break;
    case 'templo':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Abrindo o Templo…</div>}>
          <Rascunho partes={['rascunho', 'templo']} />
        </Suspense>
      );
      ativa = 'rascunho';
      break;
    case 'modulo':
      tela = <Modulo id={arg} key={arg} />;
      ativa = 'rascunho';
      break;
    case 'estudar':
      tela = <Licao id={arg ?? atual.id} key={arg ?? atual.id} />;
      ativa = 'materias';
      break;
    case 'materias':
      tela = <MateriasTela />;
      break;
    case 'materia':
      // A matéria Filosofia do Rascunho mora na área dela, em vez de ter uma segunda página.
      if (arg === 'rascunho') {
        tela = (
          <Suspense fallback={<div className="carregando" role="status">Abrindo a Filosofia do Rascunho…</div>}>
            <Rascunho partes={['rascunho']} />
          </Suspense>
        );
        ativa = 'rascunho';
        break;
      }
      tela = <MateriaTela id={arg} key={arg} />;
      ativa = 'materias';
      break;
    case 'revisoes':
      tela = <Revisoes />;
      break;
    case 'biblioteca':
      tela = arg ? <AreaBiblioteca id={arg} key={arg} /> : <Biblioteca />;
      break;
    case 'livro':
      tela = <LivroTela id={arg} key={arg} />;
      ativa = 'biblioteca';
      break;
    case 'aulas':
      tela = <Aulas area={arg} key={arg ?? 'todas'} />;
      ativa = 'materias';
      break;
    case 'aula':
      tela = <AulaTela id={arg} key={arg} />;
      ativa = 'materias';
      break;
    case 'guiada':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Chamando a Coruja…</div>}>
          <AulaGuiada id={arg} key={arg} />
        </Suspense>
      );
      ativa = 'materias';
      break;
    case 'mundo':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Abrindo o mapa…</div>}>
          <MapaMundo />
        </Suspense>
      );
      break;
    case 'brasil':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Abrindo Brasil hoje…</div>}>
          <BrasilHoje id={arg} />
        </Suspense>
      );
      break;
    case 'politica':
      tela = arg ? (
        <Suspense fallback={<div className="carregando" role="status">Abrindo Política…</div>}>
          <Politica id={arg} item={partes[2]} />
        </Suspense>
      ) : (
        <MateriaTela id="politica" />
      );
      ativa = 'materias';
      break;
    case 'direitos':
      // Estas páginas moravam aqui; os endereços antigos continuam abrindo.
      if (arg === 'poderes' || arg === 'leis') ativa = 'materias';
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Abrindo Direitos…</div>}>
          {ativa === 'materias' ? <Politica id={arg} item={partes[2]} /> : <Direitos id={arg} item={partes[2]} />}
        </Suspense>
      );
      break;
    case 'pais':
      tela = <PaisTela id={arg} key={arg} />;
      ativa = 'mundo';
      break;
    case 'enem': {
      const terceiro = partes[2];
      if (!arg) tela = <Enem />;
      else if (arg === 'tema') tela = <TemaEnemTela id={terceiro} key={terceiro} />;
      else if (arg === 'area') tela = <AreaEnemTela id={terceiro} key={terceiro} />;
      else if (arg === 'simulado' && terceiro === 'area') tela = <Simulado area={partes[3]} key={`area-${partes[3]}`} />;
      else if (arg === 'simulado') tela = <Simulado tema={terceiro} key={terceiro ?? 'geral'} />;
      else if (arg === 'refazer') tela = <Simulado deErros key="erros" />;
      else if (arg === 'erros') tela = <CadernoErros />;
      else if (arg === 'redacao') tela = terceiro ? <RedacaoTela id={terceiro} key={terceiro} /> : <RedacaoInicio />;
      else tela = <NaoEncontrado />;
      break;
    }
    case 'linguas':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Abrindo Línguas…</div>}>
          <Linguas partes={partes} />
        </Suspense>
      );
      break;
    case 'personagens':
      tela = <Personagens />;
      ativa = 'mundo';
      break;
    case 'personagem':
      tela = <PersonagemTela id={arg} key={arg} />;
      ativa = 'mundo';
      break;
    case 'marcos':
      // #/marcos/m/<id> abre a lista já no momento pedido.
      tela = arg === 'm' ? <Marcos momento={partes[2]} key={`m-${partes[2]}`} /> : <Marcos area={arg} key={arg ?? 'todas'} />;
      ativa = 'mundo';
      break;
    case 'capacidades':
      tela = !arg ? <Capacidades />
        : arg === 'hoje' ? <TreinoDoDia key="hoje" />
        : partes[3] === 'aula' ? (
          <Suspense fallback={<div className="carregando" role="status">Abrindo a aula…</div>}>
            <AulaMatematicaTela area={arg} habilidade={partes[2]} key={`${arg}-${partes[2]}-aula`} />
          </Suspense>
        )
        : partes[2] === 'teste' ? <TesteCapacidade area={arg} key={`${arg}-teste`} />
          : <HabilidadeTela area={arg} habilidade={partes[2]} key={`${arg}-${partes[2]}`} />;
      ativa = 'materias';
      break;
    case 'relacoes':
      tela =
        arg === 'aprender' ? (partes[2] ? <AulaPsicologia id={partes[2]} key={partes[2]} /> : <TrilhaPsicologia />)
          : arg === 'defesa' ? (
            <Suspense fallback={<div className="carregando" role="status">Abrindo…</div>}>
              <Defesa />
            </Suspense>
          )
          : arg === 'eu' ? <MeConhecer />
            : arg === 'trilha' ? <TrilhaRelacoes />
              : arg === 'licao' ? <LicaoRelacao id={partes[2]} key={partes[2]} />
              : arg === 'ensaio' ? <EnsaioConversa />
              : arg === 'circulos' ? <CirculosProximidade />
                : <ComTrava><Relacoes /></ComTrava>;
      if (arg === 'circulos') tela = <ComTrava>{tela}</ComTrava>;
      break;
    case 'pessoa':
      tela = <ComTrava><PessoaTela id={arg} key={arg} /></ComTrava>;
      ativa = 'relacoes';
      break;
    case 'coruja':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Chamando a Coruja…</div>}>
          <CorujaTela tipo={arg} id={partes[2]} modoInicial={partes[3]} key={partes.join('/')} />
        </Suspense>
      );
      break;
    case 'assistente':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Chamando a Coruja…</div>}>
          <Assistente />
        </Suspense>
      );
      ativa = 'coruja';
      break;
    case 'responder':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Chamando a Coruja…</div>}>
          <Responder pessoaId={arg} key={arg ?? 'nova'} />
        </Suspense>
      );
      ativa = 'coruja';
      break;
    case 'fontes':
      tela = <Fontes />;
      ativa = 'mundo';
      break;
    case 'rascunho':
      tela = (
        <Suspense fallback={<div className="carregando" role="status">Abrindo a Filosofia do Rascunho…</div>}>
          <Rascunho partes={partes} />
        </Suspense>
      );
      break;
    case 'metodo':
      tela = <Metodo />;
      ativa = 'ajustes';
      break;
    case 'ajustes':
      tela = <Ajustes parte={arg} />;
      break;
    default:
      tela = <NaoEncontrado />;
  }

  // Principais: sempre à vista. Os outros ficam em "Mais", em três grupos (gaveta no celular, lista no computador).
  // Templo, Método, Capacidades e as partes da Coruja não têm item próprio: abrem de dentro da área a que pertencem.
  const itens: ItemMenu[] = [
    { id: 'inicio', rotulo: 'Início', href: '#/', principal: true },
    { id: 'materias', rotulo: 'Matérias', href: '#/materias', principal: true },
    { id: 'revisoes', rotulo: 'Revisões', href: '#/revisoes', contador: vencidas, principal: true },
    { id: 'enem', rotulo: 'ENEM', href: '#/enem', principal: true },
    { id: 'linguas', rotulo: 'Línguas', href: '#/linguas', grupo: 'Estudar' },
    { id: 'biblioteca', rotulo: 'Biblioteca', href: '#/biblioteca', grupo: 'Estudar', computador: true },
    { id: 'mundo', rotulo: 'Mundo', href: '#/mundo', grupo: 'Estudar' },
    { id: 'brasil', rotulo: 'Brasil hoje', href: '#/brasil', grupo: 'Vida real' },
    { id: 'direitos', rotulo: 'Direitos e leis', href: '#/direitos', grupo: 'Vida real' },
    ...(escondidas ? [] : [{ id: 'relacoes', rotulo: 'Relações', href: '#/relacoes', grupo: 'Vida real' as const, computador: true }]),
    { id: 'rascunho', rotulo: 'Filosofia do Rascunho', href: '#/rascunho', grupo: 'Seu espaço' },
    { id: 'coruja', rotulo: 'Coruja', href: '#/assistente', grupo: 'Seu espaço' },
    { id: 'ajustes', rotulo: 'Ajustes', href: '#/ajustes', grupo: 'Seu espaço' },
  ];

  return (
    <>
      <a href="#conteudo" className="pular" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo')?.focus(); }}>
        Pular para o conteúdo
      </a>
      <header className="topo">
        <div className="topo-linha">
          {/* não é um <a>: no Android, segurar um link abre o menu de link e atrapalha o "segurar para abrir" */}
          <span
            role="link"
            tabIndex={0}
            className="marca"
            {...segurarParaAbrir}
            onClick={(e) => { segurarParaAbrir.onClick(e); if (!e.defaultPrevented) location.hash = '#/'; }}
            onKeyDown={(e) => { if (e.key === 'Enter') location.hash = '#/'; }}
          >
            <Coruja />
            <span>
              Centro de Estudos <span className="marca-destaque">do Rascunho</span>
            </span>
          </span>
          <nav aria-label="Menu principal" className="menu-topo">
            {itens
              .filter((i) => i.principal || i.computador)
              .map((i) => (
                <a key={i.id} href={i.href} aria-current={ativa === i.id ? 'page' : undefined}>
                  {i.rotulo}
                  {!!i.contador && <span className="contador" aria-label={`, ${i.contador} vencidas`}>{i.contador}</span>}
                </a>
              ))}
            <MenuMais itens={itens.filter((i) => !i.principal && !i.computador)} ativa={ativa} lugar="topo" />
          </nav>
          <a href="#/assistente" className="coruja-topo" aria-label="Abrir a Coruja" aria-current={ativa === 'coruja' ? 'page' : undefined}>
            <Coruja tamanho={26} />
          </a>
        </div>
        <Meandro />
      </header>
      <main id="conteudo" tabIndex={-1}>
        {soNaMemoria && (
          <p className="aviso faixa-aviso" role="status">
            Modo prévia: este navegador não deixou guardar dados, então o que você fizer some ao fechar a página.
          </p>
        )}
        {tela}
      </main>
      <nav aria-label="Menu" className="menu-baixo">
        {itens
          .filter((i) => i.principal)
          .map((i) => (
            <a key={i.id} href={i.href} aria-current={ativa === i.id ? 'page' : undefined}>
              <span className="icone-menu">
                <Icone nome={i.id} />
                {!!i.contador && <span className="contador" aria-label={`, ${i.contador} vencidas`}>{i.contador}</span>}
              </span>
              {i.rotulo}
            </a>
          ))}
        <MenuMais itens={itens.filter((i) => !i.principal)} ativa={ativa} lugar="baixo" />
      </nav>
      <LembretePausa />
      <PonteClaude />
    </>
  );
}

const GRUPOS = ['Estudar', 'Vida real', 'Seu espaço'] as const;
type ItemMenu = { id: string; rotulo: string; href: string; grupo?: (typeof GRUPOS)[number]; contador?: number; principal?: boolean; computador?: boolean };

/** Botão "Mais": abre a gaveta (celular) ou a lista (computador) com as outras áreas. */
function MenuMais({ itens, ativa, lugar }: { itens: ItemMenu[]; ativa: string; lugar: 'topo' | 'baixo' }) {
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const dentro = itens.some((i) => i.id === ativa);

  useEffect(() => {
    const fechar = () => setAberto(false);
    window.addEventListener('hashchange', fechar);
    return () => window.removeEventListener('hashchange', fechar);
  }, []);
  useEffect(() => {
    if (aberto) painel.current?.querySelector('a')?.focus();
  }, [aberto]);

  const idPainel = `mais-${lugar}`;
  return (
    <div className={`mais mais-${lugar}`}>
      <button
        ref={botao}
        type="button"
        className="mais-botao"
        aria-expanded={aberto}
        aria-controls={idPainel}
        aria-current={dentro ? 'page' : undefined}
        onClick={() => setAberto((a) => !a)}
      >
        {lugar === 'baixo' && (
          <span className="icone-menu">
            <Icone nome="mais" />
          </span>
        )}
        Mais
      </button>
      {aberto && (
        <>
          {lugar === 'baixo' && <div className="mais-veu" aria-hidden="true" onClick={() => setAberto(false)} />}
          <div
            id={idPainel}
            ref={painel}
            className="mais-painel"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setAberto(false);
                botao.current?.focus();
              }
            }}
          >
            {GRUPOS.map((g) => (
              <section key={g} aria-labelledby={`${idPainel}-${g}`}>
                <h2 id={`${idPainel}-${g}`} className="sobretitulo">{g}</h2>
                <ul>
                  {itens.filter((i) => i.grupo === g).map((i) => (
                    <li key={i.id}>
                      <a href={i.href} aria-current={ativa === i.id ? 'page' : undefined}>
                        <Icone nome={i.id} />
                        {i.rotulo}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
