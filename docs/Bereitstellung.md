# Bereitstellung

ATrSim2 besteht nur aus statischen Dateien und wird über **GitHub Pages** veröffentlicht.

## Ablauf

Entwickelt und getestet wird lokal auf Feature-Branches. Jeder Pull Request wird von GitHub Actions geprüft
(Workflow „Prüfung“: Tests und Build).

Bereitgestellt wird nur ein Commit von `main`, und nur auf ausdrückliche Anweisung:

```
gh workflow run Bereitstellung --ref main
```

oder auf GitHub unter Actions, „Bereitstellung“, „Run workflow“. Der Workflow lehnt andere Branches ab, führt Tests
und Build aus und gibt Version und Commit in der Zusammenfassung aus. Dieselben Angaben stehen in der Anwendung oben
rechts; so lässt sich prüfen, ob die Seite dem Stand von `main` entspricht. Ein lokal gebauter Stand mit nicht
committeten Änderungen trägt den Zusatz `+lokal`.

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
- Impressum und Datenschutzerklärung verlinkt die Anwendung auf keko-service.de. Die Datenschutzerklärung muss GitHub
  Pages als Hoster nennen.
