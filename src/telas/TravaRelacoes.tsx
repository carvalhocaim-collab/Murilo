import { useEffect, useState, type ReactNode } from 'react';
import { destravar, mudarTrava, podeTravar, travaDisponivelAqui, travaLigada, travarAgora, useTravado } from '../dados/trava';

/** Tela de trava: aparece no lugar das Relações até você destravar com a digital ou o bloqueio do celular. */
export function ComTrava({ children }: { children: ReactNode }) {
  const travado = useTravado();
  const [erro, setErro] = useState('');
  // ao abrir, já pede a digital uma vez
  useEffect(() => { if (travado) destravar().then((ok) => !ok && setErro('')); }, [travado]);
  if (!travado) return <>{children}</>;
  return (
    <div className="pagina estreita">
      <section className="painel trava-tela" aria-labelledby="t-trava">
        <span className="trava-icone" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        </span>
        <h1 id="t-trava">Relações travadas</h1>
        <p className="nota-lateral">Para ver as fichas, use a digital ou o bloqueio do celular.</p>
        <button type="button" className="botao" onClick={async () => { if (!(await destravar())) setErro('Não destravou. Tente de novo.'); }}>Destravar</button>
        {erro && <p className="nota-lateral" role="status">{erro}</p>}
      </section>
    </div>
  );
}

/** Ajuste da trava, na página de Relações. */
export function AjusteTrava() {
  const [ligada, setLigada] = useState(travaLigada);
  const [estado, setEstado] = useState<{ disponivel: boolean; semBloqueio: boolean } | null>(null);
  const [aviso, setAviso] = useState('');
  useEffect(() => { podeTravar().then(setEstado); }, []);

  if (!travaDisponivelAqui()) return <p className="nota-lateral trava-ajuste">A trava com digital funciona no app Android.</p>;
  if (estado && !estado.disponivel) {
    return <p className="nota-lateral trava-ajuste">{estado.semBloqueio ? 'Para usar a trava, primeiro coloque uma digital, PIN ou senha no bloqueio de tela do celular.' : 'Este celular não oferece digital nem bloqueio de tela para o app usar.'}</p>;
  }
  return (
    <div className="trava-ajuste">
      <label className="linha-check">
        <input type="checkbox" checked={ligada} onChange={async (e) => {
          const v = e.target.checked;
          if (await mudarTrava(v)) { setLigada(v); setAviso(v ? 'Trava ligada. Ela volta a travar quando você sai do app por mais de 1 minuto.' : 'Trava desligada.'); }
          else setAviso('Não mudou: a digital ou o bloqueio não foi confirmado.');
        }} />
        <span>Pedir a digital ou o bloqueio do celular para abrir as Relações</span>
      </label>
      <p className="nota-lateral">O app não cria uma senha nova: usa a do próprio celular. Se você trocar a senha do celular, a trava segue funcionando, e nada se perde.</p>
      {ligada && <button type="button" className="link-botao" onClick={travarAgora}>Travar agora</button>}
      {aviso && <p className="nota-lateral" role="status">{aviso}</p>}
    </div>
  );
}
