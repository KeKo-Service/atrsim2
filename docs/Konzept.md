# Konzept ATrSim2

Stand: 15.12.2026 · Status: **Entwurf zur Abstimmung, noch nichts gebaut**

Mit **[F1]** bis **[F10]** markierte Werte sind Vorschläge. Die zugehörigen Fragen stehen in Abschnitt 7.

## 1. Zweck und Rahmen

ATrSim2 ist die Neuauflage eines vorhandenen Programms (Screenshots in `docs/altprogramm/`). Es simuliert den
Luftverbrauch von bis zu drei Atemschutztrupps in Echtzeit, für Ausbildung und Übung, z. B. der
Atemschutzüberwachung.

- Kein Einsatzmittel für den Ernstfall. Der Hinweis „Nur für Ausbildung und Übung“ steht dauerhaft sichtbar in der
  Anwendung.
- Öffentlich, ohne Anmeldung, Benutzerkonten, Server-Datenbank, Tracking und Cookies.
- Vor allem für das Handy im Querformat, auch für Tablet und PC. Offline nutzbar (PWA).
- Deutsche Oberfläche, Zahlen mit Komma.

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

Drei Spalten, Trupp 1 bis 3, jede völlig unabhängig.

1. **Auswahl:** 2er- oder 3er-Trupp, dann Geräteart, dann „Weiter“.
2. **Bereit:** Namen, Verbrauch und Anfangsdrücke sind ausgewürfelt, die Uhr steht. Flaschentausch ist möglich.
3. **Läuft:** Nach „Start“ sinkt der Druck laufend.
4. **Pause:** Der Druck bleibt stehen, „Start“ setzt fort.
5. **Zurücksetzen:** jederzeit nach „Weiter“ möglich, führt zur Auswahl. Läuft der Trupp, fragt die Anwendung kurz
   nach, damit ein Fehlgriff die Übung nicht beendet.

Karte je Truppmitglied: Funktion (`TrpFü` bzw. `Trupp`), Name, Druck in bar, Verbrauch Q in l/s, verfügbare Luft in
Litern, Füllstandsbalken und Pfeil für den Flaschentausch.

Kleine Änderungen gegenüber dem Altprogramm:

- Im Einsatz ersetzt eine Kopfzeile (z. B. „3er-Trupp · 300 bar – 6 l Stahl – 1 Flasche“) die gesperrten
  Auswahlknöpfe. Das schafft am Handy Platz für drei Karten.
- Im Hochformat stehen die Trupps untereinander statt nebeneinander.

## 4. Rechenmodell

### Gerätearten

Eine Liste in einer Datei; eine neue Geräteart ist ein neuer Eintrag.

| Anzeige | Fülldruck | Volumen je Flasche | Flaschen |
|---|---:|---:|---:|
| 200 bar – 2 Flaschen | 200 bar | 4 l **[F1]** | 2 |
| 300 bar – 6 l Stahl – 1 Flasche | 300 bar | 6 l | 1 |
| 300 bar – 6 l Stahl – 2 Flaschen | 300 bar | 6 l | 2 |
| 300 bar – 6,8 l Composite – 1 Flasche | 300 bar | 6,8 l | 1 |
| 300 bar – 6,8 l Composite – 2 Flaschen | 300 bar | 6,8 l | 2 |

Bei zwei Flaschen gilt ein gemeinsamer Druck; das Volumen verdoppelt sich. Das Material beeinflusst die Rechnung nicht.

### Formeln

```
Luft [l]        = Volumen × Flaschenzahl × Druck ÷ 1,08                       [F2]
Druck(t) [bar]  = Anfangsdruck − Q × t × 1,08 ÷ (Volumen × Flaschenzahl)      mindestens 0
Balken [%]      = Druck ÷ (1,1 × Fülldruck)
```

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

| Größe | Vorschlag | Frage |
|---|---|---|
| Verbrauch Q | 0,80 bis 1,30 l/s in Schritten von 0,01; im Trupp nie doppelt, Mindestabstand 0,05 l/s | [F5] |
| Anfangsdruck in Ordnung | 90 bis 103 % des Fülldrucks (270 bis 309 bar bzw. 180 bis 206 bar) | [F6] |
| Anfangsdruck zu niedrig | 70 % bis knapp unter 90 % (210 bis 269 bar bzw. 140 bis 179 bar) | [F6] |
| Wahrscheinlichkeit zu niedrig | 25 % je Person und je Flaschentausch | [F6] |
| Namen | Vor- und Nachname getrennt aus erfundenen Listen, über alle laufenden Trupps ohne Doppelung | – |

Genau 90 % (270 bzw. 180 bar) gilt als in Ordnung. Ein zu niedriger Anfangsdruck wird **nirgends** angezeigt, markiert
oder gemeldet.

### Zeit

Der Druck wird aus der vergangenen Zeit berechnet, nicht aus gezählten Schritten. Browser bremsen Seiten im Hintergrund;
so stimmt der Druck trotzdem, sobald die Seite wieder sichtbar ist. **[F9]**

## 5. Technik

Vorschlag: statische Web-App mit **Vite, React und TypeScript**, ohne Backend.

| | Vorteile | Nachteile |
|---|---|---|
| **Vite + React + TypeScript** (Empfehlung) | verbreitet, gut wartbar, typgeprüfte Rechenlogik, Ergebnis sind reine Dateien für jeden Webspace | Build-Schritt, regelmäßige Paketpflege |
| Reines HTML/JavaScript | keine Pakete, kein Build | Zustand von drei Trupps mit bis zu neun Karten von Hand pflegen, fehleranfälliger |
| Native App | voller Gerätezugriff | App-Stores, getrennte Plattformen, für diesen Umfang zu viel |

Pakete, Freigabe erforderlich **[F10]**:

- Laufzeit: `react`, `react-dom`
- Entwicklung: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`,
  `vite-plugin-pwa`
- Bewusst nicht: UI-Bibliothek, Zustandsbibliothek, CSS-Framework, Router. Auch Schriften und Symbole werden nicht von
  fremden Servern geladen.

Aufbau:

```
src/
  logik/          reine Rechenlogik ohne React und ohne Browser-Zugriff, mit Unit-Tests
    geraete.ts      Liste der Gerätearten
    konfiguration.ts Grenzen, Wahrscheinlichkeit, Korrekturfaktor
    luft.ts         Druck, Luftmenge, Balken
    zufall.ts       Namen, Verbrauch, Anfangsdruck (Zufallsquelle austauschbar)
    trupp.ts        Zustände Auswahl → Bereit → Läuft ⇄ Pause
  oberflaeche/    React-Komponenten: Truppspalte, Auswahl, Einsatz, Karte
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
| 4 | Bereitstellung | Ziel und rechtliche Seiten geklärt **[F10]** |
| später | Zusatzfunktionen | nur nach Zustimmung **[F8]** |

## 7. Offene Fragen

| Nr. | Frage | Vorschlag |
|---|---|---|
| F1 | Welches Volumen haben die 200-bar-Flaschen? | 4 l je Flasche |
| F2 | Festen Faktor (÷ 1,08) übernehmen, auch für 200 bar? | ja, wie im Altprogramm |
| F3 | Was bedeutet die rote Kartenfarbe? Wechselt sie nach dem Start? | bis zur Klärung neutrale Karten |
| F4 | Welche Warnstufen gibt es im Einsatz, was geschieht bei 0 bar? | nur Restdruckwarner bei 55 bar, bei 0 bar bleibt der Wert stehen |
| F5 | Bleibt Q je Person konstant? Grenzen 0,80 bis 1,30 l/s und Mindestabstand 0,05 l/s in Ordnung? | konstant, Werte wie genannt |
| F6 | Druckbereiche und 25 % Fehlerquote in Ordnung? Kann auch die getauschte Flasche zu wenig Druck haben? | ja, gleiche Quote beim Tausch |
| F7 | Flaschentausch auch nach dem Start? | nein, nur vor dem ersten Start |
| F8 | Zeitraffer, Einsatzzeit, Rückzugsdruck nach FwDV 7? | vorerst nichts davon |
| F9 | Läuft die Simulation bei gesperrtem Handy weiter, und übersteht sie ein Neuladen? | beides ja; Stand nur lokal im Browser-Tab (`sessionStorage`, kein Cookie) |
| F10 | Pakete aus Abschnitt 5 freigegeben? Wo wird gehostet? | Freigabe nötig; Hosting erst vor Paket 4 |

## 8. Entscheidungen

Noch keine. Antworten aus der Abstimmung werden hier mit Datum festgehalten.
