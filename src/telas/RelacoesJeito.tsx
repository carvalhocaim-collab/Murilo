import { useRef, useState } from 'react';
import { tipoDoArquivo, transcrever } from '../dados/anexo';
import { analisarConversa, dicasConexao, importarConversa, lerArquivoConversa, palpiteRemetente, remetentes, type MensagemWhats, type Remetente } from '../dados/conversaWhats';
import { erroIA, useIA } from '../dados/ia';
import { comLembretes } from '../dados/lembrar';
import {
  adicionarExemplo, descreverEstilo, separarMensagens, juntarPistas, lerEstilo, lerLeitura, pistaParaRetrato, promptLeitura, type FonteExemplo, type PistaJeito,
} from '../dados/jeitoFalar';
import { TRACOS } from '../dados/meConhecer';
import { noAndroid } from '../dados/nativo';
import { novoId, type Pessoa } from '../dados/relacoes';
import { novoRetrato } from '../dados/retrato';
import { tocar } from '../dados/sons';

type Salvar = (p: Pessoa) => Promise<Pessoa>;

const ROTULO_FONTE: Record<FonteExemplo, string> = { texto: 'mensagem', audio: 'áudio', print: 'print' };

/** O jeito de falar da pessoa: exemplos guardados, estilo contado no aparelho, leitura da IA e pistas para confirmar. */
export function JeitoDeFalar({ p, salvar }: { p: Pessoa; salvar: Salvar }) {
  const ia = useIA();
  const nome = p.nome.split(/\s+/)[0];
  const [texto, setTexto] = useState('');
  const [separar, setSeparar] = useState(true);
  const [ocupado, setOcupado] = useState('');
  const [erro, setErro] = useState('');
  const arquivo = useRef<HTMLInputElement>(null);
  const arquivoConversa = useRef<HTMLInputElement>(null);
  const [conversa, setConversa] = useState<{ msgs: MensagemWhats[]; rs: Remetente[]; escolha: string } | null>(null);
  const j = p.jeito;
  const exemplos = j?.exemplos ?? [];
  const estilo = j?.conversa?.estilo ?? lerEstilo(exemplos);
  const frases = estilo ? descreverEstilo(estilo) : [];
  const sugeridas = (j?.pistas ?? []).filter((x) => x.estado === 'sugerida');
  const confirmadas = (j?.pistas ?? []).filter((x) => x.estado === 'confirmada');

  async function guardarTexto(t: string, fonte: FonteExemplo) {
    const partes = fonte === 'texto' && separar ? separarMensagens(t, p.nome) : [t.trim()];
    if (!partes.length) {
      setErro(`Não achei mensagens de ${nome} nesse texto. Se for tudo dela, desmarque “Separar as mensagens”.`);
      return false;
    }
    let novo = j;
    for (const parte of partes) novo = adicionarExemplo(novo, parte, fonte, novoId());
    await salvar({ ...p, jeito: novo });
    tocar('toque');
    return true;
  }

  async function adicionar() {
    if (!texto.trim()) return;
    setErro('');
    if (await guardarTexto(texto, 'texto')) setTexto('');
  }

  async function trazer(f: File) {
    setErro('');
    const tipo = tipoDoArquivo(f);
    try {
      if (tipo === 'audio') {
        setOcupado('Transformando o áudio em texto no seu celular…');
        await guardarTexto(await transcrever(f), 'audio');
      } else if (tipo === 'texto') {
        setTexto((await f.text()).slice(0, 20000));
      } else {
        setErro('Aqui dá para trazer áudios (no app Android) e arquivos de texto. Para prints, use “Responder com a Coruja” e guarde a mensagem de lá.');
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível abrir o arquivo.');
    } finally {
      setOcupado('');
      if (arquivo.current) arquivo.current.value = '';
    }
  }

  async function abrirConversa(f: File) {
    setErro('');
    setOcupado('Lendo a conversa no seu celular…');
    try {
      const msgs = analisarConversa(await lerArquivoConversa(f));
      const rs = remetentes(msgs);
      if (!rs.length) throw new Error('Não reconheci esse arquivo como uma conversa exportada do WhatsApp.');
      setConversa({ msgs, rs, escolha: palpiteRemetente(rs, p.nome) ?? '' });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível abrir a conversa.');
    } finally {
      setOcupado('');
      if (arquivoConversa.current) arquivoConversa.current.value = '';
    }
  }

  async function guardarConversa() {
    if (!conversa?.escolha) return;
    const outros = conversa.rs.filter((r) => r.nome !== conversa.escolha);
    const { resumo, exemplos: amostra } = importarConversa(conversa.msgs, conversa.escolha, novoId, new Date(), outros.length === 1 ? outros[0].nome : undefined);
    const manuais = exemplos.filter((e) => e.fonte !== 'texto' || !amostra.some((a) => a.texto === e.texto)).slice(-10);
    // o que ela contou nas últimas 3 semanas que ainda vai acontecer (ou acabou de acontecer) vira lembrete de perguntar
    const desde = Date.now() - 21 * 864e5;
    const recentes = conversa.msgs.filter((m) => m.quem === conversa.escolha && !m.audio && m.em && +m.em >= desde).map((m) => ({ texto: m.texto, em: m.em! }));
    const { pessoa: comLembrete } = comLembretes(p, recentes, 'conversa', novoId);
    await salvar({ ...comLembrete, jeito: { ...(j ?? { exemplos: [] }), exemplos: [...amostra, ...manuais], conversa: resumo } });
    setConversa(null);
    tocar('acerto');
  }

  async function lerComIA() {
    if (!ia || exemplos.length < 3) return;
    setErro('');
    setOcupado(`A IA está lendo as mensagens de ${nome}…`);
    try {
      const v = await ia.json(promptLeitura(nome, exemplos, estilo), { modelTier: 'default' });
      const r = lerLeitura(v, exemplos, novoId);
      if (!r) throw new Error('A IA não devolveu uma leitura desta vez. Tente de novo.');
      await salvar({ ...p, jeito: { ...(j ?? { exemplos: [] }), leitura: r.leitura, pistas: juntarPistas(j?.pistas ?? [], r.pistas) } });
      tocar('acerto');
    } catch (e) {
      setErro(e instanceof Error && !('status' in e) ? e.message : erroIA(e));
    } finally {
      setOcupado('');
    }
  }

  async function decidir(pista: PistaJeito, estado: 'confirmada' | 'descartada') {
    const pistas = (j?.pistas ?? []).map((x) => (x.id === pista.id ? { ...x, estado } : x));
    let retrato = p.retrato;
    if (estado === 'confirmada') {
      const r = retrato ?? novoRetrato();
      retrato = { ...r, pistas: { ...r.pistas, [pista.traco]: [...(r.pistas[pista.traco] ?? []), pistaParaRetrato(pista)] } };
    }
    await salvar({ ...p, retrato, jeito: { ...(j ?? { exemplos: [] }), pistas } });
    tocar(estado === 'confirmada' ? 'acerto' : 'toque');
  }

  async function tirar(id: string) {
    await salvar({ ...p, jeito: { ...(j ?? { exemplos: [] }), exemplos: exemplos.filter((e) => e.id !== id) } });
  }

  return (
    <section className="painel jeito-falar" aria-labelledby="t-jeito">
      <div className="plano-topo">
        <h2 id="t-jeito" className="sobretitulo">Jeito de falar de {nome}</h2>
        <span className="nota-lateral">{exemplos.length} {exemplos.length === 1 ? 'mensagem' : 'mensagens'}</span>
      </div>
      <p className="nota-lateral">
        Guarde mensagens que {nome} mandou. O app aprende como {nome} escreve, e a Coruja usa isso para sugerir respostas mais naturais. Tudo fica só neste aparelho.
      </p>

      {frases.length > 0 && (
        <div className="estilo-lido">
          <h3 className="titulo-pequeno">Como {nome} escreve</h3>
          <ul>{frases.map((f) => <li key={f}>{f}</li>)}</ul>
          {estilo && estilo.mensagens < 8 && <p className="nota-lateral">Com poucas mensagens a leitura é fraca. Com umas 15 ou mais ela fica bem melhor.</p>}
        </div>
      )}

      {j?.leitura && (
        <div className="leitura-ia">
          <h3 className="titulo-pequeno">Leitura da IA <span className="chip-conf">hipótese</span></h3>
          <p>{j.leitura.resumo}</p>
          {j.leitura.dicas.length > 0 && (
            <>
              <h4 className="titulo-pequeno">Para responder no ritmo de {nome}</h4>
              <ul>{j.leitura.dicas.map((d) => <li key={d}>{d}</li>)}</ul>
            </>
          )}
        </div>
      )}

      {sugeridas.length > 0 && (
        <div className="pistas-jeito">
          <h3 className="titulo-pequeno">Pistas de personalidade para você conferir</h3>
          <p className="nota-lateral">São palpites a partir de poucas frases. Confirme só o que bate com o que você conhece de {nome}: aí a pista entra no Retrato.</p>
          <ul>
            {sugeridas.map((x) => (
              <li key={x.id}>
                <span><strong>{TRACOS[x.traco].nome} {x.direcao === 'alta' ? 'mais alta' : 'mais baixa'}</strong>: “{x.trecho}”. {x.porque}</span>
                <span className="botoes-nota">
                  <button type="button" className="botao-secundario" onClick={() => decidir(x, 'confirmada')}>Bate, guardar</button>
                  <button type="button" className="link-botao" onClick={() => decidir(x, 'descartada')}>Não bate</button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {confirmadas.length > 0 && <p className="nota-lateral">{confirmadas.length} {confirmadas.length === 1 ? 'pista confirmada foi' : 'pistas confirmadas foram'} para o Retrato.</p>}

      {j?.conversa?.meu && (
        <div className="meu-jeito">
          <h3 className="titulo-pequeno">Seu jeito com {nome}: mensagens de mais conexão</h3>
          <p className="nota-lateral">
            Contado na conversa: você começou {j.conversa.meu.iniciativa}% das conversas, {j.conversa.meu.perguntas}% das suas mensagens têm pergunta e elas têm umas {Math.round(j.conversa.meu.minhasPalavras)} palavras (as de {nome}, {Math.round(j.conversa.meu.delaPalavras)}).
          </p>
          <ul>
            {dicasConexao(j.conversa.meu, nome).map((d) => (
              <li key={d.titulo}><strong>{d.titulo}.</strong> {d.texto}{d.exemplo && <span className="caminho-exemplo"> {d.exemplo}</span>}</li>
            ))}
          </ul>
          <p className="nota-lateral">São tendências, não regras: use do seu jeito. Conexão vem de prestar atenção no que a pessoa conta e responder com interesse, não de frases prontas.</p>
        </div>
      )}

      <div className="importar-conversa">
        <h3 className="titulo-pequeno">Conversa inteira do WhatsApp</h3>
        {j?.conversa && !conversa && (
          <p className="nota-lateral">
            Lida em {new Date(j.conversa.importadaEm).toLocaleDateString('pt-BR')}: {j.conversa.mensagens.toLocaleString('pt-BR')} mensagens de {nome}{j.conversa.audios ? ` e ${j.conversa.audios} áudios` : ''}
            {j.conversa.primeira && j.conversa.ultima ? `, de ${new Date(j.conversa.primeira).toLocaleDateString('pt-BR')} a ${new Date(j.conversa.ultima).toLocaleDateString('pt-BR')}` : ''}. O estilo acima vem dela, com mais peso no que é recente.{j.conversa.audios ? ' Os áudios não vêm escritos no arquivo: para o app ler um áudio, use “Trazer áudio” aqui embaixo.' : ''}
          </p>
        )}
        {!conversa ? (
          <>
            <p className="nota-lateral">No WhatsApp: abra a conversa, toque em ⋮, depois em Mais, depois em Exportar conversa, e escolha Sem mídia (com mídia também funciona, só demora mais). Salve o arquivo e escolha aqui. A conversa é lida no celular e o texto inteiro não fica guardado: ficam o estilo e 30 mensagens de exemplo.</p>
            <label className="botao-secundario">
              {j?.conversa ? 'Importar a conversa de novo' : 'Importar conversa do WhatsApp'}
              <input ref={arquivoConversa} type="file" className="escondido" disabled={!!ocupado} accept=".txt,.zip,text/plain,application/zip" onChange={(e) => e.target.files?.[0] && abrirConversa(e.target.files[0])} />
            </label>
          </>
        ) : (
          <fieldset className="escolha-remetente">
            <legend className="rotulo">Quem é {nome} nesta conversa?</legend>
            {conversa.rs.slice(0, 8).map((r) => (
              <label key={r.nome} className="linha-check">
                <input type="radio" name={`rem-${p.id}`} checked={conversa.escolha === r.nome} onChange={() => setConversa({ ...conversa, escolha: r.nome })} />
                {r.nome} <span className="nota-lateral">· {r.mensagens.toLocaleString('pt-BR')} mensagens</span>
              </label>
            ))}
            <div className="acoes">
              <button type="button" className="botao" disabled={!conversa.escolha} onClick={guardarConversa}>Ler as mensagens de {nome}</button>
              <button type="button" className="link-botao" onClick={() => setConversa(null)}>Cancelar</button>
            </div>
          </fieldset>
        )}
      </div>

      <label className="rotulo" htmlFor={`jeito-${p.id}`}>Colar mensagens de {nome}</label>
      <textarea id={`jeito-${p.id}`} rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Cole uma ou várias mensagens, ou um pedaço da conversa do WhatsApp." />
      <label className="linha-check">
        <input type="checkbox" checked={separar} onChange={(e) => setSeparar(e.target.checked)} />
        Separar as mensagens (numa conversa do WhatsApp, fica só o que ela escreveu)
      </label>
      <div className="acoes">
        <button type="button" className="botao" disabled={!texto.trim() || !!ocupado} onClick={adicionar}>Guardar</button>
        <label className="botao-secundario">
          {noAndroid() ? 'Trazer áudio ou arquivo' : 'Trazer arquivo de texto'}
          <input ref={arquivo} type="file" className="escondido" disabled={!!ocupado} accept={noAndroid() ? 'audio/*,.opus,.ogg,text/plain' : 'text/plain'} onChange={(e) => e.target.files?.[0] && trazer(e.target.files[0])} />
        </label>
        {ia && <button type="button" className="botao-secundario" disabled={exemplos.length < 3 || !!ocupado} onClick={lerComIA}>{exemplos.length < 3 ? 'Guarde 3 mensagens para a IA ler' : j?.leitura ? `Ler de novo ${ia.deFora ? 'no Claude' : 'com a IA'}` : ia.deFora ? 'Ler no Claude' : 'Ler com a IA'}</button>}
      </div>
      {ia && exemplos.length >= 3 && <p className="nota-lateral">Para a IA vão só as últimas {Math.min(30, exemplos.length)} mensagens de exemplo, sem CPF, telefone e e-mail. O resto da conversa não sai do celular.</p>}
      {ocupado && <p className="coruja-pensando" role="status">{ocupado}</p>}
      {erro && <p className="nota-lateral" role="alert">{erro}</p>}
      <p className="nota-lateral">Também dá para guardar direto de <a href={`#/responder/${p.id}`}>Responder com a Coruja</a>, com texto, print ou áudio.</p>

      {exemplos.length > 0 && (
        <details className="perguntas">
          <summary>Mensagens guardadas ({exemplos.length})</summary>
          <ul className="exemplos-jeito">
            {[...exemplos].reverse().map((e) => (
              <li key={e.id}>
                <span>{e.texto}</span>
                <span className="nota-lateral">{ROTULO_FONTE[e.fonte]}</span>
                <button type="button" className="chip-x" aria-label="Apagar mensagem" onClick={() => tirar(e.id)}>×</button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <details className="perguntas">
        <summary>O que dá e o que não dá para perceber</summary>
        <ul>
          <li><strong>Dá:</strong> o tamanho das mensagens, a risada, os emojis, as gírias, a pontuação e o tom geral do que está escrito.</li>
          <li><strong>Áudio:</strong> vira texto no próprio celular. O app lê as palavras, mas não ouve a voz: tom, ironia, cansaço ou riso na voz ficam de fora.</li>
          <li><strong>Personalidade:</strong> a forma de escrever dá pistas fracas. Nos estudos, o jeito de escrever se relaciona com os traços, mas pouco, e só com bastante texto (Yarkoni, 2010; Schwartz e colegas, 2013). Por isso as pistas são hipóteses que você confirma.</li>
          <li><strong>Contexto:</strong> uma pessoa escreve diferente com cada um e em cada dia. O que vale é o padrão, não uma mensagem.</li>
        </ul>
      </details>
    </section>
  );
}
