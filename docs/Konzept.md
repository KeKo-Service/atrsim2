# Konzept ATrSim2

Stand: 15.12.2026 · Status: **abgestimmt am 15.12.2026**, alle Annahmen bestätigt

## 1. Zweck und Rahmen

ATrSim2 ist die Neuauflage eines vorhandenen Programms (Screenshots in `docs/altprogramm/`). Es simuliert den
Luftverbrauch von bis zu drei Atemschutztrupps in Echtzeit, für Ausbildung und Übung, z. B. der
Atemschutzüberwachung.

- Der Hinweis „Nur für Ausbildung und Übung“ steht dauerhaft sichtbar in der
  Anwendung.
- Öffentlich, ohne Anmeldung, Benutzerkonten, Server-Datenbank und Cookies. Seit 21.12.2026 zählt die offizielle
  Adresse Besuche mit dem Besucherzähler des KeKo App-Admin (ohne Cookies, ohne gespeicherte IP-Adressen).
- Vor allem für das Handy im Querformat, auch für Tablet und PC. Offline nutzbar (PWA).
- Oberfläche in Deutsch, Englisch, Französisch und Spanisch; Zahlen im Format der Sprache.

## 2. Befund aus dem Altprogramm

Direkt zu sehen:

- Die Geräteart ist erst nach Wahl der Truppstärke bedienbar, „Weiter“ erst nach Wahl der Geräteart.
- Im Einsatz sind die Knöpfe für die Truppstärke gesperrt, „Zurücksetzen“ ist aktiv.
- Beim Flaschentausch ändern sich nur Druck und Luftmenge (268 → 308 bar). Name und Verbrauch bleiben gleich.
- Der Anfangsdruck kann auch **über** dem Fülldruck liegen (308 bar).
- Beide Karten sind rot, obwohl 294 bar in Ordnung und 268 bar zu niedrig ist. Auch nach dem Tausch auf 308 bar bleibt
  die Karte rot. Die Farbe zeigt also nicht den falschen Anfangsdruck an.

Nachgerechnet:

| Druck | angezeigt | 6 l × Druck | Faktor | 6 l × Druck ÷ 1,08 |
|---:|---:|---:|---:|---:|
| 294 bar | 1633 l | 1764 l | 0,9257 | 1633,3 l |
| 268 bar | 1489 l | 1608 l | 0,9260 | 1488,9 l |
| 308 bar | 1711 l | 1848 l | 0,9259 | 1711,1 l |

- **Luftmenge:** Alle drei Werte passen zu einer Division durch **1,08**. Ein Faktor von 0,926 ergäbe gerundet
  dieselben Zahlen; welche Schreibweise das alte Programm nutzt, ist nicht zu unterscheiden.
- **Balken:** Ausgemessen entspricht ein voller Balken etwa **330 bar**, also 110 % des Fülldrucks.

Aus den Screenshots nicht erkennbar: Verhalten nach dem Start, 3er-Trupp, 200-bar-Gerät, Zweiflaschengeräte und
Warnstufen.

## 3. Ablauf

Oben steht die **Übungszeit** mit eigenem Start, Pause und Zurücksetzen. Sie ist von den Trupps unabhängig.

**Einrichtung** (seit 18.12.2026, ersetzt die Auswahl je Trupp aus dem Altprogramm):

1. Anzahl Trupps, 1 bis 6.
2. Flaschentyp, einer für die ganze Übung.
3. Je Trupp: Funkrufname (vorbelegt mit „Trupp 1“ usw.), 2er- oder 3er-Trupp und die Namen. Die Namen sind zufällig
   vorbelegt und lassen sich mit echten Namen überschreiben oder neu würfeln. Leere Felder erhalten beim Start einen
   Zufallsnamen, ein leerer Funkrufname wird zu „Trupp n“.
4. „Übung starten“.

**Einsatz**, je Trupp unabhängig:

1. **Bereit:** Verbrauch und Anfangsdrücke sind ausgewürfelt, die Uhr steht. Flaschentausch ist möglich.
2. **Läuft:** Nach „Start“ sinkt der Druck laufend. Flaschentausch ist ab jetzt nicht mehr möglich.
3. **Pause:** Der Druck bleibt stehen, „Start“ setzt fort.
4. **Beendet:** Sobald die erste Flasche im Trupp leer ist (0 bar), stoppt der ganze Trupp.
5. **Zurücksetzen:** neuer Durchgang mit denselben Personen und demselben Verbrauch, aber frischen Flaschen. Läuft der
   Trupp, fragt die Anwendung kurz nach.

„Neue Übung“ im Kopf führt zurück zur Einrichtung; die Eingaben bleiben erhalten. Bis zu drei Trupps stehen
nebeneinander, vier als zwei mal zwei, fünf und sechs in zwei Reihen zu drei, sieben bis neun in drei Reihen zu drei. Im Hochformat stehen sie untereinander.
Eingetragene Namen bleiben nur im Browser-Tab (`sessionStorage`) und werden nirgends übertragen.

Kopf je Trupp: Funkrufname und Truppstärke. Karte je Truppmitglied: Funktion (`TrpFü` bzw. `Trupp`), Name, Druck in bar, Verbrauch Q in l/s, verfügbare Luft in
Litern, Füllstandsbalken und Pfeil für den Flaschentausch.

Unter Start und Pause steht die **Einsatzzeit** des Trupps. Sie zählt ab dem ersten Start, hält in der Pause an und
bleibt am Ende stehen. Zeiten erscheinen als `mm:ss`, ab einer Stunde als `h:mm:ss`.

Die rote Kartenfarbe bedeutet nur: Trupp ist einsatzbereit bzw. die Zeit läuft. In Pause und nach dem Ende sind die
Karten grau. Die Farbe sagt nichts über den Druck aus.
Warnstufen gibt es nicht, auch keinen Restdruckwarner.

Der Flaschentyp steht im Kopf neben der Übungszeit. Im Handy-Querformat stehen Einsatzzeit und „Zurücksetzen“
nebeneinander, damit drei Karten ohne Scrollen passen.

## 4. Rechenmodell

### Gerätearten

Eine Liste in einer Datei; eine neue Geräteart ist ein neuer Eintrag.

| Anzeige | Fülldruck | Volumen je Flasche | Flaschen |
|---|---:|---:|---:|
| 200 bar – 2 Flaschen | 200 bar | 4 l | 2 |
| 300 bar – 6 l Stahl – 1 Flasche | 300 bar | 6 l | 1 |
| 300 bar – 6 l Stahl – 2 Flaschen | 300 bar | 6 l | 2 |
| 300 bar – 6,8 l Composite – 1 Flasche | 300 bar | 6,8 l | 1 |
| 300 bar – 6,8 l Composite – 2 Flaschen | 300 bar | 6,8 l | 2 |

Bei zwei Flaschen gilt ein gemeinsamer Druck; das Volumen verdoppelt sich. Stahl und Composite
unterscheiden sich in der Rechnung durch ihr Volumen (6 l bzw. 6,8 l).

### Formeln

```
Luft [l]        = Volumen × Flaschenzahl × Druck ÷ Korrekturfaktor
Druck(t) [bar]  = Anfangsdruck − Q × t × Korrekturfaktor ÷ (Volumen × Flaschenzahl)      mindestens 0
Balken [%]      = Druck ÷ (1,1 × Fülldruck)
```

Der Korrekturfaktor beträgt 1,08 bei 300-bar-Geräten (wie im Altprogramm) und 1,01 bei 200-bar-Geräten (Lernunterlage
der Landesfeuerwehrschule Hessen; sie nennt für 300 bar etwa 1,1).

`t` ist die Laufzeit in Sekunden ohne Pausen. Gerechnet wird ungerundet, gerundet erst in der Anzeige.

Beispiel mit den Werten aus dem Screenshot (6 l, 1 Flasche):

| Person | Anfangsdruck | Q | Druckabfall | 55 bar nach | leer nach |
|---|---:|---:|---:|---:|---:|
| TrpFü | 294 bar | 1,28 l/s | 13,8 bar/min | 17,3 min | 21,3 min |
| Trupp | 268 bar | 0,81 l/s | 8,7 bar/min | 24,3 min | 30,6 min |

Der Truppführer bestimmt hier den Rückzug, obwohl er mit mehr Druck beginnt.

**Zur Realgas-Korrektur:** Luft lässt sich bei hohem Druck schlechter verdichten als ein ideales Gas, die Flasche
enthält also weniger als Volumen × Druck. Die Größenordnung des Faktors passt dazu. Er ist aber eine Vereinfachung: Die
tatsächliche Abweichung hängt vom Druck ab, ist bei 300 bar größer und bei 200 bar deutlich kleiner. Ein fester Faktor
lässt den Druck gleichmäßig sinken und ist leicht nachzurechnen.

### Zufallswerte

Alle Grenzen stehen zentral in einer Konfigurationsdatei, nicht in der Oberfläche.

| Größe | Wert |
|---|---|
| Verbrauch Q | 0,80 bis 1,30 l/s in Schritten von 0,01; im Trupp nie doppelt, Mindestabstand 0,05 l/s; je Person konstant |
| Anfangsdruck, 80 % der Flaschen | üblicher Bereich, Fülldruck ± 3 %: 291 bis 309 bar bzw. 194 bis 206 bar |
| Anfangsdruck, 14 % der Flaschen | zulässiger Ausreißer: 270 bis 290 oder 310 bis 330 bar bzw. 180 bis 193 oder 207 bis 220 bar |
| Anfangsdruck, 6 % der Flaschen | zu niedrig: 260 bis 269 bar bzw. 173 bis 179 bar |
| Namen | Vorschlag aus Vor- und Nachname getrennt aus eingebauten Listen, über alle Trupps ohne Doppelung; überschreibbar |

Gewürfelt wird je Person, gleichmäßig verteilt innerhalb des Bereichs, in ganzen bar. Beim Flaschentausch wird genauso
gewürfelt. Zu niedrig heißt: unter 90 % des Fülldrucks (270 bzw. 180 bar).
Ein zu niedriger Anfangsdruck wird **nirgends** angezeigt, markiert oder gemeldet.

Der Balken ist wie im Altprogramm bei 110 % des Fülldrucks voll, also bei 330 bzw. 220 bar.

### Zeit

Der Druck wird aus der vergangenen Zeit berechnet, nicht aus gezählten Schritten. Browser bremsen Seiten im Hintergrund;
so stimmt der Druck trotzdem, sobald die Seite wieder sichtbar ist.
Bei gesperrtem Handy läuft die Simulation weiter. Der Stand liegt nur lokal im Browser-Tab (`sessionStorage`, kein
Cookie) und übersteht ein Neuladen.

## 5. Technik

Vorschlag: statische Web-App mit **Vite, React und TypeScript**, ohne Backend.

| | Vorteile | Nachteile |
|---|---|---|
| **Vite + React + TypeScript** (Empfehlung) | verbreitet, gut wartbar, typgeprüfte Rechenlogik, Ergebnis sind reine Dateien für jeden Webspace | Build-Schritt, regelmäßige Paketpflege |
| Reines HTML/JavaScript | keine Pakete, kein Build | Zustand von drei Trupps mit bis zu neun Karten von Hand pflegen, fehleranfälliger |
| Native App | voller Gerätezugriff | App-Stores, getrennte Plattformen, für diesen Umfang zu viel |

Pakete, freigegeben am 15.12.2026:

- Laufzeit: `react`, `react-dom`
- Entwicklung: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`,
  `vite-plugin-pwa` (erst in Paket 3)
- Node 26 (aktuelle LTS-Version), festgelegt in `.nvmrc`
- Bewusst nicht: UI-Bibliothek, Zustandsbibliothek, CSS-Framework, Router. Auch Schriften und Symbole werden nicht von
  fremden Servern geladen.

Aufbau:

```
src/
  logik/          reine Rechenlogik ohne React und ohne Browser-Zugriff, mit Unit-Tests
    geraete.ts      Liste der Gerätearten
    konfiguration.ts Grenzen der Zufallswerte, Balken
    luft.ts         Druck, Luftmenge, Balken
    zufall.ts       Namen, Verbrauch, Anfangsdruck (Zufallsquelle austauschbar)
    uhr.ts          Stoppuhr für Einsatz- und Übungszeit
    planung.ts      Einrichtung der Übung
    trupp.ts        Zustände Bereit → Läuft ⇄ Pause → Beendet
  oberflaeche/    React-Komponenten: Einrichtung, Truppspalte, Einsatz, Karte, Übungsuhr
```

Zeit und Zufall werden der Logik übergeben. So sind Tests wiederholbar und müssen nicht warten.

## 6. Paketplan

Jedes Paket ist ein eigener Feature-Branch mit Pull Request. Zusammenführen und Bereitstellen nur durch den Nutzer bzw.
auf seine Anweisung.

| Paket | Inhalt | Fertig, wenn |
|---|---|---|
| 0 | Konzept und Screenshots (dieser Branch) | Fragen beantwortet, Konzept freigegeben |
| 1 | Projektgerüst und Rechenlogik mit Unit-Tests | Screenshot-Werte (1633, 1489, 1711 l) und alle Grenzen sind durch Tests belegt |
| 2 | Oberfläche: Auswahl, Einsatz, Start/Pause, Tausch, Zurücksetzen, Übungshinweis | kompletter Ablauf mit drei Trupps im Handy-Querformat, auf Tablet und PC geprüft |
| 3 | PWA: installierbar und offline | startet nach dem ersten Laden ohne Netz |
| 4 | Veröffentlichung: Repository öffentlich, MIT-Lizenz, GitHub Pages unter atrsim2.keko-service.de | Seite unter HTTPS erreichbar, installierbar |
| 5 | Google Play Store als Trusted Web Activity | Eintrag im Play Store |

## 7. Noch offen

- Datenschutzerklärung auf keko-service.de um GitHub Pages als Hoster ergänzen.
- Play Store: Entwicklerkonto bei Google Play. Die Bestätigungsdatei (`/.well-known/assetlinks.json`) liegt dann im
  Hauptverzeichnis von atrsim2.keko-service.de.

## 8. Entscheidungen

Vom 15.12.2026, soweit nicht anders angegeben:

- 200-bar-Flaschen haben 4 l. Die Luftmenge richtet sich nach Flaschenvolumen und zufällig gewähltem Druck.
- Rot zeigt nur an, dass der Trupp einsatzbereit ist bzw. die Zeit läuft.
- Keine Warnstufen. Bei 0 bar stoppt die Simulation.
- Anfangsdruck je Person zufällig. Grenzen am 16.12.2026 von ± 15 % auf 260 bis 330 bar geändert, 200 bar im gleichen
  Verhältnis.
- Kein Flaschentausch nach dem Start; dafür den Trupp zurücksetzen.
- Kein Zeitraffer, kein Rückzugsdruck. Einsatzzeit je Trupp und Übungszeit am 16.12.2026 ergänzt.
- Simulation läuft bei gesperrtem Handy weiter und übersteht ein Neuladen.
- Pakete aus Abschnitt 5 freigegeben.
- Neueste stabile Node-Version verwenden.
- Fester Korrekturfaktor je Geräteart: 1,08 bei 300 bar, seit 16.12.2026 1,01 bei 200 bar.
- Bei 0 bar stoppt der ganze Trupp, nicht nur die betroffene Person.
- Verbrauch je Person konstant, 0,80 bis 1,30 l/s, im Trupp mindestens 0,05 l/s Unterschied.
- 16.12.2026: Der Zusatz „kein Einsatzmittel für den Ernstfall“ entfällt in der Anwendung.
- 16.12.2026: Ausreißer beim Anfangsdruck nur noch bei etwa 20 % der Flaschen, sonst nah am Fülldruck. Davon 6 % aller
  Flaschen unter der 90-%-Grenze.
- 18.12.2026: Übung vorab einrichten, bis zu 6 Trupps, ein Flaschentyp für alle, echte Namen und Funkrufnamen möglich.
- 21.12.2026: Veröffentlichung als Open Source im bestehenden Repository, MIT-Lizenz, Urheber KeKo-Service,
  Impressum und Datenschutz von keko-service.de. Screenshots des Altprogramms bleiben, es ist nicht mehr erhältlich.
- 21.12.2026: Offizielle Adresse atrsim2.keko-service.de. Selbst hosten ist erlaubt; Impressum und Datenschutz sind
  beim Bauen einstellbar und fehlen ohne Angabe.
- 21.12.2026: Logo im Stil des Altprogramms neu gezeichnet (Schriftzug ATrSim2, vereinfachtes Atemschutzgerät),
  Quelle `docs/logo/atrsim2.svg`, Symbole mit `scripts/symbole.mjs`.
- 21.12.2026: Versionen Haupt.Neben.Korrektur, beginnend bei 2.0.0, erhöht nur vor einer Bereitstellung, mit
  `CHANGELOG.md` und Markierung in Git. Version am Seitenende, Commit nur in `version.json`.
- 21.12.2026: Nutzung zählen mit dem Besucherzähler des KeKo App-Admin (`counter.js`, keine Cookies, keine
  gespeicherten IP-Adressen). Gemeldet werden nur die Ansichten `/` (geöffnet), `/uebung` (Übung gestartet) und
  `/einrichtung` (neue Übung), seit 2.2.0 auch `/szenario.html`, nie Namen, Funkrufnamen oder Werte. Eingebunden nur, wenn beim Bauen
  `VITE_ZAEHLER_URL` und `VITE_ZAEHLER_SCHLUESSEL` gesetzt sind.
- 21.12.2026: In der Einrichtung keine Übungszeit, stattdessen die Überschrift ATrSim2. Die Übungszeit startet mit dem ersten
  Trupp, falls sie noch nie lief; eine von Hand pausierte bleibt pausiert (Pause dient für Rückfragen an einzelne
  Trupps).
- 21.12.2026: Seite `szenario.html` mit einem Prompt für Übungsszenarien (Atemschutzüberwachung und Funk, nach FwDV 7),
  zum Kopieren in eine beliebige KI. Mayday mit Sicherheitstrupp ist wählbar, weil die Überwachung im Notfall zu
  selten geübt wird. Die Anwendung selbst ruft keine KI auf. Prompt-Baustein `src/logik/szenario.ts`, Seite
  `src/szenario/`.
- 21.12.2026: Der Szenario-Prompt folgt dem Drehbuch, mit dem die Wehr des Nutzers schon geübt hat: je Fahrzeug eine eigene
  Atemschutzüberwachung und ein eigener Zugang (paralleler Angriffsweg, damit an beiden Stellen gefunkt wird), Zeiten
  in Minuten ab der ersten Anmeldung, feste Blöcke für Druckkontrolle bei 1/3 und 2/3, Reaktion nach
  Lage und einen Funkimpuls der Gruppenführung. Eine Karte je DIN-A4-Seite.
- 21.12.2026: Bis zu neun Trupps, weil eine Überwachungstafel drei Trupps fasst und bis zu drei Fahrzeuge geübt werden.
  Gespeicherte Stände mit sechs Plänen werden ergänzt, nicht verworfen.
- 21.12.2026: „Alles zurücksetzen“ in der Übung (alle Trupps und Übungszeit auf 0, Flaschen neu ausgelost) und in der
  Einrichtung (alle Eingaben auf den Anfang), jeweils mit Rückfrage.
- 22.12.2026: Szenario-Seite ohne Flaschenwahl und ohne „gleichzeitig in ATrSim2“: Für das Drehbuch zählt nur die
  Übungsdauer, eine Zeitspalte reicht; alle Trupps laufen in ATrSim2 mit. Trupps werden je Fahrzeug eingegeben
  (1 bis 3, wie auf einer Überwachungstafel).
- 22.12.2026: Beschreibung auf der Einrichtungsseite und Oberfläche in vier Sprachen (DE, EN, FR, ES). Die Geräte sind
  weltweit ähnlich, die Simulation bleibt gleich; nur Texte wechseln. Eigene Übersetzung ohne zusätzliche Pakete
  (`src/sprache/`). Sprache aus dem Browser, sonst Englisch; eine ausdrücklich gewählte Sprache steht in `localStorage`.
  Der deutsche Szenario-Prompt bleibt FwDV-7-bezogen, die anderen sind allgemein gehalten. Impressum und Datenschutz
  bleiben deutsch.
- 22.12.2026: Sprachwahl als aufklappbare Liste mit Flagge und Name neben der Überschrift, damit weitere Sprachen
  Platz finden (eigene Liste, weil `<select>` keine Bilder zeigt; Flaggen als SVG, weil Windows keine Emoji-Flaggen zeigt), die
  Beschreibung als Dialog hinter einem Knopf, damit die Einrichtung übersichtlich bleibt.
