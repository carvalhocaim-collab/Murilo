// Quem ganha retrato no app: chave da imagem -> título do artigo na Wikipédia em inglês.
// A foto vem do Wikimedia Commons (a imagem principal do artigo), só com licença livre.
export const RETRATOS = {
  // pensadores das aulas (a chave é o id da aula)
  galileu: 'Galileo Galilei', darwin: 'Charles Darwin', curie: 'Marie Curie', popper: 'Karl Popper', kuhn: 'Thomas Kuhn',
  feynman: 'Richard Feynman', sagan: 'Carl Sagan', smith: 'Adam Smith', keynes: 'John Maynard Keynes', hayek: 'Friedrich Hayek',
  furtado: 'Celso Furtado', sen: 'Amartya Sen', ostrom: 'Elinor Ostrom', socrates: 'Socrates', platao: 'Plato', aristoteles: 'Aristotle',
  epicteto: 'Epictetus', seneca: 'Seneca the Younger', hume: 'David Hume', kant: 'Immanuel Kant', nietzsche: 'Friedrich Nietzsche',
  camus: 'Albert Camus', beauvoir: 'Simone de Beauvoir', herodoto: 'Herodotus', tucidides: 'Thucydides', bloch: 'Marc Bloch',
  braudel: 'Fernand Braudel', hobsbawm: 'Eric Hobsbawm', thompson: 'E. P. Thompson', ginzburg: 'Carlo Ginzburg',
  'sergio-buarque': 'Sérgio Buarque de Holanda', maquiavel: 'Niccolò Machiavelli', hobbes: 'Thomas Hobbes', locke: 'John Locke',
  rousseau: 'Jean-Jacques Rousseau', tocqueville: 'Alexis de Tocqueville', arendt: 'Hannah Arendt', rawls: 'John Rawls',
  bobbio: 'Norberto Bobbio', james: 'William James', freud: 'Sigmund Freud', skinner: 'B. F. Skinner', piaget: 'Jean Piaget',
  vigotski: 'Lev Vygotsky', frankl: 'Viktor Frankl', kahneman: 'Daniel Kahneman', barrett: 'Lisa Feldman Barrett',
  baumeister: 'Roy Baumeister', gigerenzer: 'Gerd Gigerenzer', erikson: 'Erik Erikson', marx: 'Karl Marx', durkheim: 'Émile Durkheim',
  weber: 'Max Weber', mills: 'C. Wright Mills', goffman: 'Erving Goffman', bourdieu: 'Pierre Bourdieu', florestan: 'Florestan Fernandes',
  // aulas de tema que giram em torno de uma pessoa
  descartes: 'René Descartes', sartre: 'Jean-Paul Sartre', utilitarismo: 'John Stuart Mill', 'filosofia-medieval': 'Thomas Aquinas',
  'pre-socraticos': 'Heraclitus', 'lelia-gonzalez': 'Lélia Gonzalez', 'era-vargas': 'Getúlio Vargas', memoria: 'Hermann Ebbinghaus',
  motivacao: 'Edward L. Deci', estresse: 'Hans Selye', 'saude-mental': 'Aaron T. Beck', genetica: 'Rosalind Franklin',
  'vacinas-saude-publica': 'Edward Jenner', 'mudanca-climatica': 'Svante Arrhenius', 'direitos-humanos': 'Eleanor Roosevelt',
  'constituicao-1988': 'Ulysses Guimarães', 'brasil-imperio': 'Luís Gama', 'mundo-do-trabalho': 'Frederick Winslow Taylor',
  'revolucao-industrial': 'James Watt', 'cidadania-movimentos': 'T. H. Marshall', geopolitica: 'Milton Santos',
  // pessoas da seção Mundo (a chave é "pessoa-" + id)
  'pessoa-zumbi': 'Zumbi', 'pessoa-tiradentes': 'Tiradentes', 'pessoa-leopoldina': 'Maria Leopoldina of Austria',
  'pessoa-jose-bonifacio': 'José Bonifácio de Andrada', 'pessoa-luis-gama': 'Luís Gama', 'pessoa-andre-reboucas': 'André Rebouças',
  'pessoa-joaquim-nabuco': 'Joaquim Nabuco', 'pessoa-princesa-isabel': 'Isabel, Princess Imperial of Brazil',
  'pessoa-antonio-conselheiro': 'Antônio Conselheiro', 'pessoa-getulio-vargas': 'Getúlio Vargas', 'pessoa-vladimir-herzog': 'Vladimir Herzog',
  'pessoa-ulysses-guimaraes': 'Ulysses Guimarães', 'pessoa-malinche': 'La Malinche', 'pessoa-las-casas': 'Bartolomé de las Casas',
  'pessoa-atahualpa': 'Atahualpa', 'pessoa-njinga': 'Nzinga of Ndongo and Matamba', 'pessoa-toussaint': 'Toussaint Louverture',
  'pessoa-dessalines': 'Jean-Jacques Dessalines', 'pessoa-robespierre': 'Maximilien Robespierre', 'pessoa-olympe-de-gouges': 'Olympe de Gouges',
  'pessoa-jefferson': 'Thomas Jefferson', 'pessoa-lenin': 'Vladimir Lenin', 'pessoa-zapata': 'Emiliano Zapata', 'pessoa-gandhi': 'Mahatma Gandhi',
  'pessoa-ambedkar': 'B. R. Ambedkar', 'pessoa-mandela': 'Nelson Mandela', 'pessoa-tutu': 'Desmond Tutu', 'pessoa-hitler': 'Adolf Hitler',
  'pessoa-fidel': 'Fidel Castro', 'pessoa-rosalind-franklin': 'Rosalind Franklin', 'pessoa-gorbachev': 'Mikhail Gorbachev',
  'pessoa-rosa-parks': 'Rosa Parks', 'pessoa-bolivar': 'Simón Bolívar',
};

/** Ficha da Biblioteca -> chave do retrato (a primeira pessoa da ficha). */
export const RETRATO_DA_FICHA = {
  'socrates-e-platao': 'socrates', aristoteles: 'aristoteles', 'epicteto-e-seneca': 'epicteto', 'david-hume': 'hume',
  'immanuel-kant': 'kant', 'friedrich-nietzsche': 'nietzsche', 'albert-camus-e-simone-de-beauvoir': 'camus', 'william-james': 'james',
  'sigmund-freud': 'freud', 'b-f-skinner': 'skinner', 'jean-piaget-e-lev-vigotski': 'piaget', 'viktor-frankl': 'frankl',
  'daniel-kahneman': 'kahneman', 'lisa-feldman-barrett': 'barrett', 'roy-baumeister': 'baumeister', 'gerd-gigerenzer': 'gigerenzer',
  'erik-erikson': 'erikson', 'herodoto-e-tucidides': 'herodoto', 'marc-bloch': 'bloch', 'fernand-braudel': 'braudel',
  'eric-hobsbawm-e-e-p-thompson': 'hobsbawm', 'carlo-ginzburg': 'ginzburg', 'sergio-buarque-de-holanda': 'sergio-buarque',
  'karl-marx': 'marx', 'emile-durkheim': 'durkheim', 'max-weber': 'weber', 'c-wright-mills': 'mills', 'erving-goffman': 'goffman',
  'pierre-bourdieu': 'bourdieu', 'florestan-fernandes': 'florestan', 'nicolau-maquiavel': 'maquiavel', 'thomas-hobbes': 'hobbes',
  'john-locke-e-jean-jacques-rousseau': 'locke', 'alexis-de-tocqueville': 'tocqueville', 'hannah-arendt': 'arendt', 'john-rawls': 'rawls',
  'norberto-bobbio': 'bobbio', 'adam-smith': 'smith', 'john-maynard-keynes': 'keynes', 'friedrich-hayek': 'hayek', 'celso-furtado': 'furtado',
  'amartya-sen': 'sen', 'elinor-ostrom': 'ostrom', 'galileu-galilei': 'galileu', 'charles-darwin': 'darwin', 'marie-curie': 'curie',
  'karl-popper-e-thomas-kuhn': 'popper', 'richard-feynman': 'feynman', 'carl-sagan': 'sagan',
};
