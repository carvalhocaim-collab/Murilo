import { useEffect, useState, type FormEvent } from 'react';
import {
  CIRCULOS, GRUPOS_MAPA, PERGUNTAS_MAPA, acaoDoDia, afastamento, circuloDe, marcosRelacao, programasNovos,
  progressoMapa, textoPergunta, type Circulo, type RespostaMapa,
} from '../dados/aproximar';
import { carregarPessoas, salvarPessoa } from '../dados/db';
import { useEstado } from '../dados/estado';
import { haQuanto, type Pessoa } from '../dados/relacoes';
import { celebrar, tocar } from '../dados/sons';
import { tipoDe } from '../dados/vinculos';

type Salvar = (p: Pessoa) => Promise<Pessoa>;
const primeiro = (p: Pessoa) => p.nome.split(/\s+/)[0];

const RESULTADOS: { id: NonNullable<RespostaMapa['resultado']>; rotulo: string }[] = [
  { id: 'acertei', rotulo: 'Acertei' },
  { id: 'quase', rotulo: 'Quase' },
  { id: 'errei', rotulo: 'Errei' },
];

/** Mapa do amor (Gottman): você escreve o que acha, depois confere com a pessoa. */
export function MapaDoAmor({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const nome = primeiro(p);
  const titulo = tipoDe(p) === 'amor' ? 'Mapa do amor' : `Mapa de ${nome}`;
  const pr = progressoMapa(p);
  const [grupo, setGrupo] = useState<string | null>(null);
  const [palpite, setPalpite] = useState('');
  const [resposta, setResposta] = useState<Record<string, string>>({});
  const respostas = p.mapa ?? [];
  const resp = (id: string) => respostas.find((r) => r.id === id);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!grupo || !palpite.trim()) return;
    await salvar({ ...p, mapa: [...respostas, { id: grupo, palpite: palpite.trim(), em: new Date() }] });
    setPalpite('');
    setGrupo(null);
    tocar('toque');
  }

  async function conferir(id: string, resultado: NonNullable<RespostaMapa['resultado']>) {
    await salvar({
      ...p,
      mapa: respostas.map((r) => (r.id === id ? { ...r, resultado, resposta: (resposta[id] ?? '').trim() || undefined, conferidaEm: new Date() } : r)),
    });
    tocar(resultado === 'errei' ? 'erro' : 'acerto');
    if (resultado === 'acertei') void celebrar();
  }

  async function refazer(id: string) {
    await salvar({ ...p, mapa: respostas.filter((r) => r.id !== id) });
  }

  return (
    <section className="painel mapa-amor" aria-labelledby="t-mapa-amor">
      <div className="plano-topo">
        <h2 id="t-mapa-amor" className="sobretitulo">{titulo}</h2>
        <span className="nota-lateral">{pr.respondidas} de {pr.total} · {pr.taxa === null ? 'nada conferido' : `${pr.taxa}% de acerto`}</span>
      </div>
      <p className="nota-lateral">
        Quanto você conhece do mundo de {nome}? Escreva o que acha e depois pergunte. Saber das preocupações, sonhos e da história do outro deixa a relação mais firme (Gottman).
      </p>
      <div className="medidor-prever" aria-hidden="true"><span style={{ width: `${(pr.conferidas / pr.total) * 100}%` }} /></div>

      {GRUPOS_MAPA.map((g, gi) => (
        <details key={g.id} className="grupo-mapa" open={gi === 0}>
          <summary className="titulo-pequeno">
            {g.nome} · {PERGUNTAS_MAPA.filter((q) => q.grupo === g.id && resp(q.id)).length}/{PERGUNTAS_MAPA.filter((q) => q.grupo === g.id).length}
          </summary>
          <ul className="perguntas-mapa">
            {PERGUNTAS_MAPA.filter((q) => q.grupo === g.id).map((q) => {
              const r = resp(q.id);
              return (
                <li key={q.id} className={r?.resultado ? `res-${r.resultado}` : r ? 'com-palpite' : ''}>
                  <span className="pergunta-mapa">{textoPergunta(q, nome)}</span>
                  {!r && grupo !== q.id && (
                    <button type="button" className="link-botao" onClick={() => { setGrupo(q.id); setPalpite(''); }}>Responder</button>
                  )}
                  {!r && grupo === q.id && (
                    <form className="linha-form" onSubmit={guardar}>
                      <label className="escondido" htmlFor={`mapa-${q.id}`}>Seu palpite</label>
                      <input id={`mapa-${q.id}`} type="text" value={palpite} onChange={(e) => setPalpite(e.target.value)} placeholder="O que você acha" autoFocus autoComplete="off" />
                      <button className="botao" type="submit" disabled={!palpite.trim()}>Guardar</button>
                    </form>
                  )}
                  {r && !r.resultado && (
                    <div className="conferir-mapa">
                      <span className="nota-lateral">Seu palpite: “{r.palpite}”. Pergunte a {nome} e confira.</span>
                      <label className="escondido" htmlFor={`mapa-resp-${q.id}`}>O que {nome} respondeu</label>
                      <input id={`mapa-resp-${q.id}`} type="text" value={resposta[q.id] ?? ''} onChange={(e) => setResposta({ ...resposta, [q.id]: e.target.value })} placeholder={`O que ${nome} respondeu (opcional)`} autoComplete="off" />
                      <div className="filtros">
                        {RESULTADOS.map((x) => <button key={x.id} type="button" className="filtro" onClick={() => conferir(q.id, x.id)}>{x.rotulo}</button>)}
                      </div>
                    </div>
                  )}
                  {r?.resultado && (
                    <span className="nota-lateral">
                      {r.resposta ? `${nome}: “${r.resposta}”` : `Você achava: “${r.palpite}”`} · {RESULTADOS.find((x) => x.id === r.resultado)!.rotulo}
                      {' '}<button type="button" className="link-botao" onClick={() => refazer(q.id)}>Perguntar de novo</button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      ))}
      <p className="nota-lateral">As pessoas mudam: refaça as perguntas da vida de agora de tempos em tempos.</p>
    </section>
  );
}

/** Programas novos a partir dos favoritos (Aron e colegas, 2000). */
export function ProgramasNovos({ p }: { p: Pessoa }) {
  const lista = programasNovos(p);
  return (
    <section className="painel" aria-labelledby="t-novos">
      <h2 id="t-novos" className="sobretitulo">Programas novos</h2>
      <p className="nota-lateral">Fazer juntos algo novo e animado aproxima mais do que repetir o programa de sempre (Aron e colegas, 2000).</p>
      <ul className="lista-novos">{lista.map((x) => <li key={x}>{x}</li>)}</ul>
      {!p.favoritos.length && <p className="nota-lateral">Anote favoritos de {primeiro(p)} na aba Ficha para ter ideias feitas para essa pessoa.</p>}
    </section>
  );
}

/** Marcos da relação, para o topo da ficha. */
export function MarcosRelacao({ p }: { p: Pessoa }) {
  const m = marcosRelacao(p);
  if (!m.length) return null;
  return (
    <ul className="marcos" aria-label="Marcos da relação">
      {m.map((x) => (
        <li key={x.id} title={x.descricao}><span aria-hidden="true">✦</span> {x.nome}</li>
      ))}
    </ul>
  );
}

/** A ação do dia: um cartão só, no alto de Relações. */
export function AcaoDoDia({ pessoas }: { pessoas: Pessoa[] }) {
  const { escritas } = useEstado();
  const a = acaoDoDia(pessoas, escritas);
  if (!a) return null;
  return (
    <a className="painel acao-dia" href={a.href} onClick={() => tocar('toque')}>
      <span className="sobretitulo">Hoje</span>
      <strong>{a.texto}</strong>
      <span className="nota-lateral">{a.detalhe}</span>
    </a>
  );
}

/** Círculos de proximidade (Dunbar): quem está perto e quem está ficando longe. */
export function CirculosProximidade() {
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  const [movendo, setMovendo] = useState<string | null>(null);
  useEffect(() => { carregarPessoas().then(setPessoas); }, []);

  async function mover(p: Pessoa, c: Circulo) {
    const nova = { ...p, circulo: c, atualizadaEm: new Date() };
    await salvarPessoa(nova);
    setPessoas((ps) => ps!.map((x) => (x.id === p.id ? nova : x)));
    setMovendo(null);
    tocar('toque');
  }

  if (!pessoas) return <div className="carregando" role="status">Abrindo…</div>;
  const hoje = new Date();
  const longe = pessoas.filter((p) => circuloDe(p) <= 2 && afastamento(p, hoje).afastando);

  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/relacoes">‹ Relações</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Relações · Círculos</span>
        <h1>Círculos de proximidade</h1>
        <p className="subtitulo">
          O antropólogo Robin Dunbar propôs que as relações se organizam em camadas: umas 5 pessoas mais próximas, 15, 50 e 150. Os números são aproximados, mas a ideia ajuda a ver onde está o seu tempo.
        </p>
      </header>

      <div className="alvo" aria-hidden="true">
        {[4, 3, 2, 1].map((c) => <span key={c} className={`anel anel-${c}`} />)}
        {CIRCULOS.map((c) => {
          const aqui = pessoas.filter((p) => circuloDe(p) === c.id);
          const raio = [0, 6, 19, 31, 43][c.id];
          return aqui.map((p, i) => {
            const ang = (i / aqui.length) * Math.PI * 2 - Math.PI / 2 + c.id * 0.6;
            const longeDaqui = c.id <= 2 && afastamento(p, hoje).afastando;
            return (
              <span key={p.id} className={`ponto-pessoa${longeDaqui ? ' longe' : ''}`}
                style={{ left: `${50 + Math.cos(ang) * (aqui.length === 1 && c.id === 1 ? 0 : raio)}%`, top: `${50 + Math.sin(ang) * (aqui.length === 1 && c.id === 1 ? 0 : raio)}%`, background: p.cor }}>
                {primeiro(p).slice(0, 2)}
              </span>
            );
          });
        })}
      </div>

      {longe.length > 0 && (
        <section className="painel aviso-longe" aria-labelledby="t-longe">
          <h2 id="t-longe" className="sobretitulo">Ficando longe</h2>
          <ul>
            {longe.map((p) => {
              const a = afastamento(p, hoje);
              return <li key={p.id}><a href={`#/pessoa/${p.id}`}>{p.nome}</a>: {a.semRegistro ? 'nenhuma conversa registrada' : `última conversa ${haQuanto(a.dias)}`}. Um “lembrei de você” já ajuda.</li>;
            })}
          </ul>
        </section>
      )}

      {CIRCULOS.map((c) => {
        const aqui = pessoas.filter((p) => circuloDe(p) === c.id);
        return (
          <section key={c.id} className={`painel circulo-lista circulo-${c.id}`} aria-labelledby={`t-circ-${c.id}`}>
            <div className="plano-topo">
              <h2 id={`t-circ-${c.id}`} className="sobretitulo">{c.nome}</h2>
              <span className={`nota-lateral${aqui.length > c.tamanho ? ' cheio' : ''}`}>{aqui.length} de cerca de {c.tamanho}</span>
            </div>
            <p className="nota-lateral">{c.descricao} Contato esperado: {c.contatoDias <= 7 ? 'toda semana' : c.contatoDias <= 30 ? 'todo mês' : c.contatoDias <= 90 ? 'a cada poucos meses' : 'de vez em quando'}.</p>
            {aqui.length === 0 ? <p className="nota-lateral">Ninguém aqui.</p> : (
              <ul className="lista-circulo">
                {aqui.map((p) => {
                  const a = afastamento(p, hoje);
                  return (
                    <li key={p.id}>
                      <a href={`#/pessoa/${p.id}`} className="linha-pessoa">
                        <span className="avatar" style={{ background: p.cor }} aria-hidden="true">{primeiro(p).slice(0, 1)}</span>
                        <span><strong>{p.nome}</strong><span className="nota-lateral">{a.semRegistro ? 'sem conversa registrada' : `última conversa ${haQuanto(a.dias)}`}{!p.circulo ? ' · círculo sugerido' : ''}</span></span>
                      </a>
                      {movendo === p.id ? (
                        <span className="filtros mover">
                          {CIRCULOS.map((x) => (
                            <button key={x.id} type="button" className={`filtro${x.id === c.id ? ' ativo' : ''}`} onClick={() => mover(p, x.id)} aria-label={`Mover para ${x.nome}`}>{x.id}</button>
                          ))}
                        </span>
                      ) : (
                        <button type="button" className="link-botao" onClick={() => setMovendo(p.id)}>Mudar</button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
      <p className="nota-lateral">O círculo é a sua escolha. Quando você não escolhe, o app sugere pelo tipo de relação. A distância conta pelas conversas registradas no diário.</p>
    </div>
  );
}

