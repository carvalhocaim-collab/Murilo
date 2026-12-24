import { useEffect, useState } from 'react';
import { noAndroid } from '../dados/nativo';
import { abrirRelacoes, contadorDeToques } from '../dados/esconder';

// Caminho de volta para Relações escondidas: 5 toques no título.
const cincoToques = contadorDeToques(5, abrirRelacoes);

const REPO = 'carvalhocaim-collab/murilo';
/** Número da versão, posto pela geração do APK. Zero fora dela. */
const ESTA = Number(import.meta.env.VITE_VERSAO_ANDROID) || 0;
/** Só um app com a assinatura fixa aceita outro por cima. */
const FIXA = import.meta.env.VITE_ASSINATURA_FIXA === 'true';

/** O número no título do download: "App Android do Rascunho, versão 42". Zero quando ele não tem assinatura fixa. */
export const lerVersao = (titulo: string) => Number(/versão (\d+)/.exec(titulo)?.[1] ?? 0);

/** No app Android, diz se há uma versão nova para baixar. */
export function VersaoAndroid() {
  const android = noAndroid();
  const [nova, setNova] = useState<number | null>(null);
  useEffect(() => {
    if (!android) return;
    let vivo = true;
    fetch(`https://api.github.com/repos/${REPO}/releases/tags/android`)
      .then((r) => (r.ok ? r.json() : null))
      .then((r) => vivo && r && setNova(lerVersao(r.name ?? '')))
      .catch(() => { /* sem internet: não avisa */ });
    return () => { vivo = false; };
  }, [android]);

  if (!android) return null;
  return (
    <section className="painel">
      <h2 className="sobretitulo" onClick={cincoToques}>Versão do app</h2>
      {nova && nova > ESTA ? (
        <>
          {FIXA ? (
            <p>Há uma versão nova ({nova}). Baixe, abra o arquivo e toque em Atualizar.</p>
          ) : (
            <p>
              Há uma versão nova ({nova}). Só desta vez, é preciso desinstalar o app antes, e isso apaga os dados dele.
              Primeiro guarde uma cópia em “Seus dados”; depois de instalar, restaure a cópia.
            </p>
          )}
          <a className="botao" href={`https://github.com/${REPO}/releases/download/android/rascunho.apk`} target="_blank" rel="noreferrer">Baixar a versão nova</a>
        </>
      ) : (
        <p>{ESTA ? `Versão ${ESTA}.` : 'Versão de teste.'} {!!nova && 'É a mais nova.'}</p>
      )}
    </section>
  );
}
