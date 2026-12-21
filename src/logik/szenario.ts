/**
 * Baut einen Prompt, mit dem sich eine Feuerwehr von einer KI ihrer Wahl Drehbuchkarten für Übungen der
 * Atemschutzüberwachung erstellen lässt. Vorbild ist ein Drehbuch mit paralleler Atemschutzüberwachung an zwei
 * Fahrzeugen, damit an beiden Stellen gleichzeitig gefunkt wird. Reine Textfunktion: Die Anwendung sendet nichts.
 */

export const GEMISCHT = 'Je Karte ein anderes Objekt'

export const objekte = [
  GEMISCHT,
  'Wohnhaus (Mehrfamilienhaus, Treppenraum)',
  'Kellerbrand',
  'Tiefgarage',
  'Gewerbe- oder Lagerhalle',
  'Werkstatt mit Gasflaschen',
  'Bürogebäude',
  'Schule oder Kindergarten',
  'Landwirtschaftliches Anwesen',
] as const

export const schwierigkeiten = ['leicht', 'mittel', 'anspruchsvoll'] as const
export type Schwierigkeit = (typeof schwierigkeiten)[number]

export const funkregeln = [
  'Mindestens den niedrigsten Druck im Trupp melden',
  'Bei An- und Abmeldung alle Namen nennen',
] as const

export const schwerpunkte = [
  'Druckabfragen und Rückzugsdruck',
  'Lagemeldungen und Funkdisziplin',
  'Menschenrettung und Personensuche',
  'Gasflaschen und andere Gefahrstoffe',
  'Funkabbruch zu einem Trupp',
  'Ablösung und Übergabe eines offenen Auftrags',
  'Undeutliche oder fehlende Meldungen',
] as const

export const MAX_FAHRZEUGE = 3
/** Eine Überwachungstafel fasst drei Trupps */
export const TRUPPS_JE_FAHRZEUG = 3
export const MAX_KARTEN = 10

/** Funkrufnamen im Einsatzstellenfunk (z. B. 2-m-Band oder TETRA im DMO) */
export interface Fahrzeug {
  bezeichnung: string
  /** Funkrufname des Einheitsführers; er macht die Atemschutzüberwachung, solange er sie nicht abgibt */
  einheitsfuehrer: string
  /** Funkrufname der Atemschutzüberwachung, wenn der Einheitsführer sie abgibt (z. B. an Melder oder Maschinist) */
  asue: string
}

export interface SzenarioTrupp {
  funkrufname: string
  /** Index in `fahrzeuge` */
  fahrzeug: number
}

export interface SzenarioWahl {
  feuerwehr: string
  karten: number
  objekt: string
  schwierigkeit: Schwierigkeit
  /** Übungsdauer je Karte in Minuten, bis alle Trupps zurück sind */
  dauerMinuten: number
  fahrzeuge: Fahrzeug[]
  trupps: SzenarioTrupp[]
  funkregeln: string[]
  schwerpunkte: string[]
  mayday: boolean
  anhang: boolean
  /** Ganzes Drehbuch als ein druckfertiges Dokument */
  druck: boolean
  besonderheiten: string
}

export function neuesFahrzeug(i: number): Fahrzeug {
  return { bezeichnung: `Fahrzeug ${i + 1}`, einheitsfuehrer: '', asue: '' }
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
  return { fahrzeuge: Array.from({ length: anzahl }, (_, i) => neuesFahrzeug(i)), trupps }
}

/** Ein Funkrufname „Trupp n“, den es in der Auswahl noch nicht gibt */
function freierTruppname(trupps: SzenarioTrupp[], ab = trupps.length + 1): string {
  const belegt = new Set(trupps.map((t) => t.funkrufname.trim()))
  let n = ab
  while (belegt.has(`Trupp ${n}`)) n++
  return `Trupp ${n}`
}

/** Vorgabenamen „Trupp n“ nach der Reihenfolge durchzählen; eigene Funkrufnamen bleiben */
function nummeriere(trupps: SzenarioTrupp[]): SzenarioTrupp[] {
  return trupps.map((t, i) => (/^Trupp \d+$/.test(t.funkrufname.trim()) ? { ...t, funkrufname: `Trupp ${i + 1}` } : t))
}

/** Ändert die Zahl der Trupps eines Fahrzeugs (1 bis 3); vorhandene Namen bleiben, die Reihenfolge nach Fahrzeug */
export function setzeTruppzahl(wahl: SzenarioWahl, fahrzeug: number, anzahl: number): SzenarioTrupp[] {
  const ziel = Math.min(TRUPPS_JE_FAHRZEUG, Math.max(1, anzahl))
  const ergebnis: SzenarioTrupp[] = []
  wahl.fahrzeuge.forEach((_, f) => {
    const eigene = wahl.trupps.filter((t) => t.fahrzeug === f)
    if (f !== fahrzeug) return ergebnis.push(...eigene)
    ergebnis.push(...eigene.slice(0, ziel))
    while (ergebnis.filter((t) => t.fahrzeug === f).length < ziel) {
      ergebnis.push({ funkrufname: freierTruppname([...wahl.trupps, ...ergebnis], wahl.trupps.length + 1), fahrzeug: f })
    }
  })
  return nummeriere(ergebnis)
}

/** Ändert die Zahl der Fahrzeuge; neue bekommen einen Trupp, mit entfernten Fahrzeugen fallen ihre Trupps weg */
export function setzeFahrzeugzahl(wahl: SzenarioWahl, anzahl: number): Pick<SzenarioWahl, 'fahrzeuge' | 'trupps'> {
  const ziel = Math.min(MAX_FAHRZEUGE, Math.max(1, anzahl))
  const fahrzeuge = Array.from({ length: ziel }, (_, i) => wahl.fahrzeuge[i] ?? neuesFahrzeug(i))
  const trupps = wahl.trupps.filter((t) => t.fahrzeug < ziel)
  for (let f = 0; f < ziel; f++) {
    if (!trupps.some((t) => t.fahrzeug === f)) trupps.push({ funkrufname: freierTruppname(trupps), fahrzeug: f })
  }
  trupps.sort((a, b) => a.fahrzeug - b.fahrzeug)
  return { fahrzeuge, trupps: nummeriere(trupps) }
}

export function standardWahl(funkrufnamen: string[]): SzenarioWahl {
  const { fahrzeuge, trupps } = verteileTrupps(funkrufnamen.length > 0 ? funkrufnamen : ['Trupp 1', 'Trupp 2', 'Trupp 3', 'Trupp 4'])
  return {
    feuerwehr: '',
    karten: 1,
    objekt: GEMISCHT,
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

const liste = (eintraege: string[], einzug = '') => eintraege.map((e) => `${einzug}- ${e}`).join('\n')
const begrenze = (wert: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(wert) || min))

/** Beschreibt ein Fahrzeug mit Einheitsführer und Atemschutzüberwachung für den Prompt */
function fahrzeugZeile(f: Fahrzeug, i: number, trupps: string[]): string {
  const bezeichnung = f.bezeichnung.trim() || `Fahrzeug ${i + 1}`
  const ef = f.einheitsfuehrer.trim()
  const einheitsfuehrer = ef ? `Einheitsführer „${ef}“` : `der Einheitsführer`
  const asue = f.asue.trim()
  const ueberwachung = asue
    ? `hat die Atemschutzüberwachung abgegeben an „${asue}“ (z. B. Melder oder Maschinist)`
    : 'macht die Atemschutzüberwachung selbst'
  return `${bezeichnung}: ${einheitsfuehrer} ${ueberwachung}; Trupps: ${trupps.length > 0 ? trupps.join(', ') : 'keine'}`
}

export function baueSzenarioPrompt(wahl: SzenarioWahl): string {
  const karten = begrenze(wahl.karten, 1, MAX_KARTEN)
  const dauer = begrenze(wahl.dauerMinuten, 10, 180)
  const fahrzeuge = (wahl.fahrzeuge.length > 0 ? wahl.fahrzeuge : [neuesFahrzeug(0)]).slice(0, MAX_FAHRZEUGE)
  const trupps = wahl.trupps
    .map((t) => ({ name: t.funkrufname.trim(), fahrzeug: Math.min(Math.max(t.fahrzeug, 0), fahrzeuge.length - 1) }))
    .filter((t) => t.name)
  const alleTrupps = trupps.length > 0 ? trupps : [{ name: 'Trupp 1', fahrzeug: 0 }]
  const mehrereFahrzeuge = fahrzeuge.length > 1
  const objekt = wahl.objekt.trim() || GEMISCHT
  const gewaehlt = wahl.schwerpunkte.length > 0 ? wahl.schwerpunkte : [...schwerpunkte.slice(0, 2)]
  const kopf = wahl.feuerwehr.trim() ? `${wahl.feuerwehr.trim().toUpperCase()} / DREHBUCH / KARTE 01` : 'DREHBUCH / KARTE 01'
  const eineKarte = karten === 1
  const umfang = fahrzeuge.length >= 3 ? 'höchstens zwei DIN-A4-Seiten' : 'eine DIN-A4-Seite'

  const fahrzeugzeilen = fahrzeuge.map((f, i) => {
    const eigene = alleTrupps.filter((t) => t.fahrzeug === i).map((t) => t.name)
    return fahrzeugZeile(f, i, eigene)
  })

  const abschnitte = [
    `Du bist erfahrene Ausbilderin bzw. erfahrener Ausbilder für Atemschutz bei einer deutschen Feuerwehr. Erstelle ${eineKarte ? 'eine Drehbuchkarte' : `${karten} Drehbuchkarten`} für Übungen, mit denen wir vor allem die Atemschutzüberwachung und den Funkverkehr üben. ${eineKarte ? 'Die Karte soll' : 'Die Karten sollen'} realistisch sein, aber Spaß machen: klare Aufträge, überraschende Einlagen und viel Gelegenheit zum Funken.`,

    `Rahmen:
- Objekt: ${objekt === GEMISCHT ? (eineKarte ? 'frei wählbar, alltagsnah' : 'je Karte ein anderes Objekt und eine andere Lage (z. B. Keller, Werkstatt, Wohnung, Lagerhalle, Bürogebäude)') : objekt}
- Schwierigkeit: ${wahl.schwierigkeit}
- Fahrzeuge und Trupps:
${liste(fahrzeugzeilen, '  ')}${
      mehrereFahrzeuge
        ? `
- Jedes Fahrzeug hat eine eigene ASÜ und einen eigenen Zugang zum Objekt (paralleler Angriffsweg). Die Trupps melden sich bei der ASÜ ihres Fahrzeugs an und ab. So wird an allen ASÜ gleichzeitig gefunkt; die Meldungen sollen sich zeitlich abwechseln und gelegentlich überschneiden. Ein Fahrzeug rückt zuerst aus, das andere folgt.`
        : ''
    }
- Alle Trupps laufen gleichzeitig in ATrSim2. Einzelne Trupps dürfen trotzdem später nachrücken (anmelden, am Zugang warten, nach Freigabe anschließen).
- Schwerpunkte:
${liste(gewaehlt, '  ')}${wahl.besonderheiten.trim() ? `\n- Besonderheiten: ${wahl.besonderheiten.trim()}` : ''}`,

    `Die Luft wird nicht echt verbraucht. Die Trupps lesen ihre Drücke in der Simulation ATrSim2 ab (Druck je Person in Echtzeit, Trupp stoppt bei 0 bar). Gib deshalb keine Druckwerte vor, sondern schreibe „App-Druck melden“. Einlagen dürfen sich auf Drücke beziehen (z. B. „wenn ein Gerät unter 150 bar fällt …“).`,

    `Funk: Alle Funkrufnamen gelten im Einsatzstellenfunk (z. B. 2-m-Band oder TETRA im DMO), nicht im Funk zur Leitstelle. Macht der Einheitsführer die Atemschutzüberwachung selbst, sprechen die Trupps ihn mit seinem Funkrufnamen an. Hat er sie abgegeben, melden sich die Trupps bei der ASÜ mit deren Funkrufnamen an und ab, und die ASÜ fragt die Drücke ab und dokumentiert; Lagemeldungen, Einsatzziel und Rückweg gehen an den Einheitsführer. Wo das örtlich anders geregelt ist, nenne die gewählte Regel in der Hinweiszeile der Karte.`,

    `Funkregeln der Übung:
${liste([...(wahl.funkregeln.length > 0 ? wahl.funkregeln : []), 'Gegensprechen mit „… von …, kommen“, Meldungen kurz und vollständig'])}`,

    `Richte dich nach der FwDV 7 (Atemschutz) und dem üblichen Sprechfunkverkehr der Feuerwehr. Wo Länder oder Wehren üblicherweise abweichen, weise kurz darauf hin, statt etwas zu erfinden. Berücksichtige:
- Anmelden bei der ASÜ vor dem Einsatz, „angeschlossen“ am Zugang, Vorgehen mit App-Druck
- Lagemeldung beim Erreichen des Einsatzziels und bei Besonderheiten
- Rückzugsdruck: mindestens die doppelte Druckmenge, die für den Hinweg verbraucht wurde; der Trupp meldet den Beginn des Rückwegs, das geht an den Einheitsführer
- Rückkehr am Zugang und Abmelden; die ASÜ hält Drücke und Zeit fest`,

    `Platz: Jede Karte muss vollständig auf ${umfang} im Hochformat passen, ohne Überlauf. Das ist wichtiger als Ausführlichkeit. Deshalb:
- Tabellenzeilen in Stichworten, höchstens etwa zehn Wörter je Zeile
- Lage höchstens zwei kurze Sätze; Aufträge, Ausrückfolge mit Zugängen und Hinweiszeile je eine Zeile
- feste Blöcke unter der Tabelle je eine Zeile
- höchstens etwa ${fahrzeuge.length >= 3 ? 40 : 26} Tabellenzeilen; lieber weniger Einlagen als eine zweite Seite
- kleine Schrift (9 bis 10 pt), schmale Ränder, keine Leerzeilen
- Wenn sie nicht passt, kürze, bevor du sie ausgibst.`,

    `Aufbau jeder Karte:
1. Kopfzeile „${kopf}“ (fortlaufend nummeriert), darunter ein kurzer Titel
2. Lage in höchstens zwei kurzen Sätzen
3. Aufträge aller Trupps in einer Zeile
4. Ausrückfolge (welches Fahrzeug zuerst, welcher Trupp später nachrückt) und die Zugänge${mehrereFahrzeuge ? ' je Fahrzeug' : ''}
5. Hinweiszeile: ${mehrereFahrzeuge ? 'eigene ASÜ je Fahrzeug, ' : ''}Zeit ab erster Anmeldung, Zahl der Trupps, Funkregel der Übung
6. Zeittabelle mit einer Zeitspalte: Minuten ab der ersten Anmeldung (+0, +1, …); nach etwa ${dauer} Minuten sind alle Trupps zurück. Wird die Luft eines Trupps in ATrSim2 früher knapp, reagiert die ASÜ nach Lage. Danach ${mehrereFahrzeuge ? 'je Fahrzeug eine Spalte, im Kopf Fahrzeug und der Funkrufname, bei dem sich die Trupps melden' : 'eine Spalte für die ASÜ, im Kopf der Funkrufname, bei dem sich die Trupps melden'}. Jede Zeile nennt den Absender (Trupp, Gruppenführer oder Übungsleitung) und kurz, was gemeldet oder getan wird, z. B. „Angeschlossen am Zugang. Vorgehen und App-Druck melden.“ oder „Beide am Zugang zurück. Alle Namen nennen.“ Jeder Trupp durchläuft: Anmelden, angeschlossen, Vorgehen, Einsatzziel erreicht mit Lage und App-Druck, Rückweg, Rückkehr und Abmelden. Einlagen der Übungsleitung stehen als eigene Zeilen in der Spalte der betroffenen ASÜ.
7. Feste Blöcke unter der Tabelle:
   - „Bei 1/3 und 2/3 der erwarteten Einsatzzeit je Trupp: Die zuständige ASÜ funkt zum Trupp: ‚Druckkontrolle, bitte niedrigsten Druck melden, kommen.‘ Der Trupp liest die Werte in ATrSim2 ab. Die ASÜ bestätigt und trägt Zeit und Werte ein.“
   - „Nach Lage: Bei frühem Rückzug, Funkabbruch oder Notfall sofort reagieren und Folgezeilen zeitlich anpassen.“
   - „Optionaler Funkimpuls der Gruppenführung“ mit einem passenden Funkspruch, z. B. „Eigene Atemschutzüberwachung, welche Trupps sind drin und wo wurden sie zuletzt gemeldet?“
8. Fußzeile: Grundlagen FwDV 7 und die Seitenzahl`,

    `Ideen für Einlagen${eineKarte ? '' : ', verteilt auf die Karten, jede Karte mit eigenem Schwerpunkt'}: Gasflasche gefunden, vermisste Person gefunden, Verbindungstür zwischen den Angriffswegen (beide Trupps hören sich), Rauch zieht in einen anderen Bereich, Tür verschlossen, Funkabbruch mit Einsatz des Sicherheitstrupps, Ablösung mit Übergabe des offenen Auftrags an das andere Fahrzeug, absichtlich undeutlich gemeldeter Druck, zusätzlicher Kontrollauftrag für einen Trupp, der noch drin ist.`,

    wahl.mayday
      ? `Baue ${eineKarte ? 'in die Karte' : 'in genau eine Karte'} einen Atemschutznotfall ein:
- Zeile der Übungsleitung: vorab als Übung kennzeichnen und den Notfall verdeckt beim Trupp einspielen.
- Der Trupp setzt den Notruf ab: „Mayday, Mayday, Mayday, hier [Funkrufname], [Standort], [Lage], Mayday, kommen“.
- Erwartet werden: Quittieren durch den Einheitsführer, Funkdisziplin der übrigen Trupps, Einsatz des Sicherheitstrupps (Ersatz wird bereitgestellt), Rückzug oder Halt der anderen Trupps nach Lage, Dokumentation durch die ASÜ (Uhrzeit, letzter Standort und Druck), Rückmeldungen bis zur Rettung.
- Die Übung muss für alle Beteiligten jederzeit als Übung erkennbar bleiben und darf niemanden real gefährden.`
      : `Baue keinen Atemschutznotfall (Mayday) ein.`,

    wahl.anhang
      ? `Hänge nach den Karten einmal an: Musterfunksprüche für die wichtigsten Meldungen mit den Funkrufnamen von oben (Trupps, Einheitsführer, ASÜ), einen kurzen Beobachtungsbogen für die Übungsleitung (worauf bei ASÜ und Funk zu achten ist) und Fragen für die Nachbesprechung. Der Anhang hat höchstens eine DIN-A4-Seite.`
      : '',

    wahl.druck
      ? `Antworte auf Deutsch. Gib das ganze Drehbuch als ein zusammenhängendes, druckfertiges Dokument aus: ${eineKarte ? 'die Karte' : `alle Karten der Reihe nach, jede auf ${umfang === 'eine DIN-A4-Seite' ? 'einer eigenen DIN-A4-Seite' : 'höchstens zwei eigenen DIN-A4-Seiten'} (Hochformat, Seitenumbruch zwischen den Karten)`}${wahl.anhang ? ', danach der Anhang' : ''}. Es gibt keine getrennten Fassungen für Übungsleitung und Trupps: Alle Beteiligten dürfen das ganze Drehbuch sehen, auch die Einlagen der Übungsleitung stehen offen darin. Wenn du Dateien erzeugen kannst, erstelle das Drehbuch als PDF oder Word-Dokument; sonst gib es so aus, dass es sich direkt ausdrucken lässt (Tabellen, klare Seitenumbrüche).`
      : `Antworte auf Deutsch. Gib jede Karte als Tabelle aus, die ausgedruckt auf ${umfang} passt. Wenn du Dateien erzeugen kannst, erstelle zusätzlich ein PDF mit einer Karte pro Seite.`,
  ]

  return abschnitte.filter(Boolean).join('\n\n')
}
