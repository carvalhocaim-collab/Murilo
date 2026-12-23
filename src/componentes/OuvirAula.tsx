import { useMemo, useState } from 'react';
import type { Aula } from '../conteudo';
import { minutosDeAudio, roteiroDaAula } from '../dados/ouvirAula';
import { falarItens, parar, temVoz } from '../dados/voz';
import { FaltaVoz, IconeSom, useLeitura, useVozDisponivel } from './Ouvir';
import './ouvirAula.css';

const VELOCIDADES = [0.8, 1, 1.25, 1.5];
const CHAVE_VELOCIDADE = 'rascunho.ouvir.velocidade';

const ler = (chave: string) => {
  try {
    return Number(localStorage.getItem(chave)) || 0;
  } catch {
    return 0;
  }
};
const guardar = (chave: string, n: number) => {
  try {
    localStorage.setItem(chave, String(n));
  } catch { /* sem espaço: só não lembra onde você parou */ }
};

/** A aula em áudio, com a voz do aparelho. Lembra onde você parou. */
export function OuvirAula({ aula }: { aula: Aula }) {
  const trechos = useMemo(() => roteiroDaAula(aula), [aula]);
  const chave = `rascunho.ouvir.${aula.id}`;
  const tem = useVozDisponivel('pt-BR');
  const { tocando, tocar } = useLeitura();
  const [i, setI] = useState(() => Math.min(ler(chave), trechos.length - 1));
  const [taxa, setTaxa] = useState(() => ler(CHAVE_VELOCIDADE) || 1);
  if (!temVoz()) return null;

  function irPara(k: number) {
    setI(k);
    guardar(chave, k);
  }
  function comecar(k: number, velocidade = taxa) {
    irPara(k);
    void tocar(async () => {
      const fim = await falarItens(trechos.slice(k).map((t) => t.texto), 'pt-BR', { taxa: velocidade, aoTrecho: (n) => irPara(k + n) });
      if (fim === 'terminou') irPara(0);
    });
  }
  function pular(k: number) {
    if (tocando) comecar(k);
    else irPara(k);
  }
  function mudarVelocidade(nova: number) {
    setTaxa(nova);
    guardar(CHAVE_VELOCIDADE, nova);
    if (tocando) comecar(i, nova);
  }

  const minutos = minutosDeAudio(trechos.slice(i), taxa);
  const comecou = tocando || i > 0;
  return (
    <section className="ouvir-aula" aria-label="Ouvir a aula">
      <div className="ouvir-aula-linha">
        <button type="button" className="botao-secundario botao-ouvir" onClick={() => (tocando ? parar() : comecar(i))}>
          <IconeSom />
          {tocando ? 'Pausar' : i > 0 ? 'Continuar ouvindo' : 'Ouvir a aula'}
        </button>
        <span className="nota-lateral">{comecou ? `${trechos[i].parte} · faltam` : 'Cerca de'} {minutos} min</span>
      </div>
      {comecou && (
        <>
          <progress max={trechos.length} value={i + 1} aria-label="Quanto da aula já foi lido" />
          <div className="ouvir-aula-linha">
            <button type="button" className="link-botao" disabled={i === 0} onClick={() => pular(i - 1)}>Voltar um trecho</button>
            <button type="button" className="link-botao" disabled={i === trechos.length - 1} onClick={() => pular(i + 1)}>Pular trecho</button>
            <label className="ouvir-aula-velocidade">
              Velocidade
              <select value={taxa} onChange={(e) => mudarVelocidade(Number(e.target.value))}>
                {VELOCIDADES.map((v) => <option key={v} value={v}>{String(v).replace('.', ',')}x</option>)}
              </select>
            </label>
          </div>
        </>
      )}
      {tem === false && <FaltaVoz lang="pt-BR" />}
    </section>
  );
}
