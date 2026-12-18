# Tarefa: fichas de veículos do Vice Hub (uma categoria)

Vice Hub é um app pessoal (PWA, mapa Leaflet) de guia do GTA VI, em português do Brasil, só para uso pessoal do dono.
Você monta as fichas de veículos de UMA categoria. Outros agentes fazem as outras categorias em paralelo; não mexa em arquivos fora da sua saída.

## Entradas (todas em /tmp/claude-0/s/080689114463/scratchpad/veic/)
- `in/<GRUPO>.json`: os veículos da sua categoria, já extraídos do GTA Town (gtatown.com, base com crédito). Campos:
  slug, name, type, class, manufacturer, speed, acceleration, handling, offroad, strength (escala 0-10, null = sem dado),
  top_speed_mph, seats, drivetrain, price, real_life, edition, spoiler, summary, url,
  imagem (foto do carro), registro (texto "$8,000"), intro, como_obter (linhas cruas da seção "How to get it"),
  onde_texto, ranking, pontos ([{x,y,tipo,lugar}] já em pixels do nosso mapa, 0-1024).
- `ogm_veiculos.json`: 849 pontos de veículo do Open GTA 6 Map (id, name, type, description, screenshot, x, y em pixels do nosso mapa).
  Os `id` já existem como pinos no nosso mapa. type = "Standout vehicle" | "Vehicle request" | "Vehicle spawn".
  O texto em description costuma começar com "Set: <conjunto>;".
- `planilha.csv`: planilha do dono (20 veículos, stats de estoque e estimativas com tuning, com notas). Vale mais que o GTA Town quando bater o veículo.

## O que fazer, para cada veículo do seu arquivo de entrada
1. Ligar aos pontos do Open GTA 6 Map: procure em `ogm_veiculos.json` os pontos que são ESTE veículo
   (nomes variam: marca na frente ou não, ano em formatos diferentes ('95 / 1995 / 95), cor ou pintura entre parênteses, nome do conjunto Standout).
   Para modelos base (não Standout), só ligue pontos cujo nome seja claramente o mesmo modelo, e não variantes Standout dele.
   Para Standout, o nome próprio (ex.: "Truth & Justice Caracara") tem de bater. Na dúvida, não ligue. Use proximidade com `pontos` do GTA Town como confirmação quando houver.
2. Ligar à planilha, se o veículo estiver nela (só correspondência clara).
3. Escrever em português do Brasil, curto, sem inventar nada além do que as fontes dizem:
   - `resumo`: 1 frase (máx. ~120 caracteres), a partir de summary/intro. Nada de spoiler de missão (não cite nomes de missão).
   - `como`: lista de 1 a 3 itens {"metodo": "Roubar"|"Comprar"|"Prêmio"|"Missão"|"Grátis"|..., "texto": frase curta}, a partir de como_obter. Ignore linhas "(spoiler, tap to show)" e nomes de missão escondidos.
   - `onde`: frase curta de onde achar (de onde_texto/como_obter), ou null.
   - nota da planilha traduzida, se houver.
4. Não invente stats, preço, local ou foto. Sem dado: null.

## Saída: `out/<GRUPO>.json` (lista JSON, um objeto por veículo de entrada, na mesma ordem)
```json
{
 "slug": "bravado-buffalo-07",
 "nome": "'07 Bravado Buffalo",
 "marca": "Bravado",
 "classe": "Sedans",              // class do GTA Town, sem traduzir
 "tipo": "car",
 "stats": {"vel": 5.2, "acel": 5.4, "dir": 4.3, "off": 4.5, "res": 3.0},   // do GTA Town; null se não houver
 "planilha": null,                 // ou {"vel":..,"acel":..,"dir":..,"off":..,"res":..,"tun_vel":"6.6-7.1","tun_acel":..,"tun_res":..,"nota":"texto em pt"}
 "mph": null, "lugares": 4, "tracao": "RWD",
 "registro": 8000,                 // inteiro em $, ou null
 "real": "Dodge Charger",          // ou null
 "conjunto": null,                 // nome do conjunto Standout (ex.: "Patriot"), ou null
 "resumo": "Sedã esportivo da Bravado dos anos 2000.",
 "como": [{"metodo": "Roubar", "texto": "Roube no trânsito ou estacionado e registre. 5 vagas fixas."}],
 "onde": "Na beira da rua em Vice City.",
 "pontos": [[428.05, 385.33, "Ambrosia"]],      // dos pontos do GTA Town: [x, y, lugar]
 "ogm": ["standout-vehicle-123"],               // ids ligados do Open GTA 6 Map
 "foto": "https://gtatown.com/img/pc/vehicles/bravado-buffalo-07-588.webp",   // campo imagem, ou null
 "foto_ogm": "screenshots/gta6-standout-vehicle-001.webp",                    // screenshot do 1º ponto ogm, ou null
 "spoiler": false,
 "url": "https://gtatown.com/garage/vehicles/bravado-buffalo-07",
 "obs": null                       // só se algo for duvidoso (ex.: planilha e GTA Town discordam muito); em pt, curto
}
```
Faça a ligação OGM e a planilha com um script Python seu (salve em `work/<GRUPO>_*.py`), e revise manualmente os casos duvidosos.
Os textos em português você escreve (pode gerar via script e revisar). Valide no fim: JSON carrega, mesma quantidade de itens que a entrada, todo slug presente.

## Relatório final (curto, em português)
Quantos veículos, quantos com stats, com pontos GTA Town, com pontos OGM ligados, com foto; ligações da planilha; dúvidas que eu deva olhar.
Não rode nada contra a internet: tudo que precisa está nos arquivos locais.
