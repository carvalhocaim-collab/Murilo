import { useEffect, useMemo, useRef, useState } from 'react';
import { aulaDoCartao, direitoDoCartao, moduloPorId, paisDoCartao, pessoaDoCartao, temaBrasilDoCartao, NIVEIS, perguntaARevisar, type CartaoConteudo } from '../conteudo';
import { MODULO_DEFESA } from '../dados/defesa';
import { MODULO_PSI, NIVEIS_PSI } from '../dados/psicologiaRelacoes';
import { MODULO_CAP } from '../dados/capacidades';
import { ehDeLicao, ehErro, ehEscuta, ehFraseMinha, falaDoCartao, linguaDoCartao, linguaPorId } from '../dados/linguas';
import { BotaoOuvir } from './Ouvir';
import { useEstado } from '../dados/estado';
import { novoEstado, previsaoIntervalos, Rating, type Confianca, type Grade } from '../dados/srs';
import { intervalo } from '../formatos';
import { tocar } from '../dados/sons';
import { Coruja } from './Templo';
import { CorrecaoCoruja } from './CorrecaoCoruja';

const CONFIANCAS: { valor: Confianca; rotulo: string }[] = [
  { valor: 1, rotulo: 'Chute' },
  { valor: 2, rotulo: 'Acho que sei' },
  { valor: 3, rotulo: 'Tenho certeza' },
];

const NOTAS: { nota: Grade; rotulo: string; dica: string }[] = [
  { nota: Rating.Again, rotulo: 'Errei', dica: 'não lembrei ou errei o essencial' },
  { nota: Rating.Hard, rotulo: 'Difícil', dica: 'lembrei em parte, com esforço' },
  { nota: Rating.Good, rotulo: 'Bom', dica: 'lembrei o essencial' },
  { nota: Rating.Easy, rotulo: 'Fácil', dica: 'lembrei tudo, sem esforço' },
];

/**
 * Um cartão: primeiro você escreve de memória, depois confere com a referência
 * e marca com honestidade como foi. A nota decide quando o cartão volta.
 */
export function CartaoEstudo({
  cartao,
  onFeito,
  mostrarModulo = false,
}: {
  cartao: CartaoConteudo;
  /** chamado depois de marcar a nota; com "Errei", a sessão põe o cartão de volta no fim */
  onFeito: (nota: Grade) => void;
  mostrarModulo?: boolean;
}) {
  const { estados, ajustes, responderCartao, mudarAjustes } = useEstado();
  const noCaderno = ajustes.caderno;
  const [resposta, setResposta] = useState('');
  const [conferindo, setConferindo] = useState(false);
  const [confianca, setConfianca] = useState<Confianca | undefined>();
  const [salvando, setSalvando] = useState(false);
  const [sugerida, setSugerida] = useState<Grade | null>(null);
  // Depois de marcar a nota, uma faixa sobe do rodapé com o resultado e o botão Continuar.
  const [marcada, setMarcada] = useState<Grade | null>(null);
  const continuar = useRef<HTMLButtonElement>(null);
  const secao = useRef<HTMLElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setResposta('');
    setConferindo(false);
    setConfianca(undefined);
    setMarcada(null);
    setSugerida(null);
    // Cartão novo: volta ao topo dele (com a barra de progresso à vista) sem pular para o campo.
    const topo = secao.current?.getBoundingClientRect().top;
    if (topo !== undefined && topo < 0) window.scrollTo({ top: Math.max(0, window.scrollY + topo - 120) });
    campo.current?.focus({ preventScroll: true });
  }, [cartao.id]);

  useEffect(() => {
    if (conferindo) titulo.current?.focus();
  }, [conferindo]);

  const previsao = useMemo(() => {
    if (!conferindo) return null;
    const agora = new Date();
    return previsaoIntervalos(estados.get(cartao.id) ?? novoEstado(cartao.id, agora), agora, ajustes.retencao);
  }, [conferindo, estados, cartao.id, ajustes.retencao]);

  const aula = aulaDoCartao(cartao);
  const pais = paisDoCartao(cartao);
  const pessoa = pessoaDoCartao(cartao);
  const brasil = temaBrasilDoCartao(cartao);
  const direito = direitoDoCartao(cartao);
  const modulo = moduloPorId.get(cartao.modulo);
  const lingua = linguaPorId.get(linguaDoCartao(cartao.id)!);
  const fala = lingua && falaDoCartao(cartao.id);
  const origem = aula
    ? `Aula · ${aula.nome}`
    : pais
      ? `Mundo · ${pais.nome}`
      : pessoa
        ? `Pessoas da história · ${pessoa.nome}`
        : brasil
        ? `Brasil hoje · ${brasil.titulo}`
        : direito
        ? `Direitos · ${direito}`
        : modulo
        ? `Módulo ${modulo.numero} · ${modulo.titulo}`
        : cartao.modulo === 'relacoes'
          ? 'Relações'
          : cartao.modulo === MODULO_PSI
            ? 'Psicologia das relações'
            : cartao.modulo === MODULO_DEFESA
              ? 'Lidar com manipulação'
            : cartao.modulo === MODULO_CAP
              ? 'Capacidades'
              : lingua
                ? `Línguas · ${lingua.nome}`
                : '';
  const deClaude = !!(aula || pais || pessoa || brasil || direito || cartao.modulo === 'relacoes' || cartao.modulo === MODULO_PSI || cartao.modulo === MODULO_DEFESA || cartao.modulo === MODULO_CAP || (lingua && !ehFraseMinha(cartao.id)));
  const nivel = NIVEIS[cartao.nivel - 1];

  async function marcar(nota: Grade) {
    setSalvando(true);
    try {
      await responderCartao(cartao.id, nota, resposta, confianca);
      tocar(nota === Rating.Again ? 'erro' : 'acerto');
      setMarcada(nota);
    } finally {
      setSalvando(false);
    }
  }

  useEffect(() => {
    if (marcada !== null) continuar.current?.focus();
  }, [marcada]);

  return (
    <>
    <section ref={secao} className="cartao painel painel-faixa" aria-labelledby={`frente-${cartao.id}`}>
      <span className="sobretitulo">
        {mostrarModulo && origem && <>{origem} · </>}
        {pais ? 'História e geografia' : pessoa ? 'Pessoa da história' : cartao.modulo === 'relacoes' ? 'Relações · boas conversas' : cartao.modulo === MODULO_CAP ? 'Português · ortografia' : lingua ? (ehFraseMinha(cartao.id) ? 'Frase que você guardou' : ehErro(cartao.id) ? 'Caderno de erros' : ehEscuta(cartao.id) ? 'Escuta' : ehDeLicao(cartao.id) ? 'Gramática' : 'Frase do baralho') : cartao.modulo === MODULO_PSI ? <>Nível {cartao.nivel} · {NIVEIS_PSI[cartao.nivel - 1].nome}</> : <>Nível {cartao.nivel} · {nivel.nome}</>}
      </span>
      <h2 id={`frente-${cartao.id}`} className="cartao-frente">
        {cartao.frente}
      </h2>
      {lingua && fala && ehEscuta(cartao.id) && <BotaoOuvir texto={fala} lang={lingua.voz} rotulo="Ouvir (pode repetir)" />}
      {perguntaARevisar(cartao) && (
        <p className="aviso-pequeno">
          {deClaude ? 'Escrito pelo Claude, ainda a revisar.' : 'Pergunta escrita a partir da trilha, ainda a revisar.'}
        </p>
      )}

      {!conferindo ? (
        <>
          {noCaderno ? (
            <p className="caderno-aviso">
              Escreva a resposta no seu caderno, de memória e com suas palavras. Depois marque a certeza e confira.
            </p>
          ) : (
            <>
              <label htmlFor={`resp-${cartao.id}`} className="rotulo">
                Sua resposta, de memória e com suas palavras
              </label>
              <textarea
                id={`resp-${cartao.id}`}
                ref={campo}
                rows={5}
                value={resposta}
                onChange={(e) => setResposta(e.target.value)}
              />
            </>
          )}
          <button type="button" className="link-botao" onClick={() => mudarAjustes({ caderno: !noCaderno })}>
            {noCaderno ? 'Prefiro digitar aqui' : 'Prefiro responder no caderno'}
          </button>
          <fieldset className="confianca">
            <legend>Quanta certeza você tem?</legend>
            {CONFIANCAS.map((c) => (
              <label key={c.valor} className={confianca === c.valor ? 'marcada' : ''}>
                <input
                  type="radio"
                  name={`confianca-${cartao.id}`}
                  checked={confianca === c.valor}
                  onChange={() => setConfianca(c.valor)}
                />
                {c.rotulo}
              </label>
            ))}
          </fieldset>
          <div className="acoes">
            <button type="button" className="botao" onClick={() => setConferindo(true)}>
              Conferir
            </button>
            {!resposta.trim() && !noCaderno && (
              <button type="button" className="botao-secundario" onClick={() => setConferindo(true)}>
                Não lembro
              </button>
            )}
            <span className="nota-lateral">A referência só aparece depois da sua tentativa.</span>
          </div>
        </>
      ) : (
        <>
          <div className="comparacao">
            <div>
              <h3 className="sobretitulo" ref={titulo} tabIndex={-1}>
                Você escreveu
              </h3>
              <p className="texto-leitura pre">
                {noCaderno ? <em>(no caderno: compare com a referência ao lado)</em> : resposta.trim() || <em>(sem resposta)</em>}
              </p>
            </div>
            <div>
              <h3 className="sobretitulo">{aula ? 'Referência da aula' : pais || pessoa || lingua ? 'Referência' : 'Referência da trilha'}</h3>
              <p className="texto-leitura pre" lang={lingua?.id}>{cartao.verso}</p>
              {lingua && fala && <BotaoOuvir texto={fala} lang={lingua.voz} />}
            </div>
          </div>
          {!noCaderno && resposta.trim() && <CorrecaoCoruja key={cartao.id} cartao={cartao} resposta={resposta} aoSugerir={setSugerida} />}
          {confianca === 3 && (
            <p className="aviso-pequeno">
              Você marcou “tenho certeza”. Se errou, preste atenção a este: um erro feito com certeza é dos que mais vale revisar.
            </p>
          )}
          <p className="nota-lateral">
            Compare o essencial, não as palavras. Marque com honestidade: é isso que decide quando o cartão volta. Se
            errar, o cartão volta no fim desta sessão até você acertar.
          </p>
          <div className="notas" role="group" aria-label="Como foi?">
            {NOTAS.map((n) => (
              <button
                key={n.nota}
                type="button"
                className={`nota nota-${n.nota}${sugerida === n.nota ? ' nota-sugerida' : ''}`}
                disabled={salvando || marcada !== null}
                onClick={() => marcar(n.nota)}
              >
                <strong>{n.rotulo}{sugerida === n.nota && <span className="escondido"> (sugerida pela Coruja)</span>}</strong>
                <span>{n.dica}</span>
                {previsao && <span className="nota-quando">volta em {intervalo(previsao[n.nota])}</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
    {marcada !== null && <FaixaResposta nota={marcada} intervaloTexto={previsao ? intervalo(previsao[marcada]) : ''} botao={continuar} onContinuar={() => onFeito(marcada)} />}
    </>
  );
}

const FRASES: Record<Grade, { titulo: string; texto: string }> = {
  [Rating.Again]: { titulo: 'Quase. Ele volta já já', texto: 'O cartão volta no fim desta sessão. Errar e conferir é o que faz lembrar.' },
  [Rating.Hard]: { titulo: 'Lembrou, com esforço', texto: 'Esse esforço é o que firma a memória.' },
  [Rating.Good]: { titulo: 'Lembrou!', texto: 'Mais uma pedra no templo.' },
  [Rating.Easy]: { titulo: 'Fácil!', texto: 'Esse já está firme.' },
};

function FaixaResposta({ nota, intervaloTexto, botao, onContinuar }: { nota: Grade; intervaloTexto: string; botao: React.RefObject<HTMLButtonElement | null>; onContinuar: () => void }) {
  const f = FRASES[nota];
  const errou = nota === Rating.Again;
  return (
    <div className={`faixa-resposta ${errou ? 'faixa-erro' : 'faixa-acerto'}`} role="status">
      <div className="faixa-resposta-dentro">
        <Coruja tamanho={52} humor={errou ? 'consolando' : 'feliz'} />
        <div className="faixa-resposta-texto">
          <strong>{f.titulo}</strong>
          <span>{f.texto}{intervaloTexto && !errou ? ` Volta em ${intervaloTexto}.` : ''}</span>
        </div>
        <button type="button" ref={botao} className="botao botao-faixa" onClick={() => { tocar('toque'); onContinuar(); }}>
          Continuar
        </button>
      </div>
    </div>
  );
}
