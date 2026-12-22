import { geraete } from '../logik/geraete'
import { ergaenzePlaene, MAX_TRUPPS, neuePlanung, type Planung } from '../logik/planung'
import type { Trupp } from '../logik/trupp'
import { neueUhr, type Uhr } from '../logik/uhr'
import type { Zufallsquelle } from '../logik/zufall'

/** Ohne Trupps wird die Übung gerade eingerichtet. */
export interface Zustand {
  planung: Planung
  trupps: Trupp[] | null
}

const SCHLUESSEL_ZUSTAND = 'atrsim2.zustand.v2'
const SCHLUESSEL_UEBUNG = 'atrsim2.uebung.v1'

const istBekanntesGeraet = (id: unknown) => geraete.some((g) => g.id === id)
const istText = (wert: unknown) => typeof wert === 'string'

function istPlanung(p: Planung): boolean {
  return (
    (p.anzahl === null || (Number.isInteger(p.anzahl) && p.anzahl >= 1 && p.anzahl <= MAX_TRUPPS)) &&
    (p.geraetId === null || istBekanntesGeraet(p.geraetId)) &&
    Array.isArray(p.trupps) &&
    p.trupps.length === MAX_TRUPPS &&
    p.trupps.every(
      (t) =>
        istText(t?.funkrufname) &&
        (t.staerke === 2 || t.staerke === 3) &&
        Array.isArray(t.namen) &&
        t.namen.length === 3 &&
        t.namen.every(istText),
    )
  )
}

function istTrupp(t: Trupp): boolean {
  return (
    istText(t?.funkrufname) &&
    istBekanntesGeraet(t.geraetId) &&
    typeof t.laufzeitMs === 'number' &&
    Array.isArray(t.mitglieder) &&
    t.mitglieder.length >= 2
  )
}

/** Liest einen gespeicherten Stand. Passt er nicht (mehr) zur Anwendung, beginnt die Einrichtung neu. */
export function leseZustand(text: string | null, zufall: Zufallsquelle = Math.random): Zustand {
  const neu = (): Zustand => ({ planung: neuePlanung(zufall), trupps: null })
  if (text === null) return neu()
  try {
    const z = JSON.parse(text) as Zustand
    // Stände mit weniger Plänen (bis 2.2: sechs) werden ergänzt statt verworfen.
    if (Array.isArray(z?.planung?.trupps) && z.planung.trupps.length >= 1 && z.planung.trupps.length < MAX_TRUPPS) {
      z.planung = ergaenzePlaene(z.planung, zufall)
    }
    // Bis 2.3 stand die Vorgabe „Trupp n“ als Text im Plan; leer zeigt die Oberfläche sie in der gewählten Sprache.
    if (Array.isArray(z?.planung?.trupps)) {
      z.planung.trupps = z.planung.trupps.map((t, i) => (t?.funkrufname === `Trupp ${i + 1}` ? { ...t, funkrufname: '' } : t))
    }
    const trupps = z.trupps
    const brauchbar =
      istPlanung(z.planung) &&
      (trupps === null ||
        (Array.isArray(trupps) && trupps.length >= 1 && trupps.length <= MAX_TRUPPS && trupps.every(istTrupp)))
    return brauchbar ? z : neu()
  } catch {
    return neu()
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

export const ladeZustand = () => leseZustand(hole(SCHLUESSEL_ZUSTAND))
export const speichereZustand = (zustand: Zustand) => lege(SCHLUESSEL_ZUSTAND, zustand)
export const ladeUebung = () => leseUhr(hole(SCHLUESSEL_UEBUNG))
export const speichereUebung = (uhr: Uhr) => lege(SCHLUESSEL_UEBUNG, uhr)
