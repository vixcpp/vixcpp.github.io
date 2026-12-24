## Garanties et limites {#guarantees-and-limitations}

Files donne accès de manière synchrone au système de fichiers natif. Ses contrats précisent comment les ressources sont acquises et libérées, ce que retourne une opération qui réussit et comment les échecs opérationnels sont signalés. Ils ne supposent ni que l'appelant contrôle exclusivement le système de fichiers ni qu'une opération échouée le laisse inchangé.

Cette page décrit les contrats de Files dans Vix 3.0.2 et leurs limites. Les comportements corrigés depuis la version 3.0.0 figurent dans l'[historique des versions](#guarantees-and-limitations--version-history). Files ne fournit ni transaction générale sur le système de fichiers ni récupération après incident.

### Chemins et identité des objets {#guarantees-and-limitations--paths-and-filesystem-identity}

`Path::from_utf8()` valide l'entrée UTF-8 et rejette les caractères NUL incorporés. Construire un chemin n'accède pas au système de fichiers. Les opérations lexicales ne résolvent pas les liens symboliques, n'établissent pas les permissions et ne déterminent pas si un objet nommé existe.

L'égalité des chemins compare leurs représentations stockées. Elle n'établit pas que deux noms désignent le même objet natif. Les chemins relatifs dépendent aussi du répertoire de travail du processus au moment de l'accès.

`info()` et `exists()` rapportent des observations. Une observation réussie ne réserve pas un nom et ne garantit pas qu'une opération ultérieure accédera au même objet. Les entrées de répertoire présentent la même limite : leurs chemins et indications de type peuvent devenir obsolètes pendant le parcours.

Voir [Chemins](/docs/domains/files/#paths) et [Concurrence et cohérence](/docs/domains/files/#concurrency-and-consistency).

### Propriété des ressources {#guarantees-and-limitations--resource-ownership}

Un `File` ouvert possède son descripteur natif. Un `DirectoryIterator` possède les ressources utilisées pour l'énumération. Aucun de ces objets n'est copiable ; la construction par déplacement transfère la propriété. Leur destruction libère les ressources encore possédées.

Posséder un descripteur ne signifie pas posséder exclusivement l'objet sous-jacent. D'autres threads et processus peuvent encore le lire, le modifier, le renommer ou le supprimer, sous réserve des règles natives. L'application doit coordonner l'accès à un même objet propriétaire ; Files ne garantit pas la sûreté générale des objets partagés entre threads.

Appelez explicitement `close()` si une erreur à la fermeture compte. Un destructeur ne peut pas retourner de `Result` à l'application. `File::close()` abandonne la propriété même si la fermeture native échoue ; les appels suivants retournent l'erreur de fermeture enregistrée au lieu de tenter une nouvelle fermeture du descripteur. Atteindre la fin d'une itération de répertoire ne ferme pas l'itérateur.

L'itérateur de répertoire Windows n'expose actuellement pas les mêmes diagnostics à la fermeture que l'implémentation POSIX. Vix 3.0.1 demande la fermeture à l'exécution pour les descripteurs de fichiers POSIX ordinaires lorsque cette option est prise en charge ; il ne contrôle pas les descripteurs sans rapport possédés par l'application ou d'autres bibliothèques. Voir [Propriété des ressources](/docs/domains/files/#resource-ownership).

### Lecture et écriture {#guarantees-and-limitations--reading-and-writing}

`read_all()` retourne les octets lus jusqu'à la fin du fichier, à condition que leur contenu respecte la limite `ReadLimit` fournie et que l'opération se termine sans erreur. Si la limite est dépassée, la fonction ne retourne pas un préfixe tronqué. `read_utf8()` valide en plus le contenu retourné comme UTF-8. Aucune des deux fonctions ne garantit un instantané cohérent lorsqu'un autre acteur modifie le fichier pendant la lecture.

La limite est inclusive et exprimée en octets. Elle limite le contenu accepté par l'opération, pas le nombre total d'octets lus auprès du système d'exploitation, la mémoire allouée ni la durée de l'opération. L'implémentation utilise un tampon de lecture temporaire de 64 Kio et peut lire au-delà de la limite avant de constater son dépassement.

`write_utf8()` valide son entrée avant d'ouvrir la destination. Une entrée UTF-8 invalide est rejetée sans tronquer un fichier existant. Après une validation réussie, un échec ultérieur du système de fichiers peut néanmoins laisser des modifications. `write_all()` et `write_utf8()` gèrent en interne les écritures partielles et ne signalent la réussite qu'une fois tous les octets fournis transférés et la fermeture explicite réussie.

Les opérations progressives suivent un autre contrat. `read_some()` et `write_some()` retournent un nombre d'octets transférés, sans assurer que le tampon entier a été traité. Pour un tampon de lecture non vide, une lecture réussie de zéro octet indique la fin du fichier ; un tampon vide peut aussi produire zéro sans établir cette fin. L'appelant doit tenir compte du nombre d'octets transférés et traiter les erreurs à chaque itération.

`seek()` change la position courante sans modifier à elle seule le contenu ou la taille du fichier. Le fournisseur natif et le système de fichiers déterminent quelles positions sont représentables et autorisées. En mode ajout, un changement de position ne modifie pas la règle selon laquelle les écritures sont ajoutées à la fin du fichier. Files ne garantit pas l'atomicité d'un enregistrement logique construit par plusieurs écritures.

Voir [Lecture des fichiers](/docs/domains/files/#reading-files), [Écriture des fichiers](/docs/domains/files/#writing-files), [Entrées et sorties progressives](/docs/domains/files/#streaming-io) et [Positionnement dans les fichiers](/docs/domains/files/#file-positioning).

### Modifications du système de fichiers après un échec {#guarantees-and-limitations--filesystem-changes-on-failure}

Une erreur indique que l'opération demandée ne s'est pas terminée correctement. Elle ne promet pas qu'aucune modification n'a eu lieu. Files ne restaure pas automatiquement le contenu précédent et n'annule pas les changements apportés à une arborescence.

Les politiques de destination expriment l'intention de l'appelant. Elles ne constituent pas des politiques générales de transaction ou de retour arrière. `WriteOptions::replace_existing()` ouvre le fichier existant en écriture et ne préserve pas son contenu précédent si une écriture ultérieure échoue. Dans Vix 3.0.1, `copy_file()` prépare les données de remplacement avant de les publier : un transfert échoué préserve donc une destination préexistante. Cela ne rend pas la copie durable après un incident et n'empêche pas les modifications concurrentes des chemins.

| Opération | Achèvement réussi | État possible après un échec |
| --- | --- | --- |
| `open()` avec création ou troncature | Retourne un `File` propriétaire | Un fichier peut déjà avoir été créé ou tronqué avant un échec ultérieur. |
| `read_all()`, `read_utf8()` | Retourne la totalité du contenu accepté | Aucun contenu partiel n'est retourné. |
| `write_all()`, `write_utf8()` | Tous les octets fournis sont écrits et la fermeture réussit | La destination peut être vide, partiellement écrite ou nouvellement créée. Une entrée UTF-8 invalide est rejetée avant l'ouverture. |
| `create_directory()` | Crée le répertoire demandé | Signale un échec natif de création ; ne réserve pas le chemin. |
| `create_directories()` | L'arborescence demandée existe | Certains répertoires parents manquants peuvent déjà avoir été créés. |
| `copy_file()` | Transfère le contenu source dans un fichier temporaire propre à l'opération, puis publie le résultat | Un transfert échoué préserve une destination préexistante, mais les modifications concurrentes de l'espace des noms et la durabilité après incident ne sont pas couvertes. |
| `rename_replace()` | Effectue un renommage natif avec demande de remplacement | Signale un échec natif ; aucun protocole portable de récupération transactionnelle n'est fourni. |
| `remove_file()`, `remove_directory()` | Supprime l'entrée demandée ou le répertoire vide | Signale l'échec de suppression ; ne fournit ni retour arrière ni garantie que l'entrée existe encore. |
| `remove_tree()` | Supprime l'arborescence demandée, selon la politique applicable si la racine manque | Certaines entrées peuvent avoir été supprimées avant le retour d'une erreur. |

Après une copie échouée, le fournisseur supprime uniquement son propre chemin temporaire, dans la mesure du possible. Si ce nettoyage échoue, `errors::cleanup_failed` conserve l'échec antérieur comme cause. Un échec de publication ou une modification concurrente du chemin exige encore une inspection avant toute nouvelle tentative.

Répéter une opération échouée n'est pas nécessairement sûr. Une seconde tentative de création peut rencontrer un fichier laissé par la première, et répéter une opération destructive peut modifier un objet qui n'existait pas lors de la première tentative. La récupération dépend de la politique de l'application et de l'état du système de fichiers à ce moment-là.

### Atomicité et durabilité {#guarantees-and-limitations--atomicity-and-durability}

La réussite d'une opération d'entrée-sortie, la visibilité de ses effets pour les autres acteurs et leur persistance après un incident sont des propriétés distinctes.

`write_all()` et `write_utf8()` ferment explicitement le fichier, mais ne demandent pas de synchronisation native distincte. `File::flush()` demande la synchronisation native d'un fichier ouvert en écriture. Pour un fichier ouvert en lecture seule, elle réussit sans effectuer cette demande. Aucune de ces opérations n'établit une garantie universelle de récupération après une perte d'alimentation.

`rename_replace()` utilise le mécanisme natif de renommage et ne recourt pas à une copie suivie d'une suppression entre systèmes de fichiers. Certains environnements assurent le remplacement atomique d'un nom sous certaines conditions. Files ne promet pas cette propriété pour chaque cible et chaque système de fichiers pris en charge. Il ne fournit pas non plus de mécanisme portable pour synchroniser le répertoire parent dans un protocole de remplacement durable.

Il n'existe pas d'interface de transaction multifichier. Les applications qui exigent des mises à jour tout ou rien, une récupération après incident ou la publication coordonnée de plusieurs fichiers doivent établir ces propriétés séparément et les valider sur leur système de fichiers de déploiement.

### Signalement des échecs {#guarantees-and-limitations--failure-reporting}

Les échecs du système de fichiers que l'implémentation traite comme des erreurs opérationnelles sont retournés au moyen de `vix::Result`. Utilisez les identités définies dans `<vix/files/Errors.hpp>` lorsque la récupération dépend de la cause de l'échec. Les messages de diagnostic sont destinés aux personnes et ne constituent pas une interface de classification stable.

Les identités sont communes aux fournisseurs, mais la correspondance avec les échecs natifs n'est pas identique sur toutes les plateformes. Un code natif reconnu peut donner une identité plus précise que celle utilisée par défaut pour l'opération. Par exemple, un échec de synchronisation ne porte pas nécessairement l'identité `errors::flush_failed` si le fournisseur peut le classer plus précisément.

Tous les échecs ne sont pas récupérables au moyen d'un `Result`. Violer une précondition d'un objet ou d'un résultat peut terminer le processus. Les allocations régies par la politique d'échec d'allocation de Standard terminent aussi le processus en cas d'épuisement. Le domaine ne fournit pas de contrat complet permettant de récupérer les erreurs d'allocation.

Voir [Gestion des erreurs](/docs/domains/files/#error-handling).

### Limites de ressources et d'exécution {#guarantees-and-limitations--resource-and-execution-limits}

Files ne fournit ni interface asynchrone de système de fichiers, ni échéance, ni mécanisme d'annulation. Le thread appelant peut rester bloqué dans une opération native. Aucune borne supérieure ne limite la durée d'une ouverture, lecture, écriture, synchronisation, traversée de répertoire ou suppression récursive.

L'appelant peut limiter la taille d'un tampon d'entrées-sorties progressives. Cela ne borne pas la consommation totale de ressources du processus, le nombre d'opérations ni la quantité de données finalement traitées. Les lectures de fichiers entiers nécessitent une mémoire proportionnelle au contenu accepté. Dans l'implémentation actuelle, `read_utf8()` conserve temporairement à la fois les données binaires et la chaîne obtenue.

Un itérateur de répertoire retourne les entrées progressivement au lieu de collecter le répertoire entier dans un conteneur. Il possède néanmoins des ressources natives et construit des valeurs de chemin. La suppression récursive n'expose aucune limite de profondeur, de nombre d'entrées ou de travail ; l'implémentation POSIX utilise la récursion.

Le domaine ne fournit ni allocateur configurable, ni budget global de descripteurs, ni garantie d'exécution en temps réel strict. Voir [Mémoire et performances](/docs/domains/files/#memory-and-performance).

### Frontières de sécurité {#guarantees-and-limitations--security-boundaries}

Files agit avec les droits dont dispose le processus ou l'hôte d'exécution. Il ne constitue pas un bac à sable et n'applique pas les règles d'autorisation propres à l'application. La validation UTF-8 et la manipulation lexicale des chemins ne prouvent pas qu'un chemin reste dans un répertoire autorisé.

Les contrats publics définissent le traitement voulu des liens symboliques terminaux selon l'opération. Ces règles propres à chaque opération ne garantissent ni l'absence de liens dans tous les composants d'un chemin ni l'absence de modifications concurrentes de l'espace des noms. Les implémentations actuelles présentent encore des limites à cet égard, particulièrement pour les opérations destructives.

Les applications qui exigent une isolation doivent l'établir en dehors de Files à l'aide de contrôles natifs ou de l'hôte adaptés. Sur WASI Preview 2, l'accès dépend des capacités accordées par l'hôte. Voir [Considérations de sécurité](/docs/domains/files/#security).

### Historique des versions {#guarantees-and-limitations--version-history}

#### Vix 3.0.0 {#guarantees-and-limitations--vix-3-0-0}

La version initiale présentait des défauts confirmés dans les copies avec remplacement, la traversée récursive POSIX et l'ouverture de fichiers POSIX. Copier un objet sur lui-même pouvait tronquer les données source, et une copie échouée pouvait supprimer une destination existante. La suppression récursive pouvait franchir un lien symbolique ou signaler à tort un échec d'énumération. Des descripteurs POSIX ordinaires pouvaient rester héritables, tandis que l'ouverture de fichiers spéciaux pouvait bloquer avant validation. Voir la [publication de Vix 3.0.0](/releases/v3.0.0/) et les corrections de [Vix 3.0.1](/releases/v3.0.1/).

#### Vix 3.0.1 {#guarantees-and-limitations--vix-3-0-1}

Le fournisseur Files vérifie l'identité des objets lors d'une copie et prépare les données de remplacement avant publication. La suppression récursive POSIX utilise une traversée relative aux descripteurs, refuse de suivre les liens et de franchir les limites entre systèmes de fichiers, et réinitialise l'état d'erreur de l'énumération. Les ouvertures de fichiers POSIX prises en charge demandent la fermeture à l'exécution et le mode non bloquant avant de vérifier qu'il s'agit de fichiers ordinaires. Voir les références de [`copy_file()`](/docs/reference/files/functions/copy_file/), [`remove_tree()`](/docs/reference/files/functions/remove_tree/) et [`open()`](/docs/reference/files/functions/open/).

Ces corrections n'établissent ni bac à sable général pour le système de fichiers, ni transaction, ni garantie de durabilité après incident, ni protection contre toutes les modifications concurrentes de l'espace des noms. Le comportement des points de réanalyse Windows, la traduction des erreurs selon la plateforme et les valeurs extrêmes de métadonnées nécessitent une qualification propre.

### Fonctionnalités absentes de l'interface actuelle {#guarantees-and-limitations--functionality-outside-the-current-interface}

Le domaine n'expose pas les capacités suivantes. Leur absence ne constitue pas un défaut d'une opération qui ne les promet pas.

| Capacité | Portée actuelle |
| --- | --- |
| Entrées-sorties asynchrones, annulation et échéances | Non fournies. |
| Verrouillage portable des fichiers et surveillance du système de fichiers | Non fournis. |
| Fichiers mappés en mémoire et allocateurs configurables | Non fournis. |
| Transactions et retour arrière automatique | Non fournis. |
| Confinement des chemins et descripteurs de capacité relatifs aux répertoires | Non fournis. |
| Création sécurisée de fichiers temporaires par une API dédiée | Non fournie. |
| Résolution canonique des chemins et requêtes d'identité native des fichiers | Non fournies. |
| Création de liens symboliques et physiques | Non fournie. |
| Copie récursive de répertoires | Non fournie. |
| Préservation complète des métadonnées lors d'une copie | Non fournie ; la copie porte sur le contenu. |
| Gestion du propriétaire, des ACL et des attributs étendus | Non fournie. |
| Effacement sécurisé du contenu des fichiers | Non fourni. |

### Comportement dépendant de la plateforme {#guarantees-and-limitations--platform-dependent-behavior}

L'interface C++ publique est commune aux cibles Linux, macOS, Windows, Android et WASI Preview 2 configurées. Les fournisseurs natifs déterminent l'interprétation des chemins, les permissions, le partage des fichiers, la traduction des erreurs et d'autres aspects des opérations. Le système de fichiers monté peut imposer des restrictions supplémentaires indépendantes du système d'exploitation.

En particulier, les tailles maximales des fichiers, les longueurs des noms, la sensibilité à la casse, la prise en charge des liens, la résolution des horodatages, l'allocation clairsemée, la mise en cache et le comportement des accès concurrents dépendent de l'environnement. Le fait que l'interface publique représente une taille ou une position de fichier par un entier non signé sur 64 bits n'établit pas que le système de fichiers natif puisse représenter toutes ces valeurs.

Voir [Plateformes prises en charge](/docs/domains/files/#platform-support) pour les cibles configurées et les différences entre fournisseurs.

<a id="guarantees-and-limitations--validation-scope"></a>
### Applicabilité {#guarantees-and-limitations--applicability}

La référence décrit les interfaces publiques de Vix 3.0.2. Les exemples de ces guides Files ont été exécutés sous Linux x86-64 avec la CLI stable de Vix 3.0.2. Leur exécution n’établit pas le comportement sur des appareils Android, des hôtes WASI, macOS ou Windows. Files ne promet ni durabilité après incident ni isolation exhaustive face aux accès concurrents.

Pour les signatures et les définitions de types, voir la [référence API](/docs/domains/files/api-reference/) et les [plateformes prises en charge](/docs/domains/files/#platform-support).

### Code source {#guarantees-and-limitations--source-code}

- Les [en-têtes publics de Files](https://github.com/vixcpp/vix/tree/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files) déclarent les interfaces et les politiques.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) et [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implémentent les fournisseurs natifs dont les limites sont décrites ici.

### Documentation associée {#guarantees-and-limitations--related-documentation}

- [Considérations de sécurité](/docs/domains/files/#security) explique les frontières de confiance des chemins.
- [Plateformes prises en charge](/docs/domains/files/#platform-support) distingue les cibles configurées des cibles validées.
