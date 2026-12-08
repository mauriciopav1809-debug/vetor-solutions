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
    'Logomarcas, vetorização, convites, fotografia, filmagem, planilhas Excel sob medida, impressão 3D e aluguel de Starlink Mini em Três Corações, MG. Peça seu orçamento pelo WhatsApp.',
};

/** Mensagem do botão fixo de WhatsApp e dos CTAs gerais. */
export const mensagens = {
  geral: 'Olá! Vim pelo site da Vetor Solutions e quero pedir um orçamento.',
  portfolio: 'Olá! Vi o portfólio no site da Vetor e quero um trabalho parecido.',
};

export const hero = {
  titulo: 'Do pixel ao vetor.',
  texto:
    'Design, foto e vídeo e soluções sob medida em Três Corações, MG. Cada trabalho sai alinhado, nítido e pronto para qualquer tamanho.',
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
    resumo: 'Ferramentas que resolvem: do controle em planilha à internet no meio do mato.',
    itens: ['Planilhas Excel sob medida', 'Impressão 3D', 'Aluguel de Starlink'],
    cta: 'Orçar soluções',
    mensagem: 'Olá! Vim pelo site e quero um orçamento de SOLUÇÕES (planilha, impressão 3D ou Starlink).',
  },
];

/**
 * PORTFÓLIO
 * Cada item pode ter:
 *  - arte:   nome de uma ilustração em pixel de  src/content/ilustracoes.ts
 *  - imagem: foto ou arte real. Coloque o arquivo em  public/portfolio/  (4:5, ex.: 1200 × 1500 px)
 *            e preencha  imagem: '/portfolio/arquivo.jpg'  e o  alt  (descrição da imagem).
 *  - link:   endereço para abrir ao clicar (opcional).
 * Sem arte e sem imagem, o item aparece como placeholder.
 * categoria: 'design' | 'foto-video' | 'solucoes'
 */
export const portfolio: {
  titulo: string;
  descricao?: string;
  categoria: string;
  arte?: string;
  imagem?: string;
  alt?: string;
  link?: string;
}[] = [
  { titulo: 'Torre de Pedra', descricao: 'Jogo de celular com ranking online', categoria: 'solucoes', arte: 'torre', link: 'https://mauriciopav1809-debug.github.io/torre-de-pedra/' },
  { titulo: 'Cobra Mística', descricao: 'Jogo de celular com ranking online', categoria: 'solucoes', arte: 'cobra', link: 'https://mauriciopav1809-debug.github.io/cobra-mistica/' },
  { titulo: 'Abdução em São Thomé', descricao: 'Jogo de celular', categoria: 'solucoes', arte: 'abducao', link: 'https://mauriciopav1809-debug.github.io/abducao-sao-thome/' },
  { titulo: 'Sites para negócios', descricao: 'Páginas sob medida para o comércio local', categoria: 'solucoes', arte: 'site' },
  { titulo: 'Cronometragem de provas', descricao: 'App de cronômetro que funciona sem internet', categoria: 'solucoes', arte: 'cronometro' },
  { titulo: 'Resultados ao vivo', descricao: 'Placar de competição em tempo real', categoria: 'solucoes', arte: 'podio' },
  { titulo: 'Simulador de carreira', descricao: 'Compara cenários e mostra o resultado', categoria: 'solucoes', arte: 'grafico' },
  { titulo: 'Painel de demandas', descricao: 'Quadro de tarefas ligado a planilha', categoria: 'solucoes', arte: 'painel' },
  { titulo: 'Logomarca', categoria: 'design' },
  { titulo: 'Convite', categoria: 'design' },
  { titulo: 'Ensaio fotográfico', categoria: 'foto-video' },
  { titulo: 'Vídeo de evento', categoria: 'foto-video' },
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
  diaria: 85, // R$ por dia, dentro do período mínimo
  minimoDias: 4,
  /**
   * PREÇO PROGRESSIVO: depois do mínimo, cada dia a mais custa menos.
   * Leia assim: do dia 5 ao 7, cada dia extra custa R$ 60; do 8 ao 14, R$ 45; do 15 em diante, R$ 35.
   * O total nunca diminui quando o cliente soma um dia. Para preço fixo, deixe a lista vazia: []
   */
  diasExtras: [
    { ate: 7, valor: 60 },
    { ate: 14, valor: 45 },
    { ate: 999, valor: 35 },
  ],
  maximoDias: 60,
  /** Exemplos mostrados na tabela da página do Starlink. */
  exemplos: [4, 7, 14, 30],
  publico: ['Sítio', 'Viagem', 'Camping', 'Evento'],
  regras: [
    'Mínimo de 4 dias de aluguel.',
    'Quanto mais dias, menor o valor por dia.',
    'Retirada em Três Corações, MG.',
    'Caução na retirada.',
    'Termo de responsabilidade assinado.',
  ],
  cta: 'Reservar pelo WhatsApp',
  /** {dias} e {total} são trocados automaticamente pela calculadora. */
  mensagem: 'Olá! Quero reservar o Starlink Mini por {dias} dias (total de {total}). Tem disponibilidade?',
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
      'A diária é de R$ 85, com mínimo de 4 dias (R$ 340). A partir do quinto dia, cada dia a mais custa menos. A retirada é feita com caução e termo de responsabilidade.',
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

/** Total do aluguel do Starlink para uma quantidade de dias, com o preço progressivo. */
export function totalStarlink(dias: number): number {
  let total = starlink.diaria * Math.min(dias, starlink.minimoDias);
  let de = starlink.minimoDias;
  for (const faixa of starlink.diasExtras) {
    if (dias <= de) break;
    total += (Math.min(dias, faixa.ate) - de) * faixa.valor;
    de = faixa.ate;
  }
  return total;
}
