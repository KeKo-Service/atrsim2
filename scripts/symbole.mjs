// Erzeugt die App-Symbole aus docs/logo/atrsim2.svg mit einem Chrome im Headless-Modus.
// Aufruf: node scripts/symbole.mjs <Pfad zu chrome oder chrome-headless-shell>
// Die Schrift Noto Sans Bold Italic muss installiert sein.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const chrome = process.argv[2]
if (!chrome) throw new Error('Pfad zu Chrome fehlt')
const svg = readFileSync('docs/logo/atrsim2.svg', 'utf8')
const arbeit = mkdtempSync(join(tmpdir(), 'atrsim2-symbole-'))

/** Größe in Pixeln, Rand in Prozent (Android schneidet maskierbare Symbole rund oder eckig zu) */
const symbole = [
  ['symbol-192.png', 192, 0],
  ['symbol-512.png', 512, 0],
  ['symbol-maskierbar-512.png', 512, 10],
  ['apple-touch-icon.png', 180, 0],
  ['favicon-48.png', 48, 0],
]
for (const [name, groesse, rand] of symbole) {
  const seite = join(arbeit, 'seite.html')
  writeFileSync(
    seite,
    `<style>*{margin:0}body{background:#fff;width:${groesse}px;height:${groesse}px;display:grid;place-items:center}` +
      `svg{width:${100 - 2 * rand}%;height:${100 - 2 * rand}%}</style>${svg}`,
  )
  execFileSync(chrome, ['--headless', '--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${groesse},${groesse}`, `--screenshot=${join('public', name)}`, `file://${seite}`], { stdio: 'ignore' })
  console.log(name)
}
rmSync(arbeit, { recursive: true })
