import { describe, expect, it } from 'vitest';
import { AREAS_ENEM, areaDoTemaEnem, cartaoPorId, ehCartaoDaTrilha, pessoas, pessoasDoMarco, questoesEnem, temasEnem } from '../src/conteudo';
import { habilidadePorId } from '../src/dados/capacidades';

// X = questão anulada
const GABARITO: Record<number, string> = {
  2020: 'AAEDCCEAACBAEBBEDACDBAADADDEBBEBAAADEACAAADBBDABCBDDDAEDBECECBBEDEBDEECBCCCBACDCCADEBDECDDDDBACBDDDECDAEDCCCEDBDDCBDDCAAECEDDACCBAEDCDXDABCCAEDBBCCCABCACCBDXCCCBEEEDBBACCDACBAEBAEC',
  2022: 'DCBDEEAAACABBDBEBACCBEEECCBBDCAAADCCABEDBDECEDEABEEDAEBAAECBECBABCDDAAADBCEDAEACDBBCDCBECAADBADABEABCEEEACCBDDADDCBBCCAEBAEBEBEACCCDDDEECDABEBDCEECDBDCCCCBCXCBAACDBAAACEBABDDEDAEBE',
  2023: 'BBDABDACEEDCCDBADBDEDCCEBCACEACAACAACACBBEAAECDAEECABAACEAADECBDAABCDCABADCDEABAABCDDEBADBDBEABDABDCACDBECDDDBCAAABBACCCADEBECCCEDAEEEDBCCDEEABCBEDCEABBEBDABDDADDAXECAADDCCBEBEABCC',
  2024: 'CAAAEECBECEDDCBDEDDCECBDCBCEADBBDBDDCBEDADEEBCECEBEBCDBADDEBBABCDCAECEDADBAEABEADCEDADACBCBCEAACDEDCAAEDDDEBBDDBECCAEDBBAAACCAEEXCBBCEDABBABBADDDBBCECEADCEBCCCDBADCBEDAECADACDBCECE',
  2025: 'DDDEAECDCEBCECAECAEBCBCBEBABABDEBCEDABCABADDCEDECADCEEDCADBDEBBACDDECBADABBCABACEEDDBCBCEADDCDCBDDCDAEAAEAECEEBDBBCCDCBBBDXBBDCEAEEXABACBECECCADDBECBDDDACBECCDEABBADEDEABEAAXCCBEAD',
};

describe('ENEM', () => {
  it('cada disciplina tem temas e cada tema tem questões', () => {
    for (const d of ['historia', 'geografia', 'filosofia', 'sociologia'])
      expect(temasEnem.filter((t) => t.disciplina === d).length).toBeGreaterThanOrEqual(3);
    for (const d of ['portugues', 'literatura', 'ingles', 'biologia', 'fisica', 'quimica', 'matematica'])
      expect(temasEnem.some((t) => t.disciplina === d), d).toBe(true);
    for (const t of temasEnem) expect(questoesEnem.some((q) => q.tema === t.id), t.id).toBe(true);
  });

  it('as respostas certas não se concentram numa letra só', () => {
    const conta = [0, 0, 0, 0, 0];
    for (const q of questoesEnem) conta[q.correta]++;
    expect(Math.max(...conta)).toBeLessThan(questoesEnem.length * 0.45);
  });

  it('as quatro áreas têm pelo menos 25 questões oficiais, com origem', () => {
    const oficiais = questoesEnem.filter((q) => q.oficial);
    for (const a of AREAS_ENEM)
      expect(oficiais.filter((q) => areaDoTemaEnem(q.tema) === a.id).length, a.id).toBeGreaterThanOrEqual(25);
    for (const q of oficiais) expect(q.id).toBe(`of-${q.oficial!.ano}-${q.oficial!.numero}`);
  });

  // Letras lidas dos gabaritos do Inep (cadernos azuis), na ordem das questões da prova.
  it('as respostas oficiais batem com o gabarito do Inep', () => {
    for (const q of questoesEnem) {
      if (!q.oficial) continue;
      const certa = GABARITO[q.oficial.ano][q.oficial.numero - 1];
      expect('ABCDE'[q.correta], q.id).toBe(certa);
    }
  });

  it('física, química, literatura e inglês têm questões de prova e um exemplo resolvido em cada tema', () => {
    for (const t of temasEnem.filter((x) => ['fisica', 'quimica', 'literatura', 'ingles'].includes(x.disciplina))) {
      expect(questoesEnem.filter((q) => q.tema === t.id && q.oficial).length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.exemplo?.passos.length ?? 0, t.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('questão com figura cita um arquivo e descreve a figura', () => {
    for (const q of questoesEnem) if (q.imagem) expect(q.imagem.descricao.length, q.id).toBeGreaterThan(30);
  });

  it('os degraus de matemática ligados aos temas existem', () => {
    for (const t of temasEnem)
      for (const id of t.ligacoes.capacidades ?? []) expect(habilidadePorId.has(id), `${t.id}: ${id}`).toBe(true);
    for (const t of temasEnem.filter((x) => x.disciplina === 'matematica')) expect(t.ligacoes.capacidades?.length, t.id).toBeGreaterThan(0);
  });

  it('nenhuma alternativa ficou com sobra da leitura do PDF', () => {
    for (const q of questoesEnem)
      for (const a of q.alternativas) {
        expect(a.trim().length, q.id).toBeGreaterThan(0);
        expect(a, q.id).not.toMatch(/CADERNO|AZUL|TECNOLOGIAS|\(cid:/);
      }
  });
});

describe('pessoas da história', () => {
  it('têm cartões fora da trilha e aparecem nos momentos', () => {
    expect(pessoas.length).toBeGreaterThanOrEqual(30);
    const c = pessoas[0].cartoes[0];
    expect(cartaoPorId.get(c.id)).toBeTruthy();
    expect(ehCartaoDaTrilha(c.id)).toBe(false);
    expect(pessoasDoMarco('his-haiti').map((p) => p.id)).toContain('toussaint');
  });
});
