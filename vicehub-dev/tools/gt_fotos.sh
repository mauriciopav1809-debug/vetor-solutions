#!/bin/bash
# Baixa as fotos dos veículos do GTA Town (com cache), devagar.
B=${1:-/tmp/claude-0/s/080689114463/scratchpad/veic/base.json}
D=${2:-/home/user/vicehub/public/veiculos/fotos}
python3 -c "import json,sys;[print(b['slug'],b['imagem']) for b in json.load(open(sys.argv[1])) if b.get('imagem')]" "$B" | while read s u; do
  f=$D/$s.webp; [ -s $f ] && continue
  curl -sS -m 30 -A 'ViceHub-personal/0.3' -o $f "$u" || rm -f $f
  sleep 0.3
done
ls $D | wc -l; du -sh $D
