import { cartoes, NIVEIS } from '../conteudo';
import { Templo } from '../componentes/Templo';
import { useEstado } from '../dados/estado';
import { filaRevisoes, firme, moduloAtual, nivelAtual, placar, situacaoModulo } from '../dados/srs';
import { pct } from '../formatos';

export function Inicio() {
  const { estados, revisoes, exerciciosFeitos } = useEstado();
  const agora = new Date();
  const vencidas = filaRevisoes(estados, agora).length;
  const atual = moduloAtual(estados, exerciciosFeitos);
  const sit = situacaoModulo(atual, estados, exerciciosFeitos.get(atual.id) ?? 0);
  const nivel = nivelAtual(sit);
  const p = placar(revisoes, agora);
  const firmes = [...estados.values()].filter(firme).length;
  const totalCartoes = cartoes.length;
  const comecando = estados.size === 0;

  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">{agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <h1>{comecando ? 'Bem-vindo ao Centro de Estudos' : 'Seu estudo de hoje'}</h1>
      </header>

      <div className="grade-inicio">
        <section className="painel painel-faixa">
          <span className="sobretitulo">Revisões de hoje</span>
          {vencidas > 0 ? (
            <>
              <p className="numero-grande">{vencidas}</p>
              <p>
                {vencidas === 1 ? 'cartão espera' : 'cartões esperam'} por você. Comece por eles: tentar lembrar antes de
                reler é o que mais fixa.
              </p>
              <a className="botao" href="#/revisoes">
                Revisar agora
              </a>
            </>
          ) : (
            <p>
              {comecando
                ? 'Ainda não há revisões. Elas aparecem depois que você estuda os primeiros cartões.'
                : 'Nenhuma revisão vencida. Os cartões voltam quando estiverem perto de ser esquecidos.'}
            </p>
          )}
        </section>

        <section className="painel">
          <span className="sobretitulo">Placar honesto · últimos 30 dias</span>
          {p.taxa === null ? (
            <p>
              O placar mostra quanto você lembra nas revisões feitas dias depois. Ele aparece depois das primeiras
              revisões.
            </p>
          ) : (
            <>
              <p className="numero-grande">{pct(p.taxa)}</p>
              <p>
                Você lembrou {p.lembrou} de {p.total} revisões. Mede o que ficou, não o tempo de estudo.
              </p>
            </>
          )}
          <p className="nota-lateral">
            {firmes} de {totalCartoes} cartões firmes (lembrados ao longo de duas semanas ou mais) · {estados.size}{' '}
            estudados
          </p>
        </section>

        <section className="painel painel-escuro modulo-atual">
          <div>
            <span className="sobretitulo">
              Módulo {atual.numero} · Livro {atual.livro}
            </span>
            <h2 className="titulo-modulo">{atual.titulo}</h2>
            <p className="pergunta">{atual.pergunta}</p>
            <p className="nota-lateral">
              {nivel > 0 ? `Nível erguido: ${NIVEIS[nivel - 1].nome}` : 'Nenhum nível erguido ainda'}
            </p>
            <div className="acoes">
              <a className="botao" href={`#/estudar/${atual.id}`}>
                {comecando ? 'Começar o módulo 1' : 'Continuar estudo'}
              </a>
              <a className="botao-secundario claro" href={`#/modulo/${atual.id}`}>
                Ver o módulo
              </a>
            </div>
          </div>
          <Templo situacao={sit} rotulo={`Templo do módulo ${atual.numero}`} />
        </section>

        <section className="painel inteira">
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
