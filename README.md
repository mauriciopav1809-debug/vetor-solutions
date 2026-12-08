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

## Marca

A geometria oficial da logo está em `src/lib/logo.ts` (não altere).
Ícones, cursores e a imagem Open Graph são gerados dela com `npm run assets`.
