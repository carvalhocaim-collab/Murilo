import { AbasArea } from '../componentes/Dividir';
import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, Geometry } from 'geojson';
import paisesTopo from 'world-atlas/countries-110m.json';
import iso from 'i18n-iso-countries';
import pt from 'i18n-iso-countries/langs/pt.json';
import { paisPorCodigo, paises, marcos } from '../conteudo';
import { useEstado } from '../dados/estado';
import { ir } from '../rota';
import { ListaPaises } from './Mundo';

iso.registerLocale(pt);

const L = 960;
const A = 500;

type Regiao = { nome: string; caixa: [number, number, number, number] };
// [oeste, sul, leste, norte] em graus
const REGIOES: Regiao[] = [
  { nome: 'Mundo', caixa: [-180, -58, 180, 84] },
  { nome: 'Américas', caixa: [-170, -56, -30, 72] },
  { nome: 'Europa', caixa: [-25, 34, 45, 71] },
  { nome: 'África e Oriente Médio', caixa: [-20, -36, 65, 42] },
  { nome: 'Ásia', caixa: [40, -10, 150, 60] },
  { nome: 'Oceania', caixa: [110, -48, 180, 0] },
];

const nomePt = (codigo: string, reserva: string) => {
  const a2 = iso.numericToAlpha2(codigo);
  return (a2 && iso.getName(a2, 'pt')) || reserva;
};

/** O mapa do mundo: os países com história ficam coloridos e levam à página deles. */
export function MapaMundo() {
  const { estados } = useEstado();
  const [regiao, setRegiao] = useState(0);
  const [foco, setFoco] = useState<string | null>(null);

  const { formas, projecao } = useMemo(() => {
    const topo = paisesTopo as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    const fc = feature(topo, topo.objects.countries);
    const lista = fc.features.filter((f) => f.properties.name !== 'Antarctica') as Feature<Geometry, { name: string }>[];
    const proj = geoNaturalEarth1().fitSize([L, A], { type: 'FeatureCollection', features: lista });
    const caminho = geoPath(proj);
    return {
      projecao: proj,
      formas: lista.map((f) => ({
        codigo: String(f.id ?? ''),
        nome: nomePt(String(f.id ?? ''), f.properties.name),
        d: caminho(f) ?? '',
      })),
    };
  }, []);

  const viewBox = useMemo(() => {
    const [o, s, l, n] = REGIOES[regiao].caixa;
    if (regiao === 0) return `0 0 ${L} ${A}`;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const lon = o + ((l - o) * i) / 10;
      const lat = s + ((n - s) * i) / 10;
      pts.push(projecao([lon, s])!, projecao([lon, n])!, projecao([o, lat])!, projecao([l, lat])!);
    }
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    // mantém a proporção do mapa
    const w = x1 - x0, h = y1 - y0, alvo = L / A;
    if (w / h > alvo) { const nh = w / alvo; y0 -= (nh - h) / 2; y1 = y0 + nh; }
    else { const nw = h * alvo; x0 -= (nw - w) / 2; x1 = x0 + nw; }
    return `${x0} ${y0} ${x1 - x0} ${y1 - y0}`;
  }, [regiao, projecao]);

  const focado = foco ? formas.find((f) => f.codigo === foco) : null;
  const paisFocado = foco ? paisPorCodigo.get(foco) : undefined;
  const estudado = (id: string) => paisPorCodigo.get(id)?.cartoes.some((c) => estados.has(c.id));

  return (
    <div className="pagina larga">
      <AbasArea area="mundo" atual="mundo" />
      <header className="cabeca-pagina">
        <span className="sobretitulo">Mundo · história e geografia</span>
        <h1>Mapa do mundo</h1>
        <p className="subtitulo">
          Toque num país colorido para ler a história dele: por que importa para o mundo, os momentos que o marcaram e
          como ele aparece na filosofia, na economia, na política e nas outras áreas.
        </p>
      </header>

      <nav className="filtro-areas" aria-label="Aproximar uma região">
        {REGIOES.map((r, i) => (
          <button key={r.nome} type="button" aria-pressed={regiao === i} onClick={() => setRegiao(i)}>
            {r.nome}
          </button>
        ))}
      </nav>

      <div className="mapa-caixa">
        <svg viewBox={viewBox} className="mapa" role="group" aria-label="Mapa do mundo">
          <rect x={-L} y={-A} width={L * 3} height={A * 3} className="mapa-mar" />
          {formas.map((f) => {
            const p = paisPorCodigo.get(f.codigo);
            const classe = p ? (estudado(f.codigo) ? 'pais com-historia estudado' : 'pais com-historia') : 'pais';
            return (
              <path
                key={f.codigo + f.nome}
                d={f.d}
                className={`${classe}${foco === f.codigo ? ' focado' : ''}`}
                tabIndex={p ? 0 : -1}
                role={p ? 'link' : undefined}
                aria-label={p ? `${f.nome}: abrir a história` : undefined}
                onClick={() => (p ? ir(`/pais/${p.id}`) : setFoco(f.codigo))}
                onKeyDown={(e) => {
                  if (p && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    ir(`/pais/${p.id}`);
                  }
                }}
                onMouseEnter={() => setFoco(f.codigo)}
                onFocus={() => setFoco(f.codigo)}
              >
                <title>{f.nome}</title>
              </path>
            );
          })}
        </svg>
        <p className="mapa-legenda" role="status">
          {focado ? (
            paisFocado ? (
              <>
                <strong>{focado.nome}</strong> · toque para abrir a história
              </>
            ) : (
              <>
                <strong>{focado.nome}</strong> · ainda sem página
              </>
            )
          ) : (
            <>
              <span className="amostra com-historia" /> com história ({paises.length}){' '}
              <span className="amostra estudado" /> já estudado <span className="amostra" /> ainda sem página
            </>
          )}
        </p>
      </div>

      <section className="painel" aria-labelledby="todos-paises">
        <h2 id="todos-paises" className="titulo-secao">Todos os países com história</h2>
        <p className="nota-lateral">
          Países pequenos são difíceis de tocar no mapa. Por aqui você chega a todos. Veja também a{' '}
          <a href="#/marcos">história em {marcos.length} momentos marcantes</a> e as{' '}
          <a href="#/personagens">pessoas que mudaram a história</a>.
        </p>
        <ListaPaises />
      </section>
    </div>
  );
}
