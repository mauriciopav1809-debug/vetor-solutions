/* Vice Hub v0.2 — mapa pessoal de GTA VI */
(function () {
  "use strict";

  const VERSAO = "v0.2";
  const COR_OUTROS = "#A8B3C4";

  // ---------- armazenamento local ----------
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem("vh:" + k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("vh:" + k, JSON.stringify(v)); } catch {} },
  };
  const encontrados = new Set(store.get("encontrados", []));
  const favoritos = new Set(store.get("favoritos2", []));
  const salvar = () => { store.set("encontrados", [...encontrados]); store.set("favoritos2", [...favoritos]); };

  // ---------- utilidades ----------
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const fmt = (n) => n.toLocaleString("pt-BR");
  const primeiraFrase = (t) => { const m = t.match(/^.+?[.!?](\s|$)/); return m ? m[0].trim() : t; };
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 2400);
  }
  document.querySelectorAll("#ver, #verFoot").forEach((el) => (el.textContent = VERSAO));

  // ---------- mapa ----------
  // Coordenadas dos dados = pixels do zoom 0 do gtadb (1024 px de lado, y para baixo).
  const toLL = (px, py) => L.latLng(-py, px);
  const MUNDO = L.latLngBounds([-1024, 0], [0, 768]);
  const map = L.map("map", {
    crs: L.CRS.Simple, minZoom: -1, maxZoom: 8, zoomSnap: 0.25, wheelPxPerZoomLevel: 90,
    maxBounds: MUNDO.pad(0.15), maxBoundsViscosity: 0.8,
    attributionControl: false, zoomControl: true, preferCanvas: true, tapTolerance: 20,
  });
  map.zoomControl.setPosition("bottomright");
  L.tileLayer("tiles/{z}/{z},{y},{x}.jpg", {
    minZoom: -1, maxZoom: 8, minNativeZoom: 0, maxNativeZoom: 6,
    tileSize: 256, noWrap: true, keepBuffer: 4, bounds: MUNDO,
  }).addTo(map);
  const ILHA = L.latLngBounds(toLL(170, 210), toLL(640, 780));
  map.fitBounds(ILHA, { paddingTopLeft: [8, 120], paddingBottomRight: [8, 24] });

  // ---------- estado ----------
  let D = null;                 // dados
  let locais = [], porId = new Map(), rotulos = [];
  let cats = [], grupos = [];
  let filtro = store.get("filtro", { g: -1, k: -1 }); // g: grupo (-1 = tudo); k: categoria (-1 = nenhuma)
  let esconder = store.get("esconder", false);
  let atual = null;
  const renderer = L.canvas({ padding: 0.3, tolerance: 14 });
  const camada = L.layerGroup().addTo(map);
  const camRotulos = L.layerGroup().addTo(map);
  let selMarker = null;

  Promise.all([fetch("data/locais.json").then((r) => r.json()), fetch("data/rotulos.json").then((r) => r.json())])
    .then(([d, r]) => {
      D = d;
      grupos = d.grupos.map((g) => g[1]);
      cats = d.categorias.map((c, i) => ({ i, key: c[0], nome: c[1], cor: c[2], g: c[3], conta: !!c[4], total: 0 }));
      locais = d.locais.map((a) => {
        const c = cats[a[1]]; c.total++;
        return {
          id: a[0], k: a[1], c, tipo: d.tipos[a[2]], x: a[3], y: a[4], nome: a[5], desc: a[6], foto: a[7], area: a[8],
          ll: toLL(a[3], a[4]),
          busca: norm(a[5] + " " + d.tipos[a[2]] + " " + c.nome + " " + a[8]),
          buscaDesc: norm(a[6]),
        };
      });
      locais.forEach((l) => porId.set(l.id, l));
      rotulos = r.map((x) => ({ nome: x[0], ll: toLL(x[1], x[2]), nivel: x[3] }));
      if (filtro.k >= cats.length) filtro = { g: -1, k: -1 };
      montarChips();
      desenhar();
      abrirDoHash();
    })
    .catch(() => toast("Não consegui carregar os dados. Tente de novo."));

  // ---------- pinos ----------
  const feito = (l) => encontrados.has(l.id);
  function visivel(l, z) {
    if (esconder && feito(l)) return false;
    if (filtro.k >= 0) return l.k === filtro.k;
    if (filtro.g >= 0) return l.c.g === filtro.g;
    // "Tudo": mapa limpo; os pinos aparecem perto do chão
    return l.c.conta ? z >= 4.5 : z >= 5.5;
  }
  function desenhar() {
    if (!D) return;
    camada.clearLayers();
    const z = map.getZoom();
    const vb = map.getBounds().pad(0.2);
    const raio = z >= 5 ? 8 : z >= 3.5 ? 6.5 : z >= 2 ? 5 : 3.5;
    for (const l of locais) {
      if (!visivel(l, z) || !vb.contains(l.ll)) continue;
      const f = feito(l);
      const m = L.circleMarker(l.ll, {
        renderer, radius: raio, weight: raio > 4 ? 2 : 1, color: "#fff", opacity: f ? 0.5 : 0.95,
        fillColor: l.c.cor, fillOpacity: f ? 0.3 : 1,
      });
      m.on("click", (e) => { L.DomEvent.stop(e); abrir(l, false); });
      camada.addLayer(m);
    }
    camRotulos.clearLayers();
    const nivel = z < 2.5 ? 1 : 2;
    if (z < 5.5) {
      const ocupados = [], tam = map.getSize();
      const largura = nivel === 1 ? 9.2 : 7;
      for (const r of rotulos) {
        if (r.nivel !== nivel || !vb.contains(r.ll)) continue;
        const pt = map.latLngToContainerPoint(r.ll);
        const w = r.nome.length * largura + 16, h = nivel === 1 ? 26 : 22;
        const box = [pt.x - w / 2, pt.y - h / 2, pt.x + w / 2, pt.y + h / 2];
        if (box[0] < 4 || box[2] > tam.x - 4) continue;
        if (ocupados.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) continue;
        ocupados.push(box);
        L.marker(r.ll, { interactive: false, keyboard: false,
          icon: L.divIcon({ className: "lbl l" + r.nivel, html: "<span>" + esc(r.nome) + "</span>", iconSize: null }) }).addTo(camRotulos);
      }
    }
  }
  let rafD;
  const redesenhar = () => { cancelAnimationFrame(rafD); rafD = requestAnimationFrame(desenhar); };
  map.on("moveend zoomend", redesenhar);
  map.on("click", () => { fecharBusca(); fechar(); fecharCats(); });

  // ---------- filtro: chips (um grupo) + folha de categorias (uma categoria) ----------
  const chips = $("#chips");
  function montarChips() {
    const k = filtro.k >= 0 ? cats[filtro.k] : null;
    let h = k
      ? '<button class="chip chip-cat is-sel" data-act="limpar" aria-label="Tirar filtro ' + esc(k.nome) + '"><i style="--c:' + k.cor + '"></i>' + esc(k.nome) +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>'
      : '<button class="chip chip-cat" data-act="cats"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>Categorias</button>';
    h += '<button class="chip" role="radio" data-g="-1" aria-checked="' + (filtro.k < 0 && filtro.g < 0) + '">Tudo</button>';
    grupos.forEach((g, i) => {
      h += '<button class="chip" role="radio" data-g="' + i + '" aria-checked="' + (filtro.k < 0 && filtro.g === i) + '">' + esc(g) + "</button>";
    });
    chips.innerHTML = h;
  }
  function aplicarFiltro(f, avisar) {
    filtro = f; store.set("filtro", f);
    if (f.k >= 0) store.set("ultimaCat", cats[f.k].key);
    montarChips(); fechar(); redesenhar();
    if (avisar) {
      const n = locais.filter((l) => visivel(l, 99)).length;
      const nome = f.k >= 0 ? cats[f.k].nome : f.g >= 0 ? grupos[f.g] : null;
      if (nome) toast(fmt(n) + (esconder ? " ainda por encontrar · " : " no mapa · ") + nome);
    }
  }
  chips.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    if (b.dataset.act === "cats") return abrirCats();
    if (b.dataset.act === "limpar") return aplicarFiltro({ g: -1, k: -1 }, false);
    const g = +b.dataset.g;
    aplicarFiltro({ g, k: -1 }, g >= 0);
    if (g >= 0 && map.getZoom() > 2) map.flyToBounds(ILHA, { paddingTopLeft: [8, 120], duration: 0.6 });
  });

  const catSheet = $("#catSheet");
  const hideFound = $("#hideFound");
  hideFound.checked = esconder;
  hideFound.addEventListener("change", () => { esconder = hideFound.checked; store.set("esconder", esconder); redesenhar(); pintarCats(); });
  function progressoCat(c) { let n = 0; for (const l of locais) if (l.k === c.i && feito(l)) n++; return n; }
  function pintarCats() {
    let h = "";
    grupos.forEach((g, gi) => {
      const lista = cats.filter((c) => c.g === gi && c.total).sort((a, b) => b.total - a.total);
      if (!lista.length) return;
      h += '<h3 class="cat-group">' + esc(g) + '</h3><ul class="cat-list">';
      for (const c of lista) {
        const n = progressoCat(c);
        const info = c.conta ? fmt(n) + " de " + fmt(c.total) : fmt(c.total);
        h += '<li><button class="cat-row' + (filtro.k === c.i ? " is-sel" : "") + '" data-k="' + c.i + '"><i style="--c:' + c.cor + '"></i><span>' + esc(c.nome) +
          "</span><small" + (c.conta && n === c.total ? ' class="ok"' : "") + ">" + info + "</small></button></li>";
      }
      h += "</ul>";
    });
    $("#catList").innerHTML = h;
  }
  function abrirCats() {
    fechar(); fecharBusca(); pintarCats();
    catSheet.classList.add("is-open"); catSheet.setAttribute("aria-hidden", "false");
    catSheet.scrollTop = 0;
  }
  function fecharCats() { catSheet.classList.remove("is-open"); catSheet.setAttribute("aria-hidden", "true"); }
  $("#catClose").addEventListener("click", fecharCats);
  $("#catList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    fecharCats();
    escolherCategoria(+b.dataset.k);
  });
  function escolherCategoria(k) {
    aplicarFiltro({ g: -1, k }, true);
    const pts = locais.filter((l) => l.k === k).map((l) => l.ll);
    if (pts.length) map.flyToBounds(L.latLngBounds(pts), { paddingTopLeft: [24, 140], paddingBottomRight: [24, 40], maxZoom: 5, duration: 0.7 });
  }

  // ---------- busca grande: categorias e locais ----------
  const q = $("#q"), res = $("#results"), qClear = $("#qClear");
  function buscar() {
    const termo = norm(q.value.trim());
    qClear.hidden = !q.value;
    if (termo.length < 2 || !D) { res.hidden = true; return; }
    const partes = termo.split(/\s+/);
    const cs = cats.filter((c) => c.total && partes.every((p) => norm(c.nome).includes(p))).slice(0, 3);
    const achados = [];
    for (const l of locais) {
      let s;
      if (partes.every((p) => l.busca.includes(p))) {
        const n = norm(l.nome);
        s = n.startsWith(termo) ? 0 : n.includes(termo) ? 1 : 2;
      } else if (partes.every((p) => l.buscaDesc.includes(p) || l.busca.includes(p))) s = 3;
      else continue;
      achados.push([s + (feito(l) ? 0.5 : 0), l]);
    }
    achados.sort((a, b) => a[0] - b[0] || a[1].nome.localeCompare(b[1].nome));
    let h = cs.map((c) => '<li><button data-k="' + c.i + '"><i class="sq" style="--c:' + c.cor + '"></i><span><b>' + esc(c.nome) +
      "</b><small>Categoria · " + fmt(c.total) + " no mapa</small></span></button></li>").join("");
    h += achados.slice(0, 8).map(([, l]) => '<li><button data-id="' + esc(l.id) + '"><i style="--c:' + l.c.cor + '"></i><span><b>' + esc(l.nome) +
      "</b><small>" + esc(subtitulo(l)) + (feito(l) ? " · encontrado" : "") + "</small></span></button></li>").join("");
    res.innerHTML = h || '<li class="empty">Nada encontrado para “' + esc(q.value.trim()) + "”.</li>";
    res.hidden = false;
  }
  function fecharBusca() { res.hidden = true; }
  // nomes genéricos ("Cofre") ganham o lugar ou o começo da dica
  function subtitulo(l) {
    const extra = l.area || (l.desc ? primeiraFrase(l.desc) : "");
    const base = norm(l.nome) === norm(l.tipo) ? extra : l.tipo + (l.area ? " · " + l.area : "");
    return base.length > 70 ? base.slice(0, 68).trimEnd() + "…" : base;
  }
  q.addEventListener("input", buscar);
  q.addEventListener("focus", () => { fecharCats(); if (q.value.trim().length >= 2) buscar(); });
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const b = res.querySelector("button"); if (b) b.click(); }
    if (e.key === "Escape") { fecharBusca(); q.blur(); }
  });
  qClear.addEventListener("click", () => { q.value = ""; buscar(); q.focus(); });
  res.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    fecharBusca(); q.blur();
    if (b.dataset.k) { q.value = ""; qClear.hidden = true; return escolherCategoria(+b.dataset.k); }
    abrir(porId.get(b.dataset.id), true);
  });

  // ---------- ficha ----------
  const sheet = $("#sheet");
  const sImg = $("#sImg"), sPhoto = $("#sPhoto");
  sImg.addEventListener("load", () => { sPhoto.hidden = false; });
  sImg.addEventListener("error", () => { sPhoto.hidden = true; });
  function abrir(l, voar) {
    if (!l) return;
    atual = l;
    irPara("mapa"); fecharCats();
    sPhoto.hidden = true; sImg.removeAttribute("src");
    if (l.foto) { sImg.alt = "Foto: " + l.nome; sImg.src = D.fotos + l.foto; }
    $("#sKicker").innerHTML = '<i style="--c:' + l.c.cor + '"></i>' + esc(l.tipo + (l.area ? " · " + l.area : ""));
    $("#sTitle").textContent = l.nome;
    const frase = l.desc ? primeiraFrase(l.desc) : "";
    $("#sLine").textContent = frase;
    $("#sLine").hidden = !frase;
    const resto = l.desc && l.desc.length > frase.length + 2 ? l.desc : "";
    $("#sMore").innerHTML = (resto ? '<p class="desc">' + esc(resto) + "</p>" : "") +
      '<p class="src">' + esc(l.c.nome) + " · fonte: Open GTA 6 Map (CC BY 4.0)</p>";
    $("#sMoreBox").open = false;
    pintarFicha();
    sheet.classList.add("is-open"); sheet.setAttribute("aria-hidden", "false");
    if (selMarker) selMarker.remove();
    selMarker = L.marker(l.ll, { interactive: false, keyboard: false, icon: L.divIcon({ className: "sel-pin", html: "<i></i>", iconSize: null }) }).addTo(map);
    // o pino fica visível acima da ficha
    requestAnimationFrame(() => {
      const z = voar ? Math.max(map.getZoom(), 5) : map.getZoom();
      const alt = window.innerWidth >= 900 ? 0 : sheet.offsetHeight || 300;
      const destino = map.unproject(map.project(l.ll, z).add([0, alt / 2 - 40]), z);
      if (voar) map.flyTo(destino, z, { duration: 0.8 }); else map.panTo(destino, { animate: true });
    });
    history.replaceState(null, "", "#l=" + encodeURIComponent(l.id));
  }
  function pintarFicha() {
    if (!atual) return;
    const f = feito(atual);
    const b = $("#sDone");
    b.classList.toggle("is-done", f);
    const verbo = atual.c.conta ? "encontrado" : "visitado";
    b.innerHTML = f ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>' + verbo[0].toUpperCase() + verbo.slice(1)
                    : "Marcar como " + verbo;
    const fav = favoritos.has(atual.id);
    const fb = $("#sFav");
    fb.setAttribute("aria-pressed", fav);
    fb.textContent = fav ? "Remover dos favoritos" : "Favoritar";
  }
  function fechar() {
    if (!sheet.classList.contains("is-open")) return;
    sheet.classList.remove("is-open"); sheet.setAttribute("aria-hidden", "true");
    if (selMarker) { selMarker.remove(); selMarker = null; }
    atual = null;
    history.replaceState(null, "", location.pathname + location.search);
  }
  $("#sClose").addEventListener("click", fechar);
  $("#sDone").addEventListener("click", () => {
    if (!atual) return;
    if (feito(atual)) encontrados.delete(atual.id);
    else {
      encontrados.add(atual.id); store.set("ultimaCat", atual.c.key); store.set("ultimoId", atual.id);
      if (navigator.vibrate) navigator.vibrate(12);
      if (atual.c.conta) {
        const n = progressoCat(atual.c);
        toast(atual.c.nome + ": " + fmt(n) + " de " + fmt(atual.c.total));
      }
    }
    salvar(); pintarFicha(); redesenhar();
  });
  $("#sFav").addEventListener("click", () => {
    if (!atual) return;
    if (favoritos.has(atual.id)) favoritos.delete(atual.id); else { favoritos.add(atual.id); toast("Salvo nos favoritos"); }
    salvar(); pintarFicha();
  });
  // próximo: o mais perto, da mesma categoria, ainda não encontrado
  function proximo(de) {
    let best = null, bd = Infinity;
    for (const l of locais) {
      if (l.k !== de.k || l === de || feito(l)) continue;
      const d = (l.x - de.x) ** 2 + (l.y - de.y) ** 2;
      if (d < bd) { bd = d; best = l; }
    }
    return best;
  }
  $("#sNext").addEventListener("click", () => {
    if (!atual) return;
    const p = proximo(atual);
    if (p) abrir(p, true); else toast("Nada mais por encontrar em " + atual.c.nome);
  });
  let y0 = null;
  [sheet, catSheet].forEach((el) => {
    el.addEventListener("touchstart", (e) => { y0 = el.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    el.addEventListener("touchend", (e) => {
      if (y0 !== null && e.changedTouches[0].clientY - y0 > 70) { el === sheet ? fechar() : fecharCats(); }
      y0 = null;
    }, { passive: true });
  });
  function abrirDoHash() {
    const m = location.hash.match(/^#l=(.+)$/);
    if (m) abrir(porId.get(decodeURIComponent(m[1])), true);
  }
  window.addEventListener("hashchange", abrirDoHash);

  // ---------- telas ----------
  const tabs = document.querySelectorAll(".tab");
  function irPara(v) {
    tabs.forEach((t) => {
      const on = t.dataset.view === v;
      t.classList.toggle("is-on", on);
      if (on) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
    });
    $("#view-progresso").hidden = v !== "progresso";
    $("#view-mais").hidden = v !== "mais";
    $("#top").hidden = v !== "mapa";
    if (v !== "mapa") { fechar(); fecharCats(); }
    if (v === "progresso") pintarProgresso();
    if (v === "mapa") setTimeout(() => map.invalidateSize(), 0);
  }
  tabs.forEach((t) => t.addEventListener("click", () => irPara(t.dataset.view)));

  // ---------- progresso: um anel, uma frase, continuar de onde parou ----------
  function pintarProgresso() {
    if (!D) return;
    const conta = locais.filter((l) => l.c.conta);
    const total = conta.length, n = conta.filter(feito).length;
    const pct = (n / total) * 100;
    $("#pctNum").textContent = n && pct < 1 ? "<1" : Math.round(pct);
    $("#ringFg").style.strokeDashoffset = 326.7 * (1 - n / total);
    $("#progLead").innerHTML = n
      ? "Você já encontrou <b>" + fmt(n) + "</b> de " + fmt(total) + " itens."
      : "Escolha uma categoria e comece a marcar o que encontrar.";
    const porCat = cats.filter((c) => c.conta && c.total).map((c) => ({ c, n: progressoCat(c) }));
    const ult = cats.find((c) => c.key === store.get("ultimaCat", ""));
    const foco = (ult && ult.conta && progressoCat(ult) < ult.total) ? ult
      : (porCat.filter((p) => p.n > 0 && p.n < p.c.total).sort((a, b) => b.n / b.c.total - a.n / a.c.total)[0] || {}).c;
    let h = "";
    if (foco) {
      const fn = progressoCat(foco);
      h = '<p>Continue de onde parou</p><h3>' + esc(foco.nome) + "</h3><small>" + fmt(fn) + " de " + fmt(foco.total) +
        ' encontrados</small><button class="btn-main" data-k="' + foco.i + '">Continuar</button>';
    } else {
      const sug = ["meteorite", "package", "flamingo"].map((k) => cats.find((c) => c.key === k)).filter(Boolean);
      h = '<p>Por onde começar</p><div class="sug">' + sug.map((c) =>
        '<button class="sug-row" data-k="' + c.i + '"><i style="--c:' + c.cor + '"></i><span>' + esc(c.nome) + "</span><small>" + fmt(c.total) + "</small></button>").join("") + "</div>";
    }
    $("#nextBox").innerHTML = h;
    const iniciadas = porCat.filter((p) => p.n > 0 && p.c !== foco).sort((a, b) => b.n / b.c.total - a.n / a.c.total);
    $("#catProgTitle").hidden = !iniciadas.length;
    $("#catProg").innerHTML = iniciadas.map((p) =>
      '<li><button class="fav" data-k="' + p.c.i + '"><span>' + esc(p.c.nome) + "</span><small>" + fmt(p.n) + " de " + fmt(p.c.total) +
      (p.n === p.c.total ? " · completo" : "") + "</small></button></li>").join("");
    const favs = [...favoritos].map((id) => porId.get(id)).filter(Boolean);
    $("#favTitle").hidden = !favs.length;
    $("#favList").innerHTML = favs.map((l) =>
      '<li><button class="fav" data-id="' + esc(l.id) + '"><span>' + esc(l.nome) + "</span><small>" + esc(l.tipo) + "</small></button></li>").join("");
  }
  $("#view-progresso").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k],[data-id]"); if (!b) return;
    if (b.dataset.id) return abrir(porId.get(b.dataset.id), true);
    const k = +b.dataset.k;
    irPara("mapa");
    aplicarFiltro({ g: -1, k }, false);
    // vai até o próximo por encontrar, perto do último encontrado
    const ultimo = porId.get(store.get("ultimoId", ""));
    const ref = ultimo && ultimo.k === k ? ultimo : locais.find((l) => l.k === k);
    const alvo = ref && (feito(ref) ? proximo(ref) : ref);
    if (alvo) abrir(alvo, true);
  });

  // ---------- mais: instalar, cópia do progresso ----------
  let promptInstalar = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); promptInstalar = e; });
  const ehIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const instalado = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (instalado) $("#installHint").textContent = "Já está instalado neste aparelho";
  $("#btnInstall").addEventListener("click", async () => {
    if (instalado) return toast("O Vice Hub já está na sua tela inicial");
    if (promptInstalar) { promptInstalar.prompt(); await promptInstalar.userChoice; promptInstalar = null; return; }
    toast(ehIOS ? "No Safari: toque em Compartilhar e depois em “Adicionar à Tela de Início”"
                : "No menu do navegador, toque em “Instalar app” ou “Adicionar à tela inicial”");
  });
  $("#btnBackup").addEventListener("click", () => {
    const dados = { app: "vicehub", versao: VERSAO, data: new Date().toISOString(),
      encontrados: [...encontrados], favoritos: [...favoritos] };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: "application/json" }));
    a.download = "vicehub-progresso-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    toast("Cópia salva com " + fmt(encontrados.size) + " itens");
  });
  $("#btnRestore").addEventListener("click", () => $("#fileRestore").click());
  $("#fileRestore").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.app !== "vicehub" || !Array.isArray(d.encontrados)) throw 0;
      d.encontrados.forEach((id) => encontrados.add(id));
      (d.favoritos || []).forEach((id) => favoritos.add(id));
      salvar(); redesenhar();
      toast("Progresso restaurado: " + fmt(encontrados.size) + " itens");
    } catch { toast("Esse arquivo não é uma cópia do Vice Hub"); }
    e.target.value = "";
  });

  // ---------- PWA ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
