# Bereitstellung

ATrSim2 besteht nur aus statischen Dateien. Die offizielle Fassung läuft über **GitHub Pages** unter
https://atrsim2.keko-service.de. Jeder darf ATrSim2 auch selbst hosten (MIT-Lizenz), siehe unten.

## Ablauf

Entwickelt und getestet wird lokal auf Feature-Branches. Jeder Pull Request wird von GitHub Actions geprüft
(Workflow „Prüfung“: Tests und Build).

Bereitgestellt wird nur ein Commit von `main`, und nur auf ausdrückliche Anweisung:

```
gh workflow run Bereitstellung --ref main
```

oder auf GitHub unter Actions, „Bereitstellung“, „Run workflow“. Der Workflow lehnt andere Branches ab, führt Tests
und Build aus, gibt Version und Commit in der Zusammenfassung aus und markiert den bereitgestellten Commit in Git mit
der Version (z. B. `v2.1.0`).

Die Anwendung zeigt am Seitenende die Version. Den Commit enthält die Datei `version.json` neben der Seite
(z. B. https://atrsim2.keko-service.de/version.json); so lässt sich prüfen, ob die Seite dem Stand von `main`
entspricht. Ein lokal gebauter Stand mit nicht committeten Änderungen trägt dort den Zusatz `+lokal`.

## Versionen

Zählweise Haupt.Neben.Korrektur, erhöht nur vor einer Bereitstellung, nicht bei jeder Änderung:

- **Korrektur** (2.0.0 → 2.0.1): Fehler behoben, Kleinigkeit angepasst
- **Neben** (2.0.1 → 2.1.0): neue Funktion
- **Haupt**: bleibt 2, solange es ATrSim2 ist

Vor jeder Bereitstellung die Version in `package.json` erhöhen (`npm version patch|minor --no-git-tag-version`) und
die Änderungen in `CHANGELOG.md` eintragen. Der Workflow bricht ab, wenn die Version schon zu einem anderen Commit
gehört.

## Lokal testen

```
nvm use
npm ci
npm test
npm run build
npx vite preview --host <IP-Adresse>
```

Installieren und offline nutzen geht nur über HTTPS, lokal also nicht.

## Hinweise

- Eine neue Version wird auf dem Gerät erst aktiv, wenn alle Fenster der Anwendung geschlossen wurden. So wechselt sie
  nie mitten in einer Übung.
- Impressum und Datenschutz verlinkt die Anwendung nur, wenn beim Bauen `VITE_IMPRESSUM_URL` und
  `VITE_DATENSCHUTZ_URL` gesetzt sind. Die offizielle Bereitstellung setzt sie auf keko-service.de; die dortige
  Datenschutzerklärung muss GitHub Pages als Hoster nennen.
- Den Besucherzähler des App-Admin (`appadmin.keko-service.de`, ohne Cookies, siehe dort
  `docs/Kennzahlen-Besucher.md`) bindet die Anwendung nur ein, wenn `VITE_ZAEHLER_URL` und `VITE_ZAEHLER_SCHLUESSEL`
  gesetzt sind. Der Schlüssel ist öffentlich; gezählt wird ohnehin nur von der eingetragenen Domain
  atrsim2.keko-service.de. Die Datenschutzerklärung muss die Zählung nennen, bevor sie eingeschaltet wird.

## Eigene Domain (einmalig)

1. DNS bei keko-service.de: `atrsim2` als CNAME auf `keko-service.github.io.`
2. In der Organisation KeKo-Service unter Settings, Pages die Domain `atrsim2.keko-service.de` verifizieren
   (TXT-Eintrag nach Vorgabe von GitHub). Das verhindert, dass ein fremdes Repository die Subdomain übernimmt.
3. Im Repository unter Settings, Pages: Quelle „GitHub Actions“, Custom domain `atrsim2.keko-service.de`,
   „Enforce HTTPS“, sobald GitHub das Zertifikat ausgestellt hat.

## Selbst hosten

```
npm ci
VITE_IMPRESSUM_URL=https://example.org/impressum VITE_DATENSCHUTZ_URL=https://example.org/datenschutz npm run build
```

Den Inhalt von `dist/` auf einen beliebigen Webspace mit HTTPS kopieren, auch in ein Unterverzeichnis. Ohne die beiden
Variablen erscheinen keine Links; wer die Seite öffentlich betreibt, ist für eigenes Impressum und eigene
Datenschutzerklärung selbst verantwortlich. `index.html` und `sw.js` sollten nicht lange zwischengespeichert werden
(`Cache-Control: no-cache`), damit neue Versionen ankommen.
