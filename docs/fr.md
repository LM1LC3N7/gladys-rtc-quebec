# RTC Québec

Les **prochains passages** des autobus du Réseau de transport de la Capitale
(RTC) et les **vélos àVélo** près de chez vous, dans Gladys.

Cette intégration n'est pas affiliée au RTC ni à la Ville de Québec.

## Démarrer en 3 étapes

Aucune connaissance technique n'est nécessaire, et aucun compte : il n'y a
**rien à créer, aucune clé**.

1. **Vérifiez l'adresse de votre maison dans Gladys** : _Paramètres →
   Maisons_. La maison doit avoir une position sur la carte. L'intégration s'en
   sert pour trouver les arrêts proches de chez vous. La position reste dans
   votre Gladys.
2. **Installez l'intégration** depuis le catalogue des intégrations, et
   acceptez l'accès à la position de la maison. Ouvrez sa page de
   configuration et cliquez sur **Enregistrer**, sans rien remplir.
3. Ouvrez l'onglet **Découverte** de l'intégration. Les 3 arrêts et les 2
   stations àVélo les plus proches de chez vous y sont proposés, avec leur nom
   et la direction des lignes, par exemple « RTC – Saint-Paul / A.-Martin (1 →
   Station Belvédère (Nord)) ». Cliquez sur **Ajouter** pour chacun de ceux qui
   vous intéressent.

C'est tout. Vous avez maintenant, pour chaque arrêt, les **prochains
passages**, et pour chaque station àVélo, les vélos et les places libres.

Le message en haut de la page de configuration indique toujours la prochaine
chose à faire. Par exemple : « Prêt : 3 arrêts et 2 stations àVélo à ajouter.
Ouvrez l'onglet Découverte… ».

Les noms des appareils commencent par **RTC –** ou **àVélo –**, pour les
reconnaître d'un coup d'œil dans la liste des appareils de Gladys. Vous pouvez
les renommer librement dans Gladys.

### Afficher les passages sur le tableau de bord

1. Ouvrez le tableau de bord, puis cliquez sur **Modifier**.
2. Ajoutez un widget et choisissez **Passages RTC**.
3. Choisissez l'arrêt, puis enregistrez.

Le widget **Station àVélo** s'ajoute de la même façon.

Les passages sont des **horaires prévus**, marqués d'un **~** : « ~12 min »
signifie « prévu dans 12 minutes ».

## Et le temps réel ?

Le RTC ne publie pas son temps réel en données ouvertes : il reste réservé à
son application Nomade. Les passages viennent donc des **horaires prévus** du
RTC, par Transitous, un service communautaire gratuit, lus toutes les 2
minutes. Si le RTC ouvre un jour son temps réel, l'intégration est prête à le
lire.

## Surveiller d'autres arrêts (travail, école…)

Pour un arrêt loin de chez vous :

1. En bas de la page de configuration, cliquez sur **Chercher un arrêt**.
   Tapez un nom de rue ou le numéro de l'arrêt, par exemple « Gare du Palais »
   ou « Grande Allée Cartier ».
2. La réponse liste les arrêts avec leur numéro et la direction de leurs
   lignes, par exemple `1022 — Saint-Paul / A.-Martin (1 → Station Belvédère (Nord))`.
3. Copiez le numéro (`1022`) dans **Arrêts**, enregistrez, puis ajoutez
   l'arrêt dans l'onglet **Découverte**.

Le numéro est celui inscrit sur chaque panneau d'arrêt du RTC.

Pour les stations àVélo, le bouton **Chercher une station àVélo** fonctionne de
la même façon.

### Pour aller plus loin

Le champ **Arrêts** accepte plusieurs numéros séparés par des virgules, un
filtre de lignes après `@` et un nom après `:`.

| Saisie                   | Signification                                    |
| ------------------------ | ------------------------------------------------ |
| `1022`                   | toutes les lignes qui passent à l'arrêt 1022     |
| `5601@18`                | seulement la ligne 18                            |
| `1022@1\|6`              | les lignes 1 et 6                                |
| `5601@18:Bus du travail` | ligne 18, affiché sous le nom « Bus du travail » |

## Ce que contient chaque appareil

**Arrêt :**

- **Prochain passage**, **Passage 2**… : les minutes d'attente. 999 signifie
  qu'aucun passage n'est prévu, ou que l'horaire est indisponible : **Prochains
  passages** dit lequel des deux.
- **Ligne du prochain passage**… : le numéro de ligne (« 800 », « 54G »).
- **Prochains passages** : un résumé, par exemple `1 ~3 min · 6 ~11 min`.

**Station àVélo :** les vélos (électriques compris), les vélos électriques,
les points d'ancrage libres et l'état de la station.

Une station qui disparaît du réseau àVélo (retirée pour l'hiver) affiche 0
vélo, 0 place et l'état « Retirée du réseau àVélo (saisonnier ?) », avec un
point orange sur l'appareil. Le déclencheur « Hors service » se déclenche une
fois, puis « Remise en service » quand elle revient. Il n'y a rien à faire.

## Scènes

**Déclencheurs :**

- **Passage imminent** : un passage a lieu dans moins de 1, 2, 3, 5, 10 ou 15
  minutes. Exemple : « quand le 800 est à 5 minutes, allumer la lampe de
  l'entrée ».
- **Station àVélo modifiée** : la station n'a plus de vélos ou de places, ou
  en retrouve.

**Action :** **Lire les prochains passages** : par exemple, un message chaque
matin « Ton 800 passe dans {{minutes}} minutes ».

Quand l'horaire est indisponible, l'action réussit quand même : le **Tableau
des passages** (`summary`) vaut « Horaire indisponible », et les nombres
(`minutes`, `following_minutes`, `count`) sont **vides**. `count` vaut 0
seulement quand aucun passage n'est prévu. Dans un message, préférez donc
`{{summary}}`, qui reste lisible dans tous les cas.

**Pendant une panne :** quand le service d'horaires (Transitous) ne répond
plus, les appareils gardent leurs dernières valeurs environ 3 minutes (3
lectures en échec d'affilée au moins). Ensuite les arrêts affichent 999, une
ligne vide et « Pas de données pour l'instant », et le message de la page de
configuration le dit, jusqu'à la prochaine bonne lecture. Les stations de
vélos gardent leurs derniers nombres.

Après une panne plus courte, une alerte peut partir **en retard** : « 10
minutes » peut partir quand le bus est à 6 minutes. Dans le message de votre
scène, utilisez {{minutes}}, l'attente réelle, plutôt qu'un nombre écrit à la
main. Au-delà de 5 minutes, « Passage imminent » n'annonce pas en retard les
seuils franchis entre-temps, et un bus déjà parti n'est jamais annoncé.

## Dépannage

| Message ou symptôme                                    | Que faire                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| « indiquez l'adresse de votre maison »                 | _Paramètres → Maisons_ : placez la maison sur la carte, puis enregistrez à nouveau la configuration de l'intégration.                                                                                                                                                                                                         |
| « Gladys n'a pas partagé la position de votre maison » | Réinstallez l'intégration et acceptez l'accès à la position, ou tapez des numéros d'arrêt.                                                                                                                                                                                                                                    |
| Rien dans l'onglet Découverte                          | Lisez le message de la page de configuration : il dit ce qui manque.                                                                                                                                                                                                                                                          |
| « L'arrêt … n'est pas dans la liste des arrêts »       | Vérifiez le numéro sur le panneau. Un arrêt tout nouveau arrive avec la prochaine version de l'intégration.                                                                                                                                                                                                                   |
| Station « Retirée du réseau àVélo »                    | La station n'est plus dans le réseau, souvent pour l'hiver : elle reviendra seule.                                                                                                                                                                                                                                            |
| « Horaire indisponible »                               | Le service des horaires n'a rien pour cet arrêt pour l'instant : il y a peut-être des bus. L'intégration regarde à nouveau toutes les 15 minutes (dès la lecture suivante la première fois, si l'arrêt est introuvable). Si cela dure, le RTC a peut-être supprimé l'arrêt : vérifiez le panneau, ou cherchez l'arrêt voisin. |
| Un arrêt reste à 999                                   | Aucun passage prévu (la nuit), ou un filtre de ligne qui ne correspond à aucune ligne de l'arrêt.                                                                                                                                                                                                                             |
| « Absent de la liste des lignes RTC »                  | Une ligne de vos filtres (après `@`) n'existe pas, ou plus : voir ci-dessous.                                                                                                                                                                                                                                                 |

### Arrêts et lignes retirés par le RTC

Dans les données du RTC du 2026-12-30, 194 arrêts et 37 lignes de l'ancienne
liste ne figurent plus : 11G, 13A, 13B, 14, 14A, 14G, 15, 15A, 15B, 25, 25G,
33, 54A, 55A, 64, 65, 75, 77, 79G, 86G, 92A, 133, 214, 215, 230, 239, 277, 315,
332, 344, 377, 391, 402, 420, 460, 577 et 915.

- **Un arrêt retiré** affiche « Horaire indisponible ». Cherchez l'arrêt voisin
  avec **Chercher un arrêt**, ajoutez-le, puis supprimez l'ancien appareil.
- **Un arrêt filtré sur une ligne retirée** (par exemple `1022@11G`) affiche
  « Aucun passage à venir » en permanence. Changez le filtre dans **Arrêts**,
  enregistrez, ajoutez le nouvel appareil dans l'onglet **Découverte**, puis
  supprimez l'ancien. Le message en haut de la page de configuration nomme les
  lignes concernées.

Si l'appareil servait dans une scène ou un widget, choisissez-y le nouveau.

## Vie privée, données et licences

- La position de la maison ne sert qu'à chercher les arrêts proches, dans la
  liste des arrêts livrée avec l'intégration : elle n'est envoyée nulle part.
- Liste des arrêts : GTFS du RTC, livré avec l'intégration et mis à jour à
  chaque version. « Application, produit ou service, intégrant les
  Informations publiques du Réseau de transport de la Capitale, mises à jour
  le 2026-12-30. » ([conditions](https://www.rtcquebec.ca/donnees-ouvertes))
- Passages : [Transitous](https://transitous.org/sources/), un service
  communautaire gratuit, à partir des données du RTC.
- Vélos : flux GBFS public d'àVélo.
- Code de l'intégration : licence Apache 2.0.

RTC et son logo sont des marques du Réseau de transport de la Capitale. Cette intégration est non officielle, sans lien avec le Réseau de transport de la Capitale ni approuvée par lui.
