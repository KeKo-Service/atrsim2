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

export const flaschenwahl = [
  { wert: 'beide', text: '1 und 2 Flaschen' },
  { wert: 'eine', text: '1 Flasche' },
  { wert: 'zwei', text: '2 Flaschen' },
] as const
export type Flaschen = (typeof flaschenwahl)[number]['wert']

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
  /** Bis alle Trupps mit 1 Flasche zurück sind, in Minuten */
  dauerMinuten: number
  flaschen: Flaschen
  fahrzeuge: Fahrzeug[]
  trupps: SzenarioTrupp[]
  /** So viele Trupps laufen gleichzeitig in ATrSim2 */
  gleichzeitig: number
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

export function standardWahl(funkrufnamen: string[], flaschen: Flaschen = 'beide'): SzenarioWahl {
  const fahrzeuge = [neuesFahrzeug(0), neuesFahrzeug(1)]
  const namen = funkrufnamen.length > 0 ? funkrufnamen : ['Trupp 1', 'Trupp 2', 'Trupp 3']
  return {
    feuerwehr: '',
    karten: 1,
    objekt: GEMISCHT,
    schwierigkeit: 'mittel',
    dauerMinuten: 30,
    flaschen,
    fahrzeuge,
    trupps: namen.map((funkrufname, i) => ({ funkrufname, fahrzeug: i % fahrzeuge.length })),
    gleichzeitig: namen.length,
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
  const einheitsfuehrer = ef ? `Einheitsführer „${ef}“` : `Einheitsführer ${bezeichnung}`
  const asue = f.asue.trim()
  const ueberwachung = asue
    ? `hat die Atemschutzüberwachung abgegeben an „${asue}“ (z. B. Melder oder Maschinist)`
    : 'macht die Atemschutzüberwachung selbst'
  return `${bezeichnung}: ${einheitsfuehrer} ${ueberwachung}; Trupps: ${trupps.length > 0 ? trupps.join(', ') : 'keine'}`
}

function zeitspalten(flaschen: Flaschen, dauer: number): string {
  const lang = Math.round(dauer * 1.5)
  if (flaschen === 'eine') return `eine Zeitspalte „1 Fl.“ für Geräte mit 1 Flasche (alle Trupps nach etwa ${dauer} Minuten zurück)`
  if (flaschen === 'zwei') return `eine Zeitspalte „2 Fl.“ für Geräte mit 2 Flaschen (alle Trupps nach etwa ${lang} Minuten zurück)`
  return `zwei Zeitspalten „1 Fl.“ und „2 Fl.“: dieselben Zeilen einmal für Geräte mit 1 Flasche (alle Trupps nach etwa ${dauer} Minuten zurück) und einmal für 2 Flaschen, dort entsprechend später (etwa ${lang} Minuten), weil die Luft länger reicht. Die ersten Anmeldungen haben in beiden Spalten dieselbe Zeit`
}

export function baueSzenarioPrompt(wahl: SzenarioWahl): string {
  const karten = begrenze(wahl.karten, 1, MAX_KARTEN)
  const dauer = begrenze(wahl.dauerMinuten, 10, 180)
  const fahrzeuge = (wahl.fahrzeuge.length > 0 ? wahl.fahrzeuge : [neuesFahrzeug(0)]).slice(0, MAX_FAHRZEUGE)
  const trupps = wahl.trupps
    .map((t) => ({ name: t.funkrufname.trim(), fahrzeug: Math.min(Math.max(t.fahrzeug, 0), fahrzeuge.length - 1) }))
    .filter((t) => t.name)
  const alleTrupps = trupps.length > 0 ? trupps : [{ name: 'Trupp 1', fahrzeug: 0 }]
  const gleichzeitig = begrenze(wahl.gleichzeitig, 1, alleTrupps.length)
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
- In ATrSim2 ${gleichzeitig === 1 ? 'läuft höchstens ein Trupp' : `laufen höchstens ${gleichzeitig} Trupps`} gleichzeitig.${gleichzeitig < alleTrupps.length ? ' Weitere Trupps melden sich an, warten am Zugang und schließen erst „nach Freigabe und freiem App-Platz“ an, wenn ein anderer Trupp zurück ist.' : ''}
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
5. Hinweiszeile: ${mehrereFahrzeuge ? 'eigene ASÜ je Fahrzeug, ' : ''}Zeit ab erster Anmeldung, Zahl der Trupps und wie viele gleichzeitig in der App, Funkregel der Übung
6. Zeittabelle mit ${zeitspalten(wahl.flaschen, dauer)}. Zeiten als Minuten ab der ersten Anmeldung (+0, +1, …). Danach ${mehrereFahrzeuge ? 'je Fahrzeug eine Spalte, im Kopf Fahrzeug und der Funkrufname, bei dem sich die Trupps melden' : 'eine Spalte für die ASÜ, im Kopf der Funkrufname, bei dem sich die Trupps melden'}. Jede Zeile nennt den Absender (Trupp, Gruppenführer oder Übungsleitung) und kurz, was gemeldet oder getan wird, z. B. „Angeschlossen am Zugang. Vorgehen und App-Druck melden.“ oder „Beide am Zugang zurück. Alle Namen nennen.“ Jeder Trupp durchläuft: Anmelden, angeschlossen, Vorgehen, Einsatzziel erreicht mit Lage und App-Druck, Rückweg, Rückkehr und Abmelden. Einlagen der Übungsleitung stehen als eigene Zeilen in der Spalte der betroffenen ASÜ.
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
