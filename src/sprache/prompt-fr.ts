import type { PromptTexte } from '../logik/szenario'
import { liste } from './liste'

/** Français : sans norme nationale citée ; les règles ARI et radio du service s’appliquent */
export const promptFr: PromptTexte = {
  objekte: {
    gemischt: 'Un bâtiment différent sur chaque fiche',
    wohnhaus: 'Immeuble d’habitation (logements, cage d’escalier)',
    keller: 'Feu de cave',
    tiefgarage: 'Parking souterrain',
    halle: 'Bâtiment commercial ou entrepôt',
    werkstatt: 'Atelier avec bouteilles de gaz',
    buero: 'Immeuble de bureaux',
    schule: 'École ou crèche',
    landwirtschaft: 'Exploitation agricole',
  },
  schwierigkeiten: { leicht: 'facile', mittel: 'moyen', anspruchsvoll: 'exigeant' },
  funkregeln: {
    niedrigsterDruck: 'Annoncer au moins la pression la plus basse de l’équipe',
    alleNamen: 'Donner tous les noms à l’engagement et au désengagement',
  },
  schwerpunkte: {
    druck: 'Contrôles de pression et pression de retour',
    lage: 'Messages d’ambiance et discipline radio',
    rettung: 'Sauvetage et recherche de victimes',
    gefahrstoffe: 'Bouteilles de gaz et autres matières dangereuses',
    funkabbruch: 'Perte de liaison radio avec une équipe',
    abloesung: 'Relève et transmission d’une mission en cours',
    undeutlich: 'Messages peu clairs ou manquants',
  },
  fahrzeug: (n) => `Engin ${n}`,
  trupp: (n) => `Équipe ${n}`,
  fahrzeugZeile: (bezeichnung, ef, asue, trupps) =>
    `${bezeichnung} : ${ef ? `chef d’agrès « ${ef} »` : 'le chef d’agrès'} ${
      asue
        ? `a confié le contrôle ARI à « ${asue} » (p. ex. un équipier ou le conducteur)`
        : 'assure lui-même le contrôle ARI'
    } ; équipes : ${trupps.length > 0 ? trupps.join(', ') : 'aucune'}`,

  abschnitte: (k) => {
    const kopf = k.feuerwehr ? `${k.feuerwehr} / SCÉNARIO / FICHE 01` : 'SCÉNARIO / FICHE 01'
    const umfang = k.zweiSeiten ? 'deux pages A4 au maximum' : 'une page A4'
    return [
      `Tu es formatrice ou formateur expérimenté(e) en appareil respiratoire isolant (ARI) dans un service d’incendie et de secours. Crée ${k.eineKarte ? 'une fiche de scénario' : `${k.karten} fiches de scénario`} pour des exercices qui entraînent surtout le contrôle ARI (contrôle des entrées et surveillance) et les transmissions radio. ${k.eineKarte ? 'La fiche doit être réaliste mais ludique' : 'Les fiches doivent être réalistes mais ludiques'} : missions claires, événements surprenants et beaucoup d’occasions de communiquer par radio.`,

      `Cadre :
- Bâtiment : ${k.objekt ?? (k.eineKarte ? 'au choix, proche de la réalité quotidienne' : 'un bâtiment et une situation différents sur chaque fiche (p. ex. cave, atelier, appartement, entrepôt, bureaux)')}
- Difficulté : ${k.schwierigkeit}
- Engins et équipes :
${liste(k.fahrzeugzeilen, '  ')}${
        k.mehrereFahrzeuge
          ? `
- Chaque engin a son propre contrôle ARI et son propre accès au bâtiment (attaques parallèles). Les équipes s’engagent et se désengagent auprès du contrôle ARI de leur engin. Ainsi, tous les contrôles ARI communiquent en même temps ; les messages doivent alterner et parfois se chevaucher. Un engin arrive en premier, l’autre suit.`
          : ''
      }
- Toutes les équipes tournent en même temps dans ATrSim2. Certaines équipes peuvent tout de même être engagées plus tard (s’annoncer, attendre à l’accès, entrer après autorisation).
- Thèmes :
${liste(k.schwerpunkte, '  ')}${k.besonderheiten ? `\n- Particularités : ${k.besonderheiten}` : ''}`,

      `L’air n’est pas réellement consommé. Les équipes lisent leurs pressions dans la simulation ATrSim2 (pression par personne en temps réel, l’équipe s’arrête à 0 bar). N’impose donc pas de valeurs de pression ; écris « annoncer la pression de l’appli ». Les événements peuvent se référer aux pressions (p. ex. « si un appareil descend sous 150 bar … »).`,

      `Radio : tous les indicatifs sont sur le canal de l’intervention (p. ex. mode direct/simplex ou TETRA DMO), pas sur celui du centre de traitement de l’alerte. Si le chef d’agrès assure lui-même le contrôle ARI, les équipes l’appellent par son indicatif. S’il l’a confié, les équipes s’engagent et se désengagent auprès du contrôle ARI par son indicatif, et celui-ci demande les pressions et les consigne ; les messages d’ambiance, l’objectif et le repli vont au chef d’agrès. Si les règles locales diffèrent, indique la règle retenue dans la ligne de remarques de la fiche.`,

      `Règles radio de l’exercice :
${liste([...k.funkregeln, 'Formule « … de …, parlez » (ou « à vous »), messages courts et complets'])}`,

      `Respecte les règles ARI et les procédures radio de notre service. Là où les pays ou les services diffèrent habituellement, indique la règle retenue au lieu d’en inventer une. Prends en compte :
- engagement auprès du contrôle ARI avant l’entrée, « capelé » à l’accès, progression avec la pression de l’appli
- message d’ambiance à l’arrivée sur l’objectif et en cas d’imprévu
- pression de retour : garder assez d’air pour le retour avec une marge de sécurité (p. ex. au moins le double de ce qui a été consommé à l’aller) ; l’équipe annonce le début du repli au chef d’agrès
- retour à l’accès et désengagement ; le contrôle ARI consigne pressions et heures`,

      `Place : chaque fiche doit tenir entièrement sur ${umfang} au format portrait, sans débordement. C’est plus important que le détail. Donc :
- lignes du tableau en style télégraphique, environ dix mots par ligne au maximum
- situation en deux phrases courtes au maximum ; missions, ordre d’arrivée avec accès et ligne de remarques sur une ligne chacun
- blocs fixes sous le tableau sur une ligne chacun
- environ ${k.zweiSeiten ? 40 : 26} lignes de tableau au maximum ; plutôt moins d’événements qu’une deuxième page
- petite police (9 à 10 pt), marges étroites, pas de lignes vides
- Si elle ne tient pas, raccourcis-la avant de la livrer.`,

      `Structure de chaque fiche :
1. En-tête « ${kopf} » (numérotation continue), avec un titre court en dessous
2. Situation en deux phrases courtes au maximum
3. Missions de toutes les équipes sur une ligne
4. Ordre d’arrivée (quel engin d’abord, quelle équipe engagée plus tard) et les accès${k.mehrereFahrzeuge ? ' par engin' : ''}
5. Ligne de remarques : ${k.mehrereFahrzeuge ? 'un contrôle ARI par engin, ' : ''}temps depuis le premier engagement, nombre d’équipes, règle radio de l’exercice
6. Tableau chronologique avec une colonne de temps : minutes depuis le premier engagement (+0, +1, …) ; après environ ${k.dauer} minutes, toutes les équipes sont revenues. Si l’air d’une équipe s’épuise plus tôt dans ATrSim2, le contrôle ARI réagit selon la situation. Ensuite ${k.mehrereFahrzeuge ? 'une colonne par engin, avec en tête l’engin et l’indicatif auprès duquel les équipes s’annoncent' : 'une colonne pour le contrôle ARI, avec en tête l’indicatif auprès duquel les équipes s’annoncent'}. Chaque ligne nomme l’émetteur (équipe, chef d’agrès ou direction d’exercice) et brièvement ce qui est annoncé ou fait, p. ex. « Capelés à l’accès. Progression, annoncer la pression de l’appli. » ou « Tous deux revenus à l’accès. Donner tous les noms. » Chaque équipe passe par : engagement, capelé, progression, objectif atteint avec situation et pression de l’appli, repli, retour et désengagement. Les événements de la direction d’exercice sont des lignes à part dans la colonne du contrôle ARI concerné.
7. Blocs fixes sous le tableau :
   - « À 1/3 et 2/3 du temps d’engagement prévu de chaque équipe : le contrôle ARI concerné appelle l’équipe : ‹ Contrôle de pression, annoncez la pression la plus basse, parlez. › L’équipe lit les valeurs dans ATrSim2. Le contrôle ARI accuse réception et consigne l’heure et les valeurs. »
   - « Selon la situation : en cas de repli anticipé, de perte de liaison ou d’urgence, réagir immédiatement et décaler les lignes suivantes. »
   - « Relance radio facultative du commandement » avec un message adapté, p. ex. « Contrôle ARI, quelles équipes sont engagées et où ont-elles été annoncées en dernier ? »
8. Pied de page : référence (règles ARI du service) et numéro de page`,

      `Idées d’événements${k.eineKarte ? '' : ', réparties sur les fiches, chaque fiche avec son propre thème'} : bouteille de gaz trouvée, personne disparue retrouvée, porte de communication entre les attaques (les deux équipes s’entendent), fumée qui se propage dans une autre zone, porte verrouillée, perte de liaison radio avec engagement de l’équipe de sécurité, relève avec transmission de la mission en cours à l’autre engin, pression annoncée volontairement de façon peu claire, contrôle supplémentaire pour une équipe encore engagée.`,

      k.mayday
        ? `Intègre une urgence ARI dans ${k.eineKarte ? 'la fiche' : 'exactement une fiche'} :
- Ligne de la direction d’exercice : l’annoncer au préalable comme exercice et transmettre l’urgence discrètement à l’équipe.
- L’équipe lance l’appel de détresse : « Mayday, Mayday, Mayday, ici [indicatif], [position], [situation], Mayday, parlez ».
- Attendus : accusé de réception par le chef d’agrès, discipline radio des autres équipes, engagement de l’équipe de sécurité (une autre est mise en place), repli ou arrêt des autres équipes selon la situation, consignation par le contrôle ARI (heure, dernière position et pression), points de situation jusqu’au sauvetage.
- L’exercice doit rester reconnaissable comme exercice pour tous à tout moment et ne mettre personne en danger réel.`
        : `N’intègre pas d’urgence ARI (Mayday).`,

      k.anhang
        ? `Ajoute une fois après les fiches : des messages radio types pour les annonces les plus importantes avec les indicatifs ci-dessus (équipes, chef d’agrès, contrôle ARI), une courte grille d’observation pour la direction d’exercice (points d’attention pour le contrôle ARI et la radio) et des questions pour le débriefing. L’annexe tient sur une page A4 au maximum.`
        : '',

      k.druck
        ? `Réponds en français. Livre tout le scénario comme un document continu prêt à imprimer : ${k.eineKarte ? 'la fiche' : `toutes les fiches dans l’ordre, chacune sur ${k.zweiSeiten ? 'deux pages A4 au maximum' : 'sa propre page A4'} (portrait, saut de page entre les fiches)`}${k.anhang ? ', puis l’annexe' : ''}. Il n’y a pas de versions séparées pour la direction d’exercice et les équipes : tout le monde peut voir le scénario complet, y compris les événements de la direction d’exercice. Si tu peux créer des fichiers, produis le scénario en PDF ou en document Word ; sinon, présente-le de façon à pouvoir l’imprimer directement (tableaux, sauts de page clairs).`
        : `Réponds en français. Présente chaque fiche sous forme de tableau qui tient sur ${umfang} une fois imprimé. Si tu peux créer des fichiers, produis aussi un PDF avec une fiche par page.`,
    ]
  },
}
