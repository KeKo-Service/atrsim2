/** Beim Bauen gesetzt, siehe vite.config.ts */
declare const __APP_VERSION__: string
declare const __APP_COMMIT__: string

/** Beim Bauen über Umgebungsvariablen gesetzt. Fehlen sie, zeigt die Anwendung keine Links an. */
interface ImportMetaEnv {
  readonly VITE_IMPRESSUM_URL?: string
  readonly VITE_DATENSCHUTZ_URL?: string
}
