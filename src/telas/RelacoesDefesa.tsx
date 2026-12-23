import { useEffect, useState } from 'react';
import { Capitulos, Partes } from '../componentes/Dividir';
import { Escrita } from '../componentes/Escrita';
import { Fontes as FontesDe } from '../componentes/Fontes';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { LegendaSelos, Selo } from '../componentes/Selo';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { dataConferida } from '../dados/brasil';
import {
  CARTOES_DEFESA, CASOS_REAIS, CENAS, DEFESA_CONFERIDA, ESPELHO, FONTES_DEFESA, GRUPOS_TATICA, JOGO, LEIS_LIDAS,
  MODULO_DEFESA, nomeDaTatica, PASSOS_DEBATE, PERGUNTAS_DEFESA, RAJADA, TATICAS, type Tatica,
} from '../dados/defesa';
import './direitos.css';
import './defesa.css';

const Fontes = ({ ids }: { ids: string[] }) => <FontesDe t={{ fontes: FONTES_DEFESA }} ids={ids} />;

/** #/relacoes/defesa. O conteúdo vem de src/dados/defesa.ts. */
export function Defesa() {
  return (
    <div className="pagina estreita">
      <a className="voltar" href="#/relacoes">‹ Relações</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Relações · Defesa</span>
        <h1>Lidar com manipulação</h1>
        <p className="subtitulo">Reconhecer a jogada, responder com calma e não virar o que você critica.</p>
      </header>
      <p className="aviso-pequeno">Escrito pelo Claude, com fontes abertas em {dataConferida(DEFESA_CONFERIDA)}. Ainda a revisar por você.</p>
      <Partes chave="relacoes:defesa" rotulo="Partes desta página" partes={[
        { id: 'reconhecer', nome: 'Reconhecer', conteudo: <Reconhecer /> },
        { id: 'treinar', nome: 'Treinar', conteudo: <Treinar /> },
        { id: 'debate', nome: 'No debate', conteudo: <NoDebate /> },
        { id: 'leis', nome: 'As 48 Leis', conteudo: <Leis /> },
        { id: 'frases', nome: 'Minhas frases', conteudo: <Frases /> },
      ]} />
      <PerguntarCoruja tipo="defesa" id="geral" texto="Tirar dúvidas com a Coruja" />
      <Ajuda />
    </div>
  );
}

function Ajuda() {
  return (
    <section className="painel" aria-labelledby="t-ajuda-defesa">
      <h2 id="t-ajuda-defesa" className="titulo-secao">Quando não é caso de treino</h2>
      <p>Se há medo, ameaça, controle do seu dinheiro ou do seu celular, ou alguém isola você dos outros, uma boa frase não resolve. Procure alguém de confiança.</p>
      <ul className="lista">
        <li><strong>190</strong>: emergência.</li>
        <li><strong>Ligue 180</strong>: violência contra a mulher, de graça, 24 horas. <Fontes ids={['ligue180']} /></li>
        <li><strong>CVV, 188</strong>: apoio emocional.</li>
      </ul>
      <p className="nota-lateral">Violência psicológica contra a mulher é crime, e a lei cita a manipulação entre os meios. <Fontes ids={['lei']} /></p>
    </section>
  );
}

function FichaTatica({ t }: { t: Tatica }) {
  return (
    <>
      <p className="texto-leitura">{t.parece}</p>
      <p className="frase-defesa"><span className="sobretitulo">Diga</span>“{t.frase}”</p>
      <dl className="ficha-lei">
        <div><dt>O que fazer</dt><dd>{t.fazer}</dd></div>
        <div><dt>Por que funciona</dt><dd>{t.porque}</dd></div>
        <div><dt>Quando pode ser inocente</dt><dd>{t.inocente}</dd></div>
      </dl>
      <p className="nota-selo"><Selo selo={t.selo} /> <span>{t.base} <Fontes ids={t.fontes} /></span></p>
    </>
  );
}

function Reconhecer() {
  return (
    <>
      <section className="painel painel-faixa" aria-labelledby="t-tres">
        <h2 id="t-tres" className="titulo-secao">Convencer ou manipular? Três perguntas</h2>
        <p className="texto-leitura">Tentar mudar a cabeça de alguém é normal. Quem persuade mostra as razões e aceita o não. Quem manipula engana ou aperta. Os filósofos ainda discutem onde fica a linha, mas estas perguntas ajudam:</p>
        <dl className="ficha-lei">{PERGUNTAS_DEFESA.map((p) => <div key={p.nome}><dt>{p.nome}</dt><dd>{p.texto}</dd></div>)}</dl>
        <Fontes ids={['sep']} />
      </section>
      {GRUPOS_TATICA.map((g) => (
        <section key={g.id} aria-labelledby={`t-grupo-${g.id}`}>
          <h2 id={`t-grupo-${g.id}`} className="titulo-secao">{g.nome}</h2>
          <p className="nota-lateral">{g.sobre}</p>
          <Capitulos inicial={null} itens={TATICAS.filter((t) => t.grupo === g.id).map((t) => ({ id: t.id, titulo: t.nome, conteudo: <FichaTatica t={t} /> }))} />
        </section>
      ))}
      <LegendaSelos />
    </>
  );
}

function Treinar() {
  const [i, setI] = useState(0);
  const [tatica, setTatica] = useState<string | null>(null);
  const [resposta, setResposta] = useState<number | null>(null);
  const [acertos, setAcertos] = useState({ tatica: 0, resposta: 0 });
  const c = CENAS[i];

  function escolherTatica(o: string) {
    setTatica(o);
    if (o === c.certa) setAcertos((a) => ({ ...a, tatica: a.tatica + 1 }));
  }
  function escolherResposta(n: number) {
    setResposta(n);
    if (c.respostas[n].boa) setAcertos((a) => ({ ...a, resposta: a.resposta + 1 }));
  }
  function seguir(proxima: number) {
    setI(proxima);
    setTatica(null);
    setResposta(null);
  }

  return (
    <>
      <section className="painel painel-faixa treino-defesa" aria-labelledby="t-cenas">
        <span className="sobretitulo">Treino</span>
        <h2 id="t-cenas" className="titulo-secao">Que jogada é essa?</h2>
        {!c ? (
          <div className="resposta-quem" role="status">
            <p>Você reconheceu {acertos.tatica} de {CENAS.length} situações e escolheu a melhor resposta em {acertos.resposta}.</p>
            <p>Três delas não eram manipulação. Se você marcou tática nessas, cuidado: ver jogo em tudo também atrapalha.</p>
            <button type="button" className="botao-secundario" onClick={() => { seguir(0); setAcertos({ tatica: 0, resposta: 0 }); }}>Fazer de novo</button>
          </div>
        ) : (
          <>
            <p className="nota-lateral">{i + 1} de {CENAS.length} · {c.onde}. Cenas inventadas.</p>
            <p className="pergunta-grande">{c.fala}</p>
            <div className="opcoes-quem" role="group" aria-label="Que jogada é essa?">
              {c.opcoes.map((o) => (
                <button key={o} type="button" disabled={!!tatica} onClick={() => escolherTatica(o)}
                  className={`opcao-quem ${tatica && o === c.certa ? 'certa' : ''} ${tatica === o && o !== c.certa ? 'errada' : ''}`}>
                  {nomeDaTatica(o)}
                </button>
              ))}
            </div>
            {tatica && (
              <div className="resposta-quem">
                <p role="status"><strong>{tatica === c.certa ? 'Isso.' : `Era: ${nomeDaTatica(c.certa)}.`}</strong> {c.porque}</p>
                <h3>E o que você faria?</h3>
                <div className="opcoes-quem" role="group" aria-label="O que você faria?">
                  {c.respostas.map((r, n) => (
                    <button key={r.texto} type="button" disabled={resposta !== null} onClick={() => escolherResposta(n)}
                      className={`opcao-quem ${resposta !== null && r.boa ? 'certa' : ''} ${resposta === n && !r.boa ? 'errada' : ''}`}>
                      {r.texto}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {resposta !== null && (
              <div className="resposta-quem" role="status">
                <p>{c.respostas[resposta].efeito}</p>
                {!c.respostas[resposta].boa && <p><strong>A melhor aqui:</strong> {c.respostas.find((r) => r.boa)!.efeito}</p>}
                <button type="button" className="botao" onClick={() => seguir(i + 1)}>{i + 1 < CENAS.length ? 'Próxima' : 'Ver resultado'}</button>
              </div>
            )}
          </>
        )}
      </section>
      <section className="painel" aria-labelledby="t-treino-coruja">
        <h2 id="t-treino-coruja" className="titulo-secao">Treinar de verdade, com a Coruja</h2>
        <p>Ela faz o papel de quem corta e fala sem parar. Você responde, e ela sai do papel para dizer o que funcionou. Escreva o tema e mande “começar”.</p>
        <a className="botao" href="#/coruja/defesa/treino/debater">Começar um debate difícil</a>
      </section>
    </>
  );
}

const INTERVALO_RAJADA = 1800;

function Rajada() {
  const { falas, tema } = RAJADA;
  const [vistas, setVistas] = useState(0);
  const [escolha, setEscolha] = useState<number | null>(null);
  const rodando = vistas > 0 && vistas < falas.length;
  useEffect(() => {
    if (!rodando) return;
    const t = setTimeout(() => setVistas((n) => n + 1), INTERVALO_RAJADA);
    return () => clearTimeout(t);
  }, [vistas, rodando]);
  const fim = vistas === falas.length;

  return (
    <section className="painel painel-faixa" aria-labelledby="t-rajada">
      <span className="sobretitulo">Treino</span>
      <h2 id="t-rajada" className="titulo-secao">Aguente a rajada</h2>
      <p>{tema}</p>
      {vistas === 0 ? (
        <button type="button" className="botao" onClick={() => setVistas(1)}>Começar</button>
      ) : (
        <>
          <p role="status"><strong>{fim ? 'Acabou. A qual você responde primeiro?' : 'Só escute. Não dá para responder a tudo.'}</strong></p>
          <div className="opcoes-quem" role="group" aria-label="Falas do outro lado">
            {falas.slice(0, vistas).map((f, n) => (
              <button key={f.texto} type="button" disabled={!fim || escolha !== null} onClick={() => setEscolha(n)}
                className={`opcao-quem fala-rajada ${escolha !== null && f.boa ? 'certa' : ''} ${escolha === n && !f.boa ? 'errada' : ''}`}>
                {f.texto}
              </button>
            ))}
          </div>
          {escolha !== null && (
            <div className="resposta-quem" role="status">
              <p>{falas[escolha].efeito}</p>
              {!falas[escolha].boa && <p><strong>Melhor começo:</strong> “{falas.find((f) => f.boa)!.texto}” {falas.find((f) => f.boa)!.efeito.replace('Boa escolha. ', '')}</p>}
              <p>Agora diga em voz alta: “Foram sete coisas. Vou responder a uma.” E responda, devagar.</p>
              <button type="button" className="botao-secundario" onClick={() => { setVistas(0); setEscolha(null); }}>Fazer de novo</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function NoDebate() {
  return (
    <>
      <section aria-labelledby="t-passos-debate">
        <h2 id="t-passos-debate" className="titulo-secao">Quando a pessoa corta e não para de falar</h2>
        <ol className="caminho-lei">{PASSOS_DEBATE.map((p) => <li key={p.nome}><strong>{p.nome}</strong><p className="texto-leitura">{p.texto}</p></li>)}</ol>
        <p className="nota-lateral">Mostrar os fatos ou expor a técnica ajudou o público em seis experimentos sobre ciência, e ficar calado foi pior. <Fontes ids={['refutar']} /> Os outros passos são conselho prático. <Fontes ids={['gish']} /></p>
      </section>
      <Rajada />
      <section aria-labelledby="t-casos-reais">
        <h2 id="t-casos-reais" className="titulo-secao">Dois casos reais, com a mesma régua</h2>
        <p className="nota-lateral">Um de cada campo político, e só com o que a própria pessoa admitiu em público. O app não diz em quem votar.</p>
        <Capitulos inicial={null} itens={CASOS_REAIS.map((c) => ({
          id: c.quem, titulo: c.quem, sobre: c.quando,
          conteudo: (
            <>
              <p className="texto-leitura">{c.fato}</p>
              <dl className="ficha-lei">
                <div><dt>A jogada</dt><dd>{nomeDaTatica(c.tatica)}</dd></div>
                <div><dt>O que ele responde</dt><dd>{c.outroLado}</dd></div>
                <div><dt>Limite</dt><dd>{c.limite}</dd></div>
              </dl>
              <Fontes ids={c.fontes} />
            </>
          ),
        }))} />
      </section>
      <section className="painel" aria-labelledby="t-contar">
        <h2 id="t-contar" className="titulo-secao">Assista e conte</h2>
        <p>Escolha dez minutos de um debate e conte para os dois lados, inclusive o seu preferido: quantas vezes cada um cortou, quantas perguntas ficaram sem resposta e quantas afirmações vieram com fonte.</p>
        <Escrita modulo={MODULO_DEFESA} tipo="exercicio" indice={0} rotulo="O que você contou, e o que te surpreendeu" linhas={6} />
      </section>
    </>
  );
}

function Leis() {
  return (
    <>
      <section className="painel" aria-labelledby="t-livro-leis">
        <h2 id="t-livro-leis" className="titulo-secao">Como ler este livro</h2>
        <p className="texto-leitura">“As 48 Leis do Poder”, de Robert Greene, saiu em 1998 e vendeu mais de 1,2 milhão de cópias só nos Estados Unidos. Ele fala com quem quer usar as jogadas. Aqui a leitura é ao contrário: como reconhecer cada uma. O próprio Greene diz que só quatro ou cinco leis são abertamente manipuladoras.</p>
        <Fontes ids={['leis']} />
      </section>
      <section aria-labelledby="t-dez-leis">
        <h2 id="t-dez-leis" className="titulo-secao">Dez leis, do lado de quem se defende</h2>
        <p className="nota-lateral">Resumos com palavras nossas, e não o texto do livro. <Fontes ids={['listaleis']} /></p>
        <Capitulos inicial={null} itens={LEIS_LIDAS.map((l) => ({
          id: String(l.numero), titulo: l.ideia.replace(/\.$/, ''), sobre: `Lei ${l.numero}`,
          conteudo: <dl className="ficha-lei"><div><dt>Como se defender</dt><dd>{l.defesa}</dd></div><div><dt>Crítica</dt><dd>{l.critica}</dd></div></dl>,
        }))} />
      </section>
      <section aria-labelledby="t-jogo">
        <h2 id="t-jogo" className="titulo-secao">O mundo virou um jogo de poder?</h2>
        <div className="painel">
          <h3>O que apoia</h3>
          <ul className="lista">{JOGO.aFavor.map((x) => <li key={x.texto}>{x.texto} <Fontes ids={x.fontes} /></li>)}</ul>
          <h3>O que pesa contra</h3>
          <ul className="lista">{JOGO.contra.map((x) => <li key={x.texto}>{x.texto} <Fontes ids={x.fontes} /></li>)}</ul>
        </div>
      </section>
      <section className="painel" aria-label="A sua posição">
        <Escrita modulo={MODULO_DEFESA} tipo="exercicio" indice={1} rotulo="E você: a vida social é um jogo de poder? Em que situações sim, e em quais não? O que mudaria a sua opinião?" linhas={7} />
        <p><a href="#/rascunho">Compare com as ideias da Filosofia do Rascunho</a></p>
      </section>
    </>
  );
}

function Frases() {
  return (
    <>
      <section className="painel painel-faixa" aria-labelledby="t-frases">
        <h2 id="t-frases" className="titulo-secao">Deixe a resposta pronta</h2>
        <p>Na hora, a cabeça trava. Decidir antes, no formato “quando acontecer isto, eu faço aquilo”, ajuda a cumprir o que se planejou: foi o resultado de uma revisão com 94 testes. <Fontes ids={['planos']} /></p>
        <p className="frase-defesa">Quando alguém me cortar pela segunda vez, eu digo: “Vou terminar a frase e depois te escuto.”</p>
        <Escrita modulo={MODULO_DEFESA} tipo="exercicio" indice={2} rotulo="Escreva três frases suas: “Quando…, eu digo…”" linhas={7} />
      </section>
      <section className="painel" aria-labelledby="t-espelho">
        <h2 id="t-espelho" className="titulo-secao">E eu, faço isso?</h2>
        <p className="nota-lateral">Quase todo mundo faz alguma destas, muitas vezes sem perceber. Pense em silêncio: nada aqui é guardado.</p>
        <ul className="lista">{ESPELHO.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section aria-labelledby="t-cartoes-defesa">
        <h2 id="t-cartoes-defesa" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-defesa" cartoes={CARTOES_DEFESA} />
      </section>
    </>
  );
}
