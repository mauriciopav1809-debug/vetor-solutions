/* Terra Morena shopping · dados de DEMONSTRAÇÃO (proposta comercial).
   Lojas, filmes, sessões, eventos, horários e números são ilustrativos.
   Quando houver dados reais, eles virão da planilha pelo projeto Apps Script
   "Terra Morena shopping - Dados" (ver apps-script/LEIA-ME.txt) e este arquivo vira só reserva. */
window.TM_DATA = {
  config: {
    // Data ilustrativa da inauguração, usada na contagem regressiva.
    inauguracao: '2027-10-28T10:00:00-03:00',
    endereco: 'Av. Rei Pelé, 1117 · Três Corações, MG',
    instagram: 'https://www.instagram.com/terramorenashopping/',
    mapsBusca: 'https://www.google.com/maps/search/?api=1&query=Av.+Rei+Pel%C3%A9%2C+1117%2C+Tr%C3%AAs+Cora%C3%A7%C3%B5es+MG',
    mapsRota: 'https://www.google.com/maps/dir/?api=1&destination=Av.+Rei+Pel%C3%A9%2C+1117%2C+Tr%C3%AAs+Cora%C3%A7%C3%B5es+MG',
    // Preencher com a URL da implantação do Apps Script para puxar dados reais.
    endpoint: ''
  },

  numeros: [
    { valor: 32, sufixo: '', rotulo: 'operações entre lojas, restaurantes e serviços' },
    { valor: 5, sufixo: '', rotulo: 'salas de cinema, uma delas VIP' },
    { valor: 600, sufixo: '', rotulo: 'vagas de estacionamento coberto' },
    { valor: 2, sufixo: '', rotulo: 'pisos com praça central iluminada' }
  ],

  categorias: [
    { id: 'moda', nome: 'Moda' },
    { id: 'calcados', nome: 'Calçados e acessórios' },
    { id: 'beleza', nome: 'Beleza e saúde' },
    { id: 'casa', nome: 'Casa e presentes' },
    { id: 'tecnologia', nome: 'Tecnologia' },
    { id: 'infantil', nome: 'Infantil' },
    { id: 'esportes', nome: 'Esportes' },
    { id: 'gastronomia', nome: 'Gastronomia' },
    { id: 'lazer', nome: 'Lazer' },
    { id: 'servicos', nome: 'Serviços' }
  ],

  // unidade: código da posição no mapa (T = Piso Térreo, S = Piso Superior)
  lojas: [
    { id: 'casa-mantiqueira', nome: 'Casa Mantiqueira', cat: 'moda', unidade: 'TA1', ancora: true, desc: 'Loja de departamentos com moda, casa e beleza em três ambientes.', cor: '#3E2A20' },
    { id: 'mercado-verde-vale', nome: 'Mercado Verde Vale', cat: 'servicos', unidade: 'TA2', ancora: true, desc: 'Supermercado com hortifrúti regional, padaria e empório de queijos do Sul de Minas.', cor: '#5B6B3A', horario: 'Seg a sáb, 8h às 22h · Dom, 8h às 20h' },
    { id: 'atelie-ipe', nome: 'Ateliê Ipê', cat: 'moda', unidade: 'T01', desc: 'Moda feminina autoral com tecidos naturais e coleções sazonais.', cor: '#C58B3C' },
    { id: 'rio-verde-jeans', nome: 'Rio Verde Jeans', cat: 'moda', unidade: 'T02', desc: 'Jeanswear masculino e feminino, do básico ao premium.', cor: '#2F4858' },
    { id: 'passo-firme', nome: 'Passo Firme', cat: 'calcados', unidade: 'T03', desc: 'Calçados em couro para o dia a dia, botas e linha infantil.', cor: '#9C4A2F' },
    { id: 'otica-horizonte', nome: 'Ótica Horizonte', cat: 'calcados', unidade: 'T04', desc: 'Óculos de grau e de sol com exame de vista no local.', cor: '#6B5B4B' },
    { id: 'farmacia-bem-viver', nome: 'Farmácia Bem Viver', cat: 'beleza', unidade: 'T05', desc: 'Medicamentos, dermocosméticos e aferição de pressão.', cor: '#3B7A57' },
    { id: 'lumi', nome: 'Lumi Cosméticos', cat: 'beleza', unidade: 'T06', desc: 'Maquiagem, perfumaria e cuidados com a pele.', cor: '#B5656B' },
    { id: 'pequeno-andante', nome: 'Pequeno Andante', cat: 'infantil', unidade: 'T07', desc: 'Roupas, sapatos e brinquedos educativos de 0 a 12 anos.', cor: '#D39B4A' },
    { id: 'barro-linho', nome: 'Barro & Linho', cat: 'casa', unidade: 'T08', desc: 'Cerâmica artesanal, mesa posta e decoração com peças mineiras.', cor: '#8C5A3C' },
    { id: 'conecta', nome: 'Conecta', cat: 'tecnologia', unidade: 'T09', desc: 'Celulares, acessórios e assistência técnica expressa.', cor: '#2C3E50' },
    { id: 'livraria-serra-azul', nome: 'Livraria Serra Azul', cat: 'casa', unidade: 'T10', desc: 'Livros, papelaria fina e cantinho de leitura infantil.', cor: '#34506B' },
    { id: 'joias-aurora', nome: 'Joias Aurora', cat: 'calcados', unidade: 'T11', desc: 'Joias em ouro e prata, relógios e consertos.', cor: '#A07D3B' },
    { id: 'esporte-campeao', nome: 'Esporte Campeão', cat: 'esportes', unidade: 'T12', desc: 'Artigos esportivos, chuteiras e camisas de clubes.', cor: '#1F5F3F' },
    { id: 'cafe-terra', nome: 'Café Terra', cat: 'gastronomia', unidade: 'T13', desc: 'Café especial do Sul de Minas, pão de queijo e doces de fazenda.', cor: '#5A3A28', horario: 'Seg a sáb, 8h às 22h · Dom, 9h às 20h' },
    { id: 'pet-prosa', nome: 'Pet Prosa', cat: 'servicos', unidade: 'T14', desc: 'Pet shop com banho e tosa agendados pelo WhatsApp.', cor: '#7A6A3A' },

    { id: 'cine-morena', nome: 'Cine Morena', cat: 'lazer', unidade: 'SA1', ancora: true, desc: 'Cinco salas com projeção a laser, uma sala VIP com poltronas reclináveis.', cor: '#2A1C15', horario: 'Conforme a programação das sessões' },
    { id: 'arena-kids', nome: 'Arena Kids & Games', cat: 'lazer', unidade: 'SA2', ancora: true, desc: 'Parque indoor com brinquedos, jogos eletrônicos e espaço de festas.', cor: '#C56A3C' },
    { id: 'fogao-mineiro', nome: 'Fogão Mineiro', cat: 'gastronomia', unidade: 'S01', desc: 'Comida mineira no fogão a lenha, servida por quilo e à la carte.', cor: '#7A3B22' },
    { id: 'brasa-nobre', nome: 'Brasa Nobre', cat: 'gastronomia', unidade: 'S02', desc: 'Grelhados na parrilla, cortes nobres e saladas.', cor: '#4A2A1E' },
    { id: 'nonna-pasta', nome: 'Nonna Pasta', cat: 'gastronomia', unidade: 'S03', desc: 'Massas frescas feitas na hora e pizzas de fermentação natural.', cor: '#8E3B2E' },
    { id: 'sushi-kaze', nome: 'Sushi Kaze', cat: 'gastronomia', unidade: 'S04', desc: 'Culinária japonesa com combinados e temakis.', cor: '#2F2F35' },
    { id: 'chapa-1117', nome: 'Chapa 1117', cat: 'gastronomia', unidade: 'S05', desc: 'Hambúrguer artesanal na chapa, batata rústica e milk-shakes.', cor: '#B0452A' },
    { id: 'acai-da-serra', nome: 'Açaí da Serra', cat: 'gastronomia', unidade: 'S06', desc: 'Açaí, sucos naturais e bowls de frutas.', cor: '#5B2C5E' },
    { id: 'pao-de-queijo-da-praca', nome: 'Pão de Queijo da Praça', cat: 'gastronomia', unidade: 'S07', desc: 'Pão de queijo quentinho, café coado e quitandas mineiras.', cor: '#C58B3C' },
    { id: 'gelateria-alvorada', nome: 'Gelateria Alvorada', cat: 'gastronomia', unidade: 'S08', desc: 'Gelatos artesanais com frutas da estação e doce de leite.', cor: '#D9A77A' },
    { id: 'barbearia-navalha', nome: 'Barbearia Navalha', cat: 'beleza', unidade: 'S09', desc: 'Corte, barba e tratamentos com horário marcado.', cor: '#3A3A3A' },
    { id: 'sorriso-pleno', nome: 'Clínica Sorriso Pleno', cat: 'beleza', unidade: 'S10', desc: 'Odontologia, clareamento e ortodontia.', cor: '#4E7A8C' },
    { id: 'studio-equilibrio', nome: 'Studio Equilíbrio', cat: 'esportes', unidade: 'S11', desc: 'Pilates, funcional e alongamento em turmas pequenas.', cor: '#6B8E6B' },
    { id: 'lavanderia-bolha', nome: 'Lavanderia Bolha', cat: 'servicos', unidade: 'S12', desc: 'Lavanderia express com entrega no mesmo dia.', cor: '#5C8AA8' },
    { id: 'chaves-cia', nome: 'Chaves & Cia', cat: 'servicos', unidade: 'S13', desc: 'Chaveiro, carimbos, conserto de calçados e afiação.', cor: '#7D6B5D' },
    { id: 'ponto-do-cidadao', nome: 'Ponto do Cidadão', cat: 'servicos', unidade: 'S14', desc: 'Emissão de documentos, segunda via de contas e atendimento ao público.', cor: '#45607A' }
  ],

  horarios: [
    { area: 'Lojas', semana: 'Seg a sáb, 10h às 22h', domingo: 'Dom e feriados, 14h às 20h' },
    { area: 'Gastronomia', semana: 'Seg a sáb, 11h às 23h', domingo: 'Dom e feriados, 11h às 22h' },
    { area: 'Supermercado', semana: 'Seg a sáb, 8h às 22h', domingo: 'Dom, 8h às 20h' },
    { area: 'Cinema', semana: 'Conforme as sessões', domingo: 'Conforme as sessões' }
  ],

  filmes: [
    { id: 'ultimo-vaqueiro', titulo: 'O Último Vaqueiro', genero: 'Aventura', duracao: 128, classif: '12', sinopse: 'Um peão aposentado atravessa a Mantiqueira para devolver um cavalo ao dono de quem nunca se despediu.', cores: ['#C58B3C', '#3E2A20'], destaque: true },
    { id: 'estacao-saudade', titulo: 'Estação Saudade', genero: 'Drama', duracao: 112, classif: '14', sinopse: 'Três irmãs se reencontram na antiga estação ferroviária da cidade e precisam decidir o destino da casa da família.', cores: ['#6B8E9C', '#1E2A33'] },
    { id: 'pipoca-dragao', titulo: 'Pipoca e o Dragão de Barro', genero: 'Animação', duracao: 94, classif: 'L', sinopse: 'Uma menina modela um dragão de argila que ganha vida na noite de São João.', cores: ['#E3A857', '#9C4A2F'] },
    { id: 'linha-de-frente', titulo: 'Linha de Frente', genero: 'Ação', duracao: 131, classif: '16', sinopse: 'Uma equipe de resgate tem uma noite para tirar trabalhadores presos numa mina inundada.', cores: ['#B0452A', '#1A1412'] },
    { id: 'amor-tres-coracoes', titulo: 'Amor em Três Atos', genero: 'Comédia romântica', duracao: 104, classif: '10', sinopse: 'Um técnico de futebol de várzea e uma professora de teatro dividem o mesmo palco por engano.', cores: ['#D98E8E', '#5A2E3A'] },
    { id: 'abismo-silencioso', titulo: 'Abismo Silencioso', genero: 'Suspense', duracao: 99, classif: '16', sinopse: 'Uma espeleóloga descobre que a caverna que estuda guarda um som que ninguém consegue gravar.', cores: ['#4B5B5B', '#0F1414'] }
  ],

  // Grade semanal: horários-base por filme; o app varia sala e formato por dia.
  sessoesBase: {
    'ultimo-vaqueiro': { sala: 1, horarios: ['14:10', '17:00', '19:50', '22:20'], formatos: ['2D', 'LEG'] },
    'estacao-saudade': { sala: 2, horarios: ['15:30', '18:10', '20:45'], formatos: ['2D', 'DUB'] },
    'pipoca-dragao': { sala: 3, horarios: ['13:20', '15:20', '17:20'], formatos: ['3D', 'DUB'] },
    'linha-de-frente': { sala: 4, horarios: ['16:00', '19:00', '21:50'], formatos: ['2D', 'DUB'] },
    'amor-tres-coracoes': { sala: 5, vip: true, horarios: ['18:30', '21:00'], formatos: ['VIP', 'LEG'] },
    'abismo-silencioso': { sala: 3, horarios: ['19:30', '22:00'], formatos: ['2D', 'LEG'] }
  },

  eventos: [
    { id: 'visita-obra', data: '2027-02-20', hora: '9h às 12h', titulo: 'Visita guiada ao canteiro', local: 'Estande de vendas · Av. Rei Pelé', tipo: 'Pré-inauguração', desc: 'Grupos de 20 pessoas com equipamento de segurança e conversa com a engenharia da obra.', gratis: true },
    { id: 'encontro-lojistas', data: '2027-03-18', hora: '19h', titulo: 'Encontro de futuros lojistas', local: 'Auditório da ACITC', tipo: 'Negócios', desc: 'Apresentação do mix de lojas, plantas disponíveis e condições de lançamento.', gratis: true },
    { id: 'feira-criativa', data: '2027-05-08', hora: '10h às 20h', titulo: 'Feira Criativa Sul de Minas', local: 'Praça em frente à obra', tipo: 'Cultura', desc: 'Artesanato, música ao vivo e quitandas de produtores da região.', gratis: true },
    { id: 'torneio-society', data: '2027-07-17', hora: '8h às 17h', titulo: 'Copa Rei Pelé de Society', local: 'Arena parceira', tipo: 'Esporte', desc: 'Torneio aberto para categorias sub-12, sub-15 e livre. Inscrição por equipe.', gratis: false },
    { id: 'festival-gastronomico', data: '2027-10-28', hora: '11h às 23h', titulo: 'Festival Gastronômico de Inauguração', local: 'Praça de alimentação · Piso Superior', tipo: 'Inauguração', desc: 'Pratos especiais criados por cada restaurante para a abertura do shopping.', gratis: true },
    { id: 'cine-ferias', data: '2027-12-15', hora: 'Sessões às 10h', titulo: 'Cine Férias', local: 'Cine Morena', tipo: 'Cinema', desc: 'Sessões matinais de animação com ingresso promocional para crianças.', gratis: false }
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
    { icone: 'carro', nome: 'Estacionamento coberto', desc: '600 vagas, com vagas preferenciais e para motos.' },
    { icone: 'raio', nome: 'Recarga de carro elétrico', desc: 'Quatro pontos no térreo do estacionamento.' },
    { icone: 'acessivel', nome: 'Acessibilidade', desc: 'Elevadores, banheiros adaptados e cadeira de rodas para empréstimo.' },
    { icone: 'bebe', nome: 'Fraldário', desc: 'Sala de amamentação e trocador nos dois pisos.' },
    { icone: 'wifi', nome: 'Wi-Fi gratuito', desc: 'Rede aberta em todo o shopping.' },
    { icone: 'pata', nome: 'Pet friendly', desc: 'Pets na guia ou no colo nas áreas comuns.' },
    { icone: 'caixa', nome: 'Caixas eletrônicos', desc: 'Junto à entrada principal.' },
    { icone: 'achados', nome: 'Achados e perdidos', desc: 'No balcão de atendimento do Piso Térreo.' }
  ]
};
