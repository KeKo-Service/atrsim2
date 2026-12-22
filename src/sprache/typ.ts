import type { Geraet } from '../logik/geraete'
import type { PromptTexte } from '../logik/szenario'

export const sprachen = ['de', 'en', 'fr', 'es'] as const
export type Sprache = (typeof sprachen)[number]

/** Alle Texte der Oberfläche in einer Sprache */
export interface Texte {
  sprache: Sprache
  /** Name der Sprache in ihr selbst, für die Auswahl */
  name: string
  /** Für Zahlen, z. B. de-DE */
  locale: string

  // Rahmen
  untertitel: string
  version: string
  zurUebung: string
  uebungsszenario: string
  impressum: string
  datenschutz: string
  sprachwahl: string

  // Einrichtung
  /** Knopf und Überschrift des Beschreibungsdialogs */
  ueberKnopf: string
  beschreibung: string[]
  schliessen: string
  schrittAnzahl: string
  schrittFlaschen: string
  schrittTrupps: string
  alleNamenZufaellig: string
  uebungStarten: string
  trupp: (nummer: number) => string
  funkrufname: string
  staerke: (personen: number) => string
  truppfuehrer: string
  truppmitglied: string
  zufaelligVergeben: string
  zufallsnamen: string
  geraet: (geraet: Geraet) => string

  // Übung
  neueUebung: string
  allesZuruecksetzen: string
  uebungszeit: string
  start: string
  pause: string
  zuruecksetzen: string
  einsatzzeit: string
  neuerDurchgang: string
  flascheTauschen: string
  luft: string
  frageNeueUebung: string
  frageAllesZurueck: string
  frageEingabenZurueck: string
  frageUhrZurueck: string
  frageTruppZurueck: (funkrufname: string) => string

  // Seite Übungsszenario
  sz: {
    titel: string
    erklaerung: string
    drehbuch: string
    feuerwehr: string
    feuerwehrBeispiel: string
    anzahlKarten: string
    fahrzeugeUndTrupps: string
    fahrzeugeMitAsue: string
    funkErklaerung: string
    fahrzeug: string
    fahrzeugBeispiel: string
    funkrufnameEf: string
    freiwillig: string
    funkrufnameAsue: string
    nurWennAbgegeben: string
    trupps: string
    parallel: string
    uebung: string
    objekt: string
    anderesObjekt: string
    objektBeispiel: string
    schwierigkeit: string
    dauer: string
    funkregeln: string
    schwerpunkte: string
    mayday: string
    anhang: string
    ausgabe: string
    druck: string
    besonderheiten: string
    besonderheitenBeispiel: string
    prompt: string
    kopieren: string
    kopiert: string
    kopierenFehler: string
  }

  prompt: PromptTexte
}

/** Gerätebezeichnung aus den Werten, Zahlen im Format der Sprache */
export function geraetText(
  geraet: Geraet,
  locale: string,
  woerter: { stahl: string; composite: string; flasche: string; flaschen: string },
): string {
  const zahl = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const teile = [`${geraet.fuelldruck} bar`]
  if (geraet.material) teile.push(`${zahl.format(geraet.flaschenvolumen)} l ${woerter[geraet.material]}`)
  teile.push(`${geraet.flaschen} ${geraet.flaschen === 1 ? woerter.flasche : woerter.flaschen}`)
  return teile.join(' – ')
}
