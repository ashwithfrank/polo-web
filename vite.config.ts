import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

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
          "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; img-src 'self' blob: data:; connect-src 'self'; " +
          "object-src 'none'; base-uri 'self'; form-action 'none'",
      },
      injectTo: 'head-prepend',
    },
  ],
};

export default defineConfig({
  base,
  build: {
    chunkSizeWarningLimit: 700, // pdf-lib, loaded only when a PDF is made
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        imagesToPdf: resolve(import.meta.dirname, 'tools/images-to-pdf.html'),
        mergePdf: resolve(import.meta.dirname, 'tools/merge-pdf.html'),
        organisePdf: resolve(import.meta.dirname, 'tools/organise-pdf.html'),
      },
    },
  },
  plugins: [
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
      },
      workbox: {
        globPatterns: ['**/*.{html,js,mjs,css,png,webmanifest,wasm,ttf,pfb}'],
        // Link preview images are only for WhatsApp and the like.
        globIgnores: ['og/**', 'pdfjs/wasm/quickjs*'],
        // Character maps (mostly Asian text) are saved the first time they are needed.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/pdfjs/cmaps/'),
            handler: 'CacheFirst',
            options: { cacheName: 'pdfjs-cmaps' },
          },
        ],
        navigateFallback: null,
        clientsClaim: true, // offline works from the first visit, without a reload
      },
    }),
  ],
});
