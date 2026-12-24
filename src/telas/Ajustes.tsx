import { useEffect, useRef, useState } from 'react';
import { Partes } from '../componentes/Dividir';
import { PlanoRotina } from '../componentes/PlanoRotina';
import { Sincronia } from '../componentes/Sincronia';
import { CopiaProtegida } from '../componentes/CopiaProtegida';
import { decifrarCopia, ehCopiaCifrada } from '../dados/copiaCifrada';
import { VersaoAndroid } from '../componentes/VersaoAndroid';
import { correcaoAutomatica, ligarCorrecaoAutomatica } from '../dados/correcao';
import { apagarChaveAntiga, dentroDoClaude, temChaveAntiga } from '../dados/coruja';
import {
  arquivoAutomatico, baixarCopia, desligarArquivoAutomatico, escolherArquivoAutomatico, guardarCopia, pedirPersistencia,
  reativarArquivoAutomatico, temCopiaAutomatica, ultimaCopia,
} from '../dados/backup';
import { desligarSincronia, esquecerBase, lerSincronia } from '../dados/sincronia';
import { apagarTudo, importar, lerCopia } from '../dados/db';
import { useEstado } from '../dados/estado';
import { noAndroid } from '../dados/nativo';
import { dataHora } from '../formatos';
import { ligarSons, sonsLigados, tocar } from '../dados/sons';
import { MINUTOS_ATE_PAUSA, pausasDesligadas, religarPausas } from '../componentes/Pausas';

const COPIA_GUARDADA = noAndroid()
  ? 'Cópia guardada no lugar que você escolheu.'
  : 'Cópia baixada. Guarde o arquivo num lugar seguro, como o Google Drive.';
const COPIA_FALHOU = 'Não deu para guardar a cópia. Tente de novo e escolha outro lugar.';

/** `parte` abre os ajustes já na parte pedida, como #/ajustes/coruja. */
export function Ajustes({ parte }: { parte?: string }) {
  const { ajustes, mudarAjustes, recarregar, estados, escritas } = useEstado();
  const [mensagem, setMensagem] = useState('');
  const arquivo = useRef<HTMLInputElement>(null);

  const [ultima, setUltima] = useState(ultimaCopia);
  const [persistente, setPersistente] = useState<boolean | null>(null);
  const [automatico, setAutomatico] = useState<string | null>(null);
  useEffect(() => {
    pedirPersistencia().then(setPersistente);
    arquivoAutomatico().then((a) => setAutomatico(a?.name ?? null));
  }, []);

  async function baixar() {
    try {
      if (!(await baixarCopia())) return setMensagem('Nenhuma cópia foi guardada.');
      setUltima(ultimaCopia());
      setMensagem(COPIA_GUARDADA);
    } catch {
      setMensagem(COPIA_FALHOU);
    }
  }

  async function guardar() {
    try {
      const r = await guardarCopia();
      setUltima(ultimaCopia());
      if (r === 'compartilhada') setMensagem('Cópia enviada. Confira se ela chegou no lugar que você escolheu.');
      else setMensagem(r === 'baixada' ? COPIA_GUARDADA : 'Nenhuma cópia foi guardada.');
    } catch {
      setMensagem(COPIA_FALHOU);
    }
  }

  async function ligarAutomatico() {
    const nome = await escolherArquivoAutomatico();
    if (nome) {
      setAutomatico(nome);
      setUltima(ultimaCopia());
      setMensagem(`Cópia automática ligada no arquivo ${nome}.`);
    }
  }

  async function restaurar(f: File) {
    try {
      let texto = await f.text();
      if (ehCopiaCifrada(texto)) {
        const senha = window.prompt('Esta cópia está protegida. Digite a senha da cópia:');
        if (!senha) return;
        texto = await decifrarCopia(texto, senha);
      }
      const copia = lerCopia(texto);
      const ok = window.confirm(
        `Restaurar a cópia de ${dataHora(copia.exportadoEm)}? ` +
          `Ela tem ${copia.cartoes.length} cartões estudados, ${copia.escritas.length} textos e ${copia.pessoas.length} fichas de Relações. ` +
          `Os dados atuais deste aparelho (${estados.size} cartões, ${escritas.length} textos) serão substituídos.` +
          (lerSincronia() ? ' Depois, a sincronização junta a cópia com o que está no GitHub.' : ''),
      );
      if (!ok) return;
      await importar(texto);
      await esquecerBase();
      await recarregar();
      setMensagem('Cópia restaurada.');
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : 'Não foi possível ler o arquivo.');
    } finally {
      if (arquivo.current) arquivo.current.value = '';
    }
  }

  async function apagar() {
    if (!window.confirm('Apagar todo o progresso, todos os textos e as fichas de Relações deste aparelho? Isso não pode ser desfeito. Baixe uma cópia antes, se quiser guardar. A sincronização será desligada aqui, e o outro aparelho não perde nada.')) return;
    await desligarSincronia();
    await apagarTudo();
    await recarregar();
    setMensagem('Dados apagados.');
  }

  return (
    <div className="pagina estreita">
      <header className="cabeca-pagina">
        <span className="sobretitulo">Ajustes</span>
        <h1>Do seu jeito</h1>
      </header>

      <Partes key={parte} chave="ajustes" inicial={parte} rotulo="Partes dos ajustes" partes={[
        { id: 'estudo', nome: 'Estudo', conteudo: <>
          <section className="painel" id="rotina">
            <h2 className="sobretitulo">Plano de estudo</h2>
            <PlanoRotina />
          </section>
          <section className="painel">
            <h2 className="sobretitulo">Revisões</h2>
            <label className="rotulo" htmlFor="retencao">
              Meta de lembrança
            </label>
            <select id="retencao" value={ajustes.retencao} onChange={(e) => mudarAjustes({ retencao: +e.target.value })}>
              <option value={0.85}>85%: menos revisões, mais esquecimento</option>
              <option value={0.9}>90%: equilíbrio (recomendado)</option>
              <option value={0.95}>95%: mais revisões, menos esquecimento</option>
            </select>
            <p className="nota-lateral">
              O algoritmo FSRS marca cada revisão para quando a chance de você lembrar cair até essa meta.
            </p>
            <label className="rotulo" htmlFor="novos">
              Cartões novos por dia
            </label>
            <input
              id="novos"
              type="number"
              min={1}
              max={40}
              value={ajustes.novosPorDia}
              onChange={(e) => mudarAjustes({ novosPorDia: Math.max(1, Math.min(40, +e.target.value || 1)) })}
            />
            <p className="nota-lateral">Cada cartão novo gera algumas revisões nas semanas seguintes.</p>
          </section>
          <LembretePausaAjuste />
        </> },
        { id: 'leitura', nome: 'Leitura e som', conteudo: <>
          <section className="painel">
            <h2 className="sobretitulo">Leitura e som</h2>
            <fieldset className="opcoes">
              <legend>Tema</legend>
              {(
                [
                  ['auto', 'Igual ao aparelho'],
                  ['claro', 'Claro (pergaminho)'],
                  ['escuro', 'Escuro (vaso)'],
                ] as const
              ).map(([v, r]) => (
                <label key={v}>
                  <input type="radio" name="tema" checked={ajustes.tema === v} onChange={() => mudarAjustes({ tema: v })} />
                  {r}
                </label>
              ))}
            </fieldset>
            <label className="rotulo" htmlFor="escala">
              Tamanho da letra: {Math.round(ajustes.escala * 100)}%
            </label>
            <input
              id="escala"
              type="range"
              min={0.85}
              max={1.4}
              step={0.05}
              value={ajustes.escala}
              onChange={(e) => mudarAjustes({ escala: +e.target.value })}
            />
            <SonsLigados />
          </section>
        </> },
        { id: 'coruja', nome: 'Coruja', conteudo: <>
          <AjustesCoruja />
        </> },
        { id: 'dados', nome: 'Seus dados', conteudo: <>
          <Sincronia />
          <section className="painel">
            <h2 className="sobretitulo">Seus dados</h2>
            <p>
              Tudo fica guardado neste aparelho. Só sai daqui o que você mandar: a cópia de segurança ou a sincronização acima,
              que vai cifrada para a sua conta do GitHub. Restaurar uma cópia troca o que está aqui.
            </p>
            <p className="nota-lateral">
              {ultima ? `Última cópia: ${dataHora(ultima)}.` : 'Você ainda não fez nenhuma cópia neste aparelho.'}{' '}
              {persistente === true && 'O navegador garantiu que não vai apagar os dados do app sozinho.'}
              {persistente === false && 'O navegador pode apagar os dados se o aparelho ficar sem espaço; faça cópias.'}
            </p>
            <div className="acoes">
              <button type="button" className="botao" onClick={guardar}>
                Guardar cópia (Drive, WhatsApp, e-mail)
              </button>
              <button type="button" className="botao-secundario" onClick={baixar}>
                Baixar arquivo
              </button>
              <label className="botao-secundario">
                Restaurar cópia
                <input
                  ref={arquivo}
                  type="file"
                  accept="application/json,.json"
                  className="escondido"
                  onChange={(e) => e.target.files?.[0] && restaurar(e.target.files[0])}
                />
              </label>
            </div>
            <CopiaProtegida aoGuardar={() => setUltima(ultimaCopia())} />
            {temCopiaAutomatica() && (
              <div className="copia-automatica">
                <h3 className="titulo-pequeno">Cópia automática</h3>
                {automatico ? (
                  <>
                    <p>Ligada no arquivo <strong>{automatico}</strong>. O app regrava a cópia sempre que você sai dele. Se a pasta estiver no Google Drive ou no OneDrive do computador, a cópia vai para a nuvem sozinha.</p>
                    <div className="acoes">
                      <button type="button" className="botao-secundario" onClick={async () => setMensagem((await reativarArquivoAutomatico()) ? 'Cópia gravada agora.' : 'Não deu para gravar. Escolha o arquivo de novo.')}>Gravar agora</button>
                      <button type="button" className="botao-perigo" onClick={async () => { await desligarArquivoAutomatico(); setAutomatico(null); }}>Desligar</button>
                    </div>
                  </>
                ) : (
                  <>
                    <p>Escolha um arquivo uma vez (de preferência numa pasta do Google Drive ou do OneDrive) e o app regrava a cópia nele sozinho.</p>
                    <button type="button" className="botao-secundario" onClick={ligarAutomatico}>Escolher arquivo da cópia automática</button>
                  </>
                )}
              </div>
            )}
            <p role="status" className="nota-lateral">
              {mensagem}
            </p>
            <button type="button" className="botao-perigo" onClick={apagar}>
              Apagar tudo deste aparelho
            </button>
          </section>
        </> },
        { id: 'app', nome: 'Sobre o app', conteudo: <>
          <VersaoAndroid />
          <section className="painel">
            <h2 className="sobretitulo">Método e fontes</h2>
            <p>Como o app ensina e as pesquisas por trás: <a href="#/metodo">abrir o Método</a>.</p>
          </section>
          {!noAndroid() && (
            <section className="painel">
              <h2 className="sobretitulo">Instalar</h2>
              <p>
                No celular, abra o menu do navegador e escolha “Adicionar à tela inicial” (ou “Instalar app”). No computador,
                use o ícone de instalar na barra de endereço. Depois de aberto uma vez, o app funciona sem internet.
              </p>
            </section>
          )}
        </> },
      ]} />
    </div>
  );
}

function AjustesCoruja() {
  const [chave, setChave] = useState(temChaveAntiga);
  const [corrige, setCorrige] = useState(correcaoAutomatica);
  return (
    <section className="painel" id="coruja">
      <h2 className="sobretitulo">Coruja, a professora IA</h2>
      {dentroDoClaude() ? (
        <>
          <p>A Coruja usa a sua conta do Claude e conta no limite do seu plano.</p>
          <label className="linha-check">
            <input type="checkbox" checked={corrige} onChange={(e) => { ligarCorrecaoAutomatica(e.target.checked); setCorrige(e.target.checked); }} />
            Corrigir minhas respostas sozinha quando eu conferir um cartão
          </label>
        </>
      ) : (
        <p>
          A Coruja usa o Claude que você já assina, sem chave e sem cobrança à parte. Quando você pergunta, o app do Claude abre com tudo pronto:
          você envia, copia a resposta e cola aqui.
        </p>
      )}
      {chave && (
        <>
          <p>Há uma chave paga da Anthropic guardada de uma versão antiga. O app não usa mais essa chave.</p>
          <button type="button" className="botao-perigo" onClick={() => { apagarChaveAntiga(); setChave(false); }}>Apagar a chave</button>
        </>
      )}
    </section>
  );
}

function LembretePausaAjuste() {
  const [ligado, setLigado] = useState(() => !pausasDesligadas());
  return (
    <section className="painel">
      <h2 className="sobretitulo">Pausas</h2>
      <label className="linha-check">
        <input
          type="checkbox"
          checked={ligado}
          onChange={(e) => {
            if (e.target.checked) religarPausas();
            else localStorage.setItem('pausas-desligadas', '1');
            setLigado(e.target.checked);
          }}
        />
        Sugerir uma pausa de 5 minutos depois de {MINUTOS_ATE_PAUSA} minutos seguidos de estudo
      </label>
    </section>
  );
}

function SonsLigados() {
  const [ligados, setLigados] = useState(sonsLigados);
  return (
    <label className="linha-check">
      <input
        type="checkbox"
        checked={ligados}
        onChange={(e) => {
          ligarSons(e.target.checked);
          setLigados(e.target.checked);
          if (e.target.checked) tocar('acerto');
        }}
      />
      Sons e vibração nas lições, revisões e jogos
    </label>
  );
}
