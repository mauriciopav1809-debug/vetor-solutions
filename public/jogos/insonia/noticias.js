/* Insônia: notícias para ler no escuro. O arquivo noticias.json é refeito todo dia de manhã pela publicação
   do site (scripts/insonia-noticias.mjs), só com título, resumo, data e link tirados das próprias fontes. */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const CHAVE = 'insonia:leitura';
  const cfg = { tema: '', grande: false };
  try { const g = JSON.parse(localStorage.getItem(CHAVE) || '{}'); if (['', 'sono', 'ia'].includes(g.tema)) cfg.tema = g.tema; cfg.grande = !!g.grande; } catch { /* sem armazenamento */ }
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* idem */ } };

  const tela = $('#noticias'), lista = $('#lista-noticias'), status = $('#noticias-status'), letra = $('#letra');
  const filtros = [...document.querySelectorAll('#noticias [data-tema]')];
  let dados = null, carregando = false, carregouEm = 0;

  const TEMAS = { sono: 'Sono', ia: 'IA' };
  const data = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(+d) ? '' : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const seguro = (u) => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch { return ''; } };

  const pinta = () => {
    for (const b of filtros) b.setAttribute('aria-pressed', String(b.dataset.tema === cfg.tema));
    letra.setAttribute('aria-pressed', String(cfg.grande));
    tela.classList.toggle('grande', cfg.grande);
    if (!dados) return;
    const itens = dados.itens.filter((n) => !cfg.tema || n.tema === cfg.tema);
    lista.textContent = '';
    for (const n of itens) {
      const link = seguro(n.link);
      if (!link) continue;
      const li = document.createElement('li');
      const meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = [TEMAS[n.tema], n.fonte, data(n.data), n.traduzido ? 'tradução automática' : ''].filter(Boolean).join(' · ');
      const h = document.createElement('h3');
      const a = document.createElement('a');
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = n.titulo;
      if (n.traduzido && n.original) a.title = n.original.titulo;
      li.lang = n.traduzido ? 'pt-BR' : 'en';
      h.append(a);
      li.append(meta, h);
      if (n.resumo) { const p = document.createElement('p'); p.className = 'resumo'; p.textContent = n.resumo; li.append(p); }
      lista.append(li);
    }
    const quando = data(dados.atualizado);
    status.textContent = itens.length ? `Atualizado em ${quando}.` : 'Nenhuma notícia deste assunto agora.';
  };

  const carrega = async () => {
    // Abre de novo depois de umas horas: busca outra vez, porque o arquivo muda todo dia.
    if (carregando || (dados && Date.now() - carregouEm < 3 * 3600 * 1000)) { pinta(); return; }
    carregando = true;
    if (!dados) status.textContent = 'Carregando...';
    try {
      const r = await fetch('./noticias.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      if (!Array.isArray(j.itens)) throw new Error('formato');
      dados = j;
      carregouEm = Date.now();
    } catch {
      if (!dados) status.textContent = 'Não deu para carregar as notícias agora. Confira a internet e abra de novo.';
    }
    carregando = false;
    pinta();
  };

  for (const b of filtros) b.addEventListener('click', () => { cfg.tema = b.dataset.tema; salva(); pinta(); tela.scrollTop = 0; });
  letra.addEventListener('click', () => { cfg.grande = !cfg.grande; salva(); pinta(); });
  $('#abre-noticias').addEventListener('click', carrega);
  pinta();
})();
