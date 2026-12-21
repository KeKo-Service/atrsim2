/**
 * Baut einen Prompt, mit dem sich eine Feuerwehr von einer KI ihrer Wahl ein Übungsszenario für die
 * Atemschutzüberwachung erstellen lässt. Reine Textfunktion: Die Anwendung sendet nichts an eine KI.
 */

export const objekte = [
  'Wohnhaus (Mehrfamilienhaus, Treppenraum)',
  'Kellerbrand',
  'Tiefgarage',
  'Gewerbe- oder Lagerhalle',
  'Schule oder Kindergarten',
  'Landwirtschaftliches Anwesen',
  'Werkstatt mit Gasflaschen',
] as const

export const schwierigkeiten = ['leicht', 'mittel', 'anspruchsvoll'] as const
export type Schwierigkeit = (typeof schwierigkeiten)[number]

export const schwerpunkte = [
  'Anmelden und Abmelden bei der Atemschutzüberwachung',
  'Druckabfragen und Rückzugsdruck',
  'Lagemeldungen und Funkdisziplin',
  'Menschenrettung und Personensuche',
  'Gasflaschen und andere Gefahrstoffe',
  'Brandbekämpfung und Wasserversorgung',
] as const

export interface SzenarioWahl {
  funkrufnamen: string[]
  objekt: string
  schwierigkeit: Schwierigkeit
  dauerMinuten: number
  schwerpunkte: string[]
  mayday: boolean
  besonderheiten: string
}

export function standardWahl(funkrufnamen: string[]): SzenarioWahl {
  return {
    funkrufnamen,
    objekt: objekte[0],
    schwierigkeit: 'mittel',
    dauerMinuten: 30,
    schwerpunkte: [...schwerpunkte.slice(0, 3)],
    mayday: false,
    besonderheiten: '',
  }
}

const liste = (eintraege: string[]) => eintraege.map((e) => `- ${e}`).join('\n')

export function baueSzenarioPrompt(wahl: SzenarioWahl): string {
  const namen = wahl.funkrufnamen.map((n) => n.trim()).filter(Boolean)
  const trupps = namen.length > 0 ? namen : ['Trupp 1']
  const dauer = Math.max(10, Math.round(wahl.dauerMinuten))
  const gewaehlt = wahl.schwerpunkte.length > 0 ? wahl.schwerpunkte : [...schwerpunkte.slice(0, 3)]

  const abschnitte = [
    `Du bist erfahrene Ausbilderin bzw. erfahrener Ausbilder für Atemschutz bei einer deutschen Feuerwehr. Erstelle ein Übungsszenario, mit dem wir vor allem die Atemschutzüberwachung und den Funkverkehr üben. Es soll realistisch sein, aber Spaß machen: mit überraschenden Einlagen, klaren Aufgaben für jede Rolle und Zeit zum Funken.`,

    `Rahmen der Übung:
- Objekt: ${wahl.objekt.trim() || objekte[0]}
- Schwierigkeit: ${wahl.schwierigkeit}
- Dauer: etwa ${dauer} Minuten
- Atemschutztrupps (${trupps.length}) mit diesen Funkrufnamen: ${trupps.join(', ')}
- Weitere Rollen: Übungsleitung, Einheitsführer (Gruppen- oder Zugführer), Atemschutzüberwachung${wahl.mayday ? ', Sicherheitstrupp' : ''}
- Schwerpunkte:
${liste(gewaehlt)}${wahl.besonderheiten.trim() ? `\n- Besonderheiten: ${wahl.besonderheiten.trim()}` : ''}`,

    `Die Luft wird nicht echt verbraucht. Die Trupps lesen ihre Behälterdrücke in der Simulation ATrSim2 ab (Druck je Person, läuft in Echtzeit, Trupp stoppt bei 0 bar). Gib deshalb keine festen Druckwerte vor, sondern schreibe in Funksprüchen und Tabellen Platzhalter wie [Druck aus ATrSim2]. Einlagen dürfen sich aber auf Drücke beziehen (z. B. „wenn ein Gerät unter 150 bar fällt …“).`,

    `Richte dich nach der FwDV 7 (Atemschutz) und dem üblichen Sprechfunkverkehr der Feuerwehr (Gegensprechen mit „… von …, kommen“). Wo Länder oder Wehren üblicherweise abweichen, weise kurz darauf hin, statt etwas zu erfinden. Berücksichtige insbesondere:
- Jeder Trupp meldet sich vor dem Einsatz bei der Atemschutzüberwachung an (Funkrufname, Truppstärke, Behälterdrücke) und meldet „angeschlossen“.
- Lagemeldungen beim Vorgehen, beim Erreichen des Einsatzziels und bei Besonderheiten.
- Die Atemschutzüberwachung erinnert nach einem und zwei Dritteln der zu erwartenden Einsatzzeit an die Behälterdrücke und fragt sie ab, wenn sich ein Trupp nicht meldet. Drücke und Uhrzeit werden festgehalten.
- Rückzugsdruck: mindestens die doppelte Druckmenge, die für den Hinweg verbraucht wurde. Der Trupp meldet das Antreten des Rückwegs; das geht an den Einheitsführer.
- Nach dem Einsatz meldet sich jeder Trupp ab; die Überwachung hält Drücke und Zeit fest.`,

    `Gliedere das Szenario so:
1. Lage und Übungsziel (kurz, so wie es die Übungsleitung vorliest)
2. Rollen und Funkrufnamen
3. Zeitplan in Minuten ab Übungsbeginn: wann welcher Trupp eingesetzt wird, mit Auftrag
4. Einlagekarten: 6 bis 10 kurze Karten, jede mit Zeitpunkt oder Auslöser, Empfänger (welcher Trupp oder welche Rolle), Text zum Vorlesen oder Aushändigen und der erwarteten Reaktion. Beispiele: Gasflasche gefunden, vermisste Person gefunden, Tür verschlossen, Funkloch im Keller, Schlauch verhakt, Sicht null, Truppmitglied klagt über Schwindel, Lagemeldung verlangt der Einheitsführer zur Unzeit.
5. Musterfunksprüche für die wichtigsten Meldungen (Anmelden, angeschlossen, Einsatzziel erreicht, Druckabfrage, Rückweg, Abmelden), mit den Funkrufnamen von oben
6. Beobachtungsbogen für die Übungsleitung: worauf bei der Atemschutzüberwachung und beim Funk zu achten ist
7. Fragen für die Nachbesprechung`,

    wahl.mayday
      ? `Baue genau einen Atemschutznotfall ein, als eigene Einlagekarte, die nur die Übungsleitung kennt:
- Ein Trupp setzt einen Notruf ab: „Mayday, Mayday, Mayday, hier [Funkrufname], [Standort], [Lage], Mayday, kommen“.
- Erwartet werden: Quittieren durch den Einheitsführer, Funkdisziplin der übrigen Trupps, sofortiger Einsatz des Sicherheitstrupps, Dokumentation durch die Atemschutzüberwachung (Uhrzeit, letzter bekannter Standort und Druck), Rückmeldungen bis zur Rettung.
- Beschreibe, wie die Übungsleitung den Notfall auslöst und wie sie ihn wieder beendet, und gib Prüfpunkte für die Nachbesprechung.
- Die Übung muss für alle Beteiligten jederzeit als Übung erkennbar bleiben und darf niemanden real gefährden.`
      : `Baue keinen Atemschutznotfall (Mayday) ein.`,

    `Antworte auf Deutsch, übersichtlich mit Überschriften, Tabellen für Zeitplan und Einlagekarten und so knapp, dass alles auf wenige Seiten passt.`,
  ]

  return abschnitte.join('\n\n')
}
