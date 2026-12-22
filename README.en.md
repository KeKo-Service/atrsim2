# ATrSim2

[Deutsch](README.md) · **English** · [Français](README.fr.md) · [Español](README.es.md)

Simulator of breathing apparatus (BA) teams for training and exercises, for example for BA control (entry control).
Every person consumes air, and the cylinder pressure drops in real time. ATrSim2 runs in the browser on phone, tablet
and PC, can be installed as an app and then also works offline.

**For training and exercises only.** Online at **https://atrsim2.keko-service.de**

![Six teams at work](docs/bild-einsatz.png)

## Features

- Up to nine teams at once (three vehicles, each with a control board for three teams), as teams of 2 or 3, with call
  signs and real or random names
- Apparatus types: 200 bar with 2 cylinders, 300 bar with 6 l steel or 6.8 l composite, 1 or 2 cylinders each
- Each person has an individual air consumption between 0.80 and 1.30 l/s, derived from measurements on firefighters
- The starting pressure varies as in practice. Some cylinders are deliberately under-filled, without warning: the
  trainees should notice this themselves and change the cylinder.
- Start, pause and working time per team, plus a separate exercise clock. It starts with the first team if it is not
  running yet. “Reset all” sets all teams and the exercise clock to 0, and on the setup page all entries.
- Page “Exercise scenario”: creates a prompt for an AI of your choice, which turns it into script cards: separate BA
  control per vehicle (parallel access routes), up to three teams per vehicle, a timeline for the exercise duration,
  injects, optionally with a BA emergency (Mayday). ATrSim2 itself sends nothing to any AI.
- User interface and scenario prompt in German, English, French and Spanish, selectable with the flag menu next to the
  heading.
- No login, no server, no cookies. Entries stay in the browser tab and are never transmitted. Only an explicitly
  chosen language is stored in the browser (`localStorage`).
- The official address counts visits with KeKo’s own counter, without cookies and without stored IP addresses (only
  “opened”, “exercise started”, “new exercise”, “scenario page opened” are reported). Self-built versions count nothing.

Calculation model, assumptions and sources are in [docs/Konzept.md](docs/Konzept.md), the changes per version in
[CHANGELOG.md](CHANGELOG.md) (both in German).

## Development

Requires Node in the version from `.nvmrc`.

```
npm ci
npm run dev     # development server
npm test        # unit tests
npm run build   # finished site in dist/
```

The calculation logic lives in `src/logik` without any dependency on the UI, limits in `src/logik/konfiguration.ts`,
apparatus types in `src/logik/geraete.ts`, translations in `src/sprache/`. For publishing see
[docs/Bereitstellung.md](docs/Bereitstellung.md) (German).

## Self-hosting

Anyone may run ATrSim2 themselves. The app consists only of static files and needs no server-side service. How to build
it and set your own links to legal notice and privacy policy is described in
[docs/Bereitstellung.md](docs/Bereitstellung.md#selbst-hosten) (German).

## License

[MIT](LICENSE) · KeKo-Service · [Legal notice](https://keko-service.de/impressum/) ·
[Privacy policy](https://keko-service.de/datenschutz/) (German; apply to the version at atrsim2.keko-service.de)
