# Vice Hub (reconstrução) — pasta de desenvolvimento

PWA estático e pessoal de GTA VI, celular primeiro. O mapa é o produto.
O site publicado fica em `public/vicehub/` deste repositório (https://vetorsolutions.dev.br/vicehub/).
Esta pasta guarda as ferramentas e o registro de fontes. O Astro não publica nada daqui.

- **`FONTES.md`**: registro do que já foi raspado, de onde, com que licença, e onde procurar mais. Leia antes de buscar dados novos.
- **`tools/build_data.py`**: gera `data/locais.json` e `data/rotulos.json` a partir do Open GTA 6 Map e do gtadb.org, e copia os tiles.
  - Uso: `python3 tools/build_data.py --ogm <clone gta6> --gtadb <clone gtadb.org> [--sem-tiles] [--extra tools/dados/gtavimap_novos.json]`
- **Veículos**:
  1. `tools/gt_fetch_pages.sh` baixa as páginas do GTA Town para o cache.
  2. `tools/gt_parse.py DL SAIDA.json` extrai os dados das páginas.
  3. As fichas por categoria são feitas por agentes, seguindo `tools/BRIEF_veiculos_agentes.md`.
  4. `tools/gt_fotos.sh` baixa as fotos.
  5. `tools/build_veiculos.py <pasta com out/>` gera `data/veiculos.json`.
- **`tools/shot*.js`**: passeios no Playwright (iPhone 13) usados para testar cada versão.
- **`tools/og.html` + `tools/render.js`**: geram `og.jpg` e os ícones.

**Testar localmente:** `cd public/vicehub && python3 -m http.server 8080`.

**Versão visível:** subir a cada entrega nestes lugares:
- `VERSAO` em `app.js`
- `#ver` e `#verFoot` em `index.html`
- `VERSAO` em `sw.js`
- o `?v=` dos assets
