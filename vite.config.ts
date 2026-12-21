import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const { version } = JSON.parse(readFileSync('./package.json', 'utf8')) as { version: string }

/** Kurzer Commit, damit sich prüfen lässt, ob die Seite dem Stand von main entspricht */
function commit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7)
  try {
    const kurz = execSync('git rev-parse --short=7 HEAD').toString().trim()
    const geaendert = execSync('git status --porcelain').toString().trim() !== ''
    return geaendert ? `${kurz}+lokal` : kurz
  } catch {
    return 'unbekannt'
  }
}

/** Legt version.json neben die Seite, damit sich prüfen lässt, welcher Stand ausgeliefert wird */
const versionsdatei: Plugin = {
  name: 'versionsdatei',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'version.json',
      source: `${JSON.stringify({ version, commit: commit() }, null, 2)}\n`,
    })
  },
}

/**
 * Bindet den Besucherzähler des Betreibers ein (ohne Cookies, siehe docs/Bereitstellung.md), aber nur, wenn beim Bauen
 * VITE_ZAEHLER_URL und VITE_ZAEHLER_SCHLUESSEL gesetzt sind. Ohne Angabe wird nichts geladen und nichts gesendet.
 */
function besucherzaehler(url?: string, schluessel?: string): Plugin {
  return {
      name: 'besucherzaehler',
      transformIndexHtml() {
        if (!url || !schluessel) return []
        if (!/^https:\/\/[^"<>\s]+$/.test(url) || !/^[a-z0-9]+$/.test(schluessel)) {
          throw new Error('VITE_ZAEHLER_URL muss mit https:// beginnen, VITE_ZAEHLER_SCHLUESSEL nur a-z und 0-9 enthalten')
        }
        return [{ tag: 'script', attrs: { defer: true, src: url, 'data-site': schluessel }, injectTo: 'head' }]
      },
    }
  }

  export default defineConfig(({ mode }) => {
    const umgebung = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
    return {
    define: {
      __APP_VERSION__: JSON.stringify(version),
    },
    // Relative Pfade, damit die Seite auch in einem Unterverzeichnis läuft.
    base: './',
    // Zwei Seiten: die Übung und die Seite zum Erstellen eines Übungsszenarios.
    build: { rollupOptions: { input: { index: 'index.html', szenario: 'szenario.html' } } },
    plugins: [
      react(),
      versionsdatei,
      besucherzaehler(umgebung.VITE_ZAEHLER_URL, umgebung.VITE_ZAEHLER_SCHLUESSEL),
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
            { src: 'symbol-maskierbar-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] },
      }),
    ],
  }
})
