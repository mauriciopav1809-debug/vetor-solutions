// Dados da página "Meus sites" (Workstation pessoal).
// Conferido em 17/12/2026: cada link foi aberto (HTTP 200) e a versão lida do que está no ar.
// REGRA: nenhuma senha aqui. Os painéis têm login próprio; a página só aponta para eles.

export const VERSAO_SITES = 'Meus sites v1.0';
export const CONFERIDO_EM = '17/12/2026';

const V = 'https://vetorsolutions.dev.br';
const GH = 'https://vetor-solutions.github.io';

// estado: 'ok' (no ar), 'aviso' (no ar, com ressalva), 'fora' (fora do ar)
export const GRUPOS = [
  {
    titulo: 'Clientes da Vetor',
    itens: [
      {
        nome: 'Hallúm · cardápio e painel',
        cliente: 'Hallúm Empório Bar',
        estado: 'ok',
        site: 'https://hallum.vetorsolutions.dev.br/',
        admin: `${V}/hallum-gestao-51e82b44eee0/`,
        versao: 'Cardápio v2.1 · painel 1.3',
        pendente: [
          'Confirmar se a mensagem ao dono (Charbel) já foi enviada e esperar a resposta.',
          'Itens incertos do cardápio impresso: Salada Dúble Crème (R$ 28), dois preços de pizza sem rótulo de tamanho.',
          'Decidir se tira o noindex (aparecer no Google).',
        ],
      },
      {
        nome: 'Di.Ferreira · site e painel',
        cliente: 'Di.Ferreira Especial Coffee Uai (Diego)',
        estado: 'ok',
        site: 'https://diferreira.vetorsolutions.dev.br/',
        admin: `${V}/cafe-gestao-1d50e23af876/`,
        versao: 'Site v3.0 · painel 1.0',
        pendente: [
          'Conferir se o Diego já criou a própria senha no primeiro acesso do painel.',
        ],
      },
      {
        nome: 'Proposta do Terra Morena',
        cliente: 'Shopping Terra Morena (proposta, ainda sem contrato)',
        estado: 'aviso',
        site: `${V}/propostas/terra-morena/`,
        admin: '',
        versao: 'v2.5',
        pendente: [
          'Aguardando resposta do shopping.',
          'O tour 360 original está bloqueado pelo provedor deles; a proposta oferece recolocá-lo com as imagens 360 originais.',
        ],
      },
    ],
  },
  {
    titulo: 'Vetor Solutions',
    itens: [
      {
        nome: 'Site da Vetor',
        cliente: 'Vetor Solutions (próprio)',
        estado: 'ok',
        site: `${V}/`,
        admin: 'https://github.com/vetor-solutions/vetor-solutions',
        adminRotulo: 'Repositório',
        versao: 'v1.3.3',
        pendente: [],
      },
      {
        nome: 'Portfólio',
        cliente: 'Vetor Solutions (próprio)',
        estado: 'ok',
        site: `${V}/portfolio/`,
        admin: '',
        versao: 'v1.3.3 (mesmo site)',
        pendente: [],
      },
      {
        nome: 'Convite do Mateus e da Rafaela',
        cliente: 'Mateus e Rafaela',
        estado: 'aviso',
        site: `${V}/convites/rafaela-e-mateus/`,
        admin: `${GH}/onix-apps/mateus-e-rafaela/questionario/`,
        adminRotulo: 'Questionário',
        versao: 'Sem número na página (último ajuste: ramos sem encobrir texto)',
        pendente: [
          'O endereço antigo do convite (onix-apps/mateus-e-rafaela) está fora do ar (404); só o questionário continua lá. Se alguém ainda tiver esse link, avisar.',
        ],
      },
    ],
  },
  {
    titulo: 'Trabalho',
    itens: [
      {
        nome: 'Workstation CCav',
        cliente: 'CCav / ESA (uso interno)',
        estado: 'aviso',
        site: `${V}/workstation/`,
        admin: '',
        versao: 'Sem número no ar',
        pendente: [
          'Há uma alteração local não salva no repositório (rodapé com v2026.12.16). Não foi tocada; falta decidir se vai ao ar.',
          'O endereço antigo (vetor-solutions.github.io/workstation-ccav) só redireciona para o novo.',
        ],
      },
      {
        nome: 'Workstation pessoal',
        cliente: 'Você',
        estado: 'ok',
        site: `${V}/workstation-k7m4r/`,
        admin: '',
        versao: 'v0.5.0',
        pendente: [],
      },
    ],
  },
  {
    titulo: 'Apps',
    itens: [
      {
        nome: 'EquiScore',
        cliente: 'Plataforma de terceiros (sayoz), não é sua',
        estado: 'aviso',
        site: 'https://equiscore.site/',
        admin: 'https://equiscore.site/entrar',
        adminRotulo: 'Entrar',
        versao: 'O site não informa',
        pendente: [
          'Você é usuário, não administrador do código. Confirmar se quer mantê-lo nesta lista.',
        ],
      },
      {
        nome: 'Régua',
        cliente: 'Vetor Solutions (próprio)',
        estado: 'ok',
        site: `${V}/regua/`,
        admin: '',
        versao: 'v1.2',
        pendente: ['Só calibrada para iPhone 16 (e 15, 15 Pro, 14 Pro, mesma tela). Outros modelos faltam.'],
      },
      {
        nome: 'Mesa de Vinhetas',
        cliente: 'Vetor Solutions (programa para Windows)',
        estado: 'ok',
        site: `${V}/trabalhos/mesa-de-vinhetas/`,
        admin: '',
        versao: 'Programa 3.2.0 (na sua pasta); no ar só a página de apresentação',
        pendente: [],
      },
      {
        nome: 'Afinador',
        cliente: 'Vetor Solutions (próprio)',
        estado: 'ok',
        site: `${V}/afinador/`,
        admin: '',
        versao: 'v4.6',
        pendente: [],
      },
      {
        nome: 'Bancada',
        cliente: 'Projeto pessoal (relatos de projetos com IA)',
        estado: 'fora',
        site: 'https://bancada-ia.github.io/',
        admin: '',
        versao: 'Nada no ar (GitHub Pages responde "site não encontrado")',
        pendente: [
          'Fora do ar. O código está no repositório privado vetor-solutions/bancada-ia, que consta como arquivado. Os 8 relatos publicados em 05/12 não abrem.',
          'Decidir: recolocar no ar ou dar como encerrada.',
        ],
      },
      {
        nome: 'Jogo Abdução em São Thomé',
        cliente: 'Vetor Solutions (próprio)',
        estado: 'ok',
        site: `${V}/jogos/abducao/`,
        admin: '',
        versao: 'Sem número (cópia offline vj-abducao-v1)',
        pendente: ['A cópia antiga em vetor-solutions.github.io/abducao-sao-thome/ ainda abre; o repositório está arquivado.'],
      },
      {
        nome: 'Cronômetro',
        cliente: 'Projeto pessoal (PWA)',
        estado: 'ok',
        site: `${GH}/cronometro/`,
        admin: 'https://github.com/vetor-solutions/cronometro',
        adminRotulo: 'Repositório',
        versao: 'Sem número na página (último ajuste em 15/12)',
        pendente: [],
      },
    ],
  },
  {
    titulo: 'Também encontrei no ar (fora da sua lista)',
    itens: [
      { nome: 'ChronoUTI', cliente: 'Pesquisa de enfermagem', estado: 'ok', site: `${V}/chronouti-v2/`, admin: '', versao: 'Sem número (cópia offline v5)', pendente: [] },
      { nome: 'Simulador Falcon III', cliente: 'CCav / ESA', estado: 'ok', site: `${V}/falcon3/`, admin: '', versao: 'Sem número na página', pendente: [] },
      { nome: 'Telêmetro da Janela', cliente: 'Pessoal', estado: 'ok', site: `${V}/telemetro/`, admin: '', versao: 'Sem número na página (cópia offline v5)', pendente: [] },
      { nome: 'TIMED', cliente: 'Provas de cross country', estado: 'ok', site: `${GH}/timed/`, admin: '', versao: '1.3.1', pendente: [] },
      { nome: 'Hípica da Veiga · resultados ao vivo', cliente: 'Provas hípicas', estado: 'ok', site: `${GH}/onix-apps/hipica-da-veiga/`, admin: '', versao: 'Sem número na página', pendente: [] },
    ],
  },
];
