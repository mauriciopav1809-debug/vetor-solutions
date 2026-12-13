import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vetorsolutions.dev.br',
  trailingSlash: 'always',
  // O mapa interno (src/pages/mapa-v7k3q.astro) e o redirecionamento da antiga Cabine não entram no sitemap.
  integrations: [sitemap({
    filter: (page) => !page.includes('/mapa-') && !page.includes('/trabalhos/cabine/') && !page.includes('/orcamento/'),
    // Páginas estáticas em public/ que não passam pelo Astro.
    customPages: ['https://vetorsolutions.dev.br/diferreira/'],
  })],
  build: { inlineStylesheets: 'always' },
});
