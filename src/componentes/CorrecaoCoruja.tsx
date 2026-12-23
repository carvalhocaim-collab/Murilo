import { useEffect, useRef, useState } from 'react';
import type { CartaoConteudo } from '../conteudo';
import { correcaoAutomatica, corrigir, nadaEmComum, type Correcao } from '../dados/correcao';
import { explicarErro } from '../dados/coruja';
import { useIA } from '../dados/ia';
import { Rating, type Grade } from '../dados/srs';
import { Coruja } from './Templo';

const NOMES: Record<Grade, string> = { [Rating.Again]: 'Errei', [Rating.Hard]: 'Difícil', [Rating.Good]: 'Bom', [Rating.Easy]: 'Fácil' };

/** A correção da Coruja, logo abaixo da comparação. Avisa a nota sugerida para o cartão destacar o botão. */
export function CorrecaoCoruja({ cartao, resposta, aoSugerir }: { cartao: CartaoConteudo; resposta: string; aoSugerir: (n: Grade) => void }) {
  const ia = useIA();
  const [correcao, setCorrecao] = useState<Correcao | null>(null);
  const [ocupada, setOcupada] = useState(false);
  const [erro, setErro] = useState('');
  const parar = useRef<AbortController | null>(null);
  useEffect(() => () => parar.current?.abort(), []);

  async function pedir() {
    if (!ia) return;
    parar.current?.abort();
    const c = new AbortController();
    parar.current = c;
    setOcupada(true);
    setErro('');
    try {
      const r = await corrigir(ia, cartao, resposta, c.signal);
      if (c.signal.aborted) return;
      setCorrecao(r);
      aoSugerir(r.nota);
    } catch (e) {
      if (!c.signal.aborted) setErro(explicarErro(e));
    } finally {
      if (!c.signal.aborted) setOcupada(false);
    }
  }
  useEffect(() => {
    if (ia && !ia.deFora && correcaoAutomatica()) pedir();
    // só quando a IA fica pronta; a resposta não muda depois de conferir
  }, [ia]);

  const alerta = !correcao && nadaEmComum(resposta, cartao.verso);
  if (!ia && !alerta) return null;
  return (
    <div className="correcao" role="status">
      <Coruja tamanho={32} />
      <div>
        {correcao ? (
          <>
            <strong>A Coruja sugere: {NOMES[correcao.nota]}</strong>
            {correcao.certo && <p><b>Certo:</b> {correcao.certo}</p>}
            {correcao.faltou && <p><b>Faltou:</b> {correcao.faltou}</p>}
            {correcao.errado && <p><b>Correção:</b> {correcao.errado}</p>}
            <p className="nota-lateral">Ela pode errar. A nota final é sua.</p>
          </>
        ) : (
          <>
            {alerta && <p>Sua resposta não tem nenhuma palavra importante da referência. Confira com calma antes de marcar “Bom”.</p>}
            {ocupada ? <p>Comparando com a referência…</p> : ia && (
              <button type="button" className="botao-secundario" onClick={pedir}>{erro ? 'Tentar de novo' : 'Pedir a correção da Coruja'}</button>
            )}
            {erro && <p className="nota-lateral">{erro}</p>}
          </>
        )}
      </div>
    </div>
  );
}
