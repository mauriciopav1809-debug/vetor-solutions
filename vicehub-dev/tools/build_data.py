#!/usr/bin/env python3
"""Gera os dados do Vice Hub a partir de dois clones:

  gtadb.org      (rolux/gtadb.org)        -> tiles do mapa (zoom 0 a 6) e rótulos de bairro
  Open GTA 6 Map (fbritoferreira/gta6)    -> os locais do jogo, categorias e tradução pt-BR

Licenças: ambos CC BY 4.0. Ver public/CREDITOS.txt.
Uso pessoal: o Vice Hub não é vendido nem divulgado.

  python3 tools/build_data.py --gtadb /caminho/gtadb.org --ogm /caminho/gta6 [--sem-tiles]
"""
import argparse, collections, json, os, re, shutil

ap = argparse.ArgumentParser()
ap.add_argument("--gtadb", default="/home/user/rolux/gtadb.org")
ap.add_argument("--ogm", required=True)
ap.add_argument("--sem-tiles", action="store_true")
ap.add_argument("--max-z", type=int, default=6)
ap.add_argument("--extra", help="novos.json com itens a mais (ex.: GTAVIMap), já em pixels z0")
a = ap.parse_args()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public")
os.makedirs(os.path.join(OUT, "data"), exist_ok=True)


def carregar(*p):
    with open(os.path.join(*p), encoding="utf-8") as f:
        return json.load(f)


def salvar(nome, obj):
    with open(os.path.join(OUT, "data", nome), "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    print(nome, os.path.getsize(os.path.join(OUT, "data", nome)) // 1024, "KB")


# ---------- rótulos de região e bairro (posições dos landmarks do gtadb) ----------
lm = carregar(a.gtadb, "map/data/6/landmarks.json")
bairros, cidades = collections.defaultdict(list), collections.defaultdict(list)
for v in lm.values():
    nome, pos = v[0], v[1]
    if not pos or not nome:
        continue
    partes = [p.strip() for p in nome.split(",")]
    px, py = (pos[0] + 16384) / 32, (16384 - pos[1]) / 32  # mesmo sistema do mapa
    if len(partes) >= 3:
        bairros[(partes[-2], partes[-1])].append((px, py))
    if len(partes) >= 2:
        cidades[partes[-1]].append((px, py))


def centro(pts):
    xs = sorted(p[0] for p in pts); ys = sorted(p[1] for p in pts)
    return round(xs[len(xs) // 2], 2), round(ys[len(ys) // 2], 2)


rotulos = [[n, *centro(p), 1, len(p)] for n, p in cidades.items() if len(p) >= 15 and n != "Leonida"]
rotulos += [[b, *centro(p), 2, len(p)] for (b, c), p in bairros.items() if len(p) >= 6 and b not in cidades]
rotulos.sort(key=lambda r: -r[4])

# ---------- locais do jogo (Open GTA 6 Map) ----------
D = os.path.join(a.ogm, "public/data")
cats = carregar(D, "categories.json")
pt = carregar(D, "l10n-pt-BR.json")
locs = carregar(D, "locations.json")

GRUPOS = ["Collectibles", "Activities", "Crime", "Places", "Other"]
grupos = [[g, pt["groups"].get(g, g)] for g in GRUPOS]
kinds = [k for k in cats["kinds"]]
kidx = {k["key"]: i for i, k in enumerate(kinds)}
categorias = [[k["key"], pt["kinds"].get(k["key"], k["name"]), k["colour"], GRUPOS.index(k["group"]),
               1 if k.get("pinnable") else 0] for k in kinds]

tipos, tidx = [], {}
locais = []
contagem = collections.Counter()
for x in locs:
    t = pt["types"].get(x["type"], x["type"])
    if t not in tidx:
        tidx[t] = len(tipos); tipos.append(t)
    item = pt["items"].get(x["id"], {})
    desc = (item.get("d") or x.get("description") or "").strip()
    desc = re.sub(r"\s+", " ", desc)
    shot = x.get("screenshot") or ""
    shot = shot.replace("screenshots/", "", 1)
    area = x.get("area") or ""
    locais.append([x["id"], kidx[x["kind"]], tidx[t], round(x["x"], 2), round(x["y"], 2),
                   pt["names"].get(x["name"], x["name"]), desc, shot, area])
    contagem[x["kind"]] += 1

# ---------- itens a mais (GTAVIMap, arquivos do jogo), sem repetir os que já temos ----------
PULAR = {"Bomba de combustível", "Ponto de ônibus", "Spawn de ônibus"}  # perto demais de itens nossos ou sem utilidade
if a.extra:
    ex = carregar(a.extra)
    for c in ex["categorias"]:
        if c[0] not in kidx:
            kidx[c[0]] = len(categorias)
            categorias.append([c[0], "Veículos raros", c[2], GRUPOS.index(c[3]), c[4]])
    n0 = len(locais)
    for l in ex["locais"]:
        if l[2] in PULAR or l[1] not in kidx:
            continue
        t = l[2]
        if t not in tidx:
            tidx[t] = len(tipos); tipos.append(t)
        locais.append([l[0], kidx[l[1]], tidx[t], round(l[3], 2), round(l[4], 2), l[5], l[6] or "", "", l[7] or ""])
        contagem[l[1]] += 1
    print(len(locais) - n0, "itens a mais de", a.extra)

salvar("locais.json", {
    "fonte": "Open GTA 6 Map (fbritoferreira), CC BY 4.0 — https://github.com/fbritoferreira/gta6; itens gv-: GTAVIMap (jeanropke)",
    "fotos": "https://gta6.fbritoferreira.com/screenshots/",
    "campos": ["id", "categoria", "tipo", "x", "y", "nome", "descricao", "foto", "area"],
    "grupos": grupos, "categorias": categorias, "tipos": tipos, "locais": locais,
})
salvar("rotulos.json", rotulos)
print(len(locais), "locais em", len(contagem), "categorias;", len(rotulos), "rótulos")

# ---------- tiles (só copia o que falta) ----------
if not a.sem_tiles:
    src = os.path.join(a.gtadb, "maps/tiles/6/day")
    n = 0
    for z in range(a.max_z + 1):
        d = os.path.join(OUT, "tiles", str(z)); os.makedirs(d, exist_ok=True)
        for fn in os.listdir(os.path.join(src, str(z))):
            dst = os.path.join(d, fn)
            if not os.path.exists(dst):
                shutil.copy2(os.path.join(src, str(z), fn), dst); n += 1
    print(n, "tiles novos copiados")
