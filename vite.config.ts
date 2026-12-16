import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Relative Pfade, damit die Seite auch in einem Unterverzeichnis läuft.
  base: './',
  plugins: [
    react(),
    VitePWA({
      // Eine neue Version wird erst nach dem Schließen der Anwendung aktiv, nie mitten in einer Übung.
      registerType: 'prompt',
      injectRegister: 'script-defer',
      // .json kennt jeder Webserver, .webmanifest nicht.
      manifestFilename: 'manifest.json',
      manifest: {
        name: 'ATrSim2 – Atemschutztrupp-Simulation',
        short_name: 'ATrSim2',
        description: 'Simulation von Atemschutztrupps für Ausbildung und Übung',
        lang: 'de',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#14171a',
        theme_color: '#14171a',
        icons: [
          { src: 'symbol-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'symbol-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'symbol-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] },
    }),
  ],
})
