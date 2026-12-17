/* Terra Morena shopping · v2 · aplicação (rotas por hash, sem dependências) */
(function () {
  'use strict';
  var D = window.TM_DATA;
  if (/[?&]cap\b/.test(location.search)) document.documentElement.classList.add('captura');
  var app = document.getElementById('app');
  var header = document.getElementById('header');

  /* ---------- utilidades ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function porId(lista, id) { for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i]; return null; }
  function catNome(id) { var c = porId(D.categorias, id); return c ? c.nome : ''; }
  function piso(u) { return u.charAt(0) === 'T' ? 'Piso Térreo' : 'Piso Superior'; }
  function unidadeTxt(u) { return /A\d/.test(u) ? 'Âncora' : 'Loja ' + u.replace(/^[TS]/, '').replace(/^0/, ''); }
  function iniciais(nome) { return nome.replace(/&/g, '').split(/\s+/).filter(function (p) { return p.length > 2 || /^\d/.test(p); }).slice(0, 2).map(function (p) { return p[0]; }).join('').toUpperCase(); }
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('is-on'); }, 4200);
  }

  /* ---------- ícones ---------- */
  var I = {
    seta: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 8h12M9 3l5 5-5 5"/></svg>',
    setaDiag: '<svg class="seta" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12L12 4M5 4h7v7"/></svg>',
    busca: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    pino: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z"/><circle cx="8" cy="6.5" r="1.8"/></svg>',
    relogio: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="6.5"/><path d="M8 4.5V8l2.5 1.5"/></svg>',
    lojas: '<svg viewBox="0 0 32 32"><path d="M5 12l2-6h18l2 6M5 12v14h22V12M5 12c0 2 1.5 3.5 3.7 3.5S12.4 14 12.4 12c0 2 1.6 3.5 3.6 3.5s3.6-1.5 3.6-3.5c0 2 1.6 3.5 3.7 3.5S27 14 27 12M13 26v-6h6v6"/></svg>',
    garfo: '<svg viewBox="0 0 32 32"><path d="M10 4v9a3 3 0 0 0 6 0V4M13 4v24M22 28V4c-3 2-4 6-4 10h4"/></svg>',
    cinema: '<svg viewBox="0 0 32 32"><rect x="4" y="9" width="24" height="17" rx="2"/><path d="M4 14h24M9 9l3 5M15 9l3 5M21 9l3 5"/></svg>',
    mapa: '<svg viewBox="0 0 32 32"><path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3zM12 5v19M20 8v19"/></svg>',
    agenda: '<svg viewBox="0 0 32 32"><rect x="5" y="7" width="22" height="20" rx="2"/><path d="M5 13h22M11 4v6M21 4v6M10 18h3M15 18h3M20 18h3M10 22h3"/></svg>',
    rota: '<svg viewBox="0 0 32 32"><circle cx="8" cy="24" r="3"/><circle cx="24" cy="8" r="3"/><path d="M11 24h9a4 4 0 0 0 0-8h-8a4 4 0 0 1 0-8h9"/></svg>',
    carro: '<svg viewBox="0 0 32 32"><path d="M6 20l2-7c.4-1.3 1.6-2 3-2h10c1.4 0 2.6.7 3 2l2 7v5H6zM6 20h20"/><circle cx="10.5" cy="22.5" r="1.3"/><circle cx="21.5" cy="22.5" r="1.3"/></svg>',
    raio: '<svg viewBox="0 0 32 32"><path d="M18 3L7 18h8l-2 11 11-15h-8z"/></svg>',
    acessivel: '<svg viewBox="0 0 32 32"><circle cx="15" cy="5.5" r="2.2"/><path d="M15 9v9h7l3 7M15 13h7M11 14a7 7 0 1 0 9 10"/></svg>',
    bebe: '<svg viewBox="0 0 32 32"><circle cx="16" cy="13" r="7"/><path d="M13 12h.01M19 12h.01M13.5 16a3.5 3.5 0 0 0 5 0M9 27a7 7 0 0 1 14 0"/></svg>',
    wifi: '<svg viewBox="0 0 32 32"><path d="M4 12a17 17 0 0 1 24 0M8 16.5a11 11 0 0 1 16 0M12 21a5 5 0 0 1 8 0"/><circle cx="16" cy="25" r="1.3"/></svg>',
    pata: '<svg viewBox="0 0 32 32"><circle cx="9" cy="13" r="2.5"/><circle cx="14" cy="8" r="2.5"/><circle cx="20" cy="8" r="2.5"/><circle cx="25" cy="13" r="2.5"/><path d="M17 15c-4 0-7 5-7 8 0 2 2 3 4 2.5s4-.5 6 0 4-.5 4-2.5c0-3-3-8-7-8z"/></svg>',
    caixa: '<svg viewBox="0 0 32 32"><rect x="6" y="4" width="20" height="24" rx="2"/><path d="M10 9h12v6H10zM10 20h3M15 20h3M20 20h2M10 24h12"/></svg>',
    achados: '<svg viewBox="0 0 32 32"><path d="M5 11h22v15H5zM11 11V7h10v4"/><circle cx="16" cy="18" r="3"/><path d="M18.2 20.2L21 23"/></svg>'
  };
  function ico(n) { return I[n] || ''; }

  /* ---------- componentes ---------- */
  function linhas(arr, tag, cls) {
    return '<' + tag + ' class="' + (cls || '') + '">' + arr.map(function (l) { return '<span class="linha-mask"><span>' + l + '</span></span>'; }).join('') + '</' + tag + '>';
  }
  function lojaCard(l) {
    return '<a class="loja-card reveal" href="#/loja/' + l.id + '">' +
      '<div class="monograma" style="background:' + l.cor + '"><b>' + esc(l.nome) + '</b></div>' +
      '<div class="corpo"><span class="rotulo">' + esc(catNome(l.cat)) + '</span><h3>' + esc(l.nome) + '</h3><p>' + esc(l.desc) + '</p>' +
      '<div class="meta"><span class="chip">' + ico('pino') + esc(piso(l.unidade)) + '</span>' + (l.ancora ? '<span class="chip chip--ocre">Âncora</span>' : '') + '</div></div></a>';
  }
  function cartaz(f) {
    return '<div class="cartaz" style="--c1:' + f.cores[0] + ';--c2:' + f.cores[1] + '"><b>' + esc(f.titulo) + '</b><span>' + esc(f.genero) + '</span></div>';
  }
  function dataEvento(e) { var p = e.data.split('-'); return { dia: p[2], mes: MESES[+p[1] - 1], ano: p[0] }; }
  function linkAgenda(e) {
    var d = e.data.replace(/-/g, ''); var fim = new Date(e.data + 'T12:00:00'); fim.setDate(fim.getDate() + 1);
    var f = fim.getFullYear() + String(fim.getMonth() + 1).padStart(2, '0') + String(fim.getDate()).padStart(2, '0');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.titulo + ' · Terra Morena shopping') +
      '&dates=' + d + '/' + f + '&details=' + encodeURIComponent(e.desc + ' (' + e.hora + ')') + '&location=' + encodeURIComponent(e.local);
  }
  function eventoLinha(e) {
    var d = dataEvento(e);
    return '<article class="evento reveal"><div class="evento-data"><b>' + d.dia + '</b><small>' + d.mes + ' ' + d.ano + '</small></div>' +
      '<div><span class="rotulo">' + esc(e.tipo) + '</span><h3>' + esc(e.titulo) + '</h3><p>' + esc(e.desc) + '</p>' +
      '<div class="meta"><span class="chip">' + ico('relogio') + esc(e.hora) + '</span><span class="chip">' + ico('pino') + esc(e.local) + '</span><span class="chip chip--ocre">' + (e.gratis ? 'Gratuito' : 'Inscrição') + '</span></div></div>' +
      '<div class="acao"><a class="link-seta" href="' + linkAgenda(e) + '" target="_blank" rel="noopener">Salvar na agenda ' + I.seta + '</a></div></article>';
  }
  function topoPagina(num, rot, titulo, lead) {
    return '<div class="pagina-topo"><span class="rotulo"><span class="num-sec">' + num + '</span>' + rot + '</span>' + linhas(titulo, 'h1', 't-xl') + (lead ? '<p class="lead reveal">' + lead + '</p>' : '') + '</div>';
  }

  /* ---------- mapa (SVG gerado) ---------- */
  var CORES_CAT = { moda: '#B98B6A', calcados: '#CBA978', beleza: '#C99089', casa: '#A99878', tecnologia: '#8A949A', infantil: '#D8B26A', esportes: '#8FA287', gastronomia: '#D39A4F', lazer: '#6E5546', servicos: '#9EA6A9' };
  function unidades(p) {
    var u = {}, i, x;
    u[p + 'A1'] = { x: 40, y: 40, w: 150, h: 540 };
    u[p + 'A2'] = { x: 810, y: 40, w: 150, h: 540 };
    for (i = 0; i < 8; i++) u[p + String(i + 1).padStart(2, '0')] = { x: 200 + i * 75, y: 40, w: 69, h: 190 };
    var baixo = [200, 275, 350, 575, 650, 725];
    for (i = 0; i < 6; i++) { x = baixo[i]; u[p + String(i + 9).padStart(2, '0')] = { x: x, y: 390, w: 69, h: 190 }; }
    return u;
  }
  function svgMapa(p, compacto) {
    var u = unidades(p), s = '';
    s += '<svg viewBox="0 0 1000 640" role="img" aria-label="Mapa do ' + piso(p) + '">';
    s += '<rect x="20" y="20" width="960" height="580" rx="44" fill="#FAF6F0" stroke="#3E2A20" stroke-opacity=".25"/>';
    s += '<rect x="196" y="236" width="608" height="148" fill="#EFE5D5"/>';
    if (p === 'T') {
      s += '<circle cx="500" cy="310" r="60" fill="#B8C2A0" opacity=".55"/><circle cx="500" cy="310" r="60" fill="none" stroke="#5B6B3A" stroke-opacity=".4" stroke-dasharray="3 5"/>';
      s += '<text x="500" y="306" text-anchor="middle" font-size="13" fill="#3E2A20" opacity=".7">Jardim</text><text x="500" y="323" text-anchor="middle" font-size="13" fill="#3E2A20" opacity=".7">do átrio</text>';
      s += '<path d="M500 640 L500 596" stroke="#9C4A2F" stroke-width="2"/><path d="M490 612 L500 598 L510 612" fill="none" stroke="#9C4A2F" stroke-width="2"/>';
      s += '<text x="500" y="560" text-anchor="middle" font-size="14" fill="#9C4A2F">Entrada principal</text><text x="500" y="578" text-anchor="middle" font-size="11" fill="#8A817C">Av. Rei Pelé</text>';
    } else {
      s += '<circle cx="500" cy="310" r="60" fill="none" stroke="#3E2A20" stroke-opacity=".35" stroke-dasharray="4 6"/>';
      s += '<text x="500" y="314" text-anchor="middle" font-size="13" fill="#8A817C">Vazio do átrio</text>';
      s += '<rect x="425" y="390" width="150" height="190" rx="6" fill="#F3E3C8"/>';
      for (var m = 0; m < 6; m++) s += '<circle cx="' + (452 + (m % 3) * 48) + '" cy="' + (440 + Math.floor(m / 3) * 70) + '" r="13" fill="#E3C99E"/>';
      s += '<text x="500" y="570" text-anchor="middle" font-size="12" fill="#7A5317">Mesas da praça</text>';
    }
    s += '<g font-size="12" fill="#8A817C"><text x="218" y="315">WC</text><text x="742" y="315">Elevador</text></g>';
    Object.keys(u).forEach(function (k) {
      var r = u[k], loja = null;
      for (var i = 0; i < D.lojas.length; i++) if (D.lojas[i].unidade === k) loja = D.lojas[i];
      var cor = loja ? CORES_CAT[loja.cat] : '#D9CFBF';
      s += '<rect class="un" data-un="' + k + '"' + (loja ? ' data-loja="' + loja.id + '" tabindex="0" role="button" aria-label="' + esc(loja.nome) + ', ' + esc(catNome(loja.cat)) + '"' : '') + ' x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" rx="6" fill="' + cor + '"/>';
      if (loja && /A\d/.test(k)) {
        var lin = loja.nome.split(' '), meio = Math.ceil(lin.length / 2);
        s += '<text x="' + (r.x + r.w / 2) + '" y="' + (r.y + r.h / 2 - 4) + '" text-anchor="middle" font-size="15" fill="#FAF6F0">' + esc(lin.slice(0, meio).join(' ')) + '</text>';
        s += '<text x="' + (r.x + r.w / 2) + '" y="' + (r.y + r.h / 2 + 15) + '" text-anchor="middle" font-size="15" fill="#FAF6F0">' + esc(lin.slice(meio).join(' ')) + '</text>';
      } else if (loja && !compacto) {
        s += '<text x="' + (r.x + r.w / 2) + '" y="' + (r.y + r.h - 14) + '" text-anchor="middle" font-size="13" fill="#FAF6F0">' + iniciais(loja.nome) + '</text>';
      }
    });
    s += '</svg>';
    return s;
  }

  /* ---------- páginas ---------- */
  var P = {};

  P.inicio = function () {
    var dest = ['casa-mantiqueira', 'atelie-ipe', 'fogao-mineiro', 'barro-linho', 'cine-morena', 'cafe-terra', 'esporte-campeao', 'lumi'].map(function (id) { return porId(D.lojas, id); });
    var prox = D.eventos.slice(0, 3);
    var faixa = ['Moda', '<span class="it">Gastronomia mineira</span>', 'Cinema', '<span class="it">Encontros</span>', 'Lazer', '<span class="it">Serviços</span>', 'Sul de Minas'];
    var faixaHtml = faixa.concat(faixa).map(function (t) { return '<span>' + t + '</span>'; }).join('');
    return '' +
    '<section class="hero" aria-label="Apresentação">' +
      '<div class="hero-midia"><img src="assets/img/fachada.jpg" alt="Perspectiva ilustrativa da fachada do Terra Morena shopping ao entardecer" fetchpriority="high"></div>' +
      '<span class="credito">Perspectiva ilustrativa</span>' +
      '<div class="wrap">' +
        '<p class="hero-sobre"><span class="pino"></span>Três Corações · Sul de Minas · 2027</p>' +
        linhas(['Um novo centro', 'para <span class="it">Três Corações</span>.'], 'h1', 't-xxl') +
        '<div class="hero-base">' +
          '<p>Lojas, gastronomia mineira, cinema e lazer num só lugar, na Av. Rei Pelé. Acompanhe a obra e seja dos primeiros a saber de cada novidade.</p>' +
          '<div><span class="rotulo rotulo--claro" style="display:block;margin-bottom:12px">Faltam para a inauguração</span><div class="contagem" id="contagem"></div></div>' +
          '<div class="hero-cta"><a class="btn btn--claro" href="#/obra">Acompanhe a obra ' + I.seta + '</a><a class="btn btn--contorno" href="#/lojista">Seja lojista</a></div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<div class="faixa" aria-hidden="true"><div class="faixa-trilho">' + faixaHtml + '</div></div>' +

    '<section class="sec" aria-label="Atalhos"><div class="wrap"><div class="atalhos">' +
      [['lojas', '#/lojas', 'Lojas', D.lojas.length + ' operações'], ['garfo', '#/gastronomia', 'Gastronomia', 'Do pão de queijo à parrilla'], ['cinema', '#/cinema', 'Cinema', 'Programação da semana'], ['mapa', '#/mapa', 'Mapa', 'Encontre cada loja'], ['agenda', '#/eventos', 'Eventos', 'Agenda de lançamento'], ['rota', '#/visite', 'Como chegar', 'Horários e serviços']]
        .map(function (a) { return '<a class="atalho reveal" href="' + a[1] + '">' + ico(a[0]) + I.setaDiag + '<div><b>' + a[2] + '</b><small>' + a[3] + '</small></div></a>'; }).join('') +
    '</div></div></section>' +

    '<section class="sec" style="padding-top:0" aria-labelledby="t-manifesto"><div class="wrap">' +
      '<div class="manifesto"><div><span class="rotulo"><span class="num-sec">01</span>O projeto</span><div style="height:22px"></div>' +
        linhas(['Feito com a cor', 'da nossa <span class="it">terra</span>,', 'pensado para ficar.'], 'h2', 't-xl') + '</div>' +
        '<div><p class="lead reveal">O Terra Morena nasce na entrada da cidade que é sede da Escola de Sargentos das Armas e berço do Rei do Futebol. Arquitetura de materiais naturais, praça central iluminada por luz do dia e um mix pensado para quem vive no Sul de Minas.</p>' +
        '<a class="link-seta reveal" href="#/obra">Conheça a obra ' + I.seta + '</a></div></div>' +
      '<div class="numeros">' + D.numeros.map(function (n) { return '<div class="numero reveal"><b data-contar="' + n.valor + '">0</b><span>' + esc(n.rotulo) + '</span></div>'; }).join('') + '</div>' +
    '</div></section>' +

    '<section class="sec" style="padding-top:0" aria-label="Ambientes"><div class="wrap"><div class="ambientes">' +
      '<a class="ambiente ambiente--alto cortina" href="#/mapa"><img src="assets/img/atrio.jpg" alt="Perspectiva ilustrativa do átrio central com jardim e claraboia" loading="lazy"><span class="ilustrativa">Imagem ilustrativa</span><div><span class="rotulo rotulo--claro">Praça central</span><h3>Luz natural no <span class="it">coração</span> do shopping</h3><p>Um jardim interno sob a claraboia de madeira, entre os dois pisos.</p></div></a>' +
      '<a class="ambiente cortina" href="#/gastronomia"><img src="assets/img/praca-alimentacao.jpg" alt="Perspectiva ilustrativa da praça de alimentação" loading="lazy"><span class="ilustrativa">Imagem ilustrativa</span><div><span class="rotulo rotulo--claro">Piso Superior</span><h3>Praça de alimentação</h3><p>Oito restaurantes e um terraço com vista para a serra.</p></div></a>' +
      '<a class="ambiente cortina" href="#/cinema"><img src="assets/img/cinema.jpg" alt="Perspectiva ilustrativa do saguão do cinema" loading="lazy"><span class="ilustrativa">Imagem ilustrativa</span><div><span class="rotulo rotulo--claro">Cine Morena</span><h3>Cinco salas, uma VIP</h3><p>Projeção a laser e poltronas reclináveis.</p></div></a>' +
    '</div></div></section>' +

    '<section class="sec sec--areia" aria-labelledby="t-guia"><div class="wrap">' +
      '<div class="sec-topo"><div><span class="rotulo"><span class="num-sec">02</span>Guia de lojas</span><div style="height:18px"></div>' + linhas(['Quem vem', 'com a <span class="it">gente</span>'], 'h2', 't-l') + '</div>' +
      '<div style="display:grid;gap:18px;justify-items:start"><p class="lead reveal">Marcas de moda, casa, beleza e serviços para resolver a vida sem sair da cidade.</p><a class="link-seta" href="#/lojas">Ver todas as lojas ' + I.seta + '</a></div></div>' +
      '<div class="trilho">' + dest.map(lojaCard).join('') + '</div>' +
    '</div></section>' +

    '<section class="sec sec--escura" aria-labelledby="t-cine"><div class="wrap cine-teaser">' +
      '<div><span class="rotulo rotulo--claro"><span class="num-sec">03</span>Cine Morena</span><div style="height:22px"></div>' + linhas(['A sessão', 'de sexta volta', 'a ser <span class="it">aqui</span>.'], 'h2', 't-xl') +
      '<p class="lead reveal" style="margin:28px 0 32px">Filmes, horários, salas e classificação na mesma tela, com compra de ingresso em dois toques.</p><a class="btn btn--ocre" href="#/cinema">Ver programação ' + I.seta + '</a></div>' +
      '<div class="cartazes reveal">' + D.filmes.slice(0, 3).map(cartaz).join('') + '</div>' +
    '</div></section>' +

    '<section class="sec" aria-labelledby="t-mapa"><div class="wrap">' +
      '<div class="sec-topo"><div><span class="rotulo"><span class="num-sec">04</span>Mapa do shopping</span><div style="height:18px"></div>' + linhas(['Encontre tudo', 'sem <span class="it">rodeio</span>'], 'h2', 't-l') + '</div>' +
      '<div style="display:grid;gap:18px;justify-items:start"><p class="lead reveal">Dois pisos, busca por nome e a loja acesa na planta. Toque em qualquer espaço para ver o que é.</p><a class="btn" href="#/mapa">Abrir o mapa ' + I.seta + '</a></div></div>' +
      '<a class="mapa-palco reveal" href="#/mapa" style="display:block" aria-label="Abrir o mapa interativo">' + svgMapa('T', true) + '</a>' +
    '</div></section>' +

    '<section class="sec sec--areia" aria-labelledby="t-eventos"><div class="wrap">' +
      '<div class="sec-topo"><div><span class="rotulo"><span class="num-sec">05</span>Agenda</span><div style="height:18px"></div>' + linhas(['Antes mesmo', 'de <span class="it">abrir</span>'], 'h2', 't-l') + '</div>' +
      '<a class="link-seta" href="#/eventos">Agenda completa ' + I.seta + '</a></div>' +
      '<div class="eventos">' + prox.map(eventoLinha).join('') + '</div>' +
    '</div></section>' +

    blocoObra(true) +
    blocoCtas() +

    '<section class="sec final" aria-label="Instagram"><div class="wrap"><span class="rotulo">@terramorenashopping</span>' +
      linhas(['Siga de perto', 'cada <span class="it">tijolo</span>.'], 'h2', 't-xl') +
      '<a class="btn" href="' + D.config.instagram + '" target="_blank" rel="noopener">Seguir no Instagram ' + I.seta + '</a></div></section>';
  };

  function blocoObra(naHome) {
    var concl = D.obra.filter(function (e) { return e.status === 'concluida'; }).length;
    return '<section class="sec sec--escura" aria-labelledby="t-obra"><div class="wrap obra-grid">' +
      '<div><span class="rotulo rotulo--claro"><span class="num-sec">' + (naHome ? '06' : '01') + '</span>Acompanhe a obra</span><div style="height:22px"></div>' +
        linhas(['Cada etapa,', 'à <span class="it">vista</span>.'], naHome ? 'h2' : 'h2', 't-xl') +
        '<p class="lead reveal" style="margin-top:26px">' + concl + ' de ' + D.obra.length + ' etapas concluídas. Fotos novas todo mês, direto do canteiro na Av. Rei Pelé.</p>' +
        '<div class="reveal" style="margin-top:34px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="rotulo rotulo--claro">Avanço físico</span><b style="font:300 44px/1 var(--display)" data-contar="' + D.obraPercentual + '" data-sufixo="%">0%</b></div>' +
        '<div class="barra-obra"><i data-largura="' + D.obraPercentual + '"></i></div></div>' +
        '<figure class="cortina" style="margin:34px 0 0"><img src="assets/img/obra.jpg" alt="Imagem ilustrativa do canteiro de obras" loading="lazy"></figure>' +
      '</div>' +
      '<div><ol class="etapas">' + D.obra.map(function (e) {
        var st = { concluida: 'Concluída', andamento: 'Em andamento', prevista: 'Prevista' }[e.status];
        return '<li class="reveal" data-s="' + e.status + '"><b>' + esc(e.etapa) + '</b><small>' + esc(e.periodo) + '</small><span class="status">' + st + '</span></li>';
      }).join('') + '</ol>' +
      '<div class="reveal" style="margin-top:20px;padding:26px;border:1px solid var(--linha-clara);border-radius:var(--raio-g)"><span class="rotulo rotulo--claro">Faltam</span><div class="contagem" id="contagem2" style="margin-top:14px"></div></div></div>' +
    '</div></section>';
  }

  function blocoCtas() {
    return '<section class="sec" aria-label="Cadastros"><div class="wrap cta-duplo">' +
      '<div class="cta-bloco cta-bloco--terra reveal"><span class="rotulo rotulo--claro">Lista de espera</span>' +
        '<h2 class="t-m">Seja convidado para a <span class="it">pré-inauguração</span>.</h2>' +
        '<p>Convites, lojas confirmadas e vagas de emprego em primeira mão. Sem excesso de mensagens.</p>' +
        '<form class="form" data-form="novidades" novalidate>' +
          '<div class="linha-form"><div class="campo"><label for="n-nome">Nome</label><input id="n-nome" name="nome" autocomplete="given-name" required></div>' +
          '<div class="campo"><label for="n-zap">WhatsApp</label><input id="n-zap" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="(35) 9 0000-0000" required></div></div>' +
          '<fieldset style="border:0;padding:0;margin:4px 0 0"><legend class="campo" style="font-size:12.5px;font-weight:700;margin-bottom:8px">O que mais te interessa</legend><div class="interesses">' +
            ['Cinema', 'Gastronomia', 'Moda', 'Vagas de emprego', 'Eventos'].map(function (t) { return '<label><input type="checkbox" name="interesses" value="' + t + '"><span>' + t + '</span></label>'; }).join('') +
          '</div></fieldset>' +
          '<label class="check"><input type="checkbox" name="consentimento" required> <span>Aceito receber novidades do Terra Morena shopping e conheço a política de privacidade.</span></label>' +
          '<button class="btn btn--claro" type="submit">Entrar na lista ' + I.seta + '</button>' +
        '</form></div>' +
      '<div class="cta-bloco cta-bloco--areia reveal"><span class="rotulo">Comercialização</span>' +
        '<h2 class="t-m">Sua marca na <span class="it">primeira</span> leva de lojas.</h2>' +
        '<p>Plantas disponíveis, perfil do público e condições de lançamento para quem abre junto com o shopping.</p>' +
        '<div style="margin-top:auto;display:flex;flex-wrap:wrap;gap:12px"><a class="btn" href="#/lojista">Quero ser lojista ' + I.seta + '</a><a class="btn btn--contorno" href="#/mapa">Ver plantas</a></div></div>' +
    '</div></section>';
  }

  /* Guia de lojas (e gastronomia, com filtro fixo) */
  function paginaLojas(modoGastro) {
    var base = modoGastro ? D.lojas.filter(function (l) { return l.cat === 'gastronomia'; }) : D.lojas;
    var cats = modoGastro ? [] : D.categorias.filter(function (c) { return D.lojas.some(function (l) { return l.cat === c.id; }); });
    var html = '<div class="pagina"><div class="wrap">' +
      (modoGastro
        ? topoPagina('02', 'Gastronomia', ['Sabor de Minas,', 'mesa do <span class="it">mundo</span>.'], 'Do café coado com pão de queijo ao grelhado na parrilla: ' + base.length + ' operações entre a praça de alimentação e o café do térreo.')
        : topoPagina('01', 'Guia de lojas', ['Tudo o que', 'você <span class="it">procura</span>.'], base.length + ' operações em dois pisos. Busque pelo nome ou filtre por segmento.')) +
      (modoGastro ? '<figure class="cortina" style="margin:0 0 48px;aspect-ratio:21/9"><img src="assets/img/praca-alimentacao.jpg" alt="Perspectiva ilustrativa da praça de alimentação" style="width:100%;height:100%;object-fit:cover"></figure>' : '') +
      '<div class="ferramentas"><div class="busca"><label class="sr-only" for="busca">Buscar loja</label>' + I.busca.replace('<svg', '<svg aria-hidden="true"') + '<input id="busca" type="search" placeholder="' + (modoGastro ? 'Buscar restaurante ou prato' : 'Buscar loja, marca ou serviço') + '" autocomplete="off"></div>' +
      (cats.length ? '<div class="filtros" role="group" aria-label="Filtrar por segmento"><button class="filtro" data-cat="" aria-pressed="true">Todas <span class="qt">' + base.length + '</span></button>' +
        cats.map(function (c) { var n = base.filter(function (l) { return l.cat === c.id; }).length; return '<button class="filtro" data-cat="' + c.id + '" aria-pressed="false">' + c.nome + ' <span class="qt">' + n + '</span></button>'; }).join('') + '</div>' :
        '<div class="filtros" role="group" aria-label="Filtrar por piso"><button class="filtro" data-piso="" aria-pressed="true">Todos</button><button class="filtro" data-piso="T" aria-pressed="false">Piso Térreo</button><button class="filtro" data-piso="S" aria-pressed="false">Piso Superior</button></div>') +
      '</div><p class="resultado" id="resultado" aria-live="polite"></p><div class="grade-lojas" id="grade"></div></div></div>';
    return { html: html, init: function () {
      var estado = { q: '', cat: '', piso: '' };
      function desenhar() {
        var q = norm(estado.q);
        var lista = base.filter(function (l) {
          return (!estado.cat || l.cat === estado.cat) && (!estado.piso || l.unidade.charAt(0) === estado.piso) &&
            (!q || norm(l.nome + ' ' + l.desc + ' ' + catNome(l.cat)).indexOf(q) > -1);
        }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
        $('#grade').innerHTML = lista.length ? lista.map(lojaCard).join('') : '<p class="vazio">Nenhuma loja encontrada com esse filtro.</p>';
        $('#resultado').textContent = lista.length + (lista.length === 1 ? ' resultado' : ' resultados');
        observar();
        $$('#grade .reveal').forEach(function (el, i) { setTimeout(function () { el.classList.add('is-visivel'); }, i * 30); });
      }
      $('#busca').addEventListener('input', function (e) { estado.q = e.target.value; desenhar(); });
      $$('.filtro').forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.filtro').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
          if (b.hasAttribute('data-cat')) estado.cat = b.getAttribute('data-cat'); else estado.piso = b.getAttribute('data-piso');
          desenhar();
        });
      });
      desenhar();
    } };
  }
  P.lojas = function () { return paginaLojas(false); };
  P.gastronomia = function () { return paginaLojas(true); };

  P.loja = function (id) {
    var l = porId(D.lojas, id);
    if (!l) return P.naoEncontrado();
    var mesmas = D.lojas.filter(function (x) { return x.cat === l.cat && x.id !== l.id; }).slice(0, 4);
    var hor = l.horario || (l.cat === 'gastronomia' ? D.horarios[1].semana + ' · ' + D.horarios[1].domingo : D.horarios[0].semana + ' · ' + D.horarios[0].domingo);
    return '<div class="pagina"><div class="wrap">' +
      '<a class="voltar" href="#/' + (l.cat === 'gastronomia' ? 'gastronomia' : 'lojas') + '">' + I.seta + ' Voltar ao guia</a>' +
      '<div class="ficha"><div class="monograma reveal" style="background:' + l.cor + '"><b style="font-size:clamp(40px,5vw,64px)">' + esc(l.nome) + '</b></div>' +
      '<div><span class="rotulo">' + esc(catNome(l.cat)) + (l.ancora ? ' · Âncora' : '') + '</span><div style="height:16px"></div>' + linhas([esc(l.nome)], 'h1', 't-l') +
        '<p class="lead reveal" style="margin-top:18px">' + esc(l.desc) + '</p>' +
        '<dl class="ficha-dados reveal"><div><dt>Localização</dt><dd>' + piso(l.unidade) + ' · ' + unidadeTxt(l.unidade) + '</dd></div><div><dt>Horário</dt><dd>' + esc(hor) + '</dd></div><div><dt>Contato</dt><dd>Divulgado na inauguração</dd></div></dl>' +
        '<div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn" href="#/mapa?loja=' + l.id + '">Ver no mapa ' + I.seta + '</a>' + (l.id === 'cine-morena' ? '<a class="btn btn--contorno" href="#/cinema">Programação</a>' : '') + '</div></div></div>' +
      (mesmas.length ? '<div style="margin-top:clamp(64px,8vw,120px)"><span class="rotulo">Do mesmo segmento</span><div style="height:24px"></div><div class="grade-lojas">' + mesmas.map(lojaCard).join('') + '</div></div>' : '') +
    '</div></div>';
  };

  P.mapa = function (q) {
    var alvo = q && q.loja ? porId(D.lojas, q.loja) : null;
    var pisoIni = alvo ? alvo.unidade.charAt(0) : 'T';
    var html = '<div class="pagina"><div class="wrap">' + topoPagina('04', 'Mapa do shopping', ['Onde fica', 'cada <span class="it">coisa</span>.'], 'Escolha o piso, busque pelo nome ou toque num espaço da planta.') +
      '<div class="mapa-layout"><div class="mapa-painel">' +
        '<div class="pisos" role="tablist" aria-label="Piso" data-piso="' + pisoIni + '"><span class="indicador"></span><button role="tab" data-p="T" aria-selected="' + (pisoIni === 'T') + '">Térreo</button><button role="tab" data-p="S" aria-selected="' + (pisoIni === 'S') + '">Superior</button></div>' +
        '<div class="busca"><label class="sr-only" for="buscaMapa">Buscar no mapa</label>' + I.busca + '<input id="buscaMapa" type="search" placeholder="Buscar no mapa" autocomplete="off"></div>' +
        '<div class="mapa-lista" id="mapaLista"></div>' +
      '</div><div><div class="mapa-palco" id="palco"><div id="svgMapa"></div><div class="mapa-card" id="mapaCard" aria-live="polite"></div></div>' +
      '<div class="legenda">' + D.categorias.map(function (c) { return '<span><i style="background:' + CORES_CAT[c.id] + '"></i>' + c.nome + '</span>'; }).join('') + '</div></div></div></div></div>';
    return { html: html, init: function () {
      var p = pisoIni, sel = alvo ? alvo.id : null, q = '';
      function lista() {
        var nq = norm(q);
        var itens = D.lojas.filter(function (l) { return nq ? norm(l.nome + ' ' + catNome(l.cat)).indexOf(nq) > -1 : l.unidade.charAt(0) === p; })
          .sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
        $('#mapaLista').innerHTML = itens.map(function (l) { return '<button data-id="' + l.id + '" class="' + (l.id === sel ? 'is-ativo' : '') + '"><i style="background:' + CORES_CAT[l.cat] + '"></i>' + esc(l.nome) + '<small>' + (l.unidade.charAt(0) === 'T' ? 'Térreo' : 'Superior') + '</small></button>'; }).join('') || '<p class="vazio" style="padding:24px">Nada encontrado.</p>';
        $$('#mapaLista button').forEach(function (b) { b.addEventListener('click', function () { escolher(b.getAttribute('data-id')); }); });
        // apaga no mapa o que não bate com a busca
        $$('#svgMapa .un').forEach(function (r) {
          var id = r.getAttribute('data-loja');
          r.classList.toggle('is-apagado', !!nq && !(id && itens.some(function (l) { return l.id === id; })));
        });
      }
      function desenharPiso() {
        $('#svgMapa').innerHTML = svgMapa(p, false);
        $('.pisos').setAttribute('data-piso', p);
        $$('.pisos button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-p') === p); });
        $$('#svgMapa .un[data-loja]').forEach(function (r) {
          r.addEventListener('click', function () { escolher(r.getAttribute('data-loja')); });
          r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(r.getAttribute('data-loja')); } });
        });
        marcar(); lista();
      }
      function marcar() {
        $$('#svgMapa .un').forEach(function (r) { r.classList.toggle('is-ativo', r.getAttribute('data-loja') === sel); });
        var card = $('#mapaCard'), l = sel && porId(D.lojas, sel);
        if (l && l.unidade.charAt(0) === p) {
          card.innerHTML = '<span class="cor" style="background:' + l.cor + '">' + iniciais(l.nome) + '</span><div><b>' + esc(l.nome) + '</b><small>' + esc(catNome(l.cat)) + ' · ' + piso(l.unidade) + ' · ' + unidadeTxt(l.unidade) + '</small></div><a class="link-seta" href="#/loja/' + l.id + '">Ficha ' + I.seta + '</a>';
          card.classList.add('is-aberto');
        } else card.classList.remove('is-aberto');
      }
      function escolher(id) {
        var l = porId(D.lojas, id); if (!l) return;
        sel = id;
        if (l.unidade.charAt(0) !== p) { p = l.unidade.charAt(0); desenharPiso(); } else { marcar(); lista(); }
        if (window.innerWidth < 1000) $('#palco').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      $$('.pisos button').forEach(function (b) { b.addEventListener('click', function () { p = b.getAttribute('data-p'); desenharPiso(); }); });
      $('#buscaMapa').addEventListener('input', function (e) { q = e.target.value; lista(); });
      desenharPiso();
    } };
  };

  /* Cinema */
  function diasSemana() {
    var r = [], hoje = new Date();
    for (var i = 0; i < 7; i++) { var d = new Date(hoje); d.setDate(hoje.getDate() + i); r.push(d); }
    return r;
  }
  function sessoesDoDia(fid, d) {
    var b = D.sessoesBase[fid]; if (!b) return [];
    var h = b.horarios.slice(), fds = d.getDay() === 0 || d.getDay() === 6;
    if (fds && fid === 'pipoca-dragao') h.unshift('11:00');
    if (d.getDay() === 2 && h.length > 2) h = h.slice(0, -1); // terça com grade menor
    return h.map(function (x) { return { hora: x, sala: b.sala, vip: !!b.vip, formatos: b.formatos }; });
  }
  P.cinema = function () {
    var dias = diasSemana();
    var html = '<div class="sec--escura" style="min-height:100vh"><div class="pagina"><div class="wrap">' +
      topoPagina('03', 'Cine Morena · programação', ['Em cartaz', 'nesta <span class="it">semana</span>.'], 'Cinco salas com projeção a laser e uma sala VIP. Escolha o dia e toque no horário para comprar o ingresso.') +
      '<div class="dias" role="group" aria-label="Escolha o dia">' + dias.map(function (d, i) {
        return '<button class="dia" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><small>' + (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : SEMANA[d.getDay()]) + '</small><b>' + d.getDate() + '</b><small>' + MESES[d.getMonth()] + '</small></button>';
      }).join('') + '</div><div class="filmes" id="filmes"></div></div></div></div>';
    return { html: html, semRodapeClaro: true, init: function () {
      function desenhar(i) {
        var d = dias[i], agora = new Date();
        $('#filmes').innerHTML = D.filmes.map(function (f) {
          var ss = sessoesDoDia(f.id, d);
          return '<article class="filme reveal">' + cartaz(f) + '<div><h3>' + esc(f.titulo) + '</h3>' +
            '<div class="filme-meta"><span class="classif" data-c="' + f.classif + '" title="Classificação indicativa">' + f.classif + '</span><span>' + esc(f.genero) + '</span><span>·</span><span>' + Math.floor(f.duracao / 60) + 'h' + String(f.duracao % 60).padStart(2, '0') + '</span></div>' +
            '<p>' + esc(f.sinopse) + '</p><div class="sessoes">' + ss.map(function (s) {
              var p = s.hora.split(':'), dt = new Date(d); dt.setHours(+p[0], +p[1], 0, 0);
              var passou = i === 0 && dt < agora;
              return '<button class="sessao' + (passou ? ' is-passou' : '') + '" data-filme="' + esc(f.titulo) + '" data-hora="' + s.hora + '" data-sala="' + s.sala + '"' + (passou ? ' aria-disabled="true" tabindex="-1"' : '') + '><b>' + s.hora + '</b><small>Sala ' + s.sala + ' · ' + s.formatos.join(' · ') + '</small></button>';
            }).join('') + '</div></div></article>';
        }).join('');
        $$('.sessao').forEach(function (b) {
          b.addEventListener('click', function () {
            toast(b.getAttribute('data-filme') + ', ' + b.getAttribute('data-hora') + ', sala ' + b.getAttribute('data-sala') + '. Na versão final, este toque abre a compra do ingresso.');
          });
        });
        observar();
      }
      $$('.dia').forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.dia').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true'); desenhar(+b.getAttribute('data-i'));
        });
      });
      desenhar(0);
    } };
  };

  P.eventos = function () {
    var tipos = [];
    D.eventos.forEach(function (e) { if (tipos.indexOf(e.tipo) < 0) tipos.push(e.tipo); });
    var html = '<div class="pagina"><div class="wrap">' + topoPagina('05', 'Agenda', ['Encontros', 'que já <span class="it">começaram</span>.'], 'Da visita guiada ao canteiro ao festival de inauguração. Salve na sua agenda com um toque.') +
      '<div class="filtros" role="group" aria-label="Filtrar eventos" style="margin-bottom:28px"><button class="filtro" data-t="" aria-pressed="true">Todos</button>' + tipos.map(function (t) { return '<button class="filtro" data-t="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<div class="eventos" id="listaEventos"></div></div></div>';
    return { html: html, init: function () {
      function desenhar(t) { $('#listaEventos').innerHTML = D.eventos.filter(function (e) { return !t || e.tipo === t; }).map(eventoLinha).join(''); observar(); }
      $$('.filtro').forEach(function (b) {
        b.addEventListener('click', function () { $$('.filtro').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); desenhar(b.getAttribute('data-t')); });
      });
      desenhar('');
    } };
  };

  P.visite = function () {
    return '<div class="pagina"><div class="wrap">' + topoPagina('06', 'Visite', ['Horários,', 'acesso e <span class="it">serviços</span>.'], 'Tudo o que você precisa saber antes de sair de casa.') +
      '<div class="info-grid"><div><span class="rotulo">Horário de funcionamento</span><div style="height:16px"></div>' +
        '<table class="tabela-horarios reveal"><tbody>' + D.horarios.map(function (h) { return '<tr><th scope="row">' + esc(h.area) + '</th><td>' + esc(h.semana) + '</td><td>' + esc(h.domingo) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<div style="height:48px"></div><span class="rotulo">Como chegar</span><div style="height:12px"></div><h2 class="t-m reveal">' + esc(D.config.endereco) + '</h2>' +
        '<p class="lead reveal" style="margin-top:14px">Acesso pela BR-381 (Fernão Dias) e pelo centro da cidade. Estacionamento coberto com entrada pela própria avenida.</p>' +
        '<div class="rotas"><a class="btn" href="' + D.config.mapsRota + '" target="_blank" rel="noopener">Traçar rota ' + I.seta + '</a><a class="btn btn--contorno" href="https://waze.com/ul?q=' + encodeURIComponent('Av. Rei Pelé, 1117, Três Corações') + '" target="_blank" rel="noopener">Abrir no Waze</a></div></div>' +
      '<div class="mapa-embed reveal"><iframe title="Mapa com a localização do Terra Morena shopping" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent('Av. Rei Pelé, 1117, Três Corações, MG') + '&z=15&output=embed"></iframe></div></div>' +
      '<div style="margin-top:clamp(72px,9vw,140px)"><div class="sec-topo"><div><span class="rotulo">Serviços</span><div style="height:16px"></div>' + linhas(['Pensado para', 'o seu <span class="it">conforto</span>'], 'h2', 't-l') + '</div></div>' +
      '<div class="servicos">' + D.servicos.map(function (s) { return '<div class="servico reveal">' + ico(s.icone) + '<b>' + esc(s.nome) + '</b><p>' + esc(s.desc) + '</p></div>'; }).join('') + '</div></div>' +
    '</div></div>';
  };

  P.obra = function () {
    return '<div style="padding-top:var(--header-h);background:var(--marrom-prof)"></div>' + blocoObra(false) +
      '<section class="sec"><div class="wrap"><div class="sec-topo"><div><span class="rotulo"><span class="num-sec">02</span>O lugar</span><div style="height:16px"></div>' + linhas(['Na entrada', 'da <span class="it">cidade</span>'], 'h2', 't-l') + '</div>' +
      '<p class="lead reveal">Três Corações é polo do Sul de Minas, sede da Escola de Sargentos das Armas e cidade natal de Pelé. O Terra Morena fica na avenida que leva o nome do Rei, com acesso rápido à Fernão Dias.</p></div>' +
      '<div class="mapa-embed reveal" style="aspect-ratio:21/9"><iframe title="Localização da obra" loading="lazy" src="https://maps.google.com/maps?q=' + encodeURIComponent('Av. Rei Pelé, 1117, Três Corações, MG') + '&z=14&output=embed"></iframe></div></div></section>' + blocoCtas();
  };

  P.lojista = function () {
    return '<div class="pagina"><div class="wrap lojista-grid">' +
      '<div>' + topoPagina('08', 'Seja lojista', ['Abra junto', 'com o <span class="it">shopping</span>.'], 'O Terra Morena reúne o público de Três Corações e das cidades vizinhas num endereço só. Fale com a comercialização e receba o book completo.') +
        '<ul class="lista-check">' + [
          'Polo regional do Sul de Minas, com acesso direto pela BR-381',
          'Público fixo e flutuante ligado à Escola de Sargentos das Armas',
          'Plantas de 40 a 1.200 m², com âncoras já definidas',
          'Praça de alimentação com terraço e cinema de cinco salas',
          'Condições especiais para quem abre na inauguração'
        ].map(function (t, i) { return '<li class="reveal"><b>0' + (i + 1) + '</b><span>' + t + '</span></li>'; }).join('') + '</ul>' +
        '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:28px"><a class="btn btn--contorno" href="#/mapa">Ver as plantas no mapa</a><button class="btn btn--contorno" type="button" data-book>Baixar book comercial</button></div>' +
      '</div>' +
      '<div class="cta-bloco cta-bloco--areia reveal" style="align-self:start"><span class="rotulo">Fale com a comercialização</span><h2 class="t-m">Conte sobre a sua <span class="it">marca</span>.</h2>' +
        '<form class="form" data-form="lojista" novalidate style="margin-top:12px">' +
          '<div class="campo"><label for="l-nome">Seu nome</label><input id="l-nome" name="nome" autocomplete="name" required></div>' +
          '<div class="linha-form"><div class="campo"><label for="l-marca">Marca ou empresa</label><input id="l-marca" name="marca" required></div>' +
          '<div class="campo"><label for="l-seg">Segmento</label><select id="l-seg" name="segmento">' + D.categorias.map(function (c) { return '<option>' + c.nome + '</option>'; }).join('') + '</select></div></div>' +
          '<div class="linha-form"><div class="campo"><label for="l-email">E-mail</label><input id="l-email" name="email" type="email" autocomplete="email" required></div>' +
          '<div class="campo"><label for="l-zap">WhatsApp</label><input id="l-zap" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel"></div></div>' +
          '<div class="campo"><label for="l-area">Área desejada</label><select id="l-area" name="area"><option>Até 60 m²</option><option>60 a 150 m²</option><option>150 a 400 m²</option><option>Acima de 400 m²</option><option>Quiosque</option></select></div>' +
          '<div class="campo"><label for="l-msg">Mensagem</label><textarea id="l-msg" name="mensagem" rows="3"></textarea></div>' +
          '<label class="check"><input type="checkbox" name="consentimento" required> <span>Autorizo o contato da equipe de comercialização.</span></label>' +
          '<button class="btn" type="submit">Enviar contato ' + I.seta + '</button>' +
        '</form></div>' +
    '</div></div>';
  };

  P.naoEncontrado = function () {
    return '<div class="pagina"><div class="wrap">' + topoPagina('404', 'Página não encontrada', ['Ainda em', '<span class="it">obra</span>.'], 'Essa página não existe. Volte ao início e continue a visita.') + '<a class="btn" href="#/">Ir para o início ' + I.seta + '</a></div></div>';
  };

  /* ---------- comportamentos ---------- */
  var io;
  function observar() {
    if (!('IntersectionObserver' in window)) { $$('.reveal,.linha-mask,.cortina,.filete,[data-contar],.barra-obra i').forEach(ativar); return; }
    if (!io) io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { ativar(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.reveal:not(.is-visivel),.linha-mask:not(.is-visivel),.cortina:not(.is-visivel),.filete:not(.is-visivel),[data-contar]:not([data-ok]),.barra-obra i:not([data-ok])').forEach(function (el) { io.observe(el); });
  }
  function ativar(el) {
    el.classList.add('is-visivel');
    if (el.hasAttribute('data-contar') && !el.hasAttribute('data-ok')) {
      el.setAttribute('data-ok', '1');
      var alvo = +el.getAttribute('data-contar'), suf = el.getAttribute('data-sufixo') || '', t0 = performance.now(), dur = 1600;
      (function passo(t) {
        var k = Math.min(1, (t - t0) / dur), v = Math.round(alvo * (1 - Math.pow(1 - k, 3)));
        el.textContent = v.toLocaleString('pt-BR') + suf;
        if (k < 1) requestAnimationFrame(passo);
      })(t0);
    }
    if (el.matches && el.matches('.barra-obra i')) { el.setAttribute('data-ok', '1'); el.style.width = el.getAttribute('data-largura') + '%'; }
  }

  var relogio;
  function contagem() {
    clearInterval(relogio);
    var alvos = $$('#contagem,#contagem2'); if (!alvos.length) return;
    var fim = new Date(D.config.inauguracao).getTime();
    function tick() {
      var s = Math.max(0, Math.floor((fim - Date.now()) / 1000));
      var v = [[Math.floor(s / 86400), 'dias'], [Math.floor(s % 86400 / 3600), 'horas'], [Math.floor(s % 3600 / 60), 'min'], [s % 60, 'seg']];
      var h = v.map(function (x, i) { return '<div><b>' + (i ? String(x[0]).padStart(2, '0') : x[0]) + '</b><small>' + x[1] + '</small></div>'; }).join('');
      alvos.forEach(function (a) { a.innerHTML = h; });
    }
    tick(); relogio = setInterval(tick, 1000);
  }

  function formularios() {
    $$('form[data-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        $$('[required]', f).forEach(function (c) {
          var vazio = c.type === 'checkbox' ? !c.checked : !c.value.trim();
          if (vazio || (c.type === 'email' && !/^\S+@\S+\.\S+$/.test(c.value))) { ok = false; c.setAttribute('aria-invalid', 'true'); } else c.removeAttribute('aria-invalid');
        });
        if (!ok) { toast('Confira os campos obrigatórios.'); var p = $('[aria-invalid="true"]', f); if (p) p.focus(); return; }
        var dados = { tipo: f.getAttribute('data-form') };
        new FormData(f).forEach(function (v, k) { dados[k] = dados[k] ? dados[k] + ', ' + v : v; });
        if (D.config.endpoint) {
          fetch(D.config.endpoint, { method: 'POST', body: JSON.stringify(dados) }).then(function () { toast('Recebido! Em breve você terá notícias.'); f.reset(); })
            .catch(function () { toast('Não foi possível enviar agora. Tente de novo em instantes.'); });
        } else {
          toast(dados.tipo === 'lojista' ? 'Contato registrado (demonstração). Na versão final, vai direto para a planilha da comercialização.' : 'Você entrou na lista (demonstração). Na versão final, o cadastro vai para a planilha do shopping.');
          f.reset();
        }
      });
    });
    var book = $('[data-book]'); if (book) book.addEventListener('click', function () { toast('Na versão final, o book comercial em PDF é baixado aqui.'); });
  }

  /* header: sólido ao rolar, some ao descer, volta ao subir */
  var ultimoY = 0, progresso = $('.progresso');
  function aoRolar() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('is-solido', y > 40);
    header.classList.toggle('is-oculto', y > 320 && y > ultimoY && !document.body.classList.contains('menu-aberto'));
    ultimoY = y;
    progresso.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
  }
  window.addEventListener('scroll', aoRolar, { passive: true });

  /* menu */
  var menu = $('#menu'), abrir = $('#abrirMenu');
  function menuAberto(v) {
    menu.classList.toggle('is-aberto', v); abrir.setAttribute('aria-expanded', v);
    document.body.classList.toggle('menu-aberto', v); document.body.style.overflow = v ? 'hidden' : '';
    if (v) $('#fecharMenu').focus();
  }
  abrir.addEventListener('click', function () { menuAberto(true); });
  $('#fecharMenu').addEventListener('click', function () { menuAberto(false); abrir.focus(); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menuAberto(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-aberto')) { menuAberto(false); abrir.focus(); } });

  /* ---------- roteador ---------- */
  var TITULOS = { '': 'Três Corações · 2027', lojas: 'Guia de lojas', gastronomia: 'Gastronomia', cinema: 'Cinema', mapa: 'Mapa do shopping', eventos: 'Eventos', visite: 'Horários e como chegar', obra: 'Acompanhe a obra', lojista: 'Seja lojista' };
  function rota() {
    var h = location.hash.replace(/^#\/?/, ''), partes = h.split('?'), cam = partes[0].split('/'), q = {};
    (partes[1] || '').split('&').forEach(function (kv) { if (kv) { var p = kv.split('='); q[p[0]] = decodeURIComponent(p[1] || ''); } });
    var nome = cam[0] || '', r;
    if (nome === '') r = P.inicio();
    else if (nome === 'loja') r = P.loja(cam[1]);
    else if (P[nome] && nome !== 'inicio' && nome !== 'naoEncontrado') r = P[nome](q);
    else r = P.naoEncontrado();
    if (typeof r === 'string') r = { html: r };
    app.classList.add('is-saindo');
    setTimeout(function () {
      app.innerHTML = r.html;
      document.body.classList.toggle('pagina-interna', nome !== '' && nome !== 'obra');
      var lj = nome === 'loja' && porId(D.lojas, cam[1]);
      document.title = 'Terra Morena shopping | ' + (lj ? lj.nome : (TITULOS[nome] || 'Página não encontrada'));
      $$('.nav a').forEach(function (a) { a.toggleAttribute('aria-current', a.getAttribute('href') === '#/' + nome); if (a.getAttribute('href') === '#/' + nome) a.setAttribute('aria-current', 'page'); });
      window.scrollTo(0, 0);
      if (r.init) r.init();
      observar(); contagem(); formularios(); aoRolar();
      app.classList.remove('is-saindo');
      if (nome !== '') app.focus({ preventScroll: true });
    }, app.innerHTML ? 220 : 0);
  }
  window.addEventListener('hashchange', rota);

  /* dados reais (opcional): se houver endpoint do Apps Script, substitui a demonstração */
  if (D.config.endpoint) {
    fetch(D.config.endpoint + '?acao=dados').then(function (r) { return r.json(); }).then(function (j) {
      ['lojas', 'filmes', 'sessoesBase', 'eventos', 'obra', 'horarios'].forEach(function (k) { if (j[k] && (j[k].length || Object.keys(j[k]).length)) D[k] = j[k]; });
      rota();
    }).catch(rota);
  } else rota();
})();
