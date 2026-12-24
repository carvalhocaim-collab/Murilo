import { useEffect, useState } from 'react';
import { guardarAjustesAvisos, lerAjustesAvisos, planejarAvisos, type AjustesAvisos } from '../dados/avisos';
import { permissaoAvisos, reagendarAvisos } from '../dados/avisosNativo';
import { noAndroid } from '../dados/nativo';
import type { Pessoa } from '../dados/relacoes';

const DIA_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** Ajustes dos avisos no celular: quem, quantos e se o nome aparece. Desligados até você ligar. */
export function AvisosCelular({ pessoas, aoMudar }: { pessoas: Pessoa[]; aoMudar?: (ligado: boolean) => void }) {
  const [a, setA] = useState<AjustesAvisos>(lerAjustesAvisos);
  const [aviso, setAviso] = useState('');
  const android = noAndroid();

  useEffect(() => { guardarAjustesAvisos(a); aoMudar?.(a.ligado); reagendarAvisos(pessoas, a); }, [a, pessoas, aoMudar]);

  async function ligar(v: boolean) {
    if (v && android && !(await permissaoAvisos(true))) {
      setAviso('O Android não deixou o app mandar avisos. Dá para liberar em Configurações › Apps › Centro de Estudos › Notificações.');
      return;
    }
    setAviso('');
    // ao ligar pela primeira vez, já marca quem tem algo para avisar
    setA((x) => ({ ...x, ligado: v, pessoas: v && !x.pessoas.length ? pessoas.map((p) => p.id) : x.pessoas }));
  }

  const proximos = planejarAvisos(pessoas, { ...a, ligado: true }).slice(0, 4);

  return (
    <div className="avisos-celular">
      {!android && <p className="nota-lateral">Os avisos funcionam no app Android. Aqui no navegador, a melhor hora de cada pessoa aparece na lista acima.</p>}
      <label className="linha-check">
        <input type="checkbox" checked={a.ligado} onChange={(e) => ligar(e.target.checked)} />
        <span>Avisar no melhor horário de cada pessoa, e quando tiver algo para perguntar ou uma data</span>
      </label>
      {a.ligado && (
        <>
          <fieldset className="grupo-radio">
            <legend className="rotulo">Na tela bloqueada</legend>
            <label><input type="radio" name="aviso-modo" checked={a.discreto} onChange={() => setA({ ...a, discreto: true })} /> Discreto: sem o nome (“Agora é um bom horário para falar com alguém”)</label>
            <label><input type="radio" name="aviso-modo" checked={!a.discreto} onChange={() => setA({ ...a, discreto: false })} /> Com o nome da pessoa</label>
          </fieldset>
          <label className="rotulo" htmlFor="aviso-max">No máximo por dia</label>
          <select id="aviso-max" value={a.maxDia} onChange={(e) => setA({ ...a, maxDia: Number(e.target.value) })}>
            {[1, 2, 3].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'aviso' : 'avisos'}</option>)}
          </select>
          <fieldset className="grupo-radio">
            <legend className="rotulo">Quem</legend>
            {[...pessoas].sort((x, y) => x.nome.localeCompare(y.nome, 'pt')).map((p) => (
              <label key={p.id}>
                <input type="checkbox" checked={a.pessoas.includes(p.id)} onChange={(e) => setA({ ...a, pessoas: e.target.checked ? [...a.pessoas, p.id] : a.pessoas.filter((x) => x !== p.id) })} /> {p.nome}
              </label>
            ))}
          </fieldset>
          <div>
            <span className="rotulo">Próximos avisos</span>
            {proximos.length === 0 ? (
              <p className="nota-lateral">Nada nos próximos dias. Os avisos de horário precisam da conversa importada ou da rotina marcada na ficha.</p>
            ) : (
              <ul className="lista-simples">
                {proximos.map((x) => (
                  <li key={x.id}>{DIA_SEMANA[x.em.getDay()]} {String(x.em.getHours()).padStart(2, '0')}h: {pessoas.find((p) => p.id === x.pessoaId)?.nome.split(/\s+/)[0]} ({x.tipo === 'data' ? 'data' : x.tipo === 'perguntar' ? 'perguntar' : 'bom horário'})</li>
                ))}
              </ul>
            )}
          </div>
          <p className="nota-lateral">Nunca antes das 9h nem depois das 21h, um por pessoa por dia, e nenhum quando o app sugere dar espaço ou você já marcou “Falei hoje”. O aviso não mostra nada do que você anotou.</p>
        </>
      )}
      {aviso && <p className="nota-lateral" role="status">{aviso}</p>}
    </div>
  );
}
