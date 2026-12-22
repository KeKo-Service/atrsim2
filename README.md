# ATrSim2

**Deutsch** · [English](README.en.md) · [Français](README.fr.md) · [Español](README.es.md)

Simulation von Atemschutztrupps für Ausbildung und Übung, zum Beispiel für die Atemschutzüberwachung. Jede Person
verbraucht Luft, der Flaschendruck sinkt in Echtzeit. ATrSim2 läuft im Browser auf Handy, Tablet und PC, lässt sich als
App installieren und funktioniert danach auch ohne Netz.

**Nur für Ausbildung und Übung.** Online unter **https://atrsim2.keko-service.de**

![Sechs Trupps im Einsatz](docs/bild-einsatz.png)

## Funktionen

- Bis zu neun Trupps gleichzeitig (drei Fahrzeuge mit je einer Überwachungstafel für drei Trupps), als 2er- oder 3er-Trupp, mit Funkrufnamen und echten oder zufälligen Namen
- Gerätearten: 200 bar mit 2 Flaschen, 300 bar mit 6 l Stahl oder 6,8 l Composite, je 1 oder 2 Flaschen
- Jede Person hat einen eigenen Luftverbrauch zwischen 0,80 und 1,30 l/s, abgeleitet aus Messungen an Einsatzkräften
- Der Anfangsdruck streut wie in der Praxis. Absichtlich ist auch manche Flasche zu niedrig gefüllt, ohne Warnung: Das
  sollen die Übenden selbst erkennen und die Flasche tauschen.
- Start, Pause und Einsatzzeit je Trupp, dazu eine eigene Übungszeit. Sie startet mit dem ersten Trupp, falls sie noch
  nicht läuft. „Alles zurücksetzen“ stellt alle Trupps und die Übungszeit auf 0, in der Einrichtung alle Eingaben.
- Seite „Übungsszenario“: erstellt einen Prompt für eine KI eurer Wahl, die daraus Drehbuchkarten macht: je Fahrzeug
  eine eigene Atemschutzüberwachung (paralleler Angriffsweg), je Fahrzeug bis zu drei Trupps, Zeitplan für die Übungsdauer, Einlagen,
  wahlweise mit Atemschutznotfall (Mayday). ATrSim2 sendet dabei nichts an eine KI.
- Oberfläche und Szenario-Prompt in Deutsch, Englisch, Französisch und Spanisch, umschaltbar über die Auswahl mit Flaggen neben der Überschrift.
- Keine Anmeldung, kein Server, keine Cookies. Eingaben bleiben im Browser-Tab und werden nie übertragen. Nur eine
  ausdrücklich gewählte Sprache wird im Browser gespeichert (`localStorage`).
- Die offizielle Adresse zählt Besuche mit dem eigenen Zähler von KeKo, ohne Cookies und ohne gespeicherte IP-Adressen
  (gemeldet wird nur „geöffnet“, „Übung gestartet“, „neue Übung“, „Szenario-Seite geöffnet“). Selbst gebaute Fassungen zählen nichts.

Rechenmodell, Annahmen und Quellen stehen in [docs/Konzept.md](docs/Konzept.md), die Änderungen je Version in
[CHANGELOG.md](CHANGELOG.md).

## Entwicklung

Voraussetzung ist Node in der Version aus `.nvmrc`.

```
npm ci
npm run dev     # Entwicklungsserver
npm test        # Unit-Tests
npm run build   # fertige Seite in dist/
```

Die Rechenlogik liegt ohne Abhängigkeit zur Oberfläche in `src/logik`, Grenzwerte zentral in
`src/logik/konfiguration.ts`, Gerätearten in `src/logik/geraete.ts`, Übersetzungen in `src/sprache/`. Zur Veröffentlichung siehe
[docs/Bereitstellung.md](docs/Bereitstellung.md).

## Selbst hosten

ATrSim2 darf jeder selbst betreiben. Die Anwendung besteht nur aus statischen Dateien und braucht keinen Server-Dienst.
Wie man sie baut und eigene Links zu Impressum und Datenschutz einträgt, steht in
[docs/Bereitstellung.md](docs/Bereitstellung.md#selbst-hosten).

## Lizenz

[MIT](LICENSE) · KeKo-Service · [Impressum](https://keko-service.de/impressum/) ·
[Datenschutz](https://keko-service.de/datenschutz/) (gelten für die Fassung unter atrsim2.keko-service.de)
