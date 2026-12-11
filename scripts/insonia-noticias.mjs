// Notícias do jogo Insônia: lê as fontes e grava public/jogos/insonia/noticias.json.
// Roda na publicação do site (GitHub Actions), que também tem um agendamento diário, sem servidor e sem chave.
// Só entra o que a própria fonte publicou: título, resumo, data e link. Nada é escrito ou traduzido aqui.
// Se uma fonte falhar, ficam as notícias dela que já estavam no arquivo. Uso: node scripts/insonia-noticias.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const ARQ = new URL('../public/jogos/insonia/noticias.json', import.meta.url);
// Os feeds de sono às vezes trazem outros assuntos de saúde: fica só o que fala de sono.
const SONO = /sleep|insomni|melatonin|circadian|\bnap|dream|apn(o)?ea|night owl|wakeful|snor|bedtime|chronotype|drows|slumber/i;
const FONTES = [
  { id: 'anthropic', tema: 'ia', fonte: 'Anthropic', url: 'https://www.anthropic.com/news', tipo: 'anthropic', max: 12 },
  { id: 'sciencedaily-sono', tema: 'sono', fonte: 'ScienceDaily', url: 'https://www.sciencedaily.com/rss/mind_brain/sleep_disorders.xml', tipo: 'rss', max: 10, filtro: SONO },
  { id: 'sciencedaily-saude-sono', tema: 'sono', fonte: 'ScienceDaily', url: 'https://www.sciencedaily.com/rss/health_medicine/sleep_disorders.xml', tipo: 'rss', max: 10, filtro: SONO },
  { id: 'nature-sono', tema: 'sono', fonte: 'Nature', url: 'https://www.nature.com/subjects/sleep.rss', tipo: 'rss', max: 8, filtro: SONO },
];
const MAX_TEMA = 15;
const RESUMO = 320;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' };
const decodifica = (s) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
const texto = (s = '') => decodifica(decodifica(s).replace(/<[^>]+>/g, ' ')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const corta = (s) => {
  if (s.length <= RESUMO) return s;
  const c = s.slice(0, RESUMO - 1);
  const f = c.lastIndexOf('. ');
  return f > RESUMO * 0.55 ? c.slice(0, f + 1) : `${c.replace(/\s+\S*$/, '')}…`;
};
const dataIso = (s) => { const d = new Date(texto(s)); return Number.isNaN(+d) ? '' : d.toISOString(); };
const campo = (bloco, ...nomes) => {
  for (const n of nomes) {
    const m = bloco.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'));
    if (m && texto(m[1])) return m[1];
  }
  return '';
};
// Só aceita link https do próprio domínio da fonte.
const linkDa = (fonte, u) => {
  try {
    const x = new URL(decodifica(u).trim(), fonte.url);
    const base = new URL(fonte.url).hostname.replace(/^www\./, '');
    return x.protocol === 'https:' && (x.hostname === base || x.hostname.endsWith(`.${base}`)) ? x.href : '';
  } catch { return ''; }
};

const leRss = (fonte, xml) => {
  const blocos = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocos.map((b) => {
    let link = texto(campo(b, 'link'));
    if (!link) { const h = b.match(/<link[^>]*href="([^"]+)"/i); link = h ? h[1] : ''; }
    if (!link) { const r = b.match(/rdf:about="([^"]+)"/i); link = r ? r[1] : ''; }
    return {
      titulo: texto(campo(b, 'title')),
      resumo: corta(texto(campo(b, 'description', 'summary', 'content', 'content:encoded'))),
      data: dataIso(campo(b, 'pubDate', 'dc:date', 'published', 'updated', 'prism:publicationDate')),
      link: linkDa(fonte, link),
    };
  });
};

// A página de notícias da Anthropic não tem RSS: cada notícia é uma linha da lista, com título, resumo e data.
const leAnthropic = (fonte, html) => {
  const linhas = html.split(/<li\b[^>]*data-listing-row/i).slice(1);
  const vistos = new Set();
  const itens = [];
  for (const l of linhas) {
    // O link da notícia é o que envolve o título (os outros links da linha são de categoria).
    const href = (l.match(/<a\b[^>]*href="(\/[a-z0-9\/-]+)"[^>]*>(?:(?!<\/a>)[\s\S])*?<h3/i) || [])[1];
    if (!href || vistos.has(href)) continue;
    vistos.add(href);
    itens.push({
      titulo: texto((l.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i) || [])[1]),
      resumo: corta(texto((l.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || [])[1])),
      data: dataIso((l.match(/<time[^>]*>([\s\S]*?)<\/time>/i) || [])[1] || ''),
      link: linkDa(fonte, href),
    });
  }
  return itens;
};

const busca = async (fonte) => {
  const r = await fetch(fonte.url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; VetorSolutions-Insonia/1.0; +https://vetorsolutions.dev.br/jogos/insonia/)', accept: '*/*' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const corpo = await r.text();
  const itens = (fonte.tipo === 'anthropic' ? leAnthropic : leRss)(fonte, corpo)
    .filter((n) => n.titulo && n.link && n.data)
    .filter((n) => !fonte.filtro || (fonte.filtro.test(`${n.titulo} ${n.resumo}`) && !/^(author )?correction/i.test(n.titulo)))
    .sort((a, b) => b.data.localeCompare(a.data))
    .slice(0, fonte.max)
    .map((n) => ({ id: fonte.id, tema: fonte.tema, fonte: fonte.fonte, ...n }));
  if (!itens.length) throw new Error('nenhuma notícia reconhecida');
  return itens;
};

let antes = { itens: [] };
try { antes = JSON.parse(readFileSync(ARQ, 'utf8')); } catch { /* primeira vez */ }

const itens = [], relato = [];
for (const f of FONTES) {
  try {
    const novos = await busca(f);
    itens.push(...novos);
    relato.push({ fonte: f.id, ok: true, itens: novos.length });
  } catch (e) {
    const velhos = (antes.itens || []).filter((n) => n.id === f.id);
    itens.push(...velhos);
    relato.push({ fonte: f.id, ok: false, erro: String(e.message || e), mantidos: velhos.length });
  }
}

// Sem repetidos (o mesmo link em duas fontes), mais novos primeiro, no máximo MAX_TEMA por assunto.
const vistos = new Set(), porTema = {};
const final = itens
  .sort((a, b) => b.data.localeCompare(a.data))
  .filter((n) => { const k = n.link.replace(/[?#].*$/, ''); if (vistos.has(k)) return false; vistos.add(k); return true; })
  .filter((n) => (porTema[n.tema] = (porTema[n.tema] || 0) + 1) <= MAX_TEMA);

const algumaOk = relato.some((r) => r.ok);
const saida = { atualizado: algumaOk ? new Date().toISOString() : antes.atualizado || new Date().toISOString(), fontes: relato, itens: final };
writeFileSync(ARQ, `${JSON.stringify(saida, null, 1)}\n`);
for (const r of relato) console.log(r.ok ? `ok   ${r.fonte}: ${r.itens}` : `FALHOU ${r.fonte}: ${r.erro} (mantidas ${r.mantidos})`);
console.log(`${final.length} notícias gravadas.`);
if (!algumaOk) process.exitCode = 1;
