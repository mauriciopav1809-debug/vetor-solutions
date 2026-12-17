// Notícias do café: lê as fontes e acrescenta UMA notícia nova por dia em public/diferreira/noticias.json.
// Roda na publicação (GitHub Actions), sem servidor e sem chave. O arquivo é o histórico: nada que já entrou
// é trocado ou apagado; a mais recente fica em cima. Só entra o que a própria fonte publicou: título, resumo, data e link.
// Se as fontes falharem ou não houver notícia nova, o arquivo fica como está. Uso: node scripts/diferreira-noticias.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const ARQ = process.env.NOTICIAS_ARQ || new URL('../public/diferreira/noticias.json', import.meta.url);
const CAFE = /cafeicult|caf[eé] especial|caf[eé]s especiais|gr[aã]os? de caf[eé]|safra (de )?caf[eé]|pre[cç]o do caf[eé]|mercado do caf[eé]|cooperativa|torrefa|torra|barista|ar[aá]bica|robusta|funcaf[eé]|exporta[cç][aã]o de caf[eé]|produ[cç][aã]o de caf[eé]|lavoura de caf[eé]|conilon|cafeeir/i;
const FORA = /caf[eé] da manh[aã]|aposentad|confraterniza|futebol|elei[cç][aã]o|pol[ií]cia|caf[eé] com (o|a|os|as) /i;
const FONTES = [
  {
    id: 'google-cafe-especial',
    fonte: 'Google Notícias',
    url: 'https://news.google.com/rss/search?q=%22caf%C3%A9+especial%22&hl=pt-BR&gl=BR&ceid=BR:pt-419',
    tipo: 'rss',
    max: 20,
  },
  {
    id: 'google-cafeicultura',
    fonte: 'Google Notícias',
    url: 'https://news.google.com/rss/search?q=cafeicultura+OR+%22safra+de+caf%C3%A9%22+OR+%22pre%C3%A7o+do+caf%C3%A9%22&hl=pt-BR&gl=BR&ceid=BR:pt-419',
    tipo: 'rss',
    max: 20,
  },
  {
    id: 'cafeicultura',
    fonte: 'Revista Cafeicultura',
    url: 'https://revistacafeicultura.com.br/feed/',
    tipo: 'rss',
    max: 10,
  },
];
const HIST_MAX = 800;
const RESUMO = 240;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' };
const decodifica = (s) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const texto = (s = '') => decodifica(decodifica(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const corta = (s) => {
  if (s.length <= RESUMO) return s;
  const c = s.slice(0, RESUMO - 1);
  const f = c.lastIndexOf('. ');
  return f > RESUMO * 0.6 ? c.slice(0, f + 1) : `${c.replace(/\s+\S*$/, '')}…`;
};
const dataIso = (s) => { const d = new Date(texto(s)); return Number.isNaN(+d) ? '' : d.toISOString(); };
const campo = (bloco, ...nomes) => {
  for (const n of nomes) {
    const m = bloco.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    if (m && texto(m[1])) return m[1];
  }
  return '';
};
// Só aceita link https do próprio domínio da fonte (Google Notícias redireciona para o veículo).
const linkDa = (fonte, u) => {
  try {
    const x = new URL(decodifica(u).trim(), fonte.url);
    const base = new URL(fonte.url).hostname.replace(/^www\./, '');
    const host = x.hostname.replace(/^www\./, '');
    const ok = host === base || host.endsWith(`.${base}`) || (base === 'news.google.com' && host === 'news.google.com');
    return x.protocol === 'https:' && ok ? x.href : '';
  } catch { return ''; }
};

const leRss = (fonte, xml) => {
  const blocos = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocos.map((b) => {
    let link = texto(campo(b, 'link'));
    if (!link) { const h = b.match(/<link[^>]*href="([^"]+)"/i); link = h ? h[1] : ''; }
    const fonteTag = texto(campo(b, 'source'));
    const nomeFonte = fonteTag || fonte.fonte;
    let titulo = texto(campo(b, 'title'));
    // O Google Notícias põe " - Veículo" no fim do título; tira quando é repetido.
    if (nomeFonte && titulo.endsWith(` - ${nomeFonte}`)) titulo = titulo.slice(0, -` - ${nomeFonte}`.length);
    let resumo = texto(campo(b, 'description', 'summary', 'content', 'content:encoded'));
    // Muitas fontes repetem o título no resumo; nesse caso fica sem resumo.
    if (resumo.replace(/\s+/g, ' ').toLowerCase().includes(titulo.toLowerCase())) resumo = '';
    return {
      titulo,
      resumo,
      data: dataIso(campo(b, 'pubDate', 'dc:date', 'published', 'updated')),
      link: linkDa(fonte, link),
      fonte: nomeFonte,
    };
  });
};

const baixa = async (url) => {
  const r = await fetch(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; di-ferreira-noticias/1.0)' },
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
};

const hoje = process.env.NOTICIAS_HOJE || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const chaveDe = (t) => (t || '').toLowerCase().replace(/[^a-z0-9áàâãéêíóôõúç]+/gi, ' ').trim().slice(0, 55);

let historico = [];
try {
  historico = (JSON.parse(readFileSync(ARQ, 'utf8')).itens || [])
    .map((n) => ({ ...n, adicionada: n.adicionada || (n.data || '').slice(0, 10) || hoje }));
} catch { /* primeira execução */ }

if (historico.some((n) => n.adicionada === hoje)) {
  console.log(`já entrou a notícia de hoje (${hoje}); histórico com ${historico.length}`);
  process.exit(0);
}

const candidatas = [];
for (const fonte of FONTES) {
  try {
    const corpo = await baixa(fonte.url);
    const lidos = leRss(fonte, corpo)
      .filter((n) => n.titulo && n.link)
      .filter((n) => !FORA.test(`${n.titulo} ${n.resumo}`))
      .filter((n) => CAFE.test(`${n.titulo} ${n.resumo} ${n.fonte}`))
      .slice(0, fonte.max);
    candidatas.push(...lidos);
    console.log(`${fonte.id}: ${lidos.length}`);
  } catch (e) {
    console.warn(`${fonte.id}: falhou (${e.message})`);
  }
}

// A mais nova entre as que ainda não estão no histórico (comparando título e link).
const jaTem = new Set(historico.flatMap((n) => [chaveDe(n.titulo), n.link]));
const nova = candidatas
  .filter((n) => !jaTem.has(chaveDe(n.titulo)) && !jaTem.has(n.link))
  .sort((a, b) => (b.data || '').localeCompare(a.data || ''))[0];

if (!nova) {
  console.log('nenhuma notícia nova hoje; histórico fica como está');
  process.exit(0);
}

historico.unshift({
  titulo: corta(nova.titulo || '').slice(0, 180),
  resumo: corta(nova.resumo || ''),
  fonte: (nova.fonte || 'Café').replace(/^www\./i, ''),
  data: nova.data || '',
  link: nova.link,
  adicionada: hoje,
});

// Mais recente em cima: pela data em que entrou no histórico e, no empate, pela data da notícia.
const final = historico
  .sort((a, b) => b.adicionada.localeCompare(a.adicionada) || (b.data || '').localeCompare(a.data || ''))
  .slice(0, HIST_MAX);

writeFileSync(ARQ, `${JSON.stringify({ atualizado: new Date().toISOString(), itens: final }, null, 2)}\n`);
console.log(`noticias.json: entrou "${nova.titulo}"; histórico com ${final.length}`);
