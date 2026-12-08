/* Interações do site. Tudo progressivo: sem JavaScript, o conteúdo continua acessível. */

// Menu no celular
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu]');
const menu = document.getElementById('menu-mobile');
if (menuBtn && menu) {
  const set = (open: boolean) => {
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Fechar' : 'Menu';
  };
  menuBtn.addEventListener('click', () => set(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => (e.target as HTMLElement).closest('a') && set(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
}

// Revelação no scroll
const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  targets.forEach((t) => io.observe(t));
} else {
  targets.forEach((t) => t.classList.add('is-in'));
}

// Filtro do portfólio
const filters = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
const works = document.querySelectorAll<HTMLElement>('[data-cat]');
filters.forEach((btn) =>
  btn.addEventListener('click', () => {
    const cat = btn.dataset.filter!;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    works.forEach((w) => (w.hidden = cat !== 'todos' && w.dataset.cat !== cat));
  }),
);

// Calculadora do Starlink: atualiza total e a mensagem do WhatsApp
document.querySelectorAll<HTMLElement>('[data-calc]').forEach((calc) => {
  const diaria = Number(calc.dataset.diaria);
  const min = Number(calc.dataset.min);
  const max = Number(calc.dataset.max) || 60;
  const faixas: { ate: number; valor: number }[] = JSON.parse(calc.dataset.faixas || '[]');
  const tpl = calc.dataset.msg!;
  const scope = calc.parentElement!;
  const daysEl = calc.querySelector('[data-calc-days]')!;
  const totalEl = calc.querySelector('[data-calc-total]')!;
  const noteEl = calc.querySelector('[data-calc-note]');
  const dec = calc.querySelector<HTMLButtonElement>('[data-calc-dec]')!;
  const inc = calc.querySelector<HTMLButtonElement>('[data-calc-inc]')!;
  const link = scope.querySelector<HTMLAnchorElement>('[data-calc-link]');
  const reais = (v: number) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;
  // Preço progressivo: mesma conta de totalStarlink() em src/content/site.ts
  const totalDe = (dias: number) => {
    let total = diaria * Math.min(dias, min);
    let de = min;
    for (const f of faixas) {
      if (dias <= de) break;
      total += (Math.min(dias, f.ate) - de) * f.valor;
      de = f.ate;
    }
    return total;
  };
  let days = min;
  const render = () => {
    const total = totalDe(days);
    const economia = diaria * days - total;
    daysEl.textContent = `${days} dias`;
    totalEl.textContent = reais(total);
    if (noteEl)
      noteEl.textContent = economia > 0 ? `Sai a ${reais(total / days)} por dia. Você economiza ${reais(economia)}.` : `${reais(diaria)} por dia`;
    dec.disabled = days <= min;
    inc.disabled = days >= max;
    if (link) {
      const u = new URL(link.href);
      u.searchParams.set('text', tpl.replace('{dias}', String(days)).replace('{total}', reais(total)));
      link.href = u.href;
    }
  };
  dec.addEventListener('click', () => { days = Math.max(min, days - 1); render(); });
  inc.addEventListener('click', () => { days = Math.min(max, days + 1); render(); });
});
