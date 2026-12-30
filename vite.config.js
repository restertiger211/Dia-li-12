import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Inject built asset paths (CSS/JS) into dist/sw.js so the PWA precaches
 * 100% of the app on the VERY FIRST visit and works offline immediately.
 */
function pwaPrecachePlugin() {
  return {
    name: 'pwa-precache-assets',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(swPath) || !fs.existsSync(assetsDir)) return;

      const assets = fs.readdirSync(assetsDir).map((f) => `./assets/${f}`);
      const precacheList = ['./', './index.html', './manifest.webmanifest', './icon.svg', ...assets];
      const version = `diali12-hk1-v${Date.now()}`;

      let sw = fs.readFileSync(swPath, 'utf8');
      sw = sw
        .replace(/const CACHE_NAME = [^;]+;/, `const CACHE_NAME = '${version}';`)
        .replace(/const PRECACHE_URLS = \[[^\]]*\];/, `const PRECACHE_URLS = ${JSON.stringify(precacheList)};`);
      fs.writeFileSync(swPath, sw, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), pwaPrecachePlugin()],
  base: './',
});
