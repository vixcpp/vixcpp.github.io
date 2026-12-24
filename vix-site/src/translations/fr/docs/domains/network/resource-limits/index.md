## Limites de ressources et programmes de longue durée {#resource-limits}

Chaque socket d’écoute, connexion, opération en attente, tampon, continuation en file et thread du fournisseur consomme des ressources. Le système d’exploitation impose des limites sur les sockets et les files d’attente ; `ListenOptions::backlog` est une demande, pas une garantie de capacité exacte. L’API Network n’expose ni plafond global de connexions, ni règle d’admission par pair, ni limite de file de messages, ni quota de bande passante, ni politique de nouvelle tentative, ni reconnexion automatique, ni regroupement de connexions. L’application doit les borner en fonction de sa charge.

| Ressource | Ce que contrôle Network | Ce que l’application doit borner |
| --- | --- | --- |
| File des connexions en écoute | Demande une taille native non nulle au moyen de `ListenOptions`. | Les sessions acceptées et le travail admis après l’acceptation. |
| Octets entrants | Écrit le résultat d’une réception dans la vue fournie. | La taille totale des messages, l’état de l’analyse et les données conservées. |
| Octets sortants | Maintient un envoi en attente jusqu’à l’acceptation locale de son tampon ou une autre issue terminale. | La durée de vie des tampons, le nombre de pairs et la somme du travail applicatif en file. |
| Connexions | Les handles RAII possèdent leurs sockets jusqu’à la fermeture. | Le nombre de connexions simultanées et leur durée d’inactivité. |
| Travailleurs du fournisseur | Le mode d’arrière-plan possède le réacteur et les travailleurs de continuation. | La concurrence des traitements applicatifs et le code bloquant exécuté sur ces travailleurs. |

Quand un pair reçoit lentement, les tampons finis des sockets créent une contre-pression et un envoi peut rester en attente. L’appelant conserve son tampon d’entrée jusqu’à l’achèvement. Quand un pair envoie plus vite que l’application ne reçoit, les tampons de réception du système d’exploitation finissent par se remplir ; l’application doit néanmoins gérer ses propres limites de mémoire et d’analyse. `receive()` n’écrit que dans la vue fournie, mais cela ne borne pas la mémoire d’une application qui accumule indéfiniment les octets. Un préfixe de longueur invalide peut entraîner une allocation excessive si le protocole ne le valide pas.

Une politique adaptée à un programme de longue durée comprend une limite d’admission pour les connexions acceptées, une taille maximale pour chaque message applicatif, des échéances pour les opérations qui ne doivent pas attendre indéfiniment, ainsi que le nettoyage explicite des opérations terminales et des ressources inactives. L’annulation dépend de la progression du fournisseur et ne retire pas les octets déjà transférés. Une nouvelle tentative peut répéter des effets chez le pair ; toute politique de répétition appartient donc au protocole applicatif.

Le moteur utilise les ressources natives de disponibilité et de travail. Des opérations locales réussies ne prouvent ni débit universel, ni latence garantie, ni borne de mémoire globale, ni absence de verrou, ni qualification pour la production. Examinez la plateforme, le compilateur et la charge pour établir les garanties nécessaires à votre logiciel.
