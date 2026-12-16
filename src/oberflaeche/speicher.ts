import { geraete } from '../logik/geraete'
import { neuerTrupp, type Trupp } from '../logik/trupp'

const SCHLUESSEL = 'atrsim2.trupps.v1'
const ANZAHL_TRUPPS = 3

const neueTrupps = (): Trupp[] => Array.from({ length: ANZAHL_TRUPPS }, neuerTrupp)

/** Liest einen gespeicherten Stand. Passt er nicht (mehr) zur Anwendung, beginnt die Auswahl neu. */
export function leseTrupps(text: string | null): Trupp[] {
  if (text === null) return neueTrupps()
  try {
    const trupps = JSON.parse(text) as Trupp[]
    const brauchbar =
      Array.isArray(trupps) &&
      trupps.length === ANZAHL_TRUPPS &&
      trupps.every((t) => (t.phase === 'auswahl' && t.geraetId === null) || geraete.some((g) => g.id === t.geraetId))
    return brauchbar ? trupps : neueTrupps()
  } catch {
    return neueTrupps()
  }
}

// Der Browser kann den Speicher sperren; dann läuft die Anwendung ohne Sicherung.
export function ladeTrupps(): Trupp[] {
  try {
    return leseTrupps(sessionStorage.getItem(SCHLUESSEL))
  } catch {
    return neueTrupps()
  }
}

export function speichereTrupps(trupps: Trupp[]): void {
  try {
    sessionStorage.setItem(SCHLUESSEL, JSON.stringify(trupps))
  } catch {
    // ohne Sicherung weiter
  }
}
