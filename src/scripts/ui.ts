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

// Calculadora do Starlink: plano + dias. Mesma conta de totalStarlink() em src/content/site.ts
document.querySelectorAll<HTMLElement>('[data-calc]').forEach((calc) => {
  const cfg = JSON.parse(calc.dataset.config!) as {
    min: number; max: number; ciclo: number; kit: number; msg: string;
    planos: { id: string; nome: string; descricao: string; mensalidade: number }[];
    equip: { ate: number; valor: number }[];
  };
  const scope = calc.parentElement!;
  const $ = (sel: string) => calc.querySelector<HTMLElement>(sel)!;
  const dec = calc.querySelector<HTMLButtonElement>('[data-calc-dec]')!;
  const inc = calc.querySelector<HTMLButtonElement>('[data-calc-inc]')!;
  const link = scope.querySelector<HTMLAnchorElement>('[data-calc-link]');
  const radios = calc.querySelectorAll<HTMLInputElement>('input[name="plano"]');
  const reais = (v: number) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;
  let days = cfg.min;
  const render = () => {
    const id = [...radios].find((r) => r.checked)?.value;
    const plano = cfg.planos.find((p) => p.id === id) ?? cfg.planos[0];
    const ciclos = Math.ceil(days / cfg.ciclo);
    let total = plano.mensalidade * ciclos;
    let de = 0;
    for (const f of cfg.equip) {
      if (days <= de) break;
      total += (Math.min(days, f.ate) - de) * f.valor;
      de = f.ate;
    }
    const comprar = cfg.kit + plano.mensalidade * ciclos;
    $('[data-calc-desc]').textContent = plano.descricao;
    $('[data-calc-days]').textContent = `${days} dias`;
    $('[data-calc-total]').textContent = reais(total);
    $('[data-calc-note]').textContent = `Sai a ${reais(total / days)} por dia, com a internet inclusa.`;
    $('[data-calc-buy]').textContent =
      comprar > total
        ? `Comprar o seu custaria ${reais(comprar)} (kit + plano). Alugando, você economiza ${reais(comprar - total)}.`
        : `Para esse período, comprar o seu sai por ${reais(comprar)} (kit + plano).`;
    dec.disabled = days <= cfg.min;
    inc.disabled = days >= cfg.max;
    if (link) {
      const u = new URL(link.href);
      u.searchParams.set('text', cfg.msg.replace('{dias}', String(days)).replace('{plano}', plano.nome).replace('{total}', reais(total)));
      link.href = u.href;
    }
  };
  dec.addEventListener('click', () => { days = Math.max(cfg.min, days - 1); render(); });
  inc.addEventListener('click', () => { days = Math.min(cfg.max, days + 1); render(); });
  radios.forEach((r) => r.addEventListener('change', render));
});
