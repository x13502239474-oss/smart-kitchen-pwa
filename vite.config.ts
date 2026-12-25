import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_BASE_PATH || './';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,webmanifest,json}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'kitchen-images-v1',
              expiration: {
                maxEntries: 300,
                maxAgeSeconds: 60 * 60 * 24 * 60,
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'recipes-airfryer': [
            './src/data/recipes/airfryerMeat.ts',
            './src/data/recipes/airfryerEggTofu.ts',
            './src/data/recipes/airfryerVeg.ts',
            './src/data/recipes/airfryerSeafood.ts',
            './src/data/recipes/airfryerBreakfastSnack.ts',
          ],
          'recipes-home': [
            './src/data/recipes/ricecookerBraisedRice.ts',
            './src/data/recipes/ricecookerStewSoup.ts',
            './src/data/recipes/ricecookerOther.ts',
            './src/data/recipes/quickStirfry.ts',
            './src/data/recipes/lazyStapleNoodle.ts',
          ],
        },
      },
    },
  },
});
