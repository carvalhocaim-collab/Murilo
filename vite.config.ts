import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Caminhos relativos: funciona no GitHub Pages (subpasta) e em qualquer outro lugar.
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icone.svg', 'icone-mascara.svg'],
      manifest: {
        name: 'Centro de Estudos do Rascunho',
        short_name: 'Rascunho',
        description: 'Trilha de filosofia com revisões espaçadas, de uso pessoal.',
        lang: 'pt-BR',
        start_url: './',
        scope: './',
        display: 'standalone',
        // No Android, o app instalado aparece em "Compartilhar": WhatsApp → Rascunho abre Responder com a Coruja.
        share_target: { action: './', method: 'GET', params: { title: 'titulo', text: 'texto', url: 'link' } },
        background_color: '#14100D',
        theme_color: '#14100D',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2}'],
        // o conteúdo (aulas, matérias, ENEM) vai junto no app para funcionar sem internet
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  test: {
    environment: 'node',
  },
});
