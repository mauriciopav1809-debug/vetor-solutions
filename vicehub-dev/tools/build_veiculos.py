#!/usr/bin/env python3
"""Junta as fichas por categoria (feitas pelos agentes) em public/data/veiculos.json.

Uso: python3 tools/build_veiculos.py VEIC_DIR [PUBLIC_DIR]
  VEIC_DIR/out/*.json  -> fichas por categoria (formato do BRIEF.md)
  PUBLIC_DIR/veiculos/fotos/<slug>.webp -> fotos baixadas (tools/gt_fotos.sh)
"""
import json, glob, os, sys

vdir = sys.argv[1]
pub = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "..", "public")

CHIPS = ["Super e esportivos", "Muscle", "Sedãs e cupês", "SUVs e picapes", "Motos", "Barcos e aviões", "Trabalho", "Standout"]
CLASSES = {
    "Supercars": ("Supercarro", 0), "Sports Cars": ("Esportivo", 0), "Muscle Cars": ("Muscle", 1),
    "Sedans": ("Sedã", 2), "Coupes": ("Cupê", 2), "SUVs": ("SUV", 3), "Pickups": ("Picape", 3),
    "Off-Road Vehicles": ("Off-road", 3), "Bikes": ("Moto ou bike", 4), "Watercraft": ("Barco", 5),
    "Aircraft": ("Aeronave", 5), "Military Vehicles": ("Militar", 6), "Vans": ("Van", 6), "Trucks": ("Caminhão", 6),
    "Utility Vehicles": ("Utilitário", 6), "Industrial Vehicles": ("Industrial", 6), "Emergency Vehicles": ("Emergência", 6),
    "Transport Vehicles": ("Transporte", 6), None: ("Outro", 6),
}

itens = []
for f in sorted(glob.glob(os.path.join(vdir, "out", "*.json"))):
    itens += json.load(open(f))

classes, idx = [], {}
def classe(c):
    if c not in idx:
        if c and c.startswith("Standout: "):
            nome, chip = "Standout · " + c[10:], 7
        else:
            nome, chip = CLASSES.get(c, (c or "Outro", 6))
        idx[c] = len(classes)
        classes.append([c, nome, chip])
    return idx[c]

def num(x):
    return round(float(x), 1) if isinstance(x, (int, float)) else None

saida, vistos = [], set()
for v in itens:
    if v["slug"] in vistos:
        continue
    vistos.add(v["slug"])
    st = v.get("stats")
    if st and all(st.get(k) is None for k in ("vel", "acel", "dir", "off", "res")):
        st = None
    p = v.get("planilha")
    if p:
        p = {k: p.get(k) for k in ("vel", "acel", "dir", "off", "res", "tun_vel", "tun_acel", "tun_res", "nota") if p.get(k) not in (None, "")}
    foto_local = os.path.exists(os.path.join(pub, "veiculos", "fotos", v["slug"] + ".webp"))
    r = {
        "s": v["slug"], "n": v["nome"], "m": v.get("marca"), "c": classe(v.get("classe")),
        "st": {k: num(st.get(k)) for k in ("vel", "acel", "dir", "off", "res")} if st else None,
        "p": p or None, "reg": v.get("registro"), "lug": v.get("lugares"), "tr": v.get("tracao"),
        "real": v.get("real") or None, "cj": v.get("conjunto"), "r": v.get("resumo"),
        "como": [{"m": c.get("metodo"), "t": c.get("texto")} for c in (v.get("como") or []) if c.get("texto")],
        "onde": v.get("onde"),
        "pt": [[round(a[0], 1), round(a[1], 1), a[2] if len(a) > 2 else None] for a in (v.get("pontos") or [])],
        "ogm": v.get("ogm") or [], "f": 1 if foto_local else 0, "fo": v.get("foto_ogm"), "u": v.get("url"),
    }
    if v.get("spoiler"):
        r["sp"] = 1
    saida.append({k: x for k, x in r.items() if x not in (None, [], 0) or k in ("c", "s", "n")})

out = {
    "fonte": "GTA Town (gtatown.com, Data: GTA Town) + Open GTA 6 Map (CC BY 4.0) + planilha pessoal",
    "chips": CHIPS, "classes": classes, "v": saida,
}
dest = os.path.join(pub, "data", "veiculos.json")
json.dump(out, open(dest, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(saida), "veículos ->", dest, os.path.getsize(dest) // 1024, "KB;",
      sum(1 for x in saida if x.get("st")), "com stats;", sum(1 for x in saida if x.get("f") or x.get("fo")), "com foto;",
      sum(1 for x in saida if x.get("pt") or x.get("ogm")), "com local;", sum(1 for x in saida if x.get("p")), "da planilha")
