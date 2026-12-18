#!/bin/bash
# Baixa (com cache) as páginas de veículo do GTA Town, devagar.
cd /tmp/claude-0/s/080689114463/scratchpad/dl
python3 -c "import json;[print(e['slug']) for e in json.load(open('gtatown_vehicles.json'))['entries']]" | while read s; do
  f=pages/$s.html; [ -s $f ] && continue
  curl -sS -m 30 -A 'ViceHub-personal/0.3' -o $f "https://gtatown.com/garage/vehicles/$s" || rm -f $f
  sleep 0.4
done
ls pages | wc -l
