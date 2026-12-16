import { geraete } from '../logik/geraete'
import { neuerTrupp, type Trupp } from '../logik/trupp'
import { neueUhr, type Uhr } from '../logik/uhr'

const SCHLUESSEL_TRUPPS = 'atrsim2.trupps.v1'
const SCHLUESSEL_UEBUNG = 'atrsim2.uebung.v1'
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

export function leseUhr(text: string | null): Uhr {
  if (text === null) return neueUhr()
  try {
    const uhr = JSON.parse(text) as Uhr
    const brauchbar =
      typeof uhr.laufzeitMs === 'number' && (uhr.gestartetUm === null || typeof uhr.gestartetUm === 'number')
    return brauchbar ? uhr : neueUhr()
  } catch {
    return neueUhr()
  }
}

// Der Browser kann den Speicher sperren; dann läuft die Anwendung ohne Sicherung.
function hole(schluessel: string): string | null {
  try {
    return sessionStorage.getItem(schluessel)
  } catch {
    return null
  }
}

function lege(schluessel: string, wert: unknown): void {
  try {
    sessionStorage.setItem(schluessel, JSON.stringify(wert))
  } catch {
    // ohne Sicherung weiter
  }
}

export const ladeTrupps = () => leseTrupps(hole(SCHLUESSEL_TRUPPS))
export const speichereTrupps = (trupps: Trupp[]) => lege(SCHLUESSEL_TRUPPS, trupps)
export const ladeUebung = () => leseUhr(hole(SCHLUESSEL_UEBUNG))
export const speichereUebung = (uhr: Uhr) => lege(SCHLUESSEL_UEBUNG, uhr)
