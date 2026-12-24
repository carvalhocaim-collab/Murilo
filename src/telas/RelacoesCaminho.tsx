import { useState } from 'react';
import { conhecimento, conselhoSilencio, sugestaoDoDia, type Aba } from '../dados/caminho';
import type { Pessoa } from '../dados/relacoes';
import { tocar } from '../dados/sons';

/** O caminho da relação: quanto você já conhece a pessoa, o próximo passo, a sugestão do dia e o que fazer sem resposta. */
export function CaminhoRelacao({ p, salvar, irPara }: { p: Pessoa; salvar: (p: Pessoa) => Promise<unknown> | void; irPara: (a: Aba) => void }) {
  const [copiado, setCopiado] = useState(false);
  const c = conhecimento(p);
  const s = conselhoSilencio(p);
  const dia = sugestaoDoDia(p);
  const nome = p.nome.split(/\s+/)[0];

  const marcar = (aguardando: Pessoa['aguardando']) => {
    tocar('toque');
    return salvar({ ...p, aguardando, atualizadaEm: new Date() });
  };

  return (
    <section className="painel caminho-rel" aria-label="Caminho da relação">
      <div className="caminho-nivel">
        <span className="sobretitulo">O quanto você conhece {nome}</span>
        <strong>{c.nivel.nome} · {c.pontos}%</strong>
        <span className="caminho-barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.pontos}><span style={{ width: `${c.pontos}%` }} /></span>
        <span className="nota-lateral">{c.nivel.descricao}{c.proximoNivel ? ` Próximo nível: ${c.proximoNivel.nome}, em ${c.proximoNivel.min}%.` : ''}</span>
        {c.proximo && (
          <button type="button" className="caminho-passo" onClick={() => irPara(c.proximo!.aba)}>
            <span className="sobretitulo">Próximo passo</span>
            <span>{c.proximo.texto}</span>
            <span className="nota-lateral">{c.proximo.onde} ›</span>
          </button>
        )}
      </div>

      <div className={`caminho-dia caminho-${dia.tipo}`}>
        <span className="sobretitulo">{dia.titulo}</span>
        <p>{dia.texto}</p>
      </div>

      <div className="caminho-silencio">
        {!s ? (
          <button type="button" className="link-botao" onClick={() => marcar({ desde: new Date() })}>Mandei mensagem e {nome} ainda não respondeu</button>
        ) : (
          <>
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
          </>
        )}
      </div>
    </section>
  );
}
