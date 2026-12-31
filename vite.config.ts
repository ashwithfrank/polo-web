import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { layout } from './build/layout.ts';
import { TOOLS } from './src/tools-list.ts';
import pkg from './package.json' with { type: 'json' };

// Must match the GitHub repository name.
const base = '/polo-web/';

// Added to built pages only, because the dev server needs inline styles.
// It stops the site from loading or contacting anything on another origin.
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content:
          "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; img-src 'self' blob: data:; " +
          "connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'",
      },
      injectTo: 'head-prepend',
    },
  ],
};

const pages = [
  'index.html',
  'about.html',
  'settings.html',
  '404.html',
  ...TOOLS.map((t) => `tools/${t.page}.html`),
];

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    chunkSizeWarningLimit: 700, // pdf-lib and pdf.js, loaded only when needed
    rolldownOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, p)])),
    },
  },
  plugins: [
    layout(base),
    csp,
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'Polo Web Tools',
        short_name: 'Polo Tools',
        description: 'PDF and image tools that run in your browser. Files are never uploaded.',
        theme_color: '#FFF6E9',
        background_color: '#FFF6E9',
        display: 'standalone',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Long-press the installed icon to jump to a tool.
        shortcuts: TOOLS.slice(0, 4).map((t) => ({ name: t.name, url: `${base}tools/${t.page}.html` })),
      },
      workbox: {
        globPatterns: ['**/*.{html,js,mjs,css,png,webmanifest,wasm,ttf,pfb}'],
        // Link preview images are only for WhatsApp and the like.
        globIgnores: ['og/**', 'pdfjs/wasm/quickjs*'],
        navigateFallback: null,
        clientsClaim: true, // offline works from the first visit, without a reload
        // Character maps (mostly Asian text) are saved the first time they are needed.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/pdfjs/cmaps/'),
            handler: 'CacheFirst',
            options: { cacheName: 'pdfjs-cmaps' },
          },
        ],
      },
    }),
  ],
});
