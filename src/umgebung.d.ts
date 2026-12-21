/** Beim Bauen gesetzt, siehe vite.config.ts */
declare const __APP_VERSION__: string

/** Beim Bauen über Umgebungsvariablen gesetzt. Fehlen sie, zeigt die Anwendung keine Links an. */
interface ImportMetaEnv {
  readonly VITE_IMPRESSUM_URL?: string
  readonly VITE_DATENSCHUTZ_URL?: string
}

/** Besucherzähler des Betreibers, nur vorhanden, wenn er beim Bauen eingebunden wurde (vite.config.ts) */
interface Window {
  kekoCounter?: { page(pfad: string): void }
}
