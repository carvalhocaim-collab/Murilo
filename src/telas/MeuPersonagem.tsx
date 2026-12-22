import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useEstado } from '../dados/estado';
import { tocar } from '../dados/sons';
import { Cena, type Foco } from '../personagem/cena';
import { BASES, CICATRIZACAO, FONTES_ESTILO, FONTES_PIERCING, estilosPara, type Estilo } from '../personagem/estilos';
import {
  BAIXOS, BARBAS, CORRENTES, EXTRAS, METAIS, OCULOS, PENTEADOS, PERSONAGEM_NEUTRO, PIERCINGS, SAPATOS, SOBRES, TECIDOS, TEXTURAS, TOPOS,
  escreverPersonagem, lerPersonagem, normalizar, type Personagem, type Tracos, type Visual,
} from '../personagem/tipos';
import './personagem.css';

type Aba = 'estilos' | 'roupas' | 'detalhes' | 'aparencia';
const ABAS: [Aba, string][] = [['estilos', 'Estilos'], ['roupas', 'Roupas'], ['detalhes', 'Acessórios'], ['aparencia', 'Aparência']];

const CORES_ROUPA: [string, string][] = [
  ['#f2ece0', 'Creme'], ['#b9b4aa', 'Cinza claro'], ['#55555a', 'Cinza'], ['#1b1a1c', 'Preto'], ['#2f3b50', 'Azul-marinho'], ['#3c5d8f', 'Azul'],
  ['#5b5c46', 'Verde-oliva'], ['#2f5145', 'Verde'], ['#a84f2c', 'Terracota'], ['#7c2430', 'Vinho'], ['#d0a13f', 'Mostarda'], ['#cdbb98', 'Bege'], ['#6a4a36', 'Marrom'],
];
const CORES_PELE: [string, string][] = [
  ['#f0cfb4', 'Muito clara'], ['#e0b591', 'Clara'], ['#cda07b', 'Clara média'], ['#b98a68', 'Média'], ['#a0704e', 'Morena'], ['#825538', 'Morena escura'], ['#613c28', 'Escura'], ['#452a1d', 'Muito escura'],
];
const CORES_CABELO: [string, string][] = [
  ['#14100f', 'Preto'], ['#2a1c14', 'Castanho escuro'], ['#4b3020', 'Castanho'], ['#7a5230', 'Castanho claro'], ['#b58a4c', 'Loiro'], ['#8a3d1f', 'Ruivo'], ['#8d8a86', 'Grisalho'], ['#3b5a8f', 'Azul'],
];
const CORES_OLHOS: [string, string][] = [['#2b1a12', 'Castanho escuro'], ['#4a3222', 'Castanho'], ['#7a5a34', 'Mel'], ['#566b45', 'Verde'], ['#54738f', 'Azul'], ['#6d7276', 'Cinza']];

/** Meu personagem: um boneco 3D parecido com você, para experimentar roupas. */
export function MeuPersonagem() {
  const { ajustes, mudarAjustes } = useEstado();
  const [p, setP] = useState<Personagem>(() => (ajustes.personagem ? normalizar(ajustes.personagem) : PERSONAGEM_NEUTRO));
  const [aba, setAba] = useState<Aba>(ajustes.personagem ? 'estilos' : 'aparencia');
  const [foco, setFoco] = useState<Foco>('corpo');
  const [montando, setMontando] = useState(true);
  const [erro, setErro] = useState(false);
  const [fotos, setFotos] = useState<string[] | null>(null);
  const controles = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const cena = useRef<Cena | null>(null);
  const salvar = useRef(mudarAjustes);
  salvar.current = mudarAjustes;
  const mexeu = useRef<Personagem | null>(null);

  useEffect(() => {
    let c: Cena;
    try { c = new Cena(tela.current!); } catch { setErro(true); setMontando(false); return; }
    cena.current = c;
    return () => { cena.current = null; c.destruir(); };
  }, []);

  useEffect(() => {
    let vale = true;
    setMontando(true);
    cena.current?.montar(p).catch(() => setErro(true)).finally(() => { if (vale) setMontando(false); });
    return () => { vale = false; };
  }, [p]);

  // Guarda sozinho, um instante depois da última mudança e também ao sair da tela.
  const guardar = useCallback(() => {
    if (!mexeu.current) return;
    void salvar.current({ personagem: mexeu.current });
    mexeu.current = null;
  }, []);
  useEffect(() => {
    const t = setTimeout(guardar, 600);
    return () => clearTimeout(t);
  }, [p, guardar]);
  useEffect(() => guardar, [guardar]);

  const mudar = (novo: Personagem) => { mexeu.current = novo; setP(novo); };
  const traco = (t: Partial<Tracos>) => { mudar({ ...p, tracos: { ...p.tracos, ...t } }); setFotos(null); };
  const visual = (v: Partial<Visual>) => mudar({ ...p, visual: { ...p.visual, ...v } });
  const olhar = (f: Foco) => { setFoco(f); cena.current?.focar(f); };
  const estilos = useMemo(() => estilosPara(p.tracos), [p.tracos]);

  function abrirAba(a: Aba) {
    setAba(a);
    controles.current?.scrollIntoView({ block: 'start' });
    olhar(a === 'aparencia' || a === 'detalhes' ? 'rosto' : 'corpo');
  }
  async function comparar() {
    const c = cena.current;
    if (!c) return;
    setMontando(true);
    try { setFotos(await c.comparar(estilos.map((e) => ({ ...p, visual: { ...p.visual, ...e.visual } })), p, 420)); } finally { setMontando(false); }
  }

  return (
    <div className="pagina pagina-personagem">
      <header className="cabeca-pagina">
        <h1>Meu personagem</h1>
        <p className="subtitulo">Um boneco 3D parecido com você, para experimentar roupas antes de comprar.</p>
      </header>
      <div className="provador">
        <div className="palco-coluna">
          <div className="palco">
            <canvas ref={tela} role="img" aria-label={`Seu personagem 3D: ${TOPOS[p.visual.topo]}, ${BAIXOS[p.visual.baixo]} e ${SAPATOS[p.visual.sapato]}`} />
            {montando && <p className="palco-aviso" role="status">Montando…</p>}
            {erro && <p className="palco-erro">Este aparelho não conseguiu abrir o 3D. Tente atualizar o navegador ou abrir em outro aparelho.</p>}
            <div className="palco-botoes">
              <button type="button" onClick={() => cena.current?.girar(-45)} aria-label="Girar para a esquerda">⟲</button>
              <button type="button" className="palco-foco" aria-pressed={foco === 'rosto'} onClick={() => olhar(foco === 'rosto' ? 'corpo' : 'rosto')}>{foco === 'rosto' ? 'Ver corpo' : 'Ver rosto'}</button>
              <button type="button" onClick={() => cena.current?.girar(45)} aria-label="Girar para a direita">⟳</button>
            </div>
          </div>
        </div>
        <div className="controles" ref={controles}>
          <div className="abas-personagem" role="tablist" aria-label="O que mudar">
            {ABAS.map(([id, nome]) => (
              <button key={id} type="button" role="tab" id={`aba-${id}`} aria-selected={aba === id} aria-controls="painel-personagem" onClick={() => abrirAba(id)}>{nome}</button>
            ))}
          </div>
          <div id="painel-personagem" role="tabpanel" aria-labelledby={`aba-${aba}`} className="painel-controles">
            {aba === 'estilos' && (
              <Estilos estilos={estilos} atual={p.visual} fotos={fotos} ocupado={montando} comparar={comparar}
                vestir={(e) => { visual(e.visual); olhar('corpo'); tocar('toque'); }} />
            )}
            {aba === 'roupas' && <Roupas v={p.visual} mudar={visual} />}
            {aba === 'detalhes' && <Detalhes v={p.visual} mudar={visual} />}
            {aba === 'aparencia' && <Aparencia p={p} mudar={traco} trocar={(n) => { mudar(n); setFotos(null); }} />}
          </div>
        </div>
      </div>
    </div>
  );
}

const vestindo = (e: Estilo, v: Visual) => Object.entries(e.visual).every(([k, x]) => JSON.stringify(v[k as keyof Visual]) === JSON.stringify(x));

function Estilos({ estilos, atual, fotos, ocupado, vestir, comparar }: {
  estilos: Estilo[]; atual: Visual; fotos: string[] | null; ocupado: boolean; vestir: (e: Estilo) => void; comparar: () => void;
}) {
  return (
    <>
      <p>
        Não existe um “melhor estilo” comprovado. Estes quatro são sugestões da Coruja, feitas a partir do seu cabelo, da sua barba e do seu tom de pele.
        Compare e fique com o que tem a ver com você.
      </p>
      {fotos ? (
        <ul className="fotos-estilos">
          {estilos.map((e, i) => (
            <li key={e.id}>
              <button type="button" onClick={() => vestir(e)} aria-label={`Vestir ${e.nome}`}>
                <img src={fotos[i]} alt="" />
                <span>{e.nome}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <button type="button" className="botao-secundario" disabled={ocupado} onClick={comparar}>Comparar os 4 lado a lado</button>
      )}
      {estilos.map((e) => {
        const usa = vestindo(e, atual);
        return (
          <section key={e.id} className={`estilo${usa ? ' estilo-atual' : ''}`} aria-labelledby={`estilo-${e.id}`}>
            <div className="estilo-cabeca">
              <div>
                <h2 id={`estilo-${e.id}`}>{e.nome}</h2>
                <p>{e.ideia}</p>
              </div>
              <button type="button" className={usa ? 'botao-secundario' : 'botao'} aria-pressed={usa} onClick={() => vestir(e)}>{usa ? 'Vestindo' : 'Vestir'}</button>
            </div>
            <details open={usa}>
              <summary>Por que pode combinar com você</summary>
              <ul className="motivos">
                {e.motivos.map((m) => <li key={m.texto}><span className={`etiqueta base-${m.base}`}>{BASES[m.base]}</span> {m.texto}</li>)}
              </ul>
              <p><strong>Cuidado:</strong> {e.cuidado}</p>
              <p><strong>Para começar:</strong> {e.comece}</p>
            </details>
          </section>
        );
      })}
      <Fontes lista={FONTES_ESTILO} />
    </>
  );
}

function Fontes({ lista }: { lista: { texto: string; url: string }[] }) {
  return (
    <details className="fontes-personagem">
      <summary>Fontes</summary>
      <ul>{lista.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{f.texto}</a></li>)}</ul>
    </details>
  );
}

function Escolha<T extends string>({ nome, opcoes, valor, mudar }: { nome: string; opcoes: Record<T, string>; valor: T; mudar: (v: T) => void }) {
  return (
    <fieldset className="escolha">
      <legend>{nome}</legend>
      <div>
        {(Object.keys(opcoes) as T[]).map((k) => (
          <button key={k} type="button" aria-pressed={valor === k} onClick={() => mudar(k)}>{opcoes[k]}</button>
        ))}
      </div>
    </fieldset>
  );
}

function Varias<T extends string>({ nome, opcoes, valor, mudar, nota }: { nome: string; opcoes: Record<T, string>; valor: T[]; mudar: (v: T[]) => void; nota?: (k: T) => ReactNode }) {
  return (
    <fieldset className="escolha">
      <legend>{nome}</legend>
      <div>
        {(Object.keys(opcoes) as T[]).map((k) => {
          const tem = valor.includes(k);
          return (
            <button key={k} type="button" aria-pressed={tem} onClick={() => mudar((Object.keys(opcoes) as T[]).filter((x) => (x === k ? !tem : valor.includes(x))))}>
              {opcoes[k]}{nota && <small>{nota(k)}</small>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Cores({ nome, cores, valor, mudar }: { nome: string; cores: [string, string][]; valor: string; mudar: (c: string) => void }) {
  return (
    <fieldset className="escolha cores">
      <legend>{nome}</legend>
      <div>
        {cores.map(([c, n]) => <button key={c} type="button" aria-label={n} title={n} aria-pressed={valor === c} style={{ background: c }} onClick={() => mudar(c)} />)}
        <label className="outra-cor">
          <input type="color" value={valor} onChange={(e) => mudar(e.target.value)} aria-label={`${nome}: outra cor`} />
          Outra
        </label>
      </div>
    </fieldset>
  );
}

function Regua({ nome, valor, mudar, menos, mais }: { nome: string; valor: number; mudar: (v: number) => void; menos: string; mais: string }) {
  return (
    <label className="regua">
      <span>{nome}</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(valor * 100)} onChange={(e) => mudar(Number(e.target.value) / 100)} />
      <span className="regua-pontas" aria-hidden="true"><span>{menos}</span><span>{mais}</span></span>
    </label>
  );
}

function Roupas({ v, mudar }: { v: Visual; mudar: (v: Partial<Visual>) => void }) {
  return (
    <>
      <section className="grupo"><h2>Em cima</h2>
        <Escolha nome="Peça" opcoes={TOPOS} valor={v.topo} mudar={(topo) => mudar({ topo })} />
        <Cores nome="Cor" cores={CORES_ROUPA} valor={v.corTopo} mudar={(corTopo) => mudar({ corTopo })} />
      </section>
      <section className="grupo"><h2>Por cima</h2>
        <Escolha nome="Peça" opcoes={SOBRES} valor={v.sobre} mudar={(sobre) => mudar({ sobre })} />
        {v.sobre !== 'nada' && <>
          <Escolha nome="Tecido" opcoes={TECIDOS} valor={v.tecidoSobre} mudar={(tecidoSobre) => mudar({ tecidoSobre })} />
          <Cores nome="Cor" cores={CORES_ROUPA} valor={v.corSobre} mudar={(corSobre) => mudar({ corSobre })} />
        </>}
      </section>
      <section className="grupo"><h2>Embaixo</h2>
        <Escolha nome="Peça" opcoes={BAIXOS} valor={v.baixo} mudar={(baixo) => mudar({ baixo })} />
        <Escolha nome="Tecido" opcoes={TECIDOS} valor={v.tecidoBaixo} mudar={(tecidoBaixo) => mudar({ tecidoBaixo })} />
        <Cores nome="Cor" cores={CORES_ROUPA} valor={v.corBaixo} mudar={(corBaixo) => mudar({ corBaixo })} />
      </section>
      <section className="grupo"><h2>Nos pés</h2>
        <Escolha nome="Peça" opcoes={SAPATOS} valor={v.sapato} mudar={(sapato) => mudar({ sapato })} />
        <Cores nome="Cor" cores={CORES_ROUPA} valor={v.corSapato} mudar={(corSapato) => mudar({ corSapato })} />
      </section>
    </>
  );
}

function Detalhes({ v, mudar }: { v: Visual; mudar: (v: Partial<Visual>) => void }) {
  return (
    <>
      <Escolha nome="Cor do metal" opcoes={METAIS} valor={v.metal} mudar={(metal) => mudar({ metal })} />
      <Varias nome="Piercings e brincos" opcoes={PIERCINGS} valor={v.piercings} mudar={(piercings) => mudar({ piercings })} nota={(k) => CICATRIZACAO[k]} />
      <div className="aviso">
        <p>
          O tempo em cada botão é o de cicatrização. Antes de furar de verdade, procure um estúdio que use agulha descartável, e não pistola, e prefira titânio ou
          aço cirúrgico, porque níquel costuma dar alergia. Inchaço, vermelhidão ou sangramento por mais de alguns dias, ou pus, pedem um profissional de saúde.
        </p>
        <Fontes lista={FONTES_PIERCING} />
      </div>
      <Escolha nome="Corrente" opcoes={CORRENTES} valor={v.corrente} mudar={(corrente) => mudar({ corrente })} />
      <Escolha nome="Óculos" opcoes={OCULOS} valor={v.oculos} mudar={(oculos) => mudar({ oculos })} />
      <Varias nome="Outros acessórios" opcoes={EXTRAS} valor={v.extras} mudar={(extras) => mudar({ extras })} />
    </>
  );
}

function Aparencia({ p, mudar, trocar }: { p: Personagem; mudar: (t: Partial<Tracos>) => void; trocar: (p: Personagem) => void }) {
  const { tracos: t } = p;
  const [aviso, setAviso] = useState('');
  async function abrir(arquivo: File | undefined) {
    if (!arquivo) return;
    try { trocar(lerPersonagem(await arquivo.text())); setAviso('Personagem aberto.'); } catch (e) { setAviso((e as Error).message); }
  }
  function guardar() {
    const url = URL.createObjectURL(new Blob([escreverPersonagem(p)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'meu-personagem.json'; a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <section className="grupo"><h2>Seu personagem em arquivo</h2>
        <p className="nota-lateral">Seus traços ficam só neste aparelho e na sua cópia de segurança. O arquivo serve para levar o personagem a outro aparelho.</p>
        <div className="acoes">
          <label className="botao arquivo-personagem">Abrir arquivo<input type="file" accept="application/json,.json" onChange={(e) => { void abrir(e.target.files?.[0]); e.target.value = ''; }} /></label>
          <button type="button" className="botao-secundario" onClick={guardar}>Guardar arquivo</button>
        </div>
        {aviso && <p role="status">{aviso}</p>}
      </section>
      <section className="grupo"><h2>Cabelo</h2>
        <Escolha nome="Penteado" opcoes={PENTEADOS} valor={t.penteado} mudar={(penteado) => mudar({ penteado })} />
        <Escolha nome="Textura" opcoes={TEXTURAS} valor={t.textura} mudar={(textura) => mudar({ textura })} />
        <Regua nome="Comprimento" valor={t.comprimento} mudar={(comprimento) => mudar({ comprimento })} menos="curto" mais="longo" />
        <Regua nome="Volume" valor={t.volume} mudar={(volume) => mudar({ volume })} menos="baixo" mais="alto" />
        <Cores nome="Cor" cores={CORES_CABELO} valor={t.corCabelo} mudar={(corCabelo) => mudar({ corCabelo })} />
      </section>
      <section className="grupo"><h2>Rosto</h2>
        <Cores nome="Tom de pele" cores={CORES_PELE} valor={t.pele} mudar={(pele) => mudar({ pele })} />
        <Cores nome="Olhos" cores={CORES_OLHOS} valor={t.corOlhos} mudar={(corOlhos) => mudar({ corOlhos })} />
        <Regua nome="Largura do rosto" valor={t.rosto} mudar={(rosto) => mudar({ rosto })} menos="fino" mais="largo" />
        <Regua nome="Queixo" valor={t.queixo} mudar={(queixo) => mudar({ queixo })} menos="fino" mais="largo" />
        <Regua nome="Nariz" valor={t.nariz} mudar={(nariz) => mudar({ nariz })} menos="fino" mais="largo" />
        <Regua nome="Lábios" valor={t.labios} mudar={(labios) => mudar({ labios })} menos="finos" mais="grossos" />
        <Regua nome="Abertura dos olhos" valor={t.olhos} mudar={(olhos) => mudar({ olhos })} menos="fechados" mais="abertos" />
        <Regua nome="Sobrancelhas" valor={t.sobrancelha} mudar={(sobrancelha) => mudar({ sobrancelha })} menos="finas" mais="grossas" />
        <Escolha nome="Barba" opcoes={BARBAS} valor={t.barba} mudar={(barba) => mudar({ barba })} />
        {t.barba !== 'nenhuma' && <Regua nome="Força da barba" valor={t.barbaForca} mudar={(barbaForca) => mudar({ barbaForca })} menos="rala" mais="cheia" />}
      </section>
      <section className="grupo"><h2>Corpo</h2>
        <label className="regua">
          <span>Altura: {(t.altura / 100).toFixed(2).replace('.', ',')} m</span>
          <input type="range" min={140} max={215} value={t.altura} onChange={(e) => mudar({ altura: Number(e.target.value) })} />
        </label>
        <Regua nome="Porte" valor={t.porte} mudar={(porte) => mudar({ porte })} menos="magro" mais="cheio" />
        <Regua nome="Músculos" valor={t.musculo} mudar={(musculo) => mudar({ musculo })} menos="poucos" mais="muitos" />
      </section>
    </>
  );
}
