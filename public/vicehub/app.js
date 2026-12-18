/* Vice Hub v0.1 */
(function () {
  "use strict";

  const VERSAO = "v0.1";
  const SITE = "https://vetorsolutions.dev.br/vicehub/";

  const CATS = {
    comida:     { nome: "Comida",     um: "Comida e bebida", cor: "#FF7A59" },
    lojas:      { nome: "Lojas",      um: "Loja",            cor: "#FFC53D" },
    hoteis:     { nome: "Hotéis",     um: "Hotel",           cor: "#C38BFF" },
    transporte: { nome: "Transporte", um: "Transporte",      cor: "#5EB0FF" },
    lazer:      { nome: "Lazer",      um: "Lazer",           cor: "#FF5FA8" },
    natureza:   { nome: "Natureza",   um: "Natureza",        cor: "#4ADE80" },
    servicos:   { nome: "Serviços",   um: "Serviço público", cor: "#E2E8F0" },
    "":         { nome: "Outros",     um: "Lugar",           cor: "#A8B3C4" },
  };

  // ---------- armazenamento local ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("vh:" + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("vh:" + k, JSON.stringify(v)); } catch {} },
  };
  const visitados = new Set(store.get("visitados", []));
  const favoritos = new Set(store.get("favoritos", []));
  const salvar = () => { store.set("visitados", [...visitados]); store.set("favoritos", [...favoritos]); };

  // ---------- utilidades ----------
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const fmt = (n) => n.toLocaleString("pt-BR");
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 2200);
  }
  document.querySelectorAll("#ver, #verFoot").forEach((el) => (el.textContent = VERSAO));

  // ---------- coordenadas: jogo (gtadb) -> mapa ----------
  // gtadb: mapa de 32768 unidades, zero no centro; zoom 0 = 1024 px.
  const toLL = (x, y) => L.latLng(-(16384 - y) / 32, (x + 16384) / 32);

  const map = L.map("map", {
    crs: L.CRS.Simple,
    minZoom: -1, maxZoom: 7, zoomSnap: 0.25, zoomDelta: 1, wheelPxPerZoomLevel: 90,
    maxBounds: L.latLngBounds([-1024, 0], [0, 768]).pad(0.15), maxBoundsViscosity: 0.8,
    attributionControl: false, zoomControl: true, preferCanvas: true,
    tapTolerance: 20,
  });
  map.zoomControl.setPosition("bottomright");

  L.tileLayer("tiles/{z}/{z},{y},{x}.jpg", {
    minZoom: -1, maxZoom: 7, minNativeZoom: 0, maxNativeZoom: 5,
    tileSize: 256, noWrap: true, keepBuffer: 4,
    bounds: L.latLngBounds([-1024, 0], [0, 768]),
  }).addTo(map);

  const ILHA = L.latLngBounds(toLL(-9900, -8400), toLL(3300, 9150));
  map.fitBounds(ILHA, { paddingTopLeft: [8, 120], paddingBottomRight: [8, 24] });

  // ---------- estado ----------
  let lugares = [], porId = new Map(), rotulos = [];
  let filtro = "";
  let atual = null;
  const renderer = L.canvas({ padding: 0.3, tolerance: 14 });
  const camada = L.layerGroup().addTo(map);
  const camRotulos = L.layerGroup().addTo(map);
  let selMarker = null;

  // ---------- dados ----------
  fetch("data/lugares.json")
    .then((r) => r.json())
    .then((d) => {
      lugares = d.lugares.map((a) => ({
        id: a[0], nome: a[1], regiao: a[2], x: a[3], y: a[4], cat: a[5], inspirado: a[6], naoConf: !!a[7],
        ll: toLL(a[3], a[4]), busca: norm(a[1] + " " + a[2] + " " + a[6]),
      }));
      lugares.forEach((l) => porId.set(l.id, l));
      rotulos = d.rotulos.map((r) => ({ nome: r[0], ll: toLL(r[1], r[2]), nivel: r[3], peso: r[4] })).sort((a, b) => b.peso - a.peso);
      montarChips();
      desenhar();
      abrirDoHash();
    })
    .catch(() => toast("Não consegui carregar os lugares. Tente de novo."));

  // ---------- pinos: discretos, só no zoom certo ----------
  function visivel(l, z) {
    if (filtro) return l.cat === filtro;
    if (l.cat) return z >= 2.5;
    return z >= 4.5;
  }
  function desenhar() {
    camada.clearLayers();
    const z = map.getZoom();
    const vb = map.getBounds().pad(0.2);
    const raio = z >= 5 ? 8 : z >= 3.5 ? 6.5 : 5;
    for (const l of lugares) {
      if (!visivel(l, z) || !vb.contains(l.ll)) continue;
      const feito = visitados.has(l.id);
      const m = L.circleMarker(l.ll, {
        renderer, radius: raio, weight: 2, color: "#fff", opacity: feito ? 0.55 : 0.95,
        fillColor: CATS[l.cat].cor, fillOpacity: feito ? 0.35 : 1,
      });
      m.on("click", (e) => { L.DomEvent.stop(e); abrir(l, false); });
      camada.addLayer(m);
    }
    camRotulos.clearLayers();
    // rótulos: poucos e legíveis, nunca sobrepostos; os mais importantes primeiro
    const nivel = z < 2.5 ? 1 : 2;
    if (z < 5.5) {
      const ocupados = [];
      const largura = nivel === 1 ? 9.2 : 7;
      for (const r of rotulos) {
        if (r.nivel !== nivel || !vb.contains(r.ll)) continue;
        const pt = map.latLngToContainerPoint(r.ll);
        const w = r.nome.length * largura + 16, h = nivel === 1 ? 26 : 22;
        const box = [pt.x - w / 2, pt.y - h / 2, pt.x + w / 2, pt.y + h / 2];
        const tam = map.getSize();
        if (box[0] < 4 || box[2] > tam.x - 4) continue;
        if (ocupados.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) continue;
        ocupados.push(box);
        L.marker(r.ll, {
          interactive: false, keyboard: false,
          icon: L.divIcon({ className: "lbl l" + r.nivel, html: "<span>" + esc(r.nome) + "</span>", iconSize: null }),
        }).addTo(camRotulos);
      }
    }
  }
  let rafD;
  map.on("moveend zoomend", () => { cancelAnimationFrame(rafD); rafD = requestAnimationFrame(desenhar); });
  map.on("click", () => { fecharBusca(); fechar(); });

  // ---------- filtro: chips, uma categoria por vez ----------
  function montarChips() {
    const box = $("#chips");
    const ordem = ["", "comida", "lojas", "hoteis", "transporte", "lazer", "natureza", "servicos"];
    box.innerHTML = ordem.map((c) => {
      const label = c ? CATS[c].nome : "Tudo";
      const dot = c ? '<i style="--c:' + CATS[c].cor + '"></i>' : "";
      return '<button class="chip" role="radio" data-cat="' + c + '" aria-checked="' + (c === filtro) + '">' + dot + label + "</button>";
    }).join("");
    box.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      filtro = b.dataset.cat;
      box.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-checked", c === b));
      fechar();
      if (filtro) {
        const n = lugares.filter((l) => l.cat === filtro).length;
        toast(fmt(n) + " lugares de " + CATS[filtro].nome.toLowerCase());
        if (map.getZoom() > 2) map.flyToBounds(ILHA, { padding: [8, 8], duration: 0.6 });
      }
      desenhar();
    });
  }

  // ---------- busca grande ----------
  const q = $("#q"), res = $("#results"), qClear = $("#qClear");
  function buscar() {
    const termo = norm(q.value.trim());
    qClear.hidden = !q.value;
    if (termo.length < 2) { res.hidden = true; return; }
    const partes = termo.split(/\s+/);
    const achados = [];
    for (const l of lugares) {
      if (!partes.every((p) => l.busca.includes(p))) continue;
      const n = norm(l.nome);
      const score = (n.startsWith(termo) ? 0 : n.includes(termo) ? 1 : 2) + (l.cat ? 0 : 0.5);
      achados.push([score, l]);
    }
    achados.sort((a, b) => a[0] - b[0] || a[1].nome.localeCompare(b[1].nome));
    const top = achados.slice(0, 8);
    res.innerHTML = top.length
      ? top.map(([, l]) =>
          '<li><button data-id="' + l.id + '"><i style="--c:' + CATS[l.cat].cor + '"></i><span><b>' +
          esc(l.nome) + "</b><small>" + esc(l.regiao || CATS[l.cat].um) + "</small></span></button></li>").join("")
      : '<li class="empty">Nada encontrado para “' + esc(q.value.trim()) + "”.</li>";
    res.hidden = false;
  }
  function fecharBusca() { res.hidden = true; }
  q.addEventListener("input", buscar);
  q.addEventListener("focus", () => { if (q.value.trim().length >= 2) buscar(); });
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const b = res.querySelector("button"); if (b) b.click(); }
    if (e.key === "Escape") { fecharBusca(); q.blur(); }
  });
  qClear.addEventListener("click", () => { q.value = ""; buscar(); q.focus(); });
  res.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-id]"); if (!b) return;
    const l = porId.get(b.dataset.id);
    fecharBusca(); q.blur();
    abrir(l, true);
  });

  // ---------- ficha ----------
  const sheet = $("#sheet");
  function abrir(l, voar) {
    atual = l;
    irPara("mapa");
    $("#sKicker").innerHTML = '<i style="--c:' + CATS[l.cat].cor + '"></i>' + esc(CATS[l.cat].um);
    $("#sTitle").textContent = l.nome;
    $("#sLine").textContent = l.regiao || "Leonida";
    const more = [];
    if (l.inspirado) more.push("<dt>Inspirado em</dt><dd>" + esc(l.inspirado) + " (vida real)</dd>");
    more.push("<dt>Região</dt><dd>" + esc(l.regiao || "Leonida") + "</dd>");
    if (l.naoConf) more.push("<dt>Situação</dt><dd>Posição ainda não confirmada pela comunidade</dd>");
    $("#sMore").innerHTML = "<dl>" + more.join("") + '</dl><p class="src">Dados: gtadb.org (CC BY 4.0)</p>';
    sheet.querySelector("details").open = false;
    pintarFicha();
    sheet.classList.add("is-open"); sheet.setAttribute("aria-hidden", "false");
    if (selMarker) selMarker.remove();
    selMarker = L.marker(l.ll, { interactive: false, keyboard: false, icon: L.divIcon({ className: "sel-pin", html: "<i></i>", iconSize: null }) }).addTo(map);
    // centraliza o pino acima da ficha
    const z = voar ? Math.max(map.getZoom(), 4.5) : map.getZoom();
    const alturaFicha = window.innerWidth >= 900 ? 0 : sheet.offsetHeight || 260;
    const p = map.project(l.ll, z).add([0, alturaFicha / 2]);
    const destino = map.unproject(p, z);
    if (voar) map.flyTo(destino, z, { duration: 0.8 }); else map.panTo(destino, { animate: true });
    history.replaceState(null, "", "#l=" + l.id);
  }
  function pintarFicha() {
    if (!atual) return;
    const feito = visitados.has(atual.id);
    const b = $("#sDone");
    b.classList.toggle("is-done", feito);
    b.innerHTML = feito
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>Visitado'
      : "Marcar como visitado";
    const f = $("#sFav");
    const fav = favoritos.has(atual.id);
    f.setAttribute("aria-pressed", fav);
    f.setAttribute("aria-label", fav ? "Remover dos favoritos" : "Favoritar");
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
    if (visitados.has(atual.id)) visitados.delete(atual.id);
    else { visitados.add(atual.id); if (navigator.vibrate) navigator.vibrate(12); }
    salvar(); pintarFicha(); desenhar();
  });
  $("#sFav").addEventListener("click", () => {
    if (!atual) return;
    if (favoritos.has(atual.id)) favoritos.delete(atual.id);
    else { favoritos.add(atual.id); toast("Salvo nos favoritos"); }
    salvar(); pintarFicha();
  });
  // arrastar a ficha para baixo fecha
  let y0 = null;
  sheet.addEventListener("touchstart", (e) => { y0 = sheet.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  sheet.addEventListener("touchend", (e) => {
    if (y0 !== null && e.changedTouches[0].clientY - y0 > 70) fechar();
    y0 = null;
  }, { passive: true });

  function abrirDoHash() {
    const m = location.hash.match(/^#l=(L\d+)$/);
    if (m && porId.has(m[1])) abrir(porId.get(m[1]), true);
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
    if (v !== "mapa") fechar();
    if (v === "progresso") pintarProgresso();
    if (v === "mapa") setTimeout(() => map.invalidateSize(), 0);
  }
  tabs.forEach((t) => t.addEventListener("click", () => irPara(t.dataset.view)));

  // ---------- progresso: um anel, uma frase, um próximo passo ----------
  function pintarProgresso() {
    const total = lugares.length || 1;
    const n = [...visitados].filter((id) => porId.has(id)).length;
    const pct = Math.round((n / total) * 100);
    $("#pctNum").textContent = n && pct === 0 ? "<1" : pct;
    $("#ringFg").style.strokeDashoffset = 326.7 * (1 - n / total);
    $("#progLead").innerHTML = n
      ? "Você já visitou <b>" + fmt(n) + "</b> de " + fmt(total) + " lugares."
      : "Comece pelo mapa: toque num lugar e marque como visitado.";
    const prox = sugerir();
    $("#nextBox").innerHTML = prox
      ? '<p>Próximo passo</p><h3>' + esc(prox.nome) + "</h3><small>" + esc(CATS[prox.cat].um + " · " + (prox.regiao || "Leonida")) +
        '</small><button class="btn-main" data-id="' + prox.id + '">Ver no mapa</button>'
      : "";
    const favs = [...favoritos].map((id) => porId.get(id)).filter(Boolean);
    $("#favTitle").hidden = !favs.length;
    $("#favList").innerHTML = favs.map((l) =>
      '<li><button class="fav" data-id="' + l.id + '"><span>' + esc(l.nome) + "</span><small>" + esc(l.regiao || "Leonida") + "</small></button></li>").join("");
  }
  // sugestão: lugar marcante ainda não visitado, perto do último visitado
  function sugerir() {
    const pool = lugares.filter((l) => !visitados.has(l.id) && ["lazer", "hoteis", "natureza"].includes(l.cat));
    if (!pool.length) return null;
    const ult = porId.get([...visitados].pop());
    if (!ult) return pool.find((l) => l.cat === "lazer") || pool[0];
    let best = pool[0], bd = Infinity;
    for (const l of pool) { const d = (l.x - ult.x) ** 2 + (l.y - ult.y) ** 2; if (d < bd) { bd = d; best = l; } }
    return best;
  }
  $("#view-progresso").addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]"); if (!b) return;
    abrir(porId.get(b.dataset.id), true);
  });

  // ---------- mais: instalar e compartilhar ----------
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
  $("#btnShare").addEventListener("click", async () => {
    const dados = { title: "Vice Hub", text: "O mapa de GTA VI no seu bolso:", url: SITE };
    if (navigator.share) { try { await navigator.share(dados); } catch {} return; }
    location.href = "https://wa.me/?text=" + encodeURIComponent(dados.text + " " + SITE);
  });

  // ---------- PWA ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
