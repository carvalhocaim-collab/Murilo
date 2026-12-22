import { useState, type FormEvent } from 'react';
import { useEstado } from '../dados/estado';
import { PERGUNTAS_PREVER, precisao } from '../dados/jogo';
import { INDICE_IPIP, MODULO_EU, TRACOS, lerResultado, type ResultadoIPIP, type Traco } from '../dados/meConhecer';
import { novoId, type Pessoa, type Previsao } from '../dados/relacoes';
import {
  DICAS_RETRATO, ESCALA_RETRATO, ITENS_RETRATO, NOME_CONFIANCA, VISIBILIDADE, compararComigo, faixa, lerRetrato, novoRetrato,
} from '../dados/retrato';
import { celebrar, tocar } from '../dados/sons';

type Salvar = (p: Pessoa) => Promise<Pessoa>;

const POLOS: Record<Traco, [string, string]> = {
  E: ['Reservada', 'Expansiva'],
  A: ['Direta', 'Acolhedora'],
  C: ['Flexível', 'Organizada'],
  S: ['Sente mais', 'Calma'],
  O: ['Prática', 'Curiosa'],
};

/** Mini barras dos cinco traços, para o cabeçalho da ficha. */
export function MiniRetrato({ p }: { p: Pessoa }) {
  const l = lerRetrato(p.retrato).filter((x) => x.media !== null);
  if (!l.length) return null;
  return (
    <ul className="mini-retrato" aria-label="Retrato de personalidade">
      {l.map((x) => (
        <li key={x.traco} title={`${TRACOS[x.traco].nome}: ${x.media!.toFixed(1)} de 5, ${NOME_CONFIANCA[x.confianca]}`}>
          <span className="mini-nome">{x.traco === 'S' ? 'Est' : TRACOS[x.traco].nome.slice(0, 3)}</span>
          <span className={`mini-barra conf-${x.confianca}`}><span style={{ width: `${((x.media! - 1) / 4) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}

/** O retrato: 15 frases sobre a pessoa, os cinco traços com confiança, pistas, dicas e a comparação com você. */
export function RetratoPessoa({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const { versoes } = useEstado();
  const r = p.retrato ?? novoRetrato();
  const leitura = lerRetrato(p.retrato);
  const respondidas = r.respostas.filter((v) => v > 0).length;
  const [abrir, setAbrir] = useState(false);
  const [pistaDe, setPistaDe] = useState<Traco | null>(null);
  const [pista, setPista] = useState('');
  const nome = p.nome.split(/\s+/)[0];
  const meu = versoes(MODULO_EU, 'questionario', INDICE_IPIP).map((e) => lerResultado<ResultadoIPIP>(e.texto)).find((x) => x?.medias);
  const comp = compararComigo(leitura, meu?.medias ?? null);
  const mostrandoPerguntas = abrir === true;

  async function responder(i: number, v: number) {
    const respostas = [...r.respostas];
    respostas[i] = v;
    const completou = respondidas < ITENS_RETRATO.length && respostas.every((x) => x > 0);
    await salvar({ ...p, retrato: { ...r, respostas, em: new Date() } });
    tocar('toque');
    if (completou) { tocar('conquista'); void celebrar(); setAbrir(false); }
  }

  async function anotarPista(e: FormEvent) {
    e.preventDefault();
    if (!pistaDe || !pista.trim()) return;
    const lista = [...(r.pistas[pistaDe] ?? []), pista.trim()];
    await salvar({ ...p, retrato: { ...r, pistas: { ...r.pistas, [pistaDe]: lista } } });
    setPista('');
    setPistaDe(null);
    tocar('acerto');
  }

  return (
    <section className="painel retrato" aria-labelledby="t-retrato">
      <div className="plano-topo">
        <h2 id="t-retrato" className="sobretitulo">Retrato de {nome}</h2>
        <span className="nota-lateral">{respondidas} de {ITENS_RETRATO.length} frases</span>
      </div>
      <p className="nota-lateral">
        Sua hipótese sobre a personalidade de {nome}, nos Cinco Grandes. Não é diagnóstico nem rótulo: muda quando você conhece mais.
      </p>

      {respondidas > 0 && (
        <ul className="tracos-retrato">
          {leitura.map((x) => (
            <li key={x.traco}>
              <div className="traco-linha">
                <strong>{TRACOS[x.traco].nome}</strong>
                <span className={`chip-conf conf-${x.confianca}`}>{x.media === null ? 'sem resposta' : NOME_CONFIANCA[x.confianca]}</span>
              </div>
              <div className="traco-barra" aria-hidden="true">
                <span className="traco-ponto" style={{ left: `${x.media === null ? 50 : ((x.media - 1) / 4) * 100}%`, opacity: x.media === null ? 0.25 : 1 }} />
              </div>
              <div className="traco-polos"><span>{POLOS[x.traco][0]}</span><span>{POLOS[x.traco][1]}</span></div>
              {x.media !== null && faixa(x.media) !== 'meio' && (
                <p className="dica-traco">{DICAS_RETRATO[x.traco][faixa(x.media) as 'alta' | 'baixa']}</p>
              )}
              <p className="nota-lateral">{VISIBILIDADE[x.traco].porque}</p>
              {x.pistas.length > 0 && (
                <ul className="pistas">{x.pistas.map((t) => <li key={t}>{t}</li>)}</ul>
              )}
              {pistaDe === x.traco ? (
                <form className="linha-form" onSubmit={anotarPista}>
                  <label className="escondido" htmlFor={`pista-${x.traco}`}>Pista sobre {TRACOS[x.traco].nome}</label>
                  <input id={`pista-${x.traco}`} type="text" value={pista} onChange={(e) => setPista(e.target.value)} placeholder="O que você viu? Ex.: puxa assunto com todo mundo na festa" autoFocus />
                  <button className="botao" type="submit" disabled={!pista.trim()}>Guardar</button>
                </form>
              ) : (
                <button type="button" className="link-botao" onClick={() => { setPistaDe(x.traco); setPista(''); }}>+ Anotar uma pista</button>
              )}
            </li>
          ))}
        </ul>
      )}

      {comp && respondidas > 0 && (
        <div className="comparacao-eu">
          <h3 className="titulo-pequeno">Você e {nome}</h3>
          {comp.parecidos.length > 0 && <p>Parecidos em: {comp.parecidos.map((t) => TRACOS[t].nome.toLowerCase()).join(', ')}.</p>}
          {comp.diferentes.map((d) => <p key={d.traco}><strong>Diferentes em {TRACOS[d.traco].nome.toLowerCase()}.</strong> {d.dica}</p>)}
          {!comp.parecidos.length && !comp.diferentes.length && <p className="nota-lateral">Nada muito parecido nem muito diferente por enquanto.</p>}
        </div>
      )}
      {!meu && respondidas > 0 && (
        <p className="nota-lateral">Responda <a href="#/relacoes/eu">Me conhecer</a> para comparar o seu jeito com o de {nome}.</p>
      )}

      {mostrandoPerguntas ? (
        <div className="perguntas-retrato">
          <p className="nota-lateral">Pense em como {nome} costuma ser, na maior parte do tempo. Responda o que souber; pode pular.</p>
          {ITENS_RETRATO.map((it, i) => (
            <fieldset key={it.texto} className="item-q">
              <legend>{nome}: {it.texto.charAt(0).toLowerCase() + it.texto.slice(1)}</legend>
              <div className="opcoes-q opcoes-5">
                {[1, 2, 3, 4, 5].map((v) => (
                  <label key={v} className={r.respostas[i] === v ? 'marcada' : ''}>
                    <input type="radio" name={`ret-${p.id}-${i}`} value={v} checked={r.respostas[i] === v} onChange={() => responder(i, v)} aria-label={`${v}, ${ESCALA_RETRATO[v - 1]}`} />
                    <span aria-hidden="true">{v}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <p className="nota-lateral">1 = {ESCALA_RETRATO[0]} · 5 = {ESCALA_RETRATO[4]}. Frases da versão de observador do BFI-2-XS (Soto e John, 2017).</p>
          <button type="button" className="botao-secundario" onClick={() => setAbrir(false)}>Fechar as frases</button>
        </div>
      ) : (
        <button type="button" className={respondidas ? 'botao-secundario' : 'botao'} onClick={() => setAbrir(true)}>
          {respondidas === 0 ? `Fazer o retrato de ${nome} (2 minutos)` : respondidas < ITENS_RETRATO.length ? 'Continuar as frases' : 'Rever as frases'}
        </button>
      )}
    </section>
  );
}

const RESULTADOS: { id: NonNullable<Previsao['resultado']>; rotulo: string }[] = [
  { id: 'acertei', rotulo: 'Acertei' },
  { id: 'quase', rotulo: 'Quase' },
  { id: 'errei', rotulo: 'Errei' },
];

/** Jogo "Prever e conferir": antes da conversa, a previsão; depois, o que a pessoa disse. */
export function PreverConferir({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const [pergunta, setPergunta] = useState('');
  const [previsao, setPrevisao] = useState('');
  const [resposta, setResposta] = useState<Record<string, string>>({});
  const lista = [...(p.previsoes ?? [])].sort((a, b) => +new Date(b.em) - +new Date(a.em));
  const abertas = lista.filter((v) => !v.resultado);
  const conferidas = lista.filter((v) => v.resultado);
  const pr = precisao(p);
  const nome = p.nome.split(/\s+/)[0];
  const sugeridas = PERGUNTAS_PREVER.map((q) => q.replace('dela(e)', `de ${nome}`).replace('ela(e)', nome))
    .filter((q) => !lista.some((v) => v.pergunta === q)).slice(0, 3);

  async function prever(e: FormEvent) {
    e.preventDefault();
    if (!pergunta.trim() || !previsao.trim()) return;
    await salvar({ ...p, previsoes: [...(p.previsoes ?? []), { id: novoId(), pergunta: pergunta.trim(), previsao: previsao.trim(), em: new Date() }] });
    setPergunta('');
    setPrevisao('');
    tocar('toque');
  }

  async function conferir(v: Previsao, resultado: NonNullable<Previsao['resultado']>) {
    await salvar({
      ...p,
      previsoes: (p.previsoes ?? []).map((x) => (x.id === v.id ? { ...x, resultado, resposta: (resposta[v.id] ?? '').trim() || undefined, conferidaEm: new Date() } : x)),
    });
    tocar(resultado === 'errei' ? 'erro' : 'acerto');
    if (resultado === 'acertei') void celebrar();
  }

  return (
    <section className="painel prever" aria-labelledby="t-prever">
      <div className="plano-topo">
        <h2 id="t-prever" className="sobretitulo">Prever e conferir</h2>
        <span className="nota-lateral">{pr.taxa === null ? 'nenhuma conferida' : `${pr.taxa}% de acerto em ${pr.conferidas}`}</span>
      </div>
      <p className="nota-lateral">Antes de falar com {nome}, preveja a resposta. Depois, confira. É assim que se treina entender os outros.</p>
      {pr.taxa !== null && (
        <div className="medidor-prever" aria-hidden="true"><span style={{ width: `${pr.taxa}%` }} /></div>
      )}

      <form onSubmit={prever}>
        {sugeridas.length > 0 && (
          <div className="filtros">
            {sugeridas.map((q) => (
              <button key={q} type="button" className={`filtro${pergunta === q ? ' ativo' : ''}`} onClick={() => setPergunta(q)}>{q}</button>
            ))}
          </div>
        )}
        <label className="rotulo" htmlFor="prev-perg">O que você quer prever</label>
        <input id="prev-perg" type="text" value={pergunta} onChange={(e) => setPergunta(e.target.value)} placeholder={`Ex.: o que ${nome} vai querer fazer no sábado?`} autoComplete="off" />
        <label className="rotulo" htmlFor="prev-prev">Sua previsão</label>
        <input id="prev-prev" type="text" value={previsao} onChange={(e) => setPrevisao(e.target.value)} placeholder="O que você acha que vai ouvir" autoComplete="off" />
        <div className="acoes"><button className="botao" type="submit" disabled={!pergunta.trim() || !previsao.trim()}>Guardar previsão</button></div>
      </form>

      {abertas.length > 0 && (
        <>
          <h3 className="titulo-pequeno">Para conferir</h3>
          <ul className="lista-previsoes">
            {abertas.map((v) => (
              <li key={v.id}>
                <span><strong>{v.pergunta}</strong> Você previu: “{v.previsao}”</span>
                <label className="escondido" htmlFor={`resp-${v.id}`}>O que {nome} disse</label>
                <input id={`resp-${v.id}`} type="text" value={resposta[v.id] ?? ''} onChange={(e) => setResposta({ ...resposta, [v.id]: e.target.value })} placeholder={`O que ${nome} disse (opcional)`} />
                <div className="filtros">
                  {RESULTADOS.map((rr) => (
                    <button key={rr.id} type="button" className={`filtro resultado-${rr.id}`} onClick={() => conferir(v, rr.id)}>{rr.rotulo}</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {conferidas.length > 0 && (
        <details className="perguntas">
          <summary>Conferidas ({conferidas.length})</summary>
          <ul className="lista-previsoes conferidas">
            {conferidas.map((v) => (
              <li key={v.id} className={`res-${v.resultado}`}>
                <span><strong>{v.pergunta}</strong> Previsto: “{v.previsao}”{v.resposta ? ` · Resposta: “${v.resposta}”` : ''}</span>
                <span className="etiqueta-hoje">{RESULTADOS.find((x) => x.id === v.resultado)!.rotulo}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
