import { useRef, useState } from 'react';
import { Partes } from '../componentes/Dividir';
import { Escrita } from '../componentes/Escrita';
import { Fontes as FontesDe } from '../componentes/Fontes';
import { dataConferida, numerosVelhos } from '../dados/brasil';
import {
  AFIRMACOES, CONFERIDO, DESEJOS, DIAS_PARA_RELER, FONTES, MODULO_MUDAR, VEREDITOS,
  ideiasGuardadas, resultado, type Desejo, type Ideia, type RespostaConferir, type Veredito,
} from '../dados/conferir';
import { useEstado } from '../dados/estado';
import { dataHora } from '../formatos';
import './direitos.css';

const Fontes = ({ ids }: { ids: string[] }) => <FontesDe t={{ fontes: FONTES }} ids={ids} />;

/** #/politica/conferir: três práticas para pensar sem virar torcida. Os textos ficam em src/dados/conferir.ts. */
export function Conferir() {
  return (
    <div className="pagina estreita">
      <a href="#/materia/politica" className="voltar">‹ Política</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Política</span>
        <h1>Conferir antes de torcer</h1>
        <p className="subtitulo">Três práticas para discordar sem odiar: conferir uma frase, conversar com quem pensa diferente e saber o que faria você mudar.</p>
      </header>
      <Partes chave="politica:conferir" rotulo="Partes desta página" partes={[
        { id: 'conferir', nome: 'Conferir', conteudo: <Jogo /> },
        { id: 'conversa', nome: 'Conversar', conteudo: <Conversa /> },
        { id: 'mudar', nome: 'Mudar de ideia', conteudo: <Mudar /> },
      ]} />
    </div>
  );
}

function Jogo() {
  const [i, setI] = useState(0);
  const [desejo, setDesejo] = useState<Desejo | null>(null);
  const [respostas, setRespostas] = useState<Record<string, RespostaConferir>>({});
  const topo = useRef<HTMLElement>(null);
  const a = AFIRMACOES[i];
  const r = a && respostas[a.id];

  function seguir() {
    setI(i + 1);
    setDesejo(null);
    topo.current?.scrollIntoView();
  }
  function recomecar() {
    setI(0);
    setDesejo(null);
    setRespostas({});
  }

  return (
    <>
      <p className="aviso-pequeno">Escrito pelo Claude e conferido em {dataConferida(CONFERIDO)}. Ainda a revisar por você.</p>
      {numerosVelhos(CONFERIDO, new Date()) && (
        <p className="aviso" role="status">Esta página já tem alguns meses, e a política muda rápido. Abra as fontes antes de usar.</p>
      )}
      <section className="painel painel-faixa" aria-labelledby="t-conferir" ref={topo}>
        <span className="sobretitulo">{a ? `Frase ${i + 1} de ${AFIRMACOES.length}` : 'Resultado'}</span>
        <h2 id="t-conferir" className="titulo-secao">{a ? 'É verdade ou é torcida?' : 'O que o seu desejo fez'}</h2>
        {!a ? <Resultado respostas={respostas} recomecar={recomecar} /> : (
          <>
            <p className="pergunta-grande">“{a.frase}”</p>
            {!desejo && (
              <>
                <p>Antes de julgar, seja sincero: você quer que isso seja verdade?</p>
                <div className="opcoes-quem">
                  {(Object.keys(DESEJOS) as Desejo[]).map((d) => (
                    <button key={d} type="button" className="opcao-quem" onClick={() => setDesejo(d)}>{DESEJOS[d]}</button>
                  ))}
                </div>
              </>
            )}
            {desejo && (
              <>
                <p className="nota-lateral">Você disse: {DESEJOS[desejo].toLowerCase()}.</p>
                <p>E o que os registros mostram?</p>
                <div className="opcoes-quem">
                  {(Object.keys(VEREDITOS) as Veredito[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      disabled={!!r}
                      className={`opcao-quem ${r && v === a.veredito ? 'certa' : ''} ${r?.palpite === v && v !== a.veredito ? 'errada' : ''}`}
                      onClick={() => setRespostas({ ...respostas, [a.id]: { desejo, palpite: v } })}
                    >
                      <strong>{VEREDITOS[v].nome}.</strong> {VEREDITOS[v].texto}
                    </button>
                  ))}
                </div>
              </>
            )}
            {r && (
              <div role="status" className="resposta-quem">
                <p><strong>{r.palpite === a.veredito ? 'Isso.' : `A resposta é: ${VEREDITOS[a.veredito].nome}.`}</strong></p>
                <dl className="ficha-lei">
                  <div><dt>Quem disse</dt><dd>{a.quem}</dd></div>
                  <div><dt>Qual é a prova</dt><dd>{a.prova}</dd></div>
                  <div><dt>O que falta</dt><dd>{a.falta}</dd></div>
                </dl>
                <p><Fontes ids={a.fontes} /></p>
                <button type="button" className="botao" onClick={seguir}>{i + 1 < AFIRMACOES.length ? 'Próxima frase' : 'Ver resultado'}</button>
              </div>
            )}
          </>
        )}
      </section>
      <p className="nota-lateral">Metade das frases costuma agradar um lado, e metade o outro, com a mesma quantidade de verdades e de erros. As suas respostas não ficam guardadas.</p>

      <section className="painel" aria-labelledby="t-sua-frase">
        <h2 id="t-sua-frase" className="titulo-secao">Agora com uma frase sua</h2>
        <p>Pegue algo que você viu esta semana, de preferência algo de que você gostou. É aí que a gente confere menos.</p>
        <ol className="passos-lei">
          <li><strong>Quem disse?</strong> Procure a pessoa e a data, e não só o print.</li>
          <li><strong>Qual é a prova?</strong> Um documento, uma votação, um número com fonte.</li>
          <li><strong>O que falta?</strong> O que a frase deixou de fora, e o que o outro lado responderia.</li>
        </ol>
        <Escrita modulo="direito:conferir" tipo="exercicio" linhas={6} rotulo="A frase, e as três respostas" />
      </section>
    </>
  );
}

function Resultado({ respostas, recomecar }: { respostas: Record<string, RespostaConferir>; recomecar: () => void }) {
  const { acertos, puxados, grupos } = resultado(respostas);
  const erros = AFIRMACOES.length - acertos;
  return (
    <div role="status" className="resposta-quem">
      <p>Você acertou <strong>{acertos} de {AFIRMACOES.length}</strong>.</p>
      <dl className="ficha-lei">
        {(Object.keys(DESEJOS) as Desejo[]).filter((d) => grupos[d].total > 0).map((d) => (
          <div key={d}><dt>{DESEJOS[d]}</dt><dd>{grupos[d].acertos} de {grupos[d].total} certas</dd></div>
        ))}
      </dl>
      <p>
        {erros === 0
          ? 'Nenhum erro desta vez. Tente agora com uma frase de que você gostou, na parte de baixo.'
          : puxados === 0
            ? 'Nenhum dos seus erros foi para o lado que você queria. Desta vez, o desejo não puxou a resposta.'
            : `${puxados} de ${erros} ${erros === 1 ? 'erro foi' : 'erros foram'} para o lado que você queria. É o desejo ajudando a responder, e acontece com todo mundo.`}
      </p>
      <p className="nota-lateral">São só {AFIRMACOES.length} frases: isto é uma pista sobre você, e não uma prova.</p>
      <button type="button" className="botao-secundario" onClick={recomecar}>Fazer de novo</button>
    </div>
  );
}

const ROTEIRO = [
  { nome: 'Peça licença', texto: 'Escolha alguém que você conhece e um assunto só. Se a pessoa não quiser, tudo bem.', fala: '“Queria entender como você pensa sobre isso. Posso perguntar?”' },
  { nome: 'Pergunte pela história', texto: 'Pergunte o que ela viveu, e não só o que ela acha.', fala: '“O que aconteceu para você pensar assim?”' },
  { nome: 'Escute e devolva', texto: 'Repita com as suas palavras até ela dizer que é isso mesmo. Não corrija ainda.', fala: '“Então, para você, o que mais pesa é… Entendi certo?”' },
  { nome: 'Conte a sua história', texto: 'Fale de algo que você viveu e que formou a sua opinião. Pode dizer onde tem dúvida.', fala: '“Comigo foi diferente. Uma vez…”' },
  { nome: 'Pare sem vencer', texto: 'Agradeça e diga uma coisa que você não sabia. Ninguém precisa mudar de lado hoje.', fala: '“Eu não tinha pensado nisso. Valeu por me contar.”' },
];

function Conversa() {
  return (
    <>
      <section aria-labelledby="t-conversa">
        <h2 id="t-conversa" className="titulo-secao">A conversa das duas histórias</h2>
        <p>Um roteiro para falar com alguém que pensa diferente. O objetivo é entender a pessoa, e não ganhar dela.</p>
        <ol className="caminho-lei">
          {ROTEIRO.map((x) => (
            <li key={x.nome}>
              <strong>{x.nome}</strong>
              <p className="texto-leitura">{x.texto}</p>
              <p className="nota-lateral">{x.fala}</p>
            </li>
          ))}
        </ol>
      </section>
      <p className="cuidado"><strong>Quando não fazer.</strong> Se houver ameaça, humilhação ou medo, saia da conversa. Escutar alguém não obriga a aceitar ofensa, nem a concordar.</p>

      <section className="painel" aria-labelledby="t-preparar">
        <h2 id="t-preparar" className="titulo-secao">Antes da conversa</h2>
        <Escrita modulo="direito:conversa" tipo="abertura" linhas={5} rotulo="Explique o que essa pessoa pensa com as razões que ela daria, sem ironia. Não precisa escrever o nome dela." />
      </section>
      <section className="painel" aria-labelledby="t-depois">
        <h2 id="t-depois" className="titulo-secao">Depois da conversa</h2>
        <Escrita modulo="direito:conversa" tipo="exercicio" linhas={5} rotulo="O que ela contou que você não sabia? A sua descrição de antes estava certa?" />
      </section>

      <details className="painel">
        <summary>Isso funciona?</summary>
        <p className="texto-leitura">Em experimentos nos Estados Unidos, conversas sem julgamento, com troca de histórias, diminuíram preconceitos por pelo menos quatro meses. Conversas só com argumentos não tiveram esse efeito.</p>
        <p className="texto-leitura">O efeito foi pequeno, e o tema era preconceito, e não partido. Não achei um teste igual no Brasil.</p>
        <Fontes ids={['conversa']} />
      </details>
    </>
  );
}

function Mudar() {
  const { escritas, escrever } = useEstado();
  const [ideia, setIdeia] = useState('');
  const [prova, setProva] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);
  const ideias = ideiasGuardadas(escritas, new Date());

  async function guardar() {
    setGuardando(true);
    try {
      const indice = Date.now();
      await escrever(MODULO_MUDAR, 'abertura', indice, ideia.trim());
      await escrever(MODULO_MUDAR, 'exercicio', indice, prova.trim());
      setIdeia('');
      setProva('');
      setAviso(`Guardada. Daqui a ${DIAS_PARA_RELER} dias o app lembra você de reler.`);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <section className="painel" aria-labelledby="t-mudar">
        <h2 id="t-mudar" className="titulo-secao">O que me faria mudar de ideia</h2>
        <p>Escolha algo que você defende. Depois escreva que prova faria você mudar. Se nada faria, talvez não seja mais uma ideia, e sim uma torcida.</p>
        <div className="escrita">
          <label htmlFor="mudar-ideia" className="rotulo">O que eu defendo</label>
          <textarea id="mudar-ideia" rows={3} value={ideia} onChange={(e) => { setIdeia(e.target.value); setAviso(''); }} />
          <label htmlFor="mudar-prova" className="rotulo">Eu mudaria de ideia se…</label>
          <textarea id="mudar-prova" rows={3} value={prova} onChange={(e) => { setProva(e.target.value); setAviso(''); }} />
          <div className="acoes">
            <button type="button" className="botao" disabled={guardando || !ideia.trim() || !prova.trim()} onClick={guardar}>Guardar</button>
            <span className="nota-lateral" role="status">{aviso}</span>
          </div>
        </div>
        <p className="nota-lateral">Uma prova boa dá para conferir. “Se me convencerem” não vale; “se o número de tal pesquisa cair” vale.</p>
      </section>
      {ideias.length > 0 && (
        <section aria-labelledby="t-ideias">
          <h2 id="t-ideias" className="titulo-secao">As suas ideias guardadas</h2>
          <div className="leis-direitos">{ideias.map((x) => <UmaIdeia key={x.indice} x={x} />)}</div>
        </section>
      )}
    </>
  );
}

function UmaIdeia({ x }: { x: Ideia }) {
  const { versoes } = useEstado();
  const vencida = x.diasParaReler === 0;
  return (
    <details className="painel lei-direito">
      <summary>
        <strong>{x.ideia}</strong>
        <span className="nota-lateral">{vencida ? 'Hora de reler' : `Reler daqui a ${x.diasParaReler} ${x.diasParaReler === 1 ? 'dia' : 'dias'}`}</span>
      </summary>
      <div className="corpo-lei">
        <p className="nota-lateral">Escrita em {dataHora(x.desde)}.</p>
        <h3>Eu mudaria de ideia se…</h3>
        <p className="texto-leitura pre">{versoes(MODULO_MUDAR, 'exercicio', x.indice)[0]?.texto}</p>
        <Escrita modulo={MODULO_MUDAR} tipo="fechamento" indice={x.indice} linhas={4} rotulo="Relendo hoje: a prova apareceu? Ainda penso assim?" />
      </div>
    </details>
  );
}
