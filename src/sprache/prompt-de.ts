import type { PromptTexte } from '../logik/szenario'
import { liste } from './liste'

/** Deutsch: nach FwDV 7 und dem Sprechfunk der deutschen Feuerwehren */
export const promptDe: PromptTexte = {
  objekte: {
    gemischt: 'Je Karte ein anderes Objekt',
    wohnhaus: 'Wohnhaus (Mehrfamilienhaus, Treppenraum)',
    keller: 'Kellerbrand',
    tiefgarage: 'Tiefgarage',
    halle: 'Gewerbe- oder Lagerhalle',
    werkstatt: 'Werkstatt mit Gasflaschen',
    buero: 'Bürogebäude',
    schule: 'Schule oder Kindergarten',
    landwirtschaft: 'Landwirtschaftliches Anwesen',
  },
  schwierigkeiten: { leicht: 'leicht', mittel: 'mittel', anspruchsvoll: 'anspruchsvoll' },
  funkregeln: {
    niedrigsterDruck: 'Mindestens den niedrigsten Druck im Trupp melden',
    alleNamen: 'Bei An- und Abmeldung alle Namen nennen',
  },
  schwerpunkte: {
    druck: 'Druckabfragen und Rückzugsdruck',
    lage: 'Lagemeldungen und Funkdisziplin',
    rettung: 'Menschenrettung und Personensuche',
    gefahrstoffe: 'Gasflaschen und andere Gefahrstoffe',
    funkabbruch: 'Funkabbruch zu einem Trupp',
    abloesung: 'Ablösung und Übergabe eines offenen Auftrags',
    undeutlich: 'Undeutliche oder fehlende Meldungen',
  },
  fahrzeug: (n) => `Fahrzeug ${n}`,
  trupp: (n) => `Trupp ${n}`,
  fahrzeugZeile: (bezeichnung, ef, asue, trupps) =>
    `${bezeichnung}: ${ef ? `Einheitsführer „${ef}“` : 'der Einheitsführer'} ${
      asue
        ? `hat die Atemschutzüberwachung abgegeben an „${asue}“ (z. B. Melder oder Maschinist)`
        : 'macht die Atemschutzüberwachung selbst'
    }; Trupps: ${trupps.length > 0 ? trupps.join(', ') : 'keine'}`,

  abschnitte: (k) => {
    const kopf = k.feuerwehr ? `${k.feuerwehr} / DREHBUCH / KARTE 01` : 'DREHBUCH / KARTE 01'
    const umfang = k.zweiSeiten ? 'höchstens zwei DIN-A4-Seiten' : 'eine DIN-A4-Seite'
    return [
      `Du bist erfahrene Ausbilderin bzw. erfahrener Ausbilder für Atemschutz bei einer deutschen Feuerwehr. Erstelle ${k.eineKarte ? 'eine Drehbuchkarte' : `${k.karten} Drehbuchkarten`} für Übungen, mit denen wir vor allem die Atemschutzüberwachung und den Funkverkehr üben. ${k.eineKarte ? 'Die Karte soll' : 'Die Karten sollen'} realistisch sein, aber Spaß machen: klare Aufträge, überraschende Einlagen und viel Gelegenheit zum Funken.`,

      `Rahmen:
- Objekt: ${k.objekt ?? (k.eineKarte ? 'frei wählbar, alltagsnah' : 'je Karte ein anderes Objekt und eine andere Lage (z. B. Keller, Werkstatt, Wohnung, Lagerhalle, Bürogebäude)')}
- Schwierigkeit: ${k.schwierigkeit}
- Fahrzeuge und Trupps:
${liste(k.fahrzeugzeilen, '  ')}${
        k.mehrereFahrzeuge
          ? `
- Jedes Fahrzeug hat eine eigene ASÜ und einen eigenen Zugang zum Objekt (paralleler Angriffsweg). Die Trupps melden sich bei der ASÜ ihres Fahrzeugs an und ab. So wird an allen ASÜ gleichzeitig gefunkt; die Meldungen sollen sich zeitlich abwechseln und gelegentlich überschneiden. Ein Fahrzeug rückt zuerst aus, das andere folgt.`
          : ''
      }
- Alle Trupps laufen gleichzeitig in ATrSim2. Einzelne Trupps dürfen trotzdem später nachrücken (anmelden, am Zugang warten, nach Freigabe anschließen).
- Schwerpunkte:
${liste(k.schwerpunkte, '  ')}${k.besonderheiten ? `\n- Besonderheiten: ${k.besonderheiten}` : ''}`,

      `Die Luft wird nicht echt verbraucht. Die Trupps lesen ihre Drücke in der Simulation ATrSim2 ab (Druck je Person in Echtzeit, Trupp stoppt bei 0 bar). Gib deshalb keine Druckwerte vor, sondern schreibe „App-Druck melden“. Einlagen dürfen sich auf Drücke beziehen (z. B. „wenn ein Gerät unter 150 bar fällt …“).`,

      `Funk: Alle Funkrufnamen gelten im Einsatzstellenfunk (z. B. 2-m-Band oder TETRA im DMO), nicht im Funk zur Leitstelle. Macht der Einheitsführer die Atemschutzüberwachung selbst, sprechen die Trupps ihn mit seinem Funkrufnamen an. Hat er sie abgegeben, melden sich die Trupps bei der ASÜ mit deren Funkrufnamen an und ab, und die ASÜ fragt die Drücke ab und dokumentiert; Lagemeldungen, Einsatzziel und Rückweg gehen an den Einheitsführer. Wo das örtlich anders geregelt ist, nenne die gewählte Regel in der Hinweiszeile der Karte.`,

      `Funkregeln der Übung:
${liste([...k.funkregeln, 'Gegensprechen mit „… von …, kommen“, Meldungen kurz und vollständig'])}`,

      `Richte dich nach der FwDV 7 (Atemschutz) und dem üblichen Sprechfunkverkehr der Feuerwehr. Wo Länder oder Wehren üblicherweise abweichen, weise kurz darauf hin, statt etwas zu erfinden. Berücksichtige:
- Anmelden bei der ASÜ vor dem Einsatz, „angeschlossen“ am Zugang, Vorgehen mit App-Druck
- Lagemeldung beim Erreichen des Einsatzziels und bei Besonderheiten
- Rückzugsdruck: mindestens die doppelte Druckmenge, die für den Hinweg verbraucht wurde; der Trupp meldet den Beginn des Rückwegs, das geht an den Einheitsführer
- Rückkehr am Zugang und Abmelden; die ASÜ hält Drücke und Zeit fest`,

      `Platz: Jede Karte muss vollständig auf ${umfang} im Hochformat passen, ohne Überlauf. Das ist wichtiger als Ausführlichkeit. Deshalb:
- Tabellenzeilen in Stichworten, höchstens etwa zehn Wörter je Zeile
- Lage höchstens zwei kurze Sätze; Aufträge, Ausrückfolge mit Zugängen und Hinweiszeile je eine Zeile
- feste Blöcke unter der Tabelle je eine Zeile
- höchstens etwa ${k.zweiSeiten ? 40 : 26} Tabellenzeilen; lieber weniger Einlagen als eine zweite Seite
- kleine Schrift (9 bis 10 pt), schmale Ränder, keine Leerzeilen
- Wenn sie nicht passt, kürze, bevor du sie ausgibst.`,

      `Aufbau jeder Karte:
1. Kopfzeile „${kopf}“ (fortlaufend nummeriert), darunter ein kurzer Titel
2. Lage in höchstens zwei kurzen Sätzen
3. Aufträge aller Trupps in einer Zeile
4. Ausrückfolge (welches Fahrzeug zuerst, welcher Trupp später nachrückt) und die Zugänge${k.mehrereFahrzeuge ? ' je Fahrzeug' : ''}
5. Hinweiszeile: ${k.mehrereFahrzeuge ? 'eigene ASÜ je Fahrzeug, ' : ''}Zeit ab erster Anmeldung, Zahl der Trupps, Funkregel der Übung
6. Zeittabelle mit einer Zeitspalte: Minuten ab der ersten Anmeldung (+0, +1, …); nach etwa ${k.dauer} Minuten sind alle Trupps zurück. Wird die Luft eines Trupps in ATrSim2 früher knapp, reagiert die ASÜ nach Lage. Danach ${k.mehrereFahrzeuge ? 'je Fahrzeug eine Spalte, im Kopf Fahrzeug und der Funkrufname, bei dem sich die Trupps melden' : 'eine Spalte für die ASÜ, im Kopf der Funkrufname, bei dem sich die Trupps melden'}. Jede Zeile nennt den Absender (Trupp, Gruppenführer oder Übungsleitung) und kurz, was gemeldet oder getan wird, z. B. „Angeschlossen am Zugang. Vorgehen und App-Druck melden.“ oder „Beide am Zugang zurück. Alle Namen nennen.“ Jeder Trupp durchläuft: Anmelden, angeschlossen, Vorgehen, Einsatzziel erreicht mit Lage und App-Druck, Rückweg, Rückkehr und Abmelden. Einlagen der Übungsleitung stehen als eigene Zeilen in der Spalte der betroffenen ASÜ.
7. Feste Blöcke unter der Tabelle:
   - „Bei 1/3 und 2/3 der erwarteten Einsatzzeit je Trupp: Die zuständige ASÜ funkt zum Trupp: ‚Druckkontrolle, bitte niedrigsten Druck melden, kommen.‘ Der Trupp liest die Werte in ATrSim2 ab. Die ASÜ bestätigt und trägt Zeit und Werte ein.“
   - „Nach Lage: Bei frühem Rückzug, Funkabbruch oder Notfall sofort reagieren und Folgezeilen zeitlich anpassen.“
   - „Optionaler Funkimpuls der Gruppenführung“ mit einem passenden Funkspruch, z. B. „Eigene Atemschutzüberwachung, welche Trupps sind drin und wo wurden sie zuletzt gemeldet?“
8. Fußzeile: Grundlagen FwDV 7 und die Seitenzahl`,

      `Ideen für Einlagen${k.eineKarte ? '' : ', verteilt auf die Karten, jede Karte mit eigenem Schwerpunkt'}: Gasflasche gefunden, vermisste Person gefunden, Verbindungstür zwischen den Angriffswegen (beide Trupps hören sich), Rauch zieht in einen anderen Bereich, Tür verschlossen, Funkabbruch mit Einsatz des Sicherheitstrupps, Ablösung mit Übergabe des offenen Auftrags an das andere Fahrzeug, absichtlich undeutlich gemeldeter Druck, zusätzlicher Kontrollauftrag für einen Trupp, der noch drin ist.`,

      k.mayday
        ? `Baue ${k.eineKarte ? 'in die Karte' : 'in genau eine Karte'} einen Atemschutznotfall ein:
- Zeile der Übungsleitung: vorab als Übung kennzeichnen und den Notfall verdeckt beim Trupp einspielen.
- Der Trupp setzt den Notruf ab: „Mayday, Mayday, Mayday, hier [Funkrufname], [Standort], [Lage], Mayday, kommen“.
- Erwartet werden: Quittieren durch den Einheitsführer, Funkdisziplin der übrigen Trupps, Einsatz des Sicherheitstrupps (Ersatz wird bereitgestellt), Rückzug oder Halt der anderen Trupps nach Lage, Dokumentation durch die ASÜ (Uhrzeit, letzter Standort und Druck), Rückmeldungen bis zur Rettung.
- Die Übung muss für alle Beteiligten jederzeit als Übung erkennbar bleiben und darf niemanden real gefährden.`
        : `Baue keinen Atemschutznotfall (Mayday) ein.`,

      k.anhang
        ? `Hänge nach den Karten einmal an: Musterfunksprüche für die wichtigsten Meldungen mit den Funkrufnamen von oben (Trupps, Einheitsführer, ASÜ), einen kurzen Beobachtungsbogen für die Übungsleitung (worauf bei ASÜ und Funk zu achten ist) und Fragen für die Nachbesprechung. Der Anhang hat höchstens eine DIN-A4-Seite.`
        : '',

      k.druck
        ? `Antworte auf Deutsch. Gib das ganze Drehbuch als ein zusammenhängendes, druckfertiges Dokument aus: ${k.eineKarte ? 'die Karte' : `alle Karten der Reihe nach, jede auf ${k.zweiSeiten ? 'höchstens zwei eigenen DIN-A4-Seiten' : 'einer eigenen DIN-A4-Seite'} (Hochformat, Seitenumbruch zwischen den Karten)`}${k.anhang ? ', danach der Anhang' : ''}. Es gibt keine getrennten Fassungen für Übungsleitung und Trupps: Alle Beteiligten dürfen das ganze Drehbuch sehen, auch die Einlagen der Übungsleitung stehen offen darin. Wenn du Dateien erzeugen kannst, erstelle das Drehbuch als PDF oder Word-Dokument; sonst gib es so aus, dass es sich direkt ausdrucken lässt (Tabellen, klare Seitenumbrüche).`
        : `Antworte auf Deutsch. Gib jede Karte als Tabelle aus, die ausgedruckt auf ${umfang} passt. Wenn du Dateien erzeugen kannst, erstelle zusätzlich ein PDF mit einer Karte pro Seite.`,
    ]
  },
}
