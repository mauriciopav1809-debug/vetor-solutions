// Métodos de preparo: calculadora e cronômetro guiado.
const METODOS = [
      {
        id: 'v60',
        nome: 'Hario V60',
        tag: 'Filtrado',
        subtitulo: 'Xícara limpa, aromática e com acidez equilibrada.',
        moagem: 'Média-fina',
        temp: '92°C – 94°C',
        ratios: { suave: 17, equilibrado: 16, intenso: 14 },
        tempoTotal: 165,
        passos: [
          { inicio: 0, fim: 45, titulo: 'Pré-infusão (Bloom)', pctAgua: 0.18, dica: 'Molhe todo o pó em espiral e aguarde liberar os gases.' },
          { inicio: 45, fim: 90, titulo: '1º Despejo', pctAgua: 0.60, dica: 'Despeje em fluxo contínuo e suave do centro para as bordas.' },
          { inicio: 90, fim: 130, titulo: '2º Despejo', pctAgua: 1.00, dica: 'Complete o volume final mantendo o nível constante.' },
          { inicio: 130, fim: 165, titulo: 'Drenagem final', pctAgua: 1.00, dica: 'Agite levemente a jarra para nivelar a cama de café.' },
        ],
      },
      {
        id: 'melitta',
        nome: 'Melitta (Coador)',
        tag: 'Clássico',
        subtitulo: 'Corpo macio e doçura pronunciada, perfeito para o dia a dia.',
        moagem: 'Média',
        temp: '90°C – 93°C',
        ratios: { suave: 16, equilibrado: 15, intenso: 13 },
        tempoTotal: 180,
        passos: [
          { inicio: 0, fim: 40, titulo: 'Escaldar e Pré-infusão', pctAgua: 0.20, dica: 'Escalde o filtro antes; depois umedeça todo o café.' },
          { inicio: 40, fim: 100, titulo: 'Despejo principal', pctAgua: 0.70, dica: 'Movimentos circulares lentos, sem jogar água na parede do filtro.' },
          { inicio: 100, fim: 145, titulo: 'Finalização', pctAgua: 1.00, dica: 'Complete o volume restante de forma uniforme.' },
          { inicio: 145, fim: 180, titulo: 'Coagem final', pctAgua: 1.00, dica: 'Retire o coador assim que o fluxo virar gotas lentas.' },
        ],
      },
      {
        id: 'prensa',
        nome: 'Prensa Francesa',
        tag: 'Imersão',
        subtitulo: 'Bebida encorpada, cremosa e cheia de óleos naturais.',
        moagem: 'Grossa',
        temp: '92°C – 95°C',
        ratios: { suave: 15, equilibrado: 13, intenso: 11 },
        tempoTotal: 240,
        passos: [
          { inicio: 0, fim: 30, titulo: 'Despejo total', pctAgua: 1.00, dica: 'Despeje toda a água garantindo que todo o pó fique submerso.' },
          { inicio: 30, fim: 60, titulo: 'Quebra da crosta', pctAgua: 1.00, dica: 'Misture delicadamente com uma colher e posicione a tampa sem baixar.' },
          { inicio: 60, fim: 220, titulo: 'Infusão calma', pctAgua: 1.00, dica: 'Aguarde os sedimentos decantarem no fundo.' },
          { inicio: 220, fim: 240, titulo: 'Pressionar e servir', pctAgua: 1.00, dica: 'Desça o êmbolo devagar e sirva tudo para não amargar.' },
        ],
      },
      {
        id: 'aeropress',
        nome: 'Aeropress',
        tag: 'Pressão',
        subtitulo: 'Versátil, doce e limpo, pronto em menos de dois minutos.',
        moagem: 'Média-fina',
        temp: '88°C – 92°C',
        ratios: { suave: 16, equilibrado: 14, intenso: 12 },
        tempoTotal: 110,
        passos: [
          { inicio: 0, fim: 25, titulo: 'Despejo e agitação', pctAgua: 1.00, dica: 'Coloque toda a água e mexa suavemente 5 vezes.' },
          { inicio: 25, fim: 80, titulo: 'Infusão', pctAgua: 1.00, dica: 'Encaixe o êmbolo no topo para criar vácuo e evitar gotejamento.' },
          { inicio: 80, fim: 110, titulo: 'Extração sob pressão', pctAgua: 1.00, dica: 'Pressione de forma constante por 30s até ouvir o som de ar.' },
        ],
      },
      {
        id: 'moka',
        nome: 'Moka (Italiana)',
        tag: 'Intenso',
        subtitulo: 'Café intenso, licoroso e marcante, próximo ao espresso.',
        moagem: 'Fina-média',
        temp: 'Água pré-aquecida',
        ratios: { suave: 11, equilibrado: 9, intenso: 8 },
        tempoTotal: 180,
        passos: [
          { inicio: 0, fim: 45, titulo: 'Montagem com água quente', pctAgua: 1.00, dica: 'Use água já quente na base (abaixo da válvula) para não queimar o pó.' },
          { inicio: 45, fim: 135, titulo: 'Fogo baixo', pctAgua: 1.00, dica: 'Mantenha a tampa aberta em fogo bem baixo até o café começar a subir.' },
          { inicio: 135, fim: 180, titulo: 'Resfriar e servir', pctAgua: 1.00, dica: 'Ao borbulhar claro, desligue o fogo e passe a base na água fria.' },
        ],
      },
      {
        id: 'coldbrew',
        nome: 'Cold Brew',
        tag: 'Extração a Frio',
        subtitulo: 'Refrescante, adocicado e com acidez super baixa.',
        moagem: 'Bem grossa',
        temp: 'Fria / Ambiente',
        ratios: { suave: 12, equilibrado: 10, intenso: 8 },
        tempoTotal: 60,
        passos: [
          { inicio: 0, fim: 30, titulo: 'Mistura inicial', pctAgua: 1.00, dica: 'Misture o café grosso com água filtrada fria em uma jarra com tampa.' },
          { inicio: 30, fim: 60, titulo: 'Geladeira (12h a 16h)', pctAgua: 1.00, dica: 'Deixe em infusão na geladeira por 12–16h e depois coe no filtro de papel.' },
        ],
      },
    ];

    
function getCurrentMethod() {
      return METODOS.find((m) => m.id === state.methodId) || METODOS[0];
    }

    function renderMethodTabs() {
      const container = document.getElementById('methodTabs');
      container.innerHTML = METODOS.map((m) => {
        const active = m.id === state.methodId;
        return `
          <button type="button" data-method="${m.id}" class="method-tab-btn chipv px-4 py-2.5 rounded-none text-xs sm:text-sm font-medium whitespace-nowrap transition-all min-h-[44px] ${
            active
              ? 'bg-espresso text-creme shadow-sm'
              : 'bg-white text-torra border border-areia hover:border-caramelo'
          }">${m.nome}</button>
        `;
      }).join('');

      container.querySelectorAll('.method-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.methodId = btn.dataset.method;
          resetTimer();
          renderMethodTabs();
          renderMethodDetails();
        });
      });
    }

    function renderMethodDetails() {
      const m = getCurrentMethod();
      const ratio = m.ratios[state.strength] || m.ratios.equilibrado;
      const coffeeGrams = Math.max(5, Math.round((state.waterMl / ratio) * 10) / 10);

      document.getElementById('methodTag').textContent = m.tag;
      document.getElementById('methodTitle').textContent = m.nome;
      document.getElementById('methodSubtitle').textContent = m.subtitulo;
      document.getElementById('methodTemp').textContent = m.temp;
      document.getElementById('methodGrind').textContent = m.moagem;
      document.getElementById('methodRatioLabel').textContent = `1 : ${ratio}`;
      document.getElementById('methodTimeLabel').textContent = m.id === 'coldbrew' ? '12h – 16h' : `${formatClock(m.tempoTotal)} min`;

      document.getElementById('waterValueText').textContent = `${state.waterMl} ml`;
      document.getElementById('waterRange').value = String(state.waterMl);
      document.getElementById('calcCoffeeGrams').textContent = `${coffeeGrams} g`;
      document.getElementById('calcWaterMl').textContent = `${state.waterMl} ml`;

      // Highlight intensity buttons
      document.querySelectorAll('.strength-btn').forEach((b) => {
        const active = b.dataset.strength === state.strength;
        b.className = `strength-btn chipv px-3 py-1.5 rounded-none text-xs font-medium border min-h-[34px] transition-colors ${
          active
            ? 'bg-espresso text-creme border-espresso'
            : 'bg-creme text-torra border-areia hover:border-caramelo'
        }`;
      });

      // Highlight water presets
      document.querySelectorAll('.preset-ml').forEach((b) => {
        const active = Number(b.dataset.ml) === state.waterMl;
        b.className = `preset-ml chipv px-2.5 py-1 rounded-none text-xs font-medium border transition-colors ${
          active
            ? 'bg-caramelo text-white border-caramelo'
            : 'bg-creme text-torra border-areia hover:border-caramelo'
        }`;
      });

      renderMethodSteps();
    }

    function renderMethodSteps() {
      const m = getCurrentMethod();
      const listEl = document.getElementById('methodStepsList');
      const curSec = state.timerSeconds;

      let activeIdx = -1;
      if (state.timerRunning || curSec > 0) {
        activeIdx = m.passos.findIndex((p) => curSec >= p.inicio && curSec < p.fim);
        if (activeIdx === -1 && curSec >= m.tempoTotal) activeIdx = m.passos.length - 1;
      }

      listEl.innerHTML = m.passos.map((p, idx) => {
        const alvoMl = Math.round(state.waterMl * p.pctAgua);
        const isDone = curSec >= p.fim;
        const isCurrent = idx === activeIdx && curSec < m.tempoTotal;
        return `
          <li class="p-3 rounded-none border transition-colors ${
            isCurrent
              ? 'bg-caramelo/20 border-caramelo text-creme'
              : isDone
                ? 'bg-white/5 border-white/10 text-creme/55'
                : 'bg-white/5 border-white/10 text-creme/90'
          }">
            <div class="flex items-center justify-between gap-2 font-medium text-xs sm:text-sm">
              <span>${idx + 1}. ${p.titulo}</span>
              <span class="font-mono text-xs text-carameloClaro shrink-0">${formatClock(p.inicio)} · até ${alvoMl}ml</span>
            </div>
            <p class="text-xs text-creme/70 mt-1 leading-relaxed">${p.dica}</p>
          </li>
        `;
      }).join('');
    }

    // Sino suave (Web Audio API) para transições do cronômetro
    let audioCtx = null;
    function getAudioCtx() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playChime(freq = 660) {
      if (!state.timerSound) return;
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
    }

    function updateTimerUI() {
      const m = getCurrentMethod();
      document.getElementById('timerDisplay').textContent = formatClock(state.timerSeconds);
      const pct = Math.min(100, Math.round((state.timerSeconds / Math.max(1, m.tempoTotal)) * 100));
      document.getElementById('timerProgressBar').style.width = `${pct}%`;

      const phaseEl = document.getElementById('timerPhaseName');
      if (state.timerSeconds === 0 && !state.timerRunning) {
        phaseEl.textContent = 'Pronto para começar';
      } else if (state.timerSeconds >= m.tempoTotal) {
        phaseEl.textContent = 'Extração concluída — bom café!';
      } else {
        const idx = m.passos.findIndex((p) => state.timerSeconds >= p.inicio && state.timerSeconds < p.fim);
        if (idx !== -1) {
          phaseEl.textContent = `Etapa ${idx + 1}: ${m.passos[idx].titulo}`;
          if (idx !== state.lastPhaseIdx && state.timerRunning) {
            state.lastPhaseIdx = idx;
            playChime(idx === 0 ? 523.25 : 659.25);
          }
        }
      }

      document.getElementById('timerStartLabel').textContent = state.timerRunning ? 'Pausar' : (state.timerSeconds > 0 ? 'Continuar' : 'Iniciar');
      renderMethodSteps();
    }

    function toggleTimer() {
      const m = getCurrentMethod();
      if (state.timerRunning) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        state.timerRunning = false;
      } else {
        if (state.timerSeconds >= m.tempoTotal) {
          state.timerSeconds = 0;
          state.lastPhaseIdx = -1;
        }
        state.timerRunning = true;
        if (state.timerSeconds === 0) {
          state.lastPhaseIdx = 0;
          playChime(523.25);
        }
        clearInterval(state.timerInterval);
        state.timerInterval = setInterval(() => {
          state.timerSeconds += 1;
          if (state.timerSeconds >= m.tempoTotal) {
            playChime(880);
            clearInterval(state.timerInterval);
            state.timerInterval = null;
            state.timerRunning = false;
          }
          updateTimerUI();
        }, 1000);
      }
      updateTimerUI();
    }

    function resetTimer() {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      state.timerRunning = false;
      state.timerSeconds = 0;
      state.lastPhaseIdx = -1;
      updateTimerUI();
    }

    // ==================== RECEITAS ====================
    
document.addEventListener('DOMContentLoaded', () => {
  renderMethodTabs();
  renderMethodDetails();
  updateTimerUI();

  document.getElementById('waterRange')?.addEventListener('input', (e) => {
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

  document.getElementById('timerStartBtn')?.addEventListener('click', toggleTimer);
  document.getElementById('timerResetBtn')?.addEventListener('click', resetTimer);
  document.getElementById('timerSoundToggle')?.addEventListener('click', () => {
    state.timerSound = !state.timerSound;
    document.getElementById('timerSoundLabel').textContent = state.timerSound ? 'Sino ativo' : 'Silencioso';
  });

  if (window.lucide) lucide.createIcons();
});
