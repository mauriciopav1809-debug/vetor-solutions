/**
 * ============================================================
 *  CONTEÚDO DO SITE — edite tudo por aqui.
 *  Textos, preços, serviços, portfólio, FAQ e mensagens de WhatsApp.
 *  Depois de salvar: git commit + push na main e o site publica sozinho.
 * ============================================================
 */

export const empresa = {
  nome: 'Vetor Solutions',
  slogan: 'Do pixel ao vetor.',
  cidade: 'Três Corações',
  uf: 'MG',
  url: 'https://vetorsolutions.dev.br',
  whatsapp: '5535984323278',
  whatsappExibicao: '(35) 98432-3278',
  instagram: 'vetor.solutions',
};

export const seo = {
  titulo: 'Vetor Solutions · Design, foto e vídeo em Três Corações, MG',
  descricao:
    'Logomarca, vetorização, convites, foto, vídeo, sites e aluguel de Starlink Mini em Três Corações, MG. Orçamento pelo WhatsApp.',
};

/**
 * CONTADOR DE ACESSOS (Cloudflare Web Analytics: gratuito, sem cookies, invisível no site).
 * Cole aqui o token do site criado em dash.cloudflare.com > Web Analytics. Vazio = desligado.
 */
export const analytics = { cloudflareToken: '4889d007adde485d92ae0806ef466925' };

/** Mensagem do botão fixo de WhatsApp e dos CTAs gerais. */
export const mensagens = {
  geral: 'Olá! Vim pelo site da Vetor Solutions e quero pedir um orçamento.',
  portfolio: 'Olá! Vi o portfólio no site da Vetor e quero um trabalho parecido.',
  /** {trabalho} é trocado pelo nome do trabalho. */
  trabalho: 'Olá! Vi "{trabalho}" no site da Vetor e quero um projeto assim.',
};

export const hero = {
  titulo: 'Do pixel ao vetor.',
  texto:
    'Logomarca, convite, foto, vídeo, site e Starlink para alugar em Três Corações, MG. Você fala direto com quem faz e pede o orçamento pelo WhatsApp.',
  cta: 'Pedir orçamento',
  ctaSecundario: 'Ver serviços',
};

export const servicos = [
  {
    id: 'design',
    numero: '01',
    titulo: 'Design',
    resumo: 'Sua marca desenhada em vetor: nítida no cartão, na fachada e na tela.',
    itens: ['Logomarcas', 'Vetorização', 'Convites', 'Folders', 'Cartões', 'Adesivos'],
    cta: 'Orçar design',
    mensagem: 'Olá! Vim pelo site e quero um orçamento de DESIGN (logomarca, convite, folder, cartão ou adesivo).',
  },
  {
    id: 'foto-video',
    numero: '02',
    titulo: 'Foto e vídeo',
    resumo: 'Imagem para vender, lembrar e divulgar, do clique à edição final.',
    itens: ['Fotografia', 'Filmagem', 'Edição'],
    cta: 'Orçar foto e vídeo',
    mensagem: 'Olá! Vim pelo site e quero um orçamento de FOTO E VÍDEO.',
  },
  {
    id: 'solucoes',
    numero: '03',
    titulo: 'Soluções',
    resumo: 'Site, aplicativo, planilha ou internet via satélite: a ferramenta certa para o seu problema.',
    itens: ['Sites para negócios', 'Aplicativos e sistemas', 'Cronometragem de provas', 'Planilhas Excel sob medida', 'Impressão 3D', 'Aluguel de Starlink'],
    cta: 'Orçar soluções',
    mensagem: 'Olá! Vim pelo site e quero um orçamento de SOLUÇÕES (site, aplicativo, cronometragem, planilha, impressão 3D ou Starlink).',
  },
];

/**
 * PORTFÓLIO
 * Cada item vira um cartão na home e uma página própria em  /trabalhos/<slug>/ .
 *  - slug:      endereço da página (só letras minúsculas e hífen)
 *  - arte:      nome de uma ilustração em pixel de  src/content/ilustracoes.ts
 *  - imagem:    foto ou arte real (opcional). Coloque o arquivo em  public/portfolio/  (4:5, ex.: 1200 × 1500 px)
 *               e preencha  imagem: '/portfolio/arquivo.jpg'  e o  alt . Ela substitui a ilustração.
 *  - sobre:     parágrafos da página do trabalho
 *  - entregas:  lista "o que foi entregue"
 *  - link / rotuloLink: botão para abrir o trabalho (opcional)
 * categoria: 'design' | 'foto-video' | 'solucoes'
 */
export const portfolio: {
  slug: string;
  titulo: string;
  descricao: string;
  categoria: string;
  arte: string;
  imagem?: string;
  alt?: string;
  sobre: string[];
  entregas: string[];
  link?: string;
  rotuloLink?: string;
}[] = [
  {
    slug: 'cabine',
    titulo: 'Cabine',
    descricao: 'Mesa de vinhetas e locução para eventos',
    categoria: 'solucoes',
    arte: 'cabine',
    sobre: [
      'A Cabine é um programa de computador para quem faz o som de um evento: locutor, DJ, igreja, rodeio, prova esportiva. Cada vinheta vira um botão na tela. Um clique e ela toca na hora, sem procurar arquivo.',
      'Na hora de falar, a música de fundo abaixa sozinha e volta quando você termina. Dá para acionar por botão, pela barra de espaço ou só de falar no microfone.',
      'O microfone passa por filtros que seguram a microfonia, o chiado e o estouro da voz. E a mesa comanda a música de fundo, da própria lista ou do Spotify, YouTube Music e Apple Music.',
    ],
    entregas: [
      'Vinhetas em botões, organizadas por abas',
      'Música que abaixa sozinha na locução',
      'Microfone ao vivo com anti-microfonia',
      'Fade de entrada e de saída em cada vinheta',
      'Mixagem automática entre as músicas',
      'Substitui o programa de automação de rádio',
    ],
  },
  {
    slug: 'sites-para-negocios',
    titulo: 'Sites para negócios',
    descricao: 'Páginas sob medida para o comércio local',
    categoria: 'solucoes',
    arte: 'site',
    sobre: ['Páginas de apresentação feitas sob medida para negócios locais. Cada uma é publicada com um link próprio, pronto para mandar no WhatsApp e colocar no Instagram.'],
    entregas: ['Site de uma página com a cara do negócio', 'Pensado primeiro para o celular', 'Publicado e com link para compartilhar'],
  },
  {
    slug: 'cronometragem-de-provas',
    titulo: 'Cronometragem de provas',
    descricao: 'App de cronômetro que funciona sem internet',
    categoria: 'solucoes',
    arte: 'cronometro',
    sobre: ['App de cronometragem para provas de cross country do hipismo. Controla vários competidores em pista ao mesmo tempo, com paradas, tempo concedido, tempo limite e penalidades.', 'Funciona sem internet e pode ser instalado na tela de início do celular.'],
    entregas: ['App que funciona offline', 'Vários competidores ao mesmo tempo', 'Regras da prova já calculadas'],
  },
  {
    slug: 'resultados-ao-vivo',
    titulo: 'Resultados ao vivo',
    descricao: 'Placar de competição em tempo real',
    categoria: 'solucoes',
    arte: 'podio',
    sobre: ['Página de resultados que se atualiza durante a competição, para o público acompanhar a classificação pelo celular.'],
    entregas: ['Placar que atualiza sozinho', 'Feito para abrir no celular', 'Link para divulgar no evento'],
  },
  {
    slug: 'logomarca',
    titulo: 'Logomarca',
    descricao: 'Sua marca desenhada em vetor',
    categoria: 'design',
    arte: 'logomarca',
    sobre: ['Criação de logomarca em vetor: nítida no cartão, na fachada e na tela. Também redesenhamos em vetor a logo que você só tem em foto ou print.'],
    entregas: ['Logomarca em vetor', 'Versões para fundo claro e escuro', 'Arquivos prontos para redes sociais e impressão'],
  },
  {
    slug: 'convite',
    titulo: 'Convite',
    descricao: 'Convites para imprimir e para enviar',
    categoria: 'design',
    arte: 'convite',
    sobre: ['Convites sob medida para casamento, aniversário, formatura e evento, prontos para imprimir ou mandar pelo WhatsApp.'],
    entregas: ['Arte exclusiva', 'Arquivo para gráfica', 'Versão digital para compartilhar'],
  },
  {
    slug: 'ensaio-fotografico',
    titulo: 'Ensaio fotográfico',
    descricao: 'Fotografia de pessoas, produtos e eventos',
    categoria: 'foto-video',
    arte: 'camera',
    sobre: ['Fotografia para vender, lembrar e divulgar: pessoas, produtos e eventos, com tratamento das imagens.'],
    entregas: ['Sessão de fotos', 'Imagens tratadas', 'Entrega digital'],
  },
  {
    slug: 'video-de-evento',
    titulo: 'Vídeo de evento',
    descricao: 'Filmagem e edição',
    categoria: 'foto-video',
    arte: 'video',
    sobre: ['Filmagem e edição de eventos e de vídeos para divulgação, do roteiro ao arquivo final.'],
    entregas: ['Filmagem', 'Edição', 'Vídeo pronto para as redes'],
  },
  {
    slug: 'painel-de-demandas',
    titulo: 'Painel de demandas',
    descricao: 'Quadro de tarefas ligado a planilha',
    categoria: 'solucoes',
    arte: 'painel',
    sobre: ['Painel de trabalho para uma equipe, com quadro de demandas ligado a uma planilha Google. Cada pedido entra, anda e fecha no mesmo lugar.'],
    entregas: ['Painel único para a equipe', 'Quadro de demandas', 'Dados em planilha Google'],
  },
  {
    slug: 'simulador-de-carreira',
    titulo: 'Simulador de carreira',
    descricao: 'Compara cenários e mostra o resultado',
    categoria: 'solucoes',
    arte: 'grafico',
    sobre: ['Simulador que calcula uma pontuação de carreira a partir das regras oficiais, compara cenários lado a lado e mostra quanto vale cada escolha.', 'Funciona sem internet, e os dados ficam só no computador de quem usa.'],
    entregas: ['Cálculo automático pelas regras', 'Comparação de cenários lado a lado', 'Funciona offline'],
  },
  {
    slug: 'torre-de-pedra',
    titulo: 'Torre de Pedra',
    descricao: 'Jogo de celular com ranking online',
    categoria: 'solucoes',
    arte: 'torre',
    sobre: ['Jogo casual de celular com ranking online, ambientado em São Thomé das Letras, MG. Abre direto no navegador, sem instalar nada.'],
    entregas: ['Jogo completo para celular', 'Ranking online', 'Publicação com link para compartilhar'],
    link: 'https://mauriciopav1809-debug.github.io/torre-de-pedra/',
    rotuloLink: 'Jogar agora',
  },
  {
    slug: 'cobra-mistica',
    titulo: 'Cobra Mística',
    descricao: 'Jogo de celular com ranking online',
    categoria: 'solucoes',
    arte: 'cobra',
    sobre: ['Jogo casual de celular com ranking online, ambientado em São Thomé das Letras, MG. Abre direto no navegador, sem instalar nada.'],
    entregas: ['Jogo completo para celular', 'Ranking online', 'Publicação com link para compartilhar'],
    link: 'https://mauriciopav1809-debug.github.io/cobra-mistica/',
    rotuloLink: 'Jogar agora',
  },
  {
    slug: 'abducao-em-sao-thome',
    titulo: 'Abdução em São Thomé',
    descricao: 'Jogo de celular',
    categoria: 'solucoes',
    arte: 'abducao',
    sobre: ['Jogo casual de celular com o clima de São Thomé das Letras, MG. Abre direto no navegador, sem instalar nada.'],
    entregas: ['Jogo completo para celular', 'Publicação com link para compartilhar'],
    link: 'https://mauriciopav1809-debug.github.io/abducao-sao-thome/',
    rotuloLink: 'Jogar agora',
  },
];

export const conceito = {
  rotulo: 'A marca',
  titulo: 'Do pixel ao vetor.',
  texto: [
    'O cursor de pixel lembra de onde a tela veio. As letras em vetor mostram para onde ela vai: nítida em qualquer tamanho.',
    'Na Vetor só existem três direções: horizontal, vertical e 45°. É a regra que mantém cada trabalho limpo, alinhado e sem excesso.',
  ],
  passos: [
    { numero: '01', titulo: 'Pixel', texto: 'O cursor original, quadrado por quadrado. O antigo.' },
    { numero: '02', titulo: 'Três direções', texto: 'Horizontal, vertical e 45°. Nada além disso.' },
    { numero: '03', titulo: 'Vetor', texto: 'Letras de 16 × 18 num grid exato. O novo.' },
  ],
};

export const starlink = {
  titulo: 'Starlink Mini',
  chamada: 'Internet via satélite onde o sinal não chega.',
  texto: 'Alugue o Starlink Mini para sítio, viagem, camping ou evento. Cabe na mochila e liga em minutos.',
  minimoDias: 4,
  maximoDias: 60,
  /**
   * PLANOS: o cliente escolhe o plano de internet. "mensalidade" é o que a Starlink cobra de você por mês
   * (confira na sua conta Starlink e atualize aqui quando houver reajuste).
   * O aluguel sempre cobre a mensalidade inteira do plano, então você nunca sai no prejuízo.
   */
  planos: [
    { id: 'fixo', nome: 'Fixo', uso: 'Para usar parado', descricao: 'Até 100 Mbps, dados ilimitados. Para sítio, camping e evento.', mensalidade: 189 },
    { id: 'viagem', nome: 'Viagem 100 GB', uso: 'Para usar em movimento', descricao: '100 GB em alta velocidade, na estrada ou em qualquer lugar.', mensalidade: 339 },
    { id: 'ilimitado', nome: 'Viagem ilimitado', uso: 'Em movimento, sem limite', descricao: 'Dados ilimitados em alta velocidade, em qualquer lugar.', mensalidade: 619 },
  ],
  /**
   * EQUIPAMENTO: o seu ganho, cobrado por dia em cima do plano.
   * Leia assim: do dia 1 ao 7, R$ 25 por dia; do dia 8 em diante, R$ 15 por dia.
   */
  equipamento: [
    { ate: 7, valor: 25 },
    { ate: 999, valor: 15 },
  ],
  /** A Starlink cobra o plano por mês cheio: a cada 30 dias de aluguel entra mais uma mensalidade. */
  cicloDias: 30,
  /** Preço do kit Starlink Mini para quem compra, usado no comparativo "alugar ou comprar". Confira o valor atual. */
  kitPreco: 1199,
  /** Exemplos mostrados na tabela da página do Starlink. */
  exemplos: [4, 7, 14, 30],
  publico: ['Sítio', 'Evento', 'Obra', 'Camping', 'Viagem'],
  regras: [
    'Mínimo de 4 dias de aluguel.',
    'Plano de internet já incluso no valor.',
    'Quanto mais dias, menor o valor por dia.',
    'Retirada em Três Corações, MG.',
    'Caução na retirada.',
    'Termo de responsabilidade assinado.',
  ],
  cta: 'Reservar pelo WhatsApp',
  /** {dias}, {plano} e {total} são trocados automaticamente pela calculadora. */
  // Opções do campo "Para quê" do mini formulário
  usos: ['Sítio ou fazenda', 'Evento', 'Obra', 'Camping', 'Outro'],
  mensagem: 'Olá! Quero reservar o Starlink Mini por {dias} dias, no plano {plano} (total de {total}). Tem disponibilidade?',
  comoFunciona: [
    { numero: '01', titulo: 'Reserve', texto: 'Chame no WhatsApp com as datas. Confirmamos a disponibilidade.' },
    { numero: '02', titulo: 'Retire', texto: 'Retire em Três Corações com caução e termo de responsabilidade.' },
    { numero: '03', titulo: 'Conecte', texto: 'Ligue na energia, aponte para o céu e use.' },
    { numero: '04', titulo: 'Devolva', texto: 'Devolva no fim do período e a caução é liberada.' },
  ],
};

export const orcamento = {
  titulo: 'Como pedir orçamento',
  passos: [
    { numero: '01', titulo: 'Chame no WhatsApp', texto: 'Conte o que você precisa. Se tiver referência, mande junto.' },
    { numero: '02', titulo: 'Receba a proposta', texto: 'Você recebe valor e prazo, sem compromisso.' },
    { numero: '03', titulo: 'Aprove e pronto', texto: 'Aprovou, o trabalho começa. Você acompanha até a entrega.' },
  ],
  cta: 'Começar pelo WhatsApp',
};

/**
 * DEPOIMENTOS — a seção só aparece quando houver pelo menos um item.
 * Exemplo: { nome: 'Maria S.', contexto: 'Logomarca', texto: 'Ficou perfeito.' }
 */
export const depoimentos: { nome: string; contexto: string; texto: string }[] = [];

export const faq = [
  {
    pergunta: 'Como peço um orçamento?',
    resposta: 'Pelo WhatsApp. Conte o que você precisa e receba valor e prazo, sem compromisso.',
  },
  {
    pergunta: 'Vocês atendem fora de Três Corações?',
    resposta:
      'Sim. Design e planilhas são feitos à distância, para qualquer cidade. Foto, vídeo e a retirada do Starlink acontecem em Três Corações e região.',
  },
  {
    pergunta: 'Em que formato recebo minha logomarca?',
    resposta:
      'Em vetor, que pode ser ampliado sem perder qualidade, e também em imagem pronta para redes sociais e impressão.',
  },
  {
    pergunta: 'Qual é o prazo de entrega?',
    resposta: 'Depende do serviço. O prazo vai escrito no orçamento, antes de você aprovar.',
  },
  {
    pergunta: 'Como funciona o aluguel do Starlink Mini?',
    resposta:
      'Você escolhe o plano de internet e a quantidade de dias, com mínimo de 4. O valor já inclui o plano, e quanto mais dias, menor o valor por dia. A retirada é feita com caução e termo de responsabilidade.',
  },
  {
    pergunta: 'Vocês vetorizam uma logo que só tenho em foto ou print?',
    resposta: 'Sim. Mande a imagem que você tem e ela é redesenhada em vetor, pronta para qualquer tamanho.',
  },
];

export const menu = [
  { rotulo: 'Serviços', href: '/#servicos' },
  { rotulo: 'Portfólio', href: '/#portfolio' },
  { rotulo: 'A marca', href: '/#marca' },
  { rotulo: 'Starlink', href: '/starlink/' },
  { rotulo: 'Dúvidas', href: '/#faq' },
];

/* ---------- utilitários (não precisa mexer) ---------- */

export const wa = (mensagem: string) =>
  `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(mensagem)}`;

export const reais = (valor: number) => `R$ ${Math.round(valor).toLocaleString('pt-BR')}`;

/** Total do aluguel do Starlink: mensalidade do plano (por ciclo de 30 dias) + equipamento por dia. */
export function totalStarlink(dias: number, planoId: string = starlink.planos[0].id): number {
  const plano = starlink.planos.find((p) => p.id === planoId) ?? starlink.planos[0];
  let total = plano.mensalidade * Math.ceil(dias / starlink.cicloDias);
  let de = 0;
  for (const faixa of starlink.equipamento) {
    if (dias <= de) break;
    total += (Math.min(dias, faixa.ate) - de) * faixa.valor;
    de = faixa.ate;
  }
  return total;
}

/** Quanto custa comprar o kit e pagar o mesmo plano pelo mesmo período. */
export function comprarStarlink(dias: number, planoId: string = starlink.planos[0].id): number {
  const plano = starlink.planos.find((p) => p.id === planoId) ?? starlink.planos[0];
  return starlink.kitPreco + plano.mensalidade * Math.ceil(dias / starlink.cicloDias);
}
