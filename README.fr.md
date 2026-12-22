# ATrSim2

[Deutsch](README.md) · [English](README.en.md) · **Français** · [Español](README.es.md)

Simulation d’équipes sous appareil respiratoire isolant (ARI) pour la formation et l’exercice, par exemple pour le
contrôle ARI. Chaque personne consomme de l’air, la pression de la bouteille baisse en temps réel. ATrSim2 fonctionne
dans le navigateur sur téléphone, tablette et PC, s’installe comme application et fonctionne ensuite aussi hors ligne.

**Uniquement pour la formation et l’exercice.** En ligne sur **https://atrsim2.keko-service.de**

![Six équipes en intervention](docs/bild-einsatz.png)

## Fonctions

- Jusqu’à neuf équipes à la fois (trois engins, chacun avec un tableau de contrôle pour trois équipes), en binôme ou
  trinôme, avec indicatifs et noms réels ou aléatoires
- Types d’appareil : 200 bar avec 2 bouteilles, 300 bar avec 6 l acier ou 6,8 l composite, 1 ou 2 bouteilles
- Chaque personne a sa propre consommation d’air entre 0,80 et 1,30 l/s, issue de mesures sur des sapeurs-pompiers
- La pression initiale varie comme dans la réalité. Certaines bouteilles sont volontairement mal remplies, sans
  avertissement : c’est aux stagiaires de le remarquer et de changer la bouteille.
- Départ, pause et temps d’engagement par équipe, plus un chronomètre d’exercice. Il démarre avec la première équipe
  s’il ne tourne pas encore. « Tout à zéro » remet toutes les équipes et le chronomètre à 0, et sur la page de
  préparation toutes les saisies.
- Page « Scénario d’exercice » : crée un prompt pour l’IA de votre choix, qui en fait des fiches de scénario : un
  contrôle ARI par engin (accès parallèles), jusqu’à trois équipes par engin, une chronologie sur la durée de
  l’exercice, des événements, au choix avec une urgence ARI (Mayday). ATrSim2 n’envoie rien à une IA.
- Interface et prompt de scénario en allemand, anglais, français et espagnol, au choix via le menu à drapeaux à côté
  du titre.
- Pas de compte, pas de serveur, pas de cookies. Les saisies restent dans l’onglet du navigateur et ne sont jamais
  transmises. Seule une langue choisie explicitement est enregistrée dans le navigateur (`localStorage`).
- L’adresse officielle compte les visites avec le compteur propre de KeKo, sans cookies et sans stocker d’adresses IP
  (seuls « ouvert », « exercice démarré », « nouvel exercice », « page scénario ouverte » sont transmis). Les versions
  compilées soi-même ne comptent rien.

Le modèle de calcul, les hypothèses et les sources sont dans [docs/Konzept.md](docs/Konzept.md), les modifications par
version dans [CHANGELOG.md](CHANGELOG.md) (en allemand).

## Développement

Nécessite Node dans la version indiquée dans `.nvmrc`.

```
npm ci
npm run dev     # serveur de développement
npm test        # tests unitaires
npm run build   # site final dans dist/
```

La logique de calcul se trouve dans `src/logik` sans dépendance à l’interface, les limites dans
`src/logik/konfiguration.ts`, les types d’appareil dans `src/logik/geraete.ts`, les traductions dans `src/sprache/`.
Pour la publication, voir [docs/Bereitstellung.md](docs/Bereitstellung.md) (en allemand).

## Héberger soi-même

Chacun peut exploiter ATrSim2 lui-même. L’application ne comprend que des fichiers statiques et n’a besoin d’aucun
service côté serveur. La compilation et l’ajout de vos propres liens vers les mentions légales et la politique de
confidentialité sont décrits dans [docs/Bereitstellung.md](docs/Bereitstellung.md#selbst-hosten) (en allemand).

## Licence

[MIT](LICENSE) · KeKo-Service · [Mentions légales](https://keko-service.de/impressum/) ·
[Confidentialité](https://keko-service.de/datenschutz/) (en allemand ; valables pour la version sur atrsim2.keko-service.de)
