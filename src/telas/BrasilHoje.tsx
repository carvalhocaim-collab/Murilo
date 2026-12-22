import { Capitulos, Partes } from '../componentes/Dividir';
import { useEffect, useRef, useState } from 'react';
import { Escrita } from '../componentes/Escrita';
import { PerguntarCoruja } from '../componentes/PerguntarCoruja';
import { LegendaSelos, Selo } from '../componentes/Selo';
import { SessaoCartoes } from '../componentes/SessaoCartoes';
import { aulaPorId, temaBrasilPorId, temaEnemPorId, temasBrasil, type TemaBrasil } from '../conteudo';
import { dataConferida, ELEMENTOS, numerosVelhos, pedidoCritica, SISTEMA_CRITICA } from '../dados/brasil';
import { explicarErro, iaDoClaude, lerChave, perguntarCoruja } from '../dados/coruja';
import { useEstado } from '../dados/estado';
import { dataHora } from '../formatos';
import { TextoCoruja } from './CorujaTela';
import { NaoEncontrado } from './Modulo';
import './brasil.css';

/** Temas previstos, mostrados sem link para ficar claro o que ainda falta. */
const PROXIMOS = ['Contas públicas e juros', 'Trabalho', 'Saúde e SUS', 'Saneamento e moradia', 'Meio ambiente', 'Corrupção e instituições', 'Desinformação'];

export function BrasilHoje({ id }: { id?: string }) {
  if (!id) return <ListaTemas />;
  const t = temaBrasilPorId.get(id);
  return t ? <Tema t={t} key={t.id} /> : <NaoEncontrado />;
}

function ListaTemas() {
  const { estados, versoes } = useEstado();
  return (
    <div className="pagina">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Brasil hoje</span>
        <h1>Os problemas do país e o que pode ser feito</h1>
        <p className="subtitulo">
          Cada tema mostra os números com fonte e data, o que é fato e o que está em debate, e soluções de lados
          políticos diferentes. No fim, você escreve a sua.
        </p>
      </header>
      <ul className="grade-temas">
        {temasBrasil.map((t) => {
          const estudados = t.cartoes.filter((c) => estados.has(c.id)).length;
          const escreveu = versoes(`brasil:${t.id}`, 'exercicio').length > 0;
          return (
            <li key={t.id}>
              <a href={`#/brasil/${t.id}`} className="cartao-tema">
                <strong>{t.titulo}</strong>
                <span>{t.pergunta}</span>
                <span className="nota-lateral">
                  {estudados === 0 ? `${t.cartoes.length} cartões` : `${estudados} de ${t.cartoes.length} cartões estudados`}
                  {escreveu && ' · sua proposta está guardada'}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p><a href="#/direitos">Direitos e leis</a>: o que você pode exigir e quem cobrar em cada um destes problemas.</p>
      <p className="nota-lateral">Próximos temas: {PROXIMOS.join(', ').toLowerCase().replace('sus', 'SUS')}.</p>
      <section className="painel" aria-labelledby="t-como-ler">
        <h2 id="t-como-ler" className="titulo-secao">Como ler esta área</h2>
        <ul className="lista">
          <li>O app não diz em quem votar nem qual lado está certo. Ele mostra o que cada lado defende e o que as pesquisas acharam.</li>
          <li>Dados ajudam a saber se uma medida funciona. Decidir o que é justo também depende de valores, e aí pessoas sérias discordam.</li>
          <li>Os números envelhecem. Cada tema mostra a data da conferência e o link para você verificar.</li>
        </ul>
      </section>
    </div>
  );
}

function Fontes({ t, ids }: { t: TemaBrasil; ids: string[] }) {
  return (
    <span className="fonte-brasil">
      {ids.length > 1 ? 'Fontes: ' : 'Fonte: '}
      {ids.map((id, i) => {
        const f = t.fontes.find((x) => x.id === id)!;
        return (
          <span key={id}>
            {i > 0 && '; '}
            <a href={f.url} target="_blank" rel="noreferrer">{f.nome}</a>
          </span>
        );
      })}
    </span>
  );
}

function Tema({ t }: { t: TemaBrasil }) {
  const { versoes } = useEstado();
  const modulo = `brasil:${t.id}`;
  const antes = versoes(modulo, 'abertura')[0];
  return (
    <div className="pagina estreita">
      <a href="#/brasil" className="voltar">‹ Brasil hoje</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Brasil hoje</span>
        <h1>{t.titulo}</h1>
        <p className="subtitulo">{t.resumo}</p>
      </header>
      <p className="aviso-pequeno">Escrito pelo Claude, com números conferidos nas fontes em {dataConferida(t.conferido)}. Ainda a revisar por você.</p>
      {numerosVelhos(t.conferido, new Date()) && (
        <p className="aviso" role="status">Estes números já têm alguns meses. Abra as fontes para ver se saiu um dado mais novo.</p>
      )}

      <Partes seguir chave={`brasil:${t.id}`} rotulo="Passos do tema" partes={[
        { id: 'numeros', nome: 'Números', conteudo: <>
      <section className="painel painel-faixa">
        <span className="sobretitulo">Antes de ler</span>
        <p className="pergunta-grande">{t.pergunta}</p>
        <Escrita modulo={modulo} tipo="abertura" linhas={3} rotulo="O que você acha hoje? Escreva em duas ou três linhas. No fim você compara." />
      </section>

      <section aria-labelledby="t-numeros">
        <h2 id="t-numeros" className="titulo-secao">O problema em números</h2>
        <ul className="numeros-brasil">
          {t.numeros.map((n) => (
            <li key={n.valor} className="painel">
              <strong>{n.valor}</strong>
              <span>{n.texto}</span>
              <span className="nota-lateral">Ano do dado: {n.ano}</span>
              <Fontes t={t} ids={[n.fonte]} />
            </li>
          ))}
        </ul>
        <div className="cuidado cuidado-numeros">
          <p><strong>Cuidado ao ler.</strong> {t.cuidado}</p>
          {t.cuidadoFontes && <Fontes t={t} ids={t.cuidadoFontes} />}
        </div>
      </section>

</> },
        { id: 'causas', nome: 'Causas', conteudo: <>
      <section aria-labelledby="t-causas">
        <h2 id="t-causas" className="titulo-secao">Por que acontece</h2>
        <ul className="causas-brasil">
          {t.causas.map((c) => (
            <li key={c.titulo} className="painel">
              <span className={`etiqueta-causa causa-${c.tipo}`}>{c.tipo === 'fato' ? 'Fato' : 'Em debate'}</span>
              <h3>{c.titulo}</h3>
              <p className="texto-leitura">{c.texto}</p>
              {c.fonte && <Fontes t={t} ids={[c.fonte]} />}
            </li>
          ))}
        </ul>
      </section>

</> },
        { id: 'solucoes', nome: 'Soluções', conteudo: <>
      <section aria-labelledby="t-solucoes">
        <h2 id="t-solucoes" className="titulo-secao">Soluções em disputa</h2>
        <p className="nota-lateral">O selo diz o quanto as pesquisas apoiam que a medida funciona. Ele não diz se ela é justa.</p>
        {t.recente && (
          <div className="cuidado cuidado-numeros">
            <p><strong>Mudou há pouco.</strong> {t.recente.texto}</p>
            <Fontes t={t} ids={[t.recente.fonte]} />
          </div>
        )}
        <Capitulos
          itens={t.solucoes.map((s) => ({
            id: s.nome,
            titulo: s.nome,
            conteudo: (
              <div className="solucao-brasil">
              <p><Selo selo={s.selo} /></p>
              <p className="texto-leitura">{s.ideia}</p>
              <dl>
                <div><dt>Quem defende e quem critica</dt><dd>{s.quem}</dd></div>
                <div><dt>O que as pesquisas acharam</dt><dd>{s.evidencia}</dd></div>
                <div><dt>Custo</dt><dd>{s.custo}</dd></div>
                <div><dt>Limites e críticas</dt><dd>{s.critica}</dd></div>
              </dl>
              <Fontes t={t} ids={s.fontes} />
              </div>
            ),
          }))}
        />
        <LegendaSelos />
      </section>

</> },
        { id: 'vez', nome: 'Sua vez', conteudo: <>
      <SuaVez t={t} />

      {antes && (
        <div className="citacao">
          <span className="sobretitulo">Você pensava assim antes de ler</span>
          <p className="texto-leitura pre">{antes.texto}</p>
        </div>
      )}

</> },
        { id: 'lembrar', nome: 'Lembrar', conteudo: <>
      <section aria-labelledby="t-cartoes-brasil">
        <h2 id="t-cartoes-brasil" className="titulo-secao">Lembrar sem olhar</h2>
        <SessaoCartoes id="t-cartoes-brasil" cartoes={t.cartoes} rotuloBotao="Estudar os cartões deste tema" />
      </section>

      <section className="painel" aria-labelledby="t-alem-brasil">
        <h2 id="t-alem-brasil" className="titulo-secao">Para entender melhor</h2>
        <p className="ligacoes">
          {t.ligacoes.aulas.map((a) => (
            <a key={a} href={`#/aula/${a}`} className="etiqueta etiqueta-aula">Aula: {aulaPorId.get(a)?.nome}</a>
          ))}
          {t.ligacoes.temas.map((x) => (
            <a key={x} href={`#/enem/tema/${x}`} className="etiqueta etiqueta-enem">ENEM: {temaEnemPorId.get(x)?.titulo}</a>
          ))}
        </p>
        <PerguntarCoruja tipo="brasil" id={t.id} texto="Tirar dúvidas deste tema com a Coruja" />
        <PerguntarCoruja tipo="brasil" id={`${t.id}/debater`} texto="Debater este tema com a Coruja" />
      </section>
</> },
      ]} />
    </div>
  );
}

/** A proposta do estudante e a crítica da Coruja sobre a última versão salva. */
function SuaVez({ t }: { t: TemaBrasil }) {
  const { versoes, escrever } = useEstado();
  const modulo = `brasil:${t.id}`;
  const proposta = versoes(modulo, 'exercicio')[0];
  // A crítica fica guardada como escrita própria (índice 1), separada das versões da proposta (índice 0).
  const critica = versoes(modulo, 'exercicio', 1)[0];
  const [parcial, setParcial] = useState('');
  const [ocupada, setOcupada] = useState(false);
  const [erro, setErro] = useState('');
  const parar = useRef<AbortController | null>(null);
  useEffect(() => () => parar.current?.abort(), []);

  async function criticar() {
    if (!proposta) return;
    setErro('');
    setParcial('');
    setOcupada(true);
    const controle = new AbortController();
    parar.current = controle;
    try {
      const chave = lerChave();
      if (!chave && !(await iaDoClaude())) throw new Error('Para receber a crítica, ligue a Coruja com a sua chave em Ajustes. Sua proposta já está guardada.');
      const texto = await perguntarCoruja({
        chave,
        sistema: SISTEMA_CRITICA,
        contexto: null,
        historico: [{ papel: 'estudante', texto: pedidoCritica(t, proposta.texto) }],
        aoEscrever: setParcial,
        sinal: controle.signal,
      });
      await escrever(modulo, 'exercicio', 1, texto);
    } catch (e) {
      if (!controle.signal.aborted) setErro(explicarErro(e));
    } finally {
      if (parar.current === controle) {
        setOcupada(false);
        setParcial('');
      }
    }
  }

  const criticaVelha = !!(critica && proposta && proposta.em > critica.em);
  return (
    <section className="painel painel-faixa" aria-labelledby="t-sua-vez">
      <span className="sobretitulo">Sua vez</span>
      <h2 id="t-sua-vez" className="pergunta-grande">{t.intervencao.pergunta}</h2>
      <p className="nota-lateral">{t.intervencao.dica}</p>
      <p>Na redação do ENEM, uma proposta completa tem cinco elementos:</p>
      <ul className="elementos-brasil">
        {ELEMENTOS.map((e) => <li key={e.nome}><strong>{e.nome}.</strong> {e.pergunta}</li>)}
      </ul>
      <Escrita modulo={modulo} tipo="exercicio" linhas={7} rotulo="A sua proposta" />
      <div className="acoes">
        <button type="button" className="botao-secundario" disabled={!proposta || ocupada} onClick={criticar}>
          {ocupada ? 'A Coruja está lendo…' : 'Pedir a crítica da Coruja'}
        </button>
        <span className="nota-lateral">{proposta ? 'Ela lê a última versão salva.' : 'Salve a proposta primeiro.'}</span>
      </div>
      {erro && <p className="erro-coruja" role="alert">{erro}</p>}
      {ocupada && parcial && <div className="balao balao-coruja"><TextoCoruja texto={parcial} /></div>}
      {!ocupada && critica && (
        <div className="balao balao-coruja">
          <span className="nota-lateral">
            Crítica de {dataHora(critica.em)}{criticaVelha && ', sobre uma versão anterior da proposta'}
          </span>
          <TextoCoruja texto={critica.texto} />
          <span className="nota-lateral">A Coruja usa IA e pode errar. Confira os números nas fontes.</span>
        </div>
      )}
    </section>
  );
}
