import { useState, type FormEvent } from 'react';
import { copiaAndroid, copiaAndroidFalhou, desligarDestinoAndroid, destinoAndroid, escolherDestinoAndroid, ultimaCopia } from '../dados/backup';
import { chaveDaSenha, guardarChaveCopia, lerChaveCopia, SENHA_MINIMA } from '../dados/copiaCifrada';
import { noAndroid } from '../dados/nativo';
import { dataHora } from '../formatos';

/** Senha da cópia e cópia automática no celular. As cópias saem cifradas: as fichas de Relações têm dados de outras pessoas. */
export function CopiaProtegida({ aoGuardar }: { aoGuardar?: () => void }) {
  const [temSenha, setTemSenha] = useState(() => !!lerChaveCopia());
  const [trocando, setTrocando] = useState(false);
  const [s1, setS1] = useState('');
  const [s2, setS2] = useState('');
  const [destino, setDestino] = useState(destinoAndroid);
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function criarSenha(e: FormEvent) {
    e.preventDefault();
    if (s1.length < SENHA_MINIMA) return setMsg(`A senha precisa de pelo menos ${SENHA_MINIMA} caracteres.`);
    if (s1 !== s2) return setMsg('As duas senhas não são iguais.');
    setOcupado(true);
    try {
      guardarChaveCopia(await chaveDaSenha(s1));
      setTemSenha(true);
      setTrocando(false);
      setS1(''); setS2('');
      setMsg('Senha criada. A partir de agora, toda cópia sai cifrada.');
      if (destino) await copiaAndroid(true);
    } finally {
      setOcupado(false);
    }
  }

  async function escolher() {
    setOcupado(true);
    try {
      const d = await escolherDestinoAndroid();
      if (d) { setDestino(d); setMsg(`Cópia automática ligada em “${d.nome}”. A primeira já foi gravada.`); aoGuardar?.(); }
      else setMsg('Nenhum lugar foi escolhido.');
    } catch {
      setMsg('Não deu para gravar nesse lugar. Tente outro, como uma pasta do Google Drive.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="copia-protegida">
      <h3 className="titulo-pequeno">Cópia protegida com senha</h3>
      {temSenha && !trocando ? (
        <p>As cópias saem cifradas com a sua senha. <button type="button" className="link-botao" onClick={() => setTrocando(true)}>Trocar a senha</button></p>
      ) : (
        <form className="form-senha-copia" onSubmit={criarSenha}>
          <p className="nota-lateral">
            A cópia leva as fichas de Relações, com coisas íntimas suas e de outras pessoas. Com uma senha, quem achar o arquivo não consegue ler.
          </p>
          <label className="rotulo" htmlFor="senha-copia-1">Senha da cópia (pelo menos {SENHA_MINIMA} caracteres)</label>
          <input id="senha-copia-1" type="password" autoComplete="new-password" value={s1} onChange={(e) => setS1(e.target.value)} />
          <label className="rotulo" htmlFor="senha-copia-2">Repita a senha</label>
          <input id="senha-copia-2" type="password" autoComplete="new-password" value={s2} onChange={(e) => setS2(e.target.value)} />
          <p className="nota-lateral aviso-senha">
            <strong>Anote essa senha fora do celular</strong> (num caderno, ou no gerenciador de senhas do Google). Sem ela, a cópia não abre, e ninguém consegue recuperar.
            Se esquecer, nada some do celular: crie uma senha nova aqui e o app faz uma cópia nova com ela. Só as cópias antigas ficam sem abrir.
          </p>
          <span className="acoes">
            <button type="submit" className="botao" disabled={ocupado}>{temSenha ? 'Trocar a senha' : 'Criar a senha'}</button>
            {trocando && <button type="button" className="link-botao" onClick={() => setTrocando(false)}>Cancelar</button>}
          </span>
        </form>
      )}

      {noAndroid() && (
        <div className="copia-automatica">
          <h3 className="titulo-pequeno">Cópia automática no celular</h3>
          {!temSenha ? (
            <p className="nota-lateral">Crie a senha da cópia acima para ligar a cópia automática.</p>
          ) : destino ? (
            <>
              <p>
                Ligada em <strong>{destino.nome}</strong>. O app regrava a cópia quando você sai dele, no máximo uma vez por hora.
                {ultimaCopia() && ` Última: ${dataHora(ultimaCopia()!)}.`}
              </p>
              {copiaAndroidFalhou() && <p className="nota-lateral" role="alert">A última tentativa falhou. Toque em “Gravar agora” ou escolha o lugar de novo.</p>}
              <div className="acoes">
                <button type="button" className="botao-secundario" disabled={ocupado} onClick={async () => { setOcupado(true); const ok = await copiaAndroid(true); setOcupado(false); setMsg(ok ? 'Cópia gravada agora.' : 'Não deu para gravar. Escolha o lugar de novo.'); aoGuardar?.(); }}>Gravar agora</button>
                <button type="button" className="link-botao" onClick={escolher}>Trocar o lugar</button>
                <button type="button" className="botao-perigo" onClick={() => { desligarDestinoAndroid(); setDestino(null); setMsg('Cópia automática desligada.'); }}>Desligar</button>
              </div>
            </>
          ) : (
            <>
              <p>
                Escolha um lugar uma vez e o app regrava a cópia sozinho. Para ela sobreviver se você perder o celular,
                escolha o <strong>Google Drive</strong> no menu (☰ › Drive) e uma pasta sua.
              </p>
              <button type="button" className="botao-secundario" disabled={ocupado} onClick={escolher}>Escolher onde guardar</button>
            </>
          )}
        </div>
      )}
      {msg && <p className="nota-lateral" role="status">{msg}</p>}
    </div>
  );
}
