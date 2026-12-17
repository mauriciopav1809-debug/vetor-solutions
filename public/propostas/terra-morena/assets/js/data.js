/* Terra Morena shopping · dados da proposta v2.1
   REAL (do site oficial shoppingterramorena.com.br): textos institucionais, endereço, 38 lojas, 48 salas do Office,
   mais de 150 vagas, cine-teatro de 270 lugares, segmentos previstos, corretores, administrativo, e-mail, tour virtual,
   incorporação (TC Empreendimentos) e arquitetura (Fabio Dias Arquitetos).
   DEMONSTRAÇÃO: nomes de lojas, filmes, sessões, eventos, horários, etapas e percentual da obra, data da contagem.
   Quando houver dados reais, eles virão da planilha pelo projeto Apps Script "Terra Morena shopping - Dados". */
window.TM_DATA = {
  config: {
    inauguracao: '2027-10-28T10:00:00-03:00', // data ilustrativa da contagem regressiva
    endereco: 'Av. Rei Pelé, 1117 · Três Corações, MG',
    instagram: 'https://www.instagram.com/terramorenashopping/',
    tour: 'https://tour.meupasseiovirtual.com/view/43lEBBeO4Gz',
    email: 'terramorenashopping@gmail.com',
    mapsRota: 'https://www.google.com/maps/dir/?api=1&destination=Av.+Rei+Pel%C3%A9%2C+1117%2C+Tr%C3%AAs+Cora%C3%A7%C3%B5es+MG',
    endpoint: '' // URL da implantação do Apps Script, quando existir
  },

  // Contatos publicados no site oficial
  contatos: [
    { nome: 'Rafaela Junqueira', papel: 'Corretora', tel: '(35) 98835-5664', zap: '5535988355664' },
    { nome: 'Paulo Gazzola', papel: 'Corretor', tel: '(35) 98885-4467', zap: '5535988854467' },
    { nome: 'Administrativo', papel: 'Atendimento', tel: '(19) 98139-9612', zap: '5519981399612' }
  ],

  // Textos do site oficial, mantidos na íntegra
  textos: {
    historiaTitulo: 'Faça parte dessa história!',
    historia: 'Já está na hora dos tricordianos acreditarem e investirem em Três Corações. Nossa terra é linda, com localização estratégica no sul de Minas, às margens da Fernão Dias, e rica em solo, clima e um povo alegre e acolhedor. O Shopping Terra Morena vem para coroar e valorizar nossa terra, essa terra morena que é canto e prosa no hino de nossa cidade.',
    localTitulo: 'Localização privilegiada',
    local: 'Localizado na Av. Rei Pelé, número 1.117, o Shopping Terra Morena está no coração da parte nova de Três Corações, com grandes avenidas de acesso e fluxo fácil para o centro da cidade.',
    diferenciais: [
      { titulo: 'Moderno', texto: 'Shopping moderno com excelente infraestrutura' },
      { titulo: 'Tranquilidade', texto: 'Segurança para você e seus clientes' },
      { titulo: 'Facilidades', texto: 'Portaria automatizada' },
      { titulo: 'Estacionamento', texto: 'Mais de 150 vagas' }
    ],
    shoppingTitulo: 'Conforto e comodidade',
    shopping: 'Na área do Shopping teremos 38 lojas abrangendo inúmeros segmentos de mercado selecionados para proporcionar um ambiente agradável e com as facilidades e produtos que o consumidor deseja.',
    lojasPrevistas: ['Academia', 'Farmácia', 'Laboratório', 'Cafés', 'Alimentação', 'Bancos', 'Vestuário, acessórios, beleza, entre outros'],
    cinemaTitulo: 'Diversão para toda a família',
    cinema: 'No Shopping Terra Morena o cinema e o cine-teatro terão um papel essencial. Teremos em Três Corações cinema de alta definição de som e imagem, com a mais moderna tecnologia para uma experiência incrível. Além do cinema, a sala maior também será um anfiteatro para 270 pessoas e proporcionará a oportunidade de receber na cidade teatros, apresentações de ballet das escolas da cidade, formaturas e outros eventos importantes para nossa população.',
    officeTitulo: 'Bem-estar para você e seus clientes',
    office: 'O Terra Morena Office usufrui de todos os benefícios do complexo do Shopping, além de oferecer aos visitantes:',
    officeItens: [
      'Elevadores e total acessibilidade;',
      'Ambiente agradável na recepção e extensivo ao shopping, com restaurantes e cafés complementando a área de espera;',
      'Infraestrutura completa para ar-condicionado e facilidades para você realizar o projeto adequado às suas necessidades.'
    ],
    officeDestaques: [
      { titulo: '48 salas comerciais', texto: 'Todas com estacionamento privativo para venda' },
      { titulo: 'Tudo o que você precisa', texto: 'Segurança, praticidade e acessibilidade para você e seus clientes' },
      { titulo: 'Sofisticação e conforto em cada detalhe', texto: 'Alto padrão e ambiente especial e agradável' }
    ],
    tour: 'Agora ficou ainda mais fácil conhecer todas as novidades que esperam por você no coração de Três Corações! Com apenas alguns cliques, você pode explorar nosso espaço.'
  },

  numeros: [
    { valor: 38, sufixo: '', rotulo: 'lojas de inúmeros segmentos' },
    { valor: 48, sufixo: '', rotulo: 'salas comerciais no Terra Morena Office' },
    { valor: 270, sufixo: '', rotulo: 'lugares no cine-teatro, a sala maior do cinema' },
    { valor: 150, sufixo: '+', rotulo: 'vagas de estacionamento' }
  ],

  categorias: [
    { id: 'moda', nome: 'Vestuário' },
    { id: 'calcados', nome: 'Calçados e acessórios' },
    { id: 'beleza', nome: 'Beleza e saúde' },
    { id: 'casa', nome: 'Casa e presentes' },
    { id: 'tecnologia', nome: 'Tecnologia' },
    { id: 'infantil', nome: 'Infantil' },
    { id: 'esportes', nome: 'Academia e esportes' },
    { id: 'gastronomia', nome: 'Alimentação e cafés' },
    { id: 'lazer', nome: 'Cinema e lazer' },
    { id: 'servicos', nome: 'Serviços e bancos' }
  ],

  // Nomes FICTÍCIOS, só para mostrar como o guia funciona. unidade: posição no mapa (T = Térreo, S = Superior)
  lojas: [
    { id: 'casa-mantiqueira', nome: 'Casa Mantiqueira', cat: 'moda', unidade: 'TA1', ancora: true, desc: 'Loja de departamentos com moda, casa e beleza em três ambientes.', cor: '#3E2A20' },
    { id: 'mercado-verde-vale', nome: 'Mercado Verde Vale', cat: 'servicos', unidade: 'TA2', ancora: true, desc: 'Supermercado com hortifrúti regional, padaria e empório de queijos do Sul de Minas.', cor: '#4F5B45', horario: 'Seg a sáb, 8h às 22h · Dom, 8h às 20h' },
    { id: 'atelie-ipe', nome: 'Ateliê Ipê', cat: 'moda', unidade: 'T01', desc: 'Moda feminina autoral com tecidos naturais e coleções sazonais.', cor: '#C58B3C' },
    { id: 'rio-verde-jeans', nome: 'Rio Verde Jeans', cat: 'moda', unidade: 'T02', desc: 'Jeanswear masculino e feminino, do básico ao premium.', cor: '#2F4858' },
    { id: 'passo-firme', nome: 'Passo Firme', cat: 'calcados', unidade: 'T03', desc: 'Calçados em couro para o dia a dia, botas e linha infantil.', cor: '#9C4A2F' },
    { id: 'otica-horizonte', nome: 'Ótica Horizonte', cat: 'calcados', unidade: 'T04', desc: 'Óculos de grau e de sol com exame de vista no local.', cor: '#6B5B4B' },
    { id: 'farmacia-bem-viver', nome: 'Farmácia Bem Viver', cat: 'beleza', unidade: 'T05', desc: 'Medicamentos, dermocosméticos e aferição de pressão.', cor: '#3B7A57' },
    { id: 'lumi', nome: 'Lumi Cosméticos', cat: 'beleza', unidade: 'T06', desc: 'Maquiagem, perfumaria e cuidados com a pele.', cor: '#B5656B' },
    { id: 'pequeno-andante', nome: 'Pequeno Andante', cat: 'infantil', unidade: 'T07', desc: 'Roupas, sapatos e brinquedos educativos de 0 a 12 anos.', cor: '#D39B4A' },
    { id: 'barro-linho', nome: 'Barro & Linho', cat: 'casa', unidade: 'T08', desc: 'Cerâmica artesanal, mesa posta e decoração com peças mineiras.', cor: '#8C5A3C' },
    { id: 'conecta', nome: 'Conecta', cat: 'tecnologia', unidade: 'T09', desc: 'Celulares, acessórios e assistência técnica expressa.', cor: '#2C3E50' },
    { id: 'laboratorio-vida', nome: 'Laboratório Vida', cat: 'beleza', unidade: 'T10', desc: 'Exames laboratoriais com coleta agendada e resultado pelo celular.', cor: '#4E7A8C' },
    { id: 'joias-aurora', nome: 'Joias Aurora', cat: 'calcados', unidade: 'T11', desc: 'Joias em ouro e prata, relógios e consertos.', cor: '#A07D3B' },
    { id: 'esporte-campeao', nome: 'Esporte Campeão', cat: 'esportes', unidade: 'T12', desc: 'Artigos esportivos, chuteiras e camisas de clubes.', cor: '#1F5F3F' },
    { id: 'cafe-terra', nome: 'Café Terra', cat: 'gastronomia', unidade: 'T13', desc: 'Café especial do Sul de Minas, pão de queijo e doces de fazenda.', cor: '#5A3A28', horario: 'Seg a sáb, 8h às 22h · Dom, 9h às 20h' },
    { id: 'ponto-bancario', nome: 'Ponto Bancário', cat: 'servicos', unidade: 'T14', desc: 'Agência com caixas eletrônicos e atendimento de segunda a sexta.', cor: '#45607A', horario: 'Seg a sex, 10h às 16h · caixas até 22h' },

    { id: 'terra-morena-cinema', nome: 'Terra Morena Cinema', cat: 'lazer', unidade: 'SA1', ancora: true, desc: 'Cinema de alta definição de som e imagem. A sala maior é também um cine-teatro para 270 pessoas.', cor: '#7E1F1F', horario: 'Conforme a programação das sessões' },
    { id: 'academia-movimento', nome: 'Academia Movimento', cat: 'esportes', unidade: 'SA2', ancora: true, desc: 'Musculação, aulas coletivas e avaliação física.', cor: '#C56A3C', horario: 'Seg a sex, 6h às 23h · Sáb, 8h às 14h' },
    { id: 'fogao-mineiro', nome: 'Fogão Mineiro', cat: 'gastronomia', unidade: 'S01', desc: 'Comida mineira no fogão a lenha, servida por quilo e à la carte.', cor: '#7A3B22' },
    { id: 'brasa-nobre', nome: 'Brasa Nobre', cat: 'gastronomia', unidade: 'S02', desc: 'Grelhados na parrilla, cortes nobres e saladas.', cor: '#4A2A1E' },
    { id: 'nonna-pasta', nome: 'Nonna Pasta', cat: 'gastronomia', unidade: 'S03', desc: 'Massas frescas feitas na hora e pizzas de fermentação natural.', cor: '#8E3B2E' },
    { id: 'sushi-kaze', nome: 'Sushi Kaze', cat: 'gastronomia', unidade: 'S04', desc: 'Culinária japonesa com combinados e temakis.', cor: '#2F2F35' },
    { id: 'chapa-1117', nome: 'Chapa 1117', cat: 'gastronomia', unidade: 'S05', desc: 'Hambúrguer artesanal na chapa, batata rústica e milk-shakes.', cor: '#B0452A' },
    { id: 'acai-da-serra', nome: 'Açaí da Serra', cat: 'gastronomia', unidade: 'S06', desc: 'Açaí, sucos naturais e bowls de frutas.', cor: '#5B2C5E' },
    { id: 'pao-de-queijo-da-praca', nome: 'Pão de Queijo da Praça', cat: 'gastronomia', unidade: 'S07', desc: 'Pão de queijo quentinho, café coado e quitandas mineiras.', cor: '#C58B3C' },
    { id: 'gelateria-alvorada', nome: 'Gelateria Alvorada', cat: 'gastronomia', unidade: 'S08', desc: 'Gelatos artesanais com frutas da estação e doce de leite.', cor: '#D9A77A' },
    { id: 'barbearia-navalha', nome: 'Barbearia Navalha', cat: 'beleza', unidade: 'S09', desc: 'Corte, barba e tratamentos com horário marcado.', cor: '#3A3A3A' },
    { id: 'sorriso-pleno', nome: 'Clínica Sorriso Pleno', cat: 'beleza', unidade: 'S10', desc: 'Odontologia, clareamento e ortodontia.', cor: '#5C8AA8' },
    { id: 'studio-equilibrio', nome: 'Studio Equilíbrio', cat: 'esportes', unidade: 'S11', desc: 'Pilates, funcional e alongamento em turmas pequenas.', cor: '#6B8E6B' },
    { id: 'livraria-serra-azul', nome: 'Livraria Serra Azul', cat: 'casa', unidade: 'S12', desc: 'Livros, papelaria fina e cantinho de leitura infantil.', cor: '#34506B' },
    { id: 'pet-prosa', nome: 'Pet Prosa', cat: 'servicos', unidade: 'S13', desc: 'Pet shop com banho e tosa agendados pelo WhatsApp.', cor: '#7A6A3A' },
    { id: 'ponto-do-cidadao', nome: 'Ponto do Cidadão', cat: 'servicos', unidade: 'S14', desc: 'Emissão de documentos, segunda via de contas e atendimento ao público.', cor: '#7D6B5D' }
  ],

  horarios: [
    { area: 'Lojas', semana: 'Seg a sáb, 10h às 22h', domingo: 'Dom e feriados, 14h às 20h' },
    { area: 'Alimentação e cafés', semana: 'Seg a sáb, 11h às 23h', domingo: 'Dom e feriados, 11h às 22h' },
    { area: 'Terra Morena Office', semana: 'Seg a sex, 7h às 19h', domingo: 'Sáb, 8h às 12h' },
    { area: 'Cinema e cine-teatro', semana: 'Conforme as sessões', domingo: 'Conforme as sessões' }
  ],

  filmes: [
    { id: 'ultimo-vaqueiro', titulo: 'O Último Vaqueiro', genero: 'Aventura', duracao: 128, classif: '12', sinopse: 'Um peão aposentado atravessa a Mantiqueira para devolver um cavalo ao dono de quem nunca se despediu.', cores: ['#C58B3C', '#3E2A20'] },
    { id: 'estacao-saudade', titulo: 'Estação Saudade', genero: 'Drama', duracao: 112, classif: '14', sinopse: 'Três irmãs se reencontram na antiga estação ferroviária da cidade e precisam decidir o destino da casa da família.', cores: ['#6B8E9C', '#1E2A33'] },
    { id: 'pipoca-dragao', titulo: 'Pipoca e o Dragão de Barro', genero: 'Animação', duracao: 94, classif: 'L', sinopse: 'Uma menina modela um dragão de argila que ganha vida na noite de São João.', cores: ['#E3A857', '#9C4A2F'] },
    { id: 'linha-de-frente', titulo: 'Linha de Frente', genero: 'Ação', duracao: 131, classif: '16', sinopse: 'Uma equipe de resgate tem uma noite para tirar trabalhadores presos numa mina inundada.', cores: ['#B0452A', '#1A1412'] },
    { id: 'amor-tres-coracoes', titulo: 'Amor em Três Atos', genero: 'Comédia romântica', duracao: 104, classif: '10', sinopse: 'Um técnico de futebol de várzea e uma professora de teatro dividem o mesmo palco por engano.', cores: ['#D98E8E', '#5A2E3A'] },
    { id: 'abismo-silencioso', titulo: 'Abismo Silencioso', genero: 'Suspense', duracao: 99, classif: '16', sinopse: 'Uma espeleóloga descobre que a caverna que estuda guarda um som que ninguém consegue gravar.', cores: ['#4B5B5B', '#0F1414'] }
  ],

  // Sala 1 = cine-teatro (270 lugares, dado real); grade de sessões é demonstração.
  sessoesBase: {
    'ultimo-vaqueiro': { sala: 1, horarios: ['14:10', '17:00', '19:50'], formatos: ['2D', 'LEG'] },
    'estacao-saudade': { sala: 2, horarios: ['15:30', '18:10', '20:45'], formatos: ['2D', 'DUB'] },
    'pipoca-dragao': { sala: 3, horarios: ['13:20', '15:20', '17:20'], formatos: ['3D', 'DUB'] },
    'linha-de-frente': { sala: 2, horarios: ['22:50'], formatos: ['2D', 'DUB'] },
    'amor-tres-coracoes': { sala: 3, horarios: ['19:20', '21:40'], formatos: ['2D', 'LEG'] },
    'abismo-silencioso': { sala: 1, horarios: ['22:30'], formatos: ['2D', 'LEG'] }
  },

  eventos: [
    { id: 'visita-obra', data: '2027-02-20', hora: '9h às 12h', titulo: 'Visita guiada ao canteiro', local: 'Av. Rei Pelé, 1117', tipo: 'Pré-inauguração', desc: 'Grupos de 20 pessoas com equipamento de segurança e conversa com a engenharia da obra.', gratis: true },
    { id: 'encontro-lojistas', data: '2027-03-18', hora: '19h', titulo: 'Encontro de futuros lojistas', local: 'Três Corações', tipo: 'Negócios', desc: 'Apresentação dos segmentos previstos, das plantas das lojas e das salas do Office.', gratis: true },
    { id: 'feira-criativa', data: '2027-05-08', hora: '10h às 20h', titulo: 'Feira Criativa Sul de Minas', local: 'Praça em frente à obra', tipo: 'Cultura', desc: 'Artesanato, música ao vivo e quitandas de produtores da região.', gratis: true },
    { id: 'festival-inauguracao', data: '2027-10-28', hora: '11h às 23h', titulo: 'Festival de Inauguração', local: 'Shopping Terra Morena', tipo: 'Inauguração', desc: 'Pratos especiais nos restaurantes, sessões de estreia no cinema e música ao vivo.', gratis: true },
    { id: 'ballet-cine-teatro', data: '2027-11-27', hora: '19h30', titulo: 'Mostra de ballet das escolas da cidade', local: 'Cine-teatro · 270 lugares', tipo: 'Cultura', desc: 'Primeira mostra de dança no palco do cine-teatro, com escolas de Três Corações.', gratis: false },
    { id: 'cine-ferias', data: '2027-12-15', hora: 'Sessões às 10h', titulo: 'Cine Férias', local: 'Terra Morena Cinema', tipo: 'Cinema', desc: 'Sessões matinais de animação com ingresso promocional para crianças.', gratis: false }
  ],

  obra: [
    { etapa: 'Terraplenagem e fundações', periodo: '2º sem 2025', status: 'concluida' },
    { etapa: 'Estrutura e lajes', periodo: '1º sem 2026', status: 'concluida' },
    { etapa: 'Cobertura e fachada', periodo: '2º sem 2026', status: 'andamento' },
    { etapa: 'Instalações e acabamento', periodo: '1º sem 2027', status: 'prevista' },
    { etapa: 'Montagem das lojas e inauguração', periodo: '2º sem 2027', status: 'prevista' }
  ],
  obraPercentual: 46,

  servicos: [
    { icone: 'carro', nome: 'Estacionamento', desc: 'Mais de 150 vagas, com estacionamento privativo para as salas do Office.' },
    { icone: 'portaria', nome: 'Portaria automatizada', desc: 'Entrada e saída ágeis, com controle automático de acesso.' },
    { icone: 'escudo', nome: 'Segurança', desc: 'Tranquilidade para você e seus clientes.' },
    { icone: 'acessivel', nome: 'Elevadores e acessibilidade', desc: 'Total acessibilidade no shopping e no Office.' },
    { icone: 'neve', nome: 'Ar-condicionado', desc: 'Infraestrutura completa de climatização.' },
    { icone: 'garfo', nome: 'Restaurantes e cafés', desc: 'Alimentação e cafés integrados à recepção do Office.' },
    { icone: 'wifi', nome: 'Wi-Fi gratuito', desc: 'Rede aberta nas áreas comuns.' },
    { icone: 'bebe', nome: 'Fraldário', desc: 'Trocador e sala de amamentação.' }
  ]
};
