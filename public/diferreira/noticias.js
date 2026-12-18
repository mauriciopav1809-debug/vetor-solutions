// Notícias do café: histórico em noticias.json (entra uma notícia nova por dia; a mais recente fica em cima).
function escapaHtml(texto = '') {
      return String(texto).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
      }[c]));
    }

    function dataCurta(iso) {
      const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? iso + 'T12:00:00' : iso);
      return Number.isNaN(+d) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' });
    }

    // Notícias que o Diego cadastra no painel (workshops, novidades da loja). Ficam no topo, com selo.
    async function noticiasDoDiego() {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 8000);
      try {
        const r = await fetch(API_PRODUTOS.replace('acao=produtos', 'acao=noticiasDiego'), { signal: ctrl.signal, cache: 'no-store' });
        const j = await r.json();
        if (!j || !j.ok || !Array.isArray(j.noticias)) return [];
        return j.noticias.filter((n) => n && n.titulo).sort((a, b) => (a.data < b.data ? 1 : -1)).map((n) => ({ ...n, proprio: true, fonte: 'Novidade Di.Ferreira' }));
      } catch (e) {
        return [];
      } finally {
        clearTimeout(t);
      }
    }

    function cartaoDiego(n) {
      const temLink = /^https?:\/\//i.test(n.link || '');
      const url = temLink ? n.link : `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Olá! Vi a novidade no site: ' + n.titulo + '. Pode me passar mais detalhes?')}`;
      return `
          <a href="${escapaHtml(url)}" target="_blank" rel="noopener noreferrer" class="group flex flex-col justify-between gap-4 rounded-none bg-espresso text-creme border-2 border-espresso p-5 hover:border-caramelo transition-colors">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-carameloClaro">
                <span class="inline-flex items-center gap-1.5 min-w-0"><i data-lucide="megaphone" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">${escapaHtml(n.fonte)}</span></span>
                <span class="shrink-0 text-creme/70 font-medium normal-case tracking-normal">${escapaHtml(dataCurta(n.data))}</span>
              </div>
              <h3 class="font-display text-lg font-semibold leading-snug">${escapaHtml(n.titulo)}</h3>
              ${n.resumo ? `<p class="text-xs sm:text-sm text-creme/80 leading-relaxed">${escapaHtml(n.resumo)}</p>` : ''}
            </div>
            <span class="inline-flex items-center gap-1 text-xs font-medium text-carameloClaro">${temLink ? 'Saiba mais' : 'Falar no WhatsApp'}<i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i></span>
          </a>`;
    }

    async function renderNews() {
      const grid = document.getElementById('newsGrid');
      const fallback = document.getElementById('newsFallback');
      const atualizado = document.getElementById('newsUpdated');
      if (!grid) return;

      try {
        const resposta = await fetch(RAIZ_REL + 'noticias.json', { cache: 'no-store' });
        if (!resposta.ok) throw new Error(String(resposta.status));
        const dados = await resposta.json();
        const proprias = await noticiasDoDiego();
        const itens = [...proprias, ...(dados.itens || [])];
        if (!itens.length) throw new Error('sem notícias');

        const POR_VEZ = 9;
        let mostradas = 0;
        const cartao = (n) => n.proprio ? cartaoDiego(n) : `
          <a href="${escapaHtml(n.link)}" target="_blank" rel="noopener noreferrer" class="group flex flex-col justify-between gap-4 rounded-none bg-creme/60 border border-areia p-5 hover:border-caramelo/60 transition-colors">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-caramelo">
                <span class="inline-flex items-center gap-1.5 min-w-0">
                  <i data-lucide="newspaper" class="w-3.5 h-3.5 shrink-0"></i>
                  <span class="truncate">${escapaHtml(n.fonte)}</span>
                </span>
                <span class="shrink-0 text-cinzaQuente font-medium normal-case tracking-normal">${escapaHtml(dataCurta(n.data))}</span>
              </div>
              <h3 class="font-display text-lg font-semibold text-espresso leading-snug group-hover:text-caramelo transition-colors">${escapaHtml(n.titulo)}</h3>
              ${n.resumo ? `<p class="text-xs sm:text-sm text-cinzaQuente leading-relaxed line-clamp-3">${escapaHtml(n.resumo)}</p>` : ''}
            </div>
            <span class="inline-flex items-center gap-1 text-xs font-medium text-torra">
              Ler na fonte
              <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            </span>
          </a>
        `;
        let mais = document.getElementById('newsMore');
        if (!mais) {
          mais = document.createElement('button');
          mais.id = 'newsMore';
          mais.type = 'button';
          mais.className = 'mt-6 inline-flex items-center justify-center px-5 py-3 bg-espresso text-creme hover:bg-torra text-sm font-medium transition-colors min-h-[48px]';
          grid.insertAdjacentElement('afterend', mais);
        }
        const mostraMais = () => {
          const proximas = itens.slice(mostradas, mostradas + POR_VEZ);
          grid.insertAdjacentHTML('beforeend', proximas.map(cartao).join(''));
          mostradas += proximas.length;
          mais.classList.toggle('hidden', mostradas >= itens.length);
          mais.textContent = `Ver notícias anteriores (${itens.length - mostradas})`;
          if (window.lucide) lucide.createIcons();
        };
        grid.innerHTML = '';
        mais.onclick = mostraMais;
        mostraMais();

        if (atualizado && dados.atualizado) {
          atualizado.textContent = `Atualizado em ${dataCurta(dados.atualizado)}`;
        }
      } catch {
        grid.classList.add('hidden');
        if (fallback) fallback.classList.remove('hidden');
      }
    }

    // ==================== EVENTOS GLOBAIS ====================
    function bindEvents() {
      // Menu mobile
      const mobileMenuBtn = document.getElementById('mobileMenuBtn');
      const mobileMenu = document.getElementById('mobileMenu');
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
      document.querySelectorAll('.mobile-nav-link').forEach((link) => {
        link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
      });

      // Drawer da sacola
      const cartOverlay = document.getElementById('cartOverlay');
      document.getElementById('openCartBtn').addEventListener('click', () => {
        cartOverlay.classList.remove('hidden');
      });
      document.getElementById('closeCartBtn').addEventListener('click', () => {
        cartOverlay.classList.add('hidden');
      });
      document.getElementById('cartBackdrop').addEventListener('click', () => {
        cartOverlay.classList.add('hidden');
      });

      // Enviar pedido WhatsApp
      document.getElementById('sendWhatsappBtn').addEventListener('click', () => {
        const msg = buildOrderMessage();
        if (!msg) {
          showToast('Adicione pelo menos um café primeiro');
          return;
        }
        const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });

      // Copiar pedido
      document.getElementById('copyOrderBtn').addEventListener('click', () => {
        const msg = buildOrderMessage();
        if (!msg) {
          showToast('Adicione pelo menos um café primeiro');
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(() => {
            showToast('Resumo do pedido copiado!');
          }).catch(() => fallbackCopy(msg));
        } else {
          fallbackCopy(msg);
        }
      });

      // Calculadora de água e intensidade
      document.getElementById('waterRange').addEventListener('input', (e) => {
        state.waterMl = Number(e.target.value);
        renderMethodDetails();
      });

      document.querySelectorAll('.preset-ml').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.waterMl = Number(btn.dataset.ml);
          renderMethodDetails();
        });
      });

      document.querySelectorAll('.strength-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.strength = btn.dataset.strength;
          renderMethodDetails();
        });
      });

      // Controles do cronômetro
      document.getElementById('timerStartBtn').addEventListener('click', toggleTimer);
      document.getElementById('timerResetBtn').addEventListener('click', resetTimer);
      document.getElementById('timerSoundToggle').addEventListener('click', () => {
        state.timerSound = !state.timerSound;
        document.getElementById('timerSoundLabel').textContent = state.timerSound ? 'Sino ativo' : 'Silencioso';
      });

      // Controles do player ambiente
      document.getElementById('ambientPlayBtn').addEventListener('click', toggleAmbient);
      document.getElementById('headerAudioBtn').addEventListener('click', toggleAmbient);
      document.getElementById('heroQuickPlayBtn').addEventListener('click', () => {
        if (!state.ambientPlaying) startAmbient();
        showToast('Som calm iniciado · ajuste na seção Playlist');
      });

      document.getElementById('ambientVolume').addEventListener('input', (e) => {
        const val = Number(e.target.value);
        state.ambientVolume = val / 100;
        document.getElementById('ambientVolumeText').textContent = `${val}%`;
        if (ambientMasterGain) {
          ambientMasterGain.gain.value = state.ambientVolume * 0.65;
        }
      });

      document.getElementById('rainToggle').addEventListener('change', (e) => {
        state.rainEnabled = e.target.checked;
        if (rainGainNode) {
          rainGainNode.gain.value = state.rainEnabled ? 0.22 : 0.0;
        }
      });
    }

    
document.addEventListener('DOMContentLoaded', () => {
  renderNews();
});
