import { cartoes, ehCartaoDaTrilha, NIVEIS } from '../conteudo';
import { PlanoRotina } from '../componentes/PlanoRotina';
import { Templo } from '../componentes/Templo';
import { areaPorId } from '../conteudo/biblioteca';
import { aulaSugerida } from './Aula';
import { HojeRelacoes } from './Relacoes';
import { frasePlano } from '../dados/calendario';
import { useEstado } from '../dados/estado';
import {
  diasPorSemana, filaRevisoes, State, firme, inicioDoDia, introduzidosHoje, moduloAtual, nivelAtual, placar, situacaoModulo,
} from '../dados/srs';
import { pct } from '../formatos';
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
  const p = placar(revisoes, agora);
  const firmes = [...estados.values()].filter((e) => ehCartaoDaTrilha(e.id) && firme(e)).length;
  const estudadosTrilha = [...estados.keys()].filter(ehCartaoDaTrilha).length;
  const sugestao = aulaSugerida((id) => estados.has(id));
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
  const semanas = diasPorSemana(datasEstudo, agora);
  const meta = rotina?.dias.length ?? 5;

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">{agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <h1>{comecando ? 'Bem-vindo ao Centro de Estudos' : 'Seu estudo de hoje'}</h1>
      </header>
      {!comecando && <AvisoCopia />}

      <div className="grade-inicio">
        <section className="painel painel-escuro modulo-atual" aria-labelledby="sessao">
          <div>
            <span className="sobretitulo" id="sessao">
              Sessão de hoje · cerca de {minutos} minutos
            </span>
            <ol className="sessao-hoje">
              {passos.map((s, i) => (
                <li key={s.titulo} className={s.feito ? 'feito' : ''}>
                  <span className="num" aria-hidden="true">
                    {s.feito ? '✓' : i + 1}
                  </span>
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
              Módulo {atual.numero} · {nivel > 0 ? `erguido até ${NIVEIS[nivel - 1].nome}` : 'nenhum nível erguido ainda'} ·{' '}
              <a href="#/templo" className="link-claro">ver o templo inteiro</a>
            </p>
          </div>
          <Templo situacao={sit} rotulo={`Templo do módulo ${atual.numero}`} />
        </section>

        {rotina ? (
          <section className="painel">
            <span className="sobretitulo">Seu plano</span>
            <p className="frase-plano">{frasePlano(rotina)}</p>
            <a href="#/ajustes">Lembretes e mudanças no plano</a>
          </section>
        ) : (
          <section className="painel painel-faixa inteira" aria-labelledby="plano">
            <span className="sobretitulo" id="plano">
              Monte seu plano de estudo
            </span>
            <PlanoRotina />
          </section>
        )}

        {sugestao && (
          <section className="painel painel-faixa">
            <span className="sobretitulo">
              {sugestao.continuar ? 'Continuar a aula' : 'Aula de um pensador'} · {areaPorId.get(sugestao.aula.area)?.nome}
            </span>
            <a className="titulo-modulo pequeno link-aula" href={`#/aula/${sugestao.aula.id}`}>
              {sugestao.aula.nome}
            </a>
            <span className="marco-pergunta">{sugestao.aula.pergunta}</span>
            <span className="nota-lateral">
              Para quando sobrar tempo depois da sessão, ou num dia de folga. <a href="#/aulas">Ver todas as aulas</a>
            </span>
          </section>
        )}

        <HojeRelacoes />

        <section className="painel" aria-labelledby="semanas">
          <span className="sobretitulo" id="semanas">
            Dias de estudo por semana
          </span>
          <div className="semanas">
            {semanas.map((s, i) => (
              <div key={s.inicio.getTime()} className={i === semanas.length - 1 ? 'semana atual' : 'semana'}>
                <div className="semana-barra" aria-hidden="true">
                  <span style={{ height: `${Math.min(100, (s.dias / meta) * 100)}%` }} />
                </div>
                <strong>
                  {s.dias} de {meta}
                </strong>
                {i === semanas.length - 1 ? 'esta semana' : `semana de ${s.inicio.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}`}
              </div>
            ))}
          </div>
          <p className="nota-lateral">Conta semanas, não sequências: faltar um dia não zera nada.</p>
        </section>

        <section className="painel">
          <span className="sobretitulo">Placar honesto · últimos 30 dias</span>
          {p.taxa === null ? (
            <p>Mostra quanto você lembra nas revisões feitas dias depois. Aparece depois das primeiras revisões.</p>
          ) : (
            <>
              <p className="numero-grande">{pct(p.taxa)}</p>
              <p>
                Você lembrou {p.lembrou} de {p.total} revisões. Mede o que ficou, não o tempo de estudo.
              </p>
            </>
          )}
          <p className="nota-lateral">
            {firmes} de {cartoes.length} cartões da trilha firmes · {estudadosTrilha} estudados
          </p>
        </section>

        <a className="painel painel-faixa destaque-aulas" href="#/rascunho">
          <span className="sobretitulo">Sua filosofia · versão 0.5</span>
          <strong className="titulo-modulo pequeno">Filosofia do Rascunho</strong>
          <span>As versões, os textos originais, as ideias que esperam sua decisão, as críticas de outros autores e as conexões com eles.</span>
        </a>

        <a className="painel painel-faixa destaque-aulas" href="#/capacidades">
          <span className="sobretitulo">Capacidades · matemática e português</span>
          <strong className="titulo-modulo pequeno">Mapa de capacidades</strong>
          <span>Descubra em que degrau você está em matemática básica e em ortografia, treine o próximo e acompanhe a sua evolução.</span>
        </a>

        <a className="painel painel-faixa destaque-aulas" href="#/enem">
          <span className="sobretitulo">ENEM · Ciências Humanas</span>
          <strong className="titulo-modulo pequeno">Treinar para a prova</strong>
          <span>Os temas que mais caem, ligados ao que você estuda aqui, e questões com cronômetro e caderno de erros.</span>
        </a>

        <a className="painel painel-faixa destaque-coruja" href="#/coruja">
          <span className="sobretitulo">Professora IA</span>
          <strong className="titulo-modulo pequeno">Perguntar à Coruja</strong>
          <span>Ela explica em níveis, corrige suas respostas, discorda quando precisa e separa fato de hipótese.</span>
        </a>

        <section className="painel">
          <span className="sobretitulo">Como funciona</span>
          <p>
            Cada módulo é um templo de cinco níveis. Um nível só fica de pé quando você lembra os cartões dele sem
            consultar, em revisões espaçadas por dias e semanas.
          </p>
          <a href="#/metodo">Ler sobre o método e as fontes</a>
        </section>
      </div>
    </div>
  );
}
