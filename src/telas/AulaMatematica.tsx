import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { EsquemaMatematica } from '../componentes/EsquemaMatematica';
import { temasEnem } from '../conteudo';
import { areaCapPorId, lerNumero, questoesDe, sorteio, type AreaCap } from '../dados/capacidades';
import { aulaMatematicaPorId, type AulaMatematica } from '../dados/capacidades/aulasMatematica';
import { TREINO_DA_AULA } from '../dados/matematicaDoDia';
import { tocar } from '../dados/sons';
import { Sessao } from './Capacidades';
import { NaoEncontrado } from './Modulo';
import './matematica.css';

const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const igual = (texto: string, certa: number) => {
  const n = lerNumero(texto);
  return n !== null && Math.abs(n - certa) < 0.0051;
};

const PARTES = ['Tente antes', 'A ideia', 'Exemplo resolvido', 'Agora junto', 'Sua vez'] as const;

/** Campo de número com botão, usado na situação e nos passos guiados. */
function Responder({ rotulo, aoResponder, extra }: { rotulo: string; aoResponder: (texto: string) => void; extra?: ReactNode }) {
  const [texto, setTexto] = useState('');
  function enviar(e: FormEvent) {
    e.preventDefault();
    if (lerNumero(texto) !== null) aoResponder(texto);
  }
  return (
    <form className="mat-responder" onSubmit={enviar}>
      <label>
        <span>{rotulo}</span>
        <input className="campo-numero" inputMode="decimal" autoComplete="off" value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      <div className="acoes">
        <button type="submit" className="botao" disabled={lerNumero(texto) === null}>Conferir</button>
        {extra}
      </div>
    </form>
  );
}

function Situacao({ a, seguir }: { a: AulaMatematica; seguir: () => void }) {
  const [dada, setDada] = useState<string | null>(null);
  const certa = dada !== null && dada !== '' && igual(dada, a.situacao.resposta);
  return (
    <section className="painel" aria-labelledby="t-parte">
      <h2 id="t-parte" className="titulo-secao">Tente antes de aprender</h2>
      <p className="texto-leitura">{a.situacao.texto}</p>
      {dada === null ? (
        <Responder rotulo="Sua resposta" aoResponder={setDada} extra={<button type="button" className="link-botao" onClick={() => setDada('')}>Ainda não sei</button>} />
      ) : (
        <>
          <div className={`retorno-cap ${certa ? 'acertou' : 'errou'}`} role="status">
            <strong>{certa ? 'Isso mesmo.' : dada ? `Você respondeu ${dada}.` : 'Tudo bem, é para isso que serve a aula.'}</strong> {a.situacao.comentario}
          </div>
          <button type="button" className="botao" onClick={seguir}>Entender a ideia</button>
        </>
      )}
    </section>
  );
}

function Ideia({ a, seguir }: { a: AulaMatematica; seguir: () => void }) {
  return (
    <section aria-labelledby="t-parte" className="mat-parte">
      <h2 id="t-parte" className="titulo-secao">A ideia</h2>
      <p className="texto-leitura">{a.ideia[0]}</p>
      <EsquemaMatematica e={a.esquema} />
      {a.ideia.slice(1).map((p, i) => <p key={i} className="texto-leitura">{p}</p>)}
      <button type="button" className="botao" onClick={seguir}>Ver um exemplo resolvido</button>
    </section>
  );
}

function Resolvido({ a, seguir }: { a: AulaMatematica; seguir: () => void }) {
  const [vistos, setVistos] = useState(1);
  const { problema, passos } = a.resolvido;
  const acabou = vistos >= passos.length;
  return (
    <section className="painel" aria-labelledby="t-parte">
      <h2 id="t-parte" className="titulo-secao">Exemplo resolvido</h2>
      <p className="texto-leitura">{problema}</p>
      <ol className="mat-passos" aria-live="polite">
        {passos.slice(0, vistos).map((p, i) => (
          <li key={i}><strong>{p.faz}</strong><span>{p.porque}</span></li>
        ))}
      </ol>
      {acabou
        ? <button type="button" className="botao" onClick={seguir}>Fazer um junto</button>
        : (
          <>
            <p className="nota-lateral">Antes de tocar, tente adivinhar o próximo passo.</p>
            <button type="button" className="botao" onClick={() => setVistos(vistos + 1)}>Próximo passo ({vistos} de {passos.length})</button>
          </>
        )}
    </section>
  );
}

function Guiado({ a, seguir }: { a: AulaMatematica; seguir: () => void }) {
  const [i, setI] = useState(0);
  const [erradas, setErradas] = useState(0);
  const [dica, setDica] = useState(false);
  const [mostradas, setMostradas] = useState<Set<number>>(new Set());
  const { problema, passos } = a.guiado;
  const p = passos[i];

  function avancar(mostrou: boolean) {
    if (mostrou) setMostradas((s) => new Set(s).add(i));
    setI(i + 1);
    setErradas(0);
    setDica(false);
  }
  function responder(texto: string) {
    if (igual(texto, p.resposta)) {
      tocar('acerto');
      avancar(false);
    } else {
      tocar('erro');
      setErradas(erradas + 1);
      setDica(true);
    }
  }
  return (
    <section className="painel" aria-labelledby="t-parte">
      <h2 id="t-parte" className="titulo-secao">Agora junto</h2>
      <p className="texto-leitura">{problema}</p>
      <ol className="mat-passos" aria-live="polite">
        {passos.slice(0, i).map((x, k) => (
          <li key={k} className={mostradas.has(k) ? '' : 'mat-certo'}>
            <strong>{x.pergunta} {fmt(x.resposta)}</strong><span>{x.porque}</span>
          </li>
        ))}
      </ol>
      {p ? (
        <>
          <Responder
            key={i}
            rotulo={p.pergunta}
            aoResponder={responder}
            extra={(
              <>
                {!dica && <button type="button" className="link-botao" onClick={() => setDica(true)}>Quero uma dica</button>}
                {erradas >= 2 && <button type="button" className="link-botao" onClick={() => avancar(true)}>Mostrar este passo</button>}
              </>
            )}
          />
          {dica && <p className="retorno-cap mat-dica" role="status">{erradas > 0 && <strong>Ainda não. </strong>}Dica: {p.dica}</p>}
        </>
      ) : (
        <>
          <h3 className="titulo-pequeno">Erros comuns neste assunto</h3>
          <ul className="mat-erros">
            {a.erros.map((e, k) => (
              <li key={k}>
                <span><b>Errado:</b> {e.errado}</span>
                <span><b>Certo:</b> {e.certo}</span>
                <span className="nota-lateral">{e.porque}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="botao" onClick={seguir}>Fazer {TREINO_DA_AULA} questões sozinho</button>
        </>
      )}
    </section>
  );
}

function SuaVez({ a, area, onde }: { a: AulaMatematica; area: AreaCap; onde: string }) {
  const h = area.habilidades.find((x) => x.id === a.habilidade)!;
  const [fim, setFim] = useState(false);
  const temas = temasEnem.filter((t) => t.ligacoes.capacidades?.includes(h.id));
  return (
    <section aria-labelledby="t-parte" className="mat-parte">
      <h2 id="t-parte" className="titulo-secao">Sua vez</h2>
      <Sessao area={area} modo="treino" habilidade={h} aula criar={() => questoesDe(h, TREINO_DA_AULA, sorteio())} aoTerminar={() => { tocar('licao'); setFim(true); }} />
      {fim && (
        <div className="painel painel-faixa">
          <span className="sobretitulo">Para guardar</span>
          <p className="texto-leitura">{a.resumo}</p>
          <p className="nota-lateral">Feche os olhos e diga isso com as suas palavras. Amanhã o Início traz o próximo passo.</p>
          <div className="acoes">
            <a className="botao" href="#/">Voltar ao Início</a>
            {temas.map((t) => <a key={t.id} className="botao-secundario" href={`#/enem/tema/${t.id}`}>No ENEM: {t.titulo}</a>)}
            <a className="botao-secundario" href={onde}>Treinar mais</a>
          </div>
        </div>
      )}
    </section>
  );
}

/** #/capacidades/<área>/<habilidade>/aula: a aula explicada de um degrau de matemática. */
export function AulaMatematicaTela({ area: idArea, habilidade }: { area?: string; habilidade?: string }) {
  const area = idArea ? areaCapPorId.get(idArea as AreaCap['id']) : undefined;
  const h = area?.habilidades.find((x) => x.id === habilidade);
  const a = h && aulaMatematicaPorId.get(h.id);
  const [parte, setParte] = useState(0);
  const topo = useRef<HTMLDivElement>(null);
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    window.scrollTo(0, 0);
    topo.current?.focus();
  }, [parte]);
  if (!area || !h || !a) return <NaoEncontrado />;
  const seguir = () => setParte((p) => p + 1);
  const onde = `#/capacidades/${area.id}/${h.id}`;
  return (
    <div className="pagina estreita aula-mat">
      <a className="voltar" href="#/materia/matematica">‹ Matemática</a>
      <header className="cabeca-pagina">
        <span className="sobretitulo">Aula de matemática · cerca de 10 minutos</span>
        <h1>{h.nome}</h1>
      </header>
      <div ref={topo} tabIndex={-1} className="mat-etapas" role="group" aria-label={`Parte ${parte + 1} de ${PARTES.length}: ${PARTES[parte]}`}>
        {PARTES.map((p, i) => (
          <button key={p} type="button" className={i === parte ? 'atual' : i < parte ? 'feita' : ''} disabled={i > parte} aria-current={i === parte ? 'step' : undefined} onClick={() => setParte(i)}>
            <span>{p}</span>
          </button>
        ))}
      </div>
      {parte === 0 && <Situacao a={a} seguir={seguir} />}
      {parte === 1 && <Ideia a={a} seguir={seguir} />}
      {parte === 2 && <Resolvido a={a} seguir={seguir} />}
      {parte === 3 && <Guiado a={a} seguir={seguir} />}
      {parte === 4 && <SuaVez a={a} area={area} onde={onde} />}
      <p className="aviso-pequeno">Aula escrita pelo Claude, ainda a revisar.</p>
    </div>
  );
}
