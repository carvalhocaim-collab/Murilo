import { cartoes, ehCartaoDaTrilha, modulos, NIVEIS } from '../conteudo';
import { Anfora, Templo } from '../componentes/Templo';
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

  const esta = semanas[semanas.length - 1];
  const hora = agora.getHours();
  const saudacao = hora < 5 ? 'Boa noite' : hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  // O oráculo muda a cada dia e percorre as perguntas dos 13 módulos.
  const diaDoAno = Math.floor(hoje / 86_400_000);
  const oraculo = modulos[diaDoAno % modulos.length];

  return (
    <div className="pagina pagina-inicio">
      <section className="cena" aria-labelledby="saudacao">
        <div className="cena-texto">
          <span className="sobretitulo">{agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          <h1 id="saudacao">
            {comecando ? (
              <>Bem-vindo ao <em>Centro de Estudos</em></>
            ) : (
              <>{saudacao}. <em>Vamos erguer o templo.</em></>
            )}
          </h1>
          <a className="oraculo" href={`#/modulo/${oraculo.id}`}>
            <span className="sobretitulo">O oráculo de hoje</span>
            <span className="oraculo-pergunta">“{oraculo.perguntaCurta}”</span>
            <span className="nota-lateral">Pense numa resposta antes de abrir o módulo {oraculo.numero} →</span>
          </a>
          <p className="chama" aria-label={`Esta semana: ${esta.dias} de ${meta} dias de estudo`}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 0-9z" fill="currentColor" />
            </svg>
            <strong>{esta.dias} de {meta}</strong> dias de estudo esta semana
          </p>
        </div>
        <a className="cena-templo" href="#/templo" aria-label={`Templo do módulo ${atual.numero}: ver o templo inteiro`}>
          <span className="sol" aria-hidden="true" />
          <Templo situacao={sit} rotulo={`Templo do módulo ${atual.numero}`} />
          <svg className="lama" viewBox="0 0 320 30" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 12C30 4 60 18 100 10S170 2 210 12S280 20 320 8V30H0Z" />
          </svg>
          <span className="cena-legenda">
            Módulo {atual.numero} · {nivel > 0 ? `erguido até ${NIVEIS[nivel - 1].nome}` : 'nenhum nível erguido ainda'}
          </span>
        </a>
      </section>
      {!comecando && <AvisoCopia />}

      <div className="grade-inicio">
        <section className="painel painel-faixa sessao" aria-labelledby="sessao">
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
          {rotina ? (
            <p className="nota-lateral">
              {frasePlano(rotina)} · <a href="#/ajustes">mudar o plano</a>
            </p>
          ) : (
            <p className="nota-lateral">
              Um horário fixo ajuda a começar. <a href="#/ajustes">Monte seu plano de estudo</a>
            </p>
          )}
        </section>

        <div className="coluna-lateral">
          <section className="painel painel-escuro placar" aria-labelledby="placar">
            <span className="sobretitulo" id="placar">Placar honesto · 30 dias</span>
            <div className="placar-linha">
              <Anfora cheia={p.taxa ?? 0} />
              {p.taxa === null ? (
                <p>Mostra quanto você lembra nas revisões feitas dias depois. Aparece depois das primeiras revisões.</p>
              ) : (
                <div>
                  <p className="numero-grande">{pct(p.taxa)}</p>
                  <p>Você lembrou {p.lembrou} de {p.total} revisões.</p>
                </div>
              )}
            </div>
            <p className="nota-lateral">
              {firmes} de {cartoes.length} cartões da trilha firmes · {estudadosTrilha} estudados
            </p>
          </section>

          <section className="painel painel-discreto" aria-labelledby="semanas">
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
        </div>

        <HojeRelacoes />

        {sugestao && (
          <a className="painel painel-faixa aula-sugerida" href={`#/aula/${sugestao.aula.id}`}>
            <span className="sobretitulo">
              {sugestao.continuar ? 'Continuar a aula' : 'Aula de um pensador'} · {areaPorId.get(sugestao.aula.area)?.nome}
            </span>
            <strong className="titulo-modulo pequeno">{sugestao.aula.nome}</strong>
            <span className="marco-pergunta">{sugestao.aula.pergunta}</span>
            <span className="nota-lateral">Para quando sobrar tempo depois da sessão, ou num dia de folga.</span>
          </a>
        )}
      </div>

      <section aria-labelledby="explorar" className="explorar">
        <h2 id="explorar" className="titulo-secao ornado">Explorar</h2>
        <ul className="ladrilhos">
          {[
            { href: '#/rascunho', rotulo: 'Sua filosofia · 0.5', titulo: 'Filosofia do Rascunho', texto: 'Versões, ideias à espera da sua decisão e críticas.' },
            { href: '#/coruja', rotulo: 'Professora IA', titulo: 'Perguntar à Coruja', texto: 'Explica em níveis e separa fato de hipótese.' },
            { href: '#/enem', rotulo: 'Ciências Humanas', titulo: 'Treinar para o ENEM', texto: 'Temas que mais caem e questões com cronômetro.' },
            { href: '#/capacidades', rotulo: 'Matemática e português', titulo: 'Mapa de capacidades', texto: 'Descubra seu degrau e treine o próximo.' },
            { href: '#/biblioteca', rotulo: 'Pensadores e leituras', titulo: 'Biblioteca', texto: 'Aulas, livros em escada e o plano de 12 meses.' },
            { href: '#/metodo', rotulo: 'Como funciona', titulo: 'O método', texto: 'Por que lembrar sem consultar, e as fontes.' },
          ].map((l) => (
            <li key={l.href}>
              <a className="ladrilho" href={l.href}>
                <span className="sobretitulo">{l.rotulo}</span>
                <strong>{l.titulo}</strong>
                <span>{l.texto}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
