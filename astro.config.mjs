import { defineConfig, sessionDrivers } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://shreesh.algoqx.tech',
  output: 'server',
  // The site keeps no sessions; without this the adapter would ask Cloudflare for a KV namespace for them.
  session: { driver: sessionDrivers.memory() },
  redirects: { '/work': '/#work', '/stack': '/#stack', '/now': '/#now', '/uses': '/' },
  security: {
    checkOrigin: false,
  },
  adapter: cloudflare({
    imageService: 'passthrough',
  }),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
