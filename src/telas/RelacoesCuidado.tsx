import { useState, type FormEvent } from 'react';
import {
  BASE_ESCUTA, BASE_GRATIDAO, BASE_LIMITES, CAVALEIROS, FRASES_REPARO, PASSOS_REPARO, PERGUNTAS_REVISAO, SINAIS_ALERTA,
  avaliarEscuta, cenasEscuta, checarCavaleiros, diasDeGratidao, falaSuave, mensagemDeGratidao, montarLimite, novaNota,
  revisaoDoMes, textoRevisao,
} from '../dados/cuidado';
import { erroIA, instrucoes, limparPrivado, useIA, type Sample } from '../dados/ia';
import { novoId, type Pessoa } from '../dados/relacoes';
import { guiaDe, tipoDe } from '../dados/vinculos';
import { TextoIA } from './RelacoesIA';

type Salvar = (p: Pessoa) => Promise<Pessoa>;
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function Base({ itens, titulo = 'De onde vem' }: { itens: { titulo: string; texto: string; fonte: string }[]; titulo?: string }) {
  return (
    <details className="perguntas">
      <summary>{titulo}</summary>
      <ul className="lista-base">
        {itens.map((b) => (
          <li key={b.titulo}><strong>{b.titulo}.</strong> {b.texto} <span className="fonte">{b.fonte}</span></li>
        ))}
      </ul>
    </details>
  );
}

function useCopiar() {
  const [copiado, setCopiado] = useState('');
  const copiar = async (t: string) => {
    try { await navigator.clipboard.writeText(t); setCopiado(t); } catch { setCopiado('erro'); }
  };
  return { copiado, copiar };
}

/** Pede um comentário curto à IA e mostra a resposta. */
function ComentarioIA({ ia, rotulo, pedido }: { ia: Sample; rotulo: string; pedido: () => string }) {
  const [res, setRes] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  async function pedir() {
    setOcupado(true);
    setErro('');
    setRes('');
    try {
      const r = await ia(pedido(), { modelTier: 'default', onText: ({ text }) => setRes(text) });
      setRes(r.text);
    } catch (e) {
      setErro(erroIA(e));
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="leitura-ia">
      {res ? <TextoIA texto={res} /> : null}
      <button className="botao-secundario" type="button" onClick={pedir} disabled={ocupado}>{ocupado ? 'Pensando…' : res ? 'Pedir outra leitura' : rotulo}</button>
      {erro && <p className="nota-lateral" role="alert">{erro}</p>}
    </div>
  );
}

// ---- 8. Conflito e reparo ----

export function Reparo({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const ia = useIA();
  const [passo, setPasso] = useState(0);
  const [fato, setFato] = useState('');
  const [sentimento, setSentimento] = useState('');
  const [pedido, setPedido] = useState('');
  const [minhaParte, setMinhaParte] = useState('');
  const [msg, setMsg] = useState('');
  const { copiado, copiar } = useCopiar();
  const fala = falaSuave(fato, sentimento, pedido);
  const completa = [minhaParte.trim() && `Antes de tudo: ${minhaParte.trim().replace(/[.!]+$/, '')}, e me desculpa por isso.`, fala].filter(Boolean).join(' ');
  const sinais = checarCavaleiros(`${fato} ${pedido} ${minhaParte}`);

  async function guardar() {
    await salvar({
      ...p,
      conversas: [...p.conversas, { id: novoId(), em: new Date(), plano: 'Reparo depois de uma briga', reflexao: completa }],
    });
    setMsg('Guardado nas conversas. Depois, conte no diário como foi.');
  }

  return (
    <section className="painel" aria-labelledby="t-reparo">
      <h2 id="t-reparo" className="sobretitulo">Depois de uma briga</h2>
      <p className="nota-lateral">Um passo de cada vez, com base nas pesquisas de Gottman sobre conflito e reparo.</p>
      <ol className="passos-reparo">
        {PASSOS_REPARO.map((s, i) => (
          <li key={s.titulo} className={i === passo ? 'atual' : i < passo ? 'feito' : ''}>
            <button type="button" className="passo-titulo" aria-expanded={i === passo} onClick={() => setPasso(i)}>
              <span className="passo-num">{i + 1}</span> {s.titulo}
            </button>
            {i === passo && (
              <div className="passo-corpo">
                <p>{s.texto} <span className="fonte">{s.fonte}</span></p>
                {i === 1 && (
                  <div className="form-reparo">
                    <label className="rotulo" htmlFor="rep-fato">O que aconteceu (o fato, sem julgar)</label>
                    <input id="rep-fato" type="text" value={fato} onChange={(e) => setFato(e.target.value)} placeholder="você não respondeu ontem à noite" />
                    <label className="rotulo" htmlFor="rep-sent">O que você sentiu</label>
                    <input id="rep-sent" type="text" value={sentimento} onChange={(e) => setSentimento(e.target.value)} placeholder="preocupado, deixado de lado…" />
                    <label className="rotulo" htmlFor="rep-ped">O que você pede (opcional)</label>
                    <input id="rep-ped" type="text" value={pedido} onChange={(e) => setPedido(e.target.value)} placeholder="me avisar quando for demorar" />
                  </div>
                )}
                {i === 2 && (
                  <>
                    <label className="rotulo" htmlFor="rep-parte">Qual foi a sua parte? (opcional)</label>
                    <input id="rep-parte" type="text" value={minhaParte} onChange={(e) => setMinhaParte(e.target.value)} placeholder="eu respondi no grito" />
                  </>
                )}
                {i === 3 && (
                  <ul className="frases-reparo">
                    {FRASES_REPARO.map((g) => (
                      <li key={g.grupo}>
                        <h3 className="titulo-pequeno">{g.grupo}</h3>
                        <div className="filtros">
                          {g.frases.map((f) => (
                            <button key={f} type="button" className={`filtro${copiado === f ? ' ativo' : ''}`} onClick={() => copiar(f)}>{f}</button>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="acoes">
                  {i > 0 && <button type="button" className="link-botao" onClick={() => setPasso(i - 1)}>Voltar</button>}
                  {i < PASSOS_REPARO.length - 1 && <button type="button" className="botao-secundario" onClick={() => setPasso(i + 1)}>Próximo passo</button>}
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
      {sinais.length > 0 && (
        <ul className="lista-achados alerta-cavaleiros" role="status">
          {sinais.map((s) => (
            <li key={s.id}><strong>{s.nome}</strong> em “{s.trecho}”. <span>{s.antidoto}</span></li>
          ))}
        </ul>
      )}
      {completa && (
        <div className="fala-pronta">
          <h3 className="titulo-pequeno">Sua fala, pronta para adaptar</h3>
          <p className="citacao">{completa}</p>
          <div className="acoes">
            <button type="button" className="botao-secundario" onClick={() => copiar(completa)}>{copiado === completa ? 'Copiado' : 'Copiar'}</button>
            <button type="button" className="botao" onClick={guardar}>Guardar nas conversas</button>
          </div>
          {msg && <p className="nota-lateral" role="status">{msg}</p>}
          {ia && (
            <ComentarioIA
              ia={ia}
              rotulo="Revisar com a IA"
              pedido={() => `${instrucoes(guiaDe(tipoDe(p)), p.nome)}\n\nO usuário teve um desentendimento com ${p.nome} e quer fazer as pazes. Ele vai dizer isto:\n"${limparPrivado(completa)}"\n\nEm até 120 palavras: diga se a fala tem algum dos quatro cavaleiros de Gottman (crítica, desprezo, defensividade, silêncio de pedra), o que está bom, e sugira uma versão melhorada, no jeito dele de falar. Pergunte por qual canal ele pensa em falar, se não for óbvio.`}
            />
          )}
        </div>
      )}
      <details className="perguntas">
        <summary>Os quatro cavaleiros e seus antídotos</summary>
        <ul className="lista-base">{CAVALEIROS.map((c) => <li key={c.id}><strong>{c.nome}.</strong> {c.antidoto}</li>)}</ul>
        <p className="nota-lateral">Gottman, 1994. Os estudos foram com casais, mas as ideias valem bem para outras relações.</p>
      </details>
    </section>
  );
}

// ---- 9. Escuta ativa ----

export function EscutaAtiva({ p }: { p: Pessoa }) {
  const ia = useIA();
  const cenas = cenasEscuta(tipoDe(p));
  const [i, setI] = useState(0);
  const [resp, setResp] = useState('');
  const [ver, setVer] = useState(false);
  const nome = p.nome.split(/\s+/)[0];
  const retorno = avaliarEscuta(resp);
  const acertos = retorno.filter((r) => r.ok).length;

  return (
    <section className="painel" aria-labelledby="t-escuta">
      <h2 id="t-escuta" className="sobretitulo">Treino de escuta</h2>
      <p className="nota-lateral">Imagine que {nome} te disse isto. Responda como se fosse de verdade, sem pressa de resolver.</p>
      <blockquote className="cena-escuta">“{cenas[i % cenas.length]}”</blockquote>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); setVer(true); }}>
        <label className="rotulo" htmlFor="escuta-resp">Sua resposta</label>
        <textarea id="escuta-resp" rows={3} value={resp} onChange={(e) => { setResp(e.target.value); setVer(false); }} placeholder="Parece que… / Deve ter sido… / O que foi pior?" />
        <div className="acoes">
          <button className="botao" type="submit" disabled={resp.trim().length < 5}>Conferir</button>
          <button className="link-botao" type="button" onClick={() => { setI(i + 1); setResp(''); setVer(false); }}>Outra situação</button>
        </div>
      </form>
      {ver && (
        <div aria-live="polite">
          <p className="placar-escuta"><strong>{acertos} de {retorno.length}</strong> {acertos === retorno.length ? 'Ótima escuta!' : 'Dá para melhorar:'}</p>
          <ul className="checklist-retorno">
            {retorno.map((r) => (
              <li key={r.texto} className={r.ok ? 'ok' : 'falta'}>
                <span aria-hidden="true">{r.ok ? '✓' : '○'}</span> {r.texto}
                {!r.ok && <span className="fonte">{r.dica}</span>}
              </li>
            ))}
          </ul>
          {ia && (
            <ComentarioIA
              ia={ia}
              rotulo="Comentário da IA"
              pedido={() => `Você é um professor de escuta ativa (Carl Rogers; Weger e colegas, 2014; Itzchakov e Kluger). Alguém disse: "${cenas[i % cenas.length]}". O aluno respondeu: "${limparPrivado(resp)}". Em até 100 palavras, em português do Brasil: diga o que funcionou, o que soaria melhor, e escreva uma resposta modelo curta, natural, de jovem brasileiro. Não elogie à toa.`}
            />
          )}
        </div>
      )}
      <Base itens={BASE_ESCUTA} />
    </section>
  );
}

// ---- 10. Diário de gratidão ----

export function Gratidao({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const [texto, setTexto] = useState('');
  const { copiado, copiar } = useCopiar();
  const lista = [...(p.gratidao ?? [])].sort((a, b) => +new Date(b.em) - +new Date(a.em));
  const dias = diasDeGratidao(p);
  const nome = p.nome.split(/\s+/)[0];

  async function anotar(e: FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return;
    await salvar({ ...p, gratidao: [...(p.gratidao ?? []), novaNota(texto)] });
    setTexto('');
  }

  return (
    <section className="painel" aria-labelledby="t-gratidao">
      <div className="plano-topo">
        <h2 id="t-gratidao" className="sobretitulo">Gratidão por {nome}</h2>
        <span className="nota-lateral">{dias} {dias === 1 ? 'dia' : 'dias'} nos últimos 30</span>
      </div>
      <form className="linha-form" onSubmit={anotar}>
        <label className="escondido" htmlFor="grat-texto">Pelo que você agradece hoje</label>
        <input id="grat-texto" type="text" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={`Hoje agradeço a ${nome} por…`} autoComplete="off" />
        <button className="botao" type="submit" disabled={!texto.trim()}>Anotar</button>
      </form>
      {lista.length === 0 ? (
        <p className="nota-lateral">Uma linha por dia basta. Depois, transforme uma delas em mensagem.</p>
      ) : (
        <ul className="lista-gratidao">
          {lista.slice(0, 6).map((n) => {
            const m = mensagemDeGratidao(p, n);
            return (
              <li key={n.id}>
                <span>{n.texto}</span>
                <span className="botoes-nota">
                  <button type="button" className="link-botao" onClick={() => copiar(m)}>{copiado === m ? 'Mensagem copiada' : 'Virar mensagem'}</button>
                  <button type="button" className="chip-x" aria-label={`Apagar: ${n.texto}`} onClick={() => salvar({ ...p, gratidao: (p.gratidao ?? []).filter((x) => x.id !== n.id) })}>×</button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <Base itens={BASE_GRATIDAO} />
    </section>
  );
}

// ---- 11. Limites saudáveis ----

export function Limites({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const [c, setC] = useState({ situacao: '', sentimento: '', necessidade: '', pedido: '', seNao: '' });
  const { copiado, copiar } = useCopiar();
  const frase = montarLimite(c);
  const campo = (k: keyof typeof c, rotulo: string, ph: string) => (
    <>
      <label className="rotulo" htmlFor={`lim-${k}`}>{rotulo}</label>
      <input id={`lim-${k}`} type="text" value={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.value })} placeholder={ph} autoComplete="off" />
    </>
  );
  return (
    <section className="painel" aria-labelledby="t-limites">
      <h2 id="t-limites" className="sobretitulo">Limites saudáveis</h2>
      <p className="nota-lateral">Um limite diz o que você precisa e o que você vai fazer. Ele não manda no outro.</p>
      <details className="perguntas">
        <summary>Montar um limite em 4 partes</summary>
        {campo('situacao', 'Quando acontece o quê', 'me chamam de apelido na frente dos outros')}
        {campo('sentimento', 'Como você fica', 'envergonhado')}
        {campo('necessidade', 'Do que você precisa', 'respeito')}
        {campo('pedido', 'O que você pede', 'me chama pelo nome quando tiver gente')}
        {campo('seNao', 'Se acontecer de novo, você vai… (opcional)', 'sair da conversa e falar com você depois')}
        {frase && (
          <div className="fala-pronta">
            <p className="citacao">{frase}</p>
            <div className="acoes">
              <button type="button" className="botao-secundario" onClick={() => copiar(frase)}>{copiado === frase ? 'Copiado' : 'Copiar'}</button>
              <button type="button" className="botao" onClick={async () => { await salvar({ ...p, limites: [...(p.limites ?? []), novaNota(frase)] }); setC({ situacao: '', sentimento: '', necessidade: '', pedido: '', seNao: '' }); }}>Guardar na ficha</button>
            </div>
          </div>
        )}
      </details>
      {(p.limites ?? []).length > 0 && (
        <ul className="lista-notas">
          {(p.limites ?? []).map((n) => (
            <li key={n.id}>
              <span>{n.texto}</span>
              <button type="button" className="chip-x" aria-label="Apagar limite" onClick={() => salvar({ ...p, limites: (p.limites ?? []).filter((x) => x.id !== n.id) })}>×</button>
            </li>
          ))}
        </ul>
      )}
      <details className="perguntas alerta-limites">
        <summary>Quando não é só um limite</summary>
        <p>Se alguém faz alguma destas coisas com você, não é um problema de comunicação. É um sinal de alerta:</p>
        <ul>{SINAIS_ALERTA.map((s) => <li key={s}>{s}</li>)}</ul>
        <p>Fale com um adulto de confiança. Você também pode ligar para o Disque 100 (direitos humanos), o 180 (violência contra a mulher) ou o CVV, no 188, se estiver mal. As ligações são gratuitas.</p>
      </details>
      <Base itens={BASE_LIMITES} />
    </section>
  );
}

// ---- 12. Revisão do mês ----

export function RevisaoDoMes({ pessoas }: { pessoas: Pessoa[] }) {
  const ia = useIA();
  const hoje = new Date();
  const r = revisaoDoMes(pessoas, hoje);
  const t = r.totais;
  const delta = t.conversas - t.conversasAntes;
  if (!pessoas.length) return null;
  return (
    <section className="painel revisao-mes" aria-labelledby="t-revisao">
      <h2 id="t-revisao" className="sobretitulo">Revisão de {MESES[hoje.getMonth()]}</h2>
      <ul className="numeros-revisao">
        <li><strong>{t.conversas}</strong><span>conversas{t.conversasAntes || t.conversas ? ` (${delta >= 0 ? '+' : ''}${delta} vs. mês passado)` : ''}</span></li>
        <li><strong>{t.gratidoes}</strong><span>gratidões</span></li>
        <li><strong>{t.reparos}</strong><span>reparos</span></li>
        <li><strong>{t.missoes}</strong><span>missões</span></li>
      </ul>
      <ul className="lista-revisao">
        {r.linhas.map((l) => (
          <li key={l.p.id}>
            <a href={`#/pessoa/${l.p.id}`}>{l.p.nome}</a>
            <span className="nota-lateral">
              {l.agora.conversas} {l.agora.conversas === 1 ? 'conversa' : 'conversas'}
              {l.agora.proximidade !== null ? ` · proximidade ${l.agora.proximidade}/5` : ''}
              {l.antes.proximidade !== null && l.agora.proximidade !== null ? (l.agora.proximidade > l.antes.proximidade ? ' ↑' : l.agora.proximidade < l.antes.proximidade ? ' ↓' : ' =') : ''}
              {l.agora.gratidoes ? ` · ${l.agora.gratidoes} gratidões` : ''}
            </span>
          </li>
        ))}
      </ul>
      {r.atencao.length > 0 && (
        <p><strong>Pedem atenção:</strong> {r.atencao.map((p) => p.nome).join(', ')}. Sem conversa registrada nas últimas três semanas.</p>
      )}
      {r.caiu.length > 0 && <p><strong>Proximidade caiu com:</strong> {r.caiu.map((p) => p.nome).join(', ')}. Vale entender o que mudou.</p>}
      {r.datasProximoMes.length > 0 && (
        <p><strong>Datas no mês que vem:</strong> {r.datasProximoMes.map(({ p, d }) => `${p.nome} (${d.titulo.toLowerCase()}, ${Number(d.dia.slice(3))}/${Number(d.dia.slice(0, 2))})`).join('; ')}.</p>
      )}
      <details className="perguntas">
        <summary>Perguntas para pensar</summary>
        <ul>{PERGUNTAS_REVISAO.map((q) => <li key={q}>{q}</li>)}</ul>
      </details>
      {ia && (
        <ComentarioIA
          ia={ia}
          rotulo="Pedir uma leitura do mês à IA"
          pedido={() => `Você é o conselheiro de relações de um jovem brasileiro. Estes são os números do mês dele, por pessoa (registros feitos por ele no app; podem estar incompletos):\n${textoRevisao(r)}\n\nEm até 150 palavras, em português do Brasil: o que o mês mostra, sem exagerar o que os números dizem, e um foco concreto para o mês que vem (uma pessoa, uma ação). Lembre que pouco registro não quer dizer pouca relação.`}
        />
      )}
    </section>
  );
}
