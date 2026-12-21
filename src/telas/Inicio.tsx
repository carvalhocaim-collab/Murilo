import { NIVEIS } from '../conteudo';
import { Templo } from '../componentes/Templo';
import { HojeRelacoes } from './Relacoes';
import { frasePlano } from '../dados/calendario';
import { useEstado } from '../dados/estado';
import {
  diasPorSemana, filaRevisoes, State, inicioDoDia, introduzidosHoje, moduloAtual, nivelAtual, situacaoModulo,
} from '../dados/srs';
import { AvisoCopia } from '../componentes/AvisoCopia';
import { useTreinosDoDia } from './Capacidades';
import { treinouHoje } from '../dados/capacidades';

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

  // Sessão de hoje: revisões primeiro, depois a trilha, depois a escrita.
  const revisouHoje = revisoes.some((r) => r.em.getTime() >= hoje && r.estadoAntes !== State.New);
  const novosHoje = introduzidosHoje(estados, agora);
  const escreveuHoje = escritas.some((e) => e.em.getTime() >= hoje && e.tipo === 'exercicio');
  const minRevisoes = Math.min(Math.round(minutos * 0.4), Math.max(vencidas ? 2 : 0, Math.ceil(vencidas * 0.75)));
  const minLicao = Math.round((minutos - minRevisoes) * 0.7);
  const minEscrita = minutos - minRevisoes - minLicao;
  const passos = [
    {
      feito: vencidas === 0 && revisouHoje,
      href: '#/revisoes',
      titulo: 'Revisões',
      detalhe: vencidas ? `${vencidas} ${vencidas === 1 ? 'cartão vencido' : 'cartões vencidos'}, sem consultar` : 'Nada vencido agora',
      tempo: vencidas ? `${minRevisoes} min` : '',
    },
    {
      feito: novosHoje > 0,
      href: `#/estudar/${atual.id}`,
      titulo: `Lição: ${atual.titulo}`,
      detalhe: `Módulo ${atual.numero} · pergunta, texto e cartões novos`,
      tempo: `${minLicao} min`,
    },
    {
      feito: escreveuHoje,
      href: `#/modulo/${atual.id}#exercicios`,
      titulo: 'Escrita',
      detalhe: 'Um exercício do módulo, mesmo que só um parágrafo',
      tempo: `${minEscrita} min`,
    },
  ];

  const treinos = useTreinosDoDia();
  passos.push({
    feito: treinouHoje(treinos, agora),
    href: '#/capacidades/hoje',
    titulo: 'Treino do dia',
    detalhe: 'Matemática e português, 8 questões curtas',
    tempo: '5 min',
  });

  const datasEstudo = [...revisoes.map((r) => r.em), ...escritas.map((e) => e.em)];
  const meta = rotina?.dias.length ?? 5;
  const esta = diasPorSemana(datasEstudo, agora).at(-1)!;
  const hora = agora.getHours();
  const saudacao = hora < 5 ? 'Boa noite' : hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  // "Começar" leva ao primeiro passo que falta; com tudo feito, leva às revisões extras.
  const proximo = passos.find((s) => !s.feito && !(s.href === '#/revisoes' && vencidas === 0));
  const feitos = passos.filter((s) => s.feito).length;

  return (
    <div className="pagina pagina-inicio">
      <section className="cena" aria-labelledby="saudacao">
        <a className="cena-templo" href="#/templo" aria-label={`Templo do módulo ${atual.numero}: ver o templo inteiro`}>
          <span className="sol" aria-hidden="true" />
          <Templo situacao={sit} rotulo={`Templo do módulo ${atual.numero}`} />
          <svg className="lama" viewBox="0 0 320 30" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 12C30 4 60 18 100 10S170 2 210 12S280 20 320 8V30H0Z" />
          </svg>
        </a>
        <div className="cena-texto">
          <h1 id="saudacao">
            {comecando ? <>Bem-vindo ao <em>Centro de Estudos</em></> : <>{saudacao}. <em>Vamos erguer o templo.</em></>}
          </h1>
          <p className="cena-legenda">
            Módulo {atual.numero} · {nivel > 0 ? `erguido até ${NIVEIS[nivel - 1].nome}` : 'nenhum nível erguido ainda'}
            {' · '}
            <strong>{esta.dias} de {meta}</strong> dias de estudo esta semana
          </p>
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

      <HojeRelacoes />

      {!comecando && <AvisoCopia />}
    </div>
  );
}
