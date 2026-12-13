# Vetor Solutions — site

Site estático em [Astro](https://astro.build), publicado no GitHub Pages em **vetorsolutions.dev.br**.

## Editar conteúdo

Tudo fica em **`src/content/site.ts`**: textos, preços, serviços, FAQ, mensagens de WhatsApp, portfólio e depoimentos.

- **Portfólio:** coloque a imagem em `public/portfolio/` (4:5, ex.: 1200 × 1500 px) e preencha `imagem: '/portfolio/arquivo.jpg'` e `alt` no item.
- **Depoimentos:** a seção aparece sozinha quando a lista `depoimentos` tiver itens.
- **Starlink:** mude `diaria` e `minimoDias`; calculadora, textos e dados de SEO acompanham.

## Rodar no computador

```
npm install
npm run dev      # prévia em http://localhost:4321
npm run build    # gera o site em dist/
```

## Publicar

Cada push na `main` publica o site (`.github/workflows/deploy.yml`).
Em Settings → Pages, a origem deve ser **GitHub Actions**.
O domínio vem de `public/CNAME` — não apague.

## Página do Di Ferreira (`/diferreira/`)

Página avulsa de café especial, publicada em **https://vetorsolutions.dev.br/diferreira/**.
Não passa pelo Astro: é um HTML estático em `public/diferreira/`, copiado como está para `dist/`.

- **Textos, preços e WhatsApp:** `public/diferreira/index.html`, no objeto `CONFIG` e na lista `CAFES` do JavaScript.
- **Estilo:** editar `public/diferreira/index.html` e depois rodar `npm run css:diferreira` (gera `public/diferreira/tailwind.css`). O tema de cores e fontes está em `tailwind.diferreira.config.cjs`.
- **Imagens e fontes:** `public/diferreira/img/` (WebP), `public/diferreira/fonts/` (woff2) e `public/diferreira/vendor/lucide.min.js`. Nada vem de CDN.
- **Notícias:** `npm run noticias:cafe` lê os feeds e grava `public/diferreira/noticias.json`. A publicação roda isso sozinha todo dia antes do build (`.github/workflows/deploy.yml`).
- **Origem:** o projeto original foi feito no Grok e está em `G:\Meu Drive\Projetos\Di Ferreira Cafe\` (HTML único com imagens embutidas). Esta versão é a fonte da verdade a partir de agora.

## Marca

A geometria oficial da logo está em `src/lib/logo.ts` (não altere).
Ícones, cursores e a imagem Open Graph são gerados dela com `npm run assets`.
