import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://shreesh.algoqx.tech',
  output: 'server',
  redirects: { '/work': '/#work', '/stack': '/#stack', '/now': '/#now', '/uses': '/' },
  security: {
    checkOrigin: false,
  },
  adapter: cloudflare({
    imageService: 'passthrough',
    platformProxy: {
      enabled: true,
    },
  }),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
