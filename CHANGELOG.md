# Änderungen

Versionen nach dem Schema Haupt.Neben.Korrektur. ATrSim2 ist die Neuauflage von ATrSim und beginnt bei 2.0.0.

## 2.4.1 – noch nicht veröffentlicht

- Sprachwahl direkt neben der Überschrift „ATrSim2“ statt am Seitenende: eine aufklappbare Liste mit Flagge und
  Sprachname, auch per Tastatur bedienbar. Weitere Sprachen kommen einfach als neue Einträge dazu.
- Die Beschreibung öffnet sich über den Knopf „Was ist ATrSim2?“ in einem Dialog. Die Einrichtung bleibt dadurch
  übersichtlich. Auf dem Handy zeigt der Knopf nur ein „i“.

## 2.4.0 – 22.12.2026

- Kurze Beschreibung auf der Einrichtungsseite: was ATrSim2 kann und wofür es gedacht ist.
- Oberfläche in Deutsch, Englisch, Französisch und Spanisch. Die Sprache folgt dem Browser (sonst Englisch) und lässt
  sich unten auf der Seite umstellen. Nur eine ausdrücklich gewählte Sprache wird im Browser gespeichert.
- Die Szenario-Seite erstellt den Prompt in der gewählten Sprache. Der deutsche Prompt bleibt bei FwDV 7 und
  2-m-Band/TETRA; die anderen Sprachen verweisen allgemein auf die Atemschutz- und Funkregeln der eigenen Feuerwehr.
- Vorgabenamen („Trupp 1“, „Fahrzeug 1“) erscheinen in der jeweiligen Sprache. Gespeicherte deutsche Vorgabenamen
  werden übernommen.

## 2.3.0 – 22.12.2026

- Seite „Übungsszenario“ erstellt jetzt Drehbuchkarten: bis zu drei Fahrzeuge mit eigener Atemschutzüberwachung und
  eigenem Zugang, je Fahrzeug 1 bis 3 Trupps mit Funkrufnamen, eine Zeitspalte für die Übungsdauer, Funkregeln der
  Übung, mehrere Karten auf einmal, weitere Einlagen (Funkabbruch, Ablösung, undeutliche
  Meldungen) und ein abwählbarer Anhang mit Musterfunksprüchen.
- „Prompt kopieren“ funktioniert auch ohne https (z. B. selbst gehostet im eigenen Netz).
- Auswahl „Ganzes Drehbuch zum Ausdrucken“: die KI liefert alle Karten und den Anhang als ein Dokument, eine Karte pro
  DIN-A4-Seite, ohne getrennte Fassungen für Übungsleitung und Trupps.
- Der Prompt verlangt kompakte Karten: jede auf eine DIN-A4-Seite, bei drei Fahrzeugen höchstens zwei Seiten
  (Stichworte, begrenzte Zeilenzahl, kurze feste Blöcke, Anhang höchstens eine Seite).
- Je Fahrzeug Funkrufname des Einheitsführers und, wenn er die Atemschutzüberwachung abgibt (z. B. an Melder oder
  Maschinist), der Funkrufname der ASÜ. Gemeint sind Funkrufnamen im Einsatzstellenfunk (2-m-Band oder TETRA im DMO).
- Bis zu neun Trupps (drei Fahrzeuge mit je einer Überwachungstafel für drei Trupps). Gespeicherte Eingaben mit sechs
  Trupps bleiben erhalten.
- Knopf „Alles zurücksetzen“: in der Übung alle Trupps und die Übungszeit auf 0 (gleiche Personen, neu ausgeloste
  Flaschen), in der Einrichtung alle Eingaben auf den Anfang. Beides mit Rückfrage.
- In der Übung entfällt der Hinweis „nur für Ausbildung und Übung“ auf Handys im Querformat, damit die Kopfzeile in
  eine Zeile passt. In der Einrichtung steht er weiter.

## 2.2.0 – 21.12.2026

- Die Einrichtung zeigt oben nur noch die Überschrift ATrSim2, die Übungszeit erscheint erst in der Übung.
- Die Übungszeit startet automatisch mit dem ersten Trupp, wenn sie noch nicht gestartet wurde. Eine von Hand
  pausierte Übungszeit bleibt pausiert.
- Neue Seite „Übungsszenario“ (Link am Seitenende): erstellt einen Prompt für eine KI eurer Wahl, die daraus ein
  Übungsszenario für Atemschutzüberwachung und Funkverkehr macht, wahlweise mit Atemschutznotfall (Mayday).

## 2.1.0 – 21.12.2026

- Die offizielle Adresse zählt Besuche mit dem eigenen Besucherzähler von KeKo, ohne Cookies und ohne gespeicherte
  IP-Adressen. Gemeldet wird nur, ob die App geöffnet, eine Übung gestartet oder neu eingerichtet wurde.

## 2.0.1 – 21.12.2026

- Der Link „Datenschutz“ führt direkt zum Abschnitt über ATrSim2.

## 2.0.0 – 21.12.2026

Erste Fassung von ATrSim2.

- Übung einrichten: 1 bis 6 Trupps, ein Flaschentyp für alle, je Trupp Funkrufname, 2er- oder 3er-Trupp und Namen
  (zufällig vorbelegt oder selbst eingetragen)
- Gerätearten: 200 bar mit 2 Flaschen, 300 bar mit 6 l Stahl oder 6,8 l Composite, je 1 oder 2 Flaschen
- Luftverbrauch je Person zwischen 0,80 und 1,30 l/s, im Trupp unterschiedlich
- Anfangsdruck meist nah am Fülldruck, mit Ausreißern; etwa 6 % der Flaschen absichtlich zu niedrig gefüllt, ohne
  Warnung
- Flaschentausch vor dem Start, Start und Pause je Trupp, Einsatzzeit je Trupp, eigene Übungszeit
- Stopp des Trupps, sobald die erste Flasche leer ist
- Läuft bei gesperrtem Handy weiter und übersteht ein Neuladen
- Installierbar und offline nutzbar (PWA), neues Logo
