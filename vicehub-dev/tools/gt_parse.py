#!/usr/bin/env python3
"""Lê o vehicles.json do GTA Town + as páginas em cache e gera uma base por veículo.

Uso: python3 tools/gt_parse.py DL_DIR SAIDA.json
  DL_DIR tem gtatown_vehicles.json, gt_affine_px.json e pages/<slug>.html
Coordenadas dos pontos saem já em pixels z0 do nosso mapa (1024 px).
"""
import json, re, html, sys, os

dl, out = sys.argv[1], sys.argv[2]
V = json.load(open(os.path.join(dl, "gtatown_vehicles.json")))["entries"]
M = json.load(open(os.path.join(dl, "gt_affine_px.json")))  # [[a,b],[c,d],[e,f]]


def px(x, y):
    return (round(x * M[0][0] + y * M[1][0] + M[2][0], 2),
            round(x * M[0][1] + y * M[1][1] + M[2][1], 2))


def texto(h):
    h = re.sub(r"<script.*?</script>|<style.*?</style>", "", h, flags=re.S)
    t = html.unescape(re.sub(r"<[^>]+>", "\n", h))
    return [l.strip() for l in t.split("\n") if l.strip()]


def secao(linhas, ini, fim):
    try:
        i = linhas.index(ini)
    except ValueError:
        return []
    r = []
    for l in linhas[i + 1:]:
        if l in fim:
            break
        r.append(l)
    return r


def spec(linhas, chave):
    s = secao(linhas, "Specifications", {"Stats"})
    for i, l in enumerate(s[:-1]):
        if l == chave:
            return s[i + 1]
    return None


res = []
for e in V:
    r = dict(e)
    f = os.path.join(dl, "pages", e["slug"] + ".html")
    r["pagina_ok"] = os.path.exists(f) and os.path.getsize(f) > 1000
    if r["pagina_ok"]:
        h = open(f, encoding="utf-8", errors="replace").read()
        m = re.search(r'src="(/img/pc/vehicles/[^"]+?)-294\.webp"[^>]*fetchpriority', h)
        r["imagem"] = ("https://gtatown.com" + m.group(1) + "-588.webp") if m else None
        pins = []
        m = re.search(r'"embed":\{.*?"pins":(\[.*?\])\}', h, flags=re.S)
        if m:
            try:
                for p in json.loads(m.group(1)):
                    if p.get("t") in ("car-spawns", None) or True:
                        x, y = px(p["x"], p["y"])
                        nome = p.get("name", "")
                        pins.append({"x": x, "y": y, "tipo": p.get("t"),
                                     "lugar": nome.split(": ", 1)[1] if ": " in nome else nome})
            except Exception:
                pass
        r["pontos"] = pins
        L = texto(h)
        r["registro"] = spec(L, "Registration")
        r["intro"] = next((l for l in L if l.startswith("The ") and " is a" in l), None)
        r["como_obter"] = secao(L, "How to get it", {"Where it can be parked", "Map layers", "Where to find it", "Questions"})[:12]
        r["onde_texto"] = None
        m = re.search(r'location in GTA 6: ([^"]+?)">', h)
        if m:
            r["onde_texto"] = html.unescape(m.group(1))
        r["ranking"] = next((l for l in L if l.startswith("Ranks ")), None)
    res.append(r)

json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)
print(len(res), "veículos;", sum(r.get("pagina_ok", False) for r in res), "com página;",
      sum(bool(r.get("pontos")) for r in res), "com pontos;", sum(bool(r.get("imagem")) for r in res), "com imagem")
