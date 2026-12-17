// Receitas com café especial.
const RECEITAS = [
      {
        id: 'espresso-tonica',
        nome: 'Espresso Tônica com Laranja',
        categoria: 'Gelados',
        tempo: '4 min',
        cafeRecomendadoId: 'frescor-cereja',
        cafeRecomendadoNome: 'Frescor Cereja',
        resumo: 'Refrescante, borbulhante e cítrico — perfeito para tardes quentes.',
        ingredientes: [
          { qtd: 50, unidade: 'ml', item: 'café intenso (espresso, Moka ou coado concentrado)' },
          { qtd: 120, unidade: 'ml', item: 'água tônica bem gelada' },
          { qtd: 5, unidade: 'pedras', item: 'gelo cristalino' },
          { qtd: 1, unidade: 'fatia', item: 'laranja Bahia (ou casca torcida)' },
        ],
        preparo: [
          'Encha um copo alto com gelo e coloque a fatia de laranja na lateral.',
          'Adicione a água tônica devagar para preservar o gás.',
          'Despeje o café já levemente resfriado sobre uma pedra de gelo para criar duas camadas bonitas.',
          'Finalize espremendo uma casquinha de laranja sobre o copo para perfumar.',
        ],
      },
      {
        id: 'iced-latte-caramelo',
        nome: 'Iced Latte de Caramelo Salgado',
        categoria: 'Com Leite',
        tempo: '5 min',
        cafeRecomendadoId: 'premium-gourmet',
        cafeRecomendadoNome: 'Café Premium Gourmet',
        resumo: 'Cremoso, equilibrado e com contraste irresistível entre doce e salgado.',
        ingredientes: [
          { qtd: 60, unidade: 'ml', item: 'café forte (Moka, espresso ou Aeropress)' },
          { qtd: 150, unidade: 'ml', item: 'leite gelado (integral ou vegetal de aveia)' },
          { qtd: 1, unidade: 'colher sopa', item: 'calda de caramelo artesanal' },
          { qtd: 1, unidade: 'pitada', item: 'flor de sal' },
          { qtd: 5, unidade: 'pedras', item: 'gelo' },
        ],
        preparo: [
          'Espalhe a calda de caramelo nas paredes internas do copo e salpique a flor de sal.',
          'Coloque o gelo e complete com o leite bem gelado.',
          'Finalize despejando o café por cima e mexa suavemente antes de beber.',
        ],
      },
      {
        id: 'cappuccino-mineiro',
        nome: 'Cappuccino Cremoso Mineiro',
        categoria: 'Quentes',
        tempo: '6 min',
        cafeRecomendadoId: 'tradicional',
        cafeRecomendadoNome: 'Café Tradicional',
        resumo: 'Aconchegante e aveludado com um toque sutil de cacau e canela.',
        ingredientes: [
          { qtd: 60, unidade: 'ml', item: 'café encorpado quente' },
          { qtd: 140, unidade: 'ml', item: 'leite integral vaporizado ou batido na prensa' },
          { qtd: 1, unidade: 'colher chá', item: 'cacau 100% em pó' },
          { qtd: 1, unidade: 'pitada', item: 'canela em pó' },
        ],
        preparo: [
          'Aqueça o leite até cerca de 60°C (sem ferver) e crie espuma usando vaporizador ou prensa francesa.',
          'Sirva o café quente na xícara e polvilhe metade do cacau.',
          'Despeje o leite cremoso fazendo movimentos circulares e finalize com o restante do cacau e a canela.',
        ],
      },
      {
        id: 'cold-brew-citrico',
        nome: 'Cold Brew Cítrico com Limão Siciliano',
        categoria: 'Gelados',
        tempo: '3 min',
        cafeRecomendadoId: 'frescor-abacaxi',
        cafeRecomendadoNome: 'Frescor Abacaxi',
        resumo: 'Super leve, aromático e zero amargor, usando base de Cold Brew.',
        ingredientes: [
          { qtd: 120, unidade: 'ml', item: 'Cold Brew coado e gelado' },
          { qtd: 40, unidade: 'ml', item: 'água com gás' },
          { qtd: 10, unidade: 'ml', item: 'xarope simples ou mel diluído' },
          { qtd: 1, unidade: 'rodela', item: 'limão siciliano' },
        ],
        preparo: [
          'Misture o Cold Brew com o mel diluído em um copo com bastante gelo.',
          'Complete com a água com gás e mexa delicadamente uma única vez.',
          'Decore com a rodela de limão siciliano.',
        ],
      },
      {
        id: 'affogato-doce-leite',
        nome: 'Affogato de Doce de Leite',
        categoria: 'Com Leite',
        tempo: '4 min',
        cafeRecomendadoId: 'tradicional',
        cafeRecomendadoNome: 'Café Tradicional',
        resumo: 'Sobremesa rápida com alma mineira: sorvete de creme, doce de leite e café quente.',
        ingredientes: [
          { qtd: 1, unidade: 'bola', item: 'sorvete de creme ou baunilha' },
          { qtd: 1, unidade: 'colher sopa', item: 'doce de leite mineiro cremoso' },
          { qtd: 50, unidade: 'ml', item: 'café quente bem concentrado' },
        ],
        preparo: [
          'Coloque o doce de leite no fundo de uma taça baixa ou xícara de vidro.',
          'Acomode a bola de sorvete bem gelada por cima.',
          'Despeje o café recém-passado diretamente sobre o sorvete e sirva na hora.',
        ],
      },
      {
        id: 'coado-especiarias',
        nome: 'Coado Aromático com Cardamomo',
        categoria: 'Quentes',
        tempo: '5 min',
        cafeRecomendadoId: 'alto-caparao',
        cafeRecomendadoNome: 'Alto do Caparaó',
        resumo: 'Um café filtrado de manhã chuvosa, perfumado naturalmente na extração.',
        ingredientes: [
          { qtd: 15, unidade: 'g', item: 'café Alto do Caparaó moído médio' },
          { qtd: 240, unidade: 'ml', item: 'água a 92°C' },
          { qtd: 1, unidade: 'fava', item: 'cardamomo levemente esmagado' },
          { qtd: 1, unidade: 'lasca', item: 'canela em pau' },
        ],
        preparo: [
          'Coloque o cardamomo e a canela misturados ao pó de café no filtro escaldado.',
          'Faça a pré-infusão com 45 ml de água por 40 segundos para liberar os aromas.',
          'Finalize a extração normalmente em dois despejos suaves.',
        ],
      },
    ];

    
function renderRecipeFilters() {
      const cats = ['Todas', ...new Set(RECEITAS.map((r) => r.categoria))];
      const el = document.getElementById('recipeFilters');
      el.innerHTML = cats.map((cat) => {
        const active = state.recipeFilter === cat;
        return `<button type="button" data-rcat="${cat}" class="recipe-filter-btn chipv px-4 py-2 rounded-none text-xs sm:text-sm font-medium whitespace-nowrap transition-colors min-h-[38px] ${
          active
            ? 'bg-espresso text-creme shadow-sm'
            : 'bg-creme text-torra border border-areia hover:border-caramelo'
        }">${cat}</button>`;
      }).join('');

      el.querySelectorAll('.recipe-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.recipeFilter = btn.dataset.rcat;
          const filtered = state.recipeFilter === 'Todas'
            ? RECEITAS
            : RECEITAS.filter((r) => r.categoria === state.recipeFilter);
          if (filtered.length > 0 && !filtered.some((r) => r.id === state.selectedRecipeId)) {
            state.selectedRecipeId = filtered[0].id;
            state.recipeServings = 1;
          }
          renderRecipeFilters();
          renderRecipesGrid();
          renderRecipeDetail();
        });
      });
    }

    function renderRecipesGrid() {
      const grid = document.getElementById('recipesGrid');
      const list = state.recipeFilter === 'Todas'
        ? RECEITAS
        : RECEITAS.filter((r) => r.categoria === state.recipeFilter);

      grid.innerHTML = list.map((r) => {
        const active = r.id === state.selectedRecipeId;
        return `
          <button type="button" data-rid="${r.id}" class="recipe-card text-left rounded-none p-4 border transition-all space-y-2 ${
            active
              ? 'bg-espresso text-creme border-espresso shadow-md'
              : 'bg-creme/70 text-espresso border-areia hover:border-caramelo'
          }">
            <div class="flex items-center justify-between gap-2 text-[11px]">
              <span class="px-2 py-0.5 rounded-none ${active ? 'bg-white/15 text-creme' : 'bg-white text-torra border border-areia'}">${r.categoria}</span>
              <span class="${active ? 'text-creme/70' : 'text-cinzaQuente'}">${r.tempo}</span>
            </div>
            <h3 class="font-display text-lg font-semibold leading-snug">${r.nome}</h3>
            <p class="text-xs leading-relaxed ${active ? 'text-creme/75' : 'text-cinzaQuente'}">${r.resumo}</p>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('.recipe-card').forEach((card) => {
        card.addEventListener('click', () => {
          state.selectedRecipeId = card.dataset.rid;
          state.recipeServings = 1;
          renderRecipesGrid();
          renderRecipeDetail();
        });
      });
    }

    function renderRecipeDetail() {
      const r = RECEITAS.find((item) => item.id === state.selectedRecipeId) || RECEITAS[0];
      const panel = document.getElementById('recipeDetailPanel');
      const mult = state.recipeServings;

      panel.innerHTML = `
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-1 rounded-none bg-white border border-areia text-xs font-semibold text-caramelo">${r.categoria} · ${r.tempo}</span>
            <div class="flex items-center gap-1 text-xs">
              <span class="text-cinzaQuente mr-1">Porções:</span>
              ${[1, 2, 4].map((n) => `
                <button type="button" data-serv="${n}" class="serv-btn chipv w-8 h-8 rounded-none font-semibold transition-colors ${
                  mult === n ? 'bg-espresso text-creme' : 'bg-white border border-areia text-torra hover:border-caramelo'
                }">${n}x</button>
              `).join('')}
            </div>
          </div>
          <h3 class="font-display text-2xl font-semibold text-espresso">${r.nome}</h3>
          <p class="text-sm text-cinzaQuente">${r.resumo}</p>
        </div>

        <div class="space-y-2.5 pt-3 border-t border-areia">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-torra">Ingredientes (toque para marcar)</h4>
          <ul class="space-y-2">
            ${r.ingredientes.map((ing, idx) => {
              const key = `${r.id}-${idx}`;
              const checked = Boolean(state.checkedIngredients[key]);
              return `
                <li>
                  <label class="flex items-start gap-2.5 text-sm cursor-pointer select-none">
                    <input type="checkbox" data-ing="${key}" ${checked ? 'checked' : ''} class="ing-check mt-1 w-4 h-4 accent-caramelo rounded" />
                    <span class="${checked ? 'line-through text-cinzaQuente/60' : 'text-espresso'}">
                      ${textoIngrediente(ing, mult)}
                    </span>
                  </label>
                </li>
              `;
            }).join('')}
          </ul>
        </div>

        <div class="space-y-2.5 pt-3 border-t border-areia">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-torra">Modo de preparo</h4>
          <ol class="space-y-2 text-sm text-torra">
            ${r.preparo.map((step, i) => `
              <li class="flex gap-2.5 leading-relaxed">
                <span class="w-5 h-5 rounded-none bg-caramelo/15 text-caramelo font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
                <span>${step}</span>
              </li>
            `).join('')}
          </ol>
        </div>

        ${r.cafeRecomendadoId ? `<div class="pt-3 border-t border-areia flex items-center justify-between gap-3">
          <div class="text-xs">
            <span class="text-cinzaQuente block">Combina com:</span>
            <strong class="text-espresso font-semibold">${r.cafeRecomendadoNome}</strong>
          </div>
          <a href="../catalogo/#cafe-${r.cafeRecomendadoId}" class="jump-cafe-btn shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-none bg-espresso text-creme hover:bg-torra btnv text-xs font-medium transition-colors min-h-[38px]">
            <span>Ver café</span>
            <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
          </a>
        </div>` : ''}
      `;

      panel.querySelectorAll('.serv-btn').forEach((b) => {
        b.addEventListener('click', () => {
          state.recipeServings = Number(b.dataset.serv);
          renderRecipeDetail();
        });
      });

      panel.querySelectorAll('.ing-check').forEach((chk) => {
        chk.addEventListener('change', () => {
          state.checkedIngredients[chk.dataset.ing] = chk.checked;
          renderRecipeDetail();
        });
      });

      panel.querySelectorAll('.jump-cafe-btn').forEach((a) => {
        a.addEventListener('click', () => {
          state.catalogFilter = 'Todos';
          renderCatalogFilters();
          renderCatalogGrid();
          const targetId = a.dataset.jumpCafe;
          setTimeout(() => {
            const card = document.getElementById(`cafe-${targetId}`);
            if (card) {
              card.scrollIntoView({ behavior: 'smooth', block: 'center' });
              card.classList.add('ring-2', 'ring-caramelo');
              setTimeout(() => card.classList.remove('ring-2', 'ring-caramelo'), 1800);
            }
          }, 120);
        });
      });

      if (window.lucide) lucide.createIcons();
    }

    // ==================== PLAYLIST CALM & PLAYER AMBIENTE (WEB AUDIO API) ====================
    
// v3.1: as receitas vêm da planilha que o dono edita pelo painel. A lista acima é só o plano B.
const API_RECEITAS = API_PRODUTOS.replace('acao=produtos', 'acao=receitas');
const CACHE_RECEITAS = 'di_ferreira_receitas_v1';
function formataQtd(n) {
  return String(Math.round(n * 100) / 100).replace('.', ',');
}
function textoIngrediente(ing, mult) {
  const item = ing.item || '';
  if (!(Number(ing.qtd) > 0)) return item;
  const q = formataQtd(Number(ing.qtd) * mult);
  if (!ing.unidade) return `<strong class="font-semibold">${q}</strong> ${item}`;
  return `<strong class="font-semibold">${q} ${ing.unidade}</strong>${item ? ` de ${item}` : ''}`;
}
function normalizaReceita(r) {
  if (!r || !r.id || !r.nome) return null;
  const ingredientes = (Array.isArray(r.ingredientes) ? r.ingredientes : [])
    .map((i) => ({ qtd: Number(i && i.qtd) || 0, unidade: txt(i && i.unidade), item: txt(i && i.item) }))
    .filter((i) => i.item || i.unidade);
  const preparo = (Array.isArray(r.preparo) ? r.preparo : []).map(txt).filter(Boolean);
  if (!ingredientes.length || !preparo.length) return null;
  return {
    id: String(r.id).replace(/[^\w-]/g, ''),
    nome: txt(r.nome),
    categoria: txt(r.categoria || 'Receitas'),
    tempo: txt(r.tempo),
    cafeRecomendadoId: String(r.cafeId || r.cafeRecomendadoId || '').replace(/[^\w-]/g, ''),
    cafeRecomendadoNome: txt(r.cafeNome || r.cafeRecomendadoNome),
    resumo: txt(r.resumo),
    ingredientes,
    preparo,
  };
}
function aplicaReceitas(lista) {
  const ok = (Array.isArray(lista) ? lista : []).map(normalizaReceita).filter(Boolean);
  if (!ok.length) return false;
  RECEITAS.splice(0, RECEITAS.length, ...ok);
  if (!RECEITAS.some((r) => r.id === state.selectedRecipeId)) state.selectedRecipeId = RECEITAS[0].id;
  if (state.recipeFilter !== 'Todas' && !RECEITAS.some((r) => r.categoria === state.recipeFilter)) state.recipeFilter = 'Todas';
  return true;
}
function desenhaReceitas() {
  renderRecipeFilters();
  renderRecipesGrid();
  renderRecipeDetail();
}
async function atualizaReceitas() {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10000);
    const r = await fetch(API_RECEITAS, { signal: ctrl.signal, cache: 'no-store' });
    clearTimeout(t);
    const j = await r.json();
    if (!j || !j.ok || !Array.isArray(j.receitas)) return;
    const antes = JSON.stringify(RECEITAS);
    if (!aplicaReceitas(j.receitas)) return;
    try { localStorage.setItem(CACHE_RECEITAS, JSON.stringify({ receitas: j.receitas })); } catch (e) {}
    if (JSON.stringify(RECEITAS) !== antes) desenhaReceitas();
  } catch (e) {}
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CACHE_RECEITAS) || 'null');
    if (guardado) aplicaReceitas(guardado.receitas);
  } catch (e) {}
  desenhaReceitas();
  if (window.lucide) lucide.createIcons();
  atualizaReceitas();
});
