# Bereitstellung

ATrSim2 besteht nur aus statischen Dateien. Es braucht keinen Server-Dienst und keine Datenbank.

```
nvm use
npm ci
npm test
npm run build
```

Danach den **Inhalt** von `dist/` auf den Webspace kopieren. Ein Unterverzeichnis ist möglich.

- **HTTPS ist Pflicht**, sonst lässt sich die Anwendung nicht installieren und nicht offline nutzen.
- `index.html` und `sw.js` sollte der Webserver nicht lange zwischenspeichern lassen (`Cache-Control: no-cache`), damit
  neue Versionen ankommen. Die Dateien in `assets/` dürfen unbegrenzt zwischengespeichert werden.
- Eine neue Version wird auf dem Gerät erst aktiv, wenn alle Fenster der Anwendung geschlossen wurden. So wechselt sie
  nie mitten in einer Übung.

Vor der ersten Veröffentlichung klären: Adresse, Impressum und Datenschutzhinweis.
