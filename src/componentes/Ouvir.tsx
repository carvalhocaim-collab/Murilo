import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { noAndroid } from '../dados/nativo';
import { acompanharVozes, falaLingua, falar, instalarVozes, parar, temVoz } from '../dados/voz';

/** true/false quando o aparelho já disse se tem voz nessa língua; undefined enquanto não sabe. */
export function useVozDisponivel(lang: string) {
  return useSyncExternalStore(acompanharVozes, () => falaLingua(lang));
}

const NOMES: Record<string, string> = { ru: 'russo', en: 'inglês', pt: 'português' };

/** Aparece quando falta a voz da língua, com o caminho para instalar no Android. */
export function FaltaVoz({ lang }: { lang: string }) {
  const [erro, setErro] = useState(false);
  const nome = NOMES[lang.slice(0, 2)];
  if (!noAndroid()) return <span className="nota-lateral">Este aparelho não conseguiu falar em {nome}. Dá para instalar a voz nas configurações do sistema.</span>;
  return (
    <span className="falta-voz">
      <span className="nota-lateral">
        O celular não conseguiu falar em {nome}. Toque em Instalar voz, abra as opções do mecanismo de voz (a engrenagem), escolha instalar dados de voz e baixe o {nome}.
      </span>
      <button type="button" className="botao-secundario" onClick={() => instalarVozes().catch(() => setErro(true))}>Instalar voz</button>
      {erro && <span className="nota-lateral" role="alert">Não consegui abrir essa tela. Nas Configurações do celular, procure por “conversão de texto em voz”.</span>}
    </span>
  );
}

export function IconeSom() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
    </svg>
  );
}

/** Liga e desliga a leitura de um texto. A leitura para quando o botão sai da tela. */
export function useLeitura() {
  const [tocando, setTocando] = useState(false);
  const vez = useRef(0);
  const lendo = useRef(false);
  const tocar = useCallback(async (ler: () => Promise<unknown>) => {
    const esta = ++vez.current;
    lendo.current = true;
    setTocando(true);
    await ler();
    if (esta !== vez.current) return;
    lendo.current = false;
    setTocando(false);
  }, []);
  useEffect(() => () => { if (lendo.current) parar(); }, []);
  return { tocando, tocar };
}

export function BotaoOuvir({ texto, lang, rotulo = 'Ouvir' }: { texto: string; lang: string; rotulo?: string }) {
  const tem = useVozDisponivel(lang);
  const { tocando, tocar } = useLeitura();
  if (!temVoz()) return null;
  return (
    <span className="ouvir">
      <button type="button" className="botao-secundario botao-ouvir" onClick={() => (tocando ? parar() : tocar(() => falar(texto, lang)))}>
        <IconeSom />
        {tocando ? 'Parar' : rotulo}
      </button>
      {tem === false && <FaltaVoz lang={lang} />}
    </span>
  );
}
