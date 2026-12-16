/* Filmes iniciais: carregados no banco uma única vez, pelo botão
   "Carregar filmes iniciais" na página de administração. */
export const FILMES_INICIAIS = [
  {
    titulo: 'Soy Cuba', original: 'Я — Куба (Eu sou Cuba)', ano: 1964, direcao: 'Mikhail Kalatozov', pais: 'URSS / Cuba', tipo: 'Ficção',
    cores: ['#1d2b24', '#3f6b4f'],
    sinopse: 'Quatro histórias da Cuba de Batista até a Revolução: a miséria em Havana, o camponês expulso da terra, os estudantes perseguidos e o povo que sobe a Sierra Maestra.',
    contexto: 'Coprodução soviético-cubana filmada logo após a vitória de 1959. Ignorada na época, foi redescoberta nos anos 1990 e hoje é considerada uma obra-prima pela sua câmera em movimento.',
    perguntas: ['Como o filme mostra a relação entre a miséria do povo e o luxo da Havana de Batista?', 'Por que o camponês e o estudante chegam à luta armada?', 'O que o último episódio diz sobre o papel das massas na Revolução?'],
    video: '',
    fontes: [{ site: 'Mosfilm (canal oficial no YouTube)', url: 'https://www.youtube.com/watch?v=lt-RbV8KiC0', nota: 'Versão restaurada em 4K, publicada pelo próprio estúdio, com narração em russo sobre o áudio original.' }]
  },
  {
    titulo: 'Diários de Motocicleta', original: 'Diarios de motocicleta', ano: 2004, direcao: 'Walter Salles', pais: 'Argentina / Brasil / EUA', tipo: 'Ficção',
    cores: ['#5a3a1c', '#c98a3c'],
    sinopse: 'Em 1952, o jovem estudante de medicina Ernesto Guevara e o amigo Alberto Granado cruzam a América do Sul de moto e descobrem a realidade dos trabalhadores do continente.',
    contexto: 'Baseado nos diários do próprio Che. A viagem acontece anos antes de ele conhecer Fidel no México e mostra a formação da sua consciência política.',
    perguntas: ['Quais encontros da viagem mais transformam Ernesto?', 'O que o filme mostra sobre a situação dos trabalhadores na América Latina?', 'Basta a indignação moral para transformar a sociedade? O que falta?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Che – O Argentino', original: 'Che: Part One', ano: 2008, direcao: 'Steven Soderbergh', pais: 'EUA / Espanha / França', tipo: 'Ficção',
    cores: ['#2a2a2a', '#8c1c13'],
    sinopse: 'Do encontro com Fidel Castro no México à tomada de Santa Clara: a guerra de guerrilha na Sierra Maestra até a vitória da Revolução, em janeiro de 1959.',
    contexto: 'Primeira parte do retrato de Che feito por Soderbergh, intercalada com o discurso de Guevara na ONU em 1964.',
    perguntas: ['Como a guerrilha conquistou o apoio dos camponeses?', 'Que papel tiveram a disciplina e a educação dentro do exército rebelde?', 'Por que o regime de Batista desabou tão rápido no final?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Che – A Guerrilha', original: 'Che: Part Two', ano: 2008, direcao: 'Steven Soderbergh', pais: 'EUA / Espanha / França', tipo: 'Ficção',
    cores: ['#1f2620', '#5b6b3a'],
    sinopse: 'Em 1966, Che deixa Cuba e tenta abrir uma frente guerrilheira na Bolívia. Isolado, cercado pelo exército e com pouco apoio, ele é capturado e morto em 1967.',
    contexto: 'Segunda parte do filme de Soderbergh. Mostra o contraste entre a vitória em Cuba e a derrota na Bolívia.',
    perguntas: ['Por que a experiência de Cuba não se repetiu na Bolívia?', 'Qual foi o peso da falta de ligação com os camponeses e com os mineiros?', 'O que essa derrota ensina sobre a relação entre organização e massas?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Memórias do Subdesenvolvimento', original: 'Memorias del subdesarrollo', ano: 1968, direcao: 'Tomás Gutiérrez Alea', pais: 'Cuba', tipo: 'Ficção',
    cores: ['#26262b', '#6c6f7d'],
    sinopse: 'Sérgio, um burguês intelectual, fica em Havana quando a família foge para Miami. Entre 1961 e a Crise dos Mísseis, observa a Revolução de longe, sem conseguir fazer parte dela.',
    contexto: 'Um dos filmes mais importantes do cinema cubano, produzido pelo ICAIC. Mistura ficção com imagens documentais da época.',
    perguntas: ['O que impede Sérgio de participar da Revolução?', 'Como o filme mostra a mentalidade da pequena burguesia diante da mudança?', 'O que significa "subdesenvolvimento" para o personagem e para o filme?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Lucía', original: 'Lucía', ano: 1968, direcao: 'Humberto Solás', pais: 'Cuba', tipo: 'Ficção',
    cores: ['#4a1f2e', '#b0566b'],
    sinopse: 'Três mulheres chamadas Lucía em três momentos de Cuba: a guerra de independência de 1895, a luta contra a ditadura de Machado nos anos 1930 e o campo depois da Revolução.',
    contexto: 'Clássico do ICAIC que liga a luta pela libertação nacional à luta pela emancipação da mulher.',
    perguntas: ['O que muda e o que continua na situação das mulheres entre as três épocas?', 'Por que a Revolução não acaba sozinha com o machismo?', 'Como a luta das mulheres se liga à luta da classe trabalhadora?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Clandestinos', original: 'Clandestinos', ano: 1987, direcao: 'Fernando Pérez', pais: 'Cuba', tipo: 'Ficção',
    cores: ['#14202b', '#2f5c7a'],
    sinopse: 'Havana, fim dos anos 1950: jovens do movimento clandestino imprimem panfletos, organizam ações e enfrentam a polícia de Batista enquanto a guerrilha luta na serra.',
    contexto: 'Mostra a frente urbana da Revolução, menos conhecida que a Sierra Maestra, mas decisiva na luta contra a ditadura.',
    perguntas: ['Qual era o papel da luta nas cidades enquanto a guerrilha lutava no campo?', 'Como a organização clandestina se protegia da repressão?', 'Que qualidades o filme valoriza nos militantes?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'O Homem de Maisinicú', original: 'El hombre de Maisinicú', ano: 1973, direcao: 'Manuel Pérez', pais: 'Cuba', tipo: 'Ficção',
    cores: ['#2b2415', '#7a6a3a'],
    sinopse: 'Baseado em fatos reais: no início dos anos 1960, um agente da segurança cubana se infiltra nos bandos contrarrevolucionários armados que atuavam na serra do Escambray.',
    contexto: 'Retrata a chamada "luta contra bandidos", a guerra contra os grupos armados apoiados pelos EUA depois de 1959.',
    perguntas: ['Por que a Revolução precisou se defender logo depois da vitória?', 'Quem apoiava os bandos contrarrevolucionários?', 'O que o filme mostra sobre o custo pessoal da luta?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'A Primeira Carga ao Machete', original: 'La primera carga al machete', ano: 1969, direcao: 'Manuel Octavio Gómez', pais: 'Cuba', tipo: 'Ficção',
    cores: ['#3a2a14', '#a5793a'],
    sinopse: 'Em 1868, os mambises, rebeldes cubanos, enfrentam o exército espanhol com facões. O filme recria a batalha como se fosse uma reportagem filmada na época.',
    contexto: 'A Guerra dos Dez Anos começou a luta pela independência de Cuba, que os revolucionários de 1959 viam como a sua origem.',
    perguntas: ['Por que os revolucionários de 1959 se viam como herdeiros de 1868?', 'O que a luta contra a Espanha tem em comum com a luta contra o imperialismo?', 'Como a forma de "reportagem" muda o jeito de ver a história?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Now!', original: 'Now!', ano: 1965, direcao: 'Santiago Álvarez', pais: 'Cuba', tipo: 'Documentário',
    cores: ['#111111', '#444444'],
    sinopse: 'Curta de cerca de cinco minutos: fotos e imagens da luta pelos direitos civis nos EUA, montadas ao ritmo da canção "Now!", cantada por Lena Horne.',
    contexto: 'Santiago Álvarez foi o grande documentarista da Revolução. A Cuba revolucionária se solidarizou com a luta do povo negro dos EUA.',
    perguntas: ['Por que um filme cubano sobre o racismo nos EUA?', 'Como a montagem consegue passar tanta força em poucos minutos?', 'Qual a relação entre racismo e capitalismo?'],
    video: '',
    fontes: [{ site: 'Centro Provincial del Cine de Santiago de Cuba (YouTube)', url: 'https://www.youtube.com/watch?v=XrfBUg4M8_o', nota: '' }]
  },
  {
    titulo: 'Hasta la victoria siempre', original: 'Hasta la victoria siempre', ano: 1967, direcao: 'Santiago Álvarez', pais: 'Cuba', tipo: 'Documentário',
    cores: ['#3b0d0d', '#a3161a'],
    sinopse: 'Curta feito em poucas horas depois da notícia da morte de Che na Bolívia, para ser exibido no ato em sua homenagem na Praça da Revolução.',
    contexto: 'Mostra a condição dos povos da América Latina e a figura de Che como símbolo do internacionalismo.',
    perguntas: ['O que significa internacionalismo para Che?', 'Por que a morte de Che teve tanto impacto no mundo?', 'Como manter vivo o legado de um revolucionário sem transformá-lo só em símbolo?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Fidel', original: 'Fidel', ano: 2001, direcao: 'Estela Bravo', pais: 'EUA / Cuba', tipo: 'Documentário',
    cores: ['#1c2a1c', '#4d7a3f'],
    sinopse: 'Documentário biográfico sobre Fidel Castro, com imagens de arquivo e depoimentos, da juventude e do ataque ao Moncada até décadas de Revolução.',
    contexto: 'Estela Bravo, documentarista estadunidense que viveu em Cuba, filmou a Revolução por décadas.',
    perguntas: ['Qual foi o papel do ataque ao Quartel Moncada (1953)?', 'Como a Revolução resistiu ao bloqueio dos EUA?', 'Qual é o papel do indivíduo na história, segundo o marxismo?'],
    video: '',
    fontes: []
  },
  {
    titulo: 'Cuba: Uma Odisseia Africana', original: 'Cuba, an African Odyssey', ano: 2007, direcao: 'Jihan El-Tahri', pais: 'França / Egito', tipo: 'Documentário',
    cores: ['#3a2a10', '#c07d1e'],
    sinopse: 'A participação de Cuba nas lutas de libertação da África: de Che no Congo, em 1965, à guerra de Angola e à derrota do regime do apartheid em Cuito Cuanavale.',
    contexto: 'Um capítulo pouco conhecido do internacionalismo cubano, contado por quem participou.',
    perguntas: ['Por que Cuba mandou combatentes para a África?', 'Qual foi o peso de Cuito Cuanavale no fim do apartheid?', 'Que limites teve esse internacionalismo dirigido por um Estado?'],
    video: '',
    fontes: []
  }
];
