// Cursos e workshops: os encontros são cadastrados pelo Diego no painel (Coringa 8). Inscrição e contato vão para o WhatsApp dele.
(function () {
  const API_CURSOS = API_PRODUTOS.replace('acao=produtos', 'acao=cursos');
  const CACHE = 'di_ferreira_cursos_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MOD = { online: 'Online', presencial: 'Presencial', hibrido: 'Online e presencial' };
  const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const wa = (txt) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(txt)}`;
  const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dataLonga = (iso) => { const d = new Date(iso + 'T12:00:00'); return Number.isNaN(+d) ? '' : d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); };

  function cartao(c) {
    const d = c.data ? new Date(c.data + 'T12:00:00') : null;
    const bloco = d && !Number.isNaN(+d)
      ? `<div class="cur-data"><b>${d.getDate()}</b><span>${MESES[d.getMonth()]}</span></div>`
      : '<div class="cur-data cur-data--a"><span>A<br>DEFINIR</span></div>';
    const quando = [c.data ? dataLonga(c.data) : 'Data a combinar', c.hora].filter(Boolean).join(' · ');
    const msg = `Olá! Vim pelo site da Di.Ferreira e quero me inscrever em: *${c.titulo}*${c.data ? ' (' + dataLonga(c.data) + (c.hora ? ', ' + c.hora : '') + ')' : ''}. Como faço para garantir minha vaga?`;
    return `<article class="cur-card">
      ${bloco}
      <div class="cur-card__c">
        <div class="cur-tags"><span class="cur-tag cur-tag--${esc(c.modalidade)}">${MOD[c.modalidade] || 'Presencial'}</span>${c.vagas ? `<span class="cur-tag">${esc(c.vagas)} vagas</span>` : ''}</div>
        <h3>${esc(c.titulo)}</h3>
        <p class="cur-quando">${esc(quando)}</p>
        ${c.local ? `<p class="cur-local"><i data-lucide="map-pin" class="w-3.5 h-3.5"></i> ${esc(c.local)}</p>` : ''}
        ${c.descricao ? `<p class="cur-desc">${esc(c.descricao)}</p>` : ''}
        <div class="cur-rodape">
          <strong>${esc(c.preco || 'Valor a combinar')}</strong>
          <a href="${esc(wa(msg))}" target="_blank" rel="noopener noreferrer" class="bt2 bt2--sol cur-bt">Quero me inscrever</a>
        </div>
      </div>
    </article>`;
  }

  function mostra(lista) {
    const h = hoje();
    const ativos = (lista || []).filter((c) => !c.data || c.data >= h)
      .sort((a, b) => (a.data || '9999') < (b.data || '9999') ? -1 : 1);
    $('cursosGrid').innerHTML = ativos.map(cartao).join('');
    $('cursosVazio').hidden = ativos.length > 0;
    $('cursosGrid').hidden = ativos.length === 0;
    if (window.lucide) lucide.createIcons();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!$('cursosGrid')) return;
    $('cursosAviso').href = wa('Olá! Quero ser avisado quando abrir a próxima turma de curso ou workshop de café.');
    $('cursosRev').href = wa('Olá! Tenho uma revenda/equipe e quero conversar sobre um workshop de café (sensorial) sob medida.');
    let guardado = null;
    try { guardado = JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) {}
    if (Array.isArray(guardado)) mostra(guardado); else { $('cursosVazio').hidden = true; }
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 10000);
    try {
      const j = await (await fetch(API_CURSOS, { signal: ctrl.signal, cache: 'no-store' })).json();
      if (!j || !j.ok || !Array.isArray(j.cursos)) throw new Error('resposta');
      try { localStorage.setItem(CACHE, JSON.stringify(j.cursos)); } catch (e) {}
      $('cursosErro').hidden = true;
      mostra(j.cursos);
    } catch (e) {
      if (!Array.isArray(guardado)) { $('cursosErro').hidden = false; $('cursosVazio').hidden = false; }
    } finally { clearTimeout(t); }
  });
})();
