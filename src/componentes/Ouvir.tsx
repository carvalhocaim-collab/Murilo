import { useEffect, useState } from 'react';

const temVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Lê um texto em voz alta com a voz do aparelho. Funciona sem internet quando a voz está instalada. */
export function falar(texto: string, lang: string, devagar = true) {
  if (!temVoz()) return;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(texto.normalize('NFD').replace(/\u0301/g, '').normalize('NFC'));
  u.lang = lang;
  u.rate = devagar ? 0.8 : 1;
  const voz = s.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  if (voz) u.voice = voz;
  s.speak(u);
}

/** true/false quando o aparelho já disse se tem voz nessa língua; undefined enquanto não sabe. */
export function useVozDisponivel(lang: string) {
  const [tem, setTem] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    if (!temVoz()) {
      setTem(false);
      return;
    }
    const s = window.speechSynthesis;
    const ver = () => {
      const vozes = s.getVoices();
      if (vozes.length) setTem(vozes.some((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())));
    };
    ver();
    s.addEventListener?.('voiceschanged', ver);
    return () => s.removeEventListener?.('voiceschanged', ver);
  }, [lang]);
  return tem;
}

export function BotaoOuvir({ texto, lang, rotulo = 'Ouvir' }: { texto: string; lang: string; rotulo?: string }) {
  const tem = useVozDisponivel(lang);
  if (!temVoz()) return null;
  return (
    <span className="ouvir">
      <button type="button" className="botao-secundario botao-ouvir" onClick={() => falar(texto, lang)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
        </svg>
        {rotulo}
      </button>
      {tem === false && (
        <span className="nota-lateral">
          Este aparelho não tem voz em {lang.startsWith('ru') ? 'russo' : 'inglês'} instalada. Dá para instalar nas configurações de voz do sistema.
        </span>
      )}
    </span>
  );
}
