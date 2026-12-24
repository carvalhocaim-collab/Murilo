import { useState, type FormEvent } from 'react';
import { conhecimento, conselhoSilencio, oQueFunciona, sugestaoDoDia, type Aba, type Retorno } from '../dados/caminho';
import { faixaCurta, melhorHoraHoje } from '../dados/horarios';
import { acharDia, comArtigo, comLembretes, lembretesDeHoje, lembretesFuturos, perguntaSobre, quandoTexto } from '../dados/lembrar';
import { falouHoje, marcarFalei, novoId, type Pessoa } from '../dados/relacoes';
import { tocar } from '../dados/sons';

/** Abre a gaveta do melhor horário, na aba Ficha, e rola até ela. */
export function abrirGavetaHorario() {
  const d = document.getElementById('gaveta-horario') as HTMLDetailsElement | null;
  if (!d) return;
  d.open = true;
  d.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Botão "Falei hoje": um toque marca que vocês conversaram. Só guarda a data. */
export function FaleiHoje({ p, salvar, compacto }: { p: Pessoa; salvar: (p: Pessoa) => Promise<unknown> | void; compacto?: boolean }) {
  const feito = falouHoje(p);
  return (
    <button
      type="button"
      className={`falei${feito ? ' feito' : ''}${compacto ? ' compacto' : ''}`}
      aria-pressed={feito}
      aria-label={compacto ? (feito ? `Você falou com ${p.nome} hoje. Tocar desfaz.` : `Marcar que falei com ${p.nome} hoje`) : undefined}
      onClick={() => { tocar('toque'); salvar(marcarFalei(p)); }}
    >
      {feito ? '✓ Falou hoje' : 'Falei hoje'}
    </button>
  );
}

/** O caminho da relação: a sugestão do dia, a melhor hora, o que fazer sem resposta e quanto você já conhece a pessoa. */
export function CaminhoRelacao({ p, salvar, irPara }: { p: Pessoa; salvar: (p: Pessoa) => Promise<unknown> | void; irPara: (a: Aba) => void }) {
  const [copiado, setCopiado] = useState(false);
  const [novo, setNovo] = useState('');
  const [aviso, setAviso] = useState('');
  const c = conhecimento(p);
  const s = conselhoSilencio(p);
  const dia = sugestaoDoDia(p);
  const nome = p.nome.split(/\s+/)[0];
  const hoje = new Date();
  const paraHoje = lembretesDeHoje(p, hoje);
  const futuros = lembretesFuturos(p, hoje).slice(0, 3);
  const funciona = oQueFunciona(p).filter((x) => x.n > 0);
  const avaliadoHoje = (p.retornos ?? []).find((r) => r.texto === dia.texto && new Date(r.em).toDateString() === hoje.toDateString());

  async function avaliar(nota: Retorno['nota']) {
    const r: Retorno = { id: novoId(), tipo: dia.tipo, texto: dia.texto, nota, em: new Date() };
    const lembretes = dia.lembreteId ? (p.lembretes ?? []).map((l) => (l.id === dia.lembreteId ? { ...l, feitoEm: new Date() } : l)) : p.lembretes;
    tocar(nota > 0 ? 'acerto' : 'toque');
    await salvar({ ...p, lembretes, retornos: [...(p.retornos ?? []), r].slice(-200), atualizadaEm: new Date() });
  }

  async function concluirLembrete(id: string) {
    tocar('toque');
    await salvar({ ...p, lembretes: (p.lembretes ?? []).map((l) => (l.id === id ? { ...l, feitoEm: new Date() } : l)) });
  }

  async function tirarLembrete(id: string) {
    await salvar({ ...p, lembretes: (p.lembretes ?? []).filter((l) => l.id !== id) });
  }

  async function adicionarLembrete(e: FormEvent) {
    e.preventDefault();
    const t = novo.trim();
    if (!t) return;
    const { pessoa, novos } = comLembretes(p, [{ texto: t, em: new Date() }], 'manual', novoId);
    if (!novos.length) {
      setAviso(acharDia(t, new Date()) ? 'Escreva o que vai acontecer, por exemplo: “prova de história na quinta”.' : 'Diga também quando: “amanhã”, “na quinta”, “dia 15”…');
      return;
    }
    await salvar(pessoa);
    setNovo('');
    setAviso(`Combinado: ${quandoTexto(novos[0].perguntarEm)} eu te lembro de perguntar sobre ${comArtigo(novos[0].assunto)}.`);
    tocar('toque');
  }

  const marcar = (aguardando: Pessoa['aguardando']) => {
    tocar('toque');
    return salvar({ ...p, aguardando, atualizadaEm: new Date() });
  };

  const hora = melhorHoraHoje(p, hoje);

  return (
    <section className="painel caminho-rel" aria-label="Hoje com a pessoa">
      <div className={`caminho-dia caminho-${dia.tipo}`}>
        <span className="sobretitulo">{dia.titulo}</span>
        <p>{dia.texto}</p>
        {dia.tipo !== 'espaco' && (avaliadoHoje ? (
          <p className="nota-lateral">Anotado. {avaliadoHoje.nota > 0 ? 'O app vai sugerir mais coisas assim.' : avaliadoHoje.nota < 0 ? 'Essa não volta, e o app vai sugerir menos coisas desse tipo.' : 'Obrigado pelo retorno.'}</p>
        ) : (
          <div className="caminho-retorno" role="group" aria-label="Fez? Como foi?">
            <span className="nota-lateral">Fez? Como foi?</span>
            <button type="button" className="retorno-botao" onClick={() => avaliar(1)}>Aproximou</button>
            <button type="button" className="retorno-botao" onClick={() => avaliar(0)}>Tanto faz</button>
            <button type="button" className="retorno-botao" onClick={() => avaliar(-1)}>Não funcionou</button>
          </div>
        ))}
        {funciona.length > 0 && (
          <p className="nota-lateral">
            O que funciona com {nome}: {funciona.map((x) => `${x.rotulo.toLowerCase()}, ${x.media > 0.15 ? 'aproxima' : x.media < -0.15 ? 'não funciona muito' : 'resultado médio'}`).join('; ')}.
          </p>
        )}
      </div>

      <button type="button" className={`hora-hoje${hora ? '' : ' sem-hora'}`} onClick={abrirGavetaHorario}>
        <span aria-hidden="true">🕒</span>
        {hora ? (
          <span><span className="hora-rotulo">Melhor hora hoje</span> <strong>{faixaCurta(hora.faixa)}</strong>
            <span className="nota-lateral">{hora.forca === 'rotina' ? 'pela rotina que você marcou' : `${hora.pct}% de respostas rápidas em ${hora.n} casos`}</span></span>
        ) : (
          <span><span className="hora-rotulo">Melhor hora para falar</span> <span className="nota-lateral">importe a conversa ou marque a rotina de {nome}</span></span>
        )}
        <span className="hora-ver" aria-hidden="true">›</span>
      </button>

      {paraHoje.filter((l) => l.id !== dia.lembreteId).length > 0 && (
      <div className="caminho-lembrar">
        <span className="sobretitulo">Lembrar de perguntar</span>
        {paraHoje.filter((l) => l.id !== dia.lembreteId).map((l) => (
          <div key={l.id} className="lembrete-hoje">
            <strong>Pergunte sobre {comArtigo(l.assunto)}</strong>
            <span className="nota-lateral">{nome} contou: “{l.trecho}”. Ex.: “{perguntaSobre(l)}”</span>
            <span className="botoes-nota">
              <button type="button" className="botao-secundario" onClick={() => concluirLembrete(l.id)}>Perguntei</button>
              <button type="button" className="link-botao" onClick={() => tirarLembrete(l.id)}>Apagar</button>
            </span>
          </div>
        ))}
      </div>
      )}
      {s && (
      <div className="caminho-silencio">
            <span className="sobretitulo">Sem resposta {s.dias > 0 ? `há ${s.dias} ${s.dias === 1 ? 'dia' : 'dias'}` : 'há pouco'}</span>
            <strong>{s.titulo}</strong>
            <p>{s.texto}</p>
            {s.exemplo && (
              <p className="caminho-exemplo">
                “{s.exemplo}”{' '}
                <button type="button" className="link-botao" onClick={() => { navigator.clipboard?.writeText(s.exemplo!); setCopiado(true); }}>{copiado ? 'Copiado' : 'Copiar'}</button>
              </p>
            )}
            <span className="botoes-nota">
              <button type="button" className="botao" onClick={() => marcar(undefined)}>{nome} respondeu</button>
              {s.fase === 'leve' && <button type="button" className="link-botao" onClick={() => marcar({ ...p.aguardando!, leveEm: new Date() })}>Mandei a mensagem leve</button>}
            </span>
            <span className="nota-lateral">O app não sabe por que {nome} não respondeu. Pode ser cansaço, correria ou outra coisa. Não tire conclusões só pelo silêncio.</span>
      </div>
      )}
      <div className="caminho-acoes">
        <button type="button" className="botao caminho-escrever" onClick={() => { irPara('conversas'); setTimeout(() => document.getElementById('melhorar-mensagem')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }}>Escrever mensagem</button>
        <FaleiHoje p={p} salvar={salvar} />
      </div>

      <div className="caminho-nivel">
        <span className="caminho-nivel-linha">
          <span>Você conhece {nome}: <strong>{c.nivel.nome} · {c.pontos}%</strong></span>
          <span className="caminho-barra" role="progressbar" aria-label={`O quanto você conhece ${nome}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.pontos}><span style={{ width: `${c.pontos}%` }} /></span>
        </span>
        {c.proximo && (
          <button type="button" className="caminho-passo" onClick={() => irPara(c.proximo!.aba)}>
            <span>Próximo passo: {c.proximo.texto}</span>
            <span className="nota-lateral">{c.proximo.onde} ›</span>
          </button>
        )}
      </div>

      <details className="caminho-mais">
        <summary>{!s ? `Lembrar de perguntar e “${nome} não respondeu”` : 'Lembrar de perguntar'}</summary>
        <div>
          <div className="caminho-lembrar">
            <span className="sobretitulo">Lembrar de perguntar</span>
        {futuros.length > 0 && (
          <ul className="lembretes-futuros">
            {futuros.map((l) => (
              <li key={l.id}>
                {quandoTexto(l.perguntarEm)}: perguntar sobre {comArtigo(l.assunto)}
                <button type="button" className="chip-x" aria-label="Apagar lembrete" onClick={() => tirarLembrete(l.id)}>×</button>
              </li>
            ))}
          </ul>
        )}
        <form className="lembrar-form" onSubmit={adicionarLembrete}>
          <label className="rotulo" htmlFor={`lembrar-${p.id}`}>{nome} contou que algo vai acontecer?</label>
          <span className="linha-form">
            <input id={`lembrar-${p.id}`} type="text" value={novo} onChange={(e) => { setNovo(e.target.value); setAviso(''); }} placeholder="Ex.: prova de história na quinta" autoComplete="off" />
            <button type="submit" className="botao-secundario" disabled={!novo.trim()}>Lembrar</button>
          </span>
          {aviso && <span className="nota-lateral" role="status">{aviso}</span>}
          <span className="nota-lateral">O app também percebe sozinho quando você anota, escreve no diário ou importa a conversa.</span>
        </form>
          </div>
          {!s && (
            <div className="caminho-silencio">
              <button type="button" className="link-botao" onClick={() => marcar({ desde: new Date() })}>Mandei mensagem e {nome} ainda não respondeu</button>
            </div>
          )}
        </div>
      </details>
    </section>
  );
}
