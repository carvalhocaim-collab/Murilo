import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Selo } from '../componentes/Selo';
import { carregarPessoas } from '../dados/db';
import { useEstado } from '../dados/estado';
import { CONQUISTAS, META_SEMANA, PONTOS_NIVEL, conquistas, licoesFeitas, placar } from '../dados/jogo';
import type { Pessoa } from '../dados/relacoes';
import { celebrar, tocar } from '../dados/sons';
import { Rating } from '../dados/srs';
import { LICOES_REL, MODULO_TRILHA_REL, TRECHOS, indiceLicao, licaoRelPorId, pontosLicao, proximaLicao } from '../dados/trilhaRelacoes';
import { NaoEncontrado } from './Modulo';

function usePessoasLeves() {
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  useEffect(() => {
    let vivo = true;
    carregarPessoas().then((p) => vivo && setPessoas(p));
    return () => { vivo = false; };
  }, []);
  return pessoas;
}

function usePlacar(pessoas: Pessoa[] | null) {
  const { escritas } = useEstado();
  return useMemo(() => {
    const ps = pessoas ?? [];
    return { placar: placar(ps, escritas), ganhas: conquistas(ps, escritas), feitas: licoesFeitas(escritas) };
  }, [pessoas, escritas]);
}

function MetaSemana({ feitos }: { feitos: number }) {
  return (
    <div className="meta-semana" aria-label={`Meta da semana: ${Math.min(feitos, META_SEMANA)} de ${META_SEMANA} cuidados`}>
      {Array.from({ length: META_SEMANA }, (_, i) => (
        <span key={i} className={`gota${i < feitos ? ' cheia' : ''}`} aria-hidden="true" />
      ))}
      <span className="nota-lateral">{feitos >= META_SEMANA ? 'Meta da semana cumprida!' : `${feitos} de ${META_SEMANA} cuidados nesta semana`}</span>
    </div>
  );
}

function BarraNivel({ nivel, noNivel, pontos }: { nivel: number; noNivel: number; pontos: number }) {
  return (
    <div className="barra-nivel">
      <span className="nivel-selo" aria-hidden="true">{nivel}</span>
      <div className="nivel-trilho" role="progressbar" aria-valuemin={0} aria-valuemax={PONTOS_NIVEL} aria-valuenow={noNivel} aria-label={`Nível ${nivel}`}>
        <span style={{ width: `${(noNivel / PONTOS_NIVEL) * 100}%` }} />
      </div>
      <span className="nota-lateral">{pontos} pontos de cuidado</span>
    </div>
  );
}

/** O cartão da trilha na página de Relações: nível, meta da semana e a próxima lição. */
export function PainelTrilha({ pessoas }: { pessoas: Pessoa[] }) {
  const { placar: pl, feitas } = usePlacar(pessoas);
  const prox = proximaLicao(new Set(feitas.keys()));
  return (
    <section className="painel painel-escuro painel-trilha-rel" aria-labelledby="t-trilha-rel">
      <div className="plano-topo">
        <h2 id="t-trilha-rel" className="sobretitulo">Trilha de Relações</h2>
        <a href="#/relacoes/trilha" className="link-claro">Ver a trilha</a>
      </div>
      <BarraNivel nivel={pl.nivel} noNivel={pl.noNivel} pontos={pl.pontos} />
      <MetaSemana feitos={pl.semana} />
      {prox ? (
        <a className="botao botao-licao" href={`#/relacoes/licao/${prox.id}`}>
          <span>{feitas.size ? 'Continuar' : 'Começar'}: {prox.titulo}</span>
          <span className="nota-lateral">3 a 5 minutos · {TRECHOS.find((t) => t.id === prox.trecho)!.nome}</span>
        </a>
      ) : (
        <p>Você terminou os trechos Ler e Falar. Os próximos chegam na Fase 2.</p>
      )}
    </section>
  );
}

/** A trilha: casas em zigue-zague, como no Duolingo, e as conquistas. */
export function TrilhaRelacoes() {
  const pessoas = usePessoasLeves();
  const { placar: pl, ganhas, feitas } = usePlacar(pessoas);
  const prox = proximaLicao(new Set(feitas.keys()));
  const desvio = [0, 1, 1.4, 1, 0, -1, -1.4, -1];

  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/relacoes">‹ Relações</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Relações · Trilha</span>
        <h1>Trilha de Relações</h1>
        <p className="subtitulo">Lições de 3 a 5 minutos: uma ideia, um exemplo, uma pergunta e uma prática para a vida real.</p>
      </header>
      <section className="painel painel-escuro painel-trilha-rel">
        <BarraNivel nivel={pl.nivel} noNivel={pl.noNivel} pontos={pl.pontos} />
        <MetaSemana feitos={pl.semana} />
        <p className="nota-lateral claro">Contam como cuidado: lições, conversas registradas, gratidões, missões e previsões conferidas.</p>
      </section>

      {TRECHOS.map((t) => {
        const licoes = LICOES_REL.filter((l) => l.trecho === t.id);
        const feitasAqui = licoes.filter((l) => feitas.has(l.id)).length;
        return (
          <section key={t.id} className={`trecho trecho-${t.id}`} aria-labelledby={`trecho-${t.id}`}>
            <div className="trecho-cabeca">
              <div>
                <h2 id={`trecho-${t.id}`}>{t.nome}</h2>
                <p>{t.sub}</p>
              </div>
              <span className="trecho-conta">{feitasAqui}/{licoes.length}</span>
            </div>
            <ol className="caminho">
              {licoes.map((l, i) => {
                const feita = feitas.has(l.id);
                const atual = prox?.id === l.id;
                const fechada = !feita && !atual;
                const estilo = { '--x': desvio[i % desvio.length] } as CSSProperties;
                return (
                  <li key={l.id} style={estilo} className={feita ? 'feita' : atual ? 'atual' : 'fechada'}>
                    {fechada ? (
                      <span className="casa" aria-label={`${l.titulo}, ainda fechada`}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                      </span>
                    ) : (
                      <a className="casa" href={`#/relacoes/licao/${l.id}`} aria-label={`${l.titulo}${feita ? ', feita' : ', começar'}`} onClick={() => tocar('toque')}>
                        {feita ? (
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                        ) : (
                          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" /></svg>
                        )}
                      </a>
                    )}
                    <span className="casa-nome">{l.titulo}</span>
                    {atual && <span className="balao-comecar" aria-hidden="true">Começar</span>}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <section className="trecho trecho-futuro">
        <div className="trecho-cabeca">
          <div><h2>Cuidar e Consertar</h2><p>Chegam na Fase 2, com as ferramentas que já estão nas fichas.</p></div>
        </div>
      </section>

      <section className="painel" aria-labelledby="t-conquistas">
        <h2 id="t-conquistas" className="sobretitulo">Conquistas · {ganhas.size} de {CONQUISTAS.length}</h2>
        <ul className="conquistas">
          {CONQUISTAS.map((c) => (
            <li key={c.id} className={ganhas.has(c.id) ? 'ganha' : ''}>
              <span className="medalha" aria-hidden="true">{c.grego.slice(0, 1)}</span>
              <span><strong>{c.nome}</strong> <em>{c.grego}</em><span className="nota-lateral">{c.descricao}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Uma lição: ideia, exemplo, pergunta, prática. No fim, pontos, confete e conquistas novas. */
export function LicaoRelacao({ id }: { id?: string }) {
  const l = id ? licaoRelPorId.get(id) : undefined;
  const { escrever, escritas, estados, responderCartao } = useEstado();
  const pessoas = usePessoasLeves();
  const [passo, setPasso] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [errou, setErrou] = useState(false);
  const [fim, setFim] = useState<{ pontos: number; novas: string[] } | null>(null);
  if (!l) return <NaoEncontrado />;
  const licao = l;
  const total = 4;
  const jaFeita = licoesFeitas(escritas).has(licao.id);
  const certo = escolha === licao.pergunta.certa;

  function escolher(i: number) {
    if (certo) return;
    setEscolha(i);
    if (i === licao.pergunta.certa) tocar('acerto');
    else { tocar('erro'); setErrou(true); }
  }

  async function concluir() {
    const antes = conquistas(pessoas ?? [], escritas);
    const feito = { acertou: !errou, em: new Date().toISOString() };
    if (!jaFeita) await escrever(MODULO_TRILHA_REL, 'exercicio', indiceLicao(licao.id), JSON.stringify(feito));
    const idCartao = `r.t.${licao.id}`;
    if (!estados.has(idCartao)) await responderCartao(idCartao, errou ? Rating.Hard : Rating.Good, licao.pergunta.opcoes[licao.pergunta.certa]);
    const novaLista = jaFeita ? escritas : [...escritas, { modulo: MODULO_TRILHA_REL, tipo: 'exercicio' as const, indice: indiceLicao(licao.id), texto: JSON.stringify(feito), em: new Date() }];
    const depois = conquistas(pessoas ?? [], novaLista);
    const novas = [...depois].filter((c) => !antes.has(c));
    setFim({ pontos: jaFeita ? 0 : pontosLicao(feito), novas });
    tocar(novas.length ? 'conquista' : 'licao');
    void celebrar(novas.length > 0);
  }

  if (fim) {
    const prox = proximaLicao(new Set([...licoesFeitas(escritas).keys(), licao.id]));
    return (
      <div className="pagina estreita licao-rel licao-fim">
        <div className="fim-cartao">
          <span className="fim-selo" aria-hidden="true">✦</span>
          <h1>Lição concluída!</h1>
          {fim.pontos > 0 ? <p className="fim-pontos">+{fim.pontos} pontos de cuidado{!errou ? ' · acertou de primeira' : ''}</p> : <p className="nota-lateral">Revisão feita. Os pontos contam só na primeira vez.</p>}
          {fim.novas.length > 0 && (
            <ul className="conquistas novas">
              {fim.novas.map((cid) => {
                const c = CONQUISTAS.find((x) => x.id === cid)!;
                return <li key={cid} className="ganha"><span className="medalha" aria-hidden="true">{c.grego.slice(0, 1)}</span><span><strong>Conquista: {c.nome}</strong><span className="nota-lateral">{c.descricao}</span></span></li>;
              })}
            </ul>
          )}
          <p className="pratica-fim"><strong>Para fazer na vida real:</strong> {licao.pratica}</p>
          <p className="nota-lateral">O cartão desta lição entrou nas suas Revisões.</p>
          <div className="acoes">
            {prox ? <a className="botao" href={`#/relacoes/licao/${prox.id}`} onClick={() => tocar('toque')}>Próxima lição</a> : null}
            <a className="botao-secundario" href="#/relacoes/trilha">Voltar à trilha</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pagina estreita licao-rel">
      <div className="licao-topo">
        <a href="#/relacoes/trilha" className="fechar-licao" aria-label="Sair da lição">×</a>
        <div className="licao-progresso" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={passo}>
          <span style={{ width: `${(passo / total) * 100}%` }} />
        </div>
      </div>
      <span className="sobretitulo">{TRECHOS.find((t) => t.id === licao.trecho)!.nome} · {licao.titulo}</span>

      {passo === 0 && (
        <section className="licao-passo">
          <h1>{licao.titulo}</h1>
          {licao.ideia.map((p) => <p key={p} className="texto-leitura">{p}</p>)}
          <p className="fonte"><Selo selo={licao.selo} /> {licao.fonte}</p>
        </section>
      )}
      {passo === 1 && (
        <section className="licao-passo">
          <h2>Na prática</h2>
          <blockquote className="cena-escuta">{licao.exemplo}</blockquote>
        </section>
      )}
      {passo === 2 && (
        <section className="licao-passo" aria-live="polite">
          <h2>{licao.pergunta.enunciado}</h2>
          <div className="opcoes-licao">
            {licao.pergunta.opcoes.map((o, i) => {
              const marcada = escolha === i;
              const cls = marcada ? (i === licao.pergunta.certa ? ' certa' : ' errada') : certo && i === licao.pergunta.certa ? ' certa' : '';
              return (
                <button key={o} type="button" className={`opcao-licao${cls}`} aria-pressed={marcada} onClick={() => escolher(i)} disabled={certo}>
                  {o}
                </button>
              );
            })}
          </div>
          {escolha !== null && (
            <div className={`retorno-licao ${certo ? 'certo' : 'errado'}`}>
              <strong>{certo ? 'Isso!' : 'Ainda não. Tente outra.'}</strong>
              {certo && <p>{licao.pergunta.porque}</p>}
            </div>
          )}
        </section>
      )}
      {passo === 3 && (
        <section className="licao-passo">
          <h2>Para a vida real</h2>
          <p className="texto-leitura">{licao.pratica}</p>
          <div className="cartao-previa">
            <span className="sobretitulo">Cartão para as revisões</span>
            <p><strong>{licao.cartao.frente}</strong></p>
            <p className="nota-lateral">{licao.cartao.verso}</p>
          </div>
        </section>
      )}

      <div className="licao-rodape">
        {passo > 0 && <button type="button" className="botao-secundario" onClick={() => setPasso(passo - 1)}>Voltar</button>}
        {passo < 3 ? (
          <button type="button" className="botao" disabled={passo === 2 && !certo} onClick={() => { tocar('toque'); setPasso(passo + 1); }}>
            {passo === 2 && !certo ? 'Escolha uma resposta' : 'Continuar'}
          </button>
        ) : (
          <button type="button" className="botao" onClick={concluir}>Concluir lição</button>
        )}
      </div>
    </div>
  );
}
