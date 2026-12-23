import { NIVEIS } from '../conteudo';
import { Templo } from '../componentes/Templo';
import { SemanaDias, useNivelSubiu } from '../componentes/Celebrar';
import { HojeRelacoes } from './Relacoes';
import { frasePlano } from '../dados/calendario';
import { useEstado } from '../dados/estado';
import {
  diasPorSemana, filaRevisoes, State, inicioDoDia, moduloAtual, nivelAtual, situacaoModulo,
} from '../dados/srs';
import { AvisoCopia } from '../componentes/AvisoCopia';
import { ideiasGuardadas } from '../dados/conferir';
import { AntesDeDormir } from '../componentes/Pausas';
import { useMatematicaDoDia, useTreinosDoDia } from './Capacidades';
import { ROTULO_MATEMATICA } from '../dados/matematicaDoDia';
import { treinouHoje } from '../dados/capacidades';
import { MATERIAS, aulaFeitaHoje, diasSem, materiaDaEscrita, materiaDoDia, proximaAula } from '../dados/materias';
import { inglesDoDia } from '../dados/linguas';
import { dividirSessao } from '../dados/sessaoDeHoje';
import { useFezMatematicaEnemHoje } from './Enem';
import { degrauAtual } from '../dados/escada';
import { AvisoEsquecidas, CartaoMateria, useAtividade, useAtividadeLicoes } from './Materias';
import { useEscadaDaArea } from './Biblioteca';

export function Inicio() {
  const { estados, revisoes, escritas, exerciciosFeitos, ajustes } = useEstado();
  const agora = new Date();
  const hoje = inicioDoDia(agora).getTime();
  const vencidas = filaRevisoes(estados, agora).length;
  const atual = moduloAtual(estados, exerciciosFeitos);
  const sit = situacaoModulo(atual, estados, exerciciosFeitos.get(atual.id) ?? 0);
  const nivel = nivelAtual(sit);
  const comecando = estados.size === 0 && escritas.length === 0;
  const rotina = ajustes.rotina;
  const minutos = rotina?.minutos ?? 35;

  // Sessão de hoje: revisões, matemática e inglês (todo dia), a aula da matéria do dia (em rodízio), a escrita e o treino curto.
  const revisouHoje = revisoes.some((r) => r.em.getTime() >= hoje && r.estadoAntes !== State.New);
  const tempos = dividirSessao(minutos, vencidas);
  const matematica = useMatematicaDoDia(useFezMatematicaEnemHoje());
  const ingles = inglesDoDia(estados, escritas, agora);
  const atv = useAtividade();
  const licoes = useAtividadeLicoes();
  const doDia = materiaDoDia(licoes, agora);
  // Terminou uma aula hoje? Então é ela que aparece como feita, e não a próxima da fila.
  const feitaHoje = doDia.tipo === 'aulas' ? aulaFeitaHoje(doDia.id, estados, agora) : undefined;
  const aula = doDia.tipo === 'aulas' ? feitaHoje ?? proximaAula(doDia.id, estados) : undefined;
  const estudouDoDiaHoje = aula ? !!feitaHoje : diasSem(licoes.get(doDia.id), agora) === 0;
  const escadaDoDia = useEscadaDaArea(doDia.tipo === 'aulas' ? doDia.id : 'psicologia');
  const escreveuHoje = escritas.some((e) => e.em.getTime() >= hoje && materiaDaEscrita(e) === doDia.id && e.tipo !== 'abertura' && e.tipo !== 'questionario');
  const licao =
    doDia.tipo === 'rascunho'
      ? { href: `#/estudar/${atual.id}`, titulo: `Rascunho: ${atual.titulo}`, detalhe: `Módulo ${atual.numero} · pergunta, texto e cartões novos` }
      : aula
        ? { href: `#/aula/${aula.id}`, titulo: `${doDia.nome}: ${aula.nome}`, detalhe: 'A aula de hoje · pergunta, ideias, críticas e cartões' }
        : { href: `#/materia/${doDia.id}`, titulo: `${doDia.nome}: subir a escada`, detalhe: 'Todas as aulas estudadas · o próximo degrau' };
  const passos = [
    {
      feito: vencidas === 0 && revisouHoje,
      href: '#/revisoes',
      titulo: 'Revisões',
      detalhe: vencidas ? `${vencidas} ${vencidas === 1 ? 'cartão vencido' : 'cartões vencidos'}, de todas as matérias` : 'Nada vencido agora',
      tempo: vencidas ? `${tempos.revisoes} min` : '',
    },
    {
      feito: matematica.feito,
      href: matematica.href,
      titulo: `Matemática${matematica.habilidade ? `: ${matematica.habilidade.nome}` : ' do ENEM'}`,
      detalhe: ROTULO_MATEMATICA[matematica.tipo],
      tempo: `${tempos.matematica} min`,
    },
    { feito: ingles.feito, href: ingles.href, titulo: ingles.titulo, detalhe: ingles.detalhe, tempo: `${tempos.ingles} min` },
    { feito: estudouDoDiaHoje, ...licao, tempo: `${tempos.licao} min` },
    {
      feito: escreveuHoje,
      href: doDia.tipo === 'rascunho' ? `#/modulo/${atual.id}#exercicios` : aula ? `#/aula/${aula.id}` : `#/materia/${doDia.id}`,
      titulo: 'Escrita',
      detalhe: doDia.tipo === 'rascunho' ? 'Um exercício do módulo, mesmo que só um parágrafo' : 'Feche a aula respondendo de novo à pergunta, com suas palavras',
      tempo: `${tempos.escrita} min`,
    },
  ];

  const paraReler = ideiasGuardadas(escritas, agora).filter((x) => x.diasParaReler === 0).length;
  const treinos = useTreinosDoDia();
  passos.push({
    feito: treinouHoje(treinos, agora),
    href: '#/capacidades/hoje',
    titulo: 'Treino do dia',
    detalhe: 'Matemática e português, 8 questões curtas',
    tempo: `${tempos.treino} min`,
  });

  const datasEstudo = [...revisoes.map((r) => r.em), ...escritas.map((e) => e.em)];
  const meta = rotina?.dias.length ?? 5;
  const esta = diasPorSemana(datasEstudo, agora).at(-1)!;
  const hora = agora.getHours();
  const saudacao = hora < 5 ? 'Boa noite' : hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  // "Começar" leva ao primeiro passo que falta; com tudo feito, leva às revisões extras.
  const proximo = passos.find((s) => !s.feito && !(s.href === '#/revisoes' && vencidas === 0));
  const feitos = passos.filter((s) => s.feito).length;
  const nivelTemplo = doDia.tipo === 'aulas' ? degrauAtual(escadaDoDia) : nivel;
  const subiu = useNivelSubiu(doDia.tipo === 'aulas' ? doDia.id : `modulo-${atual.id}`, nivelTemplo);

  return (
    <div className="pagina pagina-inicio">
      <section className="cena" aria-labelledby="saudacao">
        <a className={`cena-templo${subiu ? ' templo-subindo' : ''}`} href={`#/materia/${doDia.id}`} aria-label={`${doDia.nome}: ver a matéria de hoje`}>
          <span className="sol" aria-hidden="true" />
          <Templo situacao={doDia.tipo === 'aulas' ? escadaDoDia : sit} rotulo={`Templo de ${doDia.nome}`} />
          <svg className="lama" viewBox="0 0 320 30" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 12C30 4 60 18 100 10S170 2 210 12S280 20 320 8V30H0Z" />
          </svg>
        </a>
        <div className="cena-texto">
          <h1 id="saudacao">
            {comecando ? <>Bem-vindo ao <em>Centro de Estudos</em></> : <>{saudacao}. <em>Hoje é dia de {doDia.nome}.</em></>}
          </h1>
          <p className="cena-legenda">
            {doDia.tipo === 'aulas'
              ? (degrauAtual(escadaDoDia) > 0 ? `${doDia.nome}: degrau ${degrauAtual(escadaDoDia)} de 5` : `${doDia.nome}: começando a escada`)
              : `Módulo ${atual.numero} · ${nivel > 0 ? `erguido até ${NIVEIS[nivel - 1].nome}` : 'nenhum nível erguido ainda'}`}
            {subiu && <strong className="subiu"> · subiu um nível!</strong>}
          </p>
          <SemanaDias datas={datasEstudo} agora={agora} />
          <p className="cena-legenda"><strong>{esta.dias} de {meta}</strong> dias de estudo esta semana</p>
        </div>
      </section>

      <section className="painel sessao" aria-labelledby="sessao">
        <div className="sessao-cabeca">
          <h2 id="sessao" className="titulo-secao">Sessão de hoje</h2>
          <span className="nota-lateral">
            {feitos === passos.length ? 'Tudo feito hoje' : `${feitos} de ${passos.length} feitos · cerca de ${minutos} min`}
          </span>
        </div>
        <a className="botao botao-grande" href={proximo?.href ?? '#/revisoes'}>
          {proximo ? (feitos === 0 ? 'Começar' : 'Continuar') : 'Revisar mais um pouco'}
          {proximo && <span className="botao-detalhe">{proximo.titulo}</span>}
        </a>
        <ol className="sessao-hoje">
          {passos.map((s, i) => (
            <li key={s.titulo} className={s.feito ? 'feito' : ''}>
              <span className="num" aria-hidden="true">{s.feito ? '✓' : i + 1}</span>
              <a href={s.href}>
                {s.titulo}
                {s.feito && <span className="escondido"> (feito)</span>}
                <span className="detalhe">{s.detalhe}</span>
              </a>
              <span className="tempo">{s.tempo}</span>
            </li>
          ))}
        </ol>
        <p className="nota-lateral">
          {rotina ? <>{frasePlano(rotina)} · <a href="#/ajustes">mudar o plano</a></> : <>Um horário fixo ajuda a começar. <a href="#/ajustes">Montar meu plano</a></>}
        </p>
      </section>

      {paraReler > 0 && (
        <p className="aviso">
          {paraReler === 1 ? 'Uma ideia sua está na hora de reler.' : `${paraReler} ideias suas estão na hora de reler.`} <a href="#/politica/conferir">Ver o que faria você mudar</a>
        </p>
      )}

      <AntesDeDormir vencidas={vencidas} />

      <section aria-labelledby="t-materias" className="inicio-materias">
        <div className="sessao-cabeca">
          <h2 id="t-materias" className="titulo-secao">Suas matérias</h2>
          <a className="nota-lateral" href="#/materias">ver todas</a>
        </div>
        <AvisoEsquecidas atv={atv} />
        <ul className="grade-materias">
          {MATERIAS.map((m) => <li key={m.id}><CartaoMateria m={m} atv={atv} hoje={m.id === doDia.id} /></li>)}
        </ul>
      </section>

      <HojeRelacoes />

      {!comecando && <AvisoCopia />}
    </div>
  );
}
