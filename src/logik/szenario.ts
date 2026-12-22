/**
 * Baut einen Prompt, mit dem sich eine Feuerwehr von einer KI ihrer Wahl Drehbuchkarten für Übungen der
 * Atemschutzüberwachung erstellen lässt. Vorbild ist ein Drehbuch mit paralleler Atemschutzüberwachung an zwei
 * Fahrzeugen, damit an beiden Stellen gleichzeitig gefunkt wird. Reine Textfunktion: Die Anwendung sendet nichts.
 * Die Texte je Sprache stehen in src/sprache/; hier stehen nur Auswahl und Ablauf.
 */
import { promptDe } from '../sprache/prompt-de'

export const objektArten = [
  'gemischt',
  'wohnhaus',
  'keller',
  'tiefgarage',
  'halle',
  'werkstatt',
  'buero',
  'schule',
  'landwirtschaft',
] as const
export type ObjektArt = (typeof objektArten)[number]
/** Objekt mit eigenem Text aus `objektFrei` */
export const EIGENES = 'eigenes'

export const schwierigkeiten = ['leicht', 'mittel', 'anspruchsvoll'] as const
export type Schwierigkeit = (typeof schwierigkeiten)[number]

export const funkregeln = ['niedrigsterDruck', 'alleNamen'] as const
export type Funkregel = (typeof funkregeln)[number]

export const schwerpunkte = [
  'druck',
  'lage',
  'rettung',
  'gefahrstoffe',
  'funkabbruch',
  'abloesung',
  'undeutlich',
] as const
export type Schwerpunkt = (typeof schwerpunkte)[number]

export const MAX_FAHRZEUGE = 3
/** Eine Überwachungstafel fasst drei Trupps */
export const TRUPPS_JE_FAHRZEUG = 3
export const MAX_KARTEN = 10

/** Funkrufnamen im Einsatzstellenfunk (z. B. 2-m-Band oder TETRA im DMO). Leer heißt: Vorgabe der Sprache. */
export interface Fahrzeug {
  bezeichnung: string
  /** Funkrufname des Einheitsführers; er macht die Atemschutzüberwachung, solange er sie nicht abgibt */
  einheitsfuehrer: string
  /** Funkrufname der Atemschutzüberwachung, wenn der Einheitsführer sie abgibt (z. B. an Melder oder Maschinist) */
  asue: string
}

export interface SzenarioTrupp {
  /** Leer heißt: Vorgabe der Sprache mit der laufenden Nummer („Trupp 3“) */
  funkrufname: string
  /** Index in `fahrzeuge` */
  fahrzeug: number
}

export interface SzenarioWahl {
  feuerwehr: string
  karten: number
  objekt: ObjektArt | typeof EIGENES
  objektFrei: string
  schwierigkeit: Schwierigkeit
  /** Übungsdauer je Karte in Minuten, bis alle Trupps zurück sind */
  dauerMinuten: number
  fahrzeuge: Fahrzeug[]
  trupps: SzenarioTrupp[]
  funkregeln: Funkregel[]
  schwerpunkte: Schwerpunkt[]
  mayday: boolean
  anhang: boolean
  /** Ganzes Drehbuch als ein druckfertiges Dokument */
  druck: boolean
  besonderheiten: string
}

/** Was die Textbausteine einer Sprache für die Abschnitte brauchen */
export interface PromptKontext {
  karten: number
  eineKarte: boolean
  mehrereFahrzeuge: boolean
  /** Drei Fahrzeuge dürfen zwei Seiten füllen */
  zweiSeiten: boolean
  dauer: number
  /** Name der Feuerwehr in Großbuchstaben oder leer */
  feuerwehr: string
  /** Null: frei wählbar bzw. je Karte ein anderes Objekt */
  objekt: string | null
  schwierigkeit: string
  fahrzeugzeilen: string[]
  schwerpunkte: string[]
  funkregeln: string[]
  besonderheiten: string
  mayday: boolean
  anhang: boolean
  druck: boolean
}

/** Textbausteine einer Sprache; die Bezeichnungen dienen auch der Auswahl auf der Seite */
export interface PromptTexte {
  objekte: Record<ObjektArt, string>
  schwierigkeiten: Record<Schwierigkeit, string>
  funkregeln: Record<Funkregel, string>
  schwerpunkte: Record<Schwerpunkt, string>
  fahrzeug: (nummer: number) => string
  trupp: (nummer: number) => string
  /** Eine Zeile je Fahrzeug; Einheitsführer und ASÜ leer, wenn nicht eingetragen */
  fahrzeugZeile: (bezeichnung: string, einheitsfuehrer: string, asue: string, trupps: string[]) => string
  abschnitte: (k: PromptKontext) => string[]
}

export function neuesFahrzeug(): Fahrzeug {
  return { bezeichnung: '', einheitsfuehrer: '', asue: '' }
}

/**
 * Verteilt Trupps der Reihe nach auf zwei (ab sieben Trupps drei) Fahrzeuge, höchstens drei je Fahrzeug.
 * Bei einem einzigen Trupp gibt es ein Fahrzeug.
 */
export function verteileTrupps(namen: string[]): { fahrzeuge: Fahrzeug[]; trupps: SzenarioTrupp[] } {
  const alle = namen.slice(0, MAX_FAHRZEUGE * TRUPPS_JE_FAHRZEUG)
  const anzahl = Math.min(MAX_FAHRZEUGE, Math.max(alle.length > 1 ? 2 : 1, Math.ceil(alle.length / TRUPPS_JE_FAHRZEUG)))
  const trupps: SzenarioTrupp[] = []
  let naechster = 0
  for (let f = 0; f < anzahl; f++) {
    const groesse = Math.floor(alle.length / anzahl) + (f < alle.length % anzahl ? 1 : 0)
    for (let k = 0; k < groesse; k++) trupps.push({ funkrufname: alle[naechster++]!, fahrzeug: f })
  }
  return { fahrzeuge: Array.from({ length: anzahl }, () => neuesFahrzeug()), trupps }
}

/** Ändert die Zahl der Trupps eines Fahrzeugs (1 bis 3); vorhandene Namen bleiben, die Reihenfolge nach Fahrzeug */
export function setzeTruppzahl(wahl: SzenarioWahl, fahrzeug: number, anzahl: number): SzenarioTrupp[] {
  const ziel = Math.min(TRUPPS_JE_FAHRZEUG, Math.max(1, anzahl))
  return wahl.fahrzeuge.flatMap((_, f) => {
    const eigene = wahl.trupps.filter((t) => t.fahrzeug === f)
    if (f !== fahrzeug) return eigene
    const neue = Array.from({ length: Math.max(0, ziel - eigene.length) }, () => ({ funkrufname: '', fahrzeug: f }))
    return [...eigene.slice(0, ziel), ...neue]
  })
}

/** Ändert die Zahl der Fahrzeuge; neue bekommen einen Trupp, mit entfernten Fahrzeugen fallen ihre Trupps weg */
export function setzeFahrzeugzahl(wahl: SzenarioWahl, anzahl: number): Pick<SzenarioWahl, 'fahrzeuge' | 'trupps'> {
  const ziel = Math.min(MAX_FAHRZEUGE, Math.max(1, anzahl))
  const fahrzeuge = Array.from({ length: ziel }, (_, i) => wahl.fahrzeuge[i] ?? neuesFahrzeug())
  const trupps = fahrzeuge.flatMap((_, f) => {
    const eigene = wahl.trupps.filter((t) => t.fahrzeug === f)
    return eigene.length > 0 ? eigene : [{ funkrufname: '', fahrzeug: f }]
  })
  return { fahrzeuge, trupps }
}

/** Voreinstellung; Funkrufnamen aus der eingerichteten Übung, sonst vier Trupps mit Vorgabenamen */
export function standardWahl(funkrufnamen: string[]): SzenarioWahl {
  const { fahrzeuge, trupps } = verteileTrupps(funkrufnamen.length > 0 ? funkrufnamen : ['', '', '', ''])
  return {
    feuerwehr: '',
    karten: 1,
    objekt: 'gemischt',
    objektFrei: '',
    schwierigkeit: 'mittel',
    dauerMinuten: 30,
    fahrzeuge,
    trupps,
    funkregeln: [...funkregeln],
    schwerpunkte: [...schwerpunkte.slice(0, 2)],
    mayday: false,
    anhang: true,
    druck: true,
    besonderheiten: '',
  }
}

const begrenze = (wert: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(wert) || min))

export function baueSzenarioPrompt(wahl: SzenarioWahl, texte: PromptTexte = promptDe): string {
  const karten = begrenze(wahl.karten, 1, MAX_KARTEN)
  const fahrzeuge = (wahl.fahrzeuge.length > 0 ? wahl.fahrzeuge : [neuesFahrzeug()]).slice(0, MAX_FAHRZEUGE)
  const trupps = (wahl.trupps.length > 0 ? wahl.trupps : [{ funkrufname: '', fahrzeug: 0 }]).map((t, i) => ({
    name: t.funkrufname.trim() || texte.trupp(i + 1),
    fahrzeug: Math.min(Math.max(t.fahrzeug, 0), fahrzeuge.length - 1),
  }))
  const objekt =
    wahl.objekt === EIGENES
      ? wahl.objektFrei.trim() || null
      : wahl.objekt === 'gemischt'
        ? null
        : (texte.objekte[wahl.objekt] ?? null)
  const gewaehlt = wahl.schwerpunkte.length > 0 ? wahl.schwerpunkte : schwerpunkte.slice(0, 2)

  const kontext: PromptKontext = {
    karten,
    eineKarte: karten === 1,
    mehrereFahrzeuge: fahrzeuge.length > 1,
    zweiSeiten: fahrzeuge.length >= 3,
    dauer: begrenze(wahl.dauerMinuten, 10, 180),
    feuerwehr: wahl.feuerwehr.trim().toUpperCase(),
    objekt,
    schwierigkeit: texte.schwierigkeiten[wahl.schwierigkeit] ?? texte.schwierigkeiten.mittel,
    fahrzeugzeilen: fahrzeuge.map((f, i) =>
      texte.fahrzeugZeile(
        f.bezeichnung.trim() || texte.fahrzeug(i + 1),
        f.einheitsfuehrer.trim(),
        f.asue.trim(),
        trupps.filter((t) => t.fahrzeug === i).map((t) => t.name),
      ),
    ),
    schwerpunkte: gewaehlt.map((s) => texte.schwerpunkte[s]).filter(Boolean),
    funkregeln: wahl.funkregeln.map((r) => texte.funkregeln[r]).filter(Boolean),
    besonderheiten: wahl.besonderheiten.trim(),
    mayday: wahl.mayday,
    anhang: wahl.anhang,
    druck: wahl.druck,
  }
  return texte.abschnitte(kontext).filter(Boolean).join('\n\n')
}
