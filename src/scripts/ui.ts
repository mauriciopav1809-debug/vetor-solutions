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
  const max = 60;
  const tpl = calc.dataset.msg!;
  const scope = calc.parentElement!;
  const daysEl = calc.querySelector('[data-calc-days]')!;
  const totalEl = calc.querySelector('[data-calc-total]')!;
  const dec = calc.querySelector<HTMLButtonElement>('[data-calc-dec]')!;
  const inc = calc.querySelector<HTMLButtonElement>('[data-calc-inc]')!;
  const link = scope.querySelector<HTMLAnchorElement>('[data-calc-link]');
  let days = min;
  const render = () => {
    const total = `R$ ${(diaria * days).toLocaleString('pt-BR')}`;
    daysEl.textContent = `${days} dias`;
    totalEl.textContent = total;
    dec.disabled = days <= min;
    inc.disabled = days >= max;
    if (link) {
      const u = new URL(link.href);
      u.searchParams.set('text', tpl.replace('{dias}', String(days)).replace('{total}', total));
      link.href = u.href;
    }
  };
  dec.addEventListener('click', () => { days = Math.max(min, days - 1); render(); });
  inc.addEventListener('click', () => { days = Math.min(max, days + 1); render(); });
});
