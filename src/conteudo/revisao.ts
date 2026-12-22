/**
 * Registro da revisão de fatos de História e Mundo.
 * Cada correção diz o que estava escrito, o que ficou e de onde veio a conferência.
 */

export const REVISAO = {
  data: 'dezembro de 2026',
  dataCurta: 'dez. 2026',
  oQue:
    'Todas as frases com datas, números ou afirmações fortes nos 26 países, nos 85 marcos e nas 33 pessoas da história, 1.027 frases ao todo, foram lidas uma a uma e comparadas com obras de referência. As duvidosas foram conferidas em fontes específicas. As aulas de História do Brasil de 1995 a 2026 e os momentos ligados a elas vieram depois. Nas aulas, cada fato da linha do tempo traz a sua própria fonte, com link.',
};

export type Correcao = { onde: string; antes: string; depois: string; fonte: string };

export const CORRECOES: Correcao[] = [
  {
    onde: 'Iraque, linha do tempo',
    antes: 'c. 3500 a.C.: Uruk chega a dezenas de milhares de habitantes.',
    depois: 'c. 3100 a.C. Por volta de 3500 a.C. Uruk já crescia, mas a estimativa de dezenas de milhares de moradores vale para o fim do período de Uruk.',
    fonte: 'Metropolitan Museum of Art, "Uruk: The First City" (ensaio do Heilbrunn Timeline of Art History).',
  },
  {
    onde: 'Índia, linha do tempo (fome de Bengala, 1943)',
    antes: '"mesmo sem uma queda grande na produção de alimentos"',
    depois: 'A explicação de Amartya Sen (os pobres perderam o poder de comprar comida) aparece como a dele, e o texto diz que historiadores ainda debatem quanto pesou a queda da colheita.',
    fonte: 'Amartya Sen, Poverty and Famines (1981); Cormac Ó Gráda, "Sufficiency and Sufficiency and Sufficiency" (UCD, 2010), que revisa o debate.',
  },
  {
    onde: 'Espanha, A história em detalhes',
    antes: 'Altamira, "com bisões de mais de 30 mil anos"',
    depois: 'Os bisões foram pintados há cerca de 15 mil anos; alguns sinais da caverna têm mais de 30 mil.',
    fonte: 'Pike et al., "U-Series Dating of Paleolithic Art in 11 Caves in Spain", Science (2012); Museu Nacional de Altamira.',
  },
  {
    onde: 'Argentina, A história em detalhes',
    antes: '"organizações de direitos humanos falam em 30 mil desaparecidos"',
    depois: 'Agora diz também que a comissão oficial (CONADEP) documentou cerca de 9 mil casos em 1984, e por que as organizações estimam 30 mil.',
    fonte: 'CONADEP, Nunca Más (1984); Secretaria de Direitos Humanos da Argentina.',
  },
  {
    onde: 'Gandhi, Pessoas da história',
    antes: 'Marcha do Sal "de cerca de 380 km"',
    depois: 'cerca de 390 km (240 milhas, de Sabarmati a Dandi).',
    fonte: 'Encyclopaedia Britannica, "Salt March".',
  },
  {
    onde: 'Alemanha, México, Peru e Zumbi (revisão anterior)',
    antes: 'Frases exageradas ou incertas apresentadas como fato.',
    depois: 'Tiramos "mais que qualquer país europeu" (Alemanha), reescrevemos a frase sobre violência dos cartéis (México), trocamos por "vários presidentes afastados" (Peru) e a infância de Zumbi passou a aparecer como versão contestada.',
    fonte: 'Encyclopaedia Britannica; Flávio Gomes, Palmares (2005).',
  },
];

export type Fonte = { nome: string; usadaPara: string };

/** Obras de referência usadas para conferir as datas e os números. */
export const FONTES: Fonte[] = [
  { nome: 'Encyclopaedia Britannica (britannica.com)', usadaPara: 'datas de eventos, governos, guerras e biografias' },
  { nome: 'Slave Voyages, banco de dados do tráfico transatlântico (slavevoyages.org)', usadaPara: 'números do tráfico de africanos (12,5 milhões embarcados, cerca de 4,8 milhões para o Brasil)' },
  { nome: 'IBGE, Censo 2022', usadaPara: 'população indígena e dados do Brasil' },
  { nome: 'Lilia Schwarcz e Heloisa Starling, Brasil: uma biografia (2015)', usadaPara: 'história do Brasil, da colônia à Constituição de 1988' },
  { nome: 'Boris Fausto, História do Brasil', usadaPara: 'Império, República, Vargas e ditadura' },
  { nome: 'Comissão Nacional da Verdade (2014)', usadaPara: 'ditadura militar, AI-5 e o caso Herzog' },
  { nome: 'Comissão da Verdade e Reconciliação do Peru (2003)', usadaPara: 'cerca de 69 mil mortos no conflito de 1980 a 2000' },
  { nome: 'CONADEP, Nunca Más (1984)', usadaPara: 'desaparecidos na ditadura argentina' },
  { nome: 'Eric Hobsbawm, A era dos extremos', usadaPara: 'guerras mundiais, revoluções e Guerra Fria' },
  { nome: 'Metropolitan Museum of Art, Heilbrunn Timeline of Art History', usadaPara: 'Mesopotâmia, Egito e antiguidade' },
  { nome: 'Open Science Collaboration, Science (2015)', usadaPara: 'a crise de replicação na psicologia (cerca de 36% confirmados)' },
  { nome: 'Amartya Sen, Poverty and Famines (1981)', usadaPara: 'fome de Bengala' },
];

export const LIMITES =
  'A revisão foi feita pelo Claude, uma IA, e não por um historiador. Ela reduz o risco de erro, mas não o elimina. Números de mortos, populações antigas e estimativas mudam com novas pesquisas; quando o texto diz "cerca de" ou "estimativas", é porque as fontes divergem. Se achar algo estranho, pergunte à Coruja ou confira numa das fontes acima.';
