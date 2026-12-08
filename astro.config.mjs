import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vetorsolutions.dev.br',
  trailingSlash: 'always',
  // O mapa interno (src/pages/mapa-v7k3q.astro) não entra no sitemap.
  integrations: [sitemap({ filter: (page) => !page.includes('/mapa-') })],
  build: { inlineStylesheets: 'always' },
});
