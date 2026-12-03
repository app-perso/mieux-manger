import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// L'appli est publiée sur https://app-perso.github.io/mieux-manger/
// d'où le « base » : tous les fichiers sont servis sous /mieux-manger/.
export default defineConfig({
  base: '/mieux-manger/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon.svg'],
      manifest: {
        name: 'Mon assiette',
        short_name: 'Assiette',
        description: 'Manger plus équilibré et apprendre à cuisiner, tranquillement',
        lang: 'fr',
        start_url: '/mieux-manger/',
        scope: '/mieux-manger/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F2F2F7',
        theme_color: '#F2F2F7',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,jpg,webp}'],
        navigateFallback: '/mieux-manger/index.html',
      },
    }),
  ],
});
